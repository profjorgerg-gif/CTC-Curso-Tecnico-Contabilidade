// Frequência automática pelo tempo de uso (Lote 3, aprovado em 09/12/2026).
//  - Sem horário de aula: o aluno estuda quando quiser. O tempo conta enquanto ele está logado e
//    usando o CTC (mouse, teclado, toque, rolagem ou vídeo tocando) e vai para a disciplina aberta.
//  - A cada minuto de uso soma 1 minuto; a cada 5 minutos o total vai para o Firestore em
//    frequencia/{turma}_{matrícula}_{disciplina} = { minutos, dias: { "AAAA-MM-DD": minutos }, ultimo }.
//    As regras só deixam somar no máximo 5 minutos por gravação e nunca mais minutos do que o tempo
//    que passou desde a gravação anterior: ninguém consegue "inventar" horas.
//  - Frequência (%) = (tempo registrado + ajuste do professor) ÷ (carga horária × meta de uso), até 100%.
//  - Conferência do professor: extrato por dia, ajuste justificado e confirmação antes de encerrar.
import { db } from "../firebase";
import { doc, getDoc, getDocs, collection, increment, serverTimestamp, setDoc } from "./firestoreProtegido";
import { disciplinaPorId } from "../dados/disciplinas";
import { disciplinasDe } from "./disciplinasDaTurma";
import { ultimaAtividade } from "./seguranca";
import { somenteLeitura } from "./visualizacao";

export const MINUTOS_POR_ENVIO = 5;
const TICK = 60000;
const CHAVE = "ctc-freq-acumulado"; // { tick, envio: {chave: ms}, acum: {chave: min} } — vale para todas as abas
export const idFrequenciaAluno = (turmaId, matricula, disciplina) => `${turmaId}_${matricula}_${disciplina}`;
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

// ---------- configuração (na turma: avaliacao.frequencia; o aluno também lê) ----------
export function configFrequencia(turma) {
  const f = turma?.avaliacao?.frequencia || {};
  const ch = Number(f.ch) || disciplinaPorId(turma?.disciplina)?.ch || 0;
  return { ch, minHora: Number(f.minHora) || 60, meta: Number(f.meta) || 100 };
}
// minutos que valem 100% de frequência
export const minutosDaMeta = (cfg) => Math.round(cfg.ch * cfg.minHora * (cfg.meta / 100));
export function percentual(minutos, cfg) {
  const alvo = minutosDaMeta(cfg);
  if (!alvo) return null;
  return Math.min(100, Math.round((Math.max(0, minutos) / alvo) * 1000) / 10);
}
export const fmtTempo = (min) => {
  const m = Math.max(0, Math.round(Number(min) || 0));
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
};

// ---------- leitura ----------
export async function lerFrequenciaAluno(turmaId, matricula, disciplina) {
  const s = await getDoc(doc(db, "frequencia", idFrequenciaAluno(turmaId, matricula, disciplina)));
  return s.exists() ? s.data() : null;
}
// tempo de todos os alunos da turma na disciplina: { matrícula: { minutos, dias } }
export async function lerFrequenciaDaTurma(turma, alunos) {
  const tid = turma.turmaReal?.id || turma.id;
  const r = await Promise.all(alunos.map((a) => lerFrequenciaAluno(tid, a.matricula, turma.disciplina).catch(() => null)));
  return Object.fromEntries(alunos.map((a, i) => [a.matricula, r[i] || { minutos: 0, dias: {} }]));
}

// conferência do professor: turmas/{t}/avaliacoes/conferencia{_disciplina}
// { tipo: "conferencia", modo: "automatica"|"manual", ajustes: { matrícula: { minutos, motivo } }, confirmada, confirmadaEm }
const sufixoDisc = (turma) => (turma.disciplina && turma.disciplina !== (turma.disciplinaPrincipal || turma.disciplina) ? `_${turma.disciplina}` : "");
export const idConferencia = (turma) => `conferencia${sufixoDisc(turma)}`;
export async function lerConferencia(turma) {
  const s = await getDoc(doc(db, "turmas", turma.id, "avaliacoes", idConferencia(turma)));
  return s.exists() ? s.data() : null;
}
export async function salvarConferencia(turma, dados) {
  await setDoc(doc(db, "turmas", turma.id, "avaliacoes", idConferencia(turma)), { ...dados, tipo: "conferencia", disciplina: turma.disciplina || null });
}
export async function lerColecaoFrequencia() {
  const s = await getDocs(collection(db, "frequencia"));
  return s.docs.map((d) => ({ id: d.id, dados: d.data() }));
}

