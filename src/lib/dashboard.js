// Dashboard da turma (aprovado em 01/12/2026): indicadores da turma numa disciplina, calculados
// na hora a partir da leitura do Painel (lib/painelTurma.js) e das notas da turma. Só lê; nada é
// gravado. Funções puras, para conferir os números com facilidade.
import { DIAS_SEM_ATIVIDADE } from "./acompanhamento";
import { ehQuestoes, finalidadeDe, valeNota } from "./exercicios";
import { FREQUENCIA_MINIMA, MEDIA_MINIMA, mediaDoAluno, notaFinal } from "./notas";
import { modulosEstudados } from "./progresso";
import { ETAPAS as ETAPAS_REL } from "./relatorioOrientacao";

export const FUNIL = [
  ["abertura", "① Abertura (cadastro, parametrização e saldos)"],
  ["estudou", "② Estudou todos os módulos"],
  ["orientados", "③ Fatos orientados completos"],
  ["listas", "④ Listas de escrituração completas"],
  ["questionarios", "⑤ Questionários respondidos"],
  ["encerrou", "⑥ Encerrou o exercício"],
  ["montou", "⑦ Montou DRE, DLPA e BP"],
];
export const FAIXAS_NOTA = [
  ["abaixo de 5,0", (m) => m < 5],
  ["5,0 a 5,9", (m) => m >= 5 && m < MEDIA_MINIMA],
  ["6,0 a 7,9", (m) => m >= MEDIA_MINIMA && m < 8],
  ["8,0 a 10", (m) => m >= 8],
];

const dia = (d) => (d instanceof Date ? d : new Date(d));
const diasDesde = (d, hoje) => (d ? (hoje - dia(d)) / 86400000 : Infinity);
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const media = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
const semanaDe = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }; // segunda-feira

// situação de uma lista para um aluno: "completa" | "andamento" | "naoComecou" | null (não se aplica)
function estadoDaLista(x, l) {
  if (x.semEmpresa) return finalidadeDe(l) === "recuperacao" ? null : "naoComecou"; // nunca abriu o CTC: não entregou
  const r = x.porLista?.[l.id];
  if (!r || r.naoSeAplica) return null;
  const total = ehQuestoes(l) ? (l.questoes || []).length : r.total;
  const feitos = ehQuestoes(l) ? r.respondidas : r.lancados;
  if (total && feitos >= total) return "completa";
  return feitos > 0 ? "andamento" : "naoComecou";
}

