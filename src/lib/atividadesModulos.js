// Exercícios de fixação dos módulos (revisão da CB, 09/12/2026): o primeiro exercício de cada módulo,
// lido do progresso do aluno na nuvem (progresso/{uid}). Alimenta o Painel da turma e o instrumento
// automático "Atividades dos módulos" da tela de Notas.
import { doc, getDoc } from "./firestoreProtegido";
import { db } from "../firebase";
import { disciplinaPorId } from "../dados/disciplinas";
import { praticasDo } from "../dados/praticas";

// "comResposta" = concluídos depois de abrir "Ver a resposta"
export function exerciciosDosModulos(dados, disciplina) {
  const total = disciplinaPorId(disciplina)?.modulos?.length || 0;
  let feitos = 0, comResposta = 0, comExercicio = 0;
  for (let n = 1; n <= total; n++) {
    const ex = praticasDo(disciplina, n)[0];
    if (!ex) continue;
    comExercicio++;
    let p = null;
    try { p = JSON.parse(dados?.[`ctc-pratica-${ex.id}`] || "null"); } catch { /* valor antigo */ }
    const ok = !!p && (ex.tipo === "balanco-sucessivo" ? p.fato >= ex.fatos.length : !!p.concluido);
    if (ok) { feitos++; if (p.viu) comResposta++; }
  }
  return { feitos, comResposta, total: comExercicio };
}

export const lerProgressoDoAluno = (uid) => (uid
  ? getDoc(doc(db, "progresso", uid)).then((d) => (d.exists() ? d.data().dados : null)).catch(() => null)
  : Promise.resolve(null));

// nota de 0 a 10: exercícios concluídos sem ver a resposta ÷ exercícios da disciplina
export const notaDasAtividades = (e) => (e.total ? Math.round(((e.feitos - e.comResposta) / e.total) * 100) / 10 : 0);

export async function notasDasAtividades(alunos, disciplina) {
  const r = {};
  await Promise.all(alunos.map(async (a) => {
    const e = exerciciosDosModulos(await lerProgressoDoAluno(a.uid), disciplina);
    r[a.matricula] = { nota: a.uid ? notaDasAtividades(e) : 0, ...e };
  }));
  return r;
}
