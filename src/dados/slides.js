// Slides do Guia Pedagógico (aprovado em 04/10/2026): uma apresentação por módulo.
// Cada slide: { titulo, pontos?: [], tabela?: { cab: [], linhas: [[]] }, destaque?, notas }.
// "notas" são as anotações do professor (aparecem só quando ele liga "Notas do professor").
// Modelo aprovado em 05/10/2026. CB: Introdução à Contabilidade; Plano de Contas; Débito e Crédito; Saldos Iniciais; Livros Diário e Razão; Mercadorias e Estoque; Lançamentos e Competência; Balancete; DRE; Encerramento; DLPA; Balanço Patrimonial.

export const SLIDES = {
  cb: [
    {
      id: "cb-introducao",
      modulo: "Introdução à Contabilidade (princípios, classificação, regimes)",
      titulo: "Introdução à Contabilidade",
      subtitulo: "Conceito, patrimônio, fundamentos, classificação das contas e regimes",
      slides: [
        {
          titulo: "O que é Contabilidade",
          pontos: [
            "Ciência que estuda, registra e controla o patrimônio das entidades",
            "Objeto: o patrimônio (bens, direitos e obrigações)",
            "Finalidade: fornecer informações úteis para a tomada de decisão",
            "Técnicas: escrituração, demonstrações, auditoria e análise de balanços",
          ],
          notas: "Pergunte à turma onde a contabilidade aparece no dia a dia (salário, compras a prazo, impostos). Destaque que a escrituração é o foco da CB e será praticada no CTC.",
        },
        {
          titulo: "Quem usa a informação contábil",
          tabela: {
            cab: ["Usuários internos", "Usuários externos"],
            linhas: [
              ["Sócios e administradores", "Bancos e financiadores"],
              ["Gerentes e chefias", "Fornecedores e clientes"],
              ["Funcionários", "Governo (Receita Federal, Estado, Município)"],
              ["", "Investidores e sindicatos"],
            ],
          },
          notas: "Cada usuário tem um interesse diferente: o banco quer saber se a empresa paga; o governo quer apurar tributos; o sócio quer saber o lucro.",
        },
        {
          titulo: "Patrimônio",
          pontos: [
            "Bens: coisas que a empresa possui — dinheiro, mercadorias, móveis, veículos, imóveis",
            "Direitos: valores a receber — clientes (duplicatas a receber), aplicações",
            "Obrigações: valores a pagar — fornecedores, salários, impostos, empréstimos",
          ],
          destaque: "Bens e direitos formam o ATIVO; as obrigações formam o PASSIVO.",
          notas: "Peça exemplos à turma e classifique no quadro em três colunas: bem, direito ou obrigação.",
        },
        {
          titulo: "A equação patrimonial",
          pontos: [
            "Ativo = Passivo + Patrimônio Líquido",
            "Patrimônio Líquido (PL) = Ativo − Passivo",
            "O PL é o que pertence aos sócios: capital investido e lucros acumulados",
          ],
          destaque: "A = P + PL  — o lado esquerdo sempre é igual ao lado direito.",
          notas: "Ligue com as partidas dobradas: todo fato mexe nos dois lados ou dentro de um mesmo lado, e a igualdade nunca se quebra.",
        },
        {
          titulo: "Exemplo: o patrimônio da Loja Alfa",
          tabela: {
            cab: ["Ativo", "R$", "Passivo + PL", "R$"],
            linhas: [
              ["Caixa", "5.000,00", "Fornecedores", "6.000,00"],
              ["Mercadorias", "3.000,00", "", ""],
              ["Veículos", "20.000,00", "Capital Social (PL)", "22.000,00"],
              ["Total", "28.000,00", "Total", "28.000,00"],
            ],
          },
          notas: "Calcule o PL com a turma: 28.000 − 6.000 = 22.000. É exatamente o que o aluno faz nos Saldos Iniciais da empresa no CTC.",
        },
        {
          titulo: "Situações patrimoniais",
          tabela: {
            cab: ["Situação", "Relação", "Significado"],
            linhas: [
              ["PL positivo", "A > P", "Situação favorável (superávit)"],
              ["PL nulo", "A = P", "Os bens e direitos só cobrem as dívidas"],
              ["PL negativo", "A < P", "Passivo a descoberto: dívidas maiores que o ativo"],
            ],
          },
          notas: "Mostre que um prejuízo grande pode levar ao PL negativo — e que isso aparece no Balanço Patrimonial do CTC.",
        },
        {
          titulo: "Fundamentos da Contabilidade",
          pontos: [
            "Os antigos Princípios de Contabilidade (Res. CFC 750/1993) foram revogados; desde 2017 os fundamentos estão na Estrutura Conceitual (CPC 00 / NBC TG Estrutura Conceitual)",
            "Pressuposto básico: continuidade — a entidade continua operando no futuro previsível",
            "Características fundamentais: relevância e representação fidedigna",
            "Características de melhoria: comparabilidade, verificabilidade, tempestividade e compreensibilidade",
          ],
          notas: "Muitos livros ainda citam os princípios (entidade, continuidade, oportunidade, registro pelo valor original, competência, prudência). Explique que as ideias continuam, mas a norma em vigor é a Estrutura Conceitual.",
        },
        {
          titulo: "Classificação das contas",
          tabela: {
            cab: ["Grupo no plano do CTC", "Tipo", "Natureza"],
            linhas: [
              ["1 — Ativo", "Patrimonial", "Devedora"],
              ["2 — Passivo", "Patrimonial", "Credora"],
              ["3 — Patrimônio Líquido", "Patrimonial", "Credora"],
              ["4 — Receitas", "Resultado", "Credora"],
              ["5 — Despesas e 6 — Custos", "Resultado", "Devedora"],
            ],
          },
          destaque: "Contas patrimoniais vão para o Balanço; contas de resultado vão para a DRE.",
          notas: "As deduções da receita (4.2) são devedoras, mesmo estando no grupo 4 — retome isso quando chegar à DRE. O aluno vê o grupo e a natureza de cada conta ao escolher a conta no lançamento.",
        },
        {
          titulo: "Regime de competência × regime de caixa",
          pontos: [
            "Competência: receitas e despesas entram no período em que acontecem, recebidas ou pagas ou não",
            "Caixa: só entram quando há recebimento ou pagamento",
            "A contabilidade segue a competência (Estrutura Conceitual e ITG 1000)",
            "O regime de caixa só é aceito para fins fiscais em casos específicos (ex.: Simples Nacional)",
          ],
          notas: "Na Parametrização do CTC o aluno escolhe o regime de reconhecimento; se escolher caixa, aparece o aviso de que a escrituração segue a competência.",
        },
        {
          titulo: "Exemplo: o aluguel de dezembro",
          tabela: {
            cab: ["Fato", "Competência", "Caixa"],
            linhas: [
              ["Aluguel de dezembro, R$ 800,00", "Despesa em dezembro", "Despesa em janeiro"],
              ["Pago em 5 de janeiro", "Em dezembro: D Aluguéis / C Aluguéis a Pagar", "Nenhum registro em dezembro"],
              ["", "Em janeiro: D Aluguéis a Pagar / C Bancos", "Em janeiro: D Aluguéis / C Bancos"],
            ],
          },
          notas: "Pergunte: em qual mês o lucro de dezembro fica correto? Pela competência, dezembro arca com a despesa que gerou.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Minha empresa: cada aluno tem a própria empresa na turma",
            "Parametrização: exercício social, inventário, método de estoque e regime",
            "Saldos iniciais: o lançamento de abertura (Capital Social × Ativo)",
            "Escrituração: os 8 fatos orientados e as listas do professor",
          ],
          notas: "Faça a demonstração ao vivo: abra a Parametrização e os Saldos iniciais de uma empresa de teste.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Uma empresa tem Ativo de R$ 50.000 e Passivo de R$ 35.000. Qual é o PL?",
            "2. Duplicatas a receber é bem, direito ou obrigação? E duplicatas a pagar?",
            "3. A conta de energia de março foi paga em abril. Em que mês é a despesa pela competência?",
          ],
          notas: "Respostas: 1) R$ 15.000 (PL positivo). 2) Direito (Ativo); obrigação (Passivo). 3) Março.",
        },
      ],
    },
    {
      id: "cb-plano-de-contas",
      modulo: "Plano de Contas",
      titulo: "Plano de Contas",
      subtitulo: "Estrutura, codificação, grupos e classificação das contas",
      slides: [
        {
          titulo: "O que é o plano de contas",
          pontos: [
            "Lista organizada de todas as contas que a empresa pode usar",
            "Cada conta tem código, nome e função definidos",
            "É o \"mapa\" da escrituração: indica onde cada fato é registrado",
            "Segue os grupos do Balanço definidos na Lei 6.404/1976 (art. 178)",
          ],
          notas: "Compare com o índice de um livro ou com o mapa de um shopping: sem ele, cada pessoa lançaria o mesmo fato em um lugar diferente.",
        },
        {
          titulo: "Para que serve",
          pontos: [
            "Padronizar: o mesmo fato vai sempre para a mesma conta",
            "Organizar: as contas seguem a ordem do Balanço e da DRE",
            "Facilitar a consulta, a conferência e a auditoria",
            "Atender à legislação e às normas contábeis",
          ],
          notas: "Pergunte: o que aconteceria se dois funcionários lançassem a conta de luz um em \"Energia\" e outro em \"Despesas Gerais\"? O relatório deixaria de ser comparável.",
        },
        {
          titulo: "Níveis e codificação",
          tabela: {
            cab: ["Nível", "Tipo", "Exemplo", "Lança?"],
            linhas: [
              ["1", "Grupo", "1 ATIVO", "Não"],
              ["2", "Subgrupo", "1.1 ATIVO CIRCULANTE", "Não"],
              ["3", "Conta sintética", "1.1.1 Caixa e Equivalentes", "Não"],
              ["4", "Conta analítica", "1.1.1.01 Caixa Geral", "Sim"],
              ["5", "Subconta analítica", "1.1.1.02.01 Banco X", "Sim"],
            ],
          },
          notas: "Mostre que cada ponto do código desce um nível. A conta sintética é a soma das que estão abaixo dela.",
        },
        {
          titulo: "Só o último nível recebe lançamento",
          pontos: [
            "1.1.1.02 Bancos Conta Movimento se desdobra em Banco X e Banco Y",
            "O lançamento vai em 1.1.1.02.01 Banco X — nunca em \"Bancos Conta Movimento\"",
            "A conta sintética só soma os saldos das contas abaixo",
          ],
          destaque: "Lança-se sempre na conta do último nível do ramo.",
          notas: "No CTC, ao escolher uma conta sintética, aparece o aviso \"escolha a conta\". Mostre isso ao vivo.",
        },
        {
          titulo: "Os grupos do plano do CTC",
          tabela: {
            cab: ["Código", "Grupo", "Natureza", "Onde aparece"],
            linhas: [
              ["1", "Ativo", "Devedora", "Balanço"],
              ["2", "Passivo", "Credora", "Balanço"],
              ["3", "Patrimônio Líquido", "Credora", "Balanço"],
              ["4", "Receitas", "Credora", "DRE"],
              ["5", "Despesas", "Devedora", "DRE"],
              ["6", "Custos (CMV, CPV, CSV)", "Devedora", "DRE"],
              ["7", "Resultado (ARE e destinação)", "Variável", "Apuração"],
              ["8", "Compensação", "—", "Controle"],
            ],
          },
          notas: "Reforce: o PL é o grupo 3 (não é parte do Passivo) e os custos ficam no grupo 6 — na venda de mercadorias, a conta é o CMV.",
        },
        {
          titulo: "Subgrupos do Balanço",
          tabela: {
            cab: ["Ativo Não Circulante", "Patrimônio Líquido"],
            linhas: [
              ["Realizável a Longo Prazo", "Capital Social"],
              ["Investimentos", "Reservas de Capital"],
              ["Imobilizado", "Ajustes de Avaliação Patrimonial"],
              ["Intangível", "Reservas de Lucros"],
              ["", "(−) Ações em Tesouraria"],
              ["", "(−) Prejuízos Acumulados"],
            ],
          },
          notas: "É a estrutura do art. 178 da Lei 6.404/1976. Peça exemplos de bens para cada subgrupo do Ativo Não Circulante.",
        },
        {
          titulo: "Patrimoniais × de resultado",
          pontos: [
            "Patrimoniais (grupos 1, 2 e 3): o saldo passa de um exercício para o outro",
            "De resultado (grupos 4, 5 e 6): receitas, despesas e custos",
            "No fim do exercício, as contas de resultado são zeradas na ARE (7.1.01)",
            "O lucro ou o prejuízo apurado vai para o Patrimônio Líquido",
          ],
          notas: "Use a imagem do \"placar do ano\": as contas de resultado zeram a cada exercício, as patrimoniais continuam.",
        },
        {
          titulo: "Natureza do saldo",
          tabela: {
            cab: ["Natureza", "Aumenta com", "Diminui com", "Grupos"],
            linhas: [
              ["Devedora", "Débito", "Crédito", "Ativo, Despesas, Custos"],
              ["Credora", "Crédito", "Débito", "Passivo, PL, Receitas"],
            ],
          },
          notas: "Esta tabela é a base de todo lançamento. Peça que copiem no caderno.",
        },
        {
          titulo: "Circulante × não circulante",
          pontos: [
            "Circulante: realiza ou vence até o fim do exercício social seguinte",
            "Não circulante: prazo maior que esse",
            "Ciclo operacional maior que um ano: vale o ciclo (art. 179)",
            "Ativo em ordem de liquidez; Passivo em ordem de exigibilidade",
          ],
          notas: "Exemplo: empréstimo de 24 parcelas — as 12 primeiras no Passivo Circulante, o restante no Não Circulante.",
        },
        {
          titulo: "Contas redutoras",
          tabela: {
            cab: ["Grupo", "Conta redutora", "Natureza"],
            linhas: [
              ["Ativo", "(−) Depreciação Acumulada", "Credora"],
              ["Ativo", "(−) Provisão p/ Créditos de Liquidação Duvidosa", "Credora"],
              ["PL", "(−) Capital a Integralizar", "Devedora"],
              ["PL", "(−) Prejuízos Acumulados", "Devedora"],
              ["Receitas", "(−) Deduções da Receita (4.2)", "Devedora"],
            ],
          },
          destaque: "A redutora tem natureza oposta à do grupo onde está.",
          notas: "Destaque as Deduções da Receita: estão no grupo das Receitas, mas são devedoras.",
        },
        {
          titulo: "Exemplo: redutora no Balanço",
          tabela: {
            cab: ["Imobilizado", "R$"],
            linhas: [
              ["Veículos", "50.000,00"],
              ["(−) Depreciação Acumulada Veículos", "(10.000,00)"],
              ["Valor contábil líquido", "40.000,00"],
            ],
          },
          notas: "O valor original do bem não muda; a redutora mostra quanto já foi consumido pelo uso.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Plano padrão: 298 contas, 244 aceitam lançamento",
            "Na escrituração, só as contas de último nível podem ser escolhidas",
            "Balancete, Balanço e DRE são montados pelos grupos do plano",
          ],
          notas: "Abra o plano de contas no CTC e localize com a turma: Caixa Geral, Duplicatas a Pagar, CMV e (−) Depreciação Acumulada.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Em qual grupo fica Duplicatas a Pagar? E o CMV?",
            "2. Pode-se lançar em 1.1.1.02 Bancos Conta Movimento? Por quê?",
            "3. Qual é a natureza de (−) Depreciação Acumulada? E de ICMS sobre Vendas?",
          ],
          notas: "Respostas: 1) Passivo Circulante (2.1.1.01); Custos, grupo 6 (6.2.01). 2) Não: é desdobrada em subcontas (Banco X, Banco Y). 3) Credora (redutora do Ativo); devedora (dedução da receita).",
        },
      ],
    },
    {
      id: "cb-debito-credito",
      modulo: "Débito e Crédito: partidas dobradas e razonetes",
      titulo: "Débito e Crédito",
      subtitulo: "Partidas dobradas, razonetes e as regras de lançamento",
      slides: [
        {
          titulo: "Conta e razonete",
          pontos: [
            "Conta: nome técnico de cada elemento do patrimônio e do resultado",
            "Razonete: a conta em forma de \"T\"",
            "Lado esquerdo = DÉBITO · lado direito = CRÉDITO",
          ],
          destaque: "Débito e crédito são apenas os dois lados da conta — não significam dívida nem dinheiro a receber.",
          notas: "Desenhe um T no quadro com o nome Caixa em cima. Pergunte o que a turma entende por \"débito\" e desfaça a ideia de \"débito = dívida\".",
        },
        {
          titulo: "O método das partidas dobradas",
          pontos: [
            "Sistematizado por Luca Pacioli em 1494 (Summa de Arithmetica)",
            "Todo fato é registrado em, no mínimo, duas contas",
            "Para todo débito há um crédito de igual valor",
            "Por isso a equação A = P + PL nunca se desequilibra",
          ],
          notas: "Comente que o método tem mais de 500 anos e é usado no mundo inteiro, inclusive nos sistemas contábeis modernos.",
        },
        {
          titulo: "Por que é importante",
          pontos: [
            "Garante a exatidão dos registros",
            "Permite localizar erros: débitos ≠ créditos indica erro",
            "É a base das demonstrações contábeis",
            "Fortalece o controle patrimonial e financeiro",
          ],
          notas: "Ligue com o balancete: se a soma não fecha, há erro em algum lançamento.",
        },
        {
          titulo: "As regras de débito e crédito",
          tabela: {
            cab: ["Grupo", "Natureza", "Aumenta com", "Diminui com"],
            linhas: [
              ["Ativo", "Devedora", "Débito", "Crédito"],
              ["Despesas e Custos", "Devedora", "Débito", "Crédito"],
              ["Passivo", "Credora", "Crédito", "Débito"],
              ["Patrimônio Líquido", "Credora", "Crédito", "Débito"],
              ["Receitas", "Credora", "Crédito", "Débito"],
            ],
          },
          notas: "Esta é a tabela mais importante da disciplina. Peça que copiem e deixem à vista durante os exercícios.",
        },
        {
          titulo: "Aplicação × origem",
          pontos: [
            "Débito: onde o recurso foi aplicado (entrou no caixa, virou mercadoria, virou despesa)",
            "Crédito: de onde o recurso veio (saiu do caixa, veio do fornecedor, dos sócios, de uma receita)",
          ],
          destaque: "Toda aplicação tem uma origem de mesmo valor.",
          notas: "Use o exemplo da compra de mercadorias à vista: o recurso foi aplicado em Mercadorias (débito) e veio do Caixa (crédito).",
        },
        {
          titulo: "As fórmulas de lançamento",
          tabela: {
            cab: ["Fórmula", "Contas", "Exemplo"],
            linhas: [
              ["1ª", "1 D e 1 C", "Compra de móveis à vista"],
              ["2ª", "1 D e vários C", "Veículo com entrada e financiamento"],
              ["3ª", "Vários D e 1 C", "Duplicata paga com juros"],
              ["4ª", "Vários D e vários C", "Venda com baixa do CMV"],
            ],
          },
          notas: "Mostre que no CTC o lançamento aceita várias linhas de débito e de crédito, mas só grava quando os totais são iguais.",
        },
        {
          titulo: "Como lançar: quatro perguntas",
          pontos: [
            "1. Quais contas o fato movimenta?",
            "2. A que grupo cada conta pertence?",
            "3. Cada conta aumentou ou diminuiu?",
            "4. Pela tabela: débito ou crédito?",
          ],
          notas: "Resolva com a turma: pagamento de aluguel de R$ 1.000,00 em dinheiro → D Aluguéis / C Caixa Geral.",
        },
        {
          titulo: "Saldo do razonete",
          tabela: {
            cab: ["Caixa Geral — Débito", "Crédito"],
            linhas: [
              ["10.000,00 (saldo inicial)", "1.000,00 (aluguel)"],
              ["8.000,00 (serviço recebido)", "3.500,00 (mercadorias)"],
              ["18.000,00", "4.500,00"],
            ],
          },
          destaque: "Saldo devedor de R$ 13.500,00 (débitos > créditos).",
          notas: "Saldo devedor: D > C. Saldo credor: C > D. Saldo nulo: D = C. A soma dos saldos devedores de todas as contas é igual à dos credores — é o balancete.",
        },
        {
          titulo: "Exemplos resolvidos",
          tabela: {
            cab: ["Fato", "Débito", "Crédito"],
            linhas: [
              ["Serviço recebido em dinheiro", "Caixa Geral", "Receita de Prestação de Serviços"],
              ["Mercadorias compradas à vista", "Mercadorias para Revenda", "Caixa Geral"],
              ["Energia paga pelo banco", "Energia Elétrica", "Banco X"],
              ["Duplicata recebida em dinheiro", "Caixa Geral", "Duplicatas a Receber"],
              ["Computador comprado a prazo", "Equipamentos de Informática", "Duplicatas a Pagar"],
            ],
          },
          notas: "Para cada linha, faça as quatro perguntas em voz alta com a turma antes de mostrar a resposta.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Exercício de razonetes no Módulo 03: 9 fatos e a apuração dos saldos",
            "Na Escrituração, o lançamento só grava com débitos = créditos",
            "Os razonetes da empresa do aluno ficam no Razão por conta",
          ],
          notas: "Faça o primeiro fato do exercício de razonetes ao vivo, projetando a tela.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Pagamento de energia elétrica pelo banco: qual conta é debitada e qual é creditada?",
            "2. Empréstimo bancário creditado na conta: débito e crédito?",
            "3. Uma conta com débitos de 5.000 e créditos de 7.000 tem saldo de quanto e de que natureza?",
          ],
          notas: "Respostas: 1) D Energia Elétrica (despesa aumenta) / C Banco X (ativo diminui). 2) D Banco X / C Empréstimos Bancários. 3) Saldo credor de R$ 2.000,00.",
        },
      ],
    },
    {
      id: "cb-saldos-iniciais",
      modulo: "Saldos Iniciais (abertura da empresa)",
      titulo: "Saldos Iniciais",
      subtitulo: "A abertura da empresa: capital, integralização e balanço de abertura",
      slides: [
        {
          titulo: "Como nasce uma empresa",
          pontos: [
            "Contrato social (Ltda.) ou estatuto (S.A.)",
            "Registro na Junta Comercial e obtenção do CNPJ",
            "O contrato define o capital social",
          ],
          notas: "Pergunte quem já viu um contrato social. Comente que o capital social é o \"investimento inicial\" dos sócios.",
        },
        {
          titulo: "Subscrito × integralizado",
          tabela: {
            cab: ["Termo", "Significado"],
            linhas: [
              ["Capital subscrito", "O que os sócios se comprometeram a entregar"],
              ["Capital integralizado", "O que já foi efetivamente entregue"],
              ["Capital a integralizar", "O que falta entregar (redutora do PL, devedora)"],
            ],
          },
          notas: "Analogia: a promessa (subscrição) e o pagamento da promessa (integralização).",
        },
        {
          titulo: "Os lançamentos",
          pontos: [
            "Subscrição: D (−) Capital a Integralizar / C Capital Subscrito",
            "Integralização: D Caixa, Banco ou bem / C (−) Capital a Integralizar",
            "Tudo no mesmo ato: D Ativo / C Capital Subscrito",
          ],
          notas: "Reforce a natureza: Capital Subscrito é credora (PL); Capital a Integralizar é devedora (redutora do PL).",
        },
        {
          titulo: "Exemplo: integralização parcial",
          tabela: {
            cab: ["Ativo", "R$", "Patrimônio Líquido", "R$"],
            linhas: [
              ["Caixa Geral", "60.000,00", "Capital Subscrito", "100.000,00"],
              ["", "", "(−) Capital a Integralizar", "(40.000,00)"],
              ["Total", "60.000,00", "Total", "60.000,00"],
            ],
          },
          destaque: "O PL mostra só o que os sócios já entregaram.",
          notas: "É o fato 01 do exercício da Comercial Gama, no Módulo 04 do CTC.",
        },
        {
          titulo: "Dinheiro ou bens",
          pontos: [
            "Dinheiro ou bens avaliáveis em dinheiro (Lei 6.404/1976, art. 7º)",
            "Imóveis, veículos, móveis, máquinas",
            "Na Ltda., não vale integralizar com prestação de serviços (Código Civil, art. 1.055, § 2º)",
          ],
          notas: "Pergunte: um sócio pode entrar com o próprio trabalho como capital? Na Ltda., não.",
        },
        {
          titulo: "Exemplo: Cia. Vamos (fato 01)",
          tabela: {
            cab: ["", "Conta", "R$"],
            linhas: [
              ["D", "Edificações", "70.000,00"],
              ["D", "Veículos", "25.000,00"],
              ["D", "Caixa Geral", "205.000,00"],
              ["C", "Capital Subscrito", "300.000,00"],
            ],
          },
          notas: "Lançamento de 3ª fórmula: vários débitos e um crédito. Ligue com o Módulo 03.",
        },
        {
          titulo: "Saldos iniciais",
          pontos: [
            "Empresa nova: vêm da integralização do capital",
            "Empresa que já existia: são os saldos finais do exercício anterior",
            "Só contas patrimoniais têm saldo inicial",
            "Contas de resultado começam zeradas (foram encerradas na ARE)",
          ],
          destaque: "Saldos devedores = saldos credores.",
          notas: "Antecipe o Módulo 10: o encerramento é que zera as contas de resultado.",
        },
        {
          titulo: "Balanço de abertura (empresa que já existia)",
          tabela: {
            cab: ["Conta", "Devedor", "Credor"],
            linhas: [
              ["Caixa Geral", "8.000,00", ""],
              ["Banco X", "22.000,00", ""],
              ["Mercadorias para Revenda", "15.000,00", ""],
              ["Móveis e Utensílios", "10.000,00", ""],
              ["Duplicatas a Pagar", "", "12.000,00"],
              ["Capital Subscrito", "", "40.000,00"],
              ["Reserva Legal", "", "3.000,00"],
              ["Totais", "55.000,00", "55.000,00"],
            ],
          },
          notas: "Peça que a turma confira a soma das duas colunas.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Minha empresa: informe o capital social",
            "Escrituração → Saldos iniciais: Capital Subscrito já vem a crédito",
            "Distribua o mesmo valor a débito nas contas do Ativo",
            "O CTC só grava com total devedor = total credor",
          ],
          notas: "Faça ao vivo os saldos iniciais de uma empresa de teste e mostre o resultado no Balanço Patrimonial.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Capital subscrito de 50.000, integralizados 30.000. Quanto é o PL?",
            "2. Qual a natureza da conta Capital a Integralizar?",
            "3. As receitas de um ano entram nos saldos iniciais do ano seguinte?",
          ],
          notas: "Respostas: 1) R$ 30.000,00 (50.000 − 20.000 a integralizar). 2) Devedora — redutora do PL. 3) Não: foram encerradas na ARE; só as contas patrimoniais têm saldo inicial.",
        },
      ],
    },
    {
      id: "cb-diario-razao",
      modulo: "Livros Diário e Razão",
      titulo: "Livros Diário e Razão",
      subtitulo: "Escrituração em ordem cronológica e por conta",
      slides: [
        {
          titulo: "O Livro Diário",
          pontos: [
            "Registra todos os fatos contábeis em ordem cronológica",
            "Previsto no Código Civil e na Lei das S.A.",
            "Segue o método das partidas dobradas",
            "Exigência legal e fiscal; responsabilidade do contador",
          ],
          notas: "Compare com um diário pessoal: tudo o que acontece, dia após dia, na ordem em que aconteceu.",
        },
        {
          titulo: "Elementos do lançamento",
          pontos: ["Data do fato", "Conta debitada", "Conta creditada", "Histórico (descrição + documento)", "Valor"],
          destaque: "O histórico deve explicar o fato sem precisar de outro documento.",
          notas: "Mostre um histórico ruim (\"pagamento\") e um bom (\"Pagamento da conta de luz, fatura nº 456789\").",
        },
        {
          titulo: "Página do Livro Diário",
          tabela: {
            cab: ["Data", "Histórico", "Débito", "Crédito"],
            linhas: [
              ["01/03", "D – Caixa Geral", "10.000,00", ""],
              ["", "C – Capital Subscrito", "", "10.000,00"],
              ["", "Integralização de capital pelo sócio Marcos Almeida", "", ""],
              ["05/03", "D – Mercadorias para Revenda", "3.000,00", ""],
              ["", "C – Caixa Geral", "", "3.000,00"],
              ["", "Compra à vista, NF nº 000123", "", ""],
            ],
          },
          notas: "Destaque a ordem: data, conta debitada, conta creditada (recuada) e histórico.",
        },
        {
          titulo: "Formalidades da escrituração",
          pontos: [
            "Idioma e moeda nacional",
            "Forma contábil e ordem cronológica",
            "Sem espaços em branco, entrelinhas, borrões, rasuras ou emendas",
            "Base: Código Civil, art. 1.183, e ITG 2000",
          ],
          notas: "Pergunte: e se o contador errar? Ele não pode apagar — veja o próximo slide.",
        },
        {
          titulo: "Como corrigir um erro",
          tabela: {
            cab: ["Forma", "Quando usar"],
            linhas: [
              ["Estorno", "Anular o lançamento errado com o lançamento inverso"],
              ["Transferência", "Levar o valor para a conta certa"],
              ["Complementar", "Acertar o valor para mais ou para menos"],
            ],
          },
          notas: "Exemplo de estorno: lançou D Caixa / C Receita em duplicidade → D Receita / C Caixa.",
        },
        {
          titulo: "Diário eletrônico: ECD / SPED",
          pontos: [
            "ECD — Escrituração Contábil Digital, parte do SPED",
            "Substitui o livro em papel",
            "A transmissão ao SPED vale como autenticação (Decreto nº 8.683/2016)",
          ],
          notas: "Comente que o técnico em contabilidade vai trabalhar com sistemas que geram a ECD.",
        },
        {
          titulo: "O Livro Razão",
          tabela: {
            cab: ["Data", "Histórico", "Débito", "Crédito", "Saldo"],
            linhas: [
              ["01/03", "Integralização de capital", "10.000,00", "", "10.000,00 D"],
              ["05/03", "Compra de mercadorias", "", "3.000,00", "7.000,00 D"],
            ],
          },
          destaque: "O Razão mostra cada conta com o saldo depois de cada movimento.",
          notas: "Ligue com o razonete do Módulo 03: o Razão é o razonete \"em colunas\", com saldo.",
        },
        {
          titulo: "Diário × Razão",
          tabela: {
            cab: ["", "Diário", "Razão"],
            linhas: [
              ["Organização", "Cronológica", "Por conta"],
              ["Obrigatoriedade", "Obrigatório por lei", "Obrigatório no Lucro Real; registro permanente (ITG 2000)"],
              ["Uso", "O que aconteceu numa data", "Saldo e movimento de uma conta"],
            ],
          },
          notas: "Os dois saem da mesma escrituração: o Razão é o Diário reorganizado por conta.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Escrituração → Lançamentos = Livro Diário",
            "Razão por conta = Livro Razão",
            "Exercício \"Do Diário ao Razão\" no Módulo 05",
          ],
          notas: "Abra os lançamentos de uma empresa de teste e depois o Razão do Caixa Geral.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Cite os cinco elementos do lançamento.",
            "2. Lançou-se uma receita em duplicidade. Como corrigir?",
            "3. Caixa: saldo 7.000 D; entra 5.000 de venda à vista. Novo saldo?",
          ],
          notas: "Respostas: 1) Data, conta debitada, conta creditada, histórico e valor. 2) Por estorno: lançamento inverso. 3) R$ 12.000,00 D.",
        },
      ],
    },
    {
      id: "cb-mercadorias-estoque",
      modulo: "Operações com Mercadorias e Controle de Estoque (PEPS e Média; UEPS só no comparativo)",
      titulo: "Mercadorias e Controle de Estoque",
      subtitulo: "Compra, venda, CMV, ficha de estoque e métodos de avaliação",
      slides: [
        {
          titulo: "Compra e venda de mercadorias",
          tabela: {
            cab: ["Operação", "Débito", "Crédito"],
            linhas: [
              ["Compra à vista", "Mercadorias para Revenda", "Caixa/Banco"],
              ["Compra a prazo", "Mercadorias para Revenda", "Duplicatas a Pagar"],
              ["Venda (receita)", "Caixa/Banco ou Dup. a Receber", "Receita de Vendas"],
              ["Baixa do custo", "CMV", "Mercadorias para Revenda"],
            ],
          },
          destaque: "Toda venda tem dois lados: a receita e o custo (CMV).",
          notas: "Pergunte: quando vendo uma mercadoria, o que entra e o que sai? Entra o preço de venda e sai a mercadoria pelo custo.",
        },
        {
          titulo: "Custo de aquisição (CPC 16)",
          pontos: [
            "Preço de compra",
            "+ fretes, seguros e gastos até a mercadoria chegar",
            "− descontos incondicionais",
            "− tributos recuperáveis (na CI e na CT)",
          ],
          notas: "Exemplo: mercadoria de 1.000 com frete de 50: o estoque entra por 1.050.",
        },
        {
          titulo: "Inventário permanente × periódico",
          tabela: {
            cab: ["", "Permanente", "Periódico"],
            linhas: [
              ["Controle", "A cada movimento", "Contagem no fim do período"],
              ["CMV", "A cada venda", "EI + Compras − EF"],
            ],
          },
          notas: "No CTC, o aluno escolhe o inventário na Parametrização.",
        },
        {
          titulo: "A ficha de controle de estoque",
          pontos: [
            "Entradas: quantidade, custo unitário, total",
            "Saídas: quantidade, custo unitário, total",
            "Saldo: quantidade, custo unitário, total",
          ],
          destaque: "O custo da saída depende do método de avaliação.",
          notas: "Desenhe a ficha no quadro com as três colunas e preencha com a turma.",
        },
        {
          titulo: "Os movimentos do exemplo",
          pontos: [
            "1. Compra de 100 un a R$ 20,00",
            "2. Compra de 50 un a R$ 25,00",
            "3. Venda de 40 un por R$ 3.000,00",
            "4. Venda de 30 un por R$ 2.400,00",
          ],
          notas: "São os fatos orientados 1 a 4 que o aluno lança na própria empresa no CTC.",
        },
        {
          titulo: "PEPS — Primeiro que Entra, Primeiro que Sai",
          tabela: {
            cab: ["Movimento", "Custo da saída", "Saldo"],
            linhas: [
              ["Compra 100 × 20", "—", "100 un · 2.000,00"],
              ["Compra 50 × 25", "—", "150 un · 3.250,00"],
              ["Venda 40", "800,00", "110 un · 2.450,00"],
              ["Venda 30", "600,00", "80 un · 1.850,00"],
            ],
          },
          destaque: "CMV = R$ 1.400,00",
          notas: "As duas vendas saem do primeiro lote (a R$ 20,00), que ainda tem unidades.",
        },
        {
          titulo: "Média Ponderada Móvel",
          tabela: {
            cab: ["Movimento", "Custo da saída", "Saldo"],
            linhas: [
              ["Compra 100 × 20", "—", "100 un · 2.000,00"],
              ["Compra 50 × 25", "—", "150 un · 3.250,00 (média 21,67)"],
              ["Venda 40", "866,67", "110 un · 2.383,33"],
              ["Venda 30", "650,00", "80 un · 1.733,33"],
            ],
          },
          destaque: "CMV = R$ 1.516,67",
          notas: "Custo médio = saldo em reais ÷ saldo em unidades. Ele só muda quando entra mercadoria.",
        },
        {
          titulo: "UEPS: só para comparação",
          pontos: [
            "A saída usa o custo dos lotes mais recentes",
            "Não é permitido pelo CPC 16 nem pelo Imposto de Renda",
            "Com preços em alta, aumenta o CMV e reduz o lucro",
          ],
          notas: "No exemplo, o UEPS daria CMV de 1.650,00. No CTC ele aparece só no comparativo.",
        },
        {
          titulo: "Comparativo (receita R$ 5.400,00)",
          tabela: {
            cab: ["Método", "CMV", "Lucro bruto", "Estoque final"],
            linhas: [
              ["PEPS", "1.400,00", "4.000,00", "1.850,00"],
              ["Média", "1.516,67", "3.883,33", "1.733,33"],
              ["UEPS (não permitido)", "1.650,00", "3.750,00", "1.600,00"],
            ],
          },
          notas: "Com preços subindo: PEPS dá o maior lucro e o maior estoque final; UEPS, o menor.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Parametrização: inventário e método de estoque",
            "Venda: receita e CMV no mesmo lançamento",
            "Controle de estoque: ficha e comparativo dos métodos",
            "Exercício \"Ficha de controle de estoque\" no Módulo 06",
          ],
          notas: "Mostre a ajuda do CMV ao lançar uma venda numa empresa de teste.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. EI 2.000 + Compras 5.000 − EF 1.500. Qual o CMV?",
            "2. Pelo PEPS, qual lote sai primeiro?",
            "3. Receita 10.000 e CMV 6.500. Qual o lucro bruto?",
          ],
          notas: "Respostas: 1) R$ 5.500,00. 2) O mais antigo. 3) R$ 3.500,00.",
        },
      ],
    },
    {
      id: "cb-lancamentos-competencia",
      modulo: "Lançamentos: 8 fatos orientados e regime de competência",
      titulo: "Lançamentos e Competência",
      subtitulo: "Os 8 fatos orientados e a folha de pagamento no regime de competência",
      slides: [
        {
          titulo: "Os 8 fatos orientados",
          tabela: {
            cab: ["Fatos", "Operação"],
            linhas: [
              ["1 e 2", "Compra de mercadorias (à vista e a prazo)"],
              ["3 e 4", "Venda de mercadorias (à vista e a prazo) + CMV"],
              ["5", "Pagamento a fornecedor"],
              ["6", "Recebimento de cliente"],
              ["7 e 8", "Aluguel e salários"],
            ],
          },
          destaque: "Para cada fato: quais contas, que grupo, aumentou ou diminuiu, D ou C.",
          notas: "Faça o fato 1 ao vivo numa empresa de teste e deixe os demais para a turma.",
        },
        {
          titulo: "Competência na escrituração",
          tabela: {
            cab: ["Situação", "No mês do fato", "No mês do dinheiro"],
            linhas: [
              ["Despesa a pagar", "D Despesa / C ... a Pagar", "D ... a Pagar / C Banco"],
              ["Receita a receber", "D ... a Receber / C Receita", "D Banco / C ... a Receber"],
              ["Despesa antecipada", "D Seguros a Apropriar / C Banco", "D Seguros / C Seguros a Apropriar"],
            ],
          },
          notas: "Retome o Módulo 01: a receita e a despesa pertencem ao mês em que acontecem.",
        },
        {
          titulo: "Exemplo: seguro anual antecipado",
          pontos: [
            "01/12: paga R$ 2.400,00 → D Seguros a Apropriar / C Banco X",
            "Fim de cada mês: R$ 200,00 → D Seguros (despesa) / C Seguros a Apropriar",
            "O seguro vira despesa aos poucos, mês a mês",
          ],
          notas: "Pergunte: se o seguro cobre 12 meses, é justo lançar tudo como despesa de dezembro?",
        },
        {
          titulo: "A folha de outubro",
          tabela: {
            cab: ["Descrição", "R$"],
            linhas: [
              ["Salários brutos", "36.000,00"],
              ["(−) INSS empregado 9%", "3.240,00"],
              ["(−) IRRF 2,5%", "900,00"],
              ["= Salário líquido", "31.860,00"],
              ["INSS patronal 20% + FGTS 8%", "10.080,00"],
              ["Custo total", "46.080,00"],
            ],
          },
          notas: "Alíquotas fixas para simplificar; as tabelas reais (progressivas) ficam para RH.",
        },
        {
          titulo: "Outubro: competência",
          tabela: {
            cab: ["", "Débito", "Crédito"],
            linhas: [
              ["a) Salários", "Salários Administrativos 36.000", "Salários a Pagar 36.000"],
              ["b) Encargos", "Encargos Sociais 10.080", "INSS Folha 7.200 · FGTS 2.880"],
              ["c) Descontos", "Salários a Pagar 4.140", "INSS Retido 3.240 · IRRF 900"],
            ],
          },
          notas: "Os descontos não são despesa nova: só mudam a quem a empresa deve (do empregado para o governo).",
        },
        {
          titulo: "Novembro: pagamento",
          tabela: {
            cab: ["", "Débito", "Crédito"],
            linhas: [
              ["d) Líquido", "Salários a Pagar 31.860", "Banco X 31.860"],
              ["e) Recolhimentos", "INSS Folha 7.200 · INSS Retido 3.240 · FGTS 2.880 · IRRF 900", "Banco X 14.220"],
            ],
          },
          destaque: "Despesa em outubro: 46.080. Desembolso em novembro: 46.080.",
          notas: "Lembre: o IRRF retido também é recolhido no mês seguinte.",
        },
        {
          titulo: "Caixa × competência",
          tabela: {
            cab: ["Mês", "Competência", "Caixa"],
            linhas: [
              ["Outubro", "Despesa de 46.080,00", "—"],
              ["Novembro", "—", "Despesa de 46.080,00"],
            ],
          },
          notas: "Qual mostra o lucro correto de outubro? A competência.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Escrituração → Lançamentos: os 8 fatos orientados",
            "Exercício da folha de pagamento no Módulo 07",
            "Lista-modelo \"Regime de competência\" enviada pelo professor",
          ],
          notas: "Para enviar a lista-modelo: Turmas e alunos → turma → Exercícios da turma → Lista-modelo: regime de competência.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Aluguel de março pago em 10/04: em que mês é a despesa?",
            "2. Salários brutos 10.000; INSS 9% e IRRF 2,5%. Qual o líquido?",
            "3. Seguro anual de 6.000 pago em janeiro: qual a despesa de cada mês?",
          ],
          notas: "Respostas: 1) Março (D Aluguéis / C Aluguéis a Pagar). 2) 10.000 − 900 − 250 = R$ 8.850,00. 3) R$ 500,00.",
        },
      ],
    },
    {
      id: "cb-balancete",
      modulo: "Balancete de Verificação",
      titulo: "Balancete de Verificação",
      subtitulo: "A conferência das partidas dobradas",
      slides: [
        {
          titulo: "O que é o balancete",
          pontos: [
            "Relação de todas as contas com movimento ou saldo numa data",
            "Débitos, créditos e saldos tirados do Razão",
            "Confere se débitos = créditos e saldos devedores = credores",
            "Base para a DRE e o Balanço Patrimonial",
          ],
          notas: "Comente que as empresas fazem o balancete todo mês, antes de qualquer relatório.",
        },
        {
          titulo: "Modelos",
          tabela: {
            cab: ["Modelo", "Colunas"],
            linhas: [
              ["2 colunas", "Saldo devedor · Saldo credor"],
              ["4 colunas", "Débito · Crédito · Saldo Débito · Saldo Crédito"],
              ["6 colunas", "Saldo anterior · Movimento D e C · Saldo atual"],
            ],
          },
          notas: "No CTC e nos exercícios usamos o de 4 colunas.",
        },
        {
          titulo: "Como montar",
          pontos: [
            "1. Contas na ordem do plano",
            "2. Some os débitos e os créditos de cada conta no Razão",
            "3. Saldo: lado maior menos lado menor",
            "4. Some as colunas e confira as igualdades",
          ],
          notas: "Lembre: conta com débitos e créditos iguais tem saldo zero, mas aparece nas colunas de movimento.",
        },
        {
          titulo: "Exemplo: março (Módulo 05)",
          tabela: {
            cab: ["Conta", "Débito", "Crédito", "Saldo D", "Saldo C"],
            linhas: [
              ["Caixa Geral", "15.000", "9.000", "6.000", ""],
              ["Banco X", "6.000", "2.250", "3.750", ""],
              ["Mercadorias", "3.000", "2.500", "500", ""],
              ["Capital Subscrito", "", "10.000", "", "10.000"],
              ["Receita de Vendas", "", "5.000", "", "5.000"],
              ["Salários", "1.800", "", "1.800", ""],
              ["Energia", "450", "", "450", ""],
              ["CMV", "2.500", "", "2.500", ""],
              ["Totais", "28.750", "28.750", "15.000", "15.000"],
            ],
          },
          notas: "Peça que a turma confira as somas de cada coluna.",
        },
        {
          titulo: "O que o balancete NÃO detecta",
          pontos: [
            "Omissão de um lançamento inteiro",
            "Lançamento em duplicidade",
            "Conta errada (ex.: Aluguéis no lugar de Energia)",
            "Inversão de débito e crédito",
            "Valor errado igual nos dois lados",
          ],
          destaque: "Balancete fechado não garante escrituração certa.",
          notas: "Dê um exemplo de inversão: o pagamento de energia lançado D Banco / C Energia. O balancete fecha, mas está errado.",
        },
        {
          titulo: "O que o balancete detecta",
          pontos: [
            "Lançamento com débito diferente do crédito",
            "Erro de soma ou de transcrição de saldo",
            "Saldo na coluna errada",
          ],
          notas: "No CTC, o lançamento só grava com D = C, então o primeiro tipo de erro não acontece no sistema.",
        },
        {
          titulo: "Saldo estranho = alerta",
          pontos: [
            "Caixa com saldo credor: saiu mais do que entrou?",
            "Fornecedores com saldo devedor: pagou a mais?",
            "Receita com saldo devedor: lançamento invertido?",
          ],
          notas: "Ensine a \"ler\" o balancete: cada conta deve ter saldo da sua natureza.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Aba Balancete da Escrituração",
            "Selo \"Fechado\" ou \"Não fecha\"",
            "Exercício \"Monte o balancete\" no Módulo 08",
          ],
          notas: "Mostre o Acompanhamento da turma: a coluna Balancete indica quem fecha.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Uma conta tem débitos de 7.000 e créditos de 9.500. Saldo?",
            "2. O pagamento de energia foi esquecido. O balancete fecha?",
            "3. Por que o balancete tem receitas e despesas e o Balanço não?",
          ],
          notas: "Respostas: 1) Credor de 2.500. 2) Sim — omissão não é detectada. 3) As contas de resultado são encerradas na ARE antes do Balanço.",
        },
      ],
    },
    {
      id: "cb-dre",
      modulo: "DRE — Demonstração do Resultado do Exercício",
      titulo: "DRE",
      subtitulo: "Demonstração do Resultado do Exercício",
      slides: [
        {
          titulo: "O que é a DRE",
          pontos: [
            "Mostra como a empresa chegou ao lucro ou ao prejuízo do período",
            "Confronta receitas com custos e despesas (competência)",
            "Obrigatória: Lei 6.404/1976, art. 187, e NBC TG 26",
          ],
          destaque: "Balanço = foto (posição). DRE = filme (desempenho).",
          notas: "Pergunte: a empresa tem muito dinheiro no banco — isso quer dizer que teve lucro? Não necessariamente.",
        },
        {
          titulo: "De onde vêm os valores",
          pontos: [
            "Das contas de resultado do balancete, antes do encerramento",
            "Grupo 4 – Receitas (e as deduções 4.2)",
            "Grupo 5 – Despesas",
            "Grupo 6 – Custos",
          ],
          notas: "Ligue com o Módulo 08: as contas de resultado do balancete viram as linhas da DRE.",
        },
        {
          titulo: "A estrutura (parte 1)",
          tabela: {
            cab: ["Linha", "Contas"],
            linhas: [
              ["Receita Bruta", "4.1"],
              ["(−) Deduções da Receita", "4.2"],
              ["(=) Receita Líquida", ""],
              ["(−) Custo das vendas (CMV, CPV, CSV)", "6"],
              ["(=) Resultado Bruto", ""],
            ],
          },
          notas: "Deduções: devoluções, abatimentos e tributos sobre vendas (na CI).",
        },
        {
          titulo: "A estrutura (parte 2)",
          tabela: {
            cab: ["Linha", "Contas"],
            linhas: [
              ["(−) Despesas Administrativas", "5.1"],
              ["(−) Despesas Comerciais", "5.2"],
              ["(+) Outras Receitas Operacionais", "4.4"],
              ["(+) Receitas Financeiras / (−) Despesas Financeiras", "4.3 / 5.3"],
              ["(=) Resultado Operacional", ""],
              ["(+) Ganhos de Capital · (−) Outras Despesas", "4.5, 4.6 / 5.4"],
              ["(=) Resultado antes do IRPJ e da CSLL", ""],
              ["(−) Provisão para IRPJ e CSLL", "7.2 (na CA)"],
              ["(=) Resultado Líquido", ""],
            ],
          },
          notas: "Na CB, a provisão de IRPJ e CSLL fica em zero.",
        },
        {
          titulo: "Exemplo: Comercial Delta",
          tabela: {
            cab: ["", "R$"],
            linhas: [
              ["Receita Bruta", "120.000,00"],
              ["(−) Deduções", "(2.000,00)"],
              ["(=) Receita Líquida", "118.000,00"],
              ["(−) CMV", "(60.000,00)"],
              ["(=) Resultado Bruto", "58.000,00"],
              ["(−) Desp. Administrativas e Comerciais", "(28.000,00)"],
              ["(+) Outras Receitas Operacionais", "1.200,00"],
              ["(+/−) Resultado Financeiro", "(200,00)"],
              ["(−) Outras Despesas", "(500,00)"],
              ["(=) Resultado Líquido", "30.500,00"],
            ],
          },
          notas: "Mostre a DRE completa da teoria; aqui as linhas estão agrupadas para caber no slide.",
        },
        {
          titulo: "Leitura: as margens",
          pontos: [
            "Margem bruta = Resultado Bruto ÷ Receita Líquida ≈ 49,2%",
            "Margem líquida = Resultado Líquido ÷ Receita Líquida ≈ 25,8%",
            "Resultado positivo = lucro; negativo = prejuízo",
          ],
          notas: "As margens comparam empresas de tamanhos diferentes. O tema volta na AGB.",
        },
        {
          titulo: "Depois da DRE",
          pontos: [
            "Módulo 10: o encerramento (ARE) zera as contas de resultado",
            "O resultado vai para o Patrimônio Líquido",
            "Módulo 11: a DLPA mostra o destino do lucro",
          ],
          notas: "A DRE é feita antes do encerramento, com os saldos das contas de resultado.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Exercício \"Monte a DRE\" no Módulo 09",
            "Aba DRE da Escrituração: o aluno monta a DRE da própria empresa",
            "O CTC confere e só depois mostra a DRE pronta",
          ],
          notas: "Se o aluno lançar algo novo, a montagem recomeça: a DRE mudou.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. RB 80.000; deduções 1.000; CMV 40.000. Resultado bruto?",
            "2. Juros pagos sobre empréstimo entram em qual linha?",
            "3. Receita de aluguel de uma sala sublocada entra em qual linha?",
          ],
          notas: "Respostas: 1) 80.000 − 1.000 − 40.000 = R$ 39.000,00. 2) Despesas Financeiras (5.3). 3) Outras Receitas Operacionais (4.4).",
        },
      ],
    },
    {
      id: "cb-encerramento",
      modulo: "Encerramento do Exercício (ARE)",
      titulo: "Encerramento do Exercício",
      subtitulo: "A Apuração do Resultado do Exercício (ARE)",
      slides: [
        {
          titulo: "Por que encerrar",
          pontos: [
            "Contas de resultado são temporárias: medem um período",
            "No fim do período, são zeradas",
            "O lucro ou o prejuízo vai para o Patrimônio Líquido",
            "Contas patrimoniais não são encerradas",
          ],
          notas: "Compare com um placar de campeonato: a cada temporada, o placar zera; o saldo de títulos (PL) continua.",
        },
        {
          titulo: "A conta ARE (7.1.01)",
          pontos: [
            "Conta transitória",
            "Recebe os saldos das contas de resultado",
            "Mostra o lucro (saldo credor) ou o prejuízo (saldo devedor)",
            "Fica zerada no fim do encerramento",
          ],
          notas: "A ARE \"existe\" só durante o encerramento.",
        },
        {
          titulo: "Os passos",
          tabela: {
            cab: ["Passo", "Lançamento"],
            linhas: [
              ["Encerrar receitas", "D Receita / C ARE"],
              ["Encerrar despesas e custos", "D ARE / C Despesa ou Custo"],
              ["Lucro", "D ARE / C 3.9 Resultado do Exercício"],
              ["Prejuízo", "D 3.6 (−) Prejuízos Acumulados / C ARE"],
            ],
          },
          destaque: "Zera-se a conta lançando o saldo no lado contrário.",
          notas: "Deduções da receita (4.2) são devedoras: encerram-se como as despesas.",
        },
        {
          titulo: "Exemplo: Prestadora de Serviços",
          tabela: {
            cab: ["", "Débito", "Crédito", "R$"],
            linhas: [
              ["Receita", "Receita de Serviços", "ARE", "8.000,00"],
              ["Despesas", "ARE", "Energia · Aluguéis · Juros", "2.280,00"],
              ["Lucro", "ARE", "Resultado do Exercício", "5.720,00"],
            ],
          },
          notas: "Desenhe o razonete da ARE: C 8.000; D 2.280 e D 5.720 → saldo zero.",
        },
        {
          titulo: "Exemplo com prejuízo",
          pontos: [
            "Receitas 3.000; despesas 4.200",
            "ARE com saldo devedor de 1.200 = prejuízo",
            "D (−) Prejuízos Acumulados / C ARE: 1.200",
            "O prejuízo reduz o PL",
          ],
          notas: "Pergunte: o que acontece com o PL quando há prejuízo?",
        },
        {
          titulo: "Quando encerrar",
          pontos: [
            "Fim do exercício social (em geral, 31/12)",
            "Ou no fim de cada mês ou trimestre, conforme a apuração",
            "Inventário periódico: apurar o CMV antes",
          ],
          notas: "No CTC, a apuração (anual, trimestral, mensal) é escolhida na Parametrização.",
        },
        {
          titulo: "Depois do encerramento",
          pontos: [
            "Contas de resultado zeradas",
            "Balanço Patrimonial só com contas patrimoniais (Módulo 12)",
            "Destinação do lucro: DLPA (Módulo 11)",
            "A DRE usa os saldos antes do encerramento",
          ],
          notas: "Mostre o Balancete de uma empresa encerrada: só sobram contas patrimoniais.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Exercício de encerramento no Módulo 10",
            "Aba Encerramento (ARE): o aluno faz os lançamentos",
            "O CTC confere antes de gravar; dá para desfazer",
          ],
          notas: "Lembre a turma: se lançar algo depois do encerramento, é preciso desfazer e encerrar de novo.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Receita de vendas com saldo credor de 10.000: como encerrar?",
            "2. Receitas 9.000 e despesas 6.500: lucro ou prejuízo? Lançamento?",
            "3. Caixa é encerrado na ARE?",
          ],
          notas: "Respostas: 1) D Receita / C ARE 10.000. 2) Lucro de 2.500: D ARE / C Resultado do Exercício. 3) Não: é conta patrimonial.",
        },
      ],
    },
    {
      id: "cb-dlpa",
      modulo: "DLPA — Demonstração de Lucros ou Prejuízos Acumulados",
      titulo: "DLPA",
      subtitulo: "Demonstração de Lucros ou Prejuízos Acumulados",
      slides: [
        {
          titulo: "O que é a DLPA",
          pontos: [
            "Mostra de onde veio e para onde foi o resultado",
            "Saldo anterior + lucro do exercício − destinações",
            "Lei 6.404/1976, arts. 176 e 186",
            "Fica dentro da DMPL quando a empresa apresenta a DMPL",
          ],
          notas: "Pergunte: o lucro do ano fica todo com a empresa? Parte vira reserva, parte vai para os sócios.",
        },
        {
          titulo: "A estrutura",
          tabela: {
            cab: ["Linha"],
            linhas: [
              ["Saldo inicial de lucros ou prejuízos acumulados"],
              ["(±) Ajustes de exercícios anteriores"],
              ["(+) Lucro líquido do exercício"],
              ["(=) Resultado à disposição"],
              ["(−) Reserva Legal · outras reservas · dividendos"],
              ["(=) Saldo final"],
            ],
          },
          notas: "O lucro vem do encerramento (3.9 Resultado do Exercício).",
        },
        {
          titulo: "Reserva Legal (art. 193)",
          pontos: [
            "5% do lucro líquido, antes de qualquer outra destinação",
            "Até acumular 20% do capital social",
            "Perto do limite: só o que falta",
          ],
          destaque: "Lançamento: D 3.9 Resultado do Exercício / C 3.4.01 Reserva Legal",
          notas: "Exemplo do limite: capital 100.000, reserva já em 18.000 → a deste ano é no máximo 2.000.",
        },
        {
          titulo: "Dividendos",
          pontos: [
            "Parte do lucro distribuída aos sócios",
            "S.A.: o estatuto fixa; se omisso, metade do lucro ajustado (art. 202, I)",
            "Ltda.: vale o contrato social",
            "Declarados: D 3.9 / C 2.1.7.01 Dividendos a Pagar",
          ],
          notas: "Os dividendos declarados viram obrigação (Passivo) até o pagamento.",
        },
        {
          titulo: "Exemplo: Prestadora de Serviços",
          tabela: {
            cab: ["", "R$"],
            linhas: [
              ["Saldo inicial", "0,00"],
              ["(+) Lucro líquido", "5.720,00"],
              ["(=) À disposição", "5.720,00"],
              ["(−) Reserva Legal (5%)", "(286,00)"],
              ["(−) Dividendos (25% de 5.434)", "(1.358,50)"],
              ["(=) Saldo final", "4.075,50"],
            ],
          },
          notas: "Faça as contas no quadro com a turma.",
        },
        {
          titulo: "E o prejuízo?",
          pontos: [
            "Absorvido por lucros acumulados, reservas de lucros e reserva legal (art. 189)",
            "O que sobrar: (−) Prejuízos Acumulados",
            "Sem lucro, sem dividendos",
          ],
          notas: "Nas S.A., lucro sem destinação vira dividendo (art. 202, § 6º).",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Lançar a Reserva Legal e os Dividendos na aba Lançamentos",
            "Aba DLPA: o aluno monta a DLPA e o CTC confere",
            "Exercício \"Monte a DLPA\" no Módulo 11",
          ],
          notas: "A aba DLPA mostra as sugestões de Reserva Legal e de dividendos, conforme a Parametrização.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Lucro de 10.000: qual a Reserva Legal (sem limite)?",
            "2. Capital 50.000; reserva legal já em 9.800. Lucro 20.000: qual a reserva do ano?",
            "3. Dividendos declarados ficam em qual grupo?",
          ],
          notas: "Respostas: 1) R$ 500,00. 2) Limite 10.000 → só 200,00 (5% seria 1.000). 3) Passivo Circulante (2.1.7.01 Dividendos a Pagar).",
        },
      ],
    },
    {
      id: "cb-balanco",
      modulo: "Balanço Patrimonial",
      titulo: "Balanço Patrimonial",
      subtitulo: "A posição patrimonial e financeira — o fechamento do ciclo",
      slides: [
        {
          titulo: "O que é o Balanço",
          pontos: [
            "Posição patrimonial e financeira numa data",
            "Ativo: o que a empresa tem",
            "Passivo: o que deve a terceiros",
            "Patrimônio Líquido: o que pertence aos sócios",
          ],
          destaque: "Ativo = Passivo + Patrimônio Líquido",
          notas: "Retome a Loja Alfa do Módulo 01: o Balanço é a mesma equação, com todas as contas.",
        },
        {
          titulo: "A estrutura (art. 178)",
          tabela: {
            cab: ["ATIVO", "PASSIVO E PL"],
            linhas: [
              ["Ativo Circulante", "Passivo Circulante"],
              ["Ativo Não Circulante: RLP, Investimentos, Imobilizado, Intangível", "Passivo Não Circulante"],
              ["", "Patrimônio Líquido"],
            ],
          },
          notas: "Ativo em ordem de liquidez; Passivo em ordem de exigibilidade.",
        },
        {
          titulo: "De onde vêm os valores",
          pontos: [
            "Balancete depois do encerramento",
            "Só contas patrimoniais",
            "Resultado já no PL e destinado (DLPA)",
            "Redutoras deduzindo a conta principal",
          ],
          notas: "Antes do encerramento, o CTC mostra o resultado separado no PL.",
        },
        {
          titulo: "Exemplo: Prestadora de Serviços",
          tabela: {
            cab: ["ATIVO", "R$", "PASSIVO E PL", "R$"],
            linhas: [
              ["Ativo Circulante", "26.720,00", "Passivo Circulante", "6.358,50"],
              ["Ativo Não Circulante", "4.000,00", "Patrimônio Líquido", "24.361,50"],
              ["TOTAL", "30.720,00", "TOTAL", "30.720,00"],
            ],
          },
          notas: "Detalhe as contas de cada grupo com a turma (ver a teoria).",
        },
        {
          titulo: "O PL da Prestadora",
          tabela: {
            cab: ["Conta", "R$"],
            linhas: [
              ["Capital Subscrito", "20.000,00"],
              ["Reserva Legal", "286,00"],
              ["Lucros acumulados", "4.075,50"],
              ["Total do PL", "24.361,50"],
            ],
          },
          notas: "Lucro 5.720 − dividendos 1.358,50 = aumento de 4.361,50 no PL.",
        },
        {
          titulo: "O caminho completo da CB",
          pontos: [
            "Abertura → lançamentos → balancete",
            "→ DRE → encerramento → DLPA",
            "→ Balanço Patrimonial",
            "Os saldos do Balanço abrem o exercício seguinte",
          ],
          notas: "Faça a turma recontar o ciclo com a própria empresa no CTC.",
        },
        {
          titulo: "Leitura: liquidez corrente",
          pontos: [
            "Liquidez corrente = AC ÷ PC",
            "26.720 ÷ 6.358,50 ≈ 4,20",
            "R$ 4,20 de curto prazo para cada R$ 1,00 de dívida de curto prazo",
          ],
          notas: "Os indicadores são aprofundados na AGB.",
        },
        {
          titulo: "No CTC",
          pontos: [
            "Exercício \"Monte o Balanço\" no Módulo 12",
            "Aba Balanço: o aluno monta o Balanço da própria empresa",
            "Selo: Ativo = Passivo + PL",
            "Assinaturas do administrador e do contador",
          ],
          notas: "A montagem só aparece depois do encerramento.",
        },
        {
          titulo: "Para fixar",
          pontos: [
            "1. Dividendos a pagar ficam em qual grupo?",
            "2. AC 30.000 e PC 12.000: qual a liquidez corrente?",
            "3. Receitas aparecem no Balanço depois do encerramento?",
          ],
          notas: "Respostas: 1) Passivo Circulante. 2) 2,5. 3) Não: foram encerradas e o resultado está no PL.",
        },
      ],
    },
  ],
};

