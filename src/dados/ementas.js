// Ementas oficiais das disciplinas do CTC.
// Texto extraído literalmente do documento da SED/SC e aprovado pelo professor em 03/10/2026.
// Não alterar o texto sem nova aprovação.

// Referência do documento de origem (ABNT NBR 6023:2018).
// Local e ano não constam no documento; seguem entre colchetes, como prevê a norma.
export const FONTE_EMENTAS = {
  autor: "SANTA CATARINA. Secretaria de Estado da Educação. Diretoria de Ensino. Gerência de Ensino Médio e Profissional.",
  titulo: "Curso técnico em contabilidade",
  resto: ": subsequente e concomitante. [Florianópolis]: SED, [202-].",
};

// PPCs dos novos cursos (enviados e aprovados pelo professor em 11/12/2026). Cada ementa pode trazer
// "fonte" (outro documento), "objetivo" (objetivo de aprendizagem), "topicos" (objeto numerado, como
// no PPC) e "outras" (a mesma disciplina em outro curso, com "curso" e "ch"). "objeto" continua sendo
// o texto corrido usado no plano de ensino e no certificado. ✎ = correção aprovada do texto do PPC.
const AUTOR_SED = "SANTA CATARINA. Secretaria de Estado da Educação. Diretoria de Ensino. Gerência de Ensino Médio e Profissional.";
export const FONTES = {
  logistica: { autor: AUTOR_SED, titulo: "Curso técnico em logística", resto: ": subsequente e concomitante. [Florianópolis]: SED, [2024]. Processo SED 00003103/2024; Parecer CEE/SC nº 109, de 29/01/2024." },
  rh: { autor: AUTOR_SED, titulo: "Curso técnico em recursos humanos", resto: ": concomitante/subsequente. [Florianópolis]: SED, [2024]. Processo SED 00003285/2024; Parecer CEE/SC nº 106, de 29/01/2024." },
  qualidade: { autor: AUTOR_SED, titulo: "Curso técnico em qualidade", resto: ": concomitante e subsequente. [Florianópolis]: SED, [2024]. Processo SED 00003240/2024; Parecer CEE/SC nº 111, de 29/01/2024." },
};
// texto corrido a partir dos tópicos: "Título: item, item; Título: item"
const corrido = (topicos) => topicos.map((t) => `${t.t}: ${t.itens.join(", ")}`).join("; ") + ".";

