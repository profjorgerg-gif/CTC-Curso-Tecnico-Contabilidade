// Cronograma da turma (Lote 3, protótipo de 10/12/2026): os módulos e os instrumentos de avaliação
// distribuídos nas semanas do semestre. Não há horário de aula: o aluno acessa quando quiser, por isso
// o cronograma é por semana ("o que estudar nesta semana" e "quando vence cada avaliação").
//
// Fica na própria turma, em avaliacao.cronograma (por disciplina, como os demais campos da avaliação):
//   { inicio, fim,                          datas do semestre (AAAA-MM-DD)
//     pausas: [{ de, ate, motivo }],        recessos e semanas sem atividade
//     semanas: [w1, w2, …],                 duração de cada módulo, em semanas (0,5 = meia semana)
//     instrumentos: [{ id, titulo, de, ate, data, rec }],   módulos de/até, data da avaliação e da recuperação
//     atualizadoEm }
// O aluno da turma lê (para ver "o que estudar nesta semana"); só o professor responsável grava.
import { disciplinaPorId } from "../dados/disciplinas";
import { dataBR } from "./contabil";
import { minimoDeInstrumentos, salvarConfigAvaliacao } from "./notas";
import { auditar } from "./auditoria";

// ---------- datas (sempre AAAA-MM-DD, sem fuso) ----------
const paraData = (iso) => { const [a, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(a, m - 1, d)); };
const paraIso = (dt) => dt.toISOString().slice(0, 10);
export const somarDias = (iso, n) => { const d = paraData(iso); d.setUTCDate(d.getUTCDate() + n); return paraIso(d); };
const diaDaSemana = (iso) => paraData(iso).getUTCDay(); // 0 = domingo
const segundaDe = (iso) => somarDias(iso, -((diaDaSemana(iso) + 6) % 7));
export const hojeIso = () => new Date().toLocaleDateString("sv-SE");
const curta = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");

// sugestão de datas pelo semestre "2027/1" (o professor ajusta ao calendário da escola)
export function periodoSugerido(semestre) {
  const [a, s] = String(semestre || "").split("/");
  const ano = Number(a) || new Date().getFullYear();
  return s === "2" ? { inicio: `${ano}-07-26`, fim: `${ano}-12-17` } : { inicio: `${ano}-02-15`, fim: `${ano}-07-09` };
}

const emPausa = (iso, pausas) => (pausas || []).some((p) => p.de && p.ate && iso >= p.de && iso <= p.ate);

// semanas do semestre (segunda a domingo). "util" = tem algum dia de segunda a sexta dentro do
// período e fora das pausas. As semanas sem atividade aparecem no calendário, mas não recebem módulo.
export function semanasDoSemestre(c) {
  if (!c?.inicio || !c?.fim || c.fim < c.inicio) return [];
  const r = [];
  for (let seg = segundaDe(c.inicio); seg <= c.fim && r.length < 60; seg = somarDias(seg, 7)) {
    const de = seg < c.inicio ? c.inicio : seg;
    const dom = somarDias(seg, 6);
    const ate = dom > c.fim ? c.fim : dom;
    const uteis = [0, 1, 2, 3, 4].map((i) => somarDias(seg, i)).filter((d) => d >= c.inicio && d <= c.fim && !emPausa(d, c.pausas));
    const pausa = (c.pausas || []).find((p) => p.de && p.ate && p.de <= ate && p.ate >= de);
    r.push({ seg, de, ate, util: uteis.length > 0, sexta: uteis[uteis.length - 1] || null, pausa: pausa?.motivo || (pausa ? "pausa" : "") });
  }
  let n = 0;
  for (const s of r) if (s.util) s.n = ++n;
  return r;
}

// distribuição automática: as semanas úteis (menos a última, reservada ao fechamento) divididas entre
// os módulos em meias semanas; as que sobram vão para os módulos mais longos da disciplina
const MAIS_LONGOS = { cb: [7, 6, 4, 9, 12, 10, 3, 5, 8, 11, 2, 1] };
export function semanasSugeridas(disciplina, totalSemanas, totalModulos) {
  if (!totalModulos) return [];
  const meias = Math.max(totalModulos, 2 * Math.max(1, totalSemanas - 1));
  const base = Math.floor(meias / totalModulos);
  let sobra = meias - base * totalModulos;
  const w = Array(totalModulos).fill(base / 2);
  const ordem = MAIS_LONGOS[disciplina] || Array.from({ length: totalModulos }, (_, i) => i + 1);
  for (const n of ordem) { if (sobra <= 0) break; if (n <= totalModulos) { w[n - 1] += 0.5; sobra--; } }
  return w;
}

