// "Ver como aluno" → Visualizar um aluno (aprovado em 15/11/2026): o professor ou o administrador
// abre o CTC exatamente como um aluno real da turma vê, em SOMENTE LEITURA. Nada é gravado:
// todas as gravações do sistema passam por lib/firestoreProtegido.js, que as bloqueia enquanto a
// visualização estiver ativa (só a Auditoria registra "Visualizou o aluno"). Vale só nesta aba
// do navegador e termina ao encerrar a visualização ou ao sair do CTC.
import { auth } from "../firebase";
import { auditar } from "./auditoria";

const CHAVE = "ctc-visualizar";

// { uid, turmaId, turmaNome, matricula, nome } ou null
export function lerVisualizacao(uid = auth.currentUser?.uid) {
  try {
    const v = JSON.parse(sessionStorage.getItem(CHAVE) || "null");
    return v && uid && v.uid === uid ? v : null;
  } catch { return null; }
}
export const somenteLeitura = () => !!lerVisualizacao();

const avisar = () => window.dispatchEvent(new Event("ctc-modo-teste"));

export async function entrarVisualizacao(uid, turma, aluno) {
  await auditar("Visualizou o aluno (somente leitura)", `${turma.nome} · ${aluno.nome} (${aluno.matricula})`);
  try {
    sessionStorage.removeItem("ctc-modo-teste"); // um modo de cada vez
    sessionStorage.setItem(CHAVE, JSON.stringify({ uid, turmaId: turma.id, turmaNome: turma.nome, matricula: aluno.matricula, nome: aluno.nome }));
  } catch { /* sem sessionStorage */ }
  window.location.hash = "inicio";
  avisar();
}

export function sairVisualizacao() {
  try { sessionStorage.removeItem(CHAVE); } catch { /* sem sessionStorage */ }
  window.location.hash = "teste";
  avisar();
}

// ao sair do CTC: encerra a visualização e a conta de teste desta aba
export function encerrarModosDeAluno() {
  try { sessionStorage.removeItem(CHAVE); sessionStorage.removeItem("ctc-modo-teste"); } catch { /* sem sessionStorage */ }
}

// O que o aluno marcou no próprio computador (módulos estudados, demonstrações montadas) não está
// neste navegador. Na visualização, essas marcas vêm do progresso gravado na empresa do aluno
// (empresa.progresso, o mesmo que alimenta o Painel da turma). O App carrega ao entrar.
// { empresaId: progresso } — uma empresa por disciplina da turma
let progressoVisto = {};
export function definirProgressoVisto(p) { progressoVisto = p || {}; }
export const marcaDoAluno = (chave, empresaId) => (empresaId
  ? !!progressoVisto[empresaId]?.[chave]
  : Object.values(progressoVisto).some((p) => !!p?.[chave]));
