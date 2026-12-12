// Trilha do aluno (aprovada em 05/10/2026): o que fazer depois de estudar cada módulo
// e a situação do aluno em cada um (estudado · questionário · prática no CTC).
import { lerEmpresa } from "./empresas";
import { lerEscrituracao } from "./escrituracao";
import { balancete } from "./contabil";
import { jaEncerrado } from "./demonstracoes";
import { ehQuestoes, finalidadeDe, listasDaTurma } from "./exercicios";
import { lerResposta } from "./questoes";
import { lerBoletim } from "./notas";
import { praticasDo } from "../dados/praticas";
import { montagemConcluida } from "../componentes/MontarDemonstracao";
import { marcaDoAluno, somenteLeitura } from "./visualizacao";

// Próximo passo de cada módulo. destino = rota do CTC (ex.: ["escrituracao", "saldos"]).
// pratica(x) diz se a prática no CTC está feita (null = módulo sem prática de escrituração).
const fatos = (x, ns) => ns.every((n) => x.esc?.lancamentos.some((l) => l.fatoOrientado === n));
export const TRILHA = {
  cb: {
    1: { texto: "Faça o exercício de balanços sucessivos da Cia. Vamos, logo acima. Para praticar mais, faça também os da Alfa Comercial e da Beta Comercial.", pratica: (x) => x.bsConcluido },
    2: { texto: "Faça o exercício \"Classifique as contas\" logo acima: para cada conta, o grupo, a natureza e se ela recebe lançamento. Se precisar, consulte o plano em Tabelas para consulta → Plano de Contas.", destino: ["banco"], botao: "Abrir Consultas", pratica: (x) => x.bsConcluido },
    3: { texto: "Faça o exercício de razonetes logo acima: lance os 9 fatos e apure o saldo de cada razonete.", pratica: (x) => x.bsConcluido },
    4: { texto: "Faça o exercício de abertura da Comercial Gama logo acima. Depois, na Escrituração, faça os Saldos Iniciais: o lançamento de abertura da sua empresa.", destino: ["escrituracao", "saldos"], botao: "Fazer os saldos iniciais", pratica: (x) => !!x.esc?.saldosGravados },
    5: { texto: "Faça o exercício \"Do Diário ao Razão\" logo acima. Depois, abra o Razão por conta da sua empresa e confira como a abertura aparece.", destino: ["escrituracao", "razao"], botao: "Abrir o Razão", pratica: (x) => x.bsConcluido },
    6: { texto: "Preencha a ficha de controle de estoque logo acima. Depois, lance os fatos orientados 1 a 4 (compras e vendas) na sua empresa e confira a ficha no Controle de estoque.", destino: ["escrituracao", "lancamentos"], botao: "Lançar compras e vendas", pratica: (x) => fatos(x, [1, 2, 3, 4]) },
    7: { texto: "Faça o exercício da folha de pagamento logo acima. Depois, lance os 8 fatos orientados na sua empresa e as listas que o professor enviar (inclusive a de regime de competência).", destino: ["escrituracao", "lancamentos"], botao: "Lançar os fatos", pratica: (x) => fatos(x, [1, 2, 3, 4, 5, 6, 7, 8]) },
    8: { texto: "Monte o balancete do exercício logo acima. Depois, abra o Balancete da sua empresa e confira se o total dos débitos é igual ao dos créditos.", destino: ["escrituracao", "balancete"], botao: "Abrir o Balancete", pratica: (x) => fatos(x, [1, 2, 3, 4, 5, 6, 7, 8]) && x.balanceteFecha },
    9: { texto: "Monte a DRE do exercício logo acima. Depois, na aba DRE da Escrituração, monte a DRE da sua empresa: o CTC confere antes de mostrar a pronta.", destino: ["escrituracao", "dre"], botao: "Montar a DRE da empresa", pratica: (x) => !!x.empresaId && montagemConcluida(`ctc-montar-dre-${x.empresaId}`) },
    10: { texto: "Faça o exercício de encerramento logo acima. Depois, na aba Encerramento (ARE), faça os lançamentos de encerramento da sua empresa: o CTC confere antes de gravar.", destino: ["escrituracao", "are"], botao: "Fazer o encerramento", pratica: (x) => x.encerrado },
    11: { texto: "Monte a DLPA do exercício logo acima. Depois do encerramento, lance a Reserva Legal e os dividendos da sua empresa e monte a DLPA na aba DLPA: o CTC confere antes de mostrar a pronta.", destino: ["escrituracao", "dlpa"], botao: "Montar a DLPA da empresa", pratica: (x) => !!x.empresaId && montagemConcluida(`ctc-montar-dlpa-${x.empresaId}`) },
    12: { texto: "Monte o Balanço do exercício logo acima. Depois do encerramento, monte o Balanço Patrimonial da sua empresa na aba Balanço: o CTC confere antes de mostrar o pronto.", destino: ["escrituracao", "balanco"], botao: "Montar o Balanço da empresa", pratica: (x) => !!x.empresaId && montagemConcluida(`ctc-montar-bp-${x.empresaId}`) },
  },
};
export const passoDo = (disciplina, numero) => TRILHA[disciplina]?.[numero] || null;

