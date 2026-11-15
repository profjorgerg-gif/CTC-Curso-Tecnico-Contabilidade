// Turma com uma ou várias disciplinas (aprovado em 15/11/2026).
//  - turma.modo: "curso" (curso completo: todas as disciplinas, uma empresa do início ao fim)
//    ou "avulsas" (uma ou mais disciplinas, empresa nova em cada uma). Sem campo = "avulsas".
//  - turma.disciplinas: ["cb", "ci", …] na ordem da trilha. Sem campo = [turma.disciplina].
//  - turma.professores: { cb: { email, nome, uid? }, … } — o professor responsável por disciplina
//    (pelo e-mail cadastrado em Professores e administradores). Sem campo = o professor que criou
//    a turma (professorUid/professorEmail) em todas.
//  - turma.professoresEmails: os e-mails de todos os responsáveis (para a busca e as regras).
//  - turma.porDisciplina: { ci: { parametrosFixos, configLancamentos, avaliacao } } — o que vale em
//    cada disciplina que não é a principal. A principal (a 1ª) continua nos campos de sempre, e por
//    isso as turmas antigas funcionam sem mudança nenhuma.
//
// O CTC trabalha com a "turma na disciplina": o mesmo objeto da turma, com disciplina, professor
// responsável e parâmetros daquela disciplina. Listas, notas, boletins, planos e empresas de uma
// disciplina que não é a principal recebem a marca da disciplina (campo ou sufixo _sigla).
import { DISCIPLINAS } from "../dados/disciplinas";

const ORDEM = Object.fromEntries(DISCIPLINAS.map((d, i) => [d.id, i]));
export const ordenarDisciplinas = (ids) => [...new Set(ids)].filter((d) => d in ORDEM).sort((a, b) => ORDEM[a] - ORDEM[b]);

export const disciplinasDe = (t) => (Array.isArray(t?.disciplinas) && t.disciplinas.length ? t.disciplinas : [t?.disciplina].filter(Boolean));
export const principalDe = (t) => t?.disciplinaPrincipal || disciplinasDe(t)[0] || t?.disciplina;
export const modoDe = (t) => (t?.modo === "curso" ? "curso" : "avulsas");
export const MODOS = { curso: "Curso completo", avulsas: "Disciplinas avulsas" };

export function responsavelDe(t, d) {
  const real = t?.turmaReal || t;
  const p = real?.professores?.[d];
  return p?.email ? { uid: p.uid || (p.email === real?.professorEmail ? real?.professorUid : ""), nome: p.nome, email: p.email }
    : { uid: real?.professorUid, nome: real?.professorNome, email: real?.professorEmail };
}
const minhaConta = (sessao) => ({ uid: sessao.usuario.uid, email: (sessao.usuario.email || "").toLowerCase() });
// a pessoa logada é a responsável por esta disciplina?
export function souResponsavel(sessao, t, d = t?.disciplina) {
  const r = responsavelDe(t, d); const eu = minhaConta(sessao);
  return (!!r.email && r.email.toLowerCase() === eu.email) || (!!r.uid && r.uid === eu.uid);
}

// a turma vista numa disciplina
export function naDisciplina(t, d) {
  const real = t.turmaReal || t;
  const principal = principalDe(real);
  const eh = d === principal;
  const resp = responsavelDe(real, d);
  const de = (campo) => (eh ? real[campo] : real.porDisciplina?.[d]?.[campo]);
  return {
    ...real, turmaReal: real, chave: `${real.id}:${d}`,
    disciplina: d, disciplinaPrincipal: principal, principal: eh, modo: modoDe(real),
    coordenadorUid: real.professorUid, coordenadorNome: real.professorNome,
    professorUid: resp.uid, professorNome: resp.nome, professorEmail: resp.email,
    parametrosFixos: de("parametrosFixos"), configLancamentos: de("configLancamentos"), avaliacao: de("avaliacao"),
  };
}

// todas as disciplinas da turma (filtro opcional: só as que a pessoa pode ver)
export const expandir = (turmas, filtro = () => true) =>
  turmas.flatMap((t) => disciplinasDe(t).map((d) => naDisciplina(t, d))).filter(filtro);

// marca da disciplina nos registros: "" na principal, "_ci" nas outras
export const sufixo = (t) => (t && typeof t === "object" && t.disciplina && t.disciplina !== principalDe(t) ? `_${t.disciplina}` : "");
export const idDaTurma = (t) => (typeof t === "string" ? t : t?.id);
// o registro (lista, avaliação, plano) é desta disciplina? (sem marca = da principal)
export const daDisciplina = (t, registro) =>
  typeof t !== "object" || !t?.disciplina || (registro?.disciplina || principalDe(t)) === t.disciplina;

// o professor logado pode lançar listas, notas e parâmetros nesta disciplina?
export const possoEditar = (sessao, t) => sessao.papel === "admin" || souResponsavel(sessao, t);

// campos da turma que valem por disciplina: grava no lugar certo
export const dadosDaDisciplina = (t, campo, valor) =>
  !sufixo(t) ? { [campo]: valor } : { porDisciplina: { [t.disciplina]: { [campo]: valor } } };
