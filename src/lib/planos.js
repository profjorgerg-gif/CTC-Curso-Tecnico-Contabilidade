// Guia Pedagógico — Plano Semestral e Sequência Didática (plano de aula) no MESMO
// formato dos modelos do CEDUP Hermann Hering enviados pelo professor em 04/10/2026
// ("Plano Semestral Pós-Médio 2026" e "Sequência Didática Pós-Médio"): A4 paisagem,
// cabeçalho com a bandeira de SC e o logotipo do CEDUP, coluna de títulos em salmão.
// Plano Anual (02/12/2026): mesmo formato do "Planejamento Anual" do CEDUP enviado pelo professor
// (PLAN_ANUAL_EMIEP Gestão de Pessoas): blocos de conteúdo com habilidades, objeto e trimestre.
// Firestore: turmas/{turmaId}/planos/semestral, .../planos/anual e .../planos/m-AAAA-MM (só o professor da turma).
// Nos textos, **trecho** sai em negrito na impressão.
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from "./firestoreProtegido";
import { db } from "../firebase";
import { auditar } from "./auditoria";
import { EMENTAS } from "../dados/ementas";
import { disciplinaPorId, programaDe } from "../dados/disciplinas";
import { dataBR } from "./contabil";
import { daDisciplina, idDaTurma, sufixo } from "./disciplinasDaTurma";
import { datasDoCronograma, modulosNoPeriodo } from "./cronograma";

// cabeçalho da escola (como nos modelos)
export const ESCOLA = {
  linhas: ["ESTADO DE SANTA CATARINA", "SECRETARIA DE ESTADO DA EDUCAÇÃO", "CRE – COORDENADORIA REGIONAL DE EDUCAÇÃO", "CEDUP – CENTRO DE EDUCAÇÃO PROFISSIONAL HERMANN HERING"],
  endereco: "Rua Benjamin Constant, 857, Escola Agrícola, CEP 89037-501.",
  email: "ceduphh@sed.sc.gov.br",
  fone: "473378-8610",
  municipio: "Blumenau",
  curso: "TÉCNICO EM CONTABILIDADE",
  area: "EIXO DE GESTÃO & NEGÓCIO",
};