export const apresentacoesDe = (disciplina) => SLIDES[disciplina] || [];

// Encaminhamento ao final de cada apresentação (protótipo de 08/12/2026): o último slide diz o que o
// aluno faz agora e o que o professor faz em seguida. tipo: "pratica" (pausa para a prática no CTC),
// "rapida" (atividade curta e segue para o próximo módulo) ou "fim" (fim da disciplina).
// O texto completo do "Próximo passo" de cada módulo está em src/lib/trilha.js.
export const ENCAMINHAMENTO = {
  cb: {
    1: { tipo: "pratica",
      aluno: ["Minhas disciplinas → CB → módulo 01: faça o exercício de balanços sucessivos da Cia. Vamos.", "Quem terminar: Alfa Comercial e Beta Comercial.", "Marque o módulo como estudado."],
      professor: ["Envie o questionário do módulo 01.", "Acompanhe no Painel da turma quem já estudou."] },
    2: { tipo: "rapida",
      aluno: ["Módulo 02: faça o exercício \"Classifique as contas\" — grupo, natureza e se recebe lançamento.", "Se precisar, consulte Tabelas para consulta → Plano de Contas.", "Marque o módulo como estudado."],
      professor: ["Corrija com a turma as questões do Para fixar.", "Envie o questionário do módulo 02."] },
    3: { tipo: "pratica",
      aluno: ["Módulo 03: faça o exercício de razonetes — lance os 9 fatos e apure o saldo de cada razonete.", "Marque o módulo como estudado."],
      professor: ["Circule conferindo se o total dos débitos é igual ao dos créditos.", "Envie o questionário do módulo 03."] },
    4: { tipo: "pratica",
      aluno: ["Módulo 04: faça o exercício de abertura da Comercial Gama.", "Escrituração → Saldos Iniciais: faça o lançamento de abertura da sua empresa."],
      professor: ["Antes, confira se todos cadastraram e parametrizaram a empresa.", "Envie o questionário do módulo 04."] },
    5: { tipo: "pratica",
      aluno: ["Módulo 05: faça o exercício \"Do Diário ao Razão\".", "Escrituração → Razão: confira como a abertura aparece na sua empresa."],
      professor: ["Envie o questionário do módulo 05."] },
    6: { tipo: "pratica",
      aluno: ["Módulo 06: preencha a ficha de controle de estoque.", "Escrituração → Lançamentos: lance os fatos orientados 1 a 4 (compras e vendas).", "Confira a ficha no Controle de estoque."],
      professor: ["Confira o método de estoque fixado nos parâmetros da turma.", "Envie o questionário do módulo 06."] },
    7: { tipo: "pratica",
      aluno: ["Módulo 07: faça o exercício da folha de pagamento.", "Escrituração → Lançamentos: lance os 8 fatos orientados.", "Faça as listas que o professor enviar."],
      professor: ["Envie a Lista-modelo de regime de competência (Exercícios da turma).", "Envie o questionário do módulo 07."] },
    8: { tipo: "pratica",
      aluno: ["Módulo 08: monte o balancete do exercício.", "Escrituração → Balancete: o total dos débitos é igual ao dos créditos?"],
      professor: ["Para quem não fechou, use o Relatório de orientação.", "Envie o questionário do módulo 08."] },
    9: { tipo: "pratica",
      aluno: ["Módulo 09: monte a DRE do exercício.", "Escrituração → DRE: monte a DRE da sua empresa (o CTC confere)."],
      professor: ["Envie o questionário do módulo 09."] },
    10: { tipo: "pratica",
      aluno: ["Módulo 10: faça o exercício de encerramento.", "Escrituração → Encerramento (ARE): faça os lançamentos de encerramento da sua empresa."],
      professor: ["Confira no Acompanhamento da turma quem já encerrou.", "Envie o questionário do módulo 10."] },
    11: { tipo: "pratica",
      aluno: ["Módulo 11: monte a DLPA do exercício.", "Lance a Reserva Legal e os dividendos e monte a DLPA da sua empresa."],
      professor: ["Envie o questionário do módulo 11."] },
    12: { tipo: "fim",
      aluno: ["Módulo 12: monte o Balanço do exercício.", "Escrituração → Balanço: monte o Balanço Patrimonial da sua empresa."],
      professor: ["Envie o questionário do módulo 12.", "Feche as notas (Notas da turma) e emita os certificados (menu Certificados)."] },
  },
};
export const encaminhamentoDe = (disciplina, numero) => ENCAMINHAMENTO[disciplina]?.[numero] || null;
