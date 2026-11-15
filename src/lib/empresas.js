// Empresa individual do aluno — uma por turma e disciplina. Documento: empresas/{turmaId}_{matricula}
// na disciplina principal da turma (a de sempre) e empresas/{turmaId}_{matricula}_{disciplina} nas
// outras (15/11/2026). No curso completo, a empresa das outras disciplinas nasce com o cadastro da
// empresa da principal (a mesma empresa do início ao fim) e o cadastro é mantido igual em todas;
// nas disciplinas avulsas, cada disciplina começa uma empresa nova.
// Os lançamentos, saldos e estoque da empresa entram nas próximas etapas, dentro dela.
import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from "./firestoreProtegido";
import { db } from "../firebase";
import { auditar } from "./auditoria";
import { somenteLeitura } from "./visualizacao";
import { disciplinasDe, idDaTurma, modoDe, principalDe, sufixo } from "./disciplinasDaTurma";

export const ATIVIDADES = ["Comércio", "Prestação de serviços", "Indústria"];
export const REGIMES = ["Simples Nacional", "Lucro Presumido", "Lucro Real"];

// turma: o código da turma (disciplina principal) ou a "turma na disciplina" (lib/disciplinasDaTurma)
export const idEmpresa = (turma, matricula) => `${idDaTurma(turma)}_${matricula}${sufixo(turma)}`;

