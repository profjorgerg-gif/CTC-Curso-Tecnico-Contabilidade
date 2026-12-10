import { useEffect, useMemo, useState } from "react";
import { DISCIPLINAS, disciplinaPorId } from "../dados/disciplinas";
import { useTurmas } from "../lib/useTurmas";
import {
  alunosDaTurma, criarTurma, desvincularMatricula, excluirTurma,
  incluirAlunos, lerListaDeAlunos, lerProfessores, removerAluno, salvarDisciplinasDaTurma,
} from "../lib/turmas";
import { disciplinasDe, MODOS, modoDe, naDisciplina, possoEditar, principalDe, responsavelDe, souResponsavel } from "../lib/disciplinasDaTurma";
import { traduzirErro } from "../lib/sessao";
import { EmpresasDaTurma } from "./Empresa";
import { ConfigLancamentosDaTurma, ParametrosDaTurma } from "./Parametrizacao";
import { NotasDaTurma } from "./Notas";
import { AcompanhamentoDaTurma } from "./Acompanhamento";
import { ExerciciosDaTurma } from "./Exercicios";
import { LixeiraDaTurma } from "../componentes/Lixeira";
import CronogramaDaTurma from "../componentes/CronogramaDaTurma";

const semestrePadrao = () => {
  const d = new Date();
  return `${d.getFullYear()}/${d.getMonth() < 6 ? 1 : 2}`;
};

export default function Turmas(props) {
  const { papel, rota } = props;
  if (papel === "aluno") return <TurmasDoAluno {...props} />;
  if (rota[0]) return <DetalheTurma {...props} turmaId={rota[0]} secao={rota[1]} discRota={rota[2]} />;
  return <TurmasDoProfessor {...props} />;
}

