// Ver como aluno (professor e administrador): (1) a conta de teste da turma, em que você faz as
// tarefas como aluno; (2) a visualização de um aluno real, em somente leitura (15/11/2026).
import { useEffect, useState } from "react";
import { useTurmas } from "../lib/useTurmas";
import { traduzirErro } from "../lib/sessao";
import { disciplinaPorId } from "../dados/disciplinas";
import { entrarModoTeste, matriculaDeTeste, NOME_ALUNO_TESTE, NOME_CONTA_TESTE, zerarDadosTeste } from "../lib/modoTeste";
import { usePlano } from "../lib/contabil";
import { ehQuestoes, listasDaTurma } from "../lib/exercicios";
import { lerGabarito } from "../lib/questoes";
import { acompanharAluno } from "../lib/acompanhamento";
import { gerarRelatorio } from "../lib/relatorioOrientacao";
import { RelatorioDoAluno } from "../componentes/RelatorioOrientacao";
import { alunosDaTurma } from "../lib/turmas";
import { entrarVisualizacao } from "../lib/visualizacao";
import { disciplinasDe, naDisciplina, principalDe } from "../lib/disciplinasDaTurma";

export default function ModoTeste({ sessao, papel, ir }) {
  const { reais: turmas, carregando, erro } = useTurmas(sessao); // uma linha por turma (todas as disciplinas)
  const [msg, setMsg] = useState({ texto: "", tipo: "" });
  const [ocupado, setOcupado] = useState("");
  const uid = sessao.usuario.uid;
  const matricula = matriculaDeTeste(uid);
  const { plano } = usePlano();
  const [rel, setRel] = useState(null); // { turma, rel }

  // Relatório de orientação da conta de teste (só leitura)
  const relatorio = async (real, manter = false, disc) => {
    const t = naDisciplina(real, disc || (real.turmaReal ? real.disciplina : principalDe(real)));
    setOcupado(`rel-${real.id}`); setMsg({ texto: "", tipo: "" }); if (!manter) setRel(null);
    try {
      const listas = (await listasDaTurma(t, false)).filter((l) => l.enviada);
      const gabaritos = {};
      for (const l of listas.filter(ehQuestoes)) gabaritos[l.id] = await lerGabarito(t.id, l.id).catch(() => ({}));
      const aluno = { matricula, nome: NOME_ALUNO_TESTE };
      const x = await acompanharAluno(t, aluno, listas, plano, gabaritos);
      setRel({ turma: t, bruto: x.bruto, listas, rel: gerarRelatorio({ aluno, turma: t, empresa: x.bruto?.empresa || null, esc: x.bruto?.esc, listas, respostas: x.bruto?.respostas, gabaritos, boletim: x.bruto?.boletim, plano, contaTeste: true }) });
    } catch (e) { setMsg({ texto: traduzirErro(e), tipo: "erro" }); }
    setOcupado("");
  };

  const zerar = async (t) => {
    if (!window.confirm(`Apagar a empresa, a escrituração, as respostas e o progresso de estudo da conta de teste na turma "${t.nome}"?`)) return;
    setOcupado(t.id); setMsg({ texto: "", tipo: "" });
    try { await zerarDadosTeste(uid, t); setMsg({ texto: `Dados de teste da turma "${t.nome}" apagados. Ao entrar de novo, a conta de teste começa do zero.`, tipo: "" }); }
    catch (e) { setMsg({ texto: traduzirErro(e), tipo: "erro" }); }
    setOcupado("");
  };

  return (
    <>
      <div>
        <span className="pequeno suave">ferramentas</span>
        <h1>Ver como aluno</h1>
        <p className="suave" style={{ maxWidth: 760 }}>
          Duas formas de ver o CTC pelos olhos do aluno: a <strong>conta de teste</strong> (você faz as tarefas como aluno e pode gravar, sem afetar
          ninguém) e a <strong>visualização de um aluno</strong> (você vê a tela de um aluno real da turma, sem alterar nada). As duas valem só nesta
          aba do navegador e terminam ao sair do CTC.
        </p>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {msg.texto && <div className={`aviso ${msg.tipo}`} role="status">{msg.texto}</div>}
      {!carregando && turmas.length === 0 && (
        <div className="aviso atencao">
          {papel === "admin" ? "Ainda não há turmas no CTC." : "Você ainda não tem turmas."} A conta de teste e a visualização usam uma turma sua: crie-a em
          <button className="botao secundario pequeno" style={{ marginLeft: 8 }} onClick={() => ir("turmas")}>Turmas e matrículas</button>
        </div>
      )}
      {turmas.length > 0 && (
        <section className="cartao sem-padding">
          <div className="cartao-topo"><h2>Experimentar (conta de teste)</h2><span className="pequeno suave">matrícula fictícia, fora das notas, do acompanhamento e do backup</span></div>
          <div className="tabela-caixa">
            <table>
              <thead><tr><th>Turma</th><th>Nome</th><th>Identificador</th><th></th></tr></thead>
              <tbody>
                {turmas.map((t) => (
                  <tr key={t.id}>
                    <td>{t.nome}<span className="pequeno suave" style={{ display: "block" }}>{disciplinasDe(t).map((d) => disciplinaPorId(d)?.sigla || d).join(" · ")} · {t.semestre}{papel === "admin" && t.professorNome ? ` · ${t.professorNome}` : ""}</span></td>
                    <td>{NOME_CONTA_TESTE}</td>
                    <td className="mono">{matricula}</td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <button className="botao pequeno" onClick={() => entrarModoTeste(uid, t)}>Entrar com a conta de teste →</button>{" "}
                      <button className="botao secundario pequeno" disabled={!plano || ocupado === `rel-${t.id}`} onClick={() => relatorio(t)}>{ocupado === `rel-${t.id}` ? "Lendo…" : "Relatório"}</button>{" "}
                      <button className="botao secundario pequeno" disabled={ocupado === t.id} onClick={() => zerar(t)}>{ocupado === t.id ? "Apagando…" : "Zerar dados de teste"}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {turmas.length > 0 && <VisualizarAluno turmas={turmas} uid={uid} papel={papel} />}
      {rel && (
        <section className="cartao">
          {disciplinasDe(rel.turma).length > 1 && (
            <div className="chips-disc" aria-label="Disciplina do relatório">
              {disciplinasDe(rel.turma).map((d) => (
                <button key={d} type="button" className={`chip-disc ${d === rel.turma.disciplina ? "ativo" : ""}`} onClick={() => relatorio(rel.turma, false, d)}>{disciplinaPorId(d)?.sigla || d}</button>
              ))}
            </div>
          )}
          <RelatorioDoAluno rel={rel.rel} turma={rel.turma} sessao={sessao} bruto={rel.bruto} listas={rel.listas} aoDevolver={() => relatorio(rel.turma, true)} />
          <div><button type="button" className="botao secundario pequeno" onClick={() => setRel(null)}>Fechar relatório</button></div>
        </section>
      )}
    </>
  );
}

// Visualizar um aluno real da turma (somente leitura)
function VisualizarAluno({ turmas, uid, papel }) {
  const [turmaId, setTurmaId] = useState(turmas[0]?.id || "");
  const [alunos, setAlunos] = useState([]);
  const [matricula, setMatricula] = useState("");
  const [estado, setEstado] = useState({ lendo: false, erro: "" });
  const turma = turmas.find((t) => t.id === turmaId);

  useEffect(() => {
    if (!turmaId) return;
    let vivo = true;
    setEstado({ lendo: true, erro: "" }); setAlunos([]); setMatricula("");
    alunosDaTurma(turmaId)
      .then((a) => { if (vivo) { setAlunos(a); setMatricula(a[0]?.matricula || ""); setEstado({ lendo: false, erro: "" }); } })
      .catch((e) => vivo && setEstado({ lendo: false, erro: traduzirErro(e) }));
    return () => { vivo = false; };
  }, [turmaId]);

  const aluno = alunos.find((a) => a.matricula === matricula);
  return (
    <section className="cartao">
      <h2 style={{ marginTop: 0 }}>Visualizar um aluno <span className="selo azul" style={{ verticalAlign: "middle" }}>somente leitura</span></h2>
      <p className="suave pequeno" style={{ marginTop: 4 }}>
        Abre o CTC exatamente como o aluno escolhido vê: trilha, empresa, parametrização, escrituração, questionários e notas.
        Nada pode ser gravado (se você clicar em salvar, alterar ou excluir, aparece um aviso e os dados do aluno não mudam), e a visualização fica registrada na Auditoria.
      </p>
      {estado.erro && <div className="aviso erro">{estado.erro}</div>}
      <div className="linha-form">
        <div className="campo">
          <label htmlFor="ver-turma">Turma</label>
          <select id="ver-turma" value={turmaId} onChange={(e) => setTurmaId(e.target.value)}>
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>{t.nome} · {disciplinasDe(t).map((d) => disciplinaPorId(d)?.sigla || d).join(", ")} · {t.semestre}{papel === "admin" && t.professorNome ? ` · ${t.professorNome}` : ""}</option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="ver-aluno">Aluno</label>
          <select id="ver-aluno" value={matricula} onChange={(e) => setMatricula(e.target.value)} disabled={estado.lendo || !alunos.length}>
            {estado.lendo && <option>Lendo a lista…</option>}
            {!estado.lendo && !alunos.length && <option>Turma sem alunos</option>}
            {alunos.map((a) => <option key={a.matricula} value={a.matricula}>{a.nome} · {a.matricula}</option>)}
          </select>
        </div>
        <button className="botao" disabled={!aluno || !turma} onClick={() => entrarVisualizacao(uid, turma, aluno)}>Visualizar como este aluno →</button>
      </div>
    </section>
  );
}
