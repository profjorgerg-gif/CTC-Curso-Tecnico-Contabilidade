// Notas: quadro do professor (na página da turma) e "Minhas notas" do aluno.
// Regras do PPC (seção VIII): média ≥ 6,0, frequência ≥ 75%, mínimo de instrumentos
// pelo número de aulas semanais e recuperação paralela para cada instrumento.
import { useEffect, useMemo, useState } from "react";
import { traduzirErro } from "../lib/sessao";
import { useTurmas } from "../lib/useTurmas";
import { disciplinaPorId } from "../dados/disciplinas";
import { praticasDo } from "../dados/praticas";
import { notasDasAtividades } from "../lib/atividadesModulos";
import { configFrequencia, fmtTempo, lerConferencia, lerFrequenciaAluno, lerFrequenciaDaTurma, minutosDaMeta, percentual, salvarConferencia } from "../lib/frequencia";
import ConferenciaFrequencia from "../componentes/ConferenciaFrequencia";
import {
  csvDasNotas, excluirAvaliacao, fmtNota, FONTE_PPC, FREQUENCIA_MINIMA, lerBoletim, lerNotasDaTurma, MEDIA_MINIMA, mediaDoAluno,
  minimoDeInstrumentos, notaFinal, pendentesDoAluno, novoIdAvaliacao, publicarBoletins, salvarConfigAvaliacao, salvarNotas, situacao,
} from "../lib/notas";

const caixaNota = { width: 64, textAlign: "right", minHeight: 32, padding: "2px 6px" };