// ---------- CNPJ fictício com dígitos verificadores válidos ----------
function dv(digitos, pesos) {
  const resto = digitos.reduce((s, d, i) => s + d * pesos[i], 0) % 11;
  return resto < 2 ? 0 : 11 - resto;
}
export function gerarCnpjFicticio() {
  const base = [...Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)), 0, 0, 0, 1];
  const d1 = dv(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = dv([...base, d1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return [...base, d1, d2].join("").replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}
export function cnpjValido(cnpj) {
  const n = (cnpj || "").replace(/\D/g, "").split("").map(Number);
  if (n.length !== 14 || new Set(n).size === 1) return false;
  return dv(n.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === n[12] &&
    dv(n.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === n[13];
}

// cadastro inicial: o aluno completa e pode alterar depois
export function empresaPadrao(turma, aluno) {
  const ano = Number(String(turma.semestre || "").slice(0, 4)) || new Date().getFullYear();
  const sobrenome = aluno.nome.trim().split(/\s+/).slice(-1)[0] || aluno.nome;
  return {
    turmaId: turma.id, matricula: aluno.matricula, alunoNome: aluno.nome,
    disciplina: turma.disciplina, semestre: turma.semestre || "",
    razaoSocial: `${aluno.nome.trim()} LTDA`,
    nomeFantasia: `Comercial ${sobrenome}`,
    cnpj: gerarCnpjFicticio(),
    atividade: "Comércio",
    ramo: "",
    regime: "Simples Nacional",
    municipio: "Blumenau", uf: "SC",
    inicioExercicio: `${ano}-01-01`,
    capitalSocial: 0,
    cadastroCompleto: false,
  };
}

export async function lerEmpresa(turma, matricula) {
  const s = await getDoc(doc(db, "empresas", idEmpresa(turma, matricula)));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}

// cadastro inicial de uma empresa (no curso completo, fora da principal: o da empresa da principal)
async function cadastroInicial(turma, aluno) {
  const dados = empresaPadrao(turma, aluno);
  if (sufixo(turma) && modoDe(turma) === "curso") {
    const base = await lerEmpresa(turma.id, aluno.matricula).catch(() => null);
    if (base) {
      CAMPOS.forEach((k) => { if (base[k] !== undefined) dados[k] = base[k]; });
      dados.cadastroCompleto = !!base.cadastroCompleto;
      dados.empresaBase = base.id;
    }
  }
  return { ...dados, criadaEm: serverTimestamp(), atualizadaEm: serverTimestamp() };
}

// aluno: abre a empresa da turma; se ainda não existe, cria com o cadastro inicial
export async function garantirEmpresa(turma, aluno) {
  const atual = await lerEmpresa(turma, aluno.matricula);
  if (atual) return atual;
  if (somenteLeitura()) { const x = new Error("sem empresa"); x.code = "ctc/sem-empresa"; throw x; } // visualização: não cria
  const dados = await cadastroInicial(turma, aluno);
  await setDoc(doc(db, "empresas", idEmpresa(turma, aluno.matricula)), dados);
  auditar("Criou empresa", `${dados.razaoSocial} — turma ${turma.nome}${sufixo(turma) ? ` (${turma.disciplina.toUpperCase()})` : ""}`);
  return lerEmpresa(turma, aluno.matricula);
}

// professor: cria de uma vez as empresas que faltam na turma
export async function criarEmpresasQueFaltam(turma, alunos, existentes) {
  const faltam = alunos.filter((a) => !existentes[a.matricula]);
  const TAM = 200;
  for (let i = 0; i < faltam.length; i += TAM) {
    const lote = writeBatch(db);
    const parte = faltam.slice(i, i + TAM);
    const dados = await Promise.all(parte.map((a) => cadastroInicial(turma, a)));
    parte.forEach((a, k) => lote.set(doc(db, "empresas", idEmpresa(turma, a.matricula)), dados[k]));
    await lote.commit();
  }
  if (faltam.length) auditar("Criou empresas da turma", `${faltam.length} empresa(s) — turma ${turma.nome}`);
  return faltam.length;
}

export async function empresasDaTurma(turma, alunos) {
  const lista = await Promise.all(alunos.map((a) => lerEmpresa(turma, a.matricula).catch(() => null)));
  return Object.fromEntries(alunos.map((a, i) => [a.matricula, lista[i]]));
}

const CAMPOS = ["razaoSocial", "nomeFantasia", "cnpj", "ramo", "municipio", "uf", "capitalSocial"];
export const CAMPOS_CADASTRO = CAMPOS;

export function conferirCadastro(e) {
  const erros = [];
  if (!e.razaoSocial?.trim()) erros.push("Informe a razão social.");
  if (!cnpjValido(e.cnpj)) erros.push("O CNPJ não é válido — use o botão Gerar CNPJ fictício.");
  if (!e.ramo?.trim()) erros.push("Informe o ramo de atividade (ex.: loja de roupas).");
  if (!(Number(e.capitalSocial) > 0)) erros.push("Informe o capital social (maior que zero).");
  return erros;
}

export async function salvarEmpresa(empresa, dados) {
  const limpo = Object.fromEntries(CAMPOS.map((k) => [k, k === "capitalSocial" ? Number(dados[k]) || 0 : String(dados[k] ?? "").trim()]));
  limpo.uf = limpo.uf.toUpperCase().slice(0, 2);
  await setDoc(doc(db, "empresas", empresa.id), {
    ...limpo, cadastroCompleto: conferirCadastro(limpo).length === 0, atualizadaEm: serverTimestamp(),
  }, { merge: true });
  auditar("Alterou cadastro da empresa", `${limpo.razaoSocial} (${empresa.id})`);
  // curso completo: a mesma empresa em todas as disciplinas — o cadastro fica igual nas outras
  try {
    const t = await getDoc(doc(db, "turmas", empresa.turmaId));
    if (t.exists()) {
      const real = { id: t.id, ...t.data() };
      if (modoDe(real) === "curso") {
        const outras = disciplinasDe(real).map((d) => (d === principalDe(real) ? `${real.id}_${empresa.matricula}` : `${real.id}_${empresa.matricula}_${d}`)).filter((id) => id !== empresa.id);
        for (const id of outras) {
          const e = await getDoc(doc(db, "empresas", id));
          if (e.exists()) await setDoc(doc(db, "empresas", id), { ...limpo, cadastroCompleto: conferirCadastro(limpo).length === 0, atualizadaEm: serverTimestamp() }, { merge: true });
        }
      }
    }
  } catch { /* o cadastro desta empresa já foi salvo */ }
}

// método de avaliação do estoque escolhido para a empresa (PEPS, UEPS ou Média Ponderada)
export async function salvarMetodoEstoque(empresa, metodo) {
  await setDoc(doc(db, "empresas", empresa.id), { metodoEstoque: metodo, atualizadaEm: serverTimestamp() }, { merge: true });
}
