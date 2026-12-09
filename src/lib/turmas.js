// Turmas, listas de alunos e matrículas
import {
  arrayRemove, arrayUnion, collection, doc, getDoc, getDocs,
  orderBy, query, serverTimestamp, updateDoc, where, writeBatch,
} from "./firestoreProtegido";
import { db } from "../firebase";
import { auditar } from "./auditoria";
import { guardarNaLixeiraDaTurma } from "./lixeira";
import { MODOS, ordenarDisciplinas, principalDe, responsavelDe } from "./disciplinasDaTurma";

// Lê a lista colada pelo professor: uma linha por aluno, "Nome completo, matrícula"
// Aceita vírgula, ponto e vírgula ou tabulação (colado do Excel)
export function lerListaDeAlunos(texto) {
  const alunos = [];
  const erros = [];
  const vistos = new Set();
  texto.split(/\r?\n/).forEach((linha, i) => {
    const l = linha.trim();
    if (!l) return;
    const partes = l.split(/[;,\t]/).map((p) => p.trim()).filter(Boolean);
    const matricula = (partes.find((p) => /^\d{3,}$/.test(p.replace(/[.\-\s]/g, ""))) || "").replace(/[.\-\s]/g, "");
    const nome = partes.filter((p) => p.replace(/[.\-\s]/g, "") !== matricula).join(" ").replace(/\s+/g, " ");
    if (!matricula || !nome) return erros.push(`Linha ${i + 1}: "${l}" — informe nome e matrícula`);
    if (vistos.has(matricula)) return erros.push(`Linha ${i + 1}: matrícula ${matricula} repetida`);
    vistos.add(matricula);
    alunos.push({ nome, matricula });
  });
  return { alunos, erros };
}

// Turmas visíveis ao professor (as próprias) ou ao administrador (todas)
export async function turmasDoProfessor(uid, souAdmin, email = "") {
  const ref = collection(db, "turmas");
  if (souAdmin) return (await getDocs(query(ref, orderBy("criadaEm", "desc")))).docs.map((d) => ({ id: d.id, ...d.data() }));
  // as que criou e as em que responde por alguma disciplina
  const [minhas, comigo] = await Promise.all([
    getDocs(query(ref, where("professorUid", "==", uid))),
    email ? getDocs(query(ref, where("professoresEmails", "array-contains", email.toLowerCase()))).catch(() => null) : null,
  ]);
  const mapa = new Map();
  [minhas, comigo].forEach((s) => s?.docs.forEach((d) => mapa.set(d.id, { id: d.id, ...d.data() })));
  return [...mapa.values()].sort((a, b) => (b.criadaEm?.toMillis?.() || 0) - (a.criadaEm?.toMillis?.() || 0));
}

// Turmas do aluno, a partir da matrícula vinculada
export async function turmasDoAluno(matricula) {
  if (!matricula) return [];
  const m = await getDoc(doc(db, "matriculas", matricula));
  const ids = m.exists() ? m.data().turmas || [] : [];
  const turmas = await Promise.all(ids.map(async (id) => {
    try {
      const t = await getDoc(doc(db, "turmas", id));
      return t.exists() ? { id, ...t.data() } : null;
    } catch {
      return null; // turma da qual o aluno foi retirado
    }
  }));
  return turmas.filter(Boolean);
}

