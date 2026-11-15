// Curso completo (aprovado em 15/11/2026): a mesma empresa do início ao fim do curso. Os saldos
// iniciais de uma disciplina vêm do Balanço final (depois do encerramento) da disciplina anterior
// da turma. Só as contas patrimoniais passam (1 Ativo, 2 Passivo, 3 Patrimônio Líquido); as de
// resultado já foram zeradas no encerramento.
import { balancete } from "./contabil";
import { jaEncerrado } from "./demonstracoes";
import { lerEmpresa } from "./empresas";
import { lerEscrituracao } from "./escrituracao";
import { disciplinasDe, modoDe, naDisciplina } from "./disciplinasDaTurma";

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function saldosFinais(plano, esc) {
  const contas = {};
  for (const l of balancete(plano, esc.lancamentos, esc.saldos).linhas) {
    if (!/^[123]/.test(l.conta.codigo)) continue;
    if (l.dev || l.cre) contas[l.conta.codigo] = { devedor: arred(l.dev), credor: arred(l.cre) };
  }
  return contas;
}

// a disciplina anterior com o exercício encerrado (a mais recente antes desta)
// → { disciplina, empresa, contas } | { semOrigem: true, anterior } | null (não se aplica)
export async function origemDosSaldos(turma, matricula, plano) {
  if (!turma || modoDe(turma) !== "curso" || turma.principal) return null;
  const real = turma.turmaReal || turma;
  const discs = disciplinasDe(real);
  const antes = discs.slice(0, discs.indexOf(turma.disciplina)).reverse();
  for (const d of antes) {
    const empresa = await lerEmpresa(naDisciplina(real, d), matricula).catch(() => null);
    if (!empresa) continue;
    const esc = await lerEscrituracao(empresa.id).catch(() => null);
    if (esc && jaEncerrado(esc.lancamentos)) return { disciplina: d, empresa, contas: saldosFinais(plano, esc) };
  }
  return { semOrigem: true, anterior: antes[antes.length - 1] ? antes[0] : null };
}