// ---------------- professor ----------------
export function NotasDaTurma({ turma, alunos, aoSalvarTurma }) {
  const [avaliacoes, setAvaliacoes] = useState(null);
  const [frequencias, setFrequencias] = useState({});
  const [alterado, setAlterado] = useState(false);
  const [msg, setMsg] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const [nova, setNova] = useState(null);
  const cfg = turma.avaliacao || {};
  const [aulas, setAulas] = useState(cfg.aulasSemanais || "");
  // frequência automática pelo tempo de uso (Lote 3): tempos dos alunos, conferência e meta
  const [tempos, setTempos] = useState({});
  const [conf, setConf] = useState({ modo: "automatica", ajustes: {} });
  const [cfgF, setCfgF] = useState(() => configFrequencia(turma));

  const carregar = () => Promise.all([lerNotasDaTurma(turma), lerConferencia(turma).catch(() => null), lerFrequenciaDaTurma(turma, alunos).catch(() => ({}))])
    .then(([r, c, t]) => {
      setAvaliacoes(r.avaliacoes); setFrequencias(r.frequencias); setTempos(t); setAlterado(false);
      // turma que já tinha frequência digitada antes da automática continua manual até o professor mudar
      setConf(c || { modo: r.temFrequenciaLancada ? "manual" : "automatica", ajustes: {} });
    })
    .catch((e) => setMsg({ tipo: "erro", texto: traduzirErro(e) }));
  useEffect(() => { carregar(); }, [turma.chave || turma.id]);
  const automatica = conf.modo !== "manual";
  const cfgNum = { ch: Number(cfgF.ch) || 0, minHora: Number(cfgF.minHora) || 60, meta: Number(cfgF.meta) || 100 };
  const freqAuto = useMemo(() => Object.fromEntries(alunos.map((a) => {
    const aj = Math.round(Number(conf.ajustes?.[a.matricula]?.horas || 0) * 60);
    return [a.matricula, percentual((tempos[a.matricula]?.minutos || 0) + aj, cfgNum)];
  })), [alunos, tempos, conf.ajustes, cfgNum.ch, cfgNum.minHora, cfgNum.meta]);
  const freqVale = automatica ? freqAuto : frequencias;
  const mudarConf = (mud) => { setConf((c) => ({ ...c, ...mud })); setAlterado(true); };
  const mudarCfgF = (mud) => { setCfgF((c) => ({ ...c, ...mud })); setAlterado(true); };

  const mudarNota = (avId, m, campo, v) => {
    setAvaliacoes((lista) => lista.map((av) => (av.id !== avId ? av : { ...av, notas: { ...av.notas, [m]: { ...av.notas?.[m], [campo]: v === "" ? null : v } } })));
    setAlterado(true);
  };
  const mudarAv = (avId, campo, v) => { setAvaliacoes((lista) => lista.map((av) => (av.id === avId ? { ...av, [campo]: v } : av))); setAlterado(true); };

  const conferir = () => {
    for (const av of avaliacoes) {
      for (const n of Object.values(av.notas || {})) {
        for (const v of [n?.nota, n?.rec]) if (v != null && v !== "" && !(Number(v) >= 0 && Number(v) <= 10)) return `Em "${av.titulo}": as notas vão de 0 a 10.`;
      }
    }
    if (automatica && Object.values(conf.ajustes || {}).some((a) => Number(a.horas) && !String(a.motivo || "").trim())) return "Informe o motivo de cada ajuste de frequência.";
    if (automatica && !(Number(cfgF.ch) > 0)) return "Informe a carga horária da disciplina (Conferência da frequência).";
    for (const v of Object.values(frequencias)) if (v != null && v !== "" && !(Number(v) >= 0 && Number(v) <= 100)) return "A frequência vai de 0 a 100%.";
    return "";
  };
  const limpar = (av) => ({
    ...av, peso: Number(av.peso) || 1,
    notas: Object.fromEntries(Object.entries(av.notas || {}).map(([m, n]) => [m, {
      nota: n?.nota === "" || n?.nota == null ? null : Number(n.nota), rec: n?.rec === "" || n?.rec == null ? null : Number(n.rec),
    }])),
  });
  const salvar = async (publicar) => {
    const erro = conferir();
    if (erro) return setMsg({ tipo: "erro", texto: erro });
    setOcupado(true); setMsg({});
    try {
      const limpas = avaliacoes.map(limpar);
      const freq = Object.fromEntries(Object.entries(freqVale).filter(([, v]) => v !== "" && v != null).map(([m, v]) => [m, Number(v)]));
      await salvarNotas(turma, limpas, freq);
      const ajustes = Object.fromEntries(Object.entries(conf.ajustes || {}).filter(([, x]) => Number(x?.horas)).map(([m, x]) => [m, { horas: Number(x.horas), motivo: String(x.motivo || "").trim() }]));
      await salvarConferencia(turma, { modo: conf.modo || "automatica", ajustes, confirmada: !!conf.confirmada, confirmadaEm: conf.confirmadaEm || null });
      const cfgAntes = configFrequencia(turma);
      const mudouFreq = cfgNum.ch !== cfgAntes.ch || cfgNum.minHora !== cfgAntes.minHora || cfgNum.meta !== cfgAntes.meta;
      if (Number(aulas || 0) !== Number(cfg.aulasSemanais || 0) || mudouFreq) {
        await salvarConfigAvaliacao(turma, { ...cfg, aulasSemanais: Number(aulas) || null, frequencia: cfgNum });
        await aoSalvarTurma?.();
      }
      // frequência automática é acumulada: no meio do semestre ela vai ao boletim só como "tempo de estudo" (cartão do aluno)
      if (publicar) await publicarBoletins(turma, alunos, limpas, automatica && !encerrado ? {} : freq);
      setMsg({ texto: publicar ? `Notas salvas e publicadas: os alunos veem ${limpas.filter((a) => a.publicada).length} avaliação(ões) em "Minhas notas".` : "Notas salvas." });
      await carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
    setOcupado(false);
  };
  const encerrar = async (valor) => {
    if (valor) {
      // pendências antes de encerrar: nota em branco passa a valer 0 e frequência em branco impede a aprovação
      const lim = (avaliacoes || []).map(limpar);
      const semNota = alunos.map((a) => [a, pendentesDoAluno(lim, a.matricula)]).filter(([, p]) => p.length);
      const semFreq = automatica ? [] : alunos.filter((a) => frequencias[a.matricula] == null || frequencias[a.matricula] === "");
      const abaixo = automatica ? alunos.filter((a) => freqAuto[a.matricula] != null && freqAuto[a.matricula] < FREQUENCIA_MINIMA) : [];
      const linhas = [
        ...semNota.slice(0, 8).map(([a, p]) => `• ${a.nome}: sem nota em ${p.map((x) => x.titulo).join(", ")}`),
        ...(semNota.length > 8 ? [`• … e mais ${semNota.length - 8} aluno(s) com nota em branco`] : []),
        ...(semFreq.length ? [`• Frequência não lançada: ${semFreq.length} aluno(s)`] : []),
        ...(automatica && !conf.confirmada ? ["• Frequência automática ainda não confirmada (Conferência da frequência)"] : []),
        ...(abaixo.length ? [`• Abaixo de ${FREQUENCIA_MINIMA}% de frequência: ${abaixo.length} aluno(s)`] : []),
      ];
      const aviso = linhas.length ? `\n\nPendências:\n${linhas.join("\n")}\n\nAo encerrar, a nota em branco vale 0 e quem estiver sem frequência lançada não aparece como aprovado.` : "";
      if (alterado && !window.confirm("Há alterações nas notas que ainda não foram salvas. Salve antes de encerrar. Encerrar mesmo assim?")) return;
      if (!window.confirm(`Encerrar o semestre? A situação de cada aluno passa a ser Aprovado ou Reprovado (média ≥ 6,0 e frequência ≥ 75%).${aviso}\n\nDepois, clique em "Salvar e publicar" para os alunos verem.`)) return;
    }
    try { await salvarConfigAvaliacao(turma, { ...cfg, semestreEncerrado: valor }); await aoSalvarTurma?.(); } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  const incluir = () => {
    if (!nova?.titulo?.trim()) return;
    setAvaliacoes((l) => [...l, { id: novoIdAvaliacao(), titulo: nova.titulo.trim(), tipo: "manual", peso: Number(nova.peso) || 1, publicada: false, ordem: Date.now(), notas: {} }]);
    setNova(null); setAlterado(true);
  };
  // instrumento automático "Atividades dos módulos" (revisão da CB, 09/12/2026): nota = exercícios de
  // fixação concluídos sem ver a resposta ÷ exercícios da disciplina × 10; "Atualizar" recalcula
  const idAtividades = `atividades_${turma.disciplina || "cb"}`;
  const temAtividades = !!praticasDo(turma.disciplina || "cb", 1).length;
  const calcularAtividades = async (av) => {
    setOcupado(true); setMsg({});
    try {
      const r = await notasDasAtividades(alunos, turma.disciplina || "cb");
      const notas = Object.fromEntries(alunos.map((a) => [a.matricula, { nota: r[a.matricula]?.nota ?? 0, rec: av?.notas?.[a.matricula]?.rec ?? null }]));
      const base = av || { id: idAtividades, titulo: "Atividades dos módulos", tipo: "atividades", peso: 1, publicada: false, ordem: Date.now() };
      setAvaliacoes((l) => (av ? l.map((x) => (x.id === av.id ? { ...x, notas } : x)) : [...l, { ...base, notas }]));
      setAlterado(true);
      setMsg({ texto: `Notas das atividades ${av ? "atualizadas" : "calculadas"}. Clique em "Salvar" para gravar.` });
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
    setOcupado(false);
  };
  const excluir = async (av) => {
    if (!window.confirm(`Excluir a avaliação "${av.titulo}" e as notas dela?`)) return;
    try {
      await excluirAvaliacao(turma, av);
      setAvaliacoes((l) => l.filter((x) => x.id !== av.id));
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  const baixarCsv = () => {
    const blob = new Blob(["﻿" + csvDasNotas(turma, alunos, avaliacoes.map(limpar), freqVale)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `Notas-${turma.nome.replace(/[^\w-]+/g, "_")}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  };

  const minimo = minimoDeInstrumentos(aulas);
  const instrumentos = avaliacoes?.length || 0;
  const comRecuperacao = (avaliacoes || []).filter((av) => av.recuperacaoListaId || Object.values(av.notas || {}).some((n) => n?.rec != null && n?.rec !== "")).length;
  const encerrado = !!cfg.semestreEncerrado;

  return (
    <section className="cartao">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <h2>Notas da turma</h2>
          <span className="pequeno suave">Média mínima {fmtNota(MEDIA_MINIMA)} e frequência mínima {FREQUENCIA_MINIMA}% (PPC, seção VIII). Vale a maior nota entre o instrumento e a sua recuperação. A nota em branco fica pendente e não entra na média até o encerramento do semestre; depois, vale 0.</span>
        </div>
        <span className={`selo ${encerrado ? "verde" : "cinza"}`}>{encerrado ? "Semestre encerrado" : "Semestre em andamento"}</span>
      </div>

      <div className="linha-form" style={{ alignItems: "flex-end" }}>
        <div className="campo" style={{ flex: "0 1 170px" }}>
          <label htmlFor="nt-aulas">Aulas semanais</label>
          <input id="nt-aulas" type="number" min="1" max="10" className="mono" value={aulas} onChange={(e) => { setAulas(e.target.value); setAlterado(true); }} />
        </div>
        <div className="pequeno" style={{ flex: "1 1 360px", display: "flex", flexDirection: "column", gap: 4 }}>
          {minimo == null
            ? <span className="suave">Informe as aulas semanais para o CTC conferir o número mínimo de instrumentos.</span>
            : <span>Instrumentos avaliativos: <strong>{instrumentos}</strong> de no mínimo <strong>{minimo}</strong>{instrumentos < minimo && <span style={{ color: "var(--ocre)" }}> — faltam {minimo - instrumentos}</span>}</span>}
          <span>Instrumentos com recuperação paralela: <strong>{comRecuperacao}</strong> de {instrumentos}{comRecuperacao < instrumentos && instrumentos > 0 && <span className="suave"> (o PPC pede recuperação para cada instrumento)</span>}</span>
        </div>
      </div>

      {!avaliacoes && <p className="suave pequeno">Carregando…</p>}
      {avaliacoes && (
        <div className="tabela-caixa">
          <table>
            <thead>
              <tr>
                <th>Aluno</th>
                {avaliacoes.map((av) => (
                  <th key={av.id} style={{ minWidth: 150, verticalAlign: "top" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span>{av.titulo}</span>
                      <span className="pequeno suave" style={{ fontWeight: 400 }}>{av.tipo === "lista" ? "lista avaliativa" : av.tipo === "atividades" ? "automática: exercícios dos módulos" : "avaliação manual"}</span>
                      {av.tipo === "atividades" && <button type="button" className="botao secundario pequeno" style={{ alignSelf: "flex-start" }} disabled={ocupado} onClick={() => calcularAtividades(av)} title="Recalcula pelos exercícios que os alunos concluíram até agora">Atualizar</button>}
                      <label className="pequeno" style={{ fontWeight: 400, display: "flex", gap: 6, alignItems: "center" }}>
                        peso <input aria-label={`Peso de ${av.titulo}`} type="number" min="0.5" step="0.5" className="mono" value={av.peso ?? 1} onChange={(e) => mudarAv(av.id, "peso", e.target.value)} style={{ ...caixaNota, width: 56 }} />
                      </label>
                      <label className="pequeno" style={{ fontWeight: 400, display: "flex", gap: 6, alignItems: "center" }}>
                        <input type="checkbox" style={{ minHeight: 0 }} checked={!!av.publicada} onChange={(e) => mudarAv(av.id, "publicada", e.target.checked)} /> publicar
                      </label>
                      <button type="button" className="botao perigo pequeno" style={{ alignSelf: "flex-start" }} onClick={() => excluir(av)}>Excluir</button>
                    </div>
                  </th>
                ))}
                <th style={{ textAlign: "right" }}>Média</th>
                <th>Frequência (%)<span className="pequeno suave" style={{ display: "block", fontWeight: 400 }}>{automatica ? "automática: tempo de uso" : "digitada"}</span></th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {alunos.length === 0 && <tr><td colSpan={avaliacoes.length + 4} className="suave">Nenhum aluno na turma.</td></tr>}
              {alunos.map((a) => {
                const media = mediaDoAluno(avaliacoes.map(limpar), a.matricula, encerrado);
                const pend = encerrado ? 0 : pendentesDoAluno(avaliacoes.map(limpar), a.matricula).length;
                const sit = situacao(media, automatica && !encerrado ? null : freqVale[a.matricula], encerrado);
                return (
                  <tr key={a.matricula}>
                    <td>{a.nome}<span className="pequeno suave mono" style={{ display: "block" }}>{a.matricula}</span></td>
                    {avaliacoes.map((av) => {
                      const n = av.notas?.[a.matricula] || {};
                      const fin = notaFinal(limpar({ notas: { x: n } }).notas.x);
                      const daLista = av.tipo === "lista" || av.tipo === "atividades";
                      return (
                        <td key={av.id}>
                          <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
                            <input aria-label={`${av.titulo} — nota de ${a.nome}`} title={av.tipo === "atividades" ? "Exercícios dos módulos concluídos sem ver a resposta ÷ total × 10" : daLista ? "Calculada pela lista (acertos ÷ total × 10)" : "Nota"} type="number" min="0" max="10" step="0.1" className="mono"
                              value={n.nota ?? ""} readOnly={daLista} onChange={(e) => mudarNota(av.id, a.matricula, "nota", e.target.value)} style={caixaNota} />
                            <input aria-label={`${av.titulo} — recuperação de ${a.nome}`} title={av.recuperacaoListaId ? "Calculada pela lista de recuperação" : "Recuperação paralela"} placeholder="rec." type="number" min="0" max="10" step="0.1" className="mono"
                              value={n.rec ?? ""} readOnly={!!av.recuperacaoListaId} onChange={(e) => mudarNota(av.id, a.matricula, "rec", e.target.value)} style={caixaNota} />
                          </div>
                          {fin != null && fin < MEDIA_MINIMA && <span className="pequeno" style={{ color: "var(--ocre)" }}>abaixo da média</span>}
                          {fin == null && <span className="pequeno suave">{encerrado ? "em branco: vale 0" : "pendente"}</span>}
                        </td>
                      );
                    })}
                    <td className="mono" style={{ textAlign: "right", fontWeight: 600 }}>{fmtNota(media)}{pend > 0 && <span className="pequeno suave" style={{ display: "block", fontWeight: 400 }} title="Instrumentos sem nota não entram na média até o encerramento do semestre">{pend} pendente{pend > 1 ? "s" : ""}</span>}</td>
                    <td>
                      {automatica ? (
                        <span className="mono" title="Tempo de uso do CTC na disciplina ÷ meta de horas (veja a Conferência da frequência)">
                          <strong style={{ color: freqAuto[a.matricula] != null && freqAuto[a.matricula] < FREQUENCIA_MINIMA ? "var(--ocre)" : undefined }}>{freqAuto[a.matricula] == null ? "—" : `${String(freqAuto[a.matricula]).replace(".", ",")}%`}</strong>
                          <span className="pequeno suave" style={{ display: "block" }}>{fmtTempo(tempos[a.matricula]?.minutos || 0)} de uso</span>
                        </span>
                      ) : (
                        <input aria-label={`Frequência de ${a.nome}`} type="number" min="0" max="100" className="mono" value={frequencias[a.matricula] ?? ""}
                          onChange={(e) => { setFrequencias({ ...frequencias, [a.matricula]: e.target.value }); setAlterado(true); }} style={caixaNota} />
                      )}
                    </td>
                    <td><span className={`selo ${sit.selo}`}>{sit.texto}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {avaliacoes && (
        <div className="pequeno" style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <span>Frequência:</span>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="radio" name={`fq-modo-${turma.chave || turma.id}`} style={{ minHeight: 0 }} checked={automatica} onChange={() => mudarConf({ modo: "automatica" })} /> automática, pelo tempo de uso do CTC</label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="radio" name={`fq-modo-${turma.chave || turma.id}`} style={{ minHeight: 0 }} checked={!automatica} onChange={() => mudarConf({ modo: "manual" })} /> digitada pelo professor</label>
        </div>
      )}
      {avaliacoes && automatica && (
        <ConferenciaFrequencia turma={turma} alunos={alunos} tempos={tempos} conf={conf} mudarConf={mudarConf} cfg={cfgF} mudarCfg={mudarCfgF} calc={freqAuto} encerrado={encerrado} />
      )}

      {nova ? (
        <div className="linha-form" style={{ alignItems: "flex-end" }}>
          <div className="campo" style={{ flex: "1 1 260px" }}>
            <label htmlFor="nt-tit">Nova avaliação (prova, seminário, trabalho…)</label>
            <input id="nt-tit" value={nova.titulo} onChange={(e) => setNova({ ...nova, titulo: e.target.value })} maxLength={50} placeholder="Ex.: Prova 1 — Balanço Patrimonial" />
          </div>
          <div className="campo" style={{ flex: "0 1 110px" }}>
            <label htmlFor="nt-peso">Peso</label>
            <input id="nt-peso" type="number" min="0.5" step="0.5" className="mono" value={nova.peso} onChange={(e) => setNova({ ...nova, peso: e.target.value })} />
          </div>
          <button type="button" className="botao" onClick={incluir}>Incluir</button>
          <button type="button" className="botao secundario" onClick={() => setNova(null)}>Cancelar</button>
        </div>
      ) : (
        <p className="pequeno suave" style={{ margin: 0 }}>As listas avaliativas entram aqui quando você clica em "Fechar e lançar notas" no quadro de exercícios. Avaliações feitas fora do CTC entram como avaliação manual. A nota automática "Atividades dos módulos" vem dos exercícios de fixação concluídos sem ver a resposta (botão "Atualizar" para recalcular).</p>
      )}

      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {!nova && <button type="button" className="botao secundario" onClick={() => setNova({ titulo: "", peso: 1 })}>+ Avaliação manual</button>}
        {!nova && temAtividades && avaliacoes && !avaliacoes.some((a) => a.tipo === "atividades") && <button type="button" className="botao secundario" disabled={ocupado} onClick={() => calcularAtividades(null)} title="Nota automática pelos exercícios de fixação dos módulos">+ Atividades dos módulos</button>}
        <button type="button" className="botao secundario" disabled={ocupado || !avaliacoes} onClick={() => salvar(false)}>Salvar</button>
        <button type="button" className="botao" disabled={ocupado || !avaliacoes} onClick={() => salvar(true)}>{ocupado ? "Gravando…" : "Salvar e publicar para os alunos"}</button>
        <button type="button" className="botao secundario" disabled={!avaliacoes?.length} onClick={baixarCsv}>Exportar .csv</button>
        <button type="button" className="botao secundario" style={{ marginLeft: "auto" }} onClick={() => encerrar(!encerrado)}>{encerrado ? "Reabrir o semestre" : "Encerrar o semestre"}</button>
        {alterado && <span className="pequeno" style={{ color: "var(--ocre)" }}>Há alterações não salvas.</span>}
      </div>
      <p className="pequeno suave" style={{ margin: 0 }}>Os alunos só veem as avaliações marcadas em "publicar", depois de "Salvar e publicar".</p>
    </section>
  );
}

// ---------------- aluno ----------------
export default function MinhasNotas({ sessao }) {
  const { turmas, carregando, erro } = useTurmas(sessao);
  const matricula = sessao.perfil?.matricula;
  return (
    <>
      <div>
        <h1>Minhas notas</h1>
        <p className="suave" style={{ maxWidth: 760 }}>
          As notas que o professor publicou em cada turma. Para aprovação: média igual ou superior a {fmtNota(MEDIA_MINIMA)} e frequência igual ou superior a {FREQUENCIA_MINIMA}%.
          Em cada avaliação vale a maior nota entre a original e a da recuperação paralela.
        </p>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {!carregando && turmas.length === 0 && <div className="aviso atencao">Você ainda não está em nenhuma turma.</div>}
      {turmas.map((t) => <BoletimDaTurma key={t.chave} turma={t} matricula={matricula} />)}
      <p className="pequeno suave">Fonte das regras: {FONTE_PPC}</p>
    </>
  );
}

// tempo de estudo do aluno na disciplina (frequência automática): o que já foi registrado
function TempoDeEstudo({ turma, matricula }) {
  const [t, setT] = useState(undefined);
  useEffect(() => { lerFrequenciaAluno(turma.turmaReal?.id || turma.id, matricula, turma.disciplina).then(setT).catch(() => setT(null)); }, [turma.chave, matricula]);
  if (t === undefined) return null;
  const cfg = configFrequencia(turma);
  const pct = percentual(t?.minutos || 0, cfg);
  if (pct == null) return null;
  const falta = Math.max(0, Math.ceil(minutosDaMeta(cfg) * FREQUENCIA_MINIMA / 100) - (t?.minutos || 0));
  return (
    <div style={{ padding: "4px 18px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
      <div className="pequeno" style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span><strong>Tempo de estudo no CTC:</strong> <span className="mono">{fmtTempo(t?.minutos || 0)}</span> de <span className="mono">{fmtTempo(minutosDaMeta(cfg))}</span></span>
        <span className="mono" style={{ fontWeight: 600, color: pct < FREQUENCIA_MINIMA ? "var(--ocre)" : undefined }}>{String(pct).replace(".", ",")}%</span>
      </div>
      <div className="barra-freq" role="img" aria-label={`Frequência ${pct}%, mínimo ${FREQUENCIA_MINIMA}%`}>
        <div className="barra-freq-cheia" style={{ width: `${pct}%` }} />
        <div className="barra-freq-minimo" style={{ left: `${FREQUENCIA_MINIMA}%` }} title={`Mínimo: ${FREQUENCIA_MINIMA}%`} />
      </div>
      <span className="pequeno suave">{falta > 0
        ? `Faltam ${fmtTempo(falta)} de uso para chegar a ${FREQUENCIA_MINIMA}%. O tempo conta enquanto você estuda esta disciplina no CTC (a marca ⏱ no topo mostra onde está contando).`
        : `Você já passou de ${FREQUENCIA_MINIMA}% de frequência nesta disciplina.`} A frequência final é conferida pelo professor.</span>
    </div>
  );
}

function BoletimDaTurma({ turma, matricula }) {
  const [b, setB] = useState(undefined);
  const [erro, setErro] = useState("");
  useEffect(() => { lerBoletim(turma, matricula).then(setB).catch((e) => setErro(traduzirErro(e))); }, [turma.id, matricula]);
  const sit = useMemo(() => (b?.itens ? situacao(b.media, b.frequencia, b.encerrado) : null), [b]);
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>{turma.nome} <span className="pequeno suave">· {disciplinaPorId(turma.disciplina)?.sigla} · {turma.semestre}</span></h2>
        {sit && <span className={`selo ${sit.selo}`}>{sit.texto}</span>}
      </div>
      {erro && <div className="aviso erro" style={{ margin: 16 }}>{erro}</div>}
      {matricula && !/^TESTE-/.test(matricula) && <TempoDeEstudo turma={turma} matricula={matricula} />}
      {b === undefined && !erro && <p className="suave pequeno" style={{ padding: "8px 18px" }}>Carregando…</p>}
      {b !== undefined && !b?.itens?.length && !erro && <p className="suave pequeno" style={{ padding: "8px 18px 16px" }}>Nenhuma nota publicada ainda.</p>}
      {b?.itens?.length > 0 && (
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Avaliação</th><th style={{ textAlign: "right" }}>Peso</th><th style={{ textAlign: "right" }}>Nota</th><th style={{ textAlign: "right" }}>Recuperação</th><th style={{ textAlign: "right" }}>Nota que vale</th></tr></thead>
            <tbody>
              {b.itens.map((i) => (
                <tr key={i.id}>
                  <td>{i.titulo}</td>
                  <td className="mono" style={{ textAlign: "right" }}>{i.peso}</td>
                  <td className="mono" style={{ textAlign: "right" }}>{fmtNota(i.nota)}</td>
                  <td className="mono" style={{ textAlign: "right" }}>{fmtNota(i.rec)}</td>
                  <td className="mono" style={{ textAlign: "right", fontWeight: 600, color: i.final != null && i.final < MEDIA_MINIMA ? "var(--ocre)" : undefined }}>{fmtNota(i.final)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={4}><strong>Média{b.encerrado ? " final" : " parcial"}</strong></td><td className="mono" style={{ textAlign: "right" }}><strong>{fmtNota(b.media)}</strong></td></tr>
              <tr><td colSpan={4}>Frequência</td><td className="mono" style={{ textAlign: "right" }}>{b.frequencia == null ? "—" : `${b.frequencia}%`}</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