// textos-padrão dos modelos do professor
export const TEXTOS = {
  metodologia: "Sala de Aula Invertida – uso de materiais digitais e prática presencial.\nAprendizagem Baseada em Problemas (PBL) – resolução de exercícios e estudos de caso.\nGrupos Operativos – trabalhos colaborativos com foco em competências socioemocionais.\nAbordagem Inclusiva – estratégias adaptadas às necessidades dos estudantes.",
  recursos: "Slides, materiais impressos, material de produção e publicação do professor; plataforma CTC (ctccontabil.com.br).",
  instrumentos: "**Estudos de caso:** Resolução de problemas reais ou fictício; pode envolver escrita, discussão e proposição de soluções.\n**Resolução de Exercícios:** Atividades individuais que consolidam os conceitos abordados, incentivando a organização de ideias e o raciocínio lógico.\n**Art. 6º Portaria Nº 874 de 01/04/2025**\n**§ 6º.** Para cada avaliação realizada, independente do instrumento utilizado, deverá constar no professor on-line o registro da respectiva recuperação paralela.\n**Art. 7º. Portaria Nº 874 de 01/04/2025**\n**§10-** Os professores devem registrar no sistema Professor On-line o resultado das avaliações e recuperações em até 15 dias úteis após a sua aplicação.",
  datas: "Por se tratar de um Curso Técnico Pós-Médio, cujos instrumentos avaliativos são desenvolvidos e construídos gradativamente ao longo das aulas presenciais, os prazos para realização e entrega das atividades são definidos de acordo com o andamento do conteúdo programático e o desenvolvimento da turma, visando garantir condições adequadas para a aprendizagem e avaliação dos estudantes.",
  recuperacao: "**Art. 6º Portaria Nº 874 de 01/04/2025.** Entende-se por recuperação paralela a oferta de novas oportunidades de aprendizagens sucedidas de avaliação quando verificado que o nível de aprendizagem e desenvolvimento das habilidades forem insuficientes.\n**§ 1º.** A oferta de novas oportunidades de aprendizagem deverá ocorrer por meio da retomada pedagógica de conceitos, objetos de conhecimento, habilidades e competências não apropriados e/ ou desenvolvidos pelo estudante em determinado período letivo, sendo de responsabilidade da escola e dos professores o seu devido registro no diário de classe.\n**§ 2º.** É direito do estudante, fazer a recuperação paralela, mesmo aquele com resultado de avaliação igual ou acima da média, e é dever do professor ofertá-la a todos os estudantes, independente do rendimento obtido.\n**§ 3º.** Para a oferta de novas oportunidades de aprendizagem, o professor deverá aplicar instrumento diversificado de avaliação durante as aulas, antes do fechamento do trimestre/semestre, realizando o devido lançamento dos resultados no diário de classe.\n**§ 4º.** As atividades de recuperação paralela devem possuir o mesmo peso e grau de complexidade da que originou a necessidade de oferta de nova oportunidade de aprendizagem, prevalecendo o resultado maior obtido.\n**§ 6º.** Para cada avaliação realizada, independente do instrumento utilizado, deverá constar no professor on-line o registro da respectiva recuperação paralela.\n**Art. 7º.§10-** Os professores devem registrar no sistema Professor On-line o resultado das avaliações e recuperações em até 15 dias úteis após a sua aplicação.",
  adaptacoes: "As adaptações e adequações curriculares serão realizadas conforme as necessidades educacionais dos estudantes, respeitando os princípios da educação inclusiva, com flexibilização de estratégias metodológicas, instrumentos de avaliação diferenciados, uso de recursos tecnológicos, apoio pedagógico e adequação de prazos, garantindo o acesso, a permanência e a aprendizagem significativa de todos os alunos, sem prejuízo do desenvolvimento das competências previstas para o componente. Tudo em conjunto com o segundo professor e regente de turma quando necessário.",
  competenciaGeral: "Desenvolver conhecimentos e habilidades, destacando-se em Compreender a estrutura e o funcionamento das empresas e organizações, atuando nas rotinas dos vários departamentos, de modo a permitir o alcance dos objetivos organizacionais e empreendedores, de forma que se consiga acompanhar as estratégias mercadológicas e diagnosticar o retorno através do planejamento sistemático. E por fim, elaborar e interpretar relatórios, utilizando tecnologias apropriadas de informação e comunicação, compreendendo a dinâmica dos mercados, contribuindo para o crescimento empresarial sustentável agir com ética, responsabilidade e comprometimento.",
  observacaoMetodologica: "A sequência dos conteúdos foi reorganizada pedagogicamente pelo professor, considerando a ementa do Curso Técnico em Contabilidade do CEDUP Hermann Hering e a progressão lógica dos conhecimentos.",
  articulacao: "O componente curricular {disciplina} será desenvolvido de forma articulada com os demais componentes da área de Gestão e Negócios, promovendo a integração de conhecimentos teóricos e práticos. Sempre que possível, serão planejadas atividades conjuntas, estudos de caso e situações-problema que favoreçam a interdisciplinaridade e a contextualização dos conteúdos, em diálogo com os segundos professores e com a equipe pedagógica. As adaptações e adequações curriculares serão realizadas conforme as necessidades educacionais dos estudantes, respeitando os princípios da educação inclusiva, com flexibilização de estratégias metodológicas, instrumentos de avaliação diferenciados, uso de recursos tecnológicos, apoio pedagógico e adequação de prazos, garantindo o acesso, a permanência e a aprendizagem significativa de todos os alunos, sem prejuízo do desenvolvimento das competências previstas para o componente. Tudo em conjunto com o segundo professor e regente de turma quando necessário.",
  competenciasBncc: "**Valorizar e utilizar conhecimentos** historicamente construídos sobre o mundo do trabalho e a legislação vigente, para compreender e intervir de forma consciente e responsável nos contextos organizacionais.\n**Exercitar o pensamento crítico, lógico e analítico**, analisando situações-problema da área e tomando decisões fundamentadas.\n**Compreender e aplicar tecnologias digitais**, sistemas e ferramentas utilizadas na área, de forma ética, responsável e produtiva.\n**Comunicar-se de forma clara e adequada**, utilizando linguagem técnica própria da área, tanto em registros formais quanto em interações profissionais.\n**Atuar com responsabilidade, ética e cidadania**, respeitando direitos, deveres e a legislação, e os princípios da justiça social.\n**Trabalhar de forma colaborativa**, demonstrando organização, responsabilidade, iniciativa e respeito às normas e aos processos institucionais.",
  avaliacaoAnual: "Possíveis instrumentos de avaliação que poderão ser utilizados ao longo do ano letivo, sendo a escolha definida pelo professor conforme o desenvolvimento e a evolução da turma.\n**1. Provas escritas:** Objetivas (múltipla escolha, verdadeiro/falso); Discursivas (questões abertas interpretativas); Interdisciplinares.\n**2. Trabalhos em grupo:** Pesquisas temáticas; Criação de maquetes, mapas mentais ou infográficos; Apresentações orais.\n**3. Portfólios:** Reunião de produções do aluno ao longo de um período (textos, relatórios, reflexões); Avaliação processual.\n**4. Auto-avaliação:** Fichas reflexivas sobre o próprio desempenho; Roda de conversa sobre aprendizados e dificuldades; Alunos avaliam colegas com base em critérios claros (apresentações, trabalhos, debates).\n**5. Seminários:** Apresentações com ou sem uso de slides; Avaliação de conteúdo, oratória, postura e trabalho em equipe.\n**6. Debates:** Temas polêmicos ou atuais; Avaliação de argumentação, escuta e respeito à opinião alheia.\n**7. Estudos de caso:** Resolução de problemas reais ou fictícios; Pode envolver escrita, discussão e proposição de soluções.\n**8. Produções textuais:** Redações (narrativas, dissertativas, resenhas, cartas, artigos); Criação de roteiros, peças teatrais ou diários de bordo.\n**9. Projetos interdisciplinares:** Envolvendo duas ou mais disciplinas; Produto final pode ser uma feira, uma exposição, um documentário etc.\n**10. Simulados:** Preparação para ENEM, vestibulares ou avaliações externas; Diagnóstico de aprendizagem.\n**11. Linha do tempo de aprendizagem:** Aluno registra o que aprendeu em cada etapa; Ferramenta visual para refletir sobre a trajetória de aprendizado.\n**12. Jogos e gamificação:** Quiz, Kahoot, jogos de tabuleiro ou desafios digitais; Avaliação lúdica de conteúdos.\n**13. Diários reflexivos:** Registros periódicos sobre o que foi aprendido e vivenciado; Incentiva metacognição.\n**14. Criação de conteúdo:** Podcasts, vídeos, blogs, posts de redes sociais educativos; Avaliação da criatividade, domínio do conteúdo e linguagem.\n**15. Prova Oral:** Instrumento avaliativo baseado na exposição verbal do aluno sobre conteúdos trabalhados em sala de aula, podendo ocorrer de forma individual ou em grupo. Avalia a compreensão conceitual, a clareza na comunicação, a capacidade de argumentação, o domínio do tema, a organização das ideias e a postura diante do público.",
  rodapeSequencia: "Art. 7º. Portaria Nº 874 de 01/04/2025 §4º- A periodicidade da postagem do plano de aula será de no máximo 30 dias, podendo, neste período, ser incluído mais de um planejamento a ser desenvolvido, de forma seqüencial, desde que um não sobreponha o outro.",
};

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const nomeDoMes = (aaaamm) => {
  const [a, m] = (aaaamm || "").split("-");
  return m ? `${MESES[Number(m) - 1]} de ${a}` : "";
};
const fimDoMes = (aaaamm) => {
  const [a, m] = aaaamm.split("-").map(Number);
  return new Date(a, m, 0).toLocaleDateString("sv-SE");
};

