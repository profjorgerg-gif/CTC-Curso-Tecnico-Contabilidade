// Tutoriais em vídeo (aprovado em 04/12/2026): botão "▶ Tutorial", player em janela e central de tutoriais.
import { useState } from "react";
import { MANUAL_ALUNO, MANUAL_PROFESSOR } from "../dados/manuais";
import { ministrarDo, tutoriaisDe } from "../dados/tutoriais";

const secaoDoManual = (t) => (t.papel === "aluno" ? MANUAL_ALUNO : MANUAL_PROFESSOR).find((s) => s.id === t.manual);

export function PlayerTutorial({ tutorial, aoFechar }) {
  const s = secaoDoManual(tutorial);
  return (
    <div className="tut-fundo" role="dialog" aria-modal="true" aria-label={tutorial.titulo} onClick={aoFechar}>
      <div className="tut-janela" onClick={(e) => e.stopPropagation()}>
        <div className="tut-topo">
          <div><span className="mono pequeno suave">TUTORIAL · {tutorial.duracao}</span><h2 style={{ margin: 0 }}>{tutorial.titulo}</h2></div>
          <button className="botao secundario pequeno" onClick={aoFechar}>Fechar ✕</button>
        </div>
        {tutorial.arquivo ? (
          <video className="tut-video" src={`/tutoriais/${tutorial.arquivo}`} poster={`/tutoriais/${tutorial.arquivo.replace(/\.mp4$/, ".jpg")}`} controls autoPlay playsInline preload="metadata" />
        ) : (
          <div className="tut-video tut-producao">
            <span className="tut-play">▶</span>
            <strong>Vídeo em produção</strong>
            <span className="pequeno">Gravado pelo robô na tela do CTC, com narração da voz de IA. Enquanto isso, o roteiro está abaixo.</span>
          </div>
        )}
        {s && (
          <div>
            <h3 className="pequeno" style={{ margin: "0 0 6px", color: "var(--destaque)" }}>Roteiro do vídeo (do manual)</h3>
            <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>{s.passos.map((p) => <li key={p} className="pequeno">{p}</li>)}</ol>
          </div>
        )}
      </div>
    </div>
  );
}

export function BotaoTutorial({ tutorial, rotulo = "▶ Tutorial", className = "botao secundario pequeno" }) {
  const [aberto, setAberto] = useState(false);
  if (!tutorial) return null;
  return (
    <>
      <button type="button" className={`${className} botao-tutorial`} title={`Tutorial em vídeo: ${tutorial.titulo}`} onClick={() => setAberto(true)}>{rotulo}</button>
      {aberto && <PlayerTutorial tutorial={tutorial} aoFechar={() => setAberto(false)} />}
    </>
  );
}

// "Comece aqui" no Início
export function ComeceAqui({ papel }) {
  const lista = tutoriaisDe(papel).filter((t) => t.grupo === "Comece aqui" && t.arquivo);
  if (!lista.length) return null;
  const [aberto, setAberto] = useState(null);
  return (
    <section className="cartao tut-comece">
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <span className="tut-play grande">▶</span>
        <div style={{ flex: "1 1 300px" }}>
          <h2 style={{ margin: 0 }}>Comece aqui</h2>
          <p className="suave pequeno" style={{ margin: "4px 0 0" }}>{papel === "aluno" ? "Assista antes da primeira aula: como o CTC funciona e como entrar." : "O CTC do professor em poucos minutos: o que fazer, em que ordem e onde."}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {lista.map((t) => <button key={t.id} className="botao pequeno" onClick={() => setAberto(t)}>▶ {(x => x[0].toUpperCase() + x.slice(1))(t.titulo.replace("Comece aqui: ", ""))} · {t.duracao}</button>)}
        </div>
      </div>
      {aberto && <PlayerTutorial tutorial={aberto} aoFechar={() => setAberto(null)} />}
    </section>
  );
}