// ---------------- aluno ----------------
function TurmasDoAluno({ sessao }) {
  const { turmas, carregando, erro } = useTurmas(sessao);
  return (
    <>
      <div>
        <h1>Minhas turmas</h1>
        <p className="suave">Matrícula <span className="mono">{sessao.perfil?.matricula}</span>. Se faltar alguma turma, fale com o professor da disciplina.</p>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      <section className="cartao sem-padding">
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Turma</th><th>Disciplina</th><th>Semestre</th><th>Professor</th></tr></thead>
            <tbody>
              {carregando && <tr><td colSpan={4} className="suave">Carregando…</td></tr>}
              {!carregando && turmas.length === 0 && <tr><td colSpan={4} className="suave">Nenhuma turma.</td></tr>}
              {turmas.map((t) => (
                <tr key={t.chave}>
                  <td>{t.nome}</td>
                  <td>{disciplinaPorId(t.disciplina)?.nome}</td>
                  <td className="mono">{t.semestre}</td>
                  <td>{t.professorNome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ---------------- professor / admin: lista e criação ----------------
function TurmasDoProfessor({ sessao, papel, ir }) {
  const { reais: turmas, carregando, erro, recarregar } = useTurmas(sessao);
  const eu = { uid: sessao.usuario.uid, nome: sessao.perfil?.nome || sessao.usuario.displayName, email: (sessao.perfil?.email || sessao.usuario.email || "").toLowerCase() };
  const [form, setForm] = useState({ nome: "", modo: "avulsas", disciplinas: ["cb"], semestre: semestrePadrao(), lista: "", professores: {} });
  const [professores, setProfessores] = useState([]);
  const [msg, setMsg] = useState({});
  const [aguarde, setAguarde] = useState(false);
  const leitura = useMemo(() => lerListaDeAlunos(form.lista), [form.lista]);
  useEffect(() => { lerProfessores().then(setProfessores).catch(() => setProfessores([])); }, []);

  const criar = async (e) => {
    e.preventDefault();
    setMsg({});
    if (!form.nome.trim()) return setMsg({ tipo: "erro", texto: "Dê um nome à turma." });
    if (!form.disciplinas.length) return setMsg({ tipo: "erro", texto: "Marque ao menos uma disciplina." });
    if (leitura.erros.length) return setMsg({ tipo: "erro", texto: "Corrija as linhas da lista indicadas abaixo." });
    if (leitura.alunos.length > 200) return setMsg({ tipo: "erro", texto: "Envie no máximo 200 alunos por vez." });
    setAguarde(true);
    try {
      await criarTurma({
        nome: form.nome.trim(), modo: form.modo, disciplinas: form.disciplinas, semestre: form.semestre.trim(),
        alunos: leitura.alunos, professor: eu, professores: form.professores,
      });
      setForm({ ...form, nome: "", lista: "" });
      setMsg({ tipo: "", texto: `Turma criada com ${leitura.alunos.length} aluno(s). Eles já podem entrar com a matrícula.` });
      recarregar();
    } catch (err) { setMsg({ tipo: "erro", texto: err.message && !err.code ? err.message : traduzirErro(err) }); }
    setAguarde(false);
  };

  return (
    <>
      <div>
        <h1>Turmas e matrículas</h1>
        <p className="suave">Só entra quem está na lista da turma. Não há aprovação manual: o aluno informa a matrícula no primeiro acesso.</p>
      </div>

      <form className="cartao" onSubmit={criar}>
        <h2>Nova turma</h2>
        <div className="linha-form">
          <div className="campo" style={{ flex: "2 1 260px" }}>
            <label htmlFor="t-nome">Nome da turma</label>
            <input id="t-nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex.: Contabilidade 201 — Noturno" />
          </div>
          <div className="campo" style={{ flex: "0 1 160px" }}>
            <label htmlFor="t-sem">Semestre de início</label>
            <input id="t-sem" className="mono" value={form.semestre} onChange={(e) => setForm({ ...form, semestre: e.target.value })} />
          </div>
        </div>
        <EscolhaDeDisciplinas valor={form} mudar={(v) => setForm({ ...form, ...v })} professores={professores} eu={eu} />
        <div className="campo">
          <label htmlFor="t-lista">Lista de alunos — uma linha por aluno: Nome completo, matrícula (pode colar do Excel)</label>
          <textarea id="t-lista" value={form.lista} onChange={(e) => setForm({ ...form, lista: e.target.value })}
            placeholder={"Maria da Silva, 2027001\nJoão Pereira, 2027002"} />
          <span className="pequeno suave">{leitura.alunos.length} aluno(s) reconhecido(s)</span>
          {leitura.erros.length > 0 && <div className="aviso atencao pequeno">{leitura.erros.slice(0, 5).map((e) => <div key={e}>{e}</div>)}</div>}
        </div>
        <button className="botao" style={{ alignSelf: "flex-start" }} disabled={aguarde}>{aguarde ? "Criando…" : "Criar turma"}</button>
        {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
      </form>

      <section className="cartao sem-padding">
        <div className="cartao-topo"><h2>{papel === "admin" ? "Todas as turmas" : "Suas turmas"}</h2></div>
        {erro && <div className="aviso erro" style={{ margin: 16 }}>{erro}</div>}
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Turma</th><th>Disciplinas</th><th>Semestre</th><th>Coordenação</th><th></th></tr></thead>
            <tbody>
              {carregando && <tr><td colSpan={5} className="suave">Carregando…</td></tr>}
              {!carregando && turmas.length === 0 && <tr><td colSpan={5} className="suave">Nenhuma turma criada ainda.</td></tr>}
              {turmas.map((t) => (
                <tr key={t.id}>
                  <td>{t.nome}<span className="pequeno suave" style={{ display: "block" }}>{MODOS[modoDe(t)]}</span></td>
                  <td><span className="mono">{disciplinasDe(t).map((d) => disciplinaPorId(d)?.sigla || d).join(" · ")}</span></td>
                  <td className="mono">{t.semestre}</td>
                  <td>{t.professorNome}</td>
                  <td style={{ textAlign: "right" }}><button className="botao secundario pequeno" onClick={() => ir("turmas", t.id)}>Abrir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// modo da turma, disciplinas e professor responsável por cada uma (criar e alterar a turma)
function EscolhaDeDisciplinas({ valor, mudar, professores, eu, principalFixa }) {
  const opcoesProf = [eu, ...professores.filter((p) => p.email !== eu.email)];
  const marcar = (id) => {
    if (id === principalFixa) return;
    const tem = valor.disciplinas.includes(id);
    mudar({ disciplinas: tem ? valor.disciplinas.filter((d) => d !== id) : [...valor.disciplinas, id] });
  };
  // curso completo = as 7 disciplinas do Curso Técnico em Contabilidade (as dos novos cursos se marcam à parte)
  const escolherModo = (modo) => mudar({ modo, ...(modo === "curso" ? { disciplinas: [...new Set([...DISCIPLINAS.filter((d) => !d.extra).map((d) => d.id), ...valor.disciplinas.filter((id) => DISCIPLINAS.find((d) => d.id === id)?.extra)])] } : {}) });
  const profDe = (d) => valor.professores[d]?.email || valor.atuais?.[d]?.email || eu.email;
  const mudarProf = (d, email) => {
    const p = opcoesProf.find((x) => x.email === email) || { email, nome: email };
    mudar({ professores: { ...valor.professores, [d]: { email: p.email, nome: p.nome, ...(p.uid ? { uid: p.uid } : {}) } } });
  };
  return (
    <>
      <div>
        <span className="pequeno" style={{ color: "var(--tinta-media)" }}>Como a turma vai usar o CTC</span>
        <div className="linha-form" style={{ marginTop: 8, alignItems: "stretch" }}>
          {[["curso", "As 7 disciplinas do Curso Técnico em Contabilidade (as dos novos cursos se marcam à parte). Cada aluno tem uma empresa do início ao fim: o Balanço final de uma disciplina vira o saldo inicial da seguinte."],
            ["avulsas", "Uma ou mais disciplinas. Em cada disciplina o aluno abre uma empresa nova."]].map(([m, txt]) => (
            <label key={m} className={`opcao-modo ${valor.modo === m ? "ativa" : ""}`}>
              <input type="radio" name="modo-turma" checked={valor.modo === m} onChange={() => escolherModo(m)} />
              <span><strong>{MODOS[m]}</strong><span className="pequeno suave" style={{ display: "block" }}>{txt}</span></span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <span className="pequeno" style={{ color: "var(--tinta-media)" }}>Disciplinas e professor responsável por cada uma</span>
        <div className="grade-disciplinas">
          {DISCIPLINAS.map((d, i) => {
            const marcada = valor.disciplinas.includes(d.id);
            return (
              <div key={d.id} className="grade-linha" style={d.extra && !DISCIPLINAS[i - 1]?.extra ? { borderTop: "1px solid var(--linha)", paddingTop: 10, marginTop: 4 } : undefined}>
                <label style={{ display: "flex", gap: 8, alignItems: "center", flex: "1 1 260px" }}>
                  <input type="checkbox" checked={marcada} disabled={d.id === principalFixa} onChange={() => marcar(d.id)} />
                  <span><strong>{d.sigla}</strong> · {d.nome}{d.id === principalFixa && <span className="pequeno suave"> (principal)</span>}</span>
                </label>
                {marcada && (
                  <select aria-label={`Professor responsável por ${d.sigla}`} value={profDe(d.id)} onChange={(e) => mudarProf(d.id, e.target.value)} style={{ flex: "1 1 240px" }}>
                    {opcoesProf.map((p) => <option key={p.email} value={p.email}>{p.nome}{p.email === eu.email ? " (você)" : ""}</option>)}
                    {!opcoesProf.some((p) => p.email === profDe(d.id)) && <option value={profDe(d.id)}>{valor.atuais?.[d.id]?.nome || profDe(d.id)}</option>}
                  </select>
                )}
              </div>
            );
          })}
        </div>
        <p className="pequeno suave" style={{ margin: "8px 0 0" }}>
          As disciplinas podem acontecer no mesmo semestre. Cada professor lança listas, notas e parâmetros só das disciplinas pelas quais responde.
          {professores.length === 0 && " Para escolher outro professor, ele precisa estar cadastrado em Professores e administradores."}
        </p>
      </div>
    </>
  );
}

// ---------------- detalhe da turma ----------------
function DetalheTurma({ sessao, papel, turmaId, ir, secao, discRota }) {
  const { reais, recarregar: recarregarTurmas } = useTurmas(sessao);
  const real = reais.find((t) => t.id === turmaId);
  // disciplina em foco (fica guardada neste navegador, por turma)
  const chaveFoco = `ctc-foco-${turmaId}`;
  const [foco, setFoco] = useState(() => { try { return localStorage.getItem(chaveFoco) || ""; } catch { return ""; } });
  const discs = real ? disciplinasDe(real) : [];
  const minhas = real ? discs.filter((d) => possoEditar(sessao, naDisciplina(real, d))) : [];
  const atual = discs.includes(foco) ? foco : (minhas[0] || discs[0]);
  const focar = (d) => { setFoco(d); try { localStorage.setItem(chaveFoco, d); } catch { /* sem armazenamento */ } };
  useEffect(() => { if (discRota) focar(discRota); }, [discRota]); // atalho #turmas/{id}/{seção}/{disciplina}
  const turma = real && atual ? naDisciplina(real, atual) : null;
  const editavel = !!turma && possoEditar(sessao, turma);
  const coordeno = !!real && (papel === "admin" || real.professorUid === sessao.usuario.uid);
  const [alunos, setAlunos] = useState(null);
  const [lista, setLista] = useState("");
  const [msg, setMsg] = useState({});
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [versaoNotas, setVersaoNotas] = useState(0);
  const [palavra, setPalavra] = useState(""); // confirmação da exclusão da turma
  const leitura = useMemo(() => lerListaDeAlunos(lista), [lista]);

  const carregar = async () => {
    try { setAlunos(await alunosDaTurma(turmaId)); } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  useEffect(() => { carregar(); }, [turmaId]);
  // atalhos do Guia do professor: #turmas/{id}/{seção} rola até a seção
  useEffect(() => {
    if (!secao || !alunos || !turma) return undefined;
    const t = setTimeout(() => document.getElementById(`sec-${secao}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 400);
    return () => clearTimeout(t);
  }, [secao, !!alunos, !!turma]);

  const acao = async (fn, ok) => {
    setMsg({});
    try { await fn(); setMsg({ texto: ok }); carregar(); } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };

  return (
    <>
      <button className="botao secundario pequeno" style={{ alignSelf: "flex-start" }} onClick={() => ir("turmas")}>← Todas as turmas</button>
      <div>
        <span className="pequeno suave">turma · {MODOS[modoDe(real)].toLowerCase()} · {real?.semestre}</span>
        <h1>{real?.nome || "Turma"}</h1>
      </div>
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}

      {discs.length > 1 && (
        <section className="cartao" style={{ gap: 10 }}>
          <span className="pequeno suave">Disciplina em foco (as seções abaixo mostram acompanhamento, parâmetros, listas, notas e empresas desta disciplina)</span>
          <div className="chips-disc" role="tablist" aria-label="Disciplina em foco">
            {discs.map((d) => (
              <button key={d} type="button" role="tab" aria-selected={d === atual} className={`chip-disc ${d === atual ? "ativo" : ""}`} onClick={() => focar(d)}
                title={`${disciplinaPorId(d)?.nome} · ${responsavelDe(real, d).nome || ""}`}>
                {disciplinaPorId(d)?.sigla || d}
              </button>
            ))}
          </div>
        </section>
      )}
      {turma && (
        <div className="cartao-topo" style={{ padding: 0, border: 0 }}>
          <h2 style={{ margin: 0 }}>{disciplinaPorId(turma.disciplina)?.sigla} · {disciplinaPorId(turma.disciplina)?.nome}</h2>
          {editavel
            ? <span className="selo verde">{souResponsavel(sessao, turma) ? "você é o responsável" : `administrador · responsável: ${turma.professorNome || "—"}`}</span>
            : <span className="selo cinza">{turma.professorNome || "outro professor"} · você só visualiza</span>}
        </div>
      )}

      <section id="sec-alunos" className="cartao sem-padding">
        <div className="cartao-topo">
          <h2>Alunos ({alunos?.length ?? "…"})</h2>
          <span className="pequeno suave">{alunos ? alunos.filter((a) => a.vinculado).length : "…"} já entraram</span>
        </div>
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Nome</th><th>Matrícula</th><th>Situação</th><th></th></tr></thead>
            <tbody>
              {!alunos && <tr><td colSpan={4} className="suave">Carregando…</td></tr>}
              {alunos?.map((a) => (
                <tr key={a.matricula}>
                  <td>{a.nome}</td>
                  <td className="mono">{a.matricula}</td>
                  <td>{a.vinculado ? <span className="selo verde">Entrou</span> : <span className="selo cinza">Ainda não entrou</span>}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    {a.vinculado && coordeno && (
                      <button className="botao secundario pequeno" title="Libera a matrícula para outra conta Google"
                        onClick={() => acao(() => desvincularMatricula(a.matricula), `Matrícula ${a.matricula} liberada para um novo vínculo.`)}>
                        Desvincular conta
                      </button>
                    )}{" "}
{coordeno && <button className="botao perigo pequeno"
                      onClick={() => acao(() => removerAluno(turmaId, a.matricula), `${a.nome} retirado(a) da turma.`)}>
                      Retirar
                    </button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {turma && !editavel && (
        <section className="cartao">
          <p className="suave" style={{ margin: 0 }}>
            Listas, notas, parâmetros e o acompanhamento de {disciplinaPorId(turma.disciplina)?.sigla} são de {turma.professorNome || "outro professor"}, responsável por esta disciplina.
            Aqui você vê a lista de alunos da turma{minhas.length ? "; escolha acima uma disciplina sua" : ""}.
          </p>
        </section>
      )}
      <div id="sec-acompanhamento" className="ancora">{editavel && alunos && <AcompanhamentoDaTurma key={`ac-${turma.chave}-${versaoNotas}`} turma={turma} alunos={alunos} ir={ir} sessao={sessao} />}</div>
      <div id="sec-parametros" className="ancora">
        {editavel && <ParametrosDaTurma key={turma.chave} turma={turma} aoSalvar={recarregarTurmas} />}
        {editavel && <ConfigLancamentosDaTurma key={`cfg-${turma.chave}`} turma={turma} aoSalvar={recarregarTurmas} />}
      </div>
      <div id="sec-cronograma" className="ancora">{editavel && <CronogramaDaTurma key={`cr-${turma.chave}`} turma={turma} aoSalvar={recarregarTurmas} />}</div>
      <div id="sec-exercicios" className="ancora">{editavel && <ExerciciosDaTurma key={`ex-${turma.chave}-${versaoNotas}`} turma={turma} alunos={alunos || []} aoMudarNotas={() => setVersaoNotas((v) => v + 1)} />}</div>
      <div id="sec-notas" className="ancora">{editavel && alunos && <NotasDaTurma key={`nt-${turma.chave}-${versaoNotas}`} turma={turma} alunos={alunos} aoSalvarTurma={recarregarTurmas} />}</div>
      <div id="sec-empresas" className="ancora">{editavel && alunos && <EmpresasDaTurma key={`em-${turma.chave}`} turma={turma} alunos={alunos} ir={ir} />}</div>

      {real && coordeno && <DisciplinasDaTurma real={real} sessao={sessao} aoSalvar={recarregarTurmas} />}

      {coordeno && <section className="cartao">
        <h2>Incluir mais alunos</h2>
        <textarea aria-label="Novos alunos: Nome completo, matrícula" value={lista} onChange={(e) => setLista(e.target.value)} placeholder={"Nome completo, matrícula"} />
        {leitura.erros.length > 0 && <div className="aviso atencao pequeno">{leitura.erros.slice(0, 5).map((e) => <div key={e}>{e}</div>)}</div>}
        <button className="botao" style={{ alignSelf: "flex-start" }} disabled={!leitura.alunos.length || leitura.erros.length > 0}
          onClick={() => acao(async () => { await incluirAlunos(turmaId, leitura.alunos); setLista(""); }, `${leitura.alunos.length} aluno(s) incluído(s).`)}>
          Incluir {leitura.alunos.length || ""} aluno(s)
        </button>
      </section>}

      <div id="sec-lixeira" className="ancora">{editavel && <LixeiraDaTurma turma={turma} aoRestaurar={async () => { await carregar(); setVersaoNotas((v) => v + 1); }} />}</div>

      {coordeno && <section className="cartao">
        <h2>Excluir turma</h2>
        <p className="suave pequeno">Retira todos os alunos desta turma e apaga as empresas, listas, notas e respostas da turma. <strong>Isto não vai para a lixeira:</strong> baixe antes o backup da turma (menu Backup). As matrículas continuam valendo nas outras turmas.</p>
        {!confirmarExclusao
          ? <button className="botao perigo" style={{ alignSelf: "flex-start" }} onClick={() => setConfirmarExclusao(true)}>Excluir turma</button>
          : (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div className="campo" style={{ flex: "0 1 260px" }}>
                <label htmlFor="excl-palavra">Para confirmar, digite EXCLUIR</label>
                <input id="excl-palavra" value={palavra} onChange={(e) => setPalavra(e.target.value)} autoComplete="off" />
              </div>
              <button className="botao perigo" style={{ alignSelf: "flex-end" }} disabled={palavra.trim().toUpperCase() !== "EXCLUIR"} onClick={() => acao(async () => { await excluirTurma(turmaId); ir("turmas"); }, "Turma excluída.")}>Confirmar exclusão</button>
              <button className="botao secundario" style={{ alignSelf: "flex-end" }} onClick={() => { setConfirmarExclusao(false); setPalavra(""); }}>Cancelar</button>
            </div>
          )}
      </section>}
    </>
  );
}

// coordenador da turma (quem criou) ou administrador: disciplinas e professores responsáveis
function DisciplinasDaTurma({ real, sessao, aoSalvar }) {
  const eu = { uid: sessao.usuario.uid, nome: sessao.perfil?.nome || sessao.usuario.displayName, email: (sessao.perfil?.email || sessao.usuario.email || "").toLowerCase() };
  const atuais = Object.fromEntries(disciplinasDe(real).map((d) => [d, responsavelDe(real, d)]));
  const inicial = () => ({ modo: modoDe(real), disciplinas: disciplinasDe(real), professores: {}, atuais });
  const [valor, setValor] = useState(inicial);
  const [professores, setProfessores] = useState([]);
  const [aberto, setAberto] = useState(false);
  const [msg, setMsg] = useState({});
  useEffect(() => { if (aberto) lerProfessores().then(setProfessores).catch(() => setProfessores([])); }, [aberto]);
  const salvar = async () => {
    setMsg({});
    try {
      const professoresFinal = Object.fromEntries(valor.disciplinas.map((d) => [d, valor.professores[d] || atuais[d] || eu]));
      await salvarDisciplinasDaTurma(real, { disciplinas: valor.disciplinas, professores: professoresFinal, modo: valor.modo });
      setMsg({ texto: "Disciplinas da turma atualizadas." }); setAberto(false); aoSalvar?.();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  return (
    <section id="sec-disciplinas" className="cartao">
      <div className="cartao-topo" style={{ padding: 0, border: 0 }}>
        <h2 style={{ margin: 0 }}>Disciplinas e professores da turma</h2>
        {!aberto && <button className="botao secundario pequeno" onClick={() => { setValor(inicial()); setAberto(true); }}>Alterar</button>}
      </div>
      {!aberto && (
        <p className="pequeno suave" style={{ margin: 0 }}>
          {MODOS[modoDe(real)]} · {disciplinasDe(real).map((d) => `${disciplinaPorId(d)?.sigla}: ${atuais[d].nome || atuais[d].email || "—"}`).join(" · ")}
        </p>
      )}
      {aberto && (
        <>
          <EscolhaDeDisciplinas valor={valor} mudar={(v) => setValor({ ...valor, ...v })} professores={professores} eu={eu} principalFixa={principalDe(real)} />
          <p className="pequeno suave" style={{ margin: 0 }}>A disciplina principal ({disciplinaPorId(principalDe(real))?.sigla}) não pode ser retirada: é nela que estão os registros que a turma já tem. Retirar outra disciplina não apaga nada; os registros dela voltam se ela for marcada de novo.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="botao" onClick={salvar}>Salvar</button>
            <button className="botao secundario" onClick={() => setAberto(false)}>Cancelar</button>
          </div>
        </>
      )}
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
    </section>
  );
}