export const EMENTAS = {
  cb: {
    paginas: "p. 6-8",
    objeto: "Aplicação e uso da contabilidade; Estrutura Patrimonial; Noções de débito e crédito; Lançamentos e procedimentos contábeis básicos; Contabilização de operações com mercadoria; Contabilização de Despesas e Receitas; Estrutura do Plano de Contas. Demonstrativos contábeis: Balanço Patrimonial. Demonstrativo do Resultado do exercício, Demonstração de Lucro ou Prejuízos Acumulados, Regime de Caixa e Competência.",
    habilidade: [
      "Conhecer origem e conceitos da contabilidade",
      "Estabelecer comunicação",
      "Observar a organização contábil",
      "Resolver problemas com pensamento estratégico.",
      "Compreender os conhecimentos indispensáveis relativos à contabilidade, a partir do entendimento das técnicas utilizadas até a apresentação das principais demonstrações contábeis. Entender os conceitos básicos que norteiam e dão embasamento à contabilidade. Identificar a importância do patrimônio no contexto profissional. Realizar análises e registros dos fatos internos e externos, responsáveis pelas variações do patrimônio da entidade, apoiados em documentos e livros próprios, observadas as formalidades da escrituração contábil. Discutir sobre a importância dos conhecimentos acerca da ciência contábil, através da leitura e pesquisa, contribuindo intelectualmente em todos os níveis, o teórico, o técnico e o crítico.",
    ],
    basica: [
      "MARION, José Carlos. Contabilidade Básica. 12ª. ed. Atlas: São Paulo, 2014.",
      "RIBEIRO, Osni Moura. Contabilidade Básica Fácil. 28. ed. São Paulo: Saraiva, 2012.",
      "LOPES DE SÁ, Antonio. Princípios fundamentais da contabilidade. 4a ed. São Paulo: Atlas, 2007.",
    ],
    complementar: [
      "VELTER, Francisco; MISSAGIA, Luiz Roberto. Manual da contabilidade. 7.ed. Rio de Janeiro: Elsevier, 2009.",
      "RIBEIRO, Clóvis Luiz. Manual de contabilidade básica. São Paulo: Atlas, 2004.",
      "SILVA, César Augusto; TRISTÃO, Gilberto. Contabilidade básica. São Paulo: Atlas. 2009.",
      "IUDÍCIBUS, Sérgio. Teoria da contabilidade. 3. ed. São Paulo: Atlas. 2018.",
    ],
    outras: [
      {
        curso: "Técnico em Logística — Contabilidade (Módulo 2)", ch: 32, fonte: FONTES.logistica, paginas: "p. 42-43",
        objetivo: ["Assimilar os aspectos contábeis e fiscais primários relacionados à gestão financeira e tributária de empresas relacionando elementos fundamentais da prática contábil aos processos logísticos."],
        topicos: [
          { t: "Introdução a contabilidade", itens: ["Definição e objetivos da contabilidade", "Funções e responsabilidades do contador", "Usuários da informação contábil"] },
          { t: "Fundamentos contábeis", itens: ["Ativos, passivos e patrimônio líquido", "Registros contábeis", "Demonstrações financeiras básicas", "Ciclo contábil", "Interpretação dos indicadores contábeis"] },
          { t: "Contabilidade Fiscal", itens: ["Diferenças entre contabilidade gerencial e contabilidade fiscal", "Legislação tributária aplicável", "Impostos na logística"] },
        ],
        habilidade: [
          "Sensibilizar-se para a importância dos conceitos fundamentais da área de Contabilidade no contexto profissional do técnico em Logística.",
          "Adquirir uma compreensão elementar dos princípios contábeis básicos.",
          "Identificar, abordar e resolver questões financeiras e contábeis que possam surgir em suas funções logísticas.",
          "Comunicar eficazmente informações financeiras e contábeis dentro de uma equipe logística.",
          "Adotar uma abordagem crítica ao analisar informações contábeis e tomar decisões estratégicas relacionadas à logística.",
          "Compreender as implicações fiscais das operações logísticas e estar cientes sobre a apuração de impostos.",
          "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
        ],
        basica: [
          "CREPALDI, Silvio Aparecido; CREPALDI, Guilherme Simões. Contabilidade fiscal e tributária: Teoria e prática. 2 ed. Brasil: Saraiva Uni, 2019.",
          "NEVES, Silvério das., VICECONTI, Paulo. Contabilidade básica. 18 ed. Brasil: Saraiva Uni, 2017.",
        ],
        complementar: [
          "IUDÍCIBUS, Sérgio de. Contabilidade introdutória. 11. ed. São Paulo: Atlas, 2010.",
          "PADOVEZE, Clóvis Luís. Manual de contabilidade básica: contabilidade introdutória e intermediária: texto e exercícios. 7. ed. atual. São Paulo: Atlas, 2009-2011.",
          "SANTOS, Joel José. Manual de Contabilidade e Análise de Custos. Brasil: Atlas, 2017.",
          "PÊGAS, Paulo Henrique. Manual de Contabilidade Tributária. Brasil: Atlas, 2022.",
          "MARION, José Carlos. Contabilidade Empresarial e Gerencial. Brasil: Atlas, 2022.",
        ],
      },
      {
        curso: "Técnico em Recursos Humanos — Contabilidade (Módulo 1)", ch: 48, fonte: FONTES.rh, paginas: "p. 28-29",
        objetivo: ["Conhecer as demonstrações contábeis", "Identificar através dos documentos apresentados a escrituração nos livros diários, caixa, razão e conta correntes."],
        objeto: "Escrituração, métodos de escrituração, lançamentos, livros de escrituração, prática de escrituração, informatização da contabilidade, contabilização de folha de pagamento, contabilidade fiscal e aplicada. Balanço, ativo, passivo, capital.",
        habilidade: [
          "Conhecer instruções para operacionalizar a entrada e saída de dados Contábeis;",
          "Interpretar as reações dos principais grupos de contas das demonstrações contábeis",
          "Compreensão dos conceitos e princípios básicos da contabilidade;",
          "Aplicar os métodos de escrituração contábil; ✎",
          "Elaborar lançamentos contábeis;",
          "Conhecimento das normas e leis aplicáveis à contabilidade;",
          "Conhecimento dos principais softwares de contabilidade.",
          "Realizar a escrituração contábil de forma correta e eficiente;",
          "Elaborar demonstrações contábeis;",
          "Realizar cálculos de impostos e tributos;",
          "Elaborar folhas de pagamento;",
        ],
        basica: [
          "ASSAF NETO, Alexandre. A contabilidade no contexto econômico-social. 12. ed. São Paulo: Atlas, 2023.",
          "BEUREN, Ilse Maria. Como elaborar trabalhos monográficos em contabilidade: 3. ed. São Paulo: Atlas, 2023.",
          "MARTINS, Eliseu. Contabilidade Básica. 11. ed. São Paulo: Atlas, 2023.",
        ],
        complementar: [
          "ALMEIDA, José Luiz de. Contabilidade Geral. 12. ed. São Paulo: Atlas, 2023.",
          "ARAÚJO, Luiz Antonio de. Contabilidade Geral. 11. ed. São Paulo: Saraiva, 2023.",
          "BEUREN, Ilse Maria. Manual de contabilidade societária: aplicável a todas as sociedades. 3. ed. São Paulo: Atlas, 2023.",
          "FREZATTI, Fábio. Contabilidade Geral. 4. ed. São Paulo: Saraiva, 2023.",
          "IUDÍCIBUS, Sérgio de. Contabilidade: um enfoque gerencial. 12. ed. São Paulo: Atlas, 2023.",
        ],
      },
    ],
  },

  rh: {
    paginas: "p. 10-12",
    objeto: "Recrutamento e Seleção, Folha de Pagamento (Salário, Adicional Noturno, Adicional de Insalubridade, Adicional de Periculosidade, Horas extras, DSR (descanso semanal remunerado), Comissão, Falta, Atraso, Salário de Contribuição, INSS (Instituto Nacional de Seguro Social), IRRF (Imposto de Renda Retido na Fonte), Adiantamento, Vale transporte, Salário família). Férias: Cálculo de férias vencidas, Cálculo de Férias proporcionais. Décimo terceiro salário: Cálculo de 13° salário anual e 13° proporcionais na rescisão de contrato. Rescisão de contrato: Cálculo de rescisão de contrato sem justa causa, com justa causa, pedido de demissão. Provisão de décimo terceiro, provisão de férias, provisão de encargos. Sistema contábil para Recursos Humanos.",
    habilidade: [
      "Estudar e conhecer as habilidades do técnico em contabilidade.",
      "Analisar e preencher documentos.",
      "Realizar cálculos da folha de pagamento.",
    ],
    basica: [
      "CHIAVENATO, Idalberto. Administração de Recursos Humanos. São Paulo: Atlas, 2012.",
      "____________. Gestão de Pessoas: O novo papel dos recursos humanos nas organizações. 4ª. ed. Rio de Janeiro: Manole, 2014",
      "FERNANDES, B.H.R.; BERTON, L.A. Administração Estratégica: Da Competência Empreendedora à Avaliação de Desempenho. 2. ed. São Paulo: Saraiva, 2012.",
      "MARRAS, J.P. Administração de Recursos Humanos: do Operacional ao Estratégico. 14. ed. São Paulo: Saraiva, 2011",
      "CHIAVENATO, Idalberto. Introdução a teoria geral da administração. Rio de Janeiro: Campus, 2004.",
    ],
    complementar: [
      "MAXIMIANO, Antonio César Amaru. Introdução a administração. São Paulo: Atlas, 2006.",
      "MARRAS, Jean Pierie. Administração de recursos humanos do operacional ao estratégico. 6. ed. São Paulo: Futura, 2002.",
      "CHAPMAN, E. N. Relações humanas na pequena empresa: desenvolvendo habilidades interpessoais. Rio de Janeiro: Qualitymark, 1996.",
    ],
    outras: [
      {
        curso: "Técnico em Recursos Humanos — Recursos Humanos (Módulo 1)", ch: 64, fonte: FONTES.rh, paginas: "p. 29-30",
        objetivo: ["Compreender a função do setor de recursos humanos dentro da organização, bem como sua relação com os demais setores.", "Identificar as necessidades da empresa e desenvolver estratégias para atender essas necessidades."],
        objeto: "Função do setor de Recursos Humanos/Departamento Pessoal; Hierarquia empresarial (Organograma); Recrutamento e Seleção (currículo, entrevista, divulgação de vaga de emprego); Procedimentos Admissionais; Jornada de Trabalho; Turnover (Rotatividade de Pessoas); Benefícios; Planejamento de Cargos e salários, Folha de Pagamento ( Salário, Adicional Noturno, Adicional de Insalubridade, Adicional de Periculosidade, Horas extras, DSR (descanso semanal remunerado), Comissão, Falta, Atraso, Salário de Contribuição, INSS ( Instituto Nacional de Seguro Social), IRRF (Imposto de Renda Retido na Fonte), Adiantamento, Vale transporte, Salário família), Salário Líquido;",
        habilidade: [
          "Conhecimentos sobre os processos e procedimentos de recursos humanos;",
          "Utilizar softwares específicos de recursos humanos;",
          "Interpretar leis e normas trabalhistas.",
          "Realizar os procedimentos admissionais de forma correta e dentro da lei.",
          "Elaborar contratos de trabalho, bem como realizar o registro do funcionário na carteira de trabalho.",
        ],
        basica: [
          "CHIAVENATO, Idalberto. Gestão de recursos humanos: fundamentos básicos. 10. ed. São Paulo: Editora Atlas, 2021.",
          "MAXIMIANO, Antonio César Amaru. Administração de recursos humanos: do operacional ao estratégico. 8. ed. São Paulo: Editora Atlas, 2022.",
        ],
        complementar: [
          "ALVES, M. C. de S.COSTA, M. S. de. Gestão de pessoas: rotinas e procedimentos. 3. ed. São Paulo: Atlas, 2023.",
        ],
      },
      {
        curso: "Técnico em Recursos Humanos — Recursos Humanos (Módulo 2)", ch: 80, fonte: FONTES.rh, paginas: "p. 32-33",
        objetivo: ["Capacitar os estudantes na área de Recursos Humanos, contribuindo para os conhecimentos administrativos, de organização, coordenação e controle dos trabalhos na área"],
        objeto: "Férias: Cálculo de férias vencidas, Cálculo de Férias proporcionais. Décimo terceiro salário: Cálculo de 13° salário anual e 13° proporcionais na rescisão de contrato. Rescisão de contrato: Cálculo de rescisão de contrato sem justa causa, com justa causa, pedido de demissão, absenteísmo, Sistema informatizado para o setor de Recursos Humanos",
        habilidade: [
          "Compreender a importância dos processos administrativos no desenvolvimento das atividades de recursos humanos nas organizações.",
          "Utilizar-se dos sistemas informatizados para as rotinas de Departamento Pessoal.",
        ],
        basica: [
          "CHIAVENATO, Idalberto. Gestão de pessoas: o novo papel dos recursos humanos nas organizações. 3. ed. Rio de Janeiro: Campus, 2010.",
          "DUTRA, J. S. Gestão de pessoas: modelo, processo, tendência e perspectivas. 2. ed. São Paulo: Atlas, 2012.",
          "VERGARA, S. C. Gestão de pessoas. 15. ed. São Paulo: Atlas, 2014.",
        ],
        complementar: [
          "CARVALHO, José Carlos. Administração de recursos humanos: do operacional ao estratégico. 10. ed. São Paulo: Saraiva, 2013.",
          "FIGUEIRA, J. R.; NAKANO, D. O. Gestão de pessoas: enfoque nos processos. 2. ed. São Paulo: Saraiva, 2012.",
          "ROBBINS, S. P.; JUDGE, T. A. Comportamento organizacional. 13. ed. São Paulo: Pearson Prentice Hall, 2013.",
        ],
      },
    ],
  },

  admf: {
    paginas: "p. 19-20",
    objeto: "Introdução à Administração Financeira Conceito, objetivos, funções; Principais Rotinas e Ferramentas da Administração Financeira; Tipos de empresa; Ambiente econômico e financeiro; Índices econômicos e financeiros; Elaboração do Fluxo de Caixa; Planejamento Financeiro; Análise de Crédito e Cobrança. Prazos e Ciclo operacional; Fundamentos da Administração dos Ativos Permanentes e Investimento de Capital; Custo de Capital; Financiamento a Longo Prazo; Análise e Acompanhamento do Planejamento Financeiro da Empresa Modelo; Análise de Investimentos.",
    habilidade: [
      "Estudar conceitos e relacionar com a prática de escritório.",
      "Conhecer as rotinas de trabalho.",
      "Participar de simulados e dinâmicas.",
      "Conhecer sobre pagamentos e financiamentos.",
      "Desenvolver pensamento estratégico. Conhecer as normas sobre elaboração, forma e estrutura das demonstrações financeiras e contábeis e notas explicativas; Observar os preceitos legais sobre a publicação das demonstrações e manter livros fiscais e sua exata e tempestiva escrituração; Identificar as funções da Gestão Financeira e as principais atribuições do gestor; Efetuar procedimentos de Gestão Financeira: controle de vendas realizadas, apuração do resultado e controle de caixa; Compreender o fluxo de caixa – levantamento de balanço gerencial – cálculo de indicadores financeiros: lucratividade – rentabilidade – liquidez – endividamento – margem de contribuição – ponto de equilíbrio; Conhecer a área de atuação da Gestão Financeira; Conhecer os termos e métodos usados em Gestão Financeira; Organizar os registros financeiros de uma empresa e conferir se todos os documentos estão sendo devidamente controlados; Conhecer e interpretar os indicadores econômico financeiros das empresas",
    ],
    basica: [
      "SPINELLI, Walter e SOUZA, Maria Helena Soares de. Matemática Comercial e Financeira. 14ª edição. Editora Ática, SP, 1998.",
    ],
    complementar: [
      "BIANCHINI, Edwaldo. PACCOLA, Erval. Curso de Matemática. Volume único, 2ª edição. Editora Moderna, SP, 1998.",
      "PAIVA, Manoel. Coleção base: Matemática. Volume único. 1ª edição. Ed. Moderna, SP, 1999.",
    ],
  },

  ct: {
    paginas: "p. 24-25",
    objeto: "Aspectos práticos das apurações dos Regimes Tributários: Lucro Presumido, Lucro Real e Simples Nacional; Apuração de Tributos Municipais; DIFAL; Apuração de PIS, COFINS, IRPJ, CSLL, ICMS, IPI.",
    habilidade: [
      "Conhecer a fundamentação da legislação tributária;",
      "Estudar técnicas contábeis;",
      "Compreender a escrituração dos tributos diretos e indiretos.",
    ],
    basica: [
      "BORGES, Humberto Bonavides. Planejamento Tributário: IPI, ICMS, ISS e IR. 11. ed. São Paulo: Atls, 2011.",
    ],
    complementar: [
      "CASSONE, Vitório. Direito Tributário. São Paulo: Atlas, 2006.",
      "CHAVES, Francisco Coutinho; MUNIZ, Érika Gadêlha. Contabilidade tributária na prática. São Paulo: Atlas, 2010.",
      "PEGAS, Paulo Henrique. Manual de contabilidade tributária. 7. ed. Rio de Janeiro: Freitas Bastos, 2011.",
    ],
  },

  ci: {
    paginas: "p. 22-23",
    objeto: "Operação Com Mercadorias; Princípios Contábeis; Normas Brasileiras de Contabilidade; Regimes de Caixa e Competência; Demonstrativo do Resultado do exercício; Plano de Contas; Operações Envolvendo Ativo Imobilizado (Compra, venda, depreciação e amortização); Créditos Vencidos e Não Liquidados, Demonstração de Lucro ou Prejuízos Acumulados; Operações Envolvendo Contas de Resultado; Operações Financeiras: Empréstimos, Aplicações, Antecipação de Recebíveis, Provisão de Perdas Estimadas em Créditos de Liquidação Duvidosa - PECLD.",
    habilidade: [
      "Conhecer a fundamentação geral sobre estoque. Estudar as operações bancárias e de crédito; Estudar aquisição de bens e despesas do exercício seguinte; Estudar e analisar fluxo de caixa e notas explicativas; Compreender e desenvolver capacidade para contabilização de compra e venda de mercadorias, com a classificação e tributação de acordo com a legislação vigente, bem como suas devoluções; Desenvolver consciência sobre as provisões para as perdas esperadas de crédito de liquidação duvidosa; Capacitar-se para identificar as depreciações das contas de resultado e contas patrimoniais.",
    ],
    basica: [
      "ALMEIDA, Marcelo Cavalcanti. Contabilidade intermediária. São Paulo: Atlas, 2013.",
      "FIPECAFI. Manual de contabilidade das sociedades por ações. São Paulo: Atlas, 2010.",
    ],
    complementar: [
      "GOMES, José Mário Matsumua; SANTOS, José Luiz dos; SCHMIDT, Paulo. Contabilidade intermediária. 2. ed. São Paulo: Atlas, 2011.",
      "SCHMIDT, Paulo. [et al]. Fundamentos de contabilidade intermediária. São Paulo: Atlas, 2004.",
    ],
  },

  ca: {
    paginas: "p. 29-30",
    objeto: "Contabilização da Provisão da Folha de Pagamento: Salário, Férias, 13º Salário, Rescisão; Apuração do Resultado do Exercício: LALUR, Participações e Destinações do Resultado do Exercício; Participações, Destinações, Reservas, Reserva de Lucros, Dividendos; Declaração de Ajuste Anual do Imposto de Renda Pessoa Física, Apuração do Ganho de Capital da Pessoa Física;",
    habilidade: [
      "Estudar as demonstrações contábeis obrigatórias.",
      "Compreender sobre a apuração e recolhimento.",
      "Adquirir noção de obrigações legais da área.",
    ],
    basica: [
      "SCHMIDT, Paulo; SANTOS, José Luiz; FERNANDES, Luciane. Contabilidade avançada: aspectos societários e tributários. São Paulo: Atlas, 2015.",
    ],
    complementar: [],
  },

  agb: {
    paginas: "p. 28-29",
    objeto: "Princípios fundamentais da contabilidade - Revisão. Balanço gerencial – Preparação das Demonstrações para Análise - Análise Vertical e Horizontal - Cálculo de Indicadores: Estrutura de Capitais – Liquidez – Rentabilidade/lucratividade – Conhecer e interpretar os indicadores Econômicos - Demonstrativo de Fluxo de Caixa - Apresentação do Relatório Gerencial de Balanço; Análise prática em laboratório para tomada de decisão gerencial.",
    habilidade: [
      "Estudar as demonstrações contábeis e financeiras;",
      "Elaborar o fluxo de caixa – levantamento de balanço gerencial – cálculo de indicadores financeiros: lucratividade – rentabilidade – liquidez – endividamento – margem de contribuição – ponto de equilíbrio; Compreender os conceitos e a organização de materiais; Conhecer os objetivos, funções, políticas e controle de estoques e realizar sua previsão com métodos predefinidos;",
      "Conhecer e interpretar os indicadores econômicos;",
      "Analisar a estrutura contábil considerando a legislação vigente.",
    ],
    basica: [
      "MARTINS, Eliseu. Contabilidade de custos. São Paulo: Atlas, 2018.",
      "SANTOS, JOEL JOSE. Contabilidade e Análise de Custos. São Paulo: Atlas. 2017.",
      "WERNKE, Rodney. Gestão de custos: uma abordagem prática. São Paulo: Atlas, 2017.",
      "BRUNI, A. Leal. Análise contábil e financeira. 3. ed. Atlas, 2014. v. IV.",
    ],
    complementar: [
      "MORANTE, A. Salvador. Análise das demonstrações financeiras. 2. ed. São Paulo: Atlas, 2009.",
      "MARION, José Carlos. Análise das demonstrações contábeis: contabilidade empresarial. 6. ed. São Paulo: Atlas, 2010.",
    ],
  },
};

