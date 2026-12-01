// Tabelas de folha de pagamento (Banco de Dados → INSS e IRRF, 01/12/2026).
// Ficam gravadas em config/inss e config/irrf; o administrador atualiza pela tela a cada ano.
// Até alguém salvar, valem estes valores iniciais.

// INSS — segurado empregado, doméstico e avulso. Alíquotas progressivas: cada percentual incide
// só sobre a parte do salário de contribuição dentro da faixa; acima do teto não há desconto.
export const INSS_INICIAL = {
  vigencia: "01/01/2026",
  norma: "Portaria Interministerial MPS/MF nº 13, de 09/01/2026",
  salarioMinimo: 1621.0,
  faixas: [
    { ate: 1621.0, aliquota: 7.5 },
    { ate: 2902.84, aliquota: 9 },
    { ate: 4354.27, aliquota: 12 },
    { ate: 8475.55, aliquota: 14 },
  ],
};

// IRRF — tabela progressiva mensal + redução mensal da Lei 15.270/2025.
// faixas: "ate" vazio (null) = acima da faixa anterior.
export const IRRF_INICIAL = {
  vigencia: "01/01/2026",
  norma: "Lei 15.191/2025 (tabela) e Lei 15.270/2025 (redução)",
  faixas: [
    { ate: 2428.8, aliquota: 0, deduzir: 0 },
    { ate: 2826.65, aliquota: 7.5, deduzir: 182.16 },
    { ate: 3751.05, aliquota: 15, deduzir: 394.16 },
    { ate: 4664.68, aliquota: 22.5, deduzir: 675.49 },
    { ate: null, aliquota: 27.5, deduzir: 908.73 },
  ],
  dependente: 189.59,
  simplificado: 607.2,
  // redução: até "isencaoAte" o imposto fica zero (redução de no máximo "reducaoMaxima");
  // de isencaoAte até "reducaoAte": redução = constante − fator × rendimentos tributáveis
  reducao: { isencaoAte: 5000, reducaoMaxima: 312.89, reducaoAte: 7350, constante: 978.62, fator: 0.133145 },
};
