// Pendências do professor (revisão da CB, 09/12/2026): no Início, o que falta fazer em cada turma
// pela qual o professor responde — notas em branco, listas avaliativas vencidas e não fechadas,
// recuperações não criadas, avaliações não publicadas, instrumentos abaixo do mínimo do PPC e
// frequência não lançada. Só lê; cada item leva à seção da turma onde se resolve.
import { useEffect, useState } from "react";
import { useTurmas } from "../lib/useTurmas";
import { souResponsavel } from "../lib/disciplinasDaTurma";
import { alunosDaTurma } from "../lib/turmas";
import { finalidadeDe, listasDaTurma } from "../lib/exercicios";
import { lerNotasDaTurma, minimoDeInstrumentos, notaFinal, MEDIA_MINIMA } from "../lib/notas";
import { disciplinaPorId } from "../dados/disciplinas";
import { dataBR } from "../lib/contabil";
import { lerConferencia } from "../lib/frequencia";

const hoje = () => new Date().toLocaleDateString("sv-SE");
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

export async function pendenciasDaTurma(turma) {
  const [alunos, listas, { avaliacoes, frequencias, temFrequenciaLancada }, conf] = await Promise.all([
    alunosDaTurma(turma.id), listasDaTurma(turma, false).catch(() => []), lerNotasDaTurma(turma), lerConferencia(turma).catch(() => null),
  ]);
  const itens = [];
  const cfg = turma.avaliacao || {};
  const encerrado = !!cfg.semestreEncerrado;
  const ir = (secao) => ["turmas", turma.id, secao, turma.disciplina];

  // listas avaliativas com prazo vencido e ainda não fechadas
  for (const l of listas.filter((x) => x.enviada && finalidadeDe(x) === "avaliativa" && !x.fechada && x.prazo && x.prazo < hoje())) {
    itens.push({ tipo: "atencao", texto: `"${l.titulo}": o prazo terminou em ${dataBR(l.prazo)} e a lista ainda não foi fechada (as notas não foram lançadas).`, ir: ir("exercicios"), botao: "Fechar a lista" });
  }
  // listas fechadas com alunos abaixo da média e sem recuperação criada
  for (const l of listas.filter((x) => finalidadeDe(x) === "avaliativa" && x.fechada)) {
    const av = avaliacoes.find((a) => a.listaId === l.id);
    const abaixo = alunos.filter((a) => (notaFinal(av?.notas?.[a.matricula]) ?? 0) < MEDIA_MINIMA).length;
    if (abaixo && !listas.some((x) => x.recuperacaoDe === l.id)) {
      itens.push({ tipo: "atencao", texto: `"${l.titulo}": ${plural(abaixo, "aluno ficou", "alunos ficaram")} abaixo de 6,0 e a recuperação paralela ainda não foi criada.`, ir: ir("exercicios"), botao: "Criar a recuperação" });
    }
  }
  if (!encerrado) {
    // notas em branco
    const brancos = avaliacoes.map((av) => [av, alunos.filter((a) => notaFinal(av.notas?.[a.matricula]) == null).length]).filter(([, n]) => n);
    if (brancos.length) {
      itens.push({ tipo: "info", texto: `Notas em branco: ${brancos.map(([av, n]) => `${av.titulo} (${n})`).join(", ")}.`, ir: ir("notas"), botao: "Lançar as notas" });
    }
    // avaliações com notas que os alunos ainda não veem
    const naoPublicadas = avaliacoes.filter((av) => !av.publicada && Object.values(av.notas || {}).some((n) => notaFinal(n) != null));
    if (naoPublicadas.length) {
      itens.push({ tipo: "info", texto: `${plural(naoPublicadas.length, "avaliação com notas ainda não publicada", "avaliações com notas ainda não publicadas")} para os alunos: ${naoPublicadas.map((a) => a.titulo).join(", ")}.`, ir: ir("notas"), botao: "Publicar" });
    }
    // mínimo de instrumentos do PPC
    const minimo = minimoDeInstrumentos(cfg.aulasSemanais);
    if (minimo == null) itens.push({ tipo: "info", texto: "Informe as aulas semanais na tela de Notas para o CTC conferir o mínimo de instrumentos avaliativos do PPC.", ir: ir("notas"), botao: "Informar" });
    else if (avaliacoes.length < minimo) itens.push({ tipo: "info", texto: `Instrumentos avaliativos: ${avaliacoes.length} de no mínimo ${minimo} (PPC).`, ir: ir("notas"), botao: "Ver as notas" });
  }
  // frequência automática (Lote 3): ao encerrar o semestre, falta confirmar a conferência
  const manual = conf ? conf.modo === "manual" : temFrequenciaLancada;
  if (!manual) {
    if (encerrado && !conf?.confirmada) itens.push({ tipo: "atencao", texto: "Frequência automática não confirmada: confira o tempo de uso dos alunos e confirme.", ir: ir("notas"), botao: "Conferir a frequência" });
    return itens;
  }
  // frequência digitada e não lançada (só quando já há notas)
  const semFreq = alunos.filter((a) => frequencias[a.matricula] == null || frequencias[a.matricula] === "").length;
  if (avaliacoes.length && semFreq) itens.push({ tipo: encerrado ? "atencao" : "info", texto: `Frequência não lançada para ${plural(semFreq, "aluno", "alunos")}.`, ir: ir("notas"), botao: "Lançar a frequência" });
  return itens;
}

export default function PendenciasProfessor({ sessao, ir }) {
  const { turmas, carregando } = useTurmas(sessao);
  const minhas = turmas.filter((t) => souResponsavel(sessao, t));
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState("");
  const chave = minhas.map((t) => t.chave).join("|");
  const carregar = async () => {
    setLista(null); setErro("");
    try {
      const r = await Promise.all(minhas.map(async (t) => ({ turma: t, itens: await pendenciasDaTurma(t).catch(() => []) })));
      setLista(r.filter((x) => x.itens.length));
    } catch (e) { setErro(String(e.message || e)); }
  };
  useEffect(() => { if (!carregando && minhas.length) carregar(); }, [carregando, chave]);
  if (carregando || !minhas.length) return null;
  const total = (lista || []).reduce((s, x) => s + x.itens.length, 0);
  return (
    <section className="cartao" aria-label="Pendências do professor">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0 }}>Pendências do professor</h2>
          <span className="pequeno suave">O que falta fazer nas suas turmas: notas, listas, recuperações, publicação e frequência (regras do PPC).</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {lista && <span className={`selo ${total ? "ocre" : "verde"}`}>{total ? plural(total, "pendência", "pendências") : "Nenhuma pendência ✓"}</span>}
          <button type="button" className="botao secundario pequeno" onClick={carregar}>Atualizar</button>
        </div>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {!lista && !erro && <p className="pequeno suave" style={{ margin: "8px 0 0" }}>Conferindo as turmas…</p>}
      {lista?.map(({ turma, itens }) => (
        <div key={turma.chave} style={{ marginTop: 10 }}>
          <strong>{turma.nome}</strong> <span className="pequeno suave">· {disciplinaPorId(turma.disciplina)?.sigla}</span>
          <ul style={{ margin: "6px 0 0", paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {itens.map((it, i) => (
              <li key={i} className={`aviso ${it.tipo === "atencao" ? "atencao" : ""}`} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", margin: 0 }}>
                <span>{it.texto}</span>
                <button type="button" className="botao secundario pequeno" style={{ whiteSpace: "nowrap" }} onClick={() => ir(...it.ir)}>{it.botao}</button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