// datas de avaliação que o CTC já conhece: o cronograma da turma (desde 10/12/2026) e as listas
// avaliativas e de recuperação com prazo
const chaveData = (linha) => linha.slice(6, 10) + linha.slice(3, 5) + linha.slice(0, 2); // "dd/mm/aaaa — …"
export const datasDaTurma = (turma, listas, de, ate) =>
  [...datasDoCronograma(turma?.avaliacao?.cronograma, de, ate), ...datasDeAvaliacao(listas, de, ate)].sort((a, b) => chaveData(a).localeCompare(chaveData(b)));
export function datasDeAvaliacao(listas, de, ate) {
  return (listas || [])
    .filter((l) => ["avaliativa", "recuperacao"].includes(l.finalidade) && l.prazo && (!de || l.prazo >= de) && (!ate || l.prazo <= ate))
    .sort((a, b) => a.prazo.localeCompare(b.prazo))
    .map((l) => `${dataBR(l.prazo)} — ${l.titulo} (${l.finalidade === "recuperacao" ? "recuperação paralela" : "avaliação"})`);
}
export const comDatas = (datas) => [...datas, ...(datas.length ? [""] : []), TEXTOS.datas].join("\n");

const referencias = (e) => [...(e?.basica || []), ...(e?.complementar || [])].join("\n");
const ano = (turma) => String(turma.semestre || "").slice(0, 4) || String(new Date().getFullYear());