export function montarDashboard({ painel, notas, turma, totalModulos = 0, hoje = new Date() }) {
  const linhas = painel?.linhas || [];
  const listas = painel?.listas || [];
  const hojeIso = hoje.toLocaleDateString("sv-SE");
  const avaliacoes = notas?.avaliacoes || [];
  const frequencias = notas?.frequencias || {};

  // ---------- por aluno ----------
  const alunos = linhas.map(({ x, rel }) => {
    const m = x.aluno.matricula;
    const e = x.bruto?.empresa;
    const pr = e?.progresso || {};
    const md = mediaDoAluno(avaliacoes, m);
    const freq = num(frequencias[m]);
    const estados = Object.fromEntries(listas.map((l) => [l.id, estadoDaLista(x, l)]));
    const aplic = (filtro) => listas.filter((l) => filtro(l) && estados[l.id] !== null);
    const completas = (ls) => ls.filter((l) => estados[l.id] === "completa").length;
    const lEsc = aplic((l) => !ehQuestoes(l));
    const lQ = aplic(ehQuestoes);
    const etapas = {
      abertura: !x.semEmpresa && x.cadastro && x.parametrizacao && x.saldos,
      estudou: !!e && totalModulos > 0 && modulosEstudados(e, turma.disciplina) >= totalModulos,
      orientados: !x.semEmpresa && x.orientados.total > 0 && x.orientados.lancados >= x.orientados.total,
      listas: lEsc.length > 0 && completas(lEsc) === lEsc.length,
      questionarios: lQ.length > 0 && completas(lQ) === lQ.length,
      encerrou: !!x.encerrado,
      montou: ["montou-dre", "montou-dlpa", "montou-bp"].every((k) => pr[k]),
    };
    const vencidas = listas.filter((l) => l.prazo && hojeIso > l.prazo && estados[l.id] && estados[l.id] !== "completa");
    const vencidasAval = vencidas.filter(valeNota);
    const parado = diasDesde(x.ultima, hoje) > DIAS_SEM_ATIVIDADE;
    const errosAluno = rel.achados.filter((a) => a.quem === "aluno" && a.gravidade === "erro" && a.etapa !== "abertura").length;
    const motivos = [];
    if (x.semEmpresa || !x.ultima) motivos.push({ texto: "nunca começou no CTC", peso: 3 });
    else if (parado) motivos.push({ texto: `parado há ${Math.floor(diasDesde(x.ultima, hoje))} dias`, peso: 2 });
    if (md != null && md < MEDIA_MINIMA) motivos.push({ texto: `média ${md.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} (abaixo de ${MEDIA_MINIMA},0)`, peso: 3 });
    if (freq != null && freq < FREQUENCIA_MINIMA) motivos.push({ texto: `frequência ${freq}% (abaixo de ${FREQUENCIA_MINIMA}%)`, peso: 3 });
    if (vencidasAval.length) motivos.push({ texto: `${vencidasAval.length} avaliativa(s) vencida(s) sem entregar: ${vencidasAval.map((l) => l.titulo).join(", ")}`, peso: 2 });
    else if (vencidas.length) motivos.push({ texto: `${vencidas.length} lista(s) de sala vencida(s) incompleta(s)`, peso: 1 });
    if (errosAluno) motivos.push({ texto: `${errosAluno} item(ns) para corrigir`, peso: 1 });
    const gravidade = motivos.reduce((s, mo) => s + mo.peso, 0);
    return {
      aluno: x.aluno, x, rel, media: md, frequencia: freq, etapas, estados, ultima: x.ultima,
      ativo: !!x.ultima && !parado, motivos, gravidade, emRisco: motivos.some((mo) => mo.peso >= 2),
    };
  });

  // ---------- números do topo ----------
  const medias = alunos.map((a) => a.media).filter((v) => v != null);
  const freqs = alunos.map((a) => a.frequencia).filter((v) => v != null);
  let noPrazo = 0; let devidas = 0;
  for (const l of listas.filter((l) => l.prazo && hojeIso > l.prazo)) {
    for (const a of alunos) { if (a.estados[l.id] == null) continue; devidas++; if (a.estados[l.id] === "completa") noPrazo++; }
  }
  const numeros = {
    total: alunos.length,
    ativos: alunos.filter((a) => a.ativo).length,
    mediaTurma: media(medias), comMedia: medias.length,
    freqMedia: freqs.length ? Math.round(freqs.reduce((a, b) => a + b, 0) / freqs.length) : null,
    entregasNoPrazo: devidas ? Math.round((noPrazo / devidas) * 100) : null, devidas,
    emRisco: alunos.filter((a) => a.emRisco).length,
    aguardando: (painel?.aguardando || 0) + linhas.reduce((s, { rel }) => s + (rel.comProfessor || 0), 0),
  };

  // ---------- atenção agora ----------
  const atencao = alunos.filter((a) => a.motivos.length).sort((a, b) => b.gravidade - a.gravidade || a.aluno.nome.localeCompare(b.aluno.nome, "pt-BR"));

  // ---------- funil ----------
  const funil = FUNIL.map(([k, rotulo]) => ({ chave: k, rotulo, n: alunos.filter((a) => a.etapas[k]).length, alunos: alunos.filter((a) => !a.etapas[k]).map((a) => a.aluno.nome) }));

  // ---------- notas ----------
  const faixas = FAIXAS_NOTA.map(([rotulo, f]) => ({ rotulo, n: medias.filter(f).length }));
  const porAvaliacao = avaliacoes.map((av) => {
    const ns = alunos.map((a) => notaFinal(av.notas?.[a.aluno.matricula])).filter((v) => v != null);
    return { titulo: av.titulo, media: media(ns), comNota: ns.length, abaixo: ns.filter((v) => v < MEDIA_MINIMA).length };
  });
  const recuperacao = alunos.filter((a) => a.media != null && a.media < MEDIA_MINIMA).map((a) => ({ nome: a.aluno.nome, media: a.media }));

  // ---------- entregas por lista ----------
  const entregas = listas.map((l) => {
    const c = { completa: 0, andamento: 0, naoComecou: 0 };
    alunos.forEach((a) => { const s = a.estados[l.id]; if (s) c[s]++; });
    const total = c.completa + c.andamento + c.naoComecou;
    return { lista: l, ...c, total, finalidade: finalidadeDe(l), vencida: !!l.prazo && hojeIso > l.prazo, faltam: alunos.filter((a) => a.estados[l.id] && a.estados[l.id] !== "completa").map((a) => a.aluno.nome) };
  });

  // ---------- erros mais comuns ----------
  const grupos = new Map();
  for (const a of alunos) {
    const vistos = new Set();
    for (const ac of a.rel.achados) {
      if (ac.quem !== "aluno" || ac.etapa === "abertura") continue;
      const titulo = String(ac.titulo).replace(/^\d+\s+/, "");
      const chave = `${ac.item}|${titulo}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const g = grupos.get(chave) || { item: ac.item, etapa: ac.etapa, etapaNome: ETAPAS_REL[ac.etapa]?.nome || ac.etapa, titulo, orientacao: ac.orientacao, gravidade: ac.gravidade, alunos: [] };
      g.alunos.push(a.aluno.nome);
      grupos.set(chave, g);
    }
  }
  const erros = [...grupos.values()].sort((a, b) => b.alunos.length - a.alunos.length || (a.gravidade === "erro" ? -1 : 1)).slice(0, 12);

  // ---------- atividade nas últimas 8 semanas ----------
  const inicio = semanaDe(hoje); inicio.setDate(inicio.getDate() - 7 * 7);
  const semanas = Array.from({ length: 8 }, (_, i) => { const d = new Date(inicio); d.setDate(d.getDate() + 7 * i); return { inicio: d, lancamentos: 0, entregas: 0, alunos: new Set() }; });
  const marcar = (quando, tipo, m) => {
    if (!quando) return;
    const d = dia(quando); if (Number.isNaN(d.getTime()) || d < inicio) return;
    const i = Math.floor((semanaDe(d) - inicio) / (7 * 86400000));
    if (i < 0 || i > 7) return;
    semanas[i][tipo]++; semanas[i].alunos.add(m);
  };
  for (const a of alunos) {
    for (const l of a.x.bruto?.esc?.lancamentos || []) marcar(l.alteradoEm || String(l.criadoEm || "").split("#")[0], "lancamentos", a.aluno.matricula);
    for (const r of Object.values(a.x.bruto?.respostas || {})) marcar(r?.enviadaEm?.toDate?.() || null, "entregas", a.aluno.matricula);
  }
  const atividade = semanas.map((s) => ({ inicio: s.inicio, lancamentos: s.lancamentos, entregas: s.entregas, alunos: s.alunos.size }));

  return { alunos, numeros, atencao, funil, faixas, porAvaliacao, recuperacao, entregas, erros, atividade };
}

// resumo de uma turma para "Comparar turmas"
export const resumoParaComparar = (d) => ({
  ...d.numeros,
  encerraram: d.funil.find((f) => f.chave === "encerrou")?.n || 0,
});

// planilha (.csv) com uma linha por aluno
export function csvDoDashboard(d, turma) {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const cab = ["Aluno", "Matrícula", "Média", "Frequência (%)", ...FUNIL.map(([, r]) => r), "Última atividade", "Precisa de atenção"];
  const linhas = d.alunos.map((a) => [
    a.aluno.nome, a.aluno.matricula, a.media ?? "", a.frequencia ?? "",
    ...FUNIL.map(([k]) => (a.etapas[k] ? "sim" : "não")),
    a.ultima ? dia(a.ultima).toLocaleDateString("pt-BR") : "nunca",
    a.motivos.map((m) => m.texto).join("; "),
  ]);
  return "﻿" + [[`Dashboard — ${turma.nome}`], cab, ...linhas].map((l) => l.map(q).join(";")).join("\r\n");
}
