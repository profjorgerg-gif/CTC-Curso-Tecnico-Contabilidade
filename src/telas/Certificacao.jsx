// Certificação (aprovada em 02/12/2026): o professor escolhe a turma, o curso e os alunos e o CTC
// monta o certificado de conclusão de estudos (frente e verso) com as disciplinas em que cada aluno
// foi aprovado: carga horária, nota, frequência e conteúdo programático.
// Só lê notas e alunos; não grava nada no Firebase.
import { useEffect, useMemo, useState } from "react";
import { useTurmas } from "../lib/useTurmas";
import { alunosDaTurma } from "../lib/turmas";
import { traduzirErro } from "../lib/sessao";
import { disciplinaPorId } from "../dados/disciplinas";
import { fmtNota } from "../lib/notas";
import { CURSOS, conteudoDe, imprimirCertificados, lerResultados, numeroCertificado } from "../lib/certificados";

const lerLocal = (k, padrao) => { try { return localStorage.getItem(k) || padrao; } catch { return padrao; } };
const gravarLocal = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };

export default function Certificacao({ sessao }) {
  const { turmas, reais, carregando, erro } = useTurmas(sessao);
  const [turmaId, setTurmaId] = useState("");
  const minhasReais = reais.filter((r) => turmas.some((t) => t.id === r.id));
  const real = minhasReais.find((r) => r.id === turmaId) || minhasReais[0];
  return (
    <>
      <div>
        <h1>Certificação</h1>
        <p className="suave" style={{ maxWidth: 800 }}>
          Certificado de conclusão de estudos, frente e verso (A4 paisagem), emitido pela plataforma CTC — Conhecimento, Técnica e Competência.
          Entram só as disciplinas em que o aluno foi aprovado (média ≥ 6,0 e frequência ≥ 75%), com carga horária, nota e conteúdo programático no verso.
        </p>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {!carregando && minhasReais.length === 0 && <div className="aviso atencao">Nenhuma turma ainda. Crie uma em "Turmas e matrículas".</div>}
      {minhasReais.length > 0 && (
        <div className="campo" style={{ maxWidth: 520, flex: "none" }}>
          <label htmlFor="ce-turma">Turma</label>
          <select id="ce-turma" value={real?.id || ""} onChange={(e) => setTurmaId(e.target.value)}>
            {minhasReais.map((t) => <option key={t.id} value={t.id}>{t.nome} · {t.semestre}</option>)}
          </select>
        </div>
      )}
      {real && <CertificadosDaTurma key={real.id} sessao={sessao} real={real} discTurmas={turmas.filter((t) => t.id === real.id)} />}
    </>
  );
}

