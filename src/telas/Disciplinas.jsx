import { DISCIPLINAS, disciplinaPorId } from "../dados/disciplinas";
import { useTurmas } from "../lib/useTurmas";
import { EMENTAS, FONTE_EMENTAS } from "../dados/ementas";
import { teoriaDo } from "../dados/teoria";
import Teoria from "../componentes/Teoria";
import { praticasDo } from "../dados/praticas";
import BalancoSucessivo from "../componentes/BalancoSucessivo";
import Razonetes from "../componentes/Razonetes";
import FichaEstoque from "../componentes/FichaEstoque";
import BalanceteExercicio from "../componentes/BalanceteExercicio";
import MontarDreExercicio from "../componentes/MontarDreExercicio";
import MontarLinhasExercicio from "../componentes/MontarLinhasExercicio";
import { useEffect, useState } from "react";
import { usePlano } from "../lib/contabil";
import { estudado, marcarEstudado, passoDo, situacaoDoAluno } from "../lib/trilha";
import { somenteLeitura } from "../lib/visualizacao";
import { registrarProgresso } from "../lib/progresso";
import { idEmpresa } from "../lib/empresas";
import VideoAulas from "../componentes/VideoAulas";
import { ComoMinistrar, TutoriaisDoModulo } from "../componentes/Tutoriais";
import { SlidesDoModulo } from "./Slides";
import ClassificarContas from "../componentes/ClassificarContas";
import { tutoriaisDaDisciplina, tutoriaisDoModulo } from "../dados/tutoriais";
import { GERAL, chaveModulo, lerVideos } from "../lib/videoaulas";
import { imprimirCaderno } from "../lib/caderno";
import { cabecalhoDaEscola } from "../lib/planos";

// Ementa oficial do componente curricular (texto literal do documento da SED/SC)
// Corpo de uma ementa (a principal ou a de outro curso, em "outras")
function CorpoEmenta({ e }) {
  const titulo = { fontSize: 13, fontWeight: 600, color: "var(--destaque)", textTransform: "uppercase", letterSpacing: 0.4, margin: "0 0 6px" };
  const lista = { margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 };
  const f = e.fonte || FONTE_EMENTAS;
  return (
    <>
      {e.curso && <p className="pequeno suave" style={{ margin: 0 }}>{e.curso}{e.ch ? ` · ${e.ch} h` : ""}</p>}
      {e.objetivo?.length > 0 && (
        <div>
          <h3 style={titulo}>Objetivo de aprendizagem</h3>
          {e.objetivo.length === 1 ? <p>{e.objetivo[0]}</p> : <ul style={lista}>{e.objetivo.map((o) => <li key={o}>{o}</li>)}</ul>}
        </div>
      )}
      <div>
        <h3 style={titulo}>Objeto do Conhecimento</h3>
        {e.topicos?.length
          ? (
            <ol style={{ ...lista, gap: 8 }}>
              {e.topicos.map((t, i) => (
                <li key={t.t}>
                  <strong>{t.t}</strong>{t.nota && <span className="pequeno suave"> ({t.nota})</span>}
                  <ol style={{ ...lista, listStyle: "none", paddingLeft: 4, marginTop: 4 }}>
                    {t.itens.map((it, j) => <li key={it}><span className="mono pequeno suave">{i + 1}.{j + 1}</span> {it}</li>)}
                  </ol>
                </li>
              ))}
            </ol>
          )
          : <p>{e.objeto}</p>}
      </div>
      <div>
        <h3 style={titulo}>Habilidade</h3>
        <ul style={lista}>{e.habilidade.map((h) => <li key={h}>{h}</li>)}</ul>
      </div>
      <div>
        <h3 style={titulo}>Referência Bibliográfica Básica</h3>
        <ul style={lista}>{e.basica.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
      <div>
        <h3 style={titulo}>Referência Bibliográfica Complementar</h3>
        {e.complementar.length
          ? <ul style={lista}>{e.complementar.map((r) => <li key={r}>{r}</li>)}</ul>
          : <p className="suave">Não consta no documento para este componente.</p>}
      </div>
      <p className="pequeno suave" style={{ borderTop: "1px solid var(--linha-suave)", paddingTop: 10, margin: 0 }}>
        Fonte: {f.autor} <strong>{f.titulo}</strong>{f.resto} {e.paginas}.
      </p>
    </>
  );
}

function Ementa({ e }) {
  return (
    <section className="cartao" aria-labelledby="titulo-ementa">
      <h2 id="titulo-ementa">Ementa oficial</h2>
      <CorpoEmenta e={e} />
      {(e.outras || []).map((o) => (
        <details key={o.curso} className="ementa-outra">
          <summary><strong>Ementa em outro curso:</strong> {o.curso}{o.ch ? ` · ${o.ch} h` : ""}</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}><CorpoEmenta e={{ ...o, curso: "" }} /></div>
        </details>
      ))}
    </section>
  );
}

