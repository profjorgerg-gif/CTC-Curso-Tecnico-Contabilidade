// Caderno de estudos da disciplina (proposta de 14/12/2026): uma apostila para imprimir ou salvar
// em PDF, montada a partir do conteúdo que já está no CTC — ementa, teoria dos módulos, exercícios
// de fixação (com espaço para resolver no papel), o passo "No CTC" de cada módulo e as referências.
// As respostas comentadas são opcionais e só o professor pode incluí-las (no CTC, o aluno vê a
// resposta só depois de tentar). Sem o cabeçalho da escola por padrão; o professor pode incluir.
import { disciplinaPorId } from "../dados/disciplinas";
import { EMENTAS, FONTE_EMENTAS } from "../dados/ementas";
import { teoriaDo } from "../dados/teoria";
import { praticasDo, CONTAS_BALANCO } from "../dados/praticas";
import { passoDo } from "./trilha";
import { carregarPlano } from "./contabil";
import { kardex } from "./estoque";
import { dre } from "./demonstracoes";
import { SIMBOLO_SVG } from "../componentes/Simbolo";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rico = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const fmt = (v) => Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n2 = (n) => String(n).padStart(2, "0");
const vazias = (n, cols) => Array.from({ length: n }, () => `<tr>${"<td>&nbsp;</td>".repeat(cols)}</tr>`).join("");

