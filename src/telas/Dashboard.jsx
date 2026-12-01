// Dashboard da turma (aprovado em 01/12/2026): visão da turma inteira numa disciplina — números
// do topo, quem precisa de atenção, funil da trilha, notas, entregas por lista, erros mais comuns,
// atividade das últimas semanas e comparação entre turmas. Só lê (nada é gravado); imprime em A4
// e exporta .csv. Os números são calculados na hora: "Atualizar" relê os livros.
import { useEffect, useState } from "react";
import { useTurmas } from "../lib/useTurmas";
import { traduzirErro } from "../lib/sessao";
import { usePlano } from "../lib/contabil";
import { disciplinaPorId } from "../dados/disciplinas";
import { lerPainel } from "../lib/painelTurma";
import { lerNotasDaTurma, fmtNota, FREQUENCIA_MINIMA, MEDIA_MINIMA } from "../lib/notas";
import { csvDoDashboard, FUNIL, montarDashboard, resumoParaComparar } from "../lib/dashboard";
import { ESCOLA } from "../lib/planos";

const cache = new Map(); // turma na disciplina (chave) → dados lidos nesta visita

async function lerDashboard(sessao, turma, plano) {
  const [painel, notas] = await Promise.all([lerPainel(sessao, turma, plano), lerNotasDaTurma(turma).catch(() => ({ avaliacoes: [], frequencias: {} }))]);
  const totalModulos = disciplinaPorId(turma.disciplina)?.modulos?.length || 0;
  return { ...montarDashboard({ painel, notas, turma, totalModulos }), lidoEm: new Date() };
}