// ---- novos cursos (PPCs aprovados em 11/12/2026) ----
const TOPICOS_LOG = [
  { t: "Introdução à Logística", itens: ["Definição de logística", "Origem e evolução histórica", "Importância para sociedade e para o sucesso organizacional"] },
  { t: "Gestão de Logística", itens: ["Funções e atividades da logística", "Gestão de logística em pequenas, médias e grandes empresas", "Terceirização de serviços logísticos", "O fluxo de informações como elemento integrador da cadeia de logística", "Rastreabilidade da cadeia de suprimentos"] },
  { t: "Atendimento e Satisfação do Cliente", itens: ["O papel da logística na experiência de compra do cliente", "Métricas de satisfação do cliente na logística", "Gestão de reclamações e solução de problemas"] },
  { t: "Práticas Sustentáveis na Logística", itens: ["Conceitos fundamentais de sustentabilidade e gestão ambiental", "Logística verde", "Logística reversa"] },
  { t: "Tendências e Desafios na Logística", itens: ["Tecnologia e sistemas de informação em logística", "Desafios logísticos emergente"], nota: "✎ no PPC este tópico também é numerado 4" },
];
EMENTAS.log = {
  fonte: FONTES.logistica, paginas: "p. 26-27", curso: "Técnico em Logística — Fundamentos de Logística (Módulo 1)", ch: 80,
  objetivo: ["Compreender a abrangência da área logística e seus conceitos fundamentais contribuindo para a construção do futuro profissional com uma postura proativa, crítica e atenta aos contextos."],
  topicos: TOPICOS_LOG, objeto: corrido(TOPICOS_LOG),
  habilidade: [
    "Sensibilizar-se para a importância dos Fundamentos de Logística no contexto profissional do técnico em Logística e na sociedade em geral.",
    "Compreender e expressar conhecimentos sólidos sobre os princípios fundamentais da logística.",
    "Entender o gerenciamento de processos logísticos desenvolvendo um olhar atento às tendências, uma postura de resolução de problemas e desafios e seguindo as regras e normas éticas da área.",
    "Examinar a importância de atender às expectativas do cliente por meio de prazos de entrega confiáveis e soluções de logística de alta qualidade.",
    "Identificar práticas de sustentabilidade na logística, conscientizando-se e sendo capaz de implementar ações de logística verde e logística reversa.",
    "Reconhecer sistemas de informação utilizados para operacionalizar a logística.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "DIAS, Marco Aurélio. Introdução à Logística - Fundamentos, Práticas e Integração. 1 ed. Brasil: Atlas, 2016.",
    "NOGUEIRA, Amarildo de Souza. Logística Empresarial: um Guia Prático de Operações Logísticas. Brasil: Atlas, 2018.",
  ],
  complementar: [
    "NOVAES, Antonio Galvão. Logística e Gerenciamento da Cadeia de Distribuição - Estratégia, Avaliação e Operação. 5 ed. Brasil: GEN Atlas, 2021.",
    "CANO, Catarina de Oliveira; SILVA, Giovana Gavioli Ribeiro da. Introdução à logística empresarial (Supply Chain Management). Brasil: Editora Senac São Paulo, 2018.",
    "LEITE, Paulo Roberto. Logística Reversa: Meio Ambiente e Competitividade. 2 ed. São Paulo: Pearson Universidades, 2009.",
    "STONE, Brad. A loja de tudo: Jeff Bezos e a era da Amazon. Brasil: Intrínseca, 2014.",
    "SILVA, Renaud Barbosa da et al. Logística em organizações de saúde. Rio de Janeiro: Editora FGV, 2010.",
  ],
};