// "estudado" fica neste navegador (marcação do próprio aluno)
const chaveEstudo = (disc, n) => `ctc-estudado-${disc}-${String(n).padStart(2, "0")}`;
export function estudado(disc, n) {
  if (somenteLeitura()) return marcaDoAluno(`estudado-${disc}-${String(n).padStart(2, "0")}`); // visualização: o que o aluno marcou
  try { return localStorage.getItem(chaveEstudo(disc, n)) === "1"; } catch { return false; } }
export function marcarEstudado(disc, n, sim) {
  if (somenteLeitura()) return;
  try { if (sim) localStorage.setItem(chaveEstudo(disc, n), "1"); else localStorage.removeItem(chaveEstudo(disc, n)); } catch { /* sem armazenamento */ } }

function bsConcluido(disc, n) {
  // desde 09/12/2026 o progresso do aluno fica na nuvem e, em "Visualizar um aluno", é carregado neste navegador
  // conta o primeiro exercício do módulo (os demais são prática extra)
  return praticasDo(disc, n).slice(0, 1).every((ex) => {
    try { const p = JSON.parse(localStorage.getItem(`ctc-pratica-${ex.id}`) || "null"); return !!p && (ex.tipo === "balanco-sucessivo" ? p.fato >= ex.fatos.length : !!p.concluido); } catch { return false; }
  });
}

// módulo das questões de uma lista (ids "cb02-me01" → 2)
const moduloDasQuestoes = (lista) => {
  const m = (lista.questoes || [])[0]?.id?.match(/^[a-z]+(\d{2})-/);
  return m ? Number(m[1]) : null;
};

// situação do aluno em todos os módulos da disciplina, na primeira turma dela
export async function situacaoDoAluno(turma, matricula, plano, disciplina, totalModulos) {
  const empresa = await lerEmpresa(turma, matricula).catch(() => null);
  const esc = empresa ? await lerEscrituracao(empresa.id).catch(() => null) : null;
  const x = {
    empresaId: empresa?.id,
    esc,
    balanceteFecha: !!(esc && plano && (esc.saldosGravados || esc.lancamentos.length) && balancete(plano, esc.lancamentos, esc.saldos).fecha),
    encerrado: !!(esc && jaEncerrado(esc.lancamentos)),
  };
  const [listas, boletim] = await Promise.all([listasDaTurma(turma, true).catch(() => []), lerBoletim(turma, matricula).catch(() => null)]);
  const questionarios = listas.filter((l) => ehQuestoes(l) && (finalidadeDe(l) !== "recuperacao" || boletim?.recuperacoes?.includes(l.id)));
  const respostas = {};
  for (const l of questionarios) respostas[l.id] = await lerResposta(turma.id, l.id, matricula).catch(() => null);

  const r = {};
  for (let n = 1; n <= totalModulos; n++) {
    const passo = passoDo(disciplina, n);
    const doModulo = questionarios.filter((l) => moduloDasQuestoes(l) === n);
    const feitos = doModulo.filter((l) => Object.keys(respostas[l.id]?.respostas || {}).length >= (l.questoes || []).length);
    r[n] = {
      estudado: estudado(disciplina, n),
      questionario: doModulo.length === 0 ? null : feitos.length === doModulo.length ? "feito" : "pendente",
      pratica: !passo?.pratica ? null : passo.pratica({ ...x, bsConcluido: bsConcluido(disciplina, n) }) ? "feito" : "pendente",
    };
  }
  return r;
}
