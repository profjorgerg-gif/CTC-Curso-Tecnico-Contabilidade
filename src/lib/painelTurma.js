// Leitura da turma para o Painel (Início) e o Dashboard da turma: alunos, listas enviadas,
// gabaritos dos questionários, a situação de cada aluno (livros, listas, respostas) com o
// Relatório de orientação dele, e os chamados que aguardam o professor.
import { alunosDaTurma } from "./turmas";
import { ehQuestoes, listasDaTurma } from "./exercicios";
import { lerGabarito } from "./questoes";
import { acompanharAluno } from "./acompanhamento";
import { gerarRelatorio } from "./relatorioOrientacao";
import { atende, listarChamados } from "./suporte";
import { exerciciosDosModulos, lerProgressoDoAluno } from "./atividadesModulos";

export async function lerPainel(sessao, turma, plano) {
  const [alunos, listasTodas, chamados] = await Promise.all([alunosDaTurma(turma.id), listasDaTurma(turma, false), listarChamados(sessao).catch(() => [])]);
  const listas = listasTodas.filter((l) => l.enviada);
  const gabaritos = {};
  for (const l of listas.filter(ehQuestoes)) gabaritos[l.id] = await lerGabarito(turma.id, l.id).catch(() => ({}));
  const linhas = [];
  for (const a of alunos) {
    const x = await acompanharAluno(turma, a, listas, plano, gabaritos);
    const prog = await lerProgressoDoAluno(a.uid);
    x.exercicios = a.uid ? exerciciosDosModulos(prog, turma.disciplina) : null; // sem conta vinculada: sem progresso
    const rel = gerarRelatorio({ aluno: a, turma, empresa: x.bruto?.empresa || null, esc: x.bruto?.esc, listas, respostas: x.bruto?.respostas, gabaritos, boletim: x.bruto?.boletim, plano });
    linhas.push({ x, rel });
  }
  const aguardando = chamados.filter((c) => c.turmaId === turma.id && (!c.disciplina || c.disciplina === turma.disciplina) && c.status === "aberto" && atende(sessao, c)).length;
  return { linhas, listas, aguardando, lidoEm: new Date() };
}