const TOPICOS_GEAM = [
  { t: "Introdução", itens: ["Diferenciação do processo de estoque, armazenagem e movimentação", "Evolução e breve histórico: da revolução industrial a Indústria 4.0"] },
  { t: "Gestão de Estoques", itens: ["Tipos de estoques (matérias-primas, produtos em processo, produtos acabados)", "Técnicas de previsão de demanda", "Custos associados ao estoque", "Modelos de estoque e métodos de controle de estoque"] },
  { t: "Armazenagem e Movimentação de Materiais", itens: ["Função e importância da armazenagem na cadeia de suprimentos", "Layout e projeto de um armazém", "Estratégias de armazenagem e gerenciamento de espaços", "Métodos de movimentação interna de materiais"] },
  { t: "Tecnologia da Informação", itens: ["Uso de sistemas de gerenciamento de estoque (WMS - Warehouse Management System)", "Tecnologias de identificação e rastreamento de produtos (código de barras, RFID)", "Tecnologias e sistemas de automação na movimentação de materiais", "Integração de sistemas de informação na cadeia de suprimentos"] },
];
EMENTAS.geam = {
  fonte: FONTES.logistica, paginas: "p. 28-29", curso: "Técnico em Logística — Gestão de Estoques, Armazenagem e Movimentação (Módulo 1)", ch: 80,
  objetivo: ["Desenvolver uma visão global estando apto a gerenciar eficazmente os processos de estoques, armazenagem e movimentação de materiais em uma cadeia de suprimentos."],
  topicos: TOPICOS_GEAM, objeto: corrido(TOPICOS_GEAM),
  habilidade: [
    "Sensibilizar-se para a importância da Gestão de Estoques, Armazenagem e Movimentação no contexto profissional do técnico em Logística.",
    "Adquirir um entendimento sólido dos conceitos básicos relacionados a estoques, armazenagem e movimentação de materiais, incluindo a importância estratégica dessas atividades para as organizações.",
    "Aprender a analisar dados históricos de demanda, custos de estoque e outras variáveis relevantes para tomar decisões informadas.",
    "Reconhecer sistemas de controle de estoque, tecnologias de rastreamento, automação e sistemas de informação utilizados na gestão de estoques e armazenagem.",
    "Projetar layouts de armazéns eficientes, otimizando o uso do espaço e facilitando a movimentação de materiais.",
    "Identificar desafios emergentes e tendências na gestão de estoques e saber lidar com estes cenários com uma postura proativa e criativa.",
    "Compreender como as operações de estoque se integram em toda a cadeia de suprimentos de uma organização e como suas decisões afetam outras partes do processo.",
    "Gerenciar eficazmente os níveis de estoque, prever a demanda e implementar estratégias de controle de estoque adequadas.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "DIAS, Marco Aurélio Pereira. Administração de materiais: uma abordagem logística. Brasil, Editora Atlas S.A., 2010.",
    "SOUSA, José Meireles de. Gestão de estoques e armazenagem: perspectivas estratégica, financeira e operacional. Brasil, Editora Senac São Paulo, 2022.",
  ],
  complementar: [
    "AYRES, Antônio de Pádua Salmeron. Gestão de Logística e Operações. Curitiba: IESDE Brasil S.A, 2009.",
    "RODRIGUES, Paulo Roberto Ambrósio. Gestão estratégica da armazenagem. São Paulo: Aduaneiras, 2007.",
    "BANZATO, José Maurício. Embalagens. São Paulo: Iman, 2008.",
    "MARTINS, Petrônio Garcia; ALT, Paulo Renato Campos. Administração de materiais e recursos patrimoniais. 3 ed. São Paulo: Saraiva: 2012.",
    "SILVA, Bráulio Wilker. Gestão de Estoques: Planejamento, Execução e Controle. 2 ed. Brasil: BWS Consultoria, 2019.",
  ],
};

const TOPICOS_ADM = [
  { t: "Introdução à Administração", itens: ["Evolução histórica da administração e suas teorias", "O papel da administração na sociedade", "Funções administrativas: planejamento, organização, direção e controle"] },
  { t: "Organização Empresarial", itens: ["Tipos de organização", "Estrutura organizacional e departamentalização", "Missão, visão, valores e cultura organizacional"] },
  { t: "Planejamento", itens: ["Ferramentas de gestão (ex.: Análise SWOT, 5W2H, PDCA...)", "Análise de cenários e tomada de decisão", "Planejamento estratégico", "Formulação e implementação de estratégias logísticas"] },
  { t: "Tendências e Transformações nos Negócios", itens: ["Empreendedorismo - plano de negócio, criatividade e ecossistema de inovação", "Governança ambiental, social e corporativa", "Transformação digital e impacto de tecnologias"] },
];
EMENTAS.adm = {
  fonte: FONTES.logistica, paginas: "p. 30-31", curso: "Técnico em Logística — Administração (Módulo 1)", ch: 64,
  objetivo: ["Proporcionar uma compreensão abrangente dos conceitos fundamentais e tendências da administração, sua relação com o processo logístico e aplicabilidade nas organizações."],
  topicos: TOPICOS_ADM, objeto: corrido(TOPICOS_ADM),
  habilidade: [
    "Sensibilizar-se para a importância da Administração no contexto profissional do técnico em Logística.",
    "Reconhecer o papel da administração na sociedade e no contexto organizacional sendo capaz de articular profissionalmente os conceitos apreendidos.",
    "Desenvolver uma visão sistêmica da organização e processos administrativos para tomada de decisão assertiva.",
    "Desenvolver a capacidade de planejar e desenvolver estratégias estando aptos a se adaptar a novas situações e desafios do mundo atual.",
    "Estar capacitado a gerenciar aspectos diversos de uma organização indo de encontro ao perfil profissional do Técnico em Logística.",
    "Conhecer e avaliar tendências e transformações nos negócios e seu impacto direto nos processos logísticos e organização como um todo.",
    "Ser capaz de analisar e articular novas oportunidades de negócio e desenvolver adequadamente um plano de negócio.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "MAXIMIANO, Antonio César Amaru. Introdução à Administração. Brasil: Atlas, 2011.",
    "CHIAVENATO, Idalberto. Administração para não administradores: a gestão de negócios ao alcance de todos. 2 ed. Barueri: Manole, 2011.",
  ],
  complementar: [
    "BARCAUI, André. Fundamentos técnicos da administração. Brasil: Editora Senac São Paulo, 2019.",
    "BARRON, J. MBA Visual: Dois anos de formação em negócios resumidos em imagens e textos brilhantes. 1 ed. Rio de Janeiro: Sextante, 2021.",
    "ROGERS, D. L. Transformação digital: repensando o seu negócio para a era digital. Belo Horizonte: Autêntica Business, 2017.",
    "DRUCKER, Peter F. Inovação e espírito empreendedor: Prática e princípios. 1 ed. São Paulo: Cengage Learning, 2016.",
    "HEILBORN, Gilberto; LACOMBE, Francisco. Administração, princípios e tendências. Brasil: Saraiva, 2015.",
  ],
};

