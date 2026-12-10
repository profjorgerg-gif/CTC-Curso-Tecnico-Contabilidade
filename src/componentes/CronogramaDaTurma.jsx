// Cronograma da turma (protótipo de 10/12/2026): módulos e instrumentos distribuídos nas semanas do
// semestre, conferência com o PPC, calendário semana a semana e impressão. Ver src/lib/cronograma.js.
import { useEffect, useMemo, useState } from "react";
import { disciplinaPorId } from "../dados/disciplinas";
import { listasDaTurma } from "../lib/exercicios";
import { minimoDeInstrumentos } from "../lib/notas";
import { cabecalhoDaEscola } from "../lib/planos";
import { traduzirErro } from "../lib/sessao";
import { dataBR } from "../lib/contabil";
import {
  calendario, conferirCronograma, cronogramaSugerido, imprimirCronograma, instrumentosSugeridos,
  mesmoCronograma, modulosNasSemanas, salvarCronograma, semanasDoSemestre, semanasSugeridas,
} from "../lib/cronograma";

const curta = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "—");
const fmtSem = (w) => String(w).replace(".", ",");

export default function CronogramaDaTurma({ turma, aoSalvar }) {
  const disc = disciplinaPorId(turma.disciplina);
  const total = disc?.modulos?.length || 0;
  const salvo = turma.avaliacao?.cronograma || null;
  const aulas = turma.avaliacao?.aulasSemanais;
  const [c, setC] = useState(salvo);
  const [listas, setListas] = useState([]);
  const [msg, setMsg] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [comEscola, setComEscola] = useState(false);
  const [verCal, setVerCal] = useState(true);
  useEffect(() => { listasDaTurma(turma, false).then(setListas).catch(() => setListas([])); }, [turma.chave]);

  const uteis = useMemo(() => (c ? semanasDoSemestre(c).filter((s) => s.util).length : 0), [c]);
  const mods = useMemo(() => (c ? modulosNasSemanas(c, total) : []), [c, total]);
  const cal = useMemo(() => (c ? calendario(c, turma.disciplina, listas) : []), [c, listas, turma.disciplina]);
  const avisos = useMemo(() => (c ? conferirCronograma(c, total, aulas) : []), [c, total, aulas]);
  const usadas = (c?.semanas || []).reduce((s, w) => s + (Number(w) || 0), 0);
  const minimo = minimoDeInstrumentos(aulas);
  const mudou = !mesmoCronograma(c, salvo);

  if (!total) return null;
  const muda = (campo, valor) => setC({ ...c, [campo]: valor });
  const mudaLinha = (campo, i, k, v) => setC({ ...c, [campo]: c[campo].map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const redistribuir = () => {
    if (c?.instrumentos?.length && !window.confirm("Refazer a distribuição dos módulos e as datas dos instrumentos? Os títulos e as datas que o senhor ajustou serão substituídos (só depois de Salvar).")) return;
    const base = c || cronogramaSugerido(turma);
    const n = semanasDoSemestre(base).filter((s) => s.util).length;
    const x = { ...base, semanas: semanasSugeridas(turma.disciplina, n, total) };
    setC({ ...x, instrumentos: instrumentosSugeridos(x, total, aulas) });
  };
  const salvar = async () => {
    setSalvando(true); setMsg({});
    try {
      const limpo = await salvarCronograma(turma, c);
      setC(limpo);
      setMsg({ texto: "Cronograma salvo. Os alunos já veem a semana atual no Início, e as datas entram nos planos de ensino." });
      aoSalvar?.();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
    setSalvando(false);
  };
  const imprimir = () => {
    try { imprimirCronograma(turma, c, listas, { cabecalhoEscola: comEscola }, comEscola ? cabecalhoDaEscola() : ""); }
    catch (e) { setMsg({ tipo: "erro", texto: e.message }); }
  };

  return (
    <section className="cartao" aria-labelledby="crono-titulo">
      <div className="cartao-topo" style={{ padding: 0, border: 0 }}>
        <h2 id="crono-titulo">Cronograma da turma</h2>
        {salvo ? <span className="selo verde">salvo{salvo.atualizadoEm ? ` em ${dataBR(salvo.atualizadoEm.slice(0, 10))}` : ""}</span> : <span className="selo cinza">ainda não montado</span>}
      </div>
      <p className="pequeno suave" style={{ margin: 0 }}>
        Sem horário de aula: o cronograma diz qual módulo estudar em cada semana e quando vence cada avaliação.
        Os alunos veem no Início o módulo da semana e as próximas datas; as datas entram nos planos de ensino.
      </p>

      {!c && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button className="botao" onClick={() => setC(cronogramaSugerido(turma))}>Montar o cronograma sugerido</button>
          <span className="pequeno suave">Os {total} módulos e {minimo || 4} instrumentos distribuídos no semestre {turma.semestre}. O senhor ajusta tudo antes de salvar.</span>
        </div>
      )}

      {c && (
        <>
          <h3 className="pequeno" style={{ margin: "4px 0 0", color: "var(--destaque)" }}>1. Período</h3>
          <div className="linha-form">
            <div className="campo" style={{ flex: "0 1 180px" }}>
              <label htmlFor="cr-ini">Início do semestre</label>
              <input id="cr-ini" type="date" value={c.inicio} onChange={(e) => muda("inicio", e.target.value)} />
            </div>
            <div className="campo" style={{ flex: "0 1 180px" }}>
              <label htmlFor="cr-fim">Fim do semestre</label>
              <input id="cr-fim" type="date" value={c.fim} onChange={(e) => muda("fim", e.target.value)} />
            </div>
            <div className="campo" style={{ flex: "1 1 220px", justifyContent: "flex-end" }}>
              <span className="pequeno suave">{uteis} semanas com atividade · a última fica para o fechamento (recuperações finais e conferência da frequência)</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span className="pequeno">Pausas (recesso, semanas sem atividade)</span>
            {(c.pausas || []).map((p, i) => (
              <div key={i} className="linha-form" style={{ alignItems: "flex-end" }}>
                <div className="campo" style={{ flex: "0 1 170px" }}><label htmlFor={`cr-pde-${i}`}>De</label><input id={`cr-pde-${i}`} type="date" value={p.de} onChange={(e) => mudaLinha("pausas", i, "de", e.target.value)} /></div>
                <div className="campo" style={{ flex: "0 1 170px" }}><label htmlFor={`cr-pate-${i}`}>Até</label><input id={`cr-pate-${i}`} type="date" value={p.ate} onChange={(e) => mudaLinha("pausas", i, "ate", e.target.value)} /></div>
                <div className="campo" style={{ flex: "1 1 200px" }}><label htmlFor={`cr-pmot-${i}`}>Motivo</label><input id={`cr-pmot-${i}`} value={p.motivo} placeholder="ex.: recesso escolar" onChange={(e) => mudaLinha("pausas", i, "motivo", e.target.value)} /></div>
                <button className="botao secundario pequeno" onClick={() => muda("pausas", c.pausas.filter((_, j) => j !== i))}>Retirar</button>
              </div>
            ))}
            <div><button className="botao secundario pequeno" onClick={() => muda("pausas", [...(c.pausas || []), { de: "", ate: "", motivo: "" }])}>+ Adicionar pausa</button></div>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <h3 className="pequeno" style={{ margin: "6px 0 0", color: "var(--destaque)", flex: 1 }}>2. Módulos</h3>
            <button className="botao secundario pequeno" onClick={redistribuir}>Distribuir automaticamente</button>
          </div>
          <div className="tabela-caixa">
            <table>
              <thead><tr><th style={{ width: 40 }}>Nº</th><th>Módulo</th><th style={{ width: 110 }}>Semanas</th><th style={{ width: 150 }}>Período previsto</th></tr></thead>
              <tbody>
                {disc.modulos.map((nome, i) => (
                  <tr key={i}>
                    <td className="mono">{i + 1}</td>
                    <td>{nome}</td>
                    <td><input type="number" min="0" max="10" step="0.5" aria-label={`Semanas do módulo ${i + 1}`} value={c.semanas?.[i] ?? 1} style={{ width: 70 }}
                      onChange={(e) => muda("semanas", Array.from({ length: total }, (_, j) => (j === i ? e.target.value : c.semanas?.[j] ?? 1)))} /></td>
                    <td className={`mono ${mods[i]?.passa ? "crono-fora" : ""}`}>{mods[i]?.de ? `${curta(mods[i].de)} a ${curta(mods[i].ate)}` : "fora do semestre"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <span className="pequeno suave">Usadas {fmtSem(usadas)} de {uteis} semanas. Meia semana (0,5) põe dois módulos na mesma semana.</span>

          <h3 className="pequeno" style={{ margin: "6px 0 0", color: "var(--destaque)" }}>3. Instrumentos de avaliação e recuperações paralelas</h3>
          <span className="pequeno suave">{minimo ? `Mínimo do PPC: ${minimo} instrumentos (${aulas} aula(s) semanal(is)), cada um com a sua recuperação paralela.` : "Informe as aulas semanais em Notas para o CTC conferir o mínimo de instrumentos do PPC."} As listas avaliativas com prazo aparecem no calendário automaticamente.</span>
          <div className="tabela-caixa">
            <table>
              <thead><tr><th>Instrumento</th><th style={{ width: 150 }}>Módulos</th><th style={{ width: 160 }}>Data (prazo)</th><th style={{ width: 160 }}>Recuperação paralela</th><th></th></tr></thead>
              <tbody>
                {(c.instrumentos || []).map((it, i) => (
                  <tr key={it.id || i}>
                    <td><input aria-label={`Título do instrumento ${i + 1}`} value={it.titulo} onChange={(e) => mudaLinha("instrumentos", i, "titulo", e.target.value)} style={{ width: "100%" }} /></td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <input type="number" min="1" max={total} aria-label={`Primeiro módulo do instrumento ${i + 1}`} value={it.de} style={{ width: 64 }} onChange={(e) => mudaLinha("instrumentos", i, "de", e.target.value)} />
                      {" a "}
                      <input type="number" min="1" max={total} aria-label={`Último módulo do instrumento ${i + 1}`} value={it.ate} style={{ width: 64 }} onChange={(e) => mudaLinha("instrumentos", i, "ate", e.target.value)} />
                    </td>
                    <td><input type="date" aria-label={`Data do instrumento ${i + 1}`} value={it.data} onChange={(e) => mudaLinha("instrumentos", i, "data", e.target.value)} /></td>
                    <td><input type="date" aria-label={`Recuperação do instrumento ${i + 1}`} value={it.rec} onChange={(e) => mudaLinha("instrumentos", i, "rec", e.target.value)} /></td>
                    <td><button className="botao secundario pequeno" onClick={() => muda("instrumentos", c.instrumentos.filter((_, j) => j !== i))}>Retirar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div><button className="botao secundario pequeno" onClick={() => {
            const n = (c.instrumentos || []).length + 1;
            muda("instrumentos", [...(c.instrumentos || []), { id: `i${Date.now().toString(36)}`, titulo: `Avaliação ${n}`, de: 1, ate: total, data: "", rec: "" }]);
          }}>+ Adicionar instrumento</button></div>

          {avisos.length > 0
            ? <div className="aviso atencao pequeno" role="status"><b>Conferir antes de salvar:</b><ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{avisos.map((a) => <li key={a}>{a}</li>)}</ul></div>
            : <div className="aviso pequeno" role="status">Tudo certo: módulos dentro do semestre, {c.instrumentos.length} instrumentos{minimo ? ` (mínimo do PPC: ${minimo})` : ""}, cada um com a sua recuperação paralela.</div>}

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <h3 className="pequeno" style={{ margin: "6px 0 0", color: "var(--destaque)", flex: 1 }}>4. Calendário semana a semana</h3>
            <button className="botao secundario pequeno" onClick={() => setVerCal(!verCal)}>{verCal ? "Esconder" : "Mostrar"}</button>
          </div>
          {verCal && (
            <div className="tabela-caixa">
              <table className="tabela-crono">
                <thead><tr><th style={{ width: 60 }}>Semana</th><th style={{ width: 130 }}>Período</th><th>Módulo(s) a estudar</th><th>Avaliações e recuperações</th></tr></thead>
                <tbody>
                  {cal.map((s) => (
                    <tr key={s.seg} className={!s.util ? "crono-pausa" : s.fechamento ? "crono-fecha" : ""}>
                      <td className="mono">{s.n || "—"}</td>
                      <td className="mono" style={{ whiteSpace: "nowrap" }}>{curta(s.de)} a {curta(s.ate)}</td>
                      <td>{!s.util ? <i>{s.pausa || "Sem atividade"}</i> : s.fechamento ? <i>Fechamento: recuperações finais e conferência</i>
                        : s.modulos.map((m) => <div key={m.n}><b>{m.n}.</b> {m.nome}</div>)}</td>
                      <td>{s.eventos.map((e, k) => (
                        <div key={k}><span className={`selo ${e.tipo === "avaliacao" ? "azul" : "ocre"}`}>{curta(e.data)}</span> {e.texto}</div>
                      ))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button className="botao" disabled={salvando || !mudou} onClick={salvar}>{salvando ? "Salvando…" : "Salvar cronograma"}</button>
            <button className="botao secundario" onClick={imprimir}>Imprimir / PDF</button>
            <label className="pequeno" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="checkbox" checked={comEscola} onChange={(e) => setComEscola(e.target.checked)} /> com o cabeçalho do CEDUP
            </label>
            {salvo && mudou && <button className="botao secundario" onClick={() => setC(salvo)}>Desfazer alterações</button>}
            {mudou && <span className="pequeno suave">Há alterações não salvas.</span>}
          </div>
        </>
      )}
    </section>
  );
}
