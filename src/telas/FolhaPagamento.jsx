// Banco de Dados → Folha de Pagamento (aprovado em 01/12/2026): fórmulas de cálculo da folha,
// cada uma com um exemplo resolvido (fórmula → substituição → resultado), no formato pedido nas
// avaliações. Os exemplos usam as tabelas do INSS e do IRRF em vigor (abas INSS e IRRF) e um
// empregado fictício. Base do FGTS pela Lei 8.036/1990, art. 15 (a remuneração, sem descontar o INSS).
import { calcularInss, calcularIrrf } from "../lib/folha";

const r2 = (n) => Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;
const v = (n) => Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const p = (n) => `${String(n).replace(".", ",")}%`;

// empregado fictício dos exemplos
const EX = {
  salario: 3000, grauInsal: 20, chc: 220, he50: 10, he100: 4, noturnas: 8,
  diasUteis: 26, domingos: 4, feriados: 1, // mês de 31 dias
  faltas: 2, feriadosPerdidos: 0, domingosPerdidos: 1, // código 2F0Fe1DSRp
  dependentes: 1, mediaVariaveis: 300,
};

function Passo({ nome, formula, conta, resultado, obs }) {
  return (
    <div className="passo-folha">
      <div><strong>{nome}</strong></div>
      <div className="mono formula">{formula}</div>
      {conta && <div className="mono pequeno conta-folha">{conta}{resultado != null && <> = <strong>{resultado}</strong></>}</div>}
      {obs && <div className="pequeno suave">{obs}</div>}
    </div>
  );
}

function Bloco({ n, titulo, children, nota }) {
  return (
    <section className="cartao">
      <h2 style={{ marginTop: 0 }}><span className="mono" style={{ color: "var(--destaque)" }}>{n}.</span> {titulo}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
      {nota && <p className="pequeno suave" style={{ margin: "10px 0 0" }}>{nota}</p>}
    </section>
  );
}