export function planoSemestralPadrao(turma, professor, listas) {
  const d = disciplinaPorId(turma.disciplina);
  const e = EMENTAS[turma.disciplina];
  return {
    tipo: "semestral", status: "Pendente", periodo: ano(turma),
    curso: ESCOLA.curso, disciplina: (d?.nome || "").toUpperCase(), modulo: "", turma: turma.nome, professor: (professor || "").toUpperCase(),
    aulasSemanais: turma.avaliacao?.aulasSemanais ? String(turma.avaliacao.aulasSemanais) : "",
    ementa: e?.objeto || "",
    habilidades: (e?.habilidade || []).map((h) => (/[.!?]$/.test(h.trim()) ? h.trim() : `${h.trim()}.`)).join(" "),
    bases: programaDe(d).join("\n"),
    objetoConhecimento: d ? `Capacitar os alunos a compreenderem e aplicarem os fundamentos de ${d.nome}, integrando teoria e prática na escrituração da empresa simulada de cada aluno, com atitudes éticas e responsáveis.` : "",
    metodologia: TEXTOS.metodologia, recursos: TEXTOS.recursos, instrumentos: TEXTOS.instrumentos,
    datasAvaliacao: comDatas(datasDaTurma(turma, listas)),
    recuperacao: TEXTOS.recuperacao, adaptacoes: TEXTOS.adaptacoes,
    referencias: referencias(e),
    local: ESCOLA.municipio, dataDocumento: new Date().toLocaleDateString("sv-SE"),
  };
}

// Plano Anual: cada módulo da disciplina vira um bloco, distribuído pelos três trimestres
export function planoAnualPadrao(turma, professor) {
  const d = disciplinaPorId(turma.disciplina);
  const e = EMENTAS[turma.disciplina];
  const mods = programaDe(d);
  const n = mods.length;
  return {
    tipo: "anual", status: "Pendente", periodo: ano(turma),
    curso: ESCOLA.curso, professor: (professor || "").toUpperCase(), area: "GESTÃO & NEGÓCIO",
    turma: turma.nome, aulasSemanais: turma.avaliacao?.aulasSemanais ? `${turma.avaliacao.aulasSemanais} aulas semanais` : "",
    componente: (d?.nome || "").toUpperCase(),
    objetivoGeral: d ? `Desenvolver nos estudantes competências técnicas, operacionais e comportamentais relacionadas a ${d.nome}, possibilitando a compreensão e a aplicação prática dos conteúdos na escrituração da empresa simulada de cada aluno, preparando-os para atuar de forma ética, responsável e alinhada às exigências legais e organizacionais do mercado de trabalho.` : "",
    competenciasBncc: TEXTOS.competenciasBncc,
    competenciasArea: (e?.habilidade || []).map((h) => (/[.!?]$/.test(h.trim()) ? h.trim() : `${h.trim()}.`)).join("\n"),
    blocos: (n ? mods : [""]).map((m, i) => {
      const t = n ? Math.min(3, Math.floor((i * 3) / n) + 1) : 1;
      return { conceitos: m ? `${i + 1}. ${m}` : "", habilidades: "", objeto: "", t1: t === 1, t2: t === 2, t3: t === 3 };
    }),
    articulacao: TEXTOS.articulacao.replace("{disciplina}", d?.nome || "este componente"),
    projetos: "",
    metodologia: TEXTOS.metodologia,
    observacoes: "",
    avaliacao: TEXTOS.avaliacaoAnual,
    referencias: referencias(e),
    local: ESCOLA.municipio, dataDocumento: new Date().toLocaleDateString("sv-SE"),
  };
}