// ---------- teoria ----------
function tabela(t) {
  const cab = t.cab?.some((c) => c) ? `<thead><tr>${t.cab.map((c) => `<th>${rico(c)}</th>`).join("")}</tr></thead>` : "";
  return `<table class="t">${cab}<tbody>${t.linhas.map((l) => `<tr>${l.map((c) => `<td>${rico(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function bloco(b) {
  if (b.t === "p") return `<p>${rico(b.texto)}</p>`;
  if (b.t === "lista") { const tag = b.numerada ? "ol" : "ul"; return `<${tag}>${b.itens.map((x) => `<li>${rico(x)}</li>`).join("")}</${tag}>`; }
  if (b.t === "tabela") return tabela(b);
  if (b.t === "destaque") return `<div class="destaque">${rico(b.texto)}</div>`;
  if (b.t === "exemplo") {
    return `<div class="exemplo"><div class="rot">${esc(b.titulo || "Exemplo")}</div>${b.itens ? `<ul>${b.itens.map((x) => `<li>${rico(x)}</li>`).join("")}</ul>` : ""}${b.tabela ? tabela(b.tabela) : ""}</div>`;
  }
  return "";
}

// ---------- exercícios no papel ----------
const nomeConta = (plano, c) => plano?.porCodigo?.[c]?.nome || c;
const nomeBalanco = (id) => CONTAS_BALANCO.find((c) => c.id === id)?.nome || id;
const fatosLista = (fatos) => `<ol class="fatos">${fatos.map((f) => `<li>${f.data ? `<b>${esc(f.data)}</b> — ` : ""}${rico(f.texto)}</li>`).join("")}</ol>`;
const quadroBP = (titulo) => `<div class="quadro"><div class="qt">${titulo}</div><table class="t resp"><thead><tr><th>Ativo</th><th class="v">R$</th><th>Passivo + PL</th><th class="v">R$</th></tr></thead><tbody>${vazias(5, 4)}<tr><td><b>Total</b></td><td></td><td><b>Total</b></td><td></td></tr></tbody></table></div>`;
const razonete = () => `<div class="raz"><div class="raz-nome"></div><div class="raz-t"><div></div><div></div></div></div>`;

function exercicio(ex, plano, num) {
  const cab = `<h4>Exercício ${num} — ${esc(ex.titulo)}</h4>`;
  if (ex.tipo === "balanco-sucessivo") {
    return `${cab}<p class="instr">Monte o Balanço Patrimonial depois de cada fato. O balanço de cada fato parte do balanço do fato anterior.</p>${fatosLista(ex.fatos)}
      <div class="grade2">${ex.fatos.map((_, i) => quadroBP(`Balanço depois do fato ${i + 1}`)).join("")}</div>`;
  }
  if (ex.tipo === "razonetes") {
    const si = ex.saldosIniciais?.length ? `<p class="instr"><b>Saldos iniciais (SI):</b> ${ex.saldosIniciais.map((s) => `${esc(nomeConta(plano, s.conta))} ${fmt(s.valor)} ${s.d}`).join(" · ")}</p>` : "";
    const linhas = ex.fatos.reduce((s, f) => s + Math.max(2, f.partidas.length), 0);
    return `${cab}<p class="instr">Faça o lançamento de cada fato (conta debitada, conta creditada e valor). Depois, passe para os razonetes e apure o saldo de cada um.</p>${si}${fatosLista(ex.fatos)}
      <table class="t resp"><thead><tr><th class="c" style="width:12%">Fato</th><th>Conta</th><th class="c" style="width:10%">D/C</th><th class="v" style="width:20%">Valor (R$)</th></tr></thead><tbody>${vazias(linhas, 4)}</tbody></table>
      <div class="razonetes">${Array.from({ length: 8 }, razonete).join("")}</div>`;
  }
  if (ex.tipo === "classificar-contas") {
    return `${cab}<p class="instr">Para cada conta, escreva o grupo, a natureza do saldo (devedora ou credora) e se ela recebe lançamento (analítica) ou não (sintética).</p>
      <table class="t resp"><thead><tr><th>Conta</th><th style="width:20%">Grupo</th><th style="width:18%">Natureza</th><th style="width:18%">Recebe lançamento?</th></tr></thead>
      <tbody>${ex.contas.map((c) => `<tr><td><span class="mono">${esc(c)}</span> ${esc(nomeConta(plano, c))}</td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
  }
  if (ex.tipo === "ficha-estoque") {
    const ficha = (m) => `<div class="qt">Ficha de controle de estoque — ${m}</div><table class="t resp ficha"><thead><tr><th rowspan="2">Movimento</th><th colspan="3">Entradas</th><th colspan="3">Saídas</th><th colspan="3">Saldo</th></tr><tr>${"<th>Qtd</th><th>Unit.</th><th>Total</th>".repeat(3)}</tr></thead><tbody>${ex.movimentos.map((_, i) => `<tr><td class="c">${i + 1}</td>${"<td></td>".repeat(9)}</tr>`).join("")}</tbody></table>`;
    return `${cab}<p class="instr">Preencha a ficha pelo PEPS e depois pela Média Ponderada Móvel: o custo de cada saída e o saldo (unidades e reais) depois de cada movimento.</p>${fatosLista(ex.movimentos)}${ficha("PEPS")}${ficha("Média Ponderada Móvel")}`;
  }
  if (ex.tipo === "balancete") {
    return `${cab}<p class="instr">${rico(ex.instrucao)}</p>${fatosLista(ex.fatos)}
      <table class="t resp"><thead><tr><th rowspan="2">Conta</th><th colspan="2">Movimento</th><th colspan="2">Saldo</th></tr><tr><th class="v">Débito</th><th class="v">Crédito</th><th class="v">Devedor</th><th class="v">Credor</th></tr></thead><tbody>${vazias(10, 5)}<tr><td><b>Totais</b></td><td></td><td></td><td></td><td></td></tr></tbody></table>`;
  }
  if (ex.tipo === "montar-dre") {
    return `${cab}<p class="instr">${rico(ex.instrucao)}</p>
      <table class="t"><thead><tr><th>Conta de resultado (balancete)</th><th class="v">Saldo (R$)</th></tr></thead><tbody>${ex.contas.map((c) => `<tr><td><span class="mono">${esc(c.codigo)}</span> ${esc(c.nome)}</td><td class="v">${fmt(c.saldo)} ${c.natureza}</td></tr>`).join("")}</tbody></table>
      <div class="qt">DRE — ${esc(ex.empresa)}</div><table class="t resp"><thead><tr><th>Linha da DRE</th><th class="v" style="width:25%">R$</th></tr></thead><tbody>${vazias(14, 2)}</tbody></table>`;
  }
  if (ex.tipo === "montar-linhas") {
    return `${cab}<p class="instr">${rico(ex.instrucao)}</p>${ex.dica ? `<p class="dica"><b>Dica:</b> ${rico(ex.dica)}</p>` : ""}
      <table class="t"><tbody>${ex.dados.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="v">${esc(b)}</td></tr>`).join("")}</tbody></table>
      <div class="qt">${esc(ex.montar || "Monte a demonstração")} — ${esc(ex.empresa)}</div><table class="t resp"><thead><tr><th>Linha</th><th class="v" style="width:25%">R$</th></tr></thead><tbody>${vazias(ex.linhas.length, 2)}</tbody></table>`;
  }
  return `${cab}<p class="instr">${rico(ex.instrucao || "")}</p>`;
}

// ---------- respostas comentadas (opcional, só o professor inclui) ----------
function resposta(ex, plano, num) {
  const cab = `<h4>Exercício ${num} — ${esc(ex.titulo)}</h4>`;
  if (ex.tipo === "balanco-sucessivo") {
    return cab + `<ol class="fatos">${ex.fatos.map((f) => `<li>${rico(f.explicacao || "")}<br><span class="peq">${Object.entries(f.saldos).map(([k, v]) => `${esc(nomeBalanco(k))} ${fmt(v)}`).join(" · ")}</span></li>`).join("")}</ol>`;
  }
  if (ex.tipo === "razonetes" || ex.tipo === "balancete") {
    const fatos = `<ol class="fatos">${ex.fatos.map((f) => `<li>${f.partidas.map((p) => `<b>${p.d}</b> ${esc(nomeConta(plano, p.conta))} ${fmt(p.valor)}`).join(" · ")}${f.explicacao ? `<br><span class="peq">${rico(f.explicacao)}</span>` : ""}</li>`).join("")}</ol>`;
    if (ex.tipo === "razonetes") return cab + fatos + (ex.conclusao ? `<p class="peq">${rico(ex.conclusao)}</p>` : "");
    const mov = {};
    for (const f of ex.fatos) for (const p of f.partidas) { mov[p.conta] ??= { D: 0, C: 0 }; mov[p.conta][p.d] += p.valor; }
    const cods = Object.keys(mov).sort();
    let tD = 0, tC = 0, sD = 0, sC = 0;
    const linhas = cods.map((c) => {
      const { D, C } = mov[c]; const s = D - C; tD += D; tC += C; if (s > 0) sD += s; else sC += -s;
      return `<tr><td>${esc(nomeConta(plano, c))}</td><td class="v">${fmt(D)}</td><td class="v">${fmt(C)}</td><td class="v">${s > 0 ? fmt(s) : ""}</td><td class="v">${s < 0 ? fmt(-s) : ""}</td></tr>`;
    }).join("");
    return cab + `<table class="t"><thead><tr><th>Conta</th><th class="v">Mov. D</th><th class="v">Mov. C</th><th class="v">Saldo D</th><th class="v">Saldo C</th></tr></thead><tbody>${linhas}<tr><td><b>Totais</b></td><td class="v"><b>${fmt(tD)}</b></td><td class="v"><b>${fmt(tC)}</b></td><td class="v"><b>${fmt(sD)}</b></td><td class="v"><b>${fmt(sC)}</b></td></tr></tbody></table>${ex.conclusao ? `<p class="peq">${rico(ex.conclusao)}</p>` : ""}`;
  }
  if (ex.tipo === "classificar-contas") {
    return cab + `<table class="t"><thead><tr><th>Conta</th><th>Grupo</th><th>Natureza</th><th>Recebe lançamento?</th></tr></thead><tbody>${ex.contas.map((c) => {
      const k = plano?.porCodigo?.[c];
      return `<tr><td><span class="mono">${esc(c)}</span> ${esc(k?.nome || "")}</td><td>${esc(k?.grupo || "")}</td><td>${esc(k?.natureza || "")}</td><td>${k ? (k.aceitaLancamento ? "Sim (analítica)" : "Não (sintética)") : ""}</td></tr>`;
    }).join("")}</tbody></table>`;
  }
  if (ex.tipo === "ficha-estoque") {
    const movs = ex.movimentos.map((m) => ({ tipo: m.tipo, quantidade: m.quantidade, valorUnit: m.valorUnit }));
    return cab + ["peps", "media"].map((mt) => {
      const k = kardex(movs, mt);
      return `<div class="qt">${mt === "peps" ? "PEPS" : "Média Ponderada Móvel"} — CMV ${fmt(k.cmv)}</div><table class="t"><thead><tr><th>Movimento</th><th class="v">Custo da saída</th><th class="v">Saldo (un)</th><th class="v">Saldo (R$)</th></tr></thead><tbody>${k.linhas.map((l, i) => `<tr><td>${i + 1}. ${esc(ex.movimentos[i].texto)}</td><td class="v">${l.custoSaida != null ? fmt(l.custoSaida) : "—"}</td><td class="v">${l.saldoQtd}</td><td class="v">${fmt(l.saldoValor)}</td></tr>`).join("")}</tbody></table>`;
    }).join("");
  }
  if (ex.tipo === "montar-dre") {
    const plano2 = { lancaveis: ex.contas.map((c) => ({ codigo: c.codigo, nome: c.nome })) };
    const saldos = Object.fromEntries(ex.contas.map((c) => [c.codigo, c.natureza === "D" ? { devedor: c.saldo } : { credor: c.saldo }]));
    const d = dre(plano2, [], saldos);
    return cab + `<table class="t">${d.linhas.filter((l) => l.valor).map((l) => `<tr class="${l.tipo}"><td>${esc(l.rotulo)}</td><td class="v">${fmt(l.valor)}</td></tr>`).join("")}</table>`;
  }
  if (ex.tipo === "montar-linhas") {
    return cab + `<table class="t">${ex.linhas.map((l) => `<tr class="${l.tipo}"><td>${esc(l.rotulo)}</td><td class="v">${fmt(l.valor)}</td></tr>`).join("")}</table>${ex.depois ? `<p class="peq">${rico(ex.depois)}</p>` : ""}`;
  }
  return "";
}

// ---------- ementa ----------
function ementaHtml(e) {
  if (!e) return "";
  const f = e.fonte || FONTE_EMENTAS;
  const objeto = e.topicos?.length
    ? `<ol>${e.topicos.map((t) => `<li><b>${esc(t.t)}</b>: ${t.itens.map(esc).join("; ")}</li>`).join("")}</ol>`
    : `<p>${esc(e.objeto)}</p>`;
  return `${e.objetivo?.length ? `<h3>Objetivo de aprendizagem</h3>${e.objetivo.map((o) => `<p>${esc(o)}</p>`).join("")}` : ""}
    <h3>Objeto do conhecimento</h3>${objeto}
    <h3>Habilidades</h3><ul>${e.habilidade.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
    <p class="peq">Fonte: ${esc(f.autor)} <b>${esc(f.titulo)}</b>${esc(f.resto)} ${esc(e.paginas || "")}.</p>`;
}

const ESTILO = `
@page { size: A4 portrait; margin: 16mm 15mm 16mm 18mm;
  @bottom-left { content: var(--rodape); font: 8pt Arial, sans-serif; color: #555; }
  @bottom-right { content: "Página " counter(page); font: 8pt Arial, sans-serif; color: #555; } }
@page capa { @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; }
html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Georgia, "Times New Roman", serif; font-size: 10.5pt; line-height: 1.5; color: #111; margin: 0; }
@media screen { body { background: #777; } .pag { background: #fff; width: 210mm; min-height: 297mm; margin: 8mm auto; padding: 16mm 15mm 16mm 18mm; box-shadow: 0 2px 10px rgba(0,0,0,.4); } }
@media print { .pag { break-after: page; } .pag:last-child { break-after: auto; } }
h1, h2, h3, h4, .qt, .rot, th { font-family: Arial, Helvetica, sans-serif; }
h2 { font-size: 15pt; margin: 0 0 1mm; color: #1d3b38; }
h3 { font-size: 11.5pt; margin: 5mm 0 1.5mm; color: #1d3b38; break-after: avoid; }
h4 { font-size: 10.5pt; margin: 5mm 0 1.5mm; break-after: avoid; }
p { margin: 0 0 2.2mm; } ul, ol { margin: 0 0 2.5mm; padding-left: 6mm; } li { margin-bottom: 1mm; }
.mono { font-family: "Courier New", monospace; font-size: 9pt; }
.peq { font-size: 8.8pt; color: #333; }
table.t { width: 100%; border-collapse: collapse; margin: 1.5mm 0 3mm; font-size: 9.3pt; font-family: Arial, sans-serif; break-inside: avoid; }
table.t th, table.t td { border: 0.6pt solid #555; padding: 1.2mm 1.8mm; vertical-align: top; text-align: left; }
table.t th { background: #e5ece9; } table.t td.v, table.t th.v { text-align: right; white-space: nowrap; } table.t td.c, table.t th.c { text-align: center; }
table.resp td { height: 7mm; } table.ficha th, table.ficha td { padding: 0.8mm 1mm; font-size: 8.3pt; text-align: center; }
tr.subtotal td { font-weight: bold; } tr.final td { font-weight: bold; background: #eef3f1; }
.destaque { border-left: 3pt solid #b8873f; background: #f7f0e4; padding: 2mm 3mm; margin: 2mm 0 3mm; break-inside: avoid; }
.exemplo { border: 0.8pt dashed #7a8f8a; padding: 2mm 3mm; margin: 2mm 0 3mm; break-inside: avoid; }
.exemplo .rot { font-size: 8.5pt; font-weight: bold; text-transform: uppercase; letter-spacing: .4pt; color: #2f6b5a; margin-bottom: 1mm; }
.instr { font-style: italic; } .dica { font-size: 9pt; }
.fatos li { margin-bottom: 1.2mm; }
.qt { font-size: 9pt; font-weight: bold; margin: 2mm 0 0.5mm; }
.grade2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 5mm; } .grade2 .quadro table { font-size: 8.5pt; } .grade2 table.resp td { height: 6mm; }
.razonetes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm 6mm; margin: 3mm 0; break-inside: avoid; }
.raz-nome { border-bottom: 1.2pt solid #000; height: 7mm; } .raz-t { display: grid; grid-template-columns: 1fr 1fr; height: 26mm; } .raz-t div:first-child { border-right: 1.2pt solid #000; }
.no-ctc { border: 1pt solid #1d3b38; border-radius: 2mm; padding: 2.5mm 3.5mm; margin: 4mm 0; break-inside: avoid; font-family: Arial, sans-serif; font-size: 9.5pt; }
.no-ctc b.t { display: block; color: #1d3b38; margin-bottom: 0.8mm; }
.anot { margin-top: 4mm; break-inside: avoid; } .anot .l { border-bottom: 0.5pt solid #999; height: 7.5mm; }
.mod-cab { border-bottom: 2pt solid #1d3b38; padding-bottom: 2mm; margin-bottom: 4mm; }
.mod-cab .n { font-family: Arial, sans-serif; font-size: 9pt; letter-spacing: 1.5pt; color: #b8873f; font-weight: bold; }
.resumo { font-style: italic; color: #333; }
.fontes { margin-top: 4mm; font-size: 8.5pt; color: #333; break-inside: avoid; } .fontes p { margin: 0 0 1mm; }
/* capa */
.capa { page: capa; display: flex; flex-direction: column; justify-content: space-between; min-height: 262mm; }
.capa .topo { text-align: center; margin-top: 18mm; }
.capa svg { width: 38mm; height: 38mm; }
.capa .marca { font-family: Arial, sans-serif; font-size: 10pt; letter-spacing: 3pt; color: #1d3b38; margin-top: 3mm; text-transform: uppercase; }
.capa .tipo { font-family: Arial, sans-serif; font-size: 11pt; letter-spacing: 2pt; color: #b8873f; margin-top: 22mm; text-transform: uppercase; font-weight: bold; }
.capa h1 { font-size: 26pt; margin: 3mm 0 1mm; color: #1d3b38; }
.capa .sigla { font-family: Arial, sans-serif; font-size: 14pt; color: #555; }
.capa .dados { font-family: Arial, sans-serif; font-size: 10pt; border-top: 1pt solid #1d3b38; padding-top: 4mm; }
.capa .dados .l { display: grid; grid-template-columns: 28mm 1fr; margin-bottom: 4mm; } .capa .dados .l span:last-child { border-bottom: 0.6pt solid #555; }
.sumario { list-style: none; padding-left: 0; } .sumario li { border-bottom: 0.5pt dotted #aaa; padding: 0.8mm 0; margin: 0; }
.cab { display: grid; grid-template-columns: 30mm 1fr 30mm; align-items: center; text-align: center; font-weight: bold; font-size: 9pt; font-family: Arial, sans-serif; margin-bottom: 4mm; }
.cab p { margin: 0; } .cab img.band { width: 22mm; } .cab img.cedup { width: 28mm; } .cab .esq { display: flex; flex-direction: column; align-items: center; } .cab img.gov { display: none; } .cab .menor { font-size: 8pt; font-weight: normal; }
`;

/** Monta o HTML do caderno. op: { respostas, cabecalhoEscola, cabecalhoHtml } */
export async function montarCaderno(disciplinaId, op = {}) {
  const d = disciplinaPorId(disciplinaId);
  const e = EMENTAS[disciplinaId];
  let plano = null;
  try { plano = await carregarPlano(); } catch { plano = null; }
  const modulos = d.modulos.map((nome, i) => ({ n: i + 1, nome, teoria: teoriaDo(disciplinaId, i + 1), praticas: praticasDo(disciplinaId, i + 1), passo: passoDo(disciplinaId, i + 1) }));
  const prontos = modulos.filter((m) => m.teoria);
  let numEx = 0;
  const exs = [];

  const capa = `<section class="pag"><div class="capa">
    <div>${op.cabecalhoEscola ? op.cabecalhoHtml || "" : ""}<div class="topo">${SIMBOLO_SVG("#b8873f")}<div class="marca">Conhecimento, Técnica e Competência</div>
    <div class="tipo">Caderno de estudos</div><h1>${esc(d.nome)}</h1><div class="sigla">${esc(d.sigla)}${d.ch ? ` · ${d.ch} horas` : ""} · ${prontos.length} módulo(s)</div></div></div>
    <div class="dados"><div class="l"><span>Aluno(a)</span><span></span></div><div class="l"><span>Turma</span><span></span></div><div class="l"><span>Professor(a)</span><span></span></div>
    <p class="peq" style="margin-top:4mm">Este caderno acompanha a trilha da disciplina no CTC (ctccontabil.com.br). Estude a teoria, resolva os exercícios no papel e depois faça a prática na sua empresa no CTC.</p></div>
  </div></section>`;

  const abertura = `<section class="pag">
    <h2>Como usar este caderno</h2>
    <ol><li><b>Leia a teoria</b> do módulo com calma; os quadros "Exemplo" mostram o conteúdo aplicado.</li>
    <li><b>Resolva os exercícios</b> no espaço do caderno, a lápis. No CTC, o mesmo exercício corrige na hora e mostra a resposta depois que você tenta.</li>
    <li><b>Faça o passo "No CTC"</b>: a prática na sua empresa, na plataforma.</li>
    <li><b>Anote as dúvidas</b> nas linhas de cada módulo e leve para a aula.</li></ol>
    <h2 style="margin-top:6mm">Sumário</h2>
    <ul class="sumario">${modulos.map((m) => `<li><b>Módulo ${n2(m.n)}</b> — ${esc(m.teoria?.titulo || m.nome)}${m.teoria ? (m.praticas.length ? ` <span class="peq">(${m.praticas.length} exercício${m.praticas.length > 1 ? "s" : ""})</span>` : "") : ` <span class="peq">(em preparação)</span>`}</li>`).join("")}
    ${op.respostas ? "<li><b>Respostas comentadas</b></li>" : ""}<li><b>Referências</b></li></ul>
    ${e ? `<h2 style="margin-top:6mm">Ementa oficial</h2>${ementaHtml(e)}` : ""}
  </section>`;

  const corpo = prontos.map((m) => {
    const ex = m.praticas.map((p) => { numEx += 1; exs.push({ p, num: numEx, mod: m.n }); return exercicio(p, plano, numEx); }).join("");
    return `<section class="pag">
      <div class="mod-cab"><div class="n">MÓDULO ${n2(m.n)}</div><h2>${esc(m.teoria.titulo)}</h2>${m.teoria.resumo ? `<p class="resumo">${esc(m.teoria.resumo)}</p>` : ""}</div>
      ${m.teoria.secoes.map((s) => `<h3>${esc(s.titulo)}</h3>${s.blocos.map(bloco).join("")}`).join("")}
      ${ex ? `<h3 style="margin-top:7mm">Exercícios de fixação</h3>${ex}` : ""}
      ${m.passo ? `<div class="no-ctc"><b class="t">No CTC</b>${rico(m.passo.texto.replace(/ logo acima/g, " na página do módulo"))}</div>` : ""}
      <div class="anot"><b style="font-family:Arial;font-size:9pt">Minhas anotações e dúvidas</b>${'<div class="l"></div>'.repeat(5)}</div>
      ${m.teoria.fontes?.length ? `<div class="fontes"><b>Fontes do módulo</b>${m.teoria.fontes.map((f) => `<p>${esc(f)}</p>`).join("")}</div>` : ""}
    </section>`;
  }).join("");

  const respostas = op.respostas && exs.length ? `<section class="pag"><h2>Respostas comentadas</h2><p class="peq">Para conferir depois de resolver. No CTC, cada exercício também corrige na hora.</p>
    ${exs.map(({ p, num, mod }, i) => `${i === 0 || exs[i - 1].mod !== mod ? `<h3>Módulo ${n2(mod)} — ${esc(teoriaDo(disciplinaId, mod)?.titulo || "")}</h3>` : ""}${resposta(p, plano, num)}`).join("")}</section>` : "";

  const refs = e ? `<section class="pag"><h2>Referências</h2><h3>Bibliografia básica (ementa)</h3><ul>${e.basica.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
    ${e.complementar?.length ? `<h3>Bibliografia complementar (ementa)</h3><ul>${e.complementar.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}</section>` : "";

  const rodape = `"CTC · Caderno de estudos · ${d.sigla} — ${d.nome.replace(/"/g, "")}"`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Caderno de estudos - ${esc(d.sigla)} - ${esc(d.nome)}</title>
    <style>:root { --rodape: ${rodape}; } ${ESTILO.replace("var(--rodape)", rodape)}</style></head><body>${capa}${abertura}${corpo}${respostas}${refs}</body></html>`;
}

/** Abre o caderno numa janela e chama a impressão (o navegador oferece "Salvar como PDF"). */
export async function imprimirCaderno(disciplinaId, op = {}) {
  const w = window.open("", "_blank");
  if (!w) throw new Error("O navegador bloqueou a janela do caderno. Permita pop-ups para o CTC e tente de novo.");
  w.document.open(); w.document.write("<p style='font-family:Arial;padding:20px'>Montando o caderno de estudos…</p>"); w.document.close();
  const html = await montarCaderno(disciplinaId, op);
  w.document.open(); w.document.write(html.replace("</body>", "<script>window.onload = () => setTimeout(() => window.print(), 500);<\/script></body>")); w.document.close();
}