function CertificadosDaTurma({ sessao, real, discTurmas }) {
  const [alunos, setAlunos] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [msg, setMsg] = useState({});
  const chaveCurso = `ctc-cert-curso-${real.id}`;
  const salvoCurso = lerLocal(chaveCurso, CURSOS[0]);
  const [curso, setCurso] = useState(CURSOS.includes(salvoCurso) ? salvoCurso : "outro");
  const [outro, setOutro] = useState(CURSOS.includes(salvoCurso) ? "" : salvoCurso);
  const ano = String(real.semestre || "").slice(0, 4) || String(new Date().getFullYear());
  const [periodo, setPeriodo] = useState(String(real.semestre || ano));
  const [professor, setProfessor] = useState(sessao.perfil?.nome || sessao.usuario.displayName || "");
  const [local, setLocal] = useState(lerLocal("ctc-cert-local", "Blumenau"));
  const [data, setData] = useState(new Date().toLocaleDateString("sv-SE"));
  const [frequencia, setFrequencia] = useState(true);
  const [ch, setCh] = useState(() => Object.fromEntries(discTurmas.map((t) => [t.disciplina, disciplinaPorId(t.disciplina)?.ch ?? ""])));
  const [marcados, setMarcados] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const [a, r] = await Promise.all([alunosDaTurma(real.id), lerResultados(discTurmas)]);
        setAlunos(a); setResultado(() => r);
        const m = {};
        a.forEach((al) => { if (r(al.matricula).some((x) => x.aprovado)) m[al.matricula] = true; });
        setMarcados(m);
      } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
    })();
  }, [real.id]);

  const linhas = useMemo(() => (alunos && resultado ? alunos.map((a) => ({ ...a, res: resultado(a.matricula) })) : []), [alunos, resultado]);
  const cursoFinal = curso === "outro" ? outro.trim() : curso;
  const semCh = discTurmas.filter((t) => !Number(ch[t.disciplina]));

  // aprovado na turma = aprovado em todas as disciplinas da turma (que você acompanha)
  const aprovadoNaTurma = (l) => l.res.length > 0 && l.res.every((x) => x.aprovado);
  const emitir = (automatico = false) => {
    if (!cursoFinal) return setMsg({ tipo: "erro", texto: "Escolha ou digite o curso." });
    const escolhidos = automatico
      ? linhas.filter(aprovadoNaTurma)
      : linhas.filter((l) => marcados[l.matricula] && l.res.some((x) => x.aprovado));
    if (!escolhidos.length) return setMsg({ tipo: "erro", texto: automatico ? "Nenhum aluno aprovado em todas as disciplinas da turma ainda." : "Marque ao menos um aluno com disciplina aprovada." });
    const usadas = new Set(escolhidos.flatMap((l) => l.res.filter((x) => x.aprovado).map((x) => x.id)));
    if ([...usadas].some((id) => !Number(ch[id]))) return setMsg({ tipo: "erro", texto: "Informe a carga horária de todas as disciplinas dos certificados." });
    gravarLocal(chaveCurso, cursoFinal); gravarLocal("ctc-cert-local", local);
    try {
      imprimirCertificados(escolhidos.map((l) => ({
        aluno: l.nome, matricula: l.matricula, turma: real.nome, curso: cursoFinal, periodo, professor, local, data, frequencia,
        numero: numeroCertificado(real.id, l.matricula, ano),
        disciplinas: l.res.filter((x) => x.aprovado).map((x) => ({ ...x, nome: disciplinaPorId(x.id)?.nome || x.id, ch: Number(ch[x.id]), conteudo: conteudoDe(x.id) })),
      })));
      setMsg({ texto: `${automatico ? "Emissão automática da turma: " : ""}${escolhidos.length} certificado(s) gerado(s). Escolha "Salvar como PDF" ou a impressora; marque "Frente e verso".` });
    } catch (e) { setMsg({ tipo: "erro", texto: e.message }); }
  };

  if (!alunos) return <p className="suave">{msg.texto || "Carregando alunos e notas…"}</p>;
  const todosAprovados = linhas.filter((l) => l.res.some((x) => x.aprovado));
  const aprovadosTurma = linhas.filter(aprovadoNaTurma).length;

  return (
    <>
      <section className="cartao">
        <h2>Dados do certificado</h2>
        <div className="linha-form">
          <div className="campo" style={{ flex: "1 1 260px" }}>
            <label htmlFor="ce-curso">Curso</label>
            <select id="ce-curso" value={curso} onChange={(e) => setCurso(e.target.value)}>
              {CURSOS.map((c) => <option key={c} value={c}>{c}</option>)}
              <option value="outro">Outro…</option>
            </select>
          </div>
          {curso === "outro" && (
            <div className="campo" style={{ flex: "1 1 260px" }}>
              <label htmlFor="ce-outro">Nome do curso</label>
              <input id="ce-outro" value={outro} placeholder="Técnico em …" onChange={(e) => setOutro(e.target.value)} />
            </div>
          )}
          <div className="campo" style={{ flex: "1 1 220px" }}>
            <label htmlFor="ce-periodo">Período</label>
            <input id="ce-periodo" value={periodo} placeholder="fevereiro a julho de 2026" onChange={(e) => setPeriodo(e.target.value)} />
          </div>
        </div>
        <div className="linha-form">
          <div className="campo" style={{ flex: "1 1 260px" }}>
            <label htmlFor="ce-prof">Professor(a) que assina</label>
            <input id="ce-prof" value={professor} onChange={(e) => setProfessor(e.target.value)} />
          </div>
          <div className="campo" style={{ flex: "0 1 200px" }}>
            <label htmlFor="ce-local">Local</label>
            <input id="ce-local" value={local} onChange={(e) => setLocal(e.target.value)} />
          </div>
          <div className="campo" style={{ flex: "0 1 180px" }}>
            <label htmlFor="ce-data">Data</label>
            <input id="ce-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
        </div>
        <label className="pequeno" style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input type="checkbox" checked={frequencia} onChange={(e) => setFrequencia(e.target.checked)} /> Mostrar a frequência no verso
        </label>
        <h3 className="pequeno" style={{ margin: "6px 0 0", color: "var(--destaque)" }}>Carga horária por disciplina</h3>
        <p className="pequeno suave" style={{ margin: 0 }}>Vem da matriz do curso; ajuste se no curso escolhido for diferente.</p>
        <div className="linha-form">
          {discTurmas.map((t) => (
            <div key={t.disciplina} className="campo" style={{ flex: "0 1 200px" }}>
              <label htmlFor={`ce-ch-${t.disciplina}`}>{disciplinaPorId(t.disciplina)?.nome} (h)</label>
              <input id={`ce-ch-${t.disciplina}`} type="number" min="1" value={ch[t.disciplina]} onChange={(e) => setCh({ ...ch, [t.disciplina]: e.target.value })} />
            </div>
          ))}
        </div>
        {semCh.length > 0 && <div className="aviso atencao pequeno">Sem carga horária: {semCh.map((t) => disciplinaPorId(t.disciplina)?.nome).join(", ")}. Digite antes de emitir.</div>}
      </section>

      <section className="cartao" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 420px" }}>
          <h2 style={{ margin: 0 }}>Emissão automática da turma</h2>
          <p className="pequeno suave" style={{ margin: "4px 0 0" }}>
            Gera de uma vez os certificados de todos os alunos <b>aprovados em todas as disciplinas</b> da turma ({discTurmas.map((t) => disciplinaPorId(t.disciplina)?.sigla).join(", ")}).
            Quem ficou reprovado em alguma disciplina fica de fora — para esses, use a seleção manual abaixo.
          </p>
        </div>
        <button className="botao" disabled={!aprovadosTurma} onClick={() => emitir(true)}>Emitir para os aprovados ({aprovadosTurma})</button>
      </section>

      <section className="cartao sem-padding">
        <div className="cartao-topo">
          <h2>Seleção manual</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="botao secundario pequeno" onClick={() => setMarcados(Object.fromEntries(todosAprovados.map((l) => [l.matricula, true])))}>Marcar todos com aprovação</button>
            <button className="botao secundario pequeno" onClick={() => setMarcados({})}>Desmarcar</button>
            <button className="botao pequeno" onClick={() => emitir(false)}>Emitir certificados ({Object.values(marcados).filter(Boolean).length})</button>
          </div>
        </div>
        <div className="tabela-caixa">
          <table>
            <thead><tr><th></th><th>Aluno</th><th>Matrícula</th>{discTurmas.map((t) => <th key={t.disciplina} title={disciplinaPorId(t.disciplina)?.nome}>{disciplinaPorId(t.disciplina)?.sigla}</th>)}<th>Situação</th><th>No certificado</th></tr></thead>
            <tbody>
              {linhas.length === 0 && <tr><td colSpan={5 + discTurmas.length} className="suave">Nenhum aluno na turma.</td></tr>}
              {linhas.map((l) => {
                const aprov = l.res.filter((x) => x.aprovado);
                return (
                  <tr key={l.matricula}>
                    <td><input type="checkbox" aria-label={`Emitir para ${l.nome}`} disabled={!aprov.length} checked={!!marcados[l.matricula]} onChange={(e) => setMarcados({ ...marcados, [l.matricula]: e.target.checked })} /></td>
                    <td>{l.nome}</td>
                    <td className="mono pequeno">{l.matricula}</td>
                    {l.res.map((x) => (
                      <td key={x.id} title={x.aprovado ? "Aprovado" : x.motivo}>
                        <span className={`selo ${x.aprovado ? "verde" : x.media == null ? "cinza" : "vermelho"}`}>{fmtNota(x.media)}{x.freq != null ? ` · ${x.freq}%` : ""}</span>
                      </td>
                    ))}
                    <td>{aprovadoNaTurma(l) ? <span className="selo verde">Aprovado</span> : aprov.length ? <span className="selo ocre">Aprovado em parte</span> : <span className="selo cinza">Não aprovado</span>}</td>
                    <td className="pequeno">{aprov.length ? aprov.map((x) => disciplinaPorId(x.id)?.sigla).join(", ") : <span className="suave">nenhuma disciplina aprovada</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {msg.texto && <div className={`aviso ${msg.tipo || ""}`} style={{ margin: "0 18px 16px" }} role="status">{msg.texto}</div>}
      </section>
      <p className="pequeno suave">Nota = média final da disciplina (as mesmas notas do boletim). Para imprimir em frente e verso, marque "Frente e verso" (virar pela borda longa) na janela de impressão.</p>
    </>
  );
}
