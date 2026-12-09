// As disciplinas do CTC, na ordem da trilha: as 7 do Curso Técnico em Contabilidade (etapas 1 a 7)
// e, desde 02/12/2026, 4 disciplinas dos novos cursos de 2027 (etapas 8 a 11, marcadas com
// "extra": não entram sozinhas no "Curso completo"; a turma as marca uma a uma).
// Módulos revisados em 03/10/2026 a partir da comparação com as ementas oficiais
// (sugestões aprovadas pelo professor). O conteúdo de cada módulo entra nas próximas fases.
// "ch" = carga horária da matriz do PPC (sugestão no certificado; o professor ajusta).
export const DISCIPLINAS = [
  {
    id: "cb", ch: 64, etapa: 1, sigla: "CB", nome: "Contabilidade Básica",
    origem: "SECCHH — Sistema de Escrituração Contábil",
    usa: ["Plano de Contas", "Débito/Crédito"],
    // conteúdo programático com títulos formais (certificado e planos; 09/12/2026) — um por módulo
    programa: [
      "Introdução à Contabilidade: conceito, patrimônio, princípios e regimes contábeis",
      "Plano de Contas",
      "Débito e Crédito: método das partidas dobradas e razonetes",
      "Constituição da empresa e saldos iniciais",
      "Livros Diário e Razão",
      "Operações com mercadorias e controle de estoque (PEPS e Média Ponderada)",
      "Lançamentos contábeis e regime de competência",
      "Balancete de Verificação",
      "Demonstração do Resultado do Exercício (DRE)",
      "Encerramento do exercício e apuração do resultado",
      "Demonstração de Lucros ou Prejuízos Acumulados (DLPA)",
      "Balanço Patrimonial",
    ],
    modulos: [
      // sequência pedagógica aprovada em 05/10/2026 (segue a ordem das abas da Escrituração)
      "Introdução à Contabilidade (princípios, classificação, regimes)",
      "Plano de Contas",
      "Débito e Crédito: partidas dobradas e razonetes",
      "Saldos Iniciais (abertura da empresa)",
      "Livros Diário e Razão",
      "Operações com Mercadorias e Controle de Estoque (PEPS e Média; UEPS só no comparativo)",
      "Lançamentos: 8 fatos orientados e regime de competência",
      "Balancete de Verificação",
      "DRE — Demonstração do Resultado do Exercício",
      "Encerramento do Exercício (ARE)",
      "DLPA — Demonstração de Lucros ou Prejuízos Acumulados",
      "Balanço Patrimonial",
    ],
  },
  {
    id: "rh", ch: 64, etapa: 2, sigla: "RH", nome: "Recursos Humanos",
    origem: "Nova — base na ementa oficial",
    usa: ["INSS", "IRRF", "Folha"],
    modulos: [
      "Recrutamento e Seleção",
      "Folha de pagamento: salário, adicionais (noturno, insalubridade, periculosidade), horas extras, DSR, comissão, faltas e atrasos, INSS, IRRF, adiantamento, vale-transporte e salário-família",
      "Férias: vencidas e proporcionais",
      "13º salário: anual e proporcional na rescisão",
      "Rescisão: sem justa causa, com justa causa e pedido de demissão",
      "Provisões de 13º, férias e encargos (cálculo)",
      "Sistema contábil para RH: a folha da empresa do aluno gera os lançamentos",
    ],
  },
  {
    id: "admf", ch: 32, etapa: 3, sigla: "ADMF", nome: "Administração Financeira",
    origem: "Plataforma Administração Financeira (aguardando os arquivos)",
    usa: [],
    modulos: [],
  },
  {
    id: "ct", ch: 64, etapa: 4, sigla: "CT", nome: "Contabilidade Tributária",
    origem: "Nova — base na ementa oficial e no motor fiscal do Simulador de NF",
    usa: ["CFOP", "NCM", "IBS/CBS"],
    modulos: [
      "Simples Nacional: apuração",
      "Lucro Presumido: apuração de IRPJ, CSLL, PIS e COFINS",
      "Lucro Real: apuração de IRPJ, CSLL, PIS e COFINS",
      "ICMS e DIFAL",
      "IPI",
      "Tributos municipais (ISS)",
      "Reforma Tributária: transição de PIS/COFINS para CBS/IBS",
    ],
  },
  {
    id: "ci", ch: 64, etapa: 5, sigla: "CI", nome: "Contabilidade Intermediária",
    origem: "Projeto CI + Unidade II",
    usa: ["Plano de Contas", "CFOP", "NCM"],
    modulos: [
      "Princípios Contábeis e NBC — aplicação",
      "Regimes de Caixa e Competência — aplicação, incluindo despesas do exercício seguinte",
      "Plano de Contas", "Operações com Mercadorias", "DRE", "Ativo Imobilizado",
      "Créditos Vencidos e Não Liquidados", "PECLD", "DLPA",
      "Operações Financeiras: empréstimos, aplicações e antecipação de recebíveis",
      "Relatórios finais, incluindo fluxo de caixa e notas explicativas",
      "Unidade II: NF-e, análise fiscal e escrituração",
    ],
  },
  {
    id: "ca", ch: 32, etapa: 6, sigla: "CA", nome: "Contabilidade Avançada",
    origem: "Plataforma CA (versão publicada)",
    usa: ["Plano de Contas"],
    modulos: [
      "Contabilização da Provisão da Folha de Pagamento",
      "Apuração do Resultado — LALUR",
      "Destinação do Resultado: participações, reservas e dividendos",
      "Declaração de Ajuste Anual do IRPF",
      "Ganho de Capital da Pessoa Física",
    ],
  },
  {
    id: "agb", ch: 32, etapa: 7, sigla: "AGB", nome: "Análise Gerencial de Balanço",
    origem: "Nova — usa a DRE e o Balanço que o aluno já montou",
    usa: ["Plano de Contas"],
    modulos: [
      "Revisão dos princípios e preparação das demonstrações",
      "Análise vertical e horizontal",
      "Indicadores: estrutura de capitais, liquidez, rentabilidade e lucratividade",
      "Margem de contribuição e ponto de equilíbrio",
      "Demonstrativo de fluxo de caixa",
      "Relatório gerencial de balanço",
    ],
  },
  // ---- novos cursos de 2027 (matrizes em claude/Matrizes-novos-cursos-2027.md) ----
  // ementas e módulos entram quando chegarem os PPCs (método padrão: ementa literal → módulos aprovados)
  {
    id: "log", etapa: 8, sigla: "LOG", nome: "Logística", extra: true,
    origem: "Novos cursos 2027 — Técnico Integrado em Logística (1ª série, 64 h) e Técnico em Logística (Fundamentos de Logística, módulo 1, 80 h)",
    usa: [],
    modulos: [],
  },
  {
    id: "adm", etapa: 9, sigla: "ADM", nome: "Administração", extra: true,
    origem: "Novos cursos 2027 — Técnico Integrado em Logística (1ª série, 64 h) e Técnico em Logística (módulo 1, 64 h)",
    usa: [],
    modulos: [],
  },
  {
    id: "geam", etapa: 10, sigla: "GEAM", nome: "Gestão de Estoques, Armazenagem e Movimentação", extra: true,
    origem: "Novos cursos 2027 — Técnico Integrado em Logística (1ª série, 64 h) e Técnico em Logística (módulo 1, 80 h)",
    usa: [],
    modulos: [],
  },
  {
    id: "prec", etapa: 11, sigla: "FGP", nome: "Formação e Gestão de Preço", extra: true, // antes "Precificação" (nome da matriz do Técnico em Marketing, 02/12/2026)
    origem: "Novos cursos 2027 — Técnico em Marketing: Formação e Gestão de Preço (módulo 1, 32 h)",
    usa: [],
    modulos: [],
  },
  {
    id: "mf", ch: 32, etapa: 12, sigla: "MF", nome: "Matemática Financeira", extra: true,
    origem: "Técnico em Contabilidade (módulo 1, 32 h) e Técnico em Recursos Humanos (módulo 1, 64 h) — incluída em 02/12/2026",
    usa: [],
    modulos: [],
  },
];

export const disciplinaPorId = (id) => DISCIPLINAS.find((d) => d.id === id);
// títulos formais dos módulos (certificado, planos); sem "programa", valem os títulos dos módulos
export const programaDe = (d) => (d?.programa?.length ? d.programa : d?.modulos || []);
// título formal de um módulo (banco de questões, listas); sem ele, o título informado
export const tituloFormal = (disciplinaId, n, reserva = "") => programaDe(disciplinaPorId(disciplinaId))[Number(n) - 1] || reserva;
