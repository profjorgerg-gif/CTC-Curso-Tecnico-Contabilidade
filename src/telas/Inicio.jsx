import { DISCIPLINAS } from "../dados/disciplinas";
import { useEffect, useState } from "react";
import { useTurmas } from "../lib/useTurmas";
import { lerUltimoBackup } from "../lib/backup";
import { UltimoBackup } from "./Backup";
import PainelProfessor from "./PainelProfessor";
import PendenciasProfessor from "../componentes/PendenciasProfessor";
import { AULAS } from "../dados/aulas";
import { ComeceAqui } from "../componentes/Tutoriais";
import { tutoriaisDaDisciplina } from "../dados/tutoriais";
import { contarVideoaulas } from "../lib/videoaulas";
import { situacaoDaSemana } from "../lib/cronograma";
import { dataBR } from "../lib/contabil";

const INTRO = {
  aluno: "Aqui ficam as suas disciplinas, as turmas em que você está matriculado e as consultas ao Banco de Dados do curso.",
  professor: "Crie turmas com a lista de alunos, acompanhe as disciplinas e mantenha as tabelas e questões comuns do curso.",
  admin: "Você autoriza professores e administradores, mantém as tabelas e questões do curso e enxerga todas as turmas.",
};

export default function Inicio({ sessao, papel, ir }) {
  const { turmas, carregando, erro } = useTurmas(sessao);
  const minhas = new Set(turmas.map((t) => t.disciplina));
  const primeiroNome = (sessao.perfil?.nome || sessao.usuario.displayName || "").split(" ")[0];
  const [aulas, setAulas] = useState({});
  useEffect(() => { contarVideoaulas().then(setAulas).catch(() => setAulas({})); }, []);
  const nVid = (id) => tutoriaisDaDisciplina(id).length + (aulas[id] || 0) + AULAS.filter((a) => a.disciplina === id).length;

  return (
    <>
      <div>
        <h1>Olá, {primeiroNome}</h1>
        <p className="suave" style={{ maxWidth: 680 }}>{INTRO[papel]}</p>
      </div>

      <ComeceAqui papel={papel} />
      {papel === "aluno" && turmas.filter((t) => t.avaliacao?.cronograma).map((t) => <SemanaDoAluno key={t.chave} turma={t} ir={ir} />)}
      {papel === "admin" && <AvisoBackup ir={ir} />}
      {papel !== "aluno" && <PendenciasProfessor sessao={sessao} ir={ir} />}
      {papel !== "aluno" && <PainelProfessor sessao={sessao} ir={ir} />}

      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2>Trilha do curso</h2>
        {papel === "aluno" && (
          <p className="suave pequeno">Você acessa as etapas em que está matriculado. As bloqueadas aparecem para você saber onde está no curso.</p>
        )}
        {erro && <div className="aviso erro">{erro}</div>}
        <div className="trilha">
          {DISCIPLINAS.map((d) => {
            const bloqueada = papel === "aluno" && !minhas.has(d.id);
            const status = papel === "aluno"
              ? (bloqueada ? ["Bloqueada", "cinza"] : ["Em andamento", "cheio"])
              : (minhas.has(d.id) ? [papel === "admin" ? "Com turma" : "Sua turma", "verde"] : ["Sem turma", "cinza"]);
            return (
              <button key={d.id} className={`etapa${bloqueada ? " bloqueada" : ""}${!bloqueada && minhas.has(d.id) ? " atual" : ""}`}
                disabled={bloqueada || carregando} onClick={() => ir("disciplinas", d.id)}
                aria-label={`${d.nome} — ${status[0]}`}>
                <span className="mono pequeno suave">ETAPA {d.etapa}</span>
                <span className="sigla">{d.sigla}</span>
                <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3 }}>{d.nome}</span>
                <span className={`selo ${status[1]}`} style={{ alignSelf: "flex-start" }}>{carregando ? "…" : status[0]}</span>
                {nVid(d.id) > 0 && <span className="selo azul" style={{ alignSelf: "flex-start" }}>▶ {nVid(d.id)} vídeo(s)</span>}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

// Aluno: o módulo previsto para esta semana e as próximas datas (cronograma da turma, 10/12/2026)
function SemanaDoAluno({ turma, ir }) {
  const d = DISCIPLINAS.find((x) => x.id === turma.disciplina);
  const s = situacaoDaSemana(turma.avaliacao.cronograma, turma.disciplina);
  if (!s || !d) return null;
  const sem = s.semana;
  return (
    <section className="cartao crono-aluno" aria-labelledby={`sem-${turma.chave}`}>
      <div className="cartao-topo" style={{ padding: 0, border: 0 }}>
        <h2 id={`sem-${turma.chave}`}>Esta semana em {d.sigla}</h2>
        {sem?.n && <span className="selo azul">semana {sem.n} de {s.total}</span>}
      </div>
      {s.antes && <p style={{ margin: 0 }}>O semestre começa em {dataBR(turma.avaliacao.cronograma.inicio)}. Já pode ir explorando o Módulo 1.</p>}
      {s.depois && <p style={{ margin: 0 }}>O semestre terminou. Confira as suas notas em Notas.</p>}
      {!s.antes && !s.depois && sem && (
        !sem.util ? <p style={{ margin: 0 }}><i>{sem.pausa || "Semana sem atividade prevista."}</i></p>
        : sem.fechamento ? <p style={{ margin: 0 }}>Semana de fechamento: recuperações finais. Confira se ficou algo pendente nos módulos.</p>
        : sem.modulos.map((m) => (
          <div key={m.n} className="linha">
            <span>Estudar o <b>Módulo {m.n}</b> — {m.nome}</span>
            <button className="botao secundario pequeno" onClick={() => ir("disciplinas", turma.disciplina)}>Abrir a disciplina</button>
          </div>
        ))
      )}
      {s.proximas.length > 0 && (
        <div className="linha pequeno">
          <span className="suave">Próximas datas:</span>
          {s.proximas.map((e, k) => <span key={k}><span className={`selo ${e.tipo === "avaliacao" ? "azul" : "ocre"}`}>{dataBR(e.data).slice(0, 5)}</span> {e.texto}</span>)}
        </div>
      )}
      <span className="pequeno suave">Você estuda no horário que preferir; o cronograma mostra o ritmo previsto pelo professor.</span>
    </section>
  );
}

// Administrador: lembrete do último backup completo (alerta depois de 30 dias)
function AvisoBackup({ ir }) {
  const [ultimo, setUltimo] = useState(undefined);
  useEffect(() => { lerUltimoBackup().then(setUltimo).catch(() => setUltimo(null)); }, []);
  return (
    <section style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 420px" }}><UltimoBackup ultimo={ultimo} /></div>
      <button className="botao secundario pequeno" onClick={() => ir("backup")}>Ir para Backup</button>
    </section>
  );
}