// MF: a ementa principal é a do Técnico em Contabilidade (documento das ementas do CTC);
// a do Técnico em RH (64 h) vem em "outras". Os módulos cobrem as duas (aprovado em 11/12/2026).
EMENTAS.mf = {
  paginas: "p. 17-18", curso: "Técnico em Contabilidade — Matemática Financeira (Módulo 1)", ch: 32,
  objeto: "Expressões numéricas; Expressões Algébricas; Adição, Subtração, Multiplicação e Divisão de números decimais; Adição, subtração, multiplicação e divisão de fração; Potenciação; Equação de 1º grau; Razão e proporção; Regras de Três; Porcentagem; Juros Simples, Desconto Simples; Juro Composto; Desconto Composto; Taxas; Capitalização e amortização.",
  habilidade: [
    "Ouvir e interpretar mensagens orais.",
    "Calcular porcentagem simples.",
    "Calcular juros simples e juros compostos.",
    "Estudar as taxas e descontos.",
    "Calcular desconto simples e composto.",
    "Estudar estratégias.",
    "Compreender o sistema de amortização.",
  ],
  basica: [
    "SPINELLI, Walter e SOUZA, Maria Helena Soares de. Matemática Comercial e Financeira. 14ª edição. Editora Ática, SP, 1998.",
  ],
  complementar: [
    "BIANCHINI, Edwaldo. PACCOLA, Erval. Curso de Matemática. Volume único, 2ª edição. Editora Moderna, SP, 1998.",
    "PAIVA, Manoel. Coleção base: Matemática. Volume único. 1ª edição. Ed. Moderna, SP, 1999.",
    "ASSAF NETO, Alexandre. Matemática financeira e suas aplicações. São Paulo: Atlas, 2006.",
    "BRUNI, Adrianao Leal. Administração de custos, preço e lucros com aplicações na HP 12C e excel. São Paulo: Atlas, 2006.",
  ],
  outras: [
    {
      curso: "Técnico em Recursos Humanos — Matemática Financeira (Módulo 1)", ch: 64, fonte: FONTES.rh, paginas: "p. 25-26",
      objetivo: [
        "Conhecer as fórmulas para cálculos de percentagem, juros, montantes, descontos etc.;",
        "Conhecer os processos de regra de três simples e composta;",
        "Conhecer os conceitos de matemática financeira;",
        "Identificar e interpretar dados contidos em tabelas estatísticas;",
        "Conhecer cálculos de taxas, coeficientes e índices.",
      ],
      objeto: "Matemática financeira; Cálculos com utilização da calculadora eletrônica; Tabelas estatísticas; Planilhas financeiras de financiamentos imobiliários. Controle financeiro; Movimentação financeira; Fluxo de caixa.",
      habilidade: [
        "Aplicar os conceitos de matemática financeira;",
        "Realizar operações matemáticas envolvendo cálculo de percentagem, juros, montantes, descontos com uso da calculadora eletrônica;",
        "Operar regras de três simples e composta;",
        "Realizar operações matemáticas envolvendo taxas, coeficientes e índices;",
        "Elaborar tabelas estatísticas; ✎ (no PPC, a habilidade de taxas, coeficientes e índices se repete depois desta)",
      ],
      basica: [
        "ANTUNES, J. C. Matemática financeira: aplicações. 3. ed. São Paulo: Saraiva, 2014.",
        "ARAÚJO, L. C. Matemática financeira: matemática financeira aplicada. 12. ed. São Paulo: Atlas, 2019.",
        "ASSAF, A. N. Matemática financeira e suas aplicações. 15. ed. São Paulo: Atlas, 2022.",
        "BAUER, U. R. Matemática financeira fundamental. 1. ed. São Paulo: Atlas, 2006.",
        "BASSO, L. F. Matemática financeira: aplicações e exercícios. 4. ed. São Paulo: Atlas, 2013.",
        "CROCO, M. A. Matemática financeira: teoria e prática. 21. ed. São Paulo: Saraiva, 2022.",
        "DALL'OZO, W; CASTRO, M. L. de. Matemática financeira: fundamentos e aplicações. 2. ed. Porto Alegre: Bookman, 2022.",
      ],
      complementar: [
        "FERRAZ, J. C; SOUZA, F. A. G. de. Matemática financeira: abordagem prática e interdisciplinar. 3. ed. São Paulo: Atlas, 2022.",
        "LOPES, R. C. Matemática financeira: teoria e exercícios. 10. ed. São Paulo: Saraiva, 2020.",
        "SILVA, J. O. e. Matemática financeira: para cursos de administração, ciências contábeis, economia, empreendedorismo e engenharia. 2. ed. São Paulo: Pearson Education do Brasil, 2023.",
        "SOARES, L. F. Matemática financeira: uma abordagem moderna. 2. ed. São Paulo: Atlas, [s.d.]. (ano não consta no PPC)",
      ],
    },
  ],
};

// Custos: disciplina criada em 11/12/2026 para a Gestão de Custos Logísticos (Logística) e os
// Custos da Qualidade (Qualidade). A ementa principal é a da Logística; a da Qualidade vem em "outras".
const TOPICOS_CUSTOS = [
  { t: "Conceitos e princípios de custos", itens: ["Custo fixo e variável, custo direto e indireto", "Dados de custos para a tomada de decisão", "Custos, formação de preços e lucratividade"] },
  { t: "Custos associados aos processos logísticos", itens: ["Custo de estoque e armazenagem", "Custo de embalagem", "Custo de transportes e fretes", "Custo tributário", "Custo com tecnologia", "Custo de mão de obra"] },
  { t: "Análise e controle de desempenho", itens: ["Análise de custos por atividades (Activity-Based Costing - ABC)", "Trade-offs de custos logísticos", "Benchmarking e comparação de custos", "Identificação de áreas de oportunidade para redução de custos", "Balanced Scorecard e outros indicadores aplicado à logística"], nota: "✎ no PPC o subitem 3.2 se repete" },
];
EMENTAS.custos = {
  fonte: FONTES.logistica, paginas: "p. 40-41", curso: "Técnico em Logística — Gestão de Custos Logísticos (Módulo 2)", ch: 48,
  objetivo: ["Disponibilizar ao acadêmico conteúdo e ferramentas necessárias para identificar diferentes custos logísticos e analisar alternativas de redução destes dispêndios a fim de melhorar a eficiência operacional organizacional visando maior lucratividade."],
  topicos: TOPICOS_CUSTOS, objeto: corrido(TOPICOS_CUSTOS),
  habilidade: [
    "Sensibilizar-se para a importância da área de Gestão de Custos no contexto profissional do técnico em Logística.",
    "Compreender os conceitos fundamentais relacionados à área de gestão de custos e como ela se relaciona a logística por meio de diferentes custos logísticos.",
    "Analisar e calcular dados quantitativos associados à alternadas atividades, processos e operações dentro da organização ligados aos processos logísticos.",
    "Monitorar e controlar o desempenho logístico por meio de indicadores-chave de desempenho.",
    "Realizar benchmarking comparando os custos logísticos internos da organização com os padrões do setor e melhores práticas da indústria.",
    "Identificar áreas de oportunidade para redução de custos na logística.",
    "Tomar decisões informadas com base na análise de custos logísticos, considerando o impacto das decisões nas operações e na rentabilidade da empresa.",
    "Desenvolver uma perspectiva estratégica para a gestão de custos logísticos, alinhando-a com os objetivos gerais da organização e sua estratégia de negócios.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "NASCIMENTO, Francisco Carlos do; CASTIGLIONI, José Antônio de Mattos. Custos de processos logísticos. Brasil: Editora Érica, 2014.",
    "FARIA, Ana Cristina de. COSTA, Maria de Fátima Gameiro da. Gestão de Custos Logísticos. 1. ed. São Paulo: Atlas, 2010.",
  ],
  complementar: [
    "BITTAR, Alexandre. Gestão de custos logísticos. São Paulo: Editora Senac, 2021.",
    "BELFIORE, Patrícia Prado. Redução de custos em logística. São Paulo: Saint Paul, 2008.",
    "RIBEIRO, Osni Moura. Contabilidade de Custos Fácil. 7. ed. São Paulo: Ed. Saraiva, 2009.",
    "MOURA, Benjamin. Logística: Conceitos e Tendências. Portugal: Centro Atlantico, 2006.",
    "PADOVEZE, Clovis Luis; TAKAKURA JÚNIOR, Franco Kaolu. Custo e Preços de Serviços: Logística, Hospitais, Transporte, Hotelaria, Mão De Obra, Serviços em Geral. Brasil: Atlas, 2013.",
    "YANASE, João. Custos e formação de preços: Importante ferramenta para tomada de decisões. São Paulo: Trevisan Editora, 2018.",
  ],
  outras: [
    {
      curso: "Técnico em Qualidade — Custos da Qualidade (Módulo 2)", ch: 48, fonte: FONTES.qualidade, paginas: "p. 35",
      objeto: "Investimento em estoques e custos financeiros. Custos de material. Custos de mão-de-obra. Custos de ferramental. Perdas por obsolescência. Custos de planejamento e de controle. Custos de garantia e atendimento.",
      habilidade: ["Realizar procedimentos práticos", "Praticar rotinas de trabalho"],
      basica: ["Weineke, Falko. Gestão da Produção. (biblioteca on-line Pearson). São Paulo: Editora Blucher, 2009."],
      complementar: [
        "LUDICIBUS, S. D.; MELLO, G. R. Análise de custos: uma abordagem quantitativa. São Paulo: Atlas, 2013.",
        "FARIA, Ana Cristina de. Gestão de custos logísticos. São Paulo: Atlas, 2005.",
        "BORNIA, A. Cesar. Análise gerencial de custos: aplicação em empresas modernas. São Paulo: Atlas, 2010.",
      ],
    },
  ],
};