const pctTxt = (v) => (v == null ? "—" : `${v}%`);
const hora = (d) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function Dashboard({ sessao, papel, ir }) {
  const { turmas, carregando } = useTurmas(sessao);
  const { plano } = usePlano();
  const [turmaId, setTurmaId] = useState("");
  const turma = turmas.find((t) => t.chave === turmaId) || turmas[0];
  const [d, setD] = useState(null);
  const [erro, setErro] = useState("");
  const [lendo, setLendo] = useState(false);
  const [aberto, setAberto] = useState({}); // detalhes abertos (quem falta, alunos do erro…)

  const carregar = async (forcar = false) => {
    if (!turma || !plano) return;
    if (!forcar && cache.has(turma.chave)) return setD(cache.get(turma.chave));
    setLendo(true); setErro("");
    try { const x = await lerDashboard(sessao, turma, plano); cache.set(turma.chave, x); setD(x); } catch (e) { setErro(traduzirErro(e)); }
    setLendo(false);
  };
  useEffect(() => { setD(null); setAberto({}); carregar(); }, [turma?.chave, !!plano]);

  if (carregando) return null;
  if (!turmas.length) return <div className="aviso atencao">Você ainda não tem turmas. Comece em "Turmas e matrículas".</div>;

  const alternar = (k) => setAberto((a) => ({ ...a, [k]: !a[k] }));
  const relatorio = () => ir("turmas", turma.id, "acompanhamento", turma.disciplina);
  const baixarCsv = () => {
    const blob = new Blob([csvDoDashboard(d, turma)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dashboard-${turma.nome}-${turma.disciplina}.csv`.replace(/[^\w.-]+/g, "_");
    a.click(); URL.revokeObjectURL(a.href);
  };
  const n = d?.numeros;

  return (
    <div className="dashboard">
      {/* cabeçalho oficial da escola: só na impressão */}
      <div className="so-imprimir cabecalho-escola">
        <img src="/img/bandeira-sc.jpg" alt="" />
        <div>{ESCOLA.linhas.map((l) => <div key={l}>{l}</div>)}<div>CURSO {ESCOLA.curso} · {ESCOLA.area}</div></div>
        <img src="/img/cedup-hermann-hering.jpg" alt="" />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div>
          <span className="pequeno suave">acompanhamento</span>
          <h1>Dashboard da turma</h1>
          <p className="suave" style={{ margin: 0 }}>
            {turma.nome} · {disciplinaPorId(turma.disciplina)?.nome} · {turma.semestre}
            {d ? ` · lido às ${hora(d.lidoEm)}` : ""}
          </p>
        </div>
        <div className="nao-imprimir" style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
          {turmas.length > 1 && (
            <div className="campo" style={{ flex: "0 1 320px" }}>
              <label htmlFor="db-turma">Turma</label>
              <select id="db-turma" value={turma.chave} onChange={(e) => setTurmaId(e.target.value)}>
                {turmas.map((t) => <option key={t.chave} value={t.chave}>{t.nome} · {disciplinaPorId(t.disciplina)?.sigla} · {t.semestre}</option>)}
              </select>
            </div>
          )}
          <button type="button" className="botao secundario pequeno" disabled={lendo || !plano} onClick={() => carregar(true)}>{lendo ? "Lendo…" : "Atualizar"}</button>
          <button type="button" className="botao secundario pequeno" disabled={!d} onClick={() => window.print()}>Imprimir</button>
          <button type="button" className="botao secundario pequeno" disabled={!d} onClick={baixarCsv}>Exportar .csv</button>
        </div>
      </div>

      {erro && <div className="aviso erro">{erro}</div>}
      {!d && !erro && <p className="pequeno suave">Lendo os livros, as listas e as notas dos alunos…</p>}

      {d && (
        <>
          {/* 1. números do topo */}
          <div className="db-numeros">
            <Numero valor={`${n.ativos}/${n.total}`} rotulo="alunos ativos (últimos 7 dias)" />
            <Numero valor={n.mediaTurma == null ? "—" : fmtNota(n.mediaTurma)} rotulo={`média da turma (${n.comMedia} com nota)`} cor={n.mediaTurma != null && n.mediaTurma < MEDIA_MINIMA ? "var(--vermelho)" : undefined} />
            <Numero valor={pctTxt(n.freqMedia)} rotulo="frequência média" cor={n.freqMedia != null && n.freqMedia < FREQUENCIA_MINIMA ? "var(--vermelho)" : undefined} />
            <Numero valor={pctTxt(n.entregasNoPrazo)} rotulo={n.devidas ? "entregas no prazo (listas vencidas)" : "entregas no prazo (nenhum prazo vencido)"} />
            <Numero valor={n.emRisco} rotulo="alunos em risco" cor={n.emRisco ? "var(--vermelho)" : "var(--verde-texto)"} />
            <Numero valor={n.aguardando} rotulo="aguardando você" cor={n.aguardando ? "var(--ocre)" : undefined} acao={n.aguardando ? () => ir("suporte") : null} />
          </div>

          {/* 2. precisa de atenção agora */}
          <section className="cartao sem-padding">
            <div className="cartao-topo"><h2>Precisa de atenção agora</h2><span className="pequeno suave">{d.atencao.length} aluno(s), do mais urgente ao menos</span></div>
            {d.atencao.length === 0 && <p className="suave" style={{ padding: "0 16px 14px" }}>Ninguém precisa de atenção agora. 👏</p>}
            {d.atencao.length > 0 && (
              <div className="tabela-caixa">
                <table>
                  <thead><tr><th>Aluno</th><th>Motivos</th><th className="nao-imprimir"></th></tr></thead>
                  <tbody>
                    {d.atencao.map((a) => (
                      <tr key={a.aluno.matricula}>
                        <td>{a.aluno.nome}<span className="pequeno suave mono" style={{ display: "block" }}>{a.aluno.matricula}</span></td>
                        <td>{a.motivos.map((m, i) => <span key={i} className={`selo ${m.peso >= 3 ? "vermelho" : m.peso === 2 ? "ocre" : "cinza"}`} style={{ margin: "2px 6px 2px 0", display: "inline-block" }}>{m.texto}</span>)}</td>
                        <td className="nao-imprimir" style={{ textAlign: "right" }}><button type="button" className="botao secundario pequeno" onClick={relatorio}>Abrir relatório</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="db-duas">
            {/* 3. funil da trilha */}
            <section className="cartao">
              <h2 style={{ marginTop: 0 }}>Funil da trilha</h2>
              <p className="pequeno suave" style={{ margin: "0 0 4px" }}>Quantos alunos concluíram cada etapa. A queda entre uma barra e a seguinte mostra onde a turma emperra.</p>
              {d.funil.map((f) => (
                <div key={f.chave}>
                  <Barra rotulo={f.rotulo} n={f.n} total={n.total} />
                  {f.alunos.length > 0 && f.alunos.length < n.total && (
                    <button type="button" className="link-botao pequeno nao-imprimir" onClick={() => alternar(`f-${f.chave}`)}>{aberto[`f-${f.chave}`] ? "ocultar" : `quem falta (${f.alunos.length})`}</button>
                  )}
                  {aberto[`f-${f.chave}`] && <p className="pequeno suave" style={{ margin: "2px 0 6px" }}>{f.alunos.join(", ")}</p>}
                </div>
              ))}
            </section>

            {/* 4. notas */}
            <section className="cartao">
              <h2 style={{ marginTop: 0 }}>Notas</h2>
              {n.comMedia === 0 && <p className="suave pequeno">Ainda não há notas lançadas nesta disciplina.</p>}
              {n.comMedia > 0 && (
                <>
                  <p className="pequeno suave" style={{ margin: "0 0 4px" }}>Distribuição das médias ({n.comMedia} aluno(s) com nota)</p>
                  {d.faixas.map((f, i) => <Barra key={f.rotulo} rotulo={f.rotulo} n={f.n} total={n.comMedia} cor={i < 2 ? "var(--vermelho)" : i === 2 ? "var(--destaque)" : "var(--verde)"} />)}
                  <div className="tabela-caixa" style={{ marginTop: 10 }}>
                    <table>
                      <thead><tr><th>Avaliação</th><th style={{ textAlign: "right" }}>Média</th><th style={{ textAlign: "right" }}>Abaixo de {MEDIA_MINIMA},0</th></tr></thead>
                      <tbody>
                        {d.porAvaliacao.map((av, i) => (
                          <tr key={i}><td>{av.titulo}</td><td className="mono" style={{ textAlign: "right" }}>{fmtNota(av.media)}</td><td className="mono" style={{ textAlign: "right" }}>{av.abaixo}/{av.comNota}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="pequeno" style={{ margin: "10px 0 0" }}>
                    <strong>Recuperação ({d.recuperacao.length}):</strong>{" "}
                    {d.recuperacao.length ? d.recuperacao.map((r) => `${r.nome} (${fmtNota(r.media)})`).join(", ") : "ninguém abaixo da média."}
                  </p>
                </>
              )}
            </section>
          </div>

          {/* 5. entregas por lista */}
          <section className="cartao sem-padding">
            <div className="cartao-topo"><h2>Entregas por lista</h2><span className="pequeno suave">listas enviadas aos alunos</span></div>
            {d.entregas.length === 0 && <p className="suave pequeno" style={{ padding: "0 16px 14px" }}>Nenhuma lista enviada nesta disciplina.</p>}
            {d.entregas.length > 0 && (
              <div className="tabela-caixa">
                <table>
                  <thead><tr><th>Lista</th><th>Prazo</th><th style={{ minWidth: 220 }}>Andamento</th><th style={{ textAlign: "right" }}>Completas</th><th className="nao-imprimir"></th></tr></thead>
                  <tbody>
                    {d.entregas.map((e) => (
                      <tr key={e.lista.id}>
                        <td>{e.lista.titulo}<span className="pequeno suave" style={{ display: "block" }}>{e.finalidade === "avaliativa" ? "avaliativa" : e.finalidade === "recuperacao" ? "recuperação" : "de sala"}</span></td>
                        <td className="mono">{e.lista.prazo ? e.lista.prazo.split("-").reverse().join("/") : "—"}{e.vencida && <span className="selo vermelho" style={{ marginLeft: 6 }}>vencida</span>}</td>
                        <td><Empilhada partes={[[e.completa, "var(--verde)", "completas"], [e.andamento, "var(--destaque)", "em andamento"], [e.naoComecou, "var(--linha)", "não começaram"]]} total={e.total} /></td>
                        <td className="mono" style={{ textAlign: "right" }}>{e.completa}/{e.total}</td>
                        <td className="nao-imprimir" style={{ textAlign: "right" }}>{e.faltam.length > 0 && <button type="button" className="link-botao pequeno" onClick={() => alternar(`e-${e.lista.id}`)}>{aberto[`e-${e.lista.id}`] ? "ocultar" : "quem falta"}</button>}</td>
                      </tr>
                    )).flatMap((tr, i) => {
                      const e = d.entregas[i];
                      return aberto[`e-${e.lista.id}`] ? [tr, <tr key={`${e.lista.id}-f`}><td colSpan={5} className="pequeno suave">Faltam: {e.faltam.join(", ")}</td></tr>] : [tr];
                    })}
                  </tbody>
                </table>
                <p className="pequeno suave" style={{ padding: "6px 16px 12px", margin: 0 }}><Legenda cor="var(--verde)" t="completas" /> <Legenda cor="var(--destaque)" t="em andamento" /> <Legenda cor="var(--linha)" t="não começaram" /></p>
              </div>
            )}
          </section>

          {/* 6. erros mais comuns */}
          <section className="cartao sem-padding">
            <div className="cartao-topo"><h2>Erros mais comuns da turma</h2><span className="pequeno suave">dos Relatórios de orientação · para planejar a aula de revisão</span></div>
            {d.erros.length === 0 && <p className="suave pequeno" style={{ padding: "0 16px 14px" }}>Nenhum erro em comum por enquanto.</p>}
            {d.erros.length > 0 && (
              <div className="tabela-caixa">
                <table>
                  <thead><tr><th style={{ textAlign: "right" }}>Alunos</th><th>O que acontece</th><th>Onde</th><th>Orientação</th></tr></thead>
                  <tbody>
                    {d.erros.map((g, i) => (
                      <tr key={i}>
                        <td className="mono" style={{ textAlign: "right", verticalAlign: "top" }}><strong>{g.alunos.length}</strong></td>
                        <td style={{ verticalAlign: "top" }}>
                          <span className={`selo ${g.gravidade === "erro" ? "vermelho" : "ocre"}`} style={{ marginRight: 6 }}>{g.gravidade === "erro" ? "corrigir" : "conferir"}</span>{g.titulo}
                          <button type="button" className="link-botao pequeno nao-imprimir" style={{ display: "block" }} onClick={() => alternar(`r-${i}`)}>{aberto[`r-${i}`] ? "ocultar alunos" : "ver alunos"}</button>
                          {aberto[`r-${i}`] && <span className="pequeno suave">{g.alunos.join(", ")}</span>}
                        </td>
                        <td className="pequeno" style={{ verticalAlign: "top" }}>{g.etapaNome} · {g.item}</td>
                        <td className="pequeno suave" style={{ verticalAlign: "top" }}>{g.orientacao}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 7. atividade */}
          <section className="cartao">
            <h2 style={{ marginTop: 0 }}>Atividade nas últimas 8 semanas</h2>
            <p className="pequeno suave" style={{ margin: "0 0 8px" }}>Lançamentos no Diário e questionários enviados, por semana (de segunda a domingo). Mostra se a turma trabalha ao longo do mês ou só perto do prazo.</p>
            <Colunas dados={d.atividade} />
          </section>

          {/* 9. todos os alunos (para imprimir e exportar) */}
          <section className="cartao sem-padding">
            <div className="cartao-topo"><h2>Todos os alunos</h2><span className="pequeno suave">✓ etapa concluída</span></div>
            <div className="tabela-caixa">
              <table>
                <thead><tr><th>Aluno</th><th style={{ textAlign: "right" }}>Média</th><th style={{ textAlign: "right" }}>Freq.</th>{FUNIL.map(([k, r]) => <th key={k} style={{ textAlign: "center" }} title={r}>{r.slice(0, 1)}</th>)}<th>Última atividade</th></tr></thead>
                <tbody>
                  {d.alunos.map((a) => (
                    <tr key={a.aluno.matricula}>
                      <td>{a.aluno.nome}</td>
                      <td className="mono" style={{ textAlign: "right", color: a.media != null && a.media < MEDIA_MINIMA ? "var(--vermelho)" : undefined }}>{fmtNota(a.media)}</td>
                      <td className="mono" style={{ textAlign: "right", color: a.frequencia != null && a.frequencia < FREQUENCIA_MINIMA ? "var(--vermelho)" : undefined }}>{pctTxt(a.frequencia)}</td>
                      {FUNIL.map(([k]) => <td key={k} style={{ textAlign: "center" }}>{a.etapas[k] ? "✓" : "·"}</td>)}
                      <td className="pequeno">{a.ultima ? new Date(a.ultima).toLocaleDateString("pt-BR") : "nunca"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 8. comparar turmas */}
          {turmas.length > 1 && <CompararTurmas sessao={sessao} turmas={turmas} plano={plano} papel={papel} />}
        </>
      )}
    </div>
  );
}

function CompararTurmas({ sessao, turmas, plano, papel }) {
  const [linhas, setLinhas] = useState(null);
  const [lendo, setLendo] = useState("");
  const comparar = async () => {
    const res = [];
    for (const t of turmas) {
      setLendo(`${t.nome} · ${disciplinaPorId(t.disciplina)?.sigla}`);
      try {
        const x = cache.get(t.chave) || await lerDashboard(sessao, t, plano);
        cache.set(t.chave, x);
        res.push({ t, r: resumoParaComparar(x) });
      } catch (e) { res.push({ t, erro: traduzirErro(e) }); }
    }
    setLinhas(res); setLendo("");
  };
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>Comparar turmas</h2>
        <button type="button" className="botao secundario pequeno nao-imprimir" disabled={!!lendo} onClick={comparar}>{lendo ? `Lendo ${lendo}…` : linhas ? "Atualizar comparação" : `Comparar as ${turmas.length} turmas`}</button>
      </div>
      {!linhas && <p className="pequeno suave" style={{ padding: "0 16px 14px" }}>{papel === "admin" ? "Todas as turmas e disciplinas" : "As suas turmas e disciplinas"} lado a lado, com os mesmos números. A leitura percorre os livros de cada turma e pode levar alguns segundos.</p>}
      {linhas && (
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Turma</th><th style={{ textAlign: "right" }}>Alunos</th><th style={{ textAlign: "right" }}>Ativos</th><th style={{ textAlign: "right" }}>Média</th><th style={{ textAlign: "right" }}>Freq.</th><th style={{ textAlign: "right" }}>No prazo</th><th style={{ textAlign: "right" }}>Em risco</th><th style={{ textAlign: "right" }}>Encerraram</th></tr></thead>
            <tbody>
              {linhas.map(({ t, r, erro }) => (
                <tr key={t.chave}>
                  <td>{t.nome}<span className="pequeno suave" style={{ display: "block" }}>{disciplinaPorId(t.disciplina)?.sigla} · {t.semestre}{t.professorNome ? ` · ${t.professorNome}` : ""}</span></td>
                  {erro ? <td colSpan={7} className="pequeno suave">{erro}</td> : (
                    <>
                      <td className="mono" style={{ textAlign: "right" }}>{r.total}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{r.ativos}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{fmtNota(r.mediaTurma)}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{pctTxt(r.freqMedia)}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{pctTxt(r.entregasNoPrazo)}</td>
                      <td className="mono" style={{ textAlign: "right", color: r.emRisco ? "var(--vermelho)" : undefined }}>{r.emRisco}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{r.encerraram}/{r.total}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Numero({ valor, rotulo, cor, acao }) {
  const conteudo = (<><span className="mono db-num" style={{ color: cor || "var(--destaque)" }}>{valor}</span><span className="pequeno suave">{rotulo}</span></>);
  return acao ? <button type="button" className="db-cartao" onClick={acao} style={{ cursor: "pointer" }}>{conteudo}</button> : <div className="db-cartao">{conteudo}</div>;
}

function Barra({ rotulo, n, total, cor = "var(--destaque)" }) {
  const p = total ? Math.round((n / total) * 100) : 0;
  return (
    <div className="db-barra">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span className="pequeno">{rotulo}</span><span className="mono pequeno">{n}/{total}</span></div>
      <div className="db-trilho" role="img" aria-label={`${rotulo}: ${n} de ${total}`}><div style={{ width: `${p}%`, background: cor }} /></div>
    </div>
  );
}

function Empilhada({ partes, total }) {
  return (
    <div className="db-trilho" role="img" aria-label={partes.map(([v, , r]) => `${v} ${r}`).join(", ")}>
      {partes.map(([v, cor, r]) => v > 0 && <div key={r} title={`${v} ${r}`} style={{ width: `${(v / total) * 100}%`, background: cor }} />)}
    </div>
  );
}

const Legenda = ({ cor, t }) => <span style={{ marginRight: 12, whiteSpace: "nowrap" }}><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: cor, marginRight: 4, verticalAlign: "middle" }} />{t}</span>;

function Colunas({ dados }) {
  const max = Math.max(1, ...dados.map((s) => s.lancamentos + s.entregas));
  return (
    <>
      <div className="db-colunas">
        {dados.map((s, i) => (
          <div key={i} className="db-coluna" title={`${s.lancamentos} lançamento(s), ${s.entregas} questionário(s), ${s.alunos} aluno(s)`}>
            <span className="mono pequeno">{s.lancamentos + s.entregas || ""}</span>
            <div className="db-pilha">
              <div style={{ height: `${(s.entregas / max) * 100}%`, background: "var(--verde)" }} />
              <div style={{ height: `${(s.lancamentos / max) * 100}%`, background: "var(--destaque)" }} />
            </div>
            <span className="pequeno suave">{s.inicio.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</span>
            <span className="pequeno suave">{s.alunos} al.</span>
          </div>
        ))}
      </div>
      <p className="pequeno suave" style={{ margin: "6px 0 0" }}><Legenda cor="var(--destaque)" t="lançamentos" /> <Legenda cor="var(--verde)" t="questionários enviados" /> · "al." = alunos que trabalharam na semana</p>
    </>
  );
}
