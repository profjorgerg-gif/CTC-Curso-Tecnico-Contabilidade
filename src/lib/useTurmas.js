import { useCallback, useEffect, useState } from "react";
import { turmasDoAluno, turmasDoProfessor } from "./turmas";
import { traduzirErro } from "./sessao";
import { turmaDoTeste } from "./modoTeste";
import { expandir, souResponsavel } from "./disciplinasDaTurma";

// Turmas que a pessoa logada enxerga: as dela (aluno), as que criou ou em que é responsável por
// alguma disciplina (professor) ou todas (admin).
//  - turmas: uma entrada por turma E disciplina ("turma na disciplina", com .chave = "id:disciplina").
//    O aluno vê todas as disciplinas das suas turmas; o professor, as disciplinas pelas quais
//    responde; o administrador, todas.
//  - reais: uma entrada por turma (cadastro, alunos, backup).
export function useTurmas(sessao) {
  const [estado, setEstado] = useState({ carregando: true, turmas: [], reais: [], erro: "" });

  const carregar = useCallback(async () => {
    setEstado((e) => ({ ...e, carregando: true }));
    try {
      const reais = sessao.teste
        ? await turmaDoTeste(sessao.teste.turmaId) // conta de teste / visualização: só a turma escolhida
        : sessao.papel === "aluno"
        ? await turmasDoAluno(sessao.perfil?.matricula)
        : await turmasDoProfessor(sessao.usuario.uid, sessao.papel === "admin", sessao.usuario.email);
      const filtro = sessao.papel === "professor" && !sessao.teste ? (t) => souResponsavel(sessao, t) : undefined;
      setEstado({ carregando: false, turmas: expandir(reais, filtro), reais, erro: "" });
    } catch (e) {
      setEstado({ carregando: false, turmas: [], reais: [], erro: traduzirErro(e) });
    }
  }, [sessao.papel, sessao.usuario.uid, sessao.perfil?.matricula, sessao.teste?.turmaId]);

  useEffect(() => { carregar(); }, [carregar]);
  return { ...estado, recarregar: carregar };
}