// Central de tutoriais (Ajuda do aluno / Guia Pedagógico do professor)
export function CentralTutoriais({ papel, comConteudo = false }) {
  const proprios = tutoriaisDe(papel);
  // o professor também vê os tutoriais do aluno (para indicar à turma)
  const lista = papel === "aluno" ? proprios : [...proprios, ...tutoriaisDe("aluno").map((t) => ({ ...t, grupo: `Tutoriais do aluno · ${t.grupo}` }))];
  const grupos = [...new Set(lista.map((t) => t.grupo))];
  const [aberto, setAberto] = useState(null);
  const prontos = lista.filter((t) => t.arquivo).length;
  return (
    <>
      <section className="cartao">
        <h2 style={{ margin: 0 }}>Tutoriais em vídeo</h2>
        <p className="suave pequeno" style={{ margin: 0 }}>
          Vídeos curtos sobre como usar cada tela, na ordem do menu. {prontos} de {lista.length} já estão prontos; os marcados "Em produção" entram aqui assim que forem gravados.
        </p>
      </section>
      {grupos.map((g) => (
        <section key={g} className="cartao sem-padding">
          <div className="cartao-topo"><h2>{g}</h2></div>
          <ul className="tut-lista">
            {lista.filter((t) => t.grupo === g).map((t) => (
              <li key={t.id}>
                <button type="button" disabled={!t.arquivo} onClick={() => setAberto(t)} style={t.arquivo ? {} : { cursor: "default", opacity: 0.55 }}>
                  <span className="tut-play">▶</span>
                  <span style={{ flex: 1 }}>{t.titulo}</span>
                  <span className="pequeno suave">{t.duracao}</span>
                  <span className={`selo ${t.arquivo ? "verde" : "cinza"}`}>{t.arquivo ? "Assistir" : "Em produção"}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {comConteudo && (
        <section className="cartao">
          <h2 style={{ margin: 0 }}>Vídeos de conteúdo</h2>
          <p className="suave pequeno" style={{ margin: 0 }}>
            <b>Vídeo-aulas para os alunos</b> ficam em cada módulo (Disciplinas → disciplina → módulo). <b>Como ministrar o módulo</b> — vídeo só para o professor, com a sequência da aula, os pontos de atenção e os erros mais comuns dos alunos — fica no mesmo lugar, numa seção que o aluno não vê.
          </p>
        </section>
      )}
      {aberto && <PlayerTutorial tutorial={aberto} aoFechar={() => setAberto(null)} />}
    </>
  );
}

// "Como ministrar este módulo" — só o professor vê (página do módulo)
export function ComoMinistrar({ disciplina, n, titulo }) {
  // com vídeo: botão para assistir; sem vídeo: só uma linha discreta (sem ocupar a página do módulo)
  const [aberto, setAberto] = useState(false);
  const [vendo, setVendo] = useState(false);
  const video = ministrarDo(disciplina.id, n);
  return (
    <section className="cartao tut-ministrar" aria-label="Como ministrar este módulo" style={{ padding: "10px 16px", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <strong style={{ fontSize: 14 }}>🎓 Para o professor: como ministrar este módulo <span className="selo ocre" style={{ marginLeft: 6 }}>só o professor vê</span></strong>
        <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {video
            ? <button type="button" className="botao pequeno" onClick={() => setVendo(true)}>▶ Assistir · {video.duracao}</button>
            : <>
                <span className="selo cinza">Em produção</span>
                <button type="button" className="botao secundario pequeno" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>{aberto ? "Fechar" : "O que vai ter"}</button>
              </>}
        </span>
      </div>
      {!video && aberto && (
        <p className="pequeno suave" style={{ margin: 0 }}>
          {disciplina.sigla} · Módulo {String(n).padStart(2, "0")} — {titulo}: vídeo com a sequência sugerida da aula, exemplos para o quadro, pontos de atenção e os erros mais comuns dos alunos neste módulo.
        </p>
      )}
      {vendo && <PlayerTutorial tutorial={{ ...video, titulo: `Como ministrar · ${video.titulo}` }} aoFechar={() => setVendo(false)} />}
    </section>
  );
}

// Vídeos do CTC ligados a um módulo: cartões com capa; abrem no mesmo player dos tutoriais
export function TutoriaisDoModulo({ lista, titulo = "Tutoriais do CTC para a prática deste módulo", texto = "Como fazer no CTC o que este módulo ensina, na sua empresa." }) {
  const [aberto, setAberto] = useState(null);
  if (!lista.length) return null;
  return (
    <section className="cartao" aria-label={titulo}>
      <h2 style={{ margin: 0 }}>▶ {titulo} ({lista.length})</h2>
      <p className="suave pequeno" style={{ margin: 0 }}>{texto}</p>
      <div className="tut-cartoes">
        {lista.map((t) => (
          <button key={t.id} type="button" className="tut-cartao" onClick={() => setAberto(t)}>
            <span className="tut-capa" style={{ backgroundImage: `url(/tutoriais/${t.arquivo.replace(/\.mp4$/, ".jpg")})` }}><span className="tut-play">▶</span></span>
            <span className="tut-cartao-texto"><strong>{t.titulo}</strong><span className="pequeno suave">{t.duracao}</span></span>
          </button>
        ))}
      </div>
      {aberto && <PlayerTutorial tutorial={aberto} aoFechar={() => setAberto(null)} />}
    </section>
  );
}