// onde cada módulo cai: posição contínua nas semanas úteis (o módulo de meia semana divide a semana)
export function modulosNasSemanas(c, totalModulos) {
  const uteis = semanasDoSemestre(c).filter((s) => s.util);
  const w = c?.semanas || [];
  const r = [];
  let pos = 0;
  for (let n = 1; n <= totalModulos; n++) {
    const dur = Math.max(0, Number(w[n - 1]) || 0);
    const ini = Math.floor(pos + 1e-9);
    const fimPos = Math.max(ini, Math.ceil(pos + dur - 1e-9) - 1);
    const sIni = uteis[ini], sFim = uteis[Math.min(fimPos, uteis.length - 1)];
    r.push({ n, semanaIni: ini + 1, semanaFim: fimPos + 1, de: sIni?.de || null, ate: sFim?.sexta || sFim?.ate || null, passa: fimPos >= uteis.length });
    pos += dur;
  }
  return r;
}

// instrumentos sugeridos: o mínimo do PPC (pelas aulas semanais), cada um fechando um bloco de módulos,
// com a recuperação paralela na semana seguinte
export function instrumentosSugeridos(c, totalModulos, aulas) {
  const qtd = minimoDeInstrumentos(aulas) || 4;
  const mods = modulosNasSemanas(c, totalModulos);
  const uteis = semanasDoSemestre(c).filter((s) => s.util);
  const r = [];
  for (let i = 0; i < qtd; i++) {
    const de = Math.floor((i * totalModulos) / qtd) + 1;
    const ate = Math.floor(((i + 1) * totalModulos) / qtd);
    const ultimo = mods[ate - 1];
    const sem = uteis[Math.min(ultimo.semanaFim - 1, uteis.length - 1)];
    const prox = uteis[Math.min(ultimo.semanaFim, uteis.length - 1)];
    const data = sem?.sexta || c.fim;
    let rec = prox?.sexta || c.fim;
    if (rec <= data) rec = c.fim > data ? c.fim : data;
    r.push({ id: `i${i + 1}`, titulo: `Avaliação ${i + 1}`, de, ate, data, rec });
  }
  return r;
}

export function cronogramaSugerido(turma) {
  const d = disciplinaPorId(turma.disciplina);
  const total = d?.modulos?.length || 0;
  const atual = turma.avaliacao?.cronograma;
  const base = { ...periodoSugerido(turma.semestre), pausas: [], ...(atual ? { inicio: atual.inicio, fim: atual.fim, pausas: atual.pausas || [] } : {}) };
  const uteis = semanasDoSemestre(base).filter((s) => s.util).length;
  const c = { ...base, semanas: semanasSugeridas(turma.disciplina, uteis, total) };
  return { ...c, instrumentos: instrumentosSugeridos(c, total, turma.avaliacao?.aulasSemanais) };
}

export const modulosTexto = (i) => (i.de === i.ate ? `Módulo ${i.de}` : `Módulos ${i.de} a ${i.ate}`);

// conferências mostradas na tela (e no aviso antes de salvar)
export function conferirCronograma(c, totalModulos, aulas) {
  const avisos = [];
  if (!c.inicio || !c.fim || c.fim <= c.inicio) return ["Informe o início e o fim do semestre."];
  const mods = modulosNasSemanas(c, totalModulos);
  const fora = mods.filter((m) => m.passa).map((m) => m.n);
  if (fora.length) avisos.push(`Os módulos ${fora.join(", ")} passam do fim do semestre: diminua as semanas de algum módulo.`);
  const minimo = minimoDeInstrumentos(aulas);
  const n = (c.instrumentos || []).length;
  if (minimo && n < minimo) avisos.push(`O PPC pede no mínimo ${minimo} instrumentos para ${aulas} aula(s) semanal(is); o cronograma tem ${n}.`);
  for (const i of c.instrumentos || []) {
    if (!i.data) avisos.push(`${i.titulo}: falta a data.`);
    if (!i.rec) avisos.push(`${i.titulo}: falta a data da recuperação paralela (o PPC pede uma para cada instrumento).`);
    if (i.data && i.rec && i.rec < i.data) avisos.push(`${i.titulo}: a recuperação está antes da avaliação.`);
    for (const [k, rot] of [["data", "a avaliação"], ["rec", "a recuperação"]]) {
      if (i[k] && (i[k] < c.inicio || i[k] > c.fim)) avisos.push(`${i.titulo}: ${rot} (${dataBR(i[k])}) está fora do semestre.`);
      else if (i[k] && emPausa(i[k], c.pausas)) avisos.push(`${i.titulo}: ${rot} (${dataBR(i[k])}) cai numa pausa.`);
    }
    const m = mods[(i.ate || 1) - 1];
    if (i.data && m?.ate && i.data < somarDias(segundaDe(m.ate), 0)) avisos.push(`${i.titulo}: a data vem antes da semana em que termina o módulo ${i.ate}.`);
  }
  return avisos;
}

