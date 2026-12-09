// Certificação (aprovada em 02/12/2026): certificado de conclusão de estudos, frente e verso
// (A4 paisagem), emitido pela plataforma "CTC — Conhecimento, Técnica e Competência", SEM vínculo
// com o Estado de SC nem com a escola. O curso é escolhido pelo professor na emissão.
// Só entram no certificado as disciplinas em que o aluno foi aprovado (média ≥ 6,0 e frequência ≥ 75%).
// Nada é gravado: o número do certificado é calculado a partir da turma e da matrícula.
import { lerNotasDaTurma, mediaDoAluno, MEDIA_MINIMA, FREQUENCIA_MINIMA, fmtNota } from "./notas";
import { disciplinaPorId, programaDe } from "../dados/disciplinas";
import { EMENTAS } from "../dados/ementas";
import { SIMBOLO_SVG } from "../componentes/Simbolo";

export const PLATAFORMA = "CTC — Conhecimento, Técnica e Competência";
export const CURSOS = ["Técnico em Contabilidade", "Técnico em Administração", "Técnico em Logística", "Técnico em Qualidade", "Técnico em Recursos Humanos", "Técnico em Marketing"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const dataExtenso = (iso) => (iso ? `${iso.slice(8, 10)} de ${MESES[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}` : "");

// conteúdo programático: os módulos da disciplina; sem módulos, o objeto do conhecimento da ementa
export const conteudoDe = (id) => {
  const d = disciplinaPorId(id);
  if (d?.modulos?.length) return programaDe(d);
  const o = EMENTAS[id]?.objeto;
  return o ? o.split(/;\s*/).map((t) => t.trim()).filter(Boolean) : [];
};

// número do certificado: estável para a mesma turma e matrícula (sem gravar nada)
export function numeroCertificado(turmaId, matricula, ano) {
  let h = 2166136261;
  for (const c of `${turmaId}|${matricula}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return `CTC-${ano}-${h.toString(36).toUpperCase().padStart(7, "0").slice(-7)}`;
}

const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));

// notas e frequência de cada aluno em cada disciplina da turma (as que o professor enxerga)
// revisão da CB (09/12/2026): a disciplina só entra com o semestre encerrado e a frequência lançada
export async function lerResultados(turmasDaDisciplina) {
  const porDisc = await Promise.all(turmasDaDisciplina.map(async (t) => ({ id: t.disciplina, encerrado: !!t.avaliacao?.semestreEncerrado, ...(await lerNotasDaTurma(t)) })));
  return (matricula) => porDisc.map(({ id, encerrado, avaliacoes, frequencias }) => {
    const media = mediaDoAluno(avaliacoes, matricula, encerrado);
    const freq = num(frequencias?.[matricula]);
    const aprovado = encerrado && media != null && media >= MEDIA_MINIMA && freq != null && freq >= FREQUENCIA_MINIMA;
    const motivo = !encerrado ? "semestre não encerrado" : media == null ? "sem notas" : media < MEDIA_MINIMA ? "média abaixo de 6,0" : freq == null ? "frequência não lançada" : freq < FREQUENCIA_MINIMA ? "frequência abaixo de 75%" : "";
    return { id, media, freq, aprovado, motivo };
  });
}

// ---------- impressão ----------
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lista = (nomes) => (nomes.length <= 1 ? nomes.join("") : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`);

const ESTILO = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
html,body { margin:0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Times New Roman", Times, serif; color:#1b1b1b; }
@media screen { body { background:#888; } .folha { margin:0 auto 6mm; } }
.folha { width:297mm; height:210mm; background:#fff; position:relative; overflow:hidden; page-break-after:always; break-after:page; }
.folha:last-child { page-break-after:auto; break-after:auto; }
.moldura { position:absolute; inset:9mm; border:2.2mm solid #1f4e5a; }
.moldura::after { content:""; position:absolute; inset:2.2mm; border:0.5mm solid #b8893b; }
.conteudo { position:absolute; inset:16mm 20mm 21mm; display:flex; flex-direction:column; }
.marca { display:flex; align-items:center; justify-content:center; gap:5mm; margin-top:2mm }
.marca .simb svg { width:22mm; height:22mm; display:block }
.marca .ctc { font-family:"Courier New", monospace; font-weight:bold; font-size:30pt; color:#b8893b; letter-spacing:2pt }
.marca .mt { font-size:15pt; font-weight:bold; color:#1f4e5a; line-height:1.2 } .marca small { font-size:9.5pt; font-weight:normal; color:#555; letter-spacing:.5pt }
h1 { font-size:34pt; letter-spacing:6pt; text-align:center; margin:6mm 0 0; color:#1f4e5a; }
.sub { text-align:center; font-size:12pt; letter-spacing:2pt; color:#b8893b; margin:1mm 0 6mm; text-transform:uppercase }
.texto { font-size:15pt; line-height:1.65; text-align:justify; margin:0 6mm; }
.nome { display:block; text-align:center; font-size:24pt; font-weight:bold; font-style:italic; margin:2mm 0; }
.local { text-align:right; font-size:13pt; margin:6mm 6mm 0 }
.ass { margin-top:auto; display:flex; justify-content:space-around; font-size:11pt; text-align:center }
.ass div { width:90mm; border-top:0.3mm solid #1b1b1b; padding-top:1.5mm }
.reg { position:absolute; left:0; right:0; text-align:center; bottom:15.5mm; font-size:8.5pt; color:#555; font-family:Arial, sans-serif }
h2 { text-align:center; font-size:15pt; margin:0 0 1mm; color:#1f4e5a; letter-spacing:2pt }
.idv { text-align:center; font-size:10.5pt; margin:0 0 3mm }
table { width:100%; border-collapse:collapse; font-size:9.5pt; }
th,td { border:0.3mm solid #1f4e5a; padding:1.4mm 2mm; vertical-align:top; text-align:left }
th { background:#1f4e5a; color:#fff; text-align:center }
td.c { text-align:center; vertical-align:middle; white-space:nowrap }
td.disc { font-weight:bold }
td ul { margin:0; padding-left:4mm } td li { margin:0 0 .3mm }
tfoot td { font-weight:bold; background:#f3ead9 }
.obs { font-size:8.5pt; margin-top:2.5mm; line-height:1.4; font-family:Arial, sans-serif; color:#333 }
`;

function folhas(c) {
  const discs = c.disciplinas;
  const total = discs.reduce((s, d) => s + (Number(d.ch) || 0), 0);
  const medias = discs.map((d) => d.media).filter((m) => m != null);
  const mediaGeral = medias.length ? Math.round((medias.reduce((a, b) => a + b, 0) / medias.length) * 10) / 10 : null;
  const nomes = discs.map((d) => `<b>${esc(d.nome)}</b>`);
  const ass = `<div class="ass"><div><b>${esc(c.professor || "Professor(a) Responsável")}</b><br>Professor(a) Responsável</div></div>`;
  const comFreq = c.frequencia;
  return `
<div class="folha"><div class="moldura"></div><div class="conteudo">
  <div class="marca"><span class="simb">${SIMBOLO_SVG("#b8893b")}</span><span class="mt">Conhecimento, Técnica e Competência<br><small><i>aprendizado na prática</i> · ctccontabil.com.br</small></span></div>
  <h1>CERTIFICADO</h1>
  <div class="sub">de conclusão de estudos</div>
  <p class="texto">Certificamos que <span class="nome">${esc(c.aluno)}</span>
    matrícula nº ${esc(c.matricula)}, concluiu com aproveitamento, na plataforma <b>${esc(PLATAFORMA.replace("—", "–"))}</b>, ${discs.length > 1 ? "as disciplinas" : "a disciplina"} ${lista(nomes)}, do <b>Curso ${esc(c.curso)}</b>, na turma ${esc(c.turma)}${c.periodo ? `, no período de ${esc(c.periodo)}` : ""}, totalizando a carga horária de estudos de <b>${total} horas</b>, conforme conteúdo programático, carga horária e notas descritos no verso.</p>
  <p class="local">${esc(c.local)}, ${esc(dataExtenso(c.data))}.</p>
  ${ass}
</div><div class="reg">Certificado nº ${esc(c.numero)} · ctccontabil.com.br</div></div>
<div class="folha"><div class="moldura"></div><div class="conteudo">
  <h2>CONTEÚDO PROGRAMÁTICO, CARGA HORÁRIA E NOTAS</h2>
  <p class="idv">${esc(c.aluno)} · Matrícula ${esc(c.matricula)} · Curso ${esc(c.curso)} · Turma ${esc(c.turma)}</p>
  <table>
    <thead><tr><th style="width:46mm">Disciplina</th><th style="width:16mm">CH</th><th style="width:16mm">Nota</th>${comFreq ? `<th style="width:20mm">Frequência</th>` : ""}<th>Conteúdo programático</th></tr></thead>
    <tbody>${discs.map((d) => `<tr><td class="disc">${esc(d.nome)}</td><td class="c">${esc(d.ch)} h</td><td class="c">${fmtNota(d.media)}</td>${comFreq ? `<td class="c">${d.freq == null ? "—" : `${String(d.freq).replace(".", ",")}%`}</td>` : ""}<td><ul>${d.conteudo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></td></tr>`).join("")}</tbody>
    <tfoot><tr><td>Carga horária total</td><td class="c">${total} h</td><td class="c">—</td>${comFreq ? `<td class="c">—</td>` : ""}<td>Média geral: ${fmtNota(mediaGeral)}</td></tr></tfoot>
  </table>
  <p class="obs">Critério de aprovação: média final ≥ 6,0 e frequência ≥ 75%. Nota = média final da disciplina na plataforma CTC. Certificado emitido pela plataforma ${esc(PLATAFORMA.replace("—", "–"))} (ctccontabil.com.br), sem vínculo com instituição de ensino ou órgão público.</p>
  ${ass}
</div><div class="reg">Certificado nº ${esc(c.numero)}</div></div>`;
}

export function imprimirCertificados(certificados) {
  if (!certificados.length) return;
  const titulo = certificados.length === 1 ? `Certificado - ${certificados[0].aluno}` : `Certificados - ${certificados[0].turma}`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>${ESTILO}</style></head><body>
${certificados.map(folhas).join("")}
<script>window.onload = () => setTimeout(() => window.print(), 400);</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) throw new Error("O navegador bloqueou a janela de impressão. Permita pop-ups para o CTC e tente de novo.");
  w.document.open(); w.document.write(html); w.document.close();
}