// a sequência didática também pode herdar do Plano Anual (quando a disciplina é anual)
export function anualComoBase(a) {
  const blocos = a.blocos || [];
  const juntar = (k) => blocos.map((b) => (b[k] || "").trim()).filter(Boolean).join("\n");
  return {
    tipo: "semestral", ementa: "", curso: a.curso, professor: a.professor, turma: a.turma, aulasSemanais: a.aulasSemanais, disciplina: a.componente,
    objetoConhecimento: juntar("objeto") || a.objetivoGeral, habilidades: juntar("habilidades") || a.competenciasArea,
    bases: juntar("conceitos"), metodologia: a.metodologia, adaptacoes: a.articulacao, referencias: a.referencias,
  };
}

// planos salvos antes do modelo do CEDUP (04/10/2026) tinham outros campos (instrumentos em lista,
// textos antigos): são convertidos para o modelo novo, mantendo só a identificação
export function noModeloAtual(salvo, padrao) {
  if (!salvo) return padrao;
  const atual = salvo.tipo === "anual" ? true : salvo.tipo === "semestral" ? "ementa" in salvo : "competenciaGeral" in salvo;
  if (atual) {
    const r = { ...padrao, ...salvo };
    for (const k of Object.keys(padrao)) if (typeof padrao[k] === "string" && typeof r[k] !== "string") r[k] = padrao[k];
    return r;
  }
  const manter = ["status", "turma", "aulasSemanais", "mes", "inicio", "fim", "local", "dataDocumento"];
  const r = { ...padrao, modeloAntigo: true };
  for (const k of manter) if (salvo[k]) r[k] = salvo[k];
  return r;
}

// módulos previstos no mês pelo cronograma da turma (vazio se não houver cronograma)
export const modulosDoMes = (turma, inicio, fim) =>
  (turma?.avaliacao?.cronograma ? modulosNoPeriodo(turma.avaliacao.cronograma, turma.disciplina, inicio, fim).join("\n") : "");

// a sequência didática (plano de aula) herda do Plano Semestral os campos comuns
export function planoMensalPadrao(turma, professor, semestral, listas, mes) {
  const base = planoSemestralPadrao(turma, professor, listas);
  const s = semestral ? noModeloAtual(semestral, base) : base;
  const inicio = `${mes}-01`;
  const fim = fimDoMes(mes);
  return {
    tipo: "mensal", status: "Pendente", mes, inicio, fim,
    curso: s.curso, professor: s.professor, area: ESCOLA.area, turma: s.turma, aulasSemanais: s.aulasSemanais, componente: s.disciplina,
    objetos: s.objetoConhecimento, habilidades: s.habilidades,
    competenciaGeral: TEXTOS.competenciaGeral, observacaoMetodologica: TEXTOS.observacaoMetodologica,
    objetivo: modulosDoMes(turma, inicio, fim) || s.bases,
    metodologia: s.metodologia, recursos: s.recursos, instrumentos: s.instrumentos,
    datasAvaliacao: comDatas(datasDaTurma(turma, listas, inicio, fim)),
    recuperacao: s.recuperacao, adaptacoes: s.adaptacoes, referencias: s.referencias,
  };
}

// ---------- gravação ----------
// por disciplina (15/11/2026): o Plano Semestral da principal é "semestral" e o das outras,
// "semestral_{disciplina}"; as sequências didáticas levam a disciplina
export async function lerPlanos(turma) {
  const s = await getDocs(collection(db, "turmas", idDaTurma(turma), "planos"));
  const todos = s.docs.map((d) => ({ id: d.id, ...d.data() }));
  return {
    semestral: todos.find((p) => p.id === `semestral${sufixo(turma)}`) || null,
    anual: todos.find((p) => p.id === `anual${sufixo(turma)}`) || null,
    mensais: todos.filter((p) => p.tipo === "mensal" && daDisciplina(turma, p)).sort((a, b) => a.mes.localeCompare(b.mes)),
  };
}

export async function salvarPlano(turma, id, dados) {
  const { id: _id, modeloAntigo: _antigo, ...resto } = dados;
  const suf = sufixo(turma);
  const idReal = suf && !id.endsWith(suf) ? `${id}${suf}` : id;
  await setDoc(doc(db, "turmas", turma.id, "planos", idReal), { ...resto, disciplina: turma.disciplina || null, atualizadoEm: serverTimestamp() });
  const nome = dados.tipo === "semestral" ? "Plano Semestral" : dados.tipo === "anual" ? "Plano Anual" : `Sequência didática ${nomeDoMes(dados.mes)}`;
  auditar("Salvou plano", `${nome} — ${turma.nome}`);
}

