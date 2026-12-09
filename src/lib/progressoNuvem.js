// Progresso na nuvem (09/12/2026). O andamento dos exercícios dos módulos, o "Marcar como estudado",
// as montagens da DRE/DLPA/Balanço/encerramento e as marcações do Guia do professor eram gravados só
// no navegador (localStorage). Agora cada gravação também vai para progresso/{uid} no Firestore e, ao
// entrar no CTC em outro computador, o progresso volta. As telas continuam lendo o localStorage
// (nada muda nelas): esta biblioteca só espelha as chaves abaixo entre o navegador e a nuvem.
import { db } from "../firebase";
import { doc, getDoc, setDoc, deleteField } from "./firestoreProtegido";
import { somenteLeitura } from "./visualizacao";

const ESPELHADAS = /^ctc-(estudado|pratica|montar|guia)-/;
const CHAVE_DATAS = "ctc-progresso-em"; // { chave: data da última gravação neste navegador }
const CHAVE_DONO = "ctc-progresso-dono"; // de quem é o progresso guardado neste navegador (computador compartilhado)

let uidAtual = null;
let pendentes = {}; // { chave: valor (string) ou null para apagar }
let timer = null;
let instalado = false;
let setOriginal = null, delOriginal = null; // métodos do navegador, sem o espelhamento

const lerDatas = () => { try { return JSON.parse(localStorage.getItem(CHAVE_DATAS) || "{}") || {}; } catch { return {}; } };
const gravarDatas = (d) => { try { localStorage.setItem(CHAVE_DATAS, JSON.stringify(d)); } catch { /* sem armazenamento */ } };

async function enviar() {
  timer = null;
  const lote = pendentes; pendentes = {};
  if (!uidAtual || somenteLeitura() || !Object.keys(lote).length) return;
  const agora = Date.now();
  const dados = {}, em = {};
  for (const [k, v] of Object.entries(lote)) { dados[k] = v === null ? deleteField() : v; em[k] = agora; }
  try {
    await setDoc(doc(db, "progresso", uidAtual), { dados, em, atualizadoEm: agora }, { merge: true });
  } catch {
    pendentes = { ...lote, ...pendentes }; // sem conexão: tenta de novo na próxima gravação
  }
}

function agendar(k, v) {
  if (!uidAtual || somenteLeitura()) return;
  const d = lerDatas(); d[k] = Date.now(); gravarDatas(d);
  pendentes[k] = v;
  clearTimeout(timer);
  timer = setTimeout(enviar, 1500);
}

// intercepta as gravações do localStorage só para as chaves de progresso
function instalar() {
  if (instalado || typeof Storage === "undefined") return;
  instalado = true;
  const set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
  setOriginal = set; delOriginal = del;
  Storage.prototype.setItem = function (k, v) {
    set.call(this, k, v);
    if (this === window.localStorage && ESPELHADAS.test(k)) agendar(k, String(v));
  };
  Storage.prototype.removeItem = function (k) {
    del.call(this, k);
    if (this === window.localStorage && ESPELHADAS.test(k)) agendar(k, null);
  };
  window.addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); enviar(); } });
}

// ao entrar: junta o que está na nuvem com o que está neste navegador (vale a gravação mais recente)
export async function sincronizarProgresso(uid) {
  instalar();
  if (!uid || somenteLeitura()) { uidAtual = null; return; }
  if (uidAtual === uid) return;
  uidAtual = uid;
  let nuvem = null;
  try { nuvem = (await getDoc(doc(db, "progresso", uid))).data() || null; } catch { return; }
  const dados = nuvem?.dados || {}, emNuvem = nuvem?.em || {};
  const set = setOriginal || Storage.prototype.setItem, del = delOriginal || Storage.prototype.removeItem;
  // computador do laboratório: o progresso que está aqui é de outra pessoa → sai deste navegador
  // (ele já está na nuvem dessa pessoa) antes de trazer o desta conta
  try {
    const dono = localStorage.getItem(CHAVE_DONO);
    if (dono && dono !== uid) {
      Object.keys(localStorage).filter((k) => ESPELHADAS.test(k)).forEach((k) => del.call(localStorage, k));
      del.call(localStorage, CHAVE_DATAS);
    }
    set.call(localStorage, CHAVE_DONO, uid);
  } catch { /* sem armazenamento */ }
  const datas = lerDatas();
  // 1) o que a nuvem tem de mais novo vem para este navegador
  for (const [k, v] of Object.entries(dados)) {
    if ((emNuvem[k] || 0) > (datas[k] || 0) && typeof v === "string") {
      try { set.call(localStorage, k, v); datas[k] = emNuvem[k]; } catch { /* sem armazenamento */ }
    }
  }
  gravarDatas(datas);
  // 2) o que só existe (ou é mais novo) aqui sobe para a nuvem — inclusive o progresso antigo, de antes desta versão
  try {
    for (const k of Object.keys(localStorage)) {
      if (!ESPELHADAS.test(k)) continue;
      if (!(k in dados) || (datas[k] || 0) > (emNuvem[k] || 0)) pendentes[k] = localStorage.getItem(k);
    }
  } catch { /* sem armazenamento */ }
  if (Object.keys(pendentes).length) { clearTimeout(timer); timer = setTimeout(enviar, 300); }
  window.dispatchEvent(new Event("ctc-progresso"));
}

export function pararProgresso() { uidAtual = null; pendentes = {}; clearTimeout(timer); }

// "Ver como aluno → Visualizar um aluno": o professor passa a ver também o andamento dos exercícios
// dos módulos daquele aluno. O progresso do próprio professor sai do navegador durante a
// visualização (guardado nesta aba) e volta ao encerrar. Nada é enviado à nuvem nesse período.
const CHAVE_RESERVA = "ctc-progresso-reserva";
export function mostrarProgressoDoAluno(dados) {
  instalar();
  const set = setOriginal, del = delOriginal;
  try {
    if (!sessionStorage.getItem(CHAVE_RESERVA)) {
      const meu = {};
      for (const k of Object.keys(localStorage)) if (ESPELHADAS.test(k)) meu[k] = localStorage.getItem(k);
      sessionStorage.setItem(CHAVE_RESERVA, JSON.stringify(meu));
    }
    Object.keys(localStorage).filter((k) => ESPELHADAS.test(k)).forEach((k) => del.call(localStorage, k));
    for (const [k, v] of Object.entries(dados || {})) if (ESPELHADAS.test(k) && typeof v === "string") set.call(localStorage, k, v);
  } catch { /* sem armazenamento */ }
}
export function restaurarMeuProgresso() {
  instalar();
  const set = setOriginal, del = delOriginal;
  try {
    const r = sessionStorage.getItem(CHAVE_RESERVA);
    if (!r) return;
    Object.keys(localStorage).filter((k) => ESPELHADAS.test(k)).forEach((k) => del.call(localStorage, k));
    for (const [k, v] of Object.entries(JSON.parse(r) || {})) set.call(localStorage, k, v);
    sessionStorage.removeItem(CHAVE_RESERVA);
  } catch { /* sem armazenamento */ }
}
