// Vídeo-aulas de conteúdo do CTC (09/12/2026): voz de IA sobre os slides do módulo, para o aluno.
// Os arquivos ficam em public/aulas/ e aparecem em primeiro lugar na seção "Vídeo-aulas" do módulo,
// antes dos vídeos do YouTube/Drive cadastrados pelo administrador. Roteiros em ferramentas/tutoriais/roteiros/aula-*.json.
export const AULAS = [
  { disciplina: "cb", modulo: 1, titulo: "Aula do CTC · Introdução à Contabilidade", duracao: "4 min", arquivo: "aula-cb-01.mp4" },
  { disciplina: "cb", modulo: 2, titulo: "Aula do CTC · Plano de Contas", duracao: "4 min", arquivo: "aula-cb-02.mp4" },
  { disciplina: "cb", modulo: 3, titulo: "Aula do CTC · Débito e Crédito", duracao: "4 min", arquivo: "aula-cb-03.mp4" },
  { disciplina: "cb", modulo: 4, titulo: "Aula do CTC · Constituição da empresa e saldos iniciais", duracao: "3 min", arquivo: "aula-cb-04.mp4" },
  { disciplina: "cb", modulo: 5, titulo: "Aula do CTC · Livros Diário e Razão", duracao: "3 min", arquivo: "aula-cb-05.mp4" },
  { disciplina: "cb", modulo: 6, titulo: "Aula do CTC · Mercadorias e controle de estoque", duracao: "4 min", arquivo: "aula-cb-06.mp4" },
  { disciplina: "cb", modulo: 7, titulo: "Aula do CTC · Lançamentos e regime de competência", duracao: "3 min", arquivo: "aula-cb-07.mp4" },
  { disciplina: "cb", modulo: 8, titulo: "Aula do CTC · Balancete de Verificação", duracao: "3 min", arquivo: "aula-cb-08.mp4" },
  { disciplina: "cb", modulo: 9, titulo: "Aula do CTC · Demonstração do Resultado do Exercício (DRE)", duracao: "3 min", arquivo: "aula-cb-09.mp4" },
  { disciplina: "cb", modulo: 10, titulo: "Aula do CTC · Encerramento do exercício e apuração do resultado", duracao: "3 min", arquivo: "aula-cb-10.mp4" },
  { disciplina: "cb", modulo: 11, titulo: "Aula do CTC · Demonstração de Lucros ou Prejuízos Acumulados (DLPA)", duracao: "3 min", arquivo: "aula-cb-11.mp4" },
  { disciplina: "cb", modulo: 12, titulo: "Aula do CTC · Balanço Patrimonial", duracao: "3 min", arquivo: "aula-cb-12.mp4" },
];

export const aulasDo = (disciplina, chave) =>
  AULAS.filter((a) => a.disciplina === disciplina && String(a.modulo).padStart(2, "0") === chave)
    .map((a) => ({ ...a, id: `ctc-${a.arquivo}`, local: true, descricao: `Explicação dos slides do módulo, com narração. Duração: ${a.duracao}.` }));
