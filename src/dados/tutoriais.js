// Tutoriais em vídeo (aprovado em 04/12/2026) — catálogo de tutoriais em vídeo do CTC.
// Três tipos:
//   "uso"      = como usar uma tela (funcionalidade/operação) — gravado por robô, voz de IA, curto (1–4 min)
//   "conteudo" = vídeo-aula do módulo para o aluno (já existe: Disciplinas → módulo → Vídeo-aulas)
//   "ministrar"= como ministrar o módulo, só para o professor (didática, onde o aluno costuma errar)
// arquivo: null = em produção (o player mostra o roteiro, tirado do manual). Quando o vídeo ficar
// pronto, o arquivo vai para public/tutoriais/ e o nome entra aqui.
// A ordem segue a ordem do menu de cada perfil.

export const TUTORIAIS = [
  // ---------- aluno (ordem do menu do aluno) ----------
  { id: "a-comece", modulos: { cb: [1] }, papel: "aluno", tela: "inicio", grupo: "Comece aqui", titulo: "Comece aqui: o CTC em 3 minutos", duracao: "2 min", manual: "ctc", arquivo: "aluno-comece-aqui.mp4" },
  { id: "a-entrada", papel: "aluno", tela: "inicio", grupo: "Comece aqui", titulo: "Primeiro acesso ao CTC", duracao: "1 min", manual: "entrada", arquivo: "aluno-primeiro-acesso.mp4" },
  { id: "a-disciplinas", modulos: { cb: [1] }, papel: "aluno", tela: "disciplinas", grupo: "Estudar", titulo: "Minhas disciplinas: estudar um módulo", duracao: "1 min", manual: "questionarios", arquivo: "aluno-minhas-disciplinas.mp4" },
  { id: "a-empresa", modulos: { cb: [1] }, papel: "aluno", tela: "empresa", grupo: "Minha empresa", titulo: "Minha empresa: cadastro", duracao: "1 min", manual: "empresa", arquivo: "aluno-minha-empresa.mp4" },
  { id: "a-parametrizacao", modulos: { cb: [1, 6] }, papel: "aluno", tela: "parametrizacao", grupo: "Minha empresa", titulo: "Parametrização", duracao: "1 min", manual: "parametrizacao", arquivo: "aluno-parametrizacao.mp4" },
  { id: "a-saldos", modulos: { cb: [4] }, papel: "aluno", tela: "escrituracao", etapa: "saldos", grupo: "Escrituração", titulo: "Saldos iniciais", duracao: "1 min", manual: "saldos", arquivo: "aluno-saldos-iniciais.mp4" },
  { id: "a-lancamentos", modulos: { cb: [3, 5, 6, 7] }, papel: "aluno", tela: "escrituracao", etapa: "lancamentos", grupo: "Escrituração", titulo: "Lançamentos (Livro Diário)", duracao: "1 min", manual: "lancamentos", arquivo: "aluno-lancamentos.mp4" },
  { id: "a-roteiros", modulos: { cb: [7] }, papel: "aluno", tela: "escrituracao", etapa: "roteiro", grupo: "Escrituração", titulo: "Fatos orientados e listas do professor", duracao: "1 min", manual: "roteiros", arquivo: "aluno-fatos-orientados.mp4" },
  { id: "a-relatorios", modulos: { cb: [5, 6, 8, 9, 10, 11, 12] }, papel: "aluno", tela: "escrituracao", etapa: "relatorios", grupo: "Escrituração", titulo: "Razão, estoque, balancete e demonstrações", duracao: "1 min", manual: "relatorios", arquivo: "aluno-relatorios.mp4" },
  { id: "a-questionarios", modulos: { cb: [3] }, papel: "aluno", tela: "questionarios", grupo: "Estudar", titulo: "Questionários", duracao: "1 min", manual: "questionarios", arquivo: "aluno-questionarios.mp4" },
  { id: "a-notas", papel: "aluno", tela: "notas", grupo: "Acompanhar", titulo: "Minhas notas", duracao: "1 min", manual: "notas", arquivo: "aluno-minhas-notas.mp4" },
  { id: "a-turmas", papel: "aluno", tela: "turmas", grupo: "Acompanhar", titulo: "Minhas turmas", duracao: "1 min", manual: "minhas-turmas", arquivo: "aluno-minhas-turmas.mp4" },
  { id: "a-consultas", papel: "aluno", tela: "banco", grupo: "Acompanhar", titulo: "Tabelas para consulta: as tabelas das suas disciplinas", duracao: "1 min", manual: "consultas", arquivo: "aluno-consultas.mp4" },
  { id: "a-plano-contas", modulos: { cb: [2] }, papel: "aluno", tela: "banco", grupo: "Estudar", titulo: "Plano de Contas: o que é e como usar", duracao: "2 min", manual: "consultas", arquivo: "aluno-plano-de-contas.mp4" },
  { id: "a-suporte", papel: "aluno", tela: "suporte", grupo: "Acompanhar", titulo: "Suporte: abrir um chamado", duracao: "1 min", manual: "suporte", arquivo: "aluno-suporte.mp4" },

  // ---------- professor (ordem do Guia do professor: preparar, acompanhar, corrigir, fechar) ----------
  { id: "p-comece", papel: "professor", tela: "inicio", grupo: "Comece aqui", titulo: "Comece aqui: o CTC do professor", duracao: "3 min", manual: "painel", arquivo: "professor-comece-aqui.mp4" },
  { id: "p-turmas", papel: "professor", tela: "turmas", grupo: "1. Preparar a turma", titulo: "Criar a turma e matricular os alunos", duracao: "2 min", manual: "turmas", arquivo: "professor-turmas.mp4" },
  { id: "p-parametros", papel: "professor", tela: "turmas", grupo: "1. Preparar a turma", titulo: "Parâmetros e lançamentos da turma", duracao: "1 min", manual: "parametros", arquivo: "professor-parametros.mp4" },
  { id: "p-planos", papel: "professor", tela: "guia", grupo: "1. Preparar a turma", titulo: "Planos: Semestral, Anual e Sequência Didática", duracao: "2 min", manual: "guia", arquivo: "professor-planos.mp4" },
  { id: "p-teste", papel: "professor", tela: "teste", grupo: "1. Preparar a turma", titulo: "Ver como aluno", duracao: "1 min", manual: "teste", arquivo: "professor-ver-como-aluno.mp4" },
  { id: "p-acompanhamento", papel: "professor", tela: "dashboard", grupo: "2. Acompanhar", titulo: "Dashboard e acompanhamento da turma", duracao: "2 min", manual: "dashboard", arquivo: "professor-dashboard.mp4" },
  { id: "p-mesa", papel: "professor", tela: "inicio", grupo: "2. Acompanhar", titulo: "Mesa: várias telas lado a lado", duracao: "1 min", manual: "mesa", arquivo: "professor-mesa.mp4" },
  { id: "p-exercicios", papel: "professor", tela: "turmas", grupo: "3. Corrigir e orientar", titulo: "Exercícios: de sala, avaliativos e recuperação", duracao: "2 min", manual: "exercicios", arquivo: "professor-exercicios.mp4" },
  { id: "p-relatorio", papel: "professor", tela: "turmas", grupo: "3. Corrigir e orientar", titulo: "Relatório de orientação", duracao: "1 min", manual: "relatorio", arquivo: "professor-relatorio.mp4" },
  { id: "p-notas", papel: "professor", tela: "turmas", grupo: "4. Fechar", titulo: "Notas e boletim", duracao: "1 min", manual: "notas", arquivo: "professor-notas.mp4" },
  { id: "p-certificacao", papel: "professor", tela: "certificacao", grupo: "4. Fechar", titulo: "Certificados", duracao: "2 min", manual: "certificacao", arquivo: "professor-certificacao.mp4" },
  { id: "p-banco", papel: "professor", tela: "banco", grupo: "Ferramentas", titulo: "Tabelas e questões: questões, INSS, IRRF e folha", duracao: "2 min", manual: "banco", arquivo: "professor-banco.mp4" },
  { id: "p-suporte", papel: "professor", tela: "suporte", grupo: "Ferramentas", titulo: "Suporte e devolução de tarefa", duracao: "1 min", manual: "suporte-prof", arquivo: "professor-suporte.mp4" },
  { id: "p-backup", papel: "professor", tela: "backup", grupo: "Ferramentas", titulo: "Backup", duracao: "1 min", manual: "backup", arquivo: "professor-backup.mp4" },
  { id: "p-videoaulas", papel: "professor", tela: "disciplinas", grupo: "Ferramentas", titulo: "Cadastrar vídeo-aulas", duracao: "1 min", manual: "videoaulas", arquivo: "professor-videoaulas.mp4" },
  // ---------- como ministrar (só o professor; aparecem na página do módulo e em Guia → Tutoriais) ----------
  { id: "m-cb-01", papel: "professor", tela: "ministrar", ministrar: { cb: 1 }, grupo: "Como ministrar · CB", titulo: "CB 01 — Introdução à Contabilidade", duracao: "2 min", arquivo: "ministrar-cb-01.mp4" },
  { id: "m-cb-02", papel: "professor", tela: "ministrar", ministrar: { cb: 2 }, grupo: "Como ministrar · CB", titulo: "CB 02 — Plano de Contas", duracao: "2 min", arquivo: "ministrar-cb-02.mp4" },
  { id: "m-cb-03", papel: "professor", tela: "ministrar", ministrar: { cb: 3 }, grupo: "Como ministrar · CB", titulo: "CB 03 — Débito e Crédito", duracao: "2 min", arquivo: "ministrar-cb-03.mp4" },
  { id: "m-cb-04", papel: "professor", tela: "ministrar", ministrar: { cb: 4 }, grupo: "Como ministrar · CB", titulo: "CB 04 — Saldos Iniciais", duracao: "2 min", arquivo: "ministrar-cb-04.mp4" },
  { id: "m-cb-05", papel: "professor", tela: "ministrar", ministrar: { cb: 5 }, grupo: "Como ministrar · CB", titulo: "CB 05 — Livros Diário e Razão", duracao: "2 min", arquivo: "ministrar-cb-05.mp4" },
  { id: "m-cb-06", papel: "professor", tela: "ministrar", ministrar: { cb: 6 }, grupo: "Como ministrar · CB", titulo: "CB 06 — Mercadorias e Controle de Estoque", duracao: "2 min", arquivo: "ministrar-cb-06.mp4" },
  { id: "m-cb-07", papel: "professor", tela: "ministrar", ministrar: { cb: 7 }, grupo: "Como ministrar · CB", titulo: "CB 07 — Lançamentos e Competência", duracao: "2 min", arquivo: "ministrar-cb-07.mp4" },
  { id: "m-cb-08", papel: "professor", tela: "ministrar", ministrar: { cb: 8 }, grupo: "Como ministrar · CB", titulo: "CB 08 — Balancete de Verificação", duracao: "2 min", arquivo: "ministrar-cb-08.mp4" },
  { id: "m-cb-09", papel: "professor", tela: "ministrar", ministrar: { cb: 9 }, grupo: "Como ministrar · CB", titulo: "CB 09 — DRE", duracao: "2 min", arquivo: "ministrar-cb-09.mp4" },
  { id: "m-cb-10", papel: "professor", tela: "ministrar", ministrar: { cb: 10 }, grupo: "Como ministrar · CB", titulo: "CB 10 — Encerramento do Exercício", duracao: "2 min", arquivo: "ministrar-cb-10.mp4" },
  { id: "m-cb-11", papel: "professor", tela: "ministrar", ministrar: { cb: 11 }, grupo: "Como ministrar · CB", titulo: "CB 11 — DLPA", duracao: "2 min", arquivo: "ministrar-cb-11.mp4" },
  { id: "m-cb-12", papel: "professor", tela: "ministrar", ministrar: { cb: 12 }, grupo: "Como ministrar · CB", titulo: "CB 12 — Balanço Patrimonial", duracao: "2 min", arquivo: "ministrar-cb-12.mp4" },
];