// ---------- o calendário: uma linha por semana ----------
export function calendario(c, disciplina, listas = []) {
  const d = disciplinaPorId(disciplina);
  const total = d?.modulos?.length || 0;
  const mods = modulosNasSemanas(c, total);
  const eventos = [
    ...(c.instrumentos || []).flatMap((i) => [
      i.data && { data: i.data, tipo: "avaliacao", texto: `${i.titulo} (${modulosTexto(i)})` },
      i.rec && { data: i.rec, tipo: "recuperacao", texto: `Recuperação paralela — ${i.titulo}` },
    ]).filter(Boolean),
    ...listas.filter((l) => l.prazo && ["avaliativa", "recuperacao"].includes(l.finalidade))
      .map((l) => ({ data: l.prazo, tipo: l.finalidade === "recuperacao" ? "recuperacao" : "avaliacao", texto: `Prazo da lista: ${l.titulo}`, lista: true })),
  ];
  return semanasDoSemestre(c).map((s) => ({
    ...s,
    modulos: s.util ? mods.filter((m) => s.n >= m.semanaIni && s.n <= m.semanaFim).map((m) => ({ n: m.n, nome: d.modulos[m.n - 1] })) : [],
    eventos: eventos.filter((e) => e.data >= s.de && e.data <= s.ate).sort((a, b) => a.data.localeCompare(b.data)),
    fechamento: s.util && s.n > (mods[mods.length - 1]?.semanaFim || 0),
  }));
}

// ---------- para os planos de ensino ----------
// linhas de "Datas previstas de avaliações e recuperações" (do período, se de/ate)
export function datasDoCronograma(c, de, ate) {
  if (!c?.instrumentos?.length) return [];
  const dentro = (x) => x && (!de || x >= de) && (!ate || x <= ate);
  return c.instrumentos.flatMap((i) => [
    dentro(i.data) && { d: i.data, t: `${dataBR(i.data)} — ${i.titulo} (${modulosTexto(i)})` },
    dentro(i.rec) && { d: i.rec, t: `${dataBR(i.rec)} — Recuperação paralela da ${i.titulo}` },
  ]).filter(Boolean).sort((a, b) => a.d.localeCompare(b.d)).map((x) => x.t);
}

// módulos previstos num período (sequência didática do mês)
export function modulosNoPeriodo(c, disciplina, de, ate) {
  const d = disciplinaPorId(disciplina);
  return modulosNasSemanas(c, d?.modulos?.length || 0)
    .filter((m) => m.de && m.ate && m.de <= ate && m.ate >= de)
    .map((m) => `**Módulo ${m.n} (${curta(m.de)} a ${curta(m.ate)}):** ${d.modulos[m.n - 1]}`);
}

// ---------- para o aluno: o que estudar nesta semana ----------
export function situacaoDaSemana(c, disciplina, hoje = hojeIso()) {
  if (!c?.inicio) return null;
  const cal = calendario(c, disciplina);
  const semana = cal.find((s) => hoje >= s.seg && hoje <= somarDias(s.seg, 6));
  const proximas = cal.flatMap((s) => s.eventos).filter((e) => e.data >= hoje).slice(0, 3);
  return { antes: hoje < c.inicio, depois: hoje > c.fim, semana, proximas, total: cal.filter((s) => s.util).length };
}

// ---------- gravação ----------
export function normalizarCronograma(c) {
  return {
    inicio: c.inicio || "", fim: c.fim || "",
    pausas: (c.pausas || []).filter((p) => p.de && p.ate).map((p) => ({ de: p.de, ate: p.ate < p.de ? p.de : p.ate, motivo: (p.motivo || "").trim() })),
    semanas: (c.semanas || []).map((w) => Math.max(0, Math.round((Number(w) || 0) * 2) / 2)),
    instrumentos: (c.instrumentos || []).map((i, k) => ({ id: i.id || `i${k + 1}`, titulo: (i.titulo || `Avaliação ${k + 1}`).trim(), de: Number(i.de) || 1, ate: Math.max(Number(i.de) || 1, Number(i.ate) || 1), data: i.data || "", rec: i.rec || "" })),
  };
}
const ordenado = (v) => (Array.isArray(v) ? v.map(ordenado) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenado(v[k])])) : v);
export const mesmoCronograma = (a, b) => (!a || !b ? !a && !b : JSON.stringify(ordenado(normalizarCronograma(a))) === JSON.stringify(ordenado(normalizarCronograma(b))));