// ---- ementas aprovadas em 12/12/2026: contábeis do próprio curso e negócios ----
FONTES.administracao = { autor: AUTOR_SED, titulo: "Curso técnico em administração – EMIEP", resto: ". [Florianópolis]: SED, [202-]. Matriz 4675." };

// Contabilidade Fiscal Informatizada (Técnico em Contabilidade) entra na CT, que usa o Simulador de NF-e
EMENTAS.ct.outras = [
  {
    curso: "Técnico em Contabilidade — Contabilidade Fiscal Informatizada", ch: 64, paginas: "p. 25",
    objeto: "Emissão de notas fiscais de compra e venda (mercadorias e imobilizados, devoluções, remessas, operações triangulares) com uso de sistemas informatizados; Lançamentos das operações de entrada e saída em sistema contábil fiscal; Controle de estoque e custo das mercadorias.",
    habilidade: ["Realizar procedimentos práticos;", "Praticar rotinas de trabalho"],
    basica: ["FUSTINONI, Diógenes. F. R. [et al]. Informática básica para o tecnico profissionalizante. Brasília: IFB, 2013."],
    complementar: [
      "FÁVERO, E. de B. Organização e arquitetura de computadores. Pato Branco: Universidade Tecnológica Federal do Paraná, 2011.",
      "C3SL, Linux Educacional versão 5.0. Disponível em: http://linuxeducacional.c3sl.ufpr.br",
      "TANENBAUM, A. Sistemas operacionais modernos. 3. ed. São Paulo: Pearson Prentice Hall, 2009.",
    ],
  },
];

// Contabilidade de Custos (Técnico em Contabilidade) entra na Gestão de Custos
EMENTAS.custos.outras.unshift({
  curso: "Técnico em Contabilidade — Contabilidade de Custos", ch: 64, paginas: "p. 26-27",
  objeto: "Custos (indústria, comércio e serviços) conceitos e aplicação; Terminologias: gasto, desembolso, investimento, custo e despesa, perda e desperdício; Classificação dos Gastos; Elementos de Custos; Métodos de Custeio; Orçamento; Custos Industriais e Gastos Gerais de Fabricação; Cálculo do preço de venda; Pontos de equilíbrio e Análise de Investimento.",
  habilidade: [
    "Estudar a natureza dos custos.",
    "Desenvolver raciocínio lógico.",
    "Compreender as habilidades específicas da contabilidade como finanças e áreas afins, acerca dos negócios nas organizações;",
    "Executar análise crítica;",
    "Avaliar e fornecer dados com a implementação de sistema de informação contábil;",
    "Calcular o custo e o preço de venda de um produto;",
    "Reconhecer um balanço patrimonial.",
  ],
  basica: [
    "ALVES, Revson Vasconcelos. Contabilidade gerencial. São Paulo: Atlas, 2013.",
    "LUDICIBUS, S. D; MELLO, G. R. Análise de custos: uma abordagem quantitativa. São Paulo: Atlas, 2013.",
  ],
  complementar: [
    "BORNIA, A. Cesar. Análise gerencial de custos: aplicação em empresas modernas. São Paulo: Atlas, 2010.",
    "LEONE, Jorge Sebastião Guerra. Curso de contabilidade de custos. São Paulo: Atlas, 2000.",
  ],
});

// Sistemas Contábeis Informatizados I (32 h) e II (80 h) — Técnico em Contabilidade
EMENTAS.sc = {
  curso: "Técnico em Contabilidade — Sistemas Contábeis Informatizados I", ch: 32, paginas: "p. 20-21",
  objeto: "Aplicações e uso dos sistemas informatizados na contabilidade; Prática com uso de sistema informatizado Fiscal, Contábil e de Recursos Humanos na Empresa Modelo; Planificação Contábil.",
  habilidade: ["Conhecer rotinas de trabalho do contador;", "Estabelecer relação entre sistema computacional e operacional;", "Aprender ferramentas básicas de trabalho."],
  basica: [
    "MONTE, Gerry Adriano; BARSANO, Paulo Roberto. Legislação Empresarial, Trabalhista e Tributária. São Paulo: Editora Érica, 2014.",
    "MANZANO, J. G. Open Office. Org versão 1.1 em português guia de aplicação. São Paulo: Erica, 2003.",
  ],
  complementar: [
    "MEYER, Mailyn; BARBER, Roberta; PFAFFENBERGER, Bryan. Nosso futuro e o computador. Porto Alegre: Bookmann, 2000.",
    "FÁVERO, E. de B. Organização e arquitetura de computadores. Pato Branco: Universidade Tecnológica Federal do Paraná, 2011.",
    "C3SL, Linux Educacional versão 5.0. Disponível em: http://linuxeducacional.c3sl.ufpr.br",
    "TANENBAUM, A. Sistemas operacionais modernos. 3. ed. São Paulo: Pearson Prentice Hall, 2009.",
  ],
  outras: [
    {
      curso: "Técnico em Contabilidade — Sistemas Contábeis Informatizados II", ch: 80, paginas: "p. 30-31",
      objeto: "Uso dos sistemas informatizados na contabilidade gerencial; Demonstrativos e relatórios; Sistema Público de Escrituração Digital - SPED.",
      habilidade: [
        "Conhecer a funcionalidade no uso dos sistemas informatizados para contabilidade;",
        "Emitir notas fiscais de venda de mercadorias nos sistemas gerenciais;",
        "Gerar eventos e lançamentos no sistema de cálculo de folha de pagamento, admissões e rescisões.",
        "Lançar operações com notas fiscais de aquisição e venda de mercadorias em sistema para emissão de livros fiscais obrigatórios.",
        "Demonstrar agilidade na resolução de problemas.",
        "Processar textos e formatações.",
      ],
      basica: ["TANENBAUM, A. Sistemas operacionais modernos. 3. ed. São Paulo: Pearson Prentice Hall, 2009."],
      complementar: [
        "SAWAYA, Márcia Regina. Dicionário de informática e internet: Inglês/Português. 3. ed. São Paulo: Nobel, 2005.",
        "SANTOS, A. de A. Informática na empresa. São Paulo: Atlas, 2003.",
      ],
    },
  ],
};