export async function alunosDaTurma(turmaId) {
  const snap = await getDocs(collection(db, "turmas", turmaId, "alunos"));
  const alunos = snap.docs.map((d) => ({ matricula: d.id, ...d.data() }));
  // situação do vínculo com a conta Google
  await Promise.all(alunos.map(async (a) => {
    const m = await getDoc(doc(db, "matriculas", a.matricula));
    a.vinculado = !!(m.exists() && m.data().uid);
    if (a.vinculado) a.uid = m.data().uid; // progresso dos módulos (progresso/{uid})
  }));
  return alunos.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

// Cria a turma e inclui a lista de alunos numa única gravação.
// modo: "curso" ou "avulsas"; disciplinas: ["cb", …]; professores: { cb: { uid, nome, email } }
export async function criarTurma({ nome, modo = "avulsas", disciplinas, semestre, alunos, professor, professores = {} }) {
  const discs = ordenarDisciplinas(disciplinas);
  if (!discs.length) throw new Error("Escolha ao menos uma disciplina.");
  const resp = Object.fromEntries(discs.map((d) => [d, limparProf(professores[d]?.email ? professores[d] : professor)]));
  const ref = doc(collection(db, "turmas"));
  const lote = writeBatch(db);
  lote.set(ref, {
    nome, semestre, modo: modo === "curso" ? "curso" : "avulsas",
    disciplina: discs[0], disciplinas: discs,
    professores: resp, professoresEmails: [...new Set(Object.values(resp).map((p) => p.email))],
    professorUid: professor.uid,
    professorNome: professor.nome,
    professorEmail: professor.email,
    criadaEm: serverTimestamp(),
  });
  incluirNoLote(lote, ref.id, alunos);
  await lote.commit();
  auditar("Criou turma", `${nome} (${MODOS[modo] || ""}: ${discs.join(", ")}; ${semestre}) com ${alunos.length} aluno(s)`);
  return ref.id;
}

const limparProf = (p) => ({ email: String(p?.email || "").toLowerCase(), nome: p?.nome || "", ...(p?.uid ? { uid: p.uid } : {}) });

// professores e administradores cadastrados (para escolher o responsável por disciplina)
export async function lerProfessores() {
  const s = await getDocs(collection(db, "autorizados"));
  return s.docs.map((d) => ({ email: d.id, nome: d.data().nome || d.id, papel: d.data().papel }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

// coordenador ou administrador: muda as disciplinas da turma e o professor de cada uma
// (a disciplina principal, a 1ª, não muda: é nela que estão os registros antigos da turma)
export async function salvarDisciplinasDaTurma(turma, { disciplinas, professores, modo }) {
  const real = turma.turmaReal || turma;
  const principal = principalDe(real);
  const discs = [principal, ...ordenarDisciplinas(disciplinas).filter((d) => d !== principal)];
  const resp = Object.fromEntries(discs.map((d) => [d, limparProf(professores[d]?.email ? professores[d] : responsavelDe(real, d))]));
  await updateDoc(doc(db, "turmas", real.id), {
    disciplinas: discs, professores: resp, professoresEmails: [...new Set(Object.values(resp).map((p) => p.email))],
    ...(modo ? { modo: modo === "curso" ? "curso" : "avulsas" } : {}),
  });
  auditar("Alterou as disciplinas da turma", `${real.nome}: ${discs.map((d) => `${d} (${resp[d].nome || ""})`).join(", ")}`);
}

export async function incluirAlunos(turmaId, alunos) {
  const lote = writeBatch(db);
  incluirNoLote(lote, turmaId, alunos);
  await lote.commit();
  auditar("Incluiu alunos", `${alunos.length} aluno(s) na turma ${turmaId}: ${alunos.map((a) => a.matricula).join(", ")}`);
}

function incluirNoLote(lote, turmaId, alunos) {
  alunos.forEach(({ nome, matricula }) => {
    lote.set(doc(db, "turmas", turmaId, "alunos", matricula), { nome, matricula, incluidoEm: serverTimestamp() });
    // merge: não apaga o vínculo (uid) de quem já entrou antes
    lote.set(doc(db, "matriculas", matricula), { nome, turmas: arrayUnion(turmaId) }, { merge: true });
  });
}

export async function removerAluno(turmaId, matricula) {
  // lixeira de segurança: o aluno pode voltar para a turma pela lixeira (a empresa dele continua guardada)
  const a = await getDoc(doc(db, "turmas", turmaId, "alunos", matricula));
  await guardarNaLixeiraDaTurma(turmaId, { tipo: "aluno", dados: { matricula, nome: a.exists() ? a.data().nome : "" }, resumo: `${a.exists() ? a.data().nome : ""} (${matricula})`, motivo: "retirado da turma" });
  const lote = writeBatch(db);
  lote.delete(doc(db, "turmas", turmaId, "alunos", matricula));
  lote.update(doc(db, "matriculas", matricula), { turmas: arrayRemove(turmaId) });
  await lote.commit();
  auditar("Retirou aluno da turma", `matrícula ${matricula}, turma ${turmaId}`);
}

// Libera a matrícula para ser vinculada a outra conta Google
export async function desvincularMatricula(matricula) {
  const lote = writeBatch(db);
  lote.update(doc(db, "matriculas", matricula), { uid: null, vinculadoEm: null });
  await lote.commit();
  auditar("Desvinculou matrícula", `matrícula ${matricula} liberada para outra conta Google`);
}

export async function excluirTurma(turmaId) {
  const alunos = await getDocs(collection(db, "turmas", turmaId, "alunos"));
  const t = await getDoc(doc(db, "turmas", turmaId));
  const discsExtras = t.exists() ? (t.data().disciplinas || []).slice(1) : [];
  const lote = writeBatch(db);
  alunos.docs.forEach((a) => {
    lote.delete(a.ref);
    lote.update(doc(db, "matriculas", a.id), { turmas: arrayRemove(turmaId) });
    lote.delete(doc(db, "empresas", `${turmaId}_${a.id}`)); // empresa do aluno nesta turma
    discsExtras.forEach((d) => lote.delete(doc(db, "empresas", `${turmaId}_${a.id}_${d}`))); // e nas outras disciplinas
  });
  // listas de exercícios, notas e boletins da turma
  for (const sub of ["listas", "avaliacoes", "boletim", "planos", "gabaritos", "respostas"]) {
    const s = await getDocs(collection(db, "turmas", turmaId, sub)).catch(() => null);
    s?.docs.forEach((d) => lote.delete(d.ref));
  }
  lote.delete(doc(db, "turmas", turmaId));
  await lote.commit();
  auditar("Excluiu turma", `turma ${turmaId} com ${alunos.size} aluno(s)`);
}