const SN = (x) => (x === true ? "✓" : x === false ? "—" : x);
function Quadro({ cab, linhas }) {
  return (
    <div className="tabela-caixa">
      <table>
        <thead><tr>{cab.map((c, i) => <th key={i} style={i ? { textAlign: "center" } : undefined}>{c}</th>)}</tr></thead>
        <tbody>{linhas.map((l, i) => <tr key={i}>{l.map((c, k) => <td key={k} className={k ? "pequeno" : ""} style={k ? { textAlign: "center" } : undefined}>{SN(c)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function FolhaPagamento({ inss, irrf }) {
  if (!inss || !irrf) return <p className="suave">Carregando as tabelas…</p>;
  const sm = inss.salarioMinimo || 0;
  const e = EX;
  // ----- cálculo do exemplo -----
  const insal = r2((sm * e.grauInsal) / 100);
  const hti = r2((e.salario + insal) / e.chc);
  const he50 = r2(hti * 1.5 * e.he50);
  const he100 = r2(hti * 2 * e.he100);
  const noturno = r2(hti * 0.2 * e.noturnas);
  const variaveis = r2(he50 + he100 + noturno);
  const repousos = e.domingos + e.feriados;
  const dsr = r2((variaveis / e.diasUteis) * repousos);
  const proventos = r2(e.salario + insal + he50 + he100 + noturno + dsr);
  const diaria = (e.salario + insal) / 30; // sem arredondar no meio da conta
  const descFaltas = r2(diaria * e.faltas);
  const perdidos = e.feriadosPerdidos + e.domingosPerdidos;
  const descRepousos = r2(diaria * perdidos);
  const descDsrHe = r2(((he50 + he100) / e.diasUteis) * perdidos);
  const totalFaltas = r2(descFaltas + descRepousos + descDsrHe);
  const baseInss = r2(proventos - totalFaltas);
  const ci = calcularInss(baseInss, inss);
  const fgts = r2(baseInss * 0.08);
  const ir = calcularIrrf({ rendimento: baseInss, inss: ci.total, dependentes: e.dependentes }, irrf);
  const liquido = r2(proventos - totalFaltas - ci.total - ir.devido);
  // férias (30 dias, sem abono) e abono de 10 dias
  const remFerias = r2(e.salario + insal + e.mediaVariaveis);
  const ferias = remFerias;
  const terco = r2(ferias / 3);
  const brutoFerias = r2(ferias + terco);
  const ciF = calcularInss(brutoFerias, inss);
  const irF = calcularIrrf({ rendimento: brutoFerias, inss: ciF.total, dependentes: e.dependentes }, irrf);
  const abono = r2((remFerias / 30) * 10);
  const abonoTerco = r2(abono / 3);
  // 13º (ano completo)
  const dec = r2((remFerias / 12) * 12);
  const parcela1 = r2(dec / 2);
  const ci13 = calcularInss(dec, inss);
  const ir13 = calcularIrrf({ rendimento: dec, inss: ci13.total, dependentes: e.dependentes }, irrf);
  const parcela2 = r2(dec - parcela1 - ci13.total - ir13.devido);
  // RCT (sem justa causa): 3 anos completos, dispensa no dia 20, 13º = 10/12, férias proporcionais = 7/12, saldo FGTS 9.800,00
  const sal = e.salario;
  const saldo = r2((sal / 30) * 20);
  const diasAviso = Math.min(90, 30 + 3 * 3);
  const aviso = r2((sal / 30) * diasAviso);
  const dec13 = r2((sal / 12) * 10);
  const fprop = r2((sal / 12) * 7);
  const fpropTerco = r2(fprop / 3);
  const multa = r2(9800 * 0.4);
  const ex = (f) => `R$ ${v(f)}`;

  return (
    <>
      <section className="cartao">
        <h2 style={{ marginTop: 0 }}>Folha de Pagamento — fórmulas de cálculo</h2>
        <p className="pequeno" style={{ margin: 0 }}>
          Cada fórmula vem com um exemplo resolvido: <strong>fórmula → substituição → resultado</strong>. Empregado fictício dos exemplos:
          salário-base {ex(e.salario)}; insalubridade grau médio ({p(e.grauInsal)} do salário mínimo de {ex(sm)}); CHC {e.chc} h;
          {" "}{e.he50} h de HE 50%, {e.he100} h de HE 100% e {e.noturnas} h noturnas; mês de 31 dias com {e.diasUteis} dias úteis, {e.domingos} domingos e {e.feriados} feriado;
          {" "}{e.faltas} faltas e {e.domingosPerdidos} domingo perdido (código {e.faltas}F{e.feriadosPerdidos}Fe{e.domingosPerdidos}DSRp); {e.dependentes} dependente.
          INSS e IRRF pelas tabelas das abas INSS e IRRF.
        </p>
      </section>

      <Bloco n={1} titulo="Valor da hora de trabalho (HTi)">
        <Passo nome="HTi" formula="HTi = (salário-base + adicional de insalubridade ou de periculosidade) ÷ CHC"
          conta={`HTi = (${v(e.salario)} + ${v(insal)}) ÷ ${e.chc}`} resultado={ex(hti)}
          obs="CHC = carga horária mensal (220 h para 44 h semanais; 180 h para 36 h; 150 h para 30 h)." />
      </Bloco>

      <Bloco n={2} titulo="Horas extras (HE)">
        <Passo nome="HE 50% (dias úteis)" formula="HE 50% = HTi × 1,5 × horas extras" conta={`${v(hti)} × 1,5 × ${e.he50}`} resultado={ex(he50)} />
        <Passo nome="HE 100% (domingos e feriados)" formula="HE 100% = HTi × 2 × horas extras" conta={`${v(hti)} × 2 × ${e.he100}`} resultado={ex(he100)} />
        <Passo nome="HE noturna" formula="HE noturna = HTi × 1,2 × (1 + % da HE) × horas" conta={`ex.: 2 h de HE 50% noturna = ${v(hti)} × 1,2 × 1,5 × 2`} resultado={ex(r2(hti * 1.2 * 1.5 * 2))}
          obs="Sobre a hora noturna (já com 20%) aplica-se o percentual da hora extra." />
      </Bloco>

      <Bloco n={3} titulo="Adicionais" nota="Insalubridade e periculosidade não se acumulam: o empregado escolhe um deles (CLT, art. 193, § 2º).">
        <Passo nome="Adicional noturno (22h às 5h)" formula="Adicional noturno = HTi × 20% × horas noturnas" conta={`${v(hti)} × 20% × ${e.noturnas}`} resultado={ex(noturno)}
          obs="A hora noturna tem 52 min 30 s: 7 horas de relógio valem 8 horas noturnas (CLT, art. 73)." />
        <Passo nome="Insalubridade" formula="Insalubridade = salário mínimo × 10% (mínimo), 20% (médio) ou 40% (máximo)" conta={`${v(sm)} × ${p(e.grauInsal)}`} resultado={ex(insal)} />
        <Passo nome="Periculosidade" formula="Periculosidade = salário-base × 30%" conta={`${v(e.salario)} × 30%`} resultado={ex(r2(e.salario * 0.3))} obs="Exemplo só para mostrar a conta; no empregado fictício vale a insalubridade." />
      </Bloco>

      <Bloco n={4} titulo="DSR — descanso semanal remunerado sobre horas extras e adicionais variáveis">
        <Passo nome="DSR" formula="DSR = (total das HE e adicionais variáveis do mês ÷ dias úteis) × (domingos + feriados)"
          conta={`(${v(he50)} + ${v(he100)} + ${v(noturno)}) ÷ ${e.diasUteis} × ${repousos}`} resultado={ex(dsr)} />
      </Bloco>

      <Bloco n={5} titulo="Faltas (sem justificativa)" nota="A falta injustificada desconta o dia e faz perder o repouso da semana (Lei 605/1949, art. 6º).">
        <Passo nome="Dias de falta" formula="Faltas = (salário + adicional) ÷ 30 × dias de falta" conta={`(${v(e.salario)} + ${v(insal)}) ÷ 30 × ${e.faltas}`} resultado={ex(descFaltas)} />
        <Passo nome="Repousos perdidos" formula="Repousos perdidos = (salário + adicional) ÷ 30 × (feriados + domingos perdidos)" conta={`(${v(e.salario)} + ${v(insal)}) ÷ 30 × ${perdidos}`} resultado={ex(descRepousos)} />
        <Passo nome="DSR das HE perdido" formula="DSR das HE perdido = (horas extras ÷ dias úteis) × repousos perdidos" conta={`(${v(he50)} + ${v(he100)}) ÷ ${e.diasUteis} × ${perdidos}`} resultado={ex(descDsrHe)} />
        <Passo nome="Total das faltas" formula="Total = faltas + repousos perdidos + DSR das HE perdido" conta={`${v(descFaltas)} + ${v(descRepousos)} + ${v(descDsrHe)}`} resultado={ex(totalFaltas)} />
      </Bloco>

      <Bloco n={6} titulo="Base de cálculo do INSS">
        <Passo nome="Salário bruto (proventos)" formula="Proventos = salário + adicionais + HE + adicional noturno + DSR"
          conta={`${v(e.salario)} + ${v(insal)} + ${v(he50)} + ${v(he100)} + ${v(noturno)} + ${v(dsr)}`} resultado={ex(proventos)} />
        <Passo nome="Base do INSS" formula="Base do INSS = proventos − faltas e repousos descontados (limitada ao teto)" conta={`${v(proventos)} − ${v(totalFaltas)}`} resultado={ex(baseInss)}
          obs={`Teto do salário de contribuição: R$ ${v(ci.teto)}.`} />
      </Bloco>

      <Bloco n={7} titulo="INSS (empregado)">
        <Passo nome="INSS" formula="INSS = base × alíquota da faixa − parcela a deduzir"
          conta={`${v(ci.salarioConsiderado)} × ${p(ci.faixa?.aliquota)} − ${v(ci.parcela)}`} resultado={ex(ci.total)} obs="Tabela e simulador na aba INSS." />
      </Bloco>

      <Bloco n={8} titulo="Base de cálculo do FGTS e FGTS" nota="FGTS: Lei 8.036/1990, art. 15. A base é a remuneração do mês (a mesma da base do INSS, sem o teto) — não se desconta o INSS. Também há FGTS sobre férias gozadas + 1/3, 13º e aviso prévio indenizado.">
        <Passo nome="Base do FGTS" formula="Base do FGTS = proventos − faltas e repousos descontados (sem teto, sem descontar o INSS)" conta={`${v(proventos)} − ${v(totalFaltas)}`} resultado={ex(baseInss)} />
        <Passo nome="FGTS" formula="FGTS = base do FGTS × 8%" conta={`${v(baseInss)} × 8%`} resultado={ex(fgts)} obs="Depósito feito pela empresa na conta vinculada; não é descontado do empregado (aparece no holerite só como informação)." />
      </Bloco>

      <Bloco n={9} titulo="IRRF">
        <Passo nome="Deduções" formula={`Dedução = a MAIOR entre (INSS + dependentes × ${v(irrf.dependente)} + pensão alimentícia) e o desconto simplificado (${v(irrf.simplificado)})`}
          conta={`maior entre (${v(ci.total)} + ${e.dependentes} × ${v(irrf.dependente)} = ${v(ir.dedLegais)}) e ${v(ir.dedSimpl)}`} resultado={ex(ir.deducao)} />
        <Passo nome="Base do IRRF" formula="Base = rendimentos tributáveis − dedução" conta={`${v(ir.rendimento)} − ${v(ir.deducao)}`} resultado={ex(ir.base)} />
        <Passo nome="IR pela tabela" formula="IR = base × alíquota − parcela a deduzir"
          conta={ir.faixa?.aliquota ? `${v(ir.base)} × ${p(ir.faixa.aliquota)} − ${v(ir.faixa.deduzir)}` : `${v(ir.base)}: faixa isenta`} resultado={ex(ir.imposto)} />
        <Passo nome="Redução (Lei 15.270/2025) e IRRF" formula="IRRF = IR pela tabela − redução (sobre os rendimentos tributáveis)"
          conta={`${v(ir.imposto)} − ${v(ir.reducao)}`} resultado={ex(ir.devido)} obs="Fórmulas completas e simulador na aba IRRF." />
        <Passo nome="Salário líquido" formula="Líquido = proventos − faltas − INSS − IRRF − outros descontos"
          conta={`${v(proventos)} − ${v(totalFaltas)} − ${v(ci.total)} − ${v(ir.devido)}`} resultado={ex(liquido)} />
      </Bloco>

      <Bloco n={10} titulo="Férias" nota="Pagamento até 2 dias antes do início (CLT, art. 145). O IRRF das férias é calculado em separado do salário do mês.">
        <Quadro cab={["Faltas injustificadas no período aquisitivo (CLT, art. 130)", "Dias de férias"]}
          linhas={[["até 5", "30"], ["de 6 a 14", "24"], ["de 15 a 23", "18"], ["de 24 a 32", "12"], ["mais de 32", "perde o direito"]]} />
        <Passo nome="Férias" formula="Férias = (salário + adicionais + média das variáveis) ÷ 30 × dias de férias" conta={`(${v(e.salario)} + ${v(insal)} + ${v(e.mediaVariaveis)}) ÷ 30 × 30`} resultado={ex(ferias)} />
        <Passo nome="1/3 constitucional" formula="1/3 = férias ÷ 3" conta={`${v(ferias)} ÷ 3`} resultado={ex(terco)} />
        <Passo nome="INSS e IRRF das férias" formula="INSS e IRRF sobre (férias + 1/3)"
          conta={`INSS: ${v(brutoFerias)} × ${p(ciF.faixa?.aliquota)} − ${v(ciF.parcela)} = ${v(ciF.total)} · IRRF: ${v(irF.imposto)} − redução ${v(irF.reducao)}`} resultado={ex(irF.devido)} />
        <Passo nome="Abono pecuniário (venda de até 1/3 das férias)" formula="Abono = remuneração ÷ 30 × dias vendidos; + 1/3 sobre o abono"
          conta={`${v(remFerias)} ÷ 30 × 10 = ${v(abono)}; 1/3 = ${v(abono)} ÷ 3`} resultado={ex(abonoTerco)} obs="O abono e o seu 1/3 não têm INSS, FGTS nem IRRF (CLT, art. 144)." />
      </Bloco>

      <Bloco n={11} titulo="13º salário" nota="Conta como mês trabalhado o mês com 15 dias ou mais de trabalho (Lei 4.090/1962). FGTS de 8% sobre as duas parcelas.">
        <Passo nome="13º" formula="13º = (salário + adicionais + média das variáveis) ÷ 12 × meses trabalhados" conta={`${v(remFerias)} ÷ 12 × 12`} resultado={ex(dec)} />
        <Passo nome="1ª parcela (até 30/11)" formula="1ª parcela = 13º × 50% (sem INSS e sem IRRF)" conta={`${v(dec)} × 50%`} resultado={ex(parcela1)} />
        <Passo nome="2ª parcela (até 20/12)" formula="2ª parcela = 13º − 1ª parcela − INSS (sobre o 13º inteiro) − IRRF (exclusivo na fonte)"
          conta={`${v(dec)} − ${v(parcela1)} − ${v(ci13.total)} − ${v(ir13.devido)}`} resultado={ex(parcela2)}
          obs="O IRRF do 13º é calculado em separado do salário, com a redução da Lei 15.270/2025." />
      </Bloco>

      <Bloco n={12} titulo="Rescisão do contrato de trabalho (RCT)" nota={`Exemplo: dispensa sem justa causa no dia 20, salário ${ex(sal)}, 3 anos completos, 13º de 10/12, férias proporcionais de 7/12, saldo do FGTS R$ 9.800,00.`}>
        <Passo nome="Saldo de salário" formula="Saldo = salário ÷ 30 × dias trabalhados no mês" conta={`${v(sal)} ÷ 30 × 20`} resultado={ex(saldo)} />
        <Passo nome="Aviso prévio indenizado" formula="Aviso = salário ÷ 30 × (30 + 3 × anos completos), até 90 dias (Lei 12.506/2011)" conta={`${v(sal)} ÷ 30 × (30 + 3 × 3)`} resultado={ex(aviso)}
          obs="O aviso projeta o tempo de serviço: os dias do aviso contam para o 13º e as férias proporcionais." />
        <Passo nome="13º proporcional" formula="13º proporcional = salário ÷ 12 × meses (com a projeção do aviso)" conta={`${v(sal)} ÷ 12 × 10`} resultado={ex(dec13)} />
        <Passo nome="Férias proporcionais + 1/3" formula="Férias proporcionais = salário ÷ 12 × avos; 1/3 = férias ÷ 3" conta={`${v(sal)} ÷ 12 × 7 = ${v(fprop)}; + ${v(fpropTerco)}`} resultado={ex(r2(fprop + fpropTerco))}
          obs="Férias vencidas (período completo não gozado) + 1/3: salário + 1/3. Na rescisão, férias indenizadas não têm INSS, FGTS nem IRRF." />
        <Passo nome="Multa do FGTS" formula="Multa = saldo do FGTS × 40% (sem justa causa) ou × 20% (acordo, CLT art. 484-A)" conta={`9.800,00 × 40%`} resultado={ex(multa)} />
        <Quadro cab={["Verba", "Sem justa causa", "Pedido de demissão", "Justa causa", "Acordo (art. 484-A)", "Fim do contrato a prazo"]}
          linhas={[
            ["Saldo de salário", true, true, true, true, true],
            ["Aviso prévio indenizado", true, "— (cumpre ou indeniza a empresa)", false, "metade", false],
            ["13º proporcional", true, true, false, true, true],
            ["Férias vencidas + 1/3", true, true, true, true, true],
            ["Férias proporcionais + 1/3", true, true, false, true, true],
            ["Multa do FGTS", "40%", false, false, "20%", false],
            ["Saque do FGTS", true, false, false, "até 80%", true],
            ["Seguro-desemprego", true, false, false, false, false],
          ]} />
        <Quadro cab={["Incidências", "INSS", "FGTS", "IRRF"]}
          linhas={[
            ["Saldo de salário, HE, DSR, adicionais", true, true, true],
            ["Aviso prévio indenizado", false, true, false],
            ["13º salário", true, true, "✓ (exclusivo)"],
            ["Férias gozadas + 1/3", true, true, "✓ (separado)"],
            ["Férias indenizadas + 1/3 e abono pecuniário", false, false, false],
            ["Multa do FGTS", false, false, false],
          ]} />
      </Bloco>
    </>
  );
}