// Empreendedorismo — Técnico em RH (principal) e Técnico em Administração EMIEP
EMENTAS.emp = {
  fonte: FONTES.rh, paginas: "pág. 18 do PDF", curso: "Técnico em Recursos Humanos — Empreendedorismo (Módulo 2)", ch: 48,
  objetivo: [
    "Comportamento empreendedor, que inclui: Capacidade de tomar decisões;",
    "Capacidade de resolver problemas; Capacidade de trabalhar em equipe;",
    "Capacidade de liderança;",
    "Proatividade: iniciativa e agir de forma independente.",
  ],
  objeto: "Empreendedorismo e intraempreendedorismo. Características do empreendedor. Habilidades e competências. Natureza jurídica empresarial e societário. Estrutura organizacional: Estratégias, táticas e operacionais. Missão, visão e valores. Balanced Scorecard. Criatividade e Inovação, Plano de negócios com metodologias ágeis Matriz SWOT (FOFA). Incubadoras. Anjos investidores. Fontes de financiamentos.",
  habilidade: [
    "Identificar oportunidades de negócios.",
    "Desenvolver planos de negócios que sejam viáveis e eficazes.",
    "Identificar e acessar fontes de financiamento para novos negócios.",
    "Lidar com desafios e adversidades.",
    "Pensar em longo prazo e de imaginar novas possibilidades.",
    "Liderança: inspirar e motivar outras pessoas.",
  ],
  basica: [
    "LESSA, Leonardo. Empreendedorismo ágil: como aplicar metodologias ágeis ao mundo dos negócios. 2. ed. São Paulo: Atlas, 2023.",
    "CAPPELLETTI, Adriano. Empreendedorismo ágil: práticas e ferramentas para desenvolver negócios inovadores. 2. ed. São Paulo: DVS Editora, 2023.",
    "SANTOS, Felipe. Empreendedorismo ágil: como startups e empresas tradicionais estão usando metodologias ágeis para inovar. 2. ed. São Paulo: DVS Editora, 2023.",
  ],
  complementar: [
    "CASOTTI, M. S.; SILVA, T. A. C.; FERREIRA, M. A. C. Empreendedorismo: conceitos, práticas e oportunidades. São Paulo: Pearson Prentice Hall, 2010.",
    "KOTLER, Philip; KELLER, Kevin Lane. Marketing 4.0: do tradicional ao digital. São Paulo: Editora Pearson, 2017.",
    "PORTER, Michael E. Estratégia competitiva: técnicas para análise de indústrias e da concorrência. 16. ed. Rio de Janeiro: Campus, 2011.",
  ],
  outras: [
    {
      curso: "Técnico em Administração EMIEP — Empreendedorismo (2ª série, 3 h/a semanais)", fonte: FONTES.administracao, paginas: "pág. 17 do PDF",
      objetivo: ["Entender o significado e saber empregar ações voltadas ao empreendedorismo."],
      objeto: "Conceitos, Evolução, processos, desafios e oportunidades do empreendedorismo e do intra empreendedorismo; Tipos e características dos empreendedores; Competências e habilidades dos empreendedores, elementos fundamentais da formação empreendedora; Diferença entre empreendedor e Administrador; Dimensões econômicas e comportamentais do empreendedorismo como inovação e diferencial competitivo; Identificação de oportunidades de negócios; Estratégias empreendedoras para organizações com e sem fins lucrativos; Práticas de networking empresarial; Etapas para a elaboração de um Plano.",
      habilidade: [
        "Apresentar comportamento empreendedor individual e ou coletivo;",
        "Ser capaz de articulação empreendedora;",
        "Apresentar consciência sobre a importância de realizar projetos a médio e longo prazos;",
        "Fomentar a disputa entre concorrentes;",
        "Fomentar o investimento em projetos comerciais;",
        "Fomentar a análise crítica sobre o melhor investimento comercial, financeiro e econômico;",
        "Estimular e articular o trabalho em equipe; ✎ (no PPC: \"ou trabalho\")",
        "Estimular a visão, missão, objetivos e metas em um negócio.",
      ],
      basica: [
        "DOLABELA, Fernando. Oficina do empreendedor. 1. ed. São Paulo: Cultura Editores Associados, 1999.",
        "DOLABELA, F. Pedagogia empreendedora. São Paulo: Editores Associados, 2003.",
        "DORNELAS, J. C. A. Empreendedorismo: transformando ideias em negócios. Rio de Janeiro: Campus, 2001.",
        "DRUCKER, P. F. Inovação e espírito empreendedor: entrepreneurship: prática e princípios. 5. ed. São Paulo: Pioneira, 1998.",
        "GIACAGLIA, M. C. Organização de eventos: teoria e prática. São Paulo: Pioneira Thomson Learning, 2004.",
        "ROSA, C. A. Como elaborar um plano de negócio. Brasília: Sebrae, 2007.",
        "Fazenda, I. (Org.) Didática e interdisciplinaridade. Campinas: Papirus, 1998.",
        "TREGOE, B. B. et al. Visão empresarial na prática. Rio de Janeiro: Campus, 1993.",
        "VALERIANO, D. L. Gerência em projetos – pesquisa, desenvolvimento e engenharia. São Paulo. Makron Books, 1998.",
        "Normas ABNT.",
      ],
      complementar: [
        "HAIR JR, J. F. Fundamentos de métodos de pesquisa em administração. et al.; trad Lene Belon Ribeiro. Porto Alegre: Bookman, 2005.",
        "FERREIRA, M. E. de M. P. Ciência e interdisciplinaridade. In: Fazenda, I. (Org.) Práticas interdisciplinares na escola. São Paulo: Cortez, 2001.",
        "NOGUEIRA, N. R. Uma prática para o desenvolvimento das múltiplas inteligências: aprendizagem com projetos. São Paulo: Érica, 1998.",
      ],
    },
  ],
};

// Economia — Técnico em Logística: Economia e Mercado (principal) e Técnico em Administração EMIEP: Economia
const TOPICOS_ECO = [
  { t: "Introdução à Economia", itens: ["Definição e conceitos básicos da economia", "Tipos de sistemas econômicos", "Estruturas de Mercado", "Indicadores econômicos", "Aspectos da economia local, regional e nacional"] },
  { t: "Globalização e Políticas Governamentais", itens: ["Globalização e blocos econômicos", "Organizações internacionais de comércio", "Políticas governamentais e regulação de mercado"] },
];
EMENTAS.eco = {
  fonte: FONTES.logistica, paginas: "p. 36-37", curso: "Técnico em Logística — Economia e Mercado (Módulo 1)", ch: 32,
  objetivo: ["Introduzir os conceitos fundamentais da economia e fornecer uma compreensão abrangente do funcionamento dos mercados."],
  topicos: TOPICOS_ECO, objeto: corrido(TOPICOS_ECO),
  habilidade: [
    "Sensibilizar-se para a importância dos conhecimentos em Economia e Mercado no contexto profissional do técnico em Logística.",
    "Entender conceitos fundamentais da área e sua aplicabilidade.",
    "Compreender os diferentes tipos de sistemas econômicos e estruturas de mercado e como elas afetam o comportamento das empresas.",
    "Desenvolver a capacidade de coletar, analisar e interpretar dados econômicos e de mercado para tomar decisões informadas.",
    "Familiarizar-se com a comunicação oral e escrita de conceitos econômicos.",
    "Desenvolver a capacidade de pensar estrategicamente sobre as decisões de negócios em um contexto econômico mais amplo.",
    "Entender as implicações do comércio internacional, a globalização e as interações econômicas entre países.",
    "Avaliar as políticas econômicas e as ações governamentais e identificar as implicações econômicas para o contexto organizacional em que estiver inserido.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "KRUGMAN, Paul; WELLS, Robin. Introdução à Economia. 6 ed. Brasil: GEN Atlas, 2023.",
    "VASCONCELLOS, Marco Antonio Sandoval; GARCIA, Manuel Enriquez. Fundamentos de Economia. 5 ed. São Paulo: Saraiva, 2014.",
  ],
  complementar: [
    "MILL, Alfred. Tudo o que você precisa saber sobre economia: Um curso intensivo sobre dinheiro e finanças. São Paulo: Editora Gente, 2017.",
    "GREMAUD, Amaury Patrick; VASCONCELLOS, Marco Antonio Sandoval de; TONETO JÚNIOR, Rudinei. Economia Brasileira Contemporânea. 8 ed. Brasil: Atlas, 2016.",
    "KRUGMAN, Paul R; OBSTFELD, Maurice; MELITZ, Marc J. Economia Internacional: Teoria e Política. Porto Alegre: Bookman, 2023.",
    "TIROLE, Jean. Economia do bem comum. Brasil: Zahar, 2020.",
    "Rosa, Carlos S. Mendes (tradutor); vários autores. O livro da economia. Brasil, Globo Livros, 2018.",
  ],
  outras: [
    {
      curso: "Técnico em Administração EMIEP — Economia (1ª série, 2 h/a semanais)", fonte: FONTES.administracao, paginas: "pág. 11 do PDF",
      objetivo: ["Conhecer e saber aplicar princípios e operações da economia."],
      objeto: "Conceitos, teorias e objetivos da economia; Microeconomia; Teoria do Consumidor; Teoria da Firma; Equilíbrio de mercado; Estruturas de Mercado; Macroeconomia; Mercado de Bens; Mercado Financeiro; Mercado de Trabalho; Economia Internacional; Economia Catarinense; Desenvolvimento Econômico regional.",
      habilidade: [
        "Compreender conceitos básicos das ciências econômicas, da evolução econômica e da economia brasileira;",
        "Identificar os problemas econômicos fundamentais;",
        "Interpretar e analisar dados econômicos;",
        "Conhecer e identificar as estruturas e o funcionamento dos mercados;",
        "Conhecer e identificar os grandes agregados econômicos.",
      ],
      basica: [
        "GARCIA, M. E.; VASCONCELLOS, M. A. S. Fundamentos de economia. 4. ed. São Paulo: Saraiva, 2012.",
        "GIAMBIAGI, F.; VILLELA, A.; CASTRO, L.; HERMANN, J. Economia brasileira contemporânea. 2. ed. Rio de Janeiro: Campus, 2011.",
        "MANKIW, N. G. Introdução à economia. Tradução da 5. ed. norte-americana. São Paulo: Editora Cengage Learning, 2009.",
        "NEVES, Paulo E. V. Viceconti Silvério das. Introdução à Economia. 11. ed. São Paulo: Editora Saraiva, 2012.",
        "PINHO, D. B.; VASCONCELLOS, M. A. (org.). Manual de economia - equipe dos professores da USP. 6. ed. São Paulo: Saraiva, 2013.",
      ],
      complementar: [
        "LOPES, L. M.; VASCONCELLOS, M. A. Manual de macroeconomia – básico e intermediário. 3. ed. São Paulo: Atlas, 2008.",
        "ROSSETTI, J. P. Introdução à economia. 19. ed. São Paulo: Atlas, 2002.",
        "VASCONCELLOS, Marco Antonio S. Economia - Micro e Macro. 5. ed. São Paulo: Editora Atlas, 2011.",
      ],
    },
  ],
};