export async function salvarCronograma(turma, c) {
  const limpo = { ...normalizarCronograma(c), atualizadoEm: new Date().toISOString() };
  await salvarConfigAvaliacao(turma, { cronograma: limpo }); // merge: os demais campos da avaliação ficam como estão
  auditar("Salvou o cronograma da turma", `${turma.nome} — ${disciplinaPorId(turma.disciplina)?.sigla}: ${limpo.instrumentos.length} instrumento(s), ${dataBR(limpo.inicio)} a ${dataBR(limpo.fim)}`);
  return limpo;
}

// ---------- impressão (A4 retrato) ----------
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x]));
export function imprimirCronograma(turma, c, listas, { cabecalhoEscola } = {}, cabecalhoHtml = "") {
  const d = disciplinaPorId(turma.disciplina);
  const cal = calendario(c, turma.disciplina, listas);
  const linhas = cal.map((s) => {
    const mods = s.util ? (s.fechamento ? "<i>Fechamento: recuperações finais e conferência</i>" : s.modulos.map((m) => `<b>${m.n}.</b> ${esc(m.nome)}`).join("<br>")) : `<i>${esc(s.pausa || "Sem atividade")}</i>`;
    const ev = s.eventos.map((e) => `${curta(e.data)} — ${esc(e.texto)}`).join("<br>");
    return `<tr class="${s.util ? "" : "pausa"}"><td class="c">${s.n || "—"}</td><td class="c">${curta(s.de)} a ${curta(s.ate)}</td><td>${mods}</td><td>${ev}</td></tr>`;
  }).join("");
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cronograma - ${esc(d?.sigla)} - ${esc(turma.nome)}</title><style>
  @page { size: A4 portrait; margin: 12mm; } * { box-sizing: border-box; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: Arial, sans-serif; font-size: 9.5pt; color: #000; margin: 0; }
  @media screen { body { background: #888; } .folha { background: #fff; width: 210mm; margin: 0 auto; padding: 12mm; } }
  h1 { font-size: 13pt; margin: 3mm 0 1mm; } .id { margin: 0 0 3mm; font-size: 9.5pt; }
  table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #000; padding: 1.4mm 2mm; vertical-align: top; text-align: left; }
  th { background: #e6e6e6; } td.c, th.c { text-align: center; white-space: nowrap; } tr.pausa td { background: #f2f2f2; color: #444; }
  tr { page-break-inside: avoid; } .nota { font-size: 8.5pt; margin-top: 2mm; }
  .cab { display: grid; grid-template-columns: 30mm 1fr 30mm; align-items: center; text-align: center; font-weight: bold; font-size: 9pt; }
  .cab p { margin: 0; } .cab img.band { width: 22mm; } .cab img.cedup { width: 28mm; } .cab .esq { display: flex; flex-direction: column; align-items: center; } .cab img.gov { display: none; } .cab .menor { font-size: 8pt; font-weight: normal; }
  </style></head><body><div class="folha">
  ${cabecalhoEscola ? cabecalhoHtml : ""}
  <h1>Cronograma da turma — ${esc(d?.nome)}</h1>
  <p class="id"><b>Turma:</b> ${esc(turma.nome)} · <b>Semestre:</b> ${esc(turma.semestre)} (${dataBR(c.inicio)} a ${dataBR(c.fim)}) · <b>Professor:</b> ${esc(turma.professorNome || "")} · <b>Carga horária:</b> ${esc(d?.ch)} h</p>
  <table><colgroup><col style="width:8%"><col style="width:15%"><col style="width:45%"><col style="width:32%"></colgroup>
  <thead><tr><th class="c">Semana</th><th class="c">Período</th><th>Módulo(s) a estudar</th><th>Avaliações e recuperações</th></tr></thead>
  <tbody>${linhas}</tbody></table>
  <p class="nota">O estudo é feito na plataforma, no horário de cada aluno: a semana indica o módulo previsto. As datas de avaliação são o prazo de entrega; cada avaliação tem a sua recuperação paralela.</p>
  </div><script>window.onload = () => setTimeout(() => window.print(), 400);</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) throw new Error("O navegador bloqueou a janela de impressão. Permita pop-ups para o CTC e tente de novo.");
  w.document.open(); w.document.write(html); w.document.close();
}
