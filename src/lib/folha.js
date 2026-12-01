// Cálculo do INSS (progressivo, por faixa) e do IRRF mensal com a redução da Lei 15.270/2025.
// Usado pelo simulador do Banco de Dados (e, adiante, pela folha de RH).
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// → { linhas: [{ de, ate, aliquota, base, valor }], total, teto, acimaDoTeto }
export function calcularInss(salario, tabela) {
  const s = Math.max(0, Number(salario) || 0);
  const faixas = [...(tabela?.faixas || [])].sort((a, b) => a.ate - b.ate);
  const teto = faixas.length ? faixas[faixas.length - 1].ate : 0;
  let de = 0; const linhas = [];
  for (const f of faixas) {
    const base = r2(Math.max(0, Math.min(s, f.ate) - de));
    if (base > 0) linhas.push({ de: r2(de), ate: f.ate, aliquota: f.aliquota, base, valor: r2((base * f.aliquota) / 100) });
    de = f.ate;
  }
  return { linhas, total: r2(linhas.reduce((t, l) => t + l.valor, 0)), teto, acimaDoTeto: s > teto };
}

function pelaTabela(base, tabela) {
  const faixas = tabela?.faixas || [];
  const f = faixas.find((x) => x.ate == null || base <= x.ate) || faixas[faixas.length - 1];
  return { faixa: f, imposto: r2(Math.max(0, (base * (f?.aliquota || 0)) / 100 - (f?.deduzir || 0))) };
}

// rendimento: rendimentos tributáveis do mês; inss: contribuição descontada; dependentes: quantidade
// → passo a passo com as duas formas de dedução (a mais vantajosa vale) e a redução da Lei 15.270/2025
export function calcularIrrf({ rendimento, inss = 0, dependentes = 0, outras = 0 }, tabela) {
  const rend = Math.max(0, Number(rendimento) || 0);
  const dedLegais = r2((Number(inss) || 0) + (Number(dependentes) || 0) * (tabela?.dependente || 0) + (Number(outras) || 0));
  const dedSimpl = r2(tabela?.simplificado || 0);
  const usaSimplificado = dedSimpl > dedLegais;
  const deducao = usaSimplificado ? dedSimpl : dedLegais;
  const base = r2(Math.max(0, rend - deducao));
  const { faixa, imposto } = pelaTabela(base, tabela);
  const rd = tabela?.reducao || {};
  let reducao = 0;
  if (rend <= rd.isencaoAte) reducao = Math.min(rd.reducaoMaxima, imposto);
  else if (rend <= rd.reducaoAte) reducao = Math.min(imposto, Math.max(0, rd.constante - rd.fator * rend));
  reducao = r2(reducao);
  return { rendimento: rend, dedLegais, dedSimpl, usaSimplificado, deducao, base, faixa, imposto, reducao, devido: r2(Math.max(0, imposto - reducao)) };
}