// Práticas em Rotinas Administrativas — Técnico em Administração EMIEP
EMENTAS.pra = {
  fonte: FONTES.administracao, paginas: "pág. 19 do PDF", curso: "Técnico em Administração EMIEP — Práticas em Rotinas Administrativas (3ª série, 2 h/a semanais)",
  objetivo: ["Desenvolver nos alunos habilidades relacionadas à gestão de documentos, automação e otimização de tarefas administrativas, e uma visão integrada dos processos organizacionais para eficiência nas rotinas administrativas. Adicionalmente, almeja-se proporcionar capacitação em informática aplicada à administração, permitindo que os alunos operem softwares aplicativos, compreendam a importância da informática na sociedade moderna e saibam comunicar-se e obter informações por meio da internet."],
  objeto: "Definição de gestão de documentos e seus objetivos. Classificação de documentos e métodos de organização. Características e classificação de correspondências. Conceitos fundamentais de arquivística. Sistemas e métodos de arquivamento. Conservação e preservação de documentos de arquivo. Gerenciamento eletrônico de documentos. Sistemas de Informações Gerenciais para manipulação de dados. Planilhas eletrônicas aplicadas à Administração: construção de gráficos, fórmulas, funções e formatação dinâmica. Técnicas gráficas para representação de sistemas administrativos: Organograma, Fluxograma e Formulários. Layout e Quadro de Distribuição do Trabalho. Administração de Recursos e Usuários em softwares. Aplicativos de Produtividade Pessoal: Editor de Texto, Planilha Eletrônica e Apresentações Gráficas. Ferramentas para Internet e sua aplicação em Administração.",
  habilidade: [
    "Operar e compreender sistemas de gestão de documentos e arquivamento.",
    "Classificar e organizar documentos de acordo com métodos modernos.",
    "Utilizar softwares de planilhas eletrônicas para análises e tomadas de decisões administrativas.",
    "Automatizar procedimentos manuais visando otimizar o tempo na execução de tarefas.",
    "Desenvolver lógica na resolução de problemas relacionados à administração.",
    "Representar sistemas administrativos por meio de técnicas gráficas como Organogramas e Fluxogramas.",
    "Operar softwares aplicativos e utilitários específicos para a área administrativa.",
    "Navegar e comunicar-se efetivamente por meio da internet, utilizando ferramentas modernas.",
    "Identificar e aplicar as melhores práticas em administração de recursos e usuários em sistemas informatizados.",
    "Empregar aplicativos de produtividade pessoal para tarefas administrativas, como edição de texto, criação de apresentações e manipulação de planilhas eletrônicas.",
  ],
  basica: [
    "CHIAVENATO, I. Administração: teoria, processo e prática. São Paulo: Makron Books, 2000.",
    "MAXIMIANO, A. C. A. Teoria geral da administração: da revolução urbana à revolução digital. São Paulo: Atlas, 2012.",
    "NOGUEIRA, Marco Aurélio. Um estado para a sociedade civil: temas éticos e políticos da gestão democrática. 2. ed. São Paulo: Cortez, 2005.",
    "PEREIRA, Luiz Carlos Bresser; SPINK, Peter (Org.). Reforma do estado e da administração pública gerencial. Rio de Janeiro: Fundação Getúlio Vargas, 1998.",
    "SLACK, N.; CHAMBERS, S.; JOHNSTON, R. Administração da produção. São Paulo: Atlas, 2018.",
  ],
  complementar: [
    "BACELLAR FILHO, Romeu Felipe. Direito administrativo. São Paulo: Saraiva, 2009.",
    "BARNARD, Chester I. As funções do executivo. São Paulo: Editora Atlas, 2019.",
    "CARVALHO FILHO, José dos Santos. Manual de direito administrativo. São Paulo: Lumen Juris, 2021.",
    "DI PIETRO, Maria Sylvia Zanella. Direito administrativo. São Paulo: Atlas, 2021.",
    "DORNELAS, J. C. A. Empreendedorismo: transformando ideais em negócios. Rio de Janeiro: LTC, 2018.",
    "MARCAL, Justen Filho. Curso de direito administrativo. São Paulo: Saraiva, 2021.",
    "MAZZA, Alexandre. Manual de direito administrativo. São Paulo: Saraiva, 2021.",
    "MEIRELLES, Hely Lopes. Direito administrativo brasileiro. São Paulo: Malheiros, 2020.",
    "MELLO, Celso Antônio Bandeira de. Curso de direito administrativo. São Paulo: Malheiros, 2021.",
  ],
};

// Gestão de Compras e Cadeia de Suprimentos — Técnico em Logística
const TOPICOS_GCS = [
  { t: "Introdução", itens: ["Conceito de gestão de compras", "Conceito de cadeia de suprimentos (Supply Chain)", "Função e importância das compras na logística"] },
  { t: "Processo de Compras", itens: ["Identificação de necessidades de compras", "Modalidades de compras", "Avaliação de fornecedores", "Negociação e contratação", "Acompanhamento de pedidos e entregas"] },
  { t: "Logística e Transporte na Cadeia de Suprimentos", itens: ["Planejamento da distribuição", "Roteirização e transporte", "Armazenagem e distribuição física", "Integração na cadeia de suprimentos"] },
  { t: "Tendências e Desafios na Cadeia de Suprimentos", itens: ["Desafios logísticos contemporâneos", "Indicadores-chave de desempenho (KPIs) na gestão de compras e cadeia de suprimentos", "Tecnologias e sistemas emergentes na gestão de compras e cadeia de suprimentos"] },
];
EMENTAS.gcs = {
  fonte: FONTES.logistica, paginas: "p. 45-46", curso: "Técnico em Logística — Gestão de Compras e Cadeia de Suprimentos (Módulo 2)", ch: 80,
  objetivo: ["Conhecer e aplicar os conceitos fundamentais, práticas e estratégias envolvidas na gestão eficiente da cadeia de suprimentos e gestão de compras com um olhar atento ao contexto que está inserido e as tendências da área."],
  topicos: TOPICOS_GCS, objeto: corrido(TOPICOS_GCS),
  habilidade: [
    "Sensibilizar-se para a importância de Gestão de Compras e Cadeia de Suprimentos no contexto profissional do técnico em Logística.",
    "Adquirir uma compreensão sólida dos conceitos fundamentais relacionados à cadeia de suprimentos, incluindo sua importância estratégica, componentes e fluxos.",
    "Analisar dados e informações relevantes para tomar decisões informadas sobre compras, estoques, transporte, demanda e outros aspectos da cadeia de suprimentos.",
    "Compreender e conseguir operar todo o fluxo da gestão de compras tendo ciência do impacto direto de cada etapa na cadeia de suprimentos.",
    "Estabelecer relacionamentos colaborativos com fornecedores, clientes e outros parceiros na cadeia de suprimentos.",
    "Planejar e coordenar eficazmente as atividades logísticas, incluindo transporte, armazenagem e distribuição.",
    "Contribuir para o desenvolvimento de estratégias de cadeia de suprimentos que estejam alinhadas com os objetivos da organização.",
    "Estar atualizados com as tendências e inovações da área de cadeia de suprimentos e serem capazes de se adaptar a mudanças no ambiente de negócios.",
    "Habilitar o acadêmico ao raciocínio lógico, a interpretação, ao senso crítico e a análise dos conteúdos trabalhados.",
  ],
  basica: [
    "CHRISTOPHER, Martin. Logística e gerenciamento da cadeia de suprimentos. 5.ed. São Paulo, Cengage, 2018.",
    "BIM, Cilene. Strategic Sourcing: Manual de Aplicação Da Metodologia de Compras Estratégicas. Brasil: CreateSpace Independent Publishing Platform, 2015.",
  ],
  complementar: [
    "BERTAGLIA, Paulo Roberto. Logística e gerenciamento da cadeia de abastecimento. 4 ed. São Paulo: Saraiva Educação, 2020.",
    "NOVAES, Antonio Galvão. Logística e Gerenciamento da Cadeia de Distribuição - Estratégia, Avaliação e Operação. 5 ed. Brasil: GEN Atlas, 2021.",
    "MARTINS, Petrônio Garcia; ALT, Paulo Renato Campos. Administração de materiais e recursos patrimoniais. 3 ed. São Paulo: Saraiva: 2012.",
    "CHIAVENATO, Idalberto. Gestão de Materiais - Uma Abordagem Introdutória. Brasil: Atlas, 2022.",
    "BOWERSOX, Donald J. et al. Gestão Logística da Cadeia de Suprimentos. Brasil: AMGH Editora, 2013.",
    "BALLOU, Ronald H. Gerenciamento da Cadeia de Suprimentos: Logística Empresarial. 5 ed. Brasil: Bookman, 2006.",
  ],
};