// Caderno de estudos da disciplina (apostila para imprimir ou salvar em PDF; proposta de 14/12/2026)
function CadernoDeEstudos({ disciplina, papel }) {
  const professor = papel !== "aluno";
  const [respostas, setRespostas] = useState(false);
  const [escola, setEscola] = useState(false);
  const [erro, setErro] = useState("");
  const prontos = disciplina.modulos.filter((_, i) => teoriaDo(disciplina.id, i + 1)).length;
  if (!prontos) return null;
  const abrir = () => { setErro(""); imprimirCaderno(disciplina.id, { respostas: professor && respostas, cabecalhoEscola: professor && escola, cabecalhoHtml: escola ? cabecalhoDaEscola() : "" }).catch((e) => setErro(e.message)); };
  return (
    <section className="cartao" aria-labelledby="titulo-caderno" style={{ gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h2 id="titulo-caderno" style={{ margin: 0 }}>Caderno de estudos</h2>
          <p className="pequeno suave" style={{ margin: "4px 0 0" }}>A apostila da disciplina para imprimir ou salvar em PDF: teoria dos {prontos} módulo(s), exercícios com espaço para resolver, o passo no CTC e as referências.</p>
        </div>
        <button className="botao primario" onClick={abrir}>Imprimir / salvar em PDF</button>
      </div>
      {professor && (
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }} className="pequeno">
          <label><input type="checkbox" checked={respostas} onChange={(e) => setRespostas(e.target.checked)} /> incluir as respostas comentadas (versão do professor)</label>
          <label><input type="checkbox" checked={escola} onChange={(e) => setEscola(e.target.checked)} /> com o cabeçalho do CEDUP na capa</label>
        </div>
      )}
      {erro && <div className="aviso erro">{erro}</div>}
    </section>
  );
}