// ---------- contagem do tempo (só o aluno de verdade; nunca na conta de teste ou na visualização) ----------
let contexto = null; // { uid, matricula, mapa: { disciplina: turmaId } }
let emUso = null; // disciplina aberta na tela
let relogio = null;
const ouvintes = new Set();

const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || "{}") || {}; } catch { return {}; } };
const gravar = (e) => { try { localStorage.setItem(CHAVE, JSON.stringify(e)); } catch { /* sem armazenamento */ } };

// disciplina que está contando agora (ou null)
export function disciplinaContando() {
  if (!contexto) return null;
  const ds = Object.keys(contexto.mapa);
  if (emUso && contexto.mapa[emUso]) return emUso;
  return ds.length === 1 ? ds[0] : null;
}
const avisar = () => ouvintes.forEach((f) => f(disciplinaContando()));
export function aoMudarContagem(f) { ouvintes.add(f); f(disciplinaContando()); return () => ouvintes.delete(f); }
export function definirDisciplinaEmUso(d) {
  if (d === emUso) return;
  emUso = d || null;
  avisar();
}

async function enviar(chave, minutos) {
  const [turmaId, matricula, disciplina] = chave.split("_");
  const n = Math.min(MINUTOS_POR_ENVIO, Math.max(0, Math.floor(minutos)));
  if (!n) return true;
  await setDoc(doc(db, "frequencia", chave), {
    turmaId, matricula, disciplina,
    minutos: increment(n), dias: { [hoje()]: increment(n) }, ultimo: serverTimestamp(),
  }, { merge: true });
  return true;
}

async function descarregar(forcar = false) {
  const e = ler();
  const acum = e.acum || {};
  for (const [chave, min] of Object.entries(acum)) {
    if (!min || (!forcar && min < MINUTOS_POR_ENVIO)) continue;
    const n = Math.min(MINUTOS_POR_ENVIO, min);
    try {
      await enviar(chave, n);
      const atual = ler();
      atual.acum = { ...(atual.acum || {}), [chave]: Math.max(0, (atual.acum?.[chave] || 0) - n) };
      gravar(atual);
    } catch {
      // sem conexão ou cedo demais para as regras: tenta no próximo minuto (guarda até 5 minutos)
      const atual = ler();
      atual.acum = { ...(atual.acum || {}), [chave]: Math.min(MINUTOS_POR_ENVIO, atual.acum?.[chave] || 0) };
      gravar(atual);
    }
  }
}

function minuto() {
  if (!contexto || somenteLeitura()) return;
  const d = disciplinaContando();
  const e = ler();
  const agora = Date.now();
  if (agora - (e.tick || 0) < TICK - 2000) return; // outra aba já contou este minuto
  e.tick = agora;
  if (d && agora - ultimaAtividade() < TICK + 10000) {
    const chave = idFrequenciaAluno(contexto.mapa[d], contexto.matricula, d);
    e.acum = { ...(e.acum || {}), [chave]: (e.acum?.[chave] || 0) + 1 };
  }
  gravar(e);
  descarregar(false);
}

// o vídeo tocando também conta como uso (as vídeo-aulas do CTC)
let ultimoVideo = 0;
function videoTocando(ev) {
  if (ev.target?.tagName !== "VIDEO" || Date.now() - ultimoVideo < 15000) return;
  ultimoVideo = Date.now();
  window.dispatchEvent(new Event("ctc-atividade"));
}

export function iniciarContagem({ uid, matricula, turmas }) {
  pararContagem();
  const mapa = {};
  (turmas || []).forEach((t) => disciplinasDe(t).forEach((d) => { if (!mapa[d]) mapa[d] = t.id; }));
  contexto = { uid, matricula, mapa };
  relogio = setInterval(minuto, 15000);
  document.addEventListener("timeupdate", videoTocando, true);
  window.addEventListener("pagehide", sairDaPagina);
  avisar();
}
const sairDaPagina = () => { descarregar(true); };
export async function pararContagem(enviarResto = false) {
  if (enviarResto && contexto) await descarregar(true).catch(() => {});
  clearInterval(relogio); relogio = null;
  document.removeEventListener("timeupdate", videoTocando, true);
  window.removeEventListener("pagehide", sairDaPagina);
  contexto = null;
  avisar();
}