export const tutoriaisDe = (papel) => TUTORIAIS.filter((t) => t.papel === (papel === "aluno" ? "aluno" : "professor"));
// tutorial da tela atual: só os que já têm vídeo; o professor, sem vídeo próprio para a tela,
// vê o do aluno da mesma tela (ex.: Disciplinas, Suporte)
export const tutorialDaTela = (papel, tela, etapa) => {
  const achar = (lista) => {
    const l = lista.filter((t) => t.tela === tela && t.arquivo);
    return (etapa && l.find((t) => t.etapa === etapa)) || l.find((t) => !t.etapa) || l[0] || null;
  };
  return achar(tutoriaisDe(papel)) || (papel !== "aluno" ? achar(tutoriaisDe("aluno")) : null);
};

// tutoriais (com vídeo pronto) ligados a um módulo da disciplina — aparecem na lista de módulos e na página do módulo
export const ministrarDo = (disc, n) => TUTORIAIS.find((t) => t.arquivo && t.ministrar?.[disc] === n) || null;
export const tutoriaisDoModulo = (disc, n) => TUTORIAIS.filter((t) => t.arquivo && t.modulos?.[disc]?.includes(n));
export const tutoriaisDaDisciplina = (disc) => TUTORIAIS.filter((t) => t.arquivo && t.modulos?.[disc]);