export default function Disciplinas({ sessao, papel, ir, rota }) {
  const { turmas, carregando } = useTurmas(sessao);
  const minhas = new Set(turmas.map((t) => t.disciplina));
  const lista = papel === "aluno" ? DISCIPLINAS.filter((d) => minhas.has(d.id)) : DISCIPLINAS;
  const atual = rota[0] && disciplinaPorId(rota[0]);

  // aluno: situação em cada módulo (estudado · questionário · prática)
  const { plano } = usePlano();
  const [situacao, setSituacao] = useState(null);
  const turmaDaDisc = atual && papel === "aluno" ? turmas.find((t) => t.disciplina === atual.id) : null;
  useEffect(() => {
    setSituacao(null);
    if (!turmaDaDisc || !plano || rota[1]) return;
    situacaoDoAluno(turmaDaDisc, sessao.perfil?.matricula, plano, atual.id, atual.modulos.length).then(setSituacao).catch(() => setSituacao(null));
  }, [turmaDaDisc?.id, !!plano, rota[1]]);

  // vídeo-aulas da disciplina (todas as turmas veem os mesmos; só o administrador cadastra)
  const admin = papel === "admin";
  const [videos, setVideos] = useState({});
  useEffect(() => {
    setVideos({});
    if (atual) lerVideos(atual.id).then(setVideos).catch(() => setVideos({}));
  }, [atual?.id]);
  const nVideos = (n) => (videos[chaveModulo(n)] || []).length;

  // módulo aberto: teoria (rota disciplinas/{id}/m01)
  const nModulo = atual && /^m\d+$/.test(rota[1] || "") ? Number(rota[1].slice(1)) : null;
  const teoria = nModulo ? teoriaDo(atual.id, nModulo) : null;
  if (atual && teoria && (papel !== "aluno" || minhas.has(atual.id))) {
    return (
      <>
        <button className="botao secundario pequeno" style={{ alignSelf: "flex-start" }} onClick={() => ir("disciplinas", atual.id)}>← {atual.nome}</button>
        <div>
          <span className="mono pequeno suave">{atual.sigla} · MÓDULO {String(nModulo).padStart(2, "0")}</span>
          <h1>{teoria.titulo}</h1>
          <p className="suave">{teoria.resumo}</p>
        </div>
        {papel !== "aluno" && <ComoMinistrar disciplina={atual} n={nModulo} titulo={atual.modulos[nModulo - 1]} />}
        {papel !== "aluno" && <SlidesDoModulo key={`sl-${atual.id}-${nModulo}`} disciplina={atual} n={nModulo} />}
        <VideoAulas key={`${atual.id}-${nModulo}`} disciplina={atual} chave={chaveModulo(nModulo)} todos={videos} aoMudar={setVideos} admin={admin} />
        <TutoriaisDoModulo lista={tutoriaisDoModulo(atual.id, nModulo)} />
        <Teoria teoria={teoria} />
        {praticasDo(atual.id, nModulo).map((ex) => (ex.tipo === "balanco-sucessivo" ? <BalancoSucessivo key={ex.id} ex={ex} /> : ex.tipo === "razonetes" ? <Razonetes key={ex.id} ex={ex} /> : ex.tipo === "classificar-contas" ? <ClassificarContas key={ex.id} ex={ex} /> : ex.tipo === "ficha-estoque" ? <FichaEstoque key={ex.id} ex={ex} /> : ex.tipo === "balancete" ? <BalanceteExercicio key={ex.id} ex={ex} /> : ex.tipo === "montar-dre" ? <MontarDreExercicio key={ex.id} ex={ex} /> : ex.tipo === "montar-linhas" ? <MontarLinhasExercicio key={ex.id} ex={ex} /> : null))}
        <ProximoPasso disciplina={atual} n={nModulo} papel={papel} ir={ir} empresaId={turmaDaDisc && sessao.perfil?.matricula ? idEmpresa(turmaDaDisc, sessao.perfil.matricula) : null} />
      </>
    );
  }

  // módulo ainda sem teoria, mas com vídeos (ou o administrador cadastrando)
  if (atual && nModulo && !teoria && (nVideos(nModulo) > 0 || admin) && (papel !== "aluno" || minhas.has(atual.id))) {
    return (
      <>
        <button className="botao secundario pequeno" style={{ alignSelf: "flex-start" }} onClick={() => ir("disciplinas", atual.id)}>← {atual.nome}</button>
        <div>
          <span className="mono pequeno suave">{atual.sigla} · MÓDULO {chaveModulo(nModulo)}</span>
          <h1>{atual.modulos[nModulo - 1] || `Módulo ${chaveModulo(nModulo)}`}</h1>
          <p className="suave">O texto deste módulo ainda está em preparação; por enquanto, as vídeo-aulas.</p>
        </div>
        <VideoAulas key={`${atual.id}-${nModulo}`} disciplina={atual} chave={chaveModulo(nModulo)} todos={videos} aoMudar={setVideos} admin={admin} />
      </>
    );
  }

  if (atual && (papel !== "aluno" || minhas.has(atual.id))) {
    const turmasDaDisc = turmas.filter((t) => t.disciplina === atual.id);
    return (
      <>
        <button className="botao secundario pequeno" style={{ alignSelf: "flex-start" }} onClick={() => ir("disciplinas")}>← Todas as disciplinas</button>
        <div>
          <span className="mono pequeno suave">ETAPA {atual.etapa} · {atual.sigla}</span>
          <h1>{atual.nome}</h1>
        </div>
        <ResumoVideos disc={atual} videos={videos} ir={ir} />
        {EMENTAS[atual.id] && <Ementa e={EMENTAS[atual.id]} />}
        <CadernoDeEstudos key={`cad-${atual.id}`} disciplina={atual} papel={papel} />
        <VideoAulas key={`${atual.id}-geral`} disciplina={atual} chave={GERAL} titulo="Vídeos gerais da disciplina" todos={videos} aoMudar={setVideos} admin={admin} />
        <section className="cartao sem-padding">
          <div className="cartao-topo"><h2>Módulos</h2></div>
          {atual.modulos.length === 0 && <p className="suave" style={{ padding: 18 }}>{EMENTAS[atual.id] ? "Módulos ainda não definidos — aguardando a aprovação da lista de módulos." : "Módulos ainda não definidos — aguardando a ementa."}</p>}
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {atual.modulos.map((m, i) => {
              const tem = !!teoriaDo(atual.id, i + 1);
              return (
                <li key={m} style={{ display: "flex", gap: 14, padding: "12px 18px", borderTop: "1px solid var(--linha-suave)", alignItems: "center" }}>
                  <span className="mono" style={{ color: "var(--destaque)", fontWeight: 600, minWidth: 28 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                    {m}
                    {(tem && situacao?.[i + 1]) || nVideos(i + 1) > 0 || tutoriaisDoModulo(atual.id, i + 1).length > 0 ? (
                      <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {tem && situacao?.[i + 1] && <SeloTrilha s={situacao[i + 1]} />}
                        {nVideos(i + 1) > 0 && <span className="selo azul">▶ Vídeo-aulas ({nVideos(i + 1)})</span>}
                        {tutoriaisDoModulo(atual.id, i + 1).length > 0 && <span className="selo azul">▶ Tutoriais do CTC ({tutoriaisDoModulo(atual.id, i + 1).length})</span>}
                      </span>
                    ) : null}
                  </span>
                  {tem ? <button className="botao pequeno" onClick={() => ir("disciplinas", atual.id, `m${chaveModulo(i + 1)}`)}>Estudar</button>
                    : nVideos(i + 1) > 0 ? <button className="botao pequeno" onClick={() => ir("disciplinas", atual.id, `m${chaveModulo(i + 1)}`)}>▶ Assistir</button>
                    : admin ? <span style={{ display: "flex", gap: 6, alignItems: "center" }}><span className="selo cinza">Em preparação</span><button className="botao secundario pequeno" onClick={() => ir("disciplinas", atual.id, `m${chaveModulo(i + 1)}`)}>+ Vídeos</button></span>
                    : <span className="selo cinza">Em preparação</span>}
                </li>
              );
            })}
          </ol>
        </section>
        {papel !== "aluno" && (
          <section className="cartao">
            <h2>Turmas desta disciplina</h2>
            {turmasDaDisc.length === 0
              ? <p className="suave">Nenhuma turma ainda. <button className="botao secundario pequeno" onClick={() => ir("turmas")}>Criar turma</button></p>
              : turmasDaDisc.map((t) => <p key={t.chave}>{t.nome} <span className="suave pequeno">· {t.semestre}</span></p>)}
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <div>
        <h1>{papel === "aluno" ? "Minhas disciplinas" : "Disciplinas"}</h1>
        <p className="suave">
          {papel === "aluno"
            ? "Aparecem só as disciplinas das turmas em que a sua matrícula está."
            : "Cada disciplina é um módulo do CTC. Todas usam o mesmo login, as mesmas turmas e o mesmo Banco de Dados."}
        </p>
      </div>
      {!carregando && lista.length === 0 && <div className="aviso atencao">Você ainda não está em nenhuma turma.</div>}
      <div className="grade">
        {lista.map((d) => (
          <article key={d.id} className="cartao">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="mono" style={{ fontSize: 22, fontWeight: 600, color: "var(--destaque)" }}>{d.sigla}</span>
              <span className="mono pequeno suave">ETAPA {d.etapa}</span>
            </div>
            <h2>{d.nome}</h2>
            <button className="botao pequeno" style={{ alignSelf: "flex-end", marginTop: "auto" }} onClick={() => ir("disciplinas", d.id)}>Abrir</button>
          </article>
        ))}
      </div>
    </>
  );
}

// vídeos da disciplina (no alto da página da disciplina): os tutoriais do CTC, para assistir aqui mesmo
function ResumoVideos({ disc, videos }) {
  const tut = tutoriaisDaDisciplina(disc.id);
  const aulas = Object.values(videos || {}).reduce((s, l) => s + l.length, 0);
  if (!tut.length) return null;
  return (
    <TutoriaisDoModulo lista={tut} titulo="Vídeos desta disciplina"
      texto={`Tutoriais do CTC para a prática da disciplina${aulas ? ` · ${aulas} vídeo-aula(s) nos módulos` : ""}. Clique para assistir. Na lista de módulos abaixo, o selo ▶ mostra em quais módulos cada vídeo aparece.`} />
  );
}

// selos da trilha no card do módulo (aluno)
function SeloTrilha({ s }) {
  const selo = (estado, rotulo) => estado && <span className={`selo ${estado === "feito" ? "verde" : "cinza"}`}>{estado === "feito" ? "✓ " : ""}{rotulo}</span>;
  return (
    <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {selo(s.estudado ? "feito" : "pendente", "Estudado")}
      {selo(s.questionario, "Questionário")}
      {selo(s.pratica, "Prática no CTC")}
    </span>
  );
}

// fim da página do módulo: o que fazer agora (aluno) ou como usar com a turma (professor)
function ProximoPasso({ disciplina, n, papel, ir, empresaId }) {
  const passo = passoDo(disciplina.id, n);
  const [feito, setFeito] = useState(() => estudado(disciplina.id, n));
  const proximo = n < disciplina.modulos.length && teoriaDo(disciplina.id, n + 1) ? n + 1 : null;
  const irProximo = proximo && (
    <button className="botao secundario" onClick={() => ir("disciplinas", disciplina.id, `m${String(proximo).padStart(2, "0")}`)}>Próximo módulo: {String(proximo).padStart(2, "0")} →</button>
  );
  if (papel !== "aluno") {
    return (
      <section className="cartao" style={{ gap: 10 }}>
        <h2>Próximo passo do aluno</h2>
        {passo && <p style={{ margin: 0 }}>{passo.texto}</p>}
        <p className="pequeno suave" style={{ margin: 0 }}>Questionários deste módulo: Turmas e alunos → turma → Exercícios da turma → Lista de questões teóricas. Nas listas de escrituração, escolha o nível de ajuda de cada lista.</p>
        {irProximo && <div>{irProximo}</div>}
      </section>
    );
  }
  const alternar = () => {
    if (somenteLeitura()) { window.dispatchEvent(new Event("ctc-somente-leitura")); return; }
    marcarEstudado(disciplina.id, n, !feito); setFeito(!feito);
    registrarProgresso(empresaId, `estudado-${disciplina.id}-${String(n).padStart(2, "0")}`, !feito); // o professor vê no Painel
  };
  return (
    <section className="cartao" style={{ gap: 12 }}>
      <h2>Próximo passo</h2>
      <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8, lineHeight: 1.55 }}>
        <li>Releia os destaques e os exemplos deste módulo.</li>
        {passo && <li>{passo.texto}</li>}
        <li>Responda o questionário do módulo quando o professor enviar (menu Questionários).</li>
      </ol>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {passo?.destino && <button className="botao" onClick={() => ir(...passo.destino)}>{passo.botao}</button>}
        <button className={`botao ${feito ? "secundario" : ""}`} onClick={alternar}>{feito ? "✓ Estudado (desmarcar)" : "Marcar como estudado"}</button>
        {irProximo}
      </div>
    </section>
  );
}