export async function excluirPlano(turma, id) {
  await deleteDoc(doc(db, "turmas", turma.id, "planos", id));
  auditar("Excluiu plano", `${id} — ${turma.nome}`);
}

// ---------- impressão no formato do CEDUP (PDF pelo navegador) ----------
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const negrito = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const texto = (t) => String(t ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<p>${negrito(l)}</p>`).join("") || "<p>&nbsp;</p>";
const dataExtenso = (iso) => (iso ? `${iso.slice(8, 10)} de ${MESES[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}` : "");
const dataCurta = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}` : "");

const ESTILO = `
  /* margem zero: o navegador não imprime data, título e "about:blank" no topo e no rodapé;
     as margens da folha vêm da moldura (página) abaixo, repetida em todas as folhas */
  @page { size: A4 landscape; margin: 0; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  table.moldura { width: 100%; border-collapse: collapse; table-layout: auto; }
  table.moldura > thead > tr > td, table.moldura > tfoot > tr > td { border: 0; padding: 0; height: 11mm; }
  table.moldura > tbody > tr > td { border: 0; padding: 0 14mm; }
  @media screen { body { background: #888; } .folha { background: #fff; width: 297mm; margin: 0 auto; } }
  * { box-sizing: border-box; }
  body { font-family: "Times New Roman", Times, serif; font-size: 11pt; color: #000; margin: 0; }
  .cab { display: grid; grid-template-columns: 34mm 1fr 34mm; align-items: center; text-align: center; font-weight: bold; font-size: 11pt; line-height: 1.25; }
  .cab .esq { display: flex; flex-direction: column; align-items: center; gap: 1mm; }
  .cab .esq img.gov { width: 22mm; } .cab .esq img.band { width: 25mm; } .cab img.cedup { width: 32mm; }
  .cab p { margin: 0; text-align: center; line-height: 1.25; } .cab .menor { font-size: 10pt; } .cab a { color: #00e; }
  h1 { font-size: 11pt; text-align: center; margin: 4mm 0 0; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { border: 1px solid #000; padding: 1.6mm 2mm; vertical-align: top; text-align: left; }
  th { background: #FBD4B4 !important; font-weight: bold; overflow-wrap: break-word; }
  td p { margin: 0 0 1.4mm; text-align: justify; line-height: 1.5; } td p:last-child { margin-bottom: 0; }
  td.datas p { text-align: left; }
  .local { font-family: Arial, sans-serif; font-size: 8pt; font-weight: bold; margin-top: 1mm; }
  .rodape { font-family: "Times New Roman", serif; font-size: 9pt; margin-top: 2mm; }
  table.anual { margin-top: 3mm; } table.anual + table.anual { margin-top: 0; border-top: 0; }
  table.anual th.c { text-align: center; vertical-align: middle; } table.anual td.tri { text-align: center; vertical-align: middle; font-weight: bold; }
  table.anual th.faixa { text-align: center; } table.anual td p { text-align: justify; } table.anual tr.bl td p { text-align: left; }
  table.anual tr { page-break-inside: avoid; }
`;

const cabecalho = (raiz, comGov) => `<div class="cab">
  <div class="esq">${comGov ? `<img class="gov" src="${raiz}/img/governo-sc.jpg" alt="">` : ""}<img class="band" src="${raiz}/img/bandeira-sc.jpg" alt=""></div>
  <div>${ESCOLA.linhas.map((l) => `<p>${esc(l)}</p>`).join("")}<p class="menor">${esc(ESCOLA.endereco)}</p><p class="menor">Email: <a>${esc(ESCOLA.email)}</a>&nbsp; Fone: ${esc(ESCOLA.fone)}</p></div>
  <div><img class="cedup" src="${raiz}/img/cedup-hermann-hering.jpg" alt=""></div>
</div>`;

export const cabecalhoDaEscola = () => cabecalho(window.location.origin, false);

function abrirImpressao(nomeArquivo, conteudo) {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(nomeArquivo.replace(/\//g, "."))}</title>
<style>${ESTILO}</style></head><body><div class="folha"><table class="moldura"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
${conteudo}
</td></tr></tbody></table></div>
<script>window.onload = () => setTimeout(() => window.print(), 400);</script>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) throw new Error("O navegador bloqueou a janela de impressão. Permita pop-ups para o CTC e tente de novo.");
  w.document.open(); w.document.write(html); w.document.close();
}

// Planejamento Anual no formato do modelo do CEDUP
function imprimirAnual(p) {
  const raiz = window.location.origin;
  const linha = (rotulo, conteudo) => `<tr><th>${rotulo}</th><td colspan="6">${conteudo}</td></tr>`;
  const faixa = (rotulo, conteudo) => `<tr><th colspan="6" class="faixa">${rotulo}</th></tr><tr><td colspan="6">${conteudo}</td></tr>`;
  const x = (v) => `<td class="tri">${v ? "X" : ""}</td>`;
  const blocos = (p.blocos || []).filter((b) => b.conceitos || b.habilidades || b.objeto).map((b) =>
    `<tr class="bl"><td colspan="2">${texto(b.conceitos)}</td><td>${texto(b.habilidades)}</td><td>${texto(b.objeto)}</td>${x(b.t1)}${x(b.t2)}${x(b.t3)}</tr>`).join("");
  const conteudo = `${cabecalho(raiz, true)}
<h1>PLANEJAMENTO ANUAL – ${esc(p.periodo)}<br>CURSO: ${esc(p.curso)}</h1>
<table class="anual"><colgroup><col style="width:17%"><col style="width:13%"><col style="width:27%"><col style="width:28%"><col style="width:5%"><col style="width:5%"><col style="width:5%"></colgroup>
  ${linha("Professor(a):", `<b>${esc(p.professor)}</b>`)}
  ${linha("Área(s) do Conhecimento:", `<b>${esc(p.area)}</b>`)}
  ${linha("Turma(s):", `<b>${esc(p.turma)}</b>`)}
  ${linha("Nº aulas semanais:", `<b>${esc(p.aulasSemanais)}</b>`)}
  ${linha("COMPONENTE CURRICULAR", `<b>${esc(p.componente)}</b>`)}
  ${linha("OBJETIVO GERAL DO COMPONENTE", texto(p.objetivoGeral))}
  ${linha("COMPETÊNCIAS GERAIS DA BNCC", texto(p.competenciasBncc))}
  ${linha("COMPETÊNCIAS ESPECÍFICAS DA ÁREA", texto(p.competenciasArea))}
  <tr><th colspan="2" rowspan="2" class="c">CONCEITOS ESTRUTURANTES DA ÁREA</th><th rowspan="2" class="c">HABILIDADES</th><th rowspan="2" class="c">OBJETO DE CONHECIMENTO</th><th colspan="3" class="c">TRIMESTRE</th></tr>
  <tr><th class="c">1º</th><th class="c">2º</th><th class="c">3º</th></tr>
  ${blocos}
</table>
<table class="anual"><colgroup><col></colgroup>
  ${faixa("PLANO DE ARTICULAÇÃO COM SEGUNDOS PROFESSORES, ADAPTAÇÕES/ADEQUAÇÕES CURRICULARES", texto(p.articulacao))}
  ${p.projetos?.trim() ? faixa("PROJETOS INTEGRADORES", texto(p.projetos)) : ""}
  ${faixa("METODOLOGIA", texto(p.metodologia))}
  ${p.observacoes?.trim() ? faixa("OBSERVAÇÕES GERAIS", texto(p.observacoes)) : ""}
  ${faixa("AVALIAÇÃO", texto(p.avaliacao))}
  ${faixa("REFERÊNCIAS BIBLIOGRÁFICAS", texto(p.referencias))}
</table>
<p class="local">${esc(p.local)}, ${esc(dataExtenso(p.dataDocumento))}.</p>`;
  abrirImpressao(`Plano Anual ${p.periodo} - ${p.componente} - ${p.turma}`, conteudo);
}

export function imprimirPlano(p) {
  if (p.tipo === "anual") return imprimirAnual(p);
  const semestral = p.tipo === "semestral";
  const raiz = window.location.origin;
  const linha = (rotulo, conteudo) => `<tr><th>${rotulo}</th><td colspan="3">${conteudo}</td></tr>`;
  const avaliacao = `<tr><th>INSTRUMENTOS DIVERSIFICADOS DE AVALIAÇÃO</th><td colspan="2" class="instr">${texto(p.instrumentos)}</td><td class="datas"><p><b>DATAS PREVISTAS DE AVALIAÇÕES e RECUPERAÇÕES:</b></p>${texto(p.datasAvaliacao)}</td></tr>`;
  const titulo = semestral
    ? `PLANO SEMESTRAL PÓS MÉDIO PERÍODO ${esc(p.periodo)}`
    : `SEQUÊNCIA DIDÁTICA PÓS-MÉDIO PERÍODO DE: ${dataCurta(p.inicio)} A ${dataBR(p.fim)}. CURSO: ${esc(p.curso)}`;
  const corpo = semestral
    ? `<tr><th>Curso:</th><td>${esc(p.curso)}</td><th class="r2">Disciplina:</th><td>${esc(p.disciplina)}</td></tr>
       <tr><th>Módulo:</th><td>${esc(p.modulo)}</td><th class="r2">Turma:</th><td>${esc(p.turma)}</td></tr>
       <tr><th>Professor:</th><td>${esc(p.professor)}</td><th class="r2">Nº aulas:</th><td>${esc(p.aulasSemanais)}</td></tr>
       ${linha("EMENTA:", texto(p.ementa))}
       ${linha("HABILIDADES", texto(p.habilidades))}
       ${linha("BASES TECNOLÓGICA/Conteúdos por unidade.", texto(p.bases))}
       ${linha("OBJETO DO CONHECIMENTO", texto(p.objetoConhecimento))}
       ${linha("METODOLOGIA DE ENSINO APRENDIZAGEM", texto(p.metodologia))}
       ${linha("RECURSOS UTILIZADOS", texto(p.recursos))}
       ${avaliacao}
       ${linha("RECUPERAÇÃO PARALELA DE APRENDIZAGEM", texto(p.recuperacao))}
       ${linha("ADAPTAÇÕES E OBSERVAÇÕES", texto(p.adaptacoes))}
       ${linha("REFERÊNCIAS BIBLIOGRÁFICAS", texto(p.referencias))}`
    : `${linha("Professor (a):", esc(p.professor))}
       ${linha("Área(s) do Conhecimento:", esc(p.area))}
       ${linha("Turma(s):", esc(p.turma))}
       ${linha("Nº aulas semanais:", esc(p.aulasSemanais))}
       ${linha("COMPONENTE CURRICULAR", esc(p.componente))}
       ${linha("OBJETOS DE CONHECIMENTO", texto(p.objetos))}
       ${linha("HABILIDADES", texto(p.habilidades))}
       ${linha("COMPETÊNCIA GERAL DA UNIDADE CURRICULAR", texto(p.competenciaGeral))}
       ${linha("OBSERVAÇÃO METODOLÓGICA", texto(p.observacaoMetodologica))}
       ${linha("OBJETIVO DE APRENDIZAGEM", texto(p.objetivo))}
       ${linha("METODOLOGIA DE ENSINO APRENDIZAGEM", texto(p.metodologia))}
       ${linha("RECURSOS UTILIZADOS", texto(p.recursos))}
       ${avaliacao}
       ${linha("RECUPERAÇÃO PARALELA DE APRENDIZAGEM", texto(p.recuperacao))}
       ${linha("ADAPTAÇÕES E OBSERVAÇÕES", texto(p.adaptacoes))}
       ${linha("REFERÊNCIAS BIBLIOGRÁFICAS", texto(p.referencias))}`;
  const nomeArquivo = semestral
    ? `Plano Semestral ${p.periodo} - ${p.disciplina} - ${p.turma}`
    : `SD - ${p.componente} - ${dataBR(p.inicio)} a ${dataBR(p.fim)}`;
  abrirImpressao(nomeArquivo, `${cabecalho(raiz, !semestral)}
<h1>${titulo}</h1>
<table><colgroup><col style="width:20%"><col style="width:46%"><col style="width:12%"><col style="width:22%"></colgroup>${corpo}</table>
${semestral ? `<p class="local">${esc(p.local)}, ${esc(dataBR(p.dataDocumento))}.</p>` : `<p class="rodape">${negrito(TEXTOS.rodapeSequencia)}</p>`}`);
}
