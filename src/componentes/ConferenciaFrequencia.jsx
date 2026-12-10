// Conferência da frequência automática (Lote 3, 09/12/2026): fica na tela de Notas da turma.
//  A. Ajuste justificado: o professor soma ou tira horas de um aluno, com o motivo.
//  B. Confirmação: antes de encerrar o semestre o professor confirma a frequência da turma.
//  C. Extrato diário: dias e minutos de uso de cada aluno, para imprimir ou exportar.
import { useState } from "react";
import { fmtTempo, minutosDaMeta } from "../lib/frequencia";
import { FREQUENCIA_MINIMA } from "../lib/notas";

const caixa = { width: 72, textAlign: "right", minHeight: 32, padding: "2px 6px" };
const fmtData = (d) => d.split("-").reverse().join("/");
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function diasDoAluno(t) {
  return Object.entries(t?.dias || {}).filter(([, m]) => m > 0).sort(([a], [b]) => (a < b ? -1 : 1));
}

function imprimirExtrato(turma, aluno, t, ajuste, cfg, pct) {
  const dias = diasDoAluno(t);
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Extrato de frequência — ${esc(aluno.nome)}</title>
<style>body{font:14px system-ui,sans-serif;margin:32px;color:#111}table{border-collapse:collapse;width:100%;max-width:520px}td,th{border:1px solid #bbb;padding:4px 8px}td.n{text-align:right;font-family:monospace}h1{font-size:18px}</style></head><body>
<h1>Extrato de frequência pelo tempo de uso</h1>
<p>${esc(turma.nome)} · ${esc((turma.disciplina || "").toUpperCase())} · ${esc(aluno.nome)} (${esc(aluno.matricula)})</p>
<table><thead><tr><th>Dia</th><th>Tempo de uso</th></tr></thead><tbody>
${dias.map(([d, m]) => `<tr><td>${fmtData(d)}</td><td class="n">${fmtTempo(m)}</td></tr>`).join("") || `<tr><td colspan="2">Nenhum uso registrado.</td></tr>`}
</tbody><tfoot>
<tr><td>Tempo registrado</td><td class="n">${fmtTempo(t?.minutos || 0)}</td></tr>
${ajuste?.minutos ? `<tr><td>Ajuste do professor (${esc(ajuste.motivo || "sem motivo")})</td><td class="n">${ajuste.minutos > 0 ? "+" : "−"}${fmtTempo(Math.abs(ajuste.minutos))}</td></tr>` : ""}
<tr><td>Meta (100%): ${cfg.ch} h × ${cfg.minHora} min × ${cfg.meta}%</td><td class="n">${fmtTempo(minutosDaMeta(cfg))}</td></tr>
<tr><th>Frequência</th><th class="n">${pct == null ? "—" : `${String(pct).replace(".", ",")}%`}</th></tr>
</tfoot></table><p style="font-size:12px;color:#555">Emitido em ${new Date().toLocaleString("pt-BR")} pelo CTC.</p>
<script>window.print()</script></body></html>`);
  w.document.close();
}

export function csvDoExtrato(turma, alunos, tempos, ajustes) {
  const linhas = [["Matrícula", "Aluno", "Dia", "Minutos"]];
  alunos.forEach((a) => {
    diasDoAluno(tempos[a.matricula]).forEach(([d, m]) => linhas.push([a.matricula, a.nome, fmtData(d), m]));
    const aj = ajustes?.[a.matricula];
    if (aj?.minutos) linhas.push([a.matricula, a.nome, `Ajuste: ${aj.motivo || ""}`, aj.minutos]);
  });
  return linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
}

export default function ConferenciaFrequencia({ turma, alunos, tempos, conf, mudarConf, cfg, mudarCfg, calc, encerrado }) {
  const [extrato, setExtrato] = useState(null);
  const ajustes = conf.ajustes || {};
  const mudarAjuste = (m, campo, v) => {
    const atual = ajustes[m] || {};
    const novo = { ...atual, [campo]: campo === "horas" ? v : v };
    mudarConf({ ajustes: { ...ajustes, [m]: novo }, confirmada: false });
  };
  const baixar = () => {
    const blob = new Blob(["﻿" + csvDoExtrato(turma, alunos, tempos, Object.fromEntries(Object.entries(ajustes).map(([m, a]) => [m, { ...a, minutos: Math.round(Number(a.horas || 0) * 60) }])))], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `Frequencia-${turma.nome.replace(/[^\w-]+/g, "_")}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  };
  const semMotivo = Object.values(ajustes).some((a) => Number(a.horas) && !String(a.motivo || "").trim());

  return (
    <div className="cartao" style={{ background: "var(--superficie-2)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <h3 style={{ margin: 0 }}>Conferência da frequência</h3>
          <span className="pequeno suave">Frequência automática: tempo de uso do CTC na disciplina ÷ meta de horas. Sem horário de aula: o aluno estuda quando quiser.</span>
        </div>
        <span className={`selo ${conf.confirmada ? "verde" : encerrado ? "ocre" : "cinza"}`}>{conf.confirmada ? `Confirmada${conf.confirmadaEm ? ` em ${new Date(conf.confirmadaEm).toLocaleDateString("pt-BR")}` : ""}` : "Não confirmada"}</span>
      </div>

      <div className="linha-form" style={{ alignItems: "flex-end" }}>
        <div className="campo" style={{ flex: "0 1 150px" }}>
          <label htmlFor="fq-ch">Carga horária (h)</label>
          <input id="fq-ch" type="number" min="1" className="mono" value={cfg.ch} onChange={(e) => mudarCfg({ ch: e.target.value })} />
        </div>
        <div className="campo" style={{ flex: "0 1 170px" }}>
          <label htmlFor="fq-min">Duração da hora (min)</label>
          <input id="fq-min" type="number" min="30" max="60" className="mono" value={cfg.minHora} onChange={(e) => mudarCfg({ minHora: e.target.value })} />
        </div>
        <div className="campo" style={{ flex: "0 1 170px" }}>
          <label htmlFor="fq-meta">Meta de uso (% da CH)</label>
          <input id="fq-meta" type="number" min="10" max="100" className="mono" value={cfg.meta} onChange={(e) => mudarCfg({ meta: e.target.value })} />
        </div>
        <span className="pequeno" style={{ flex: "1 1 220px" }}>100% de frequência = <strong className="mono">{fmtTempo(minutosDaMeta({ ch: Number(cfg.ch) || 0, minHora: Number(cfg.minHora) || 60, meta: Number(cfg.meta) || 100 }))}</strong> de uso. Mínimo para aprovação: {FREQUENCIA_MINIMA}%.</span>
      </div>

      <div className="tabela-caixa">
        <table>
          <thead><tr><th>Aluno</th><th style={{ textAlign: "right" }}>Tempo registrado</th><th>Dias de uso</th><th>Ajuste (h)</th><th>Motivo do ajuste</th><th style={{ textAlign: "right" }}>Frequência</th><th></th></tr></thead>
          <tbody>
            {alunos.map((a) => {
              const t = tempos[a.matricula];
              const aj = ajustes[a.matricula] || {};
              const pct = calc[a.matricula];
              return (
                <tr key={a.matricula}>
                  <td>{a.nome}</td>
                  <td className="mono" style={{ textAlign: "right" }}>{fmtTempo(t?.minutos || 0)}</td>
                  <td className="mono">{diasDoAluno(t).length}</td>
                  <td><input aria-label={`Ajuste em horas de ${a.nome}`} type="number" step="0.5" className="mono" value={aj.horas ?? ""} placeholder="0" onChange={(e) => mudarAjuste(a.matricula, "horas", e.target.value)} style={caixa} /></td>
                  <td><input aria-label={`Motivo do ajuste de ${a.nome}`} value={aj.motivo ?? ""} maxLength={80} placeholder={Number(aj.horas) ? "obrigatório" : "ex.: aula presencial, atestado"} onChange={(e) => mudarAjuste(a.matricula, "motivo", e.target.value)} style={{ minWidth: 200 }} /></td>
                  <td className="mono" style={{ textAlign: "right", fontWeight: 600, color: pct != null && pct < FREQUENCIA_MINIMA ? "var(--ocre)" : undefined }}>{pct == null ? "—" : `${String(pct).replace(".", ",")}%`}</td>
                  <td><button type="button" className="botao secundario pequeno" onClick={() => setExtrato(a)}>Extrato</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {semMotivo && <div className="aviso atencao pequeno">Informe o motivo de cada ajuste (fica registrado no extrato do aluno).</div>}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="botao secundario" disabled={semMotivo || conf.confirmada} onClick={() => mudarConf({ confirmada: true, confirmadaEm: Date.now() })}
          title="Confirma que conferiu o tempo de cada aluno; depois clique em Salvar">{conf.confirmada ? "Frequência confirmada ✓" : "Confirmar a frequência da turma"}</button>
        <button type="button" className="botao secundario" onClick={baixar}>Exportar extrato (.csv)</button>
        <span className="pequeno suave">A confirmação, os ajustes e a meta são gravados com o botão "Salvar". Mudar um ajuste desfaz a confirmação.</span>
      </div>

      {extrato && (() => {
        const t = tempos[extrato.matricula];
        const aj = ajustes[extrato.matricula];
        const ajMin = { minutos: Math.round(Number(aj?.horas || 0) * 60), motivo: aj?.motivo };
        const cfgN = { ch: Number(cfg.ch) || 0, minHora: Number(cfg.minHora) || 60, meta: Number(cfg.meta) || 100 };
        return (
          <div className="tut-fundo" role="dialog" aria-label={`Extrato de ${extrato.nome}`} onClick={(e) => { if (e.target === e.currentTarget) setExtrato(null); }}>
            <div className="cartao" style={{ maxWidth: 480, width: "100%", maxHeight: "85vh", overflow: "auto" }}>
              <h3 style={{ margin: 0 }}>Extrato de {extrato.nome}</h3>
              <span className="pequeno suave">{turma.nome} · tempo de uso por dia</span>
              <div className="tabela-caixa">
                <table>
                  <thead><tr><th>Dia</th><th style={{ textAlign: "right" }}>Tempo</th></tr></thead>
                  <tbody>
                    {diasDoAluno(t).map(([d, m]) => <tr key={d}><td>{fmtData(d)}</td><td className="mono" style={{ textAlign: "right" }}>{fmtTempo(m)}</td></tr>)}
                    {!diasDoAluno(t).length && <tr><td colSpan={2} className="suave">Nenhum uso registrado.</td></tr>}
                  </tbody>
                  <tfoot>
                    <tr><td>Tempo registrado</td><td className="mono" style={{ textAlign: "right" }}>{fmtTempo(t?.minutos || 0)}</td></tr>
                    {ajMin.minutos !== 0 && <tr><td>Ajuste ({ajMin.motivo || "sem motivo"})</td><td className="mono" style={{ textAlign: "right" }}>{ajMin.minutos > 0 ? "+" : "−"}{fmtTempo(Math.abs(ajMin.minutos))}</td></tr>}
                    <tr><td><strong>Frequência</strong></td><td className="mono" style={{ textAlign: "right" }}><strong>{calc[extrato.matricula] == null ? "—" : `${String(calc[extrato.matricula]).replace(".", ",")}%`}</strong></td></tr>
                  </tfoot>
                </table>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="botao" onClick={() => imprimirExtrato(turma, extrato, t, ajMin, cfgN, calc[extrato.matricula])}>Imprimir</button>
                <button type="button" className="botao secundario" onClick={() => setExtrato(null)}>Fechar</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
