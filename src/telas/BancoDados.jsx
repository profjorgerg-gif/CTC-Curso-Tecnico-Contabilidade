// Banco de Dados comum: Plano de Contas, CFOP, NCM, cronograma IBS/CBS e tabelas do INSS e do IRRF
import { useEffect, useMemo, useState } from "react";
import {
  addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query,
  runTransaction, serverTimestamp, setDoc,
} from "../lib/firestoreProtegido";
import { db } from "../firebase";
import { carregarTabela, chaveCodigo, semAcento } from "../lib/arquivos";
import { traduzirErro } from "../lib/sessao";
import { useTurmas } from "../lib/useTurmas";
import { disciplinaPorId, tituloFormal } from "../dados/disciplinas";
import { CRONOGRAMA_IBS_CBS } from "../dados/ibsCbs";
import { INSS_INICIAL, IRRF_INICIAL } from "../dados/folha";
import { calcularInss, calcularIrrf, parcelasInss } from "../lib/folha";
import FolhaPagamento from "./FolhaPagamento";
import { dinheiro } from "../lib/contabil";
import { DISCIPLINAS } from "../dados/disciplinas";
import { conferirArquivoBanco, excluirModuloBanco, importarBanco, lerBanco } from "../lib/questoes";
import Questao from "../componentes/Questao";

const ABAS = [
  ["plano", "Plano de Contas", "Plano de Contas"],
  ["cfop", "CFOP", "CFOP"],
  ["ncm", "NCM", "NCM"],
  ["ibs", "IBS/CBS", "IBS/CBS"],
  ["inss", "INSS", "INSS"],
  ["irrf", "IRRF", "IRRF"],
  ["folha", "Folha de Pagamento", "Folha"],
  ["questoes", "Banco de questões", null],
  ["historico", "Histórico de alterações", null],
];

export default function BancoDados({ sessao, papel, rota = [] }) {
  const { turmas } = useTurmas(sessao);
  // o aluno vê só as tabelas usadas pelas disciplinas em que está matriculado
  const permitidas = useMemo(() => {
    if (papel !== "aluno") return ABAS;
    const usa = new Set(turmas.flatMap((t) => disciplinaPorId(t.disciplina)?.usa || []));
    return ABAS.filter(([, , chave]) => chave && usa.has(chave));
  }, [papel, turmas]);
  const [aba, setAba] = useState(ABAS.some(([id]) => id === rota[0]) ? rota[0] : "plano"); // #banco/{aba}
  const atual = permitidas.some(([id]) => id === aba) ? aba : permitidas[0]?.[0];
  const pode = { editarPlano: papel !== "aluno", editarIbs: papel === "admin" };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div>
          <h1>{papel === "aluno" ? "Tabelas para consulta" : "Tabelas e questões"}</h1>
          <p className="suave">
            {papel === "aluno"
              ? "Você consulta as tabelas usadas pelas suas disciplinas."
              : "Base única consultada por todas as disciplinas. Toda alteração fica no histórico."}
          </p>
        </div>
        <span className={`selo ${papel === "aluno" ? "cinza" : "verde"}`}>{papel === "aluno" ? "Somente consulta" : "Edição com histórico"}</span>
      </div>
      {permitidas.length === 0 && <div className="aviso atencao">Nenhuma tabela disponível para as suas disciplinas ainda.</div>}
      {permitidas.length > 0 && (
        <div className="abas" role="tablist">
          {permitidas.map(([id, rotulo]) => (
            <button key={id} role="tab" aria-selected={atual === id} className={atual === id ? "ativo" : ""} onClick={() => setAba(id)}>{rotulo}</button>
          ))}
        </div>
      )}
      {atual === "plano" && <PlanoDeContas sessao={sessao} papel={papel} podeEditar={pode.editarPlano} />}
      {atual === "cfop" && <Cfop />}
      {atual === "ncm" && <Ncm />}
      {atual === "ibs" && <IbsCbs sessao={sessao} podeEditar={pode.editarIbs} />}
      {atual === "inss" && <TabelaInss sessao={sessao} podeEditar={pode.editarIbs} />}
      {atual === "irrf" && <TabelaIrrf sessao={sessao} podeEditar={pode.editarIbs} />}
      {atual === "folha" && <AbaFolha />}
      {atual === "questoes" && <BancoDeQuestoes papel={papel} />}
      {atual === "historico" && <Historico />}
    </>
  );
}

// registra quem alterou o quê (o histórico não pode ser apagado — ver firestore.rules)
async function registrar(sessao, tabela, item, antes, depois) {
  await addDoc(collection(db, "historico"), {
    tabela, item, antes, depois,
    porUid: sessao.usuario.uid,
    porNome: sessao.perfil?.nome || sessao.usuario.displayName,
    em: serverTimestamp(),
  });
}

// ---------------- Plano de Contas ----------------
function PlanoDeContas({ sessao, papel, podeEditar }) {
  const [contas, setContas] = useState(null);
  const [noBanco, setNoBanco] = useState(false);
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState(null);
  const [msg, setMsg] = useState({});

  const [novasOficiais, setNovasOficiais] = useState([]);
  const carregar = async () => {
    try {
      const snap = await getDoc(doc(db, "config", "planoContas"));
      const oficial = await carregarTabela("plano-contas");
      if (snap.exists()) {
        const doBanco = snap.data().contas;
        setContas(doBanco); setNoBanco(true);
        // contas incluídas no plano oficial depois que ele foi gravado no banco
        const existentes = new Set(doBanco.map((c) => c.codigo));
        setNovasOficiais(oficial.filter((c) => !existentes.has(c.codigo)));
      } else { setContas(oficial); setNoBanco(false); setNovasOficiais([]); }
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };

  // inclui no banco só as contas novas do plano oficial, sem mexer nas que já existem (nem nas correções feitas)
  const incluirNovas = async () => {
    try {
      let incluidas = [];
      await runTransaction(db, async (t) => {
        const ref = doc(db, "config", "planoContas");
        const snap = await t.get(ref);
        const lista = snap.data().contas;
        const existentes = new Set(lista.map((c) => c.codigo));
        incluidas = novasOficiais.filter((c) => !existentes.has(c.codigo));
        t.update(ref, { contas: [...lista, ...incluidas], atualizadoEm: serverTimestamp() });
      });
      await registrar(sessao, "Plano de Contas", incluidas.map((c) => c.codigo).join(", "), null, `Incluída(s) do plano oficial: ${incluidas.map((c) => `${c.codigo} ${c.nome}`).join("; ")}`);
      setMsg({ texto: `${incluidas.length} conta(s) nova(s) incluída(s) no banco. A alteração ficou no histórico.` });
      carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  useEffect(() => { carregar(); }, []);

  const gravarOficial = async () => {
    try {
      const oficial = await carregarTabela("plano-contas");
      await setDoc(doc(db, "config", "planoContas"), { contas: oficial, atualizadoEm: serverTimestamp() });
      await registrar(sessao, "Plano de Contas", "plano completo", null, `${oficial.length} contas do plano oficial`);
      setMsg({ texto: `Plano oficial gravado no banco: ${oficial.length} contas.` });
      carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };

  const salvar = async () => {
    const { codigo, nome, natureza } = editando;
    try {
      let antes;
      await runTransaction(db, async (t) => {
        const ref = doc(db, "config", "planoContas");
        const snap = await t.get(ref);
        const lista = snap.data().contas.map((c) => {
          if (c.codigo !== codigo) return c;
          antes = `${c.nome} (${c.natureza})`;
          return { ...c, nome: nome.trim(), natureza };
        });
        t.update(ref, { contas: lista, atualizadoEm: serverTimestamp() });
      });
      await registrar(sessao, "Plano de Contas", codigo, antes, `${nome.trim()} (${natureza})`);
      setEditando(null);
      setMsg({ texto: `Conta ${codigo} atualizada. A alteração ficou no histórico.` });
      carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };

  const visiveis = useMemo(() => {
    if (!contas) return [];
    const b = semAcento(busca);
    return [...contas]
      .sort((a, c) => chaveCodigo(a.codigo).localeCompare(chaveCodigo(c.codigo)))
      .filter((c) => !b || c.codigo.startsWith(busca) || semAcento(c.nome).includes(b));
  }, [contas, busca]);

  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>Plano de Contas {contas && <span className="suave pequeno">· {contas.length} contas</span>}</h2>
        <input aria-label="Buscar conta" placeholder="Buscar por código ou nome" value={busca} onChange={(e) => setBusca(e.target.value)} style={{ flex: "0 1 280px" }} />
      </div>
      {!noBanco && contas && papel !== "aluno" && (
        <div className="aviso atencao" style={{ margin: 16 }}>
          O plano ainda não foi gravado no banco; você está vendo a versão oficial do site.
          {papel === "admin" && <> <button className="botao pequeno" onClick={gravarOficial}>Gravar plano oficial no banco</button></>}
          {papel === "professor" && " Peça ao administrador para gravá-lo antes de editar."}
        </div>
      )}
      {noBanco && novasOficiais.length > 0 && papel !== "aluno" && (
        <div className="aviso atencao" style={{ margin: 16, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span>O plano oficial tem {novasOficiais.length} conta(s) nova(s) que ainda não estão no banco: {novasOficiais.map((c) => `${c.codigo} ${c.nome}`).join(" · ")}.</span>
          {papel === "admin" ? <button className="botao pequeno" onClick={incluirNovas}>Incluir no banco</button> : <span>Peça ao administrador para incluir.</span>}
        </div>
      )}
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} style={{ margin: 16 }} role="status">{msg.texto}</div>}
      <div className="tabela-caixa" style={{ maxHeight: 620, overflowY: "auto" }}>
        <table>
          <thead><tr><th>Código</th><th>Conta</th><th>Natureza</th><th>Tipo</th><th>Recebe lançamento</th><th>Vai para</th>{podeEditar && noBanco && <th></th>}</tr></thead>
          <tbody>
            {!contas && <tr><td colSpan={7} className="suave">Carregando…</td></tr>}
            {visiveis.map((c) => (
              <tr key={c.codigo}>
                <td className="mono">{c.codigo}</td>
                <td style={{ paddingLeft: 16 + (c.nivel - 1) * 14, fontWeight: c.nivel <= 2 ? 600 : 400 }}>
                  {editando?.codigo === c.codigo
                    ? <input aria-label="Nome da conta" value={editando.nome} onChange={(e) => setEditando({ ...editando, nome: e.target.value })} style={{ width: "100%" }} />
                    : c.nome}
                </td>
                <td>
                  {editando?.codigo === c.codigo
                    ? (
                      <select aria-label="Natureza" value={editando.natureza} onChange={(e) => setEditando({ ...editando, natureza: e.target.value })}>
                        <option>Devedora</option><option>Credora</option><option>Variável</option>
                      </select>
                    )
                    : <span className="pequeno">{c.natureza}</span>}
                </td>
                <td className="pequeno suave">{c.tipo}</td>
                <td className="pequeno">{c.aceitaLancamento ? "Sim" : <span className="suave">Não</span>}</td>
                <td className="pequeno mono">{c.destino}</td>
                {podeEditar && noBanco && (
                  <td style={{ whiteSpace: "nowrap" }}>
                    {editando?.codigo === c.codigo
                      ? <><button className="botao pequeno" onClick={salvar}>Salvar</button> <button className="botao secundario pequeno" onClick={() => setEditando(null)}>Cancelar</button></>
                      : <button className="botao secundario pequeno" onClick={() => setEditando({ codigo: c.codigo, nome: c.nome, natureza: c.natureza })}>Corrigir</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ---------------- CFOP ----------------
function Cfop() {
  const [dados, setDados] = useState(null);
  const [busca, setBusca] = useState("");
  useEffect(() => { carregarTabela("cfop").then(setDados); }, []);
  const lista = useMemo(() => {
    if (!dados) return [];
    const b = semAcento(busca).replace(/\./g, "");
    return dados.filter((c) => !b || c.codigo.startsWith(b) || semAcento(c.titulo).includes(b)).slice(0, 100);
  }, [dados, busca]);
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>CFOP {dados && <span className="suave pequeno">· {dados.length} códigos oficiais</span>}</h2>
        <input aria-label="Buscar CFOP" placeholder="Código (5102) ou palavra" value={busca} onChange={(e) => setBusca(e.target.value)} style={{ flex: "0 1 280px" }} />
      </div>
      <div className="tabela-caixa" style={{ maxHeight: 620, overflowY: "auto" }}>
        <table>
          <thead><tr><th>Código</th><th>Descrição</th></tr></thead>
          <tbody>
            {!dados && <tr><td colSpan={2} className="suave">Carregando…</td></tr>}
            {lista.map((c) => (
              <tr key={c.codigo}>
                <td className="mono">{c.codigo.replace(/^(\d)/, "$1.")}</td>
                <td>{c.titulo}{c.encerrado && <span className="selo cinza" style={{ marginLeft: 8 }}>encerrado</span>}
                  <div className="pequeno suave">{c.descricao}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dados && lista.length === 100 && <p className="pequeno suave" style={{ padding: "8px 16px" }}>Mostrando os 100 primeiros. Refine a busca.</p>}
    </section>
  );
}

// ---------------- NCM ----------------
function Ncm() {
  const [dados, setDados] = useState(null);
  const [busca, setBusca] = useState("");
  const [capitulo, setCapitulo] = useState("");
  useEffect(() => { carregarTabela("ncm").then(setDados); }, []);
  const so = (c) => c.replace(/\D/g, "");
  // sem busca: lista os capítulos (2 dígitos); ao abrir um capítulo, mostra todos os códigos dele
  const capitulos = useMemo(() => (dados || []).filter((n) => so(n.codigo).length === 2), [dados]);
  const lista = useMemo(() => {
    if (!dados) return [];
    if (busca.trim().length >= 2) {
      const b = semAcento(busca);
      const digitos = b.replace(/\D/g, "");
      return dados.filter((n) => (digitos && so(n.codigo).startsWith(digitos)) || semAcento(n.descricao).includes(b)).slice(0, 300);
    }
    if (capitulo) return dados.filter((n) => so(n.codigo).startsWith(capitulo));
    return [];
  }, [dados, busca, capitulo]);
  const buscando = busca.trim().length >= 2;
  const nivel = (c) => Math.min(Math.max(so(c).length - 2, 0), 8);
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>NCM {dados && <span className="suave pequeno">· {dados.length.toLocaleString("pt-BR")} códigos oficiais</span>}</h2>
        <input aria-label="Buscar NCM" placeholder="Código (6109) ou descrição (camiseta)" value={busca} onChange={(e) => setBusca(e.target.value)} style={{ flex: "0 1 300px" }} />
      </div>
      {!buscando && capitulo && (
        <div style={{ padding: "10px 16px", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button className="botao secundario pequeno" onClick={() => setCapitulo("")}>← Todos os capítulos</button>
          <span className="pequeno suave">Capítulo {capitulo} · {lista.length.toLocaleString("pt-BR")} códigos</span>
        </div>
      )}
      {buscando && <p className="pequeno suave" style={{ padding: "10px 16px 0" }}>{lista.length >= 300 ? "Mostrando os 300 primeiros resultados — refine a busca." : `${lista.length} resultado(s).`}</p>}
      <div className="tabela-caixa" style={{ maxHeight: 620, overflowY: "auto" }}>
        <table>
          <thead><tr><th>{!buscando && !capitulo ? "Capítulo" : "Código"}</th><th>Descrição</th></tr></thead>
          <tbody>
            {!dados && <tr><td colSpan={2} className="suave">Carregando a tabela…</td></tr>}
            {dados && !buscando && !capitulo && capitulos.map((n) => (
              <tr key={n.codigo} onClick={() => setCapitulo(so(n.codigo))} style={{ cursor: "pointer" }} title="Abrir o capítulo">
                <td className="mono" style={{ color: "var(--destaque)", fontWeight: 600 }}>{n.codigo}</td>
                <td>{n.descricao}</td>
              </tr>
            ))}
            {(buscando || capitulo) && lista.map((n) => (
              <tr key={n.codigo}>
                <td className="mono" style={{ paddingLeft: 16 + nivel(n.codigo) * 6, whiteSpace: "nowrap" }}>{n.codigo}</td>
                <td style={{ fontWeight: so(n.codigo).length <= 4 ? 600 : 400 }}>{n.descricao}</td>
              </tr>
            ))}
            {dados && buscando && lista.length === 0 && <tr><td colSpan={2} className="suave">Nenhum código encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
      {!buscando && !capitulo && dados && <p className="pequeno suave" style={{ padding: "8px 16px 14px" }}>Clique num capítulo para ver todos os códigos dele, ou use a busca.</p>}
    </section>
  );
}

// ---------------- IBS/CBS ----------------
function IbsCbs({ sessao, podeEditar }) {
  const [linhas, setLinhas] = useState(null);
  const [rascunho, setRascunho] = useState(null);
  const [msg, setMsg] = useState({});
  const carregar = async () => {
    try {
      const snap = await getDoc(doc(db, "config", "ibsCbs"));
      setLinhas(snap.exists() ? snap.data().linhas : CRONOGRAMA_IBS_CBS);
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  useEffect(() => { carregar(); }, []);

  const salvar = async () => {
    try {
      await setDoc(doc(db, "config", "ibsCbs"), { linhas: rascunho, atualizadoEm: serverTimestamp() });
      await registrar(sessao, "Cronograma IBS/CBS", "tabela", JSON.stringify(linhas), JSON.stringify(rascunho));
      setRascunho(null); setMsg({ texto: "Cronograma salvo." }); carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };

  const campos = [["ano", "Ano"], ["cbs", "CBS"], ["ibs", "IBS"], ["icmsIss", "ICMS/ISS mantidos"], ["observacao", "Observação"]];
  const vista = rascunho || linhas || [];
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo">
        <h2>IBS/CBS — cronograma da transição <span className="suave pequeno">· LC 214/2025</span></h2>
        {podeEditar && !rascunho && <button className="botao secundario pequeno" onClick={() => setRascunho(linhas.map((l) => ({ ...l })))}>Editar</button>}
        {rascunho && <span style={{ display: "flex", gap: 8 }}><button className="botao pequeno" onClick={salvar}>Salvar</button><button className="botao secundario pequeno" onClick={() => setRascunho(null)}>Cancelar</button></span>}
      </div>
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} style={{ margin: 16 }}>{msg.texto}</div>}
      <div className="tabela-caixa">
        <table>
          <thead><tr>{campos.map(([, r]) => <th key={r}>{r}</th>)}</tr></thead>
          <tbody>
            {vista.map((l, i) => (
              <tr key={i}>
                {campos.map(([k, r]) => (
                  <td key={k} className={k === "ano" ? "mono" : ""}>
                    {rascunho
                      ? <input aria-label={`${r} ${l.ano}`} value={l[k]} onChange={(e) => setRascunho(rascunho.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} style={{ width: "100%", minWidth: k === "observacao" ? 220 : 90 }} />
                      : l[k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pequeno suave" style={{ padding: "8px 16px 14px" }}>Os valores de referência da CBS e do IBS são definidos pelo governo; o administrador atualiza esta tabela quando forem publicados.</p>
    </section>
  );
}

// ---------------- INSS e IRRF (01/12/2026) ----------------
// config/inss e config/irrf; o administrador edita, todos consultam; cada alteração vai ao histórico
const pct = (n) => `${String(n).replace(".", ",")}%`;
const numero = (v) => (v === "" || v == null ? null : Number(v));

function useTabelaConfig(id, inicial) {
  const [tabela, setTabela] = useState(null);
  const [erro, setErro] = useState("");
  const carregar = async () => {
    try {
      const s = await getDoc(doc(db, "config", id));
      setTabela(s.exists() && s.data().tabela ? s.data().tabela : inicial);
    } catch (e) { setErro(traduzirErro(e)); setTabela(inicial); }
  };
  useEffect(() => { carregar(); }, []);
  return { tabela, erro, carregar };
}

function EditorTabela({ sessao, id, nome, tabela, carregar, podeEditar, colunas, escalares, render }) {
  const [rascunho, setRascunho] = useState(null);
  const [msg, setMsg] = useState({});
  const salvar = async () => {
    setMsg({});
    try {
      const limpo = { ...rascunho, faixas: rascunho.faixas.filter((f) => f.aliquota !== null && f.aliquota !== "") };
      await setDoc(doc(db, "config", id), { tabela: limpo, atualizadoEm: serverTimestamp() });
      await registrar(sessao, nome, "tabela", JSON.stringify(tabela), JSON.stringify(limpo));
      setRascunho(null); setMsg({ texto: `${nome} salva.` }); carregar();
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
  };
  const mudarFaixa = (i, k, v) => setRascunho({ ...rascunho, faixas: rascunho.faixas.map((f, j) => (j === i ? { ...f, [k]: numero(v) } : f)) });
  const mudar = (caminho, v, ehNumero = true) => {
    const [a, b] = caminho.split(".");
    const val = ehNumero ? numero(v) : v;
    setRascunho(b ? { ...rascunho, [a]: { ...rascunho[a], [b]: val } } : { ...rascunho, [a]: val });
  };
  const valor = (caminho) => caminho.split(".").reduce((o, k) => o?.[k], rascunho);
  return (
    <>
      <div className="cartao-topo">
        {render.titulo}
        {podeEditar && !rascunho && tabela && <button className="botao secundario pequeno" onClick={() => setRascunho(JSON.parse(JSON.stringify(tabela)))}>Editar</button>}
        {rascunho && <span style={{ display: "flex", gap: 8 }}><button className="botao pequeno" onClick={salvar}>Salvar</button><button className="botao secundario pequeno" onClick={() => setRascunho(null)}>Cancelar</button></span>}
      </div>
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} style={{ margin: 16 }}>{msg.texto}</div>}
      {!rascunho && render.tabela}
      {rascunho && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="linha-form">
            {escalares.map(([c, r, ehNum = true]) => (
              <div key={c} className="campo" style={{ flex: ehNum ? "0 1 170px" : "1 1 260px" }}>
                <label htmlFor={`ed-${id}-${c}`}>{r}</label>
                <input id={`ed-${id}-${c}`} type={ehNum ? "number" : "text"} step="any" className={ehNum ? "mono" : ""} value={valor(c) ?? ""} onChange={(e) => mudar(c, e.target.value, ehNum)} />
              </div>
            ))}
          </div>
          <div className="tabela-caixa">
            <table>
              <thead><tr>{colunas.map(([, r]) => <th key={r}>{r}</th>)}<th></th></tr></thead>
              <tbody>
                {rascunho.faixas.map((f, i) => (
                  <tr key={i}>
                    {colunas.map(([k, r]) => (
                      <td key={k}><input aria-label={`${r} faixa ${i + 1}`} type="number" step="any" className="mono" value={f[k] ?? ""} onChange={(e) => mudarFaixa(i, k, e.target.value)} style={{ width: "100%", minWidth: 110 }} /></td>
                    ))}
                    <td><button className="botao perigo pequeno" onClick={() => setRascunho({ ...rascunho, faixas: rascunho.faixas.filter((_, j) => j !== i) })}>Retirar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div><button className="botao secundario pequeno" onClick={() => setRascunho({ ...rascunho, faixas: [...rascunho.faixas, Object.fromEntries(colunas.map(([k]) => [k, null]))] })}>+ Faixa</button></div>
          <p className="pequeno suave" style={{ margin: 0 }}>Valores em reais com ponto decimal (ex.: 1621.00); alíquotas em % (ex.: 7.5). {id === "irrf" && "Na última faixa, deixe \"Até\" vazio (acima da faixa anterior)."}</p>
        </div>
      )}
    </>
  );
}

function TabelaInss({ sessao, podeEditar }) {
  const { tabela, erro, carregar } = useTabelaConfig("inss", INSS_INICIAL);
  const [salario, setSalario] = useState("");
  const faixas = tabela ? parcelasInss(tabela) : [];
  const calc = tabela && salario !== "" ? calcularInss(salario, tabela) : null;
  return (
    <>
      <section className="cartao sem-padding">
        {erro && <div className="aviso erro" style={{ margin: 16 }}>{erro}</div>}
        <EditorTabela sessao={sessao} id="inss" nome="Tabela do INSS" tabela={tabela} carregar={carregar} podeEditar={podeEditar}
          colunas={[["ate", "Até (R$)"], ["aliquota", "Alíquota (%)"]]}
          escalares={[["vigencia", "Vigência", false], ["norma", "Norma", false], ["salarioMinimo", "Salário mínimo (R$)"]]}
          render={{
            titulo: <h2>INSS — empregado, doméstico e avulso <span className="suave pequeno">· vigência {tabela?.vigencia}</span></h2>,
            tabela: (
              <>
                <div className="tabela-caixa">
                  <table>
                    <thead><tr><th>Salário de contribuição (R$)</th><th style={{ textAlign: "right" }}>Alíquota</th><th style={{ textAlign: "right" }}>Parcela a deduzir</th></tr></thead>
                    <tbody>
                      {faixas.map((f, i) => (
                        <tr key={i}>
                          <td className="mono">{i === 0 ? `até ${dinheiro(f.ate)}` : `de ${dinheiro(faixas[i - 1].ate + 0.01)} até ${dinheiro(f.ate)}`}</td>
                          <td className="mono" style={{ textAlign: "right" }}>{pct(f.aliquota)}</td>
                          <td className="mono" style={{ textAlign: "right" }}>{f.deduzir ? dinheiro(f.deduzir) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="pequeno suave" style={{ padding: "8px 16px 14px", margin: 0 }}>
                  {tabela?.norma}. Alíquotas progressivas: cada percentual incide só sobre a parte do salário dentro da faixa.
                  Forma resumida: INSS = salário × alíquota da faixa − parcela a deduzir (a parcela é calculada pelo CTC a partir das faixas; dá o mesmo resultado).
                  Teto: {dinheiro(faixas[faixas.length - 1]?.ate)} (acima dele não há desconto). Salário mínimo: {dinheiro(tabela?.salarioMinimo)}.
                </p>
              </>
            ),
          }} />
      </section>
      {tabela && <FormulasInss tabela={tabela} />}
      <section className="cartao">
        <h2 style={{ marginTop: 0 }}>Simulador do INSS</h2>
        <div className="linha-form">
          <div className="campo" style={{ flex: "0 1 220px" }}>
            <label htmlFor="sim-inss">Salário de contribuição (R$)</label>
            <input id="sim-inss" type="number" step="0.01" min="0" className="mono" value={salario} onChange={(e) => setSalario(e.target.value)} placeholder="Ex.: 3500" />
          </div>
        </div>
        {calc && (
          <>
            <h3 className="sub-simulador">1) Pela tabela progressiva (faixa a faixa)</h3>
            <div className="tabela-caixa">
              <table>
                <thead><tr><th>Faixa</th><th style={{ textAlign: "right" }}>Parte do salário</th><th style={{ textAlign: "right" }}>Alíquota</th><th style={{ textAlign: "right" }}>INSS</th></tr></thead>
                <tbody>
                  {calc.linhas.map((l, i) => (
                    <tr key={i}><td className="mono">{i + 1}ª · {dinheiro(l.de)} a {dinheiro(l.ate)}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{dinheiro(l.base)}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{pct(l.aliquota)}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{dinheiro(l.valor)}</td></tr>
                  ))}
                  <tr><td colSpan={3}><strong>INSS a descontar</strong>{calc.acimaDoTeto && <span className="pequeno suave"> (salário acima do teto: desconto limitado)</span>}</td>
                    <td className="mono" style={{ textAlign: "right" }}><strong>{dinheiro(calc.total)}</strong></td></tr>
                  {Math.abs(calc.linhas.reduce((t, l) => t + l.valor, 0) - calc.total) >= 0.005 && (
                    <tr><td colSpan={4} className="pequeno suave">A soma das faixas arredondadas dá {dinheiro(calc.linhas.reduce((t, l) => t + l.valor, 0))}; a diferença de centavo vem do arredondamento de cada faixa. Vale o valor da forma resumida, usado na folha.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <h3 className="sub-simulador">2) Pela tabela com parcela a deduzir</h3>
            <div className="tabela-caixa">
              <table>
                <thead><tr><th>Salário de contribuição (R$)</th><th style={{ textAlign: "right" }}>Alíquota</th><th style={{ textAlign: "right" }}>Parcela a deduzir</th><th></th></tr></thead>
                <tbody>
                  {faixas.map((f, i) => {
                    const aqui = calc.faixa && f.ate === calc.faixa.ate;
                    return (
                      <tr key={i} className={aqui ? "linha-destaque" : ""}>
                        <td className="mono">{i === 0 ? `até ${dinheiro(f.ate)}` : `de ${dinheiro(faixas[i - 1].ate + 0.01)} até ${dinheiro(f.ate)}`}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{pct(f.aliquota)}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{f.deduzir ? dinheiro(f.deduzir) : "—"}</td>
                        <td className="pequeno" style={{ textAlign: "right" }}>{aqui ? "◀ faixa do salário" : ""}</td>
                      </tr>
                    );
                  })}
                  <tr><td colSpan={3}>
                    <strong>INSS</strong> = {calc.acimaDoTeto ? "teto " : ""}{dinheiro(calc.salarioConsiderado)} × {pct(calc.faixa?.aliquota)} − {dinheiro(calc.parcela)}
                    <span className="pequeno suave" style={{ display: "block" }}>= {dinheiro((calc.salarioConsiderado * calc.faixa?.aliquota) / 100)} − {dinheiro(calc.parcela)}</span>
                  </td>
                    <td className="mono" style={{ textAlign: "right" }}><strong>{dinheiro(calc.total)}</strong></td></tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}

// fórmulas de cálculo, montadas com os valores da tabela em vigor
const r2x = (n) => Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;
const num2 = (n) => Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function Formulas({ titulo, itens }) {
  return (
    <section className="cartao">
      <h2 style={{ marginTop: 0 }}>{titulo}</h2>
      <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
        {itens.map(([nome, formula, obs], i) => (
          <li key={i}>
            <strong>{nome}</strong>
            {(Array.isArray(formula) ? formula : [formula]).map((f, k) => <div key={k} className="mono formula">{f}</div>)}
            {obs && <div className="pequeno suave">{obs}</div>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function FormulasInss({ tabela }) {
  const f = parcelasInss(tabela);
  if (!f.length) return null;
  const ult = f[f.length - 1];
  return (
    <Formulas titulo="Fórmulas de cálculo do INSS" itens={[
      ["Forma progressiva (faixa a faixa)", "INSS = Σ (parte do salário dentro de cada faixa × alíquota da faixa)",
        `Ex.: até ${num2(f[0].ate)} × ${pct(f[0].aliquota)}; de ${num2(f[0].ate)} até ${num2(f[1]?.ate)} × ${pct(f[1]?.aliquota)}; e assim por diante até o salário.`],
      ["Forma resumida (com a parcela a deduzir)", "INSS = salário de contribuição × alíquota da faixa do salário − parcela a deduzir da faixa",
        "As duas formas dão o mesmo resultado."],
      ["Fórmula em cada faixa", f.map((x, i) => `${i + 1}ª faixa (${i === 0 ? `até ${num2(x.ate)}` : `${num2(f[i - 1].ate + 0.01)} a ${num2(x.ate)}`}): INSS = salário × ${pct(x.aliquota)}${x.deduzir ? ` − ${num2(x.deduzir)}` : ""}`)],
      ["Parcela a deduzir de uma faixa", "parcela(n) = parcela(n−1) + limite superior da faixa (n−1) × [alíquota(n) − alíquota(n−1)]",
        f.slice(1).map((x, i) => `${i + 2}ª: ${num2(f[i].deduzir)} + ${num2(f[i].ate)} × (${pct(x.aliquota)} − ${pct(f[i].aliquota)}) = ${num2(x.deduzir)}`).join(" · ")],
      ["Acima do teto", `salário > ${num2(ult.ate)} → INSS = ${num2(ult.ate)} × ${pct(ult.aliquota)} − ${num2(ult.deduzir)} = ${num2((ult.ate * ult.aliquota) / 100 - ult.deduzir)} (valor máximo)`],
    ]} />
  );
}

function FormulasIrrf({ tabela }) {
  const f = tabela?.faixas || [];
  const rd = tabela?.reducao || {};
  if (!f.length) return null;
  return (
    <Formulas titulo="Fórmulas de cálculo do IRRF" itens={[
      ["Deduções", [
        `deduções legais = INSS descontado + nº de dependentes × ${num2(tabela.dependente)} + pensão alimentícia judicial`,
        `dedução usada = a MAIOR entre as deduções legais e o desconto simplificado (${num2(tabela.simplificado)})`,
      ]],
      ["Base de cálculo", "base = rendimentos tributáveis − dedução usada"],
      ["Imposto pela tabela", ["IR pela tabela = base × alíquota da faixa − parcela a deduzir",
        ...f.filter((x) => x.aliquota).map((x) => `faixa de ${pct(x.aliquota)}: IR = base × ${pct(x.aliquota)} − ${num2(x.deduzir)}`)],
        `Base até ${num2(f[0].ate)}: isento.`],
      ["Redução mensal (Lei 15.270/2025) — calculada sobre os rendimentos tributáveis, não sobre a base", [
        `rendimentos ≤ ${num2(rd.isencaoAte)} → redução = IR pela tabela (no máximo ${num2(rd.reducaoMaxima)}) → IRRF = 0`,
        `${num2(rd.isencaoAte + 0.01)} ≤ rendimentos ≤ ${num2(rd.reducaoAte)} → redução = ${num2(rd.constante)} − ${String(rd.fator).replace(".", ",")} × rendimentos (limitada ao IR pela tabela)`,
        `rendimentos > ${num2(rd.reducaoAte)} → redução = 0`,
      ]],
      ["IRRF a reter", "IRRF = IR pela tabela − redução (nunca negativo)", "A redução vale também no 13º salário (tributação exclusiva na fonte)."],
    ]} />
  );
}

function AbaFolha() {
  const { tabela: inss } = useTabelaConfig("inss", INSS_INICIAL);
  const { tabela: irrf } = useTabelaConfig("irrf", IRRF_INICIAL);
  return <FolhaPagamento inss={inss} irrf={irrf} />;
}

function TabelaIrrf({ sessao, podeEditar }) {
  const { tabela, erro, carregar } = useTabelaConfig("irrf", IRRF_INICIAL);
  const { tabela: inss } = useTabelaConfig("inss", INSS_INICIAL);
  const [sim, setSim] = useState({ rendimento: "", dependentes: "0", inss: "" });
  const faixas = tabela?.faixas || [];
  const rd = tabela?.reducao || {};
  const inssAuto = inss && sim.rendimento !== "" ? calcularInss(sim.rendimento, inss).total : 0;
  const calc = tabela && sim.rendimento !== ""
    ? calcularIrrf({ rendimento: sim.rendimento, inss: sim.inss === "" ? inssAuto : sim.inss, dependentes: sim.dependentes }, tabela) : null;
  const linha = (rotulo, valor, forte) => (
    <tr><td>{forte ? <strong>{rotulo}</strong> : rotulo}</td><td className="mono" style={{ textAlign: "right" }}>{forte ? <strong>{valor}</strong> : valor}</td></tr>
  );
  return (
    <>
      <section className="cartao sem-padding">
        {erro && <div className="aviso erro" style={{ margin: 16 }}>{erro}</div>}
        <EditorTabela sessao={sessao} id="irrf" nome="Tabela do IRRF" tabela={tabela} carregar={carregar} podeEditar={podeEditar}
          colunas={[["ate", "Até (R$)"], ["aliquota", "Alíquota (%)"], ["deduzir", "Parcela a deduzir (R$)"]]}
          escalares={[["vigencia", "Vigência", false], ["norma", "Norma", false], ["dependente", "Dedução por dependente (R$)"], ["simplificado", "Desconto simplificado (R$)"],
            ["reducao.isencaoAte", "Redução: imposto zero até (R$)"], ["reducao.reducaoMaxima", "Redução máxima (R$)"], ["reducao.reducaoAte", "Redução até (R$)"],
            ["reducao.constante", "Fórmula: constante (R$)"], ["reducao.fator", "Fórmula: fator"]]}
          render={{
            titulo: <h2>IRRF — tabela progressiva mensal <span className="suave pequeno">· vigência {tabela?.vigencia}</span></h2>,
            tabela: (
              <>
                <div className="tabela-caixa">
                  <table>
                    <thead><tr><th>Base de cálculo (R$)</th><th style={{ textAlign: "right" }}>Alíquota</th><th style={{ textAlign: "right" }}>Parcela a deduzir</th></tr></thead>
                    <tbody>
                      {faixas.map((f, i) => (
                        <tr key={i}>
                          <td className="mono">{i === 0 ? `até ${dinheiro(f.ate)}` : f.ate == null ? `acima de ${dinheiro(faixas[i - 1].ate)}` : `de ${dinheiro(faixas[i - 1].ate + 0.01)} até ${dinheiro(f.ate)}`}</td>
                          <td className="mono" style={{ textAlign: "right" }}>{f.aliquota ? pct(f.aliquota) : "isento"}</td>
                          <td className="mono" style={{ textAlign: "right" }}>{f.deduzir ? dinheiro(f.deduzir) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ padding: "8px 16px 0" }}>
                  <p className="pequeno" style={{ margin: "0 0 6px" }}>Dedução por dependente: <strong>{dinheiro(tabela?.dependente)}</strong> · Desconto simplificado mensal: <strong>{dinheiro(tabela?.simplificado)}</strong> (usado no lugar das deduções legais quando for mais vantajoso).</p>
                </div>
                <div className="tabela-caixa">
                  <table>
                    <thead><tr><th>Redução mensal — rendimentos tributáveis (R$)</th><th>Redução do imposto</th></tr></thead>
                    <tbody>
                      <tr><td className="mono">até {dinheiro(rd.isencaoAte)}</td><td>até {dinheiro(rd.reducaoMaxima)}, de modo que o imposto fique zero</td></tr>
                      <tr><td className="mono">de {dinheiro(rd.isencaoAte + 0.01)} até {dinheiro(rd.reducaoAte)}</td><td className="mono">{dinheiro(rd.constante)} − ({String(rd.fator).replace(".", ",")} × rendimentos tributáveis)</td></tr>
                      <tr><td className="mono">acima de {dinheiro(rd.reducaoAte)}</td><td>sem redução</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="pequeno suave" style={{ padding: "8px 16px 14px", margin: 0 }}>
                  {tabela?.norma}. Cálculo: (1) base = rendimentos − INSS − dependentes (ou − desconto simplificado, se maior);
                  (2) imposto = base × alíquota − parcela a deduzir; (3) menos a redução, que nunca deixa o imposto negativo. A redução vale também no 13º salário.
                </p>
              </>
            ),
          }} />
      </section>
      {tabela && <FormulasIrrf tabela={tabela} />}
      <section className="cartao">
        <h2 style={{ marginTop: 0 }}>Simulador do IRRF</h2>
        <div className="linha-form">
          <div className="campo" style={{ flex: "0 1 220px" }}>
            <label htmlFor="sim-ir-rend">Rendimentos tributáveis (R$)</label>
            <input id="sim-ir-rend" type="number" step="0.01" min="0" className="mono" value={sim.rendimento} onChange={(e) => setSim({ ...sim, rendimento: e.target.value })} placeholder="Ex.: 6000" />
          </div>
          <div className="campo" style={{ flex: "0 1 140px" }}>
            <label htmlFor="sim-ir-dep">Dependentes</label>
            <input id="sim-ir-dep" type="number" step="1" min="0" className="mono" value={sim.dependentes} onChange={(e) => setSim({ ...sim, dependentes: e.target.value })} />
          </div>
          <div className="campo" style={{ flex: "0 1 240px" }}>
            <label htmlFor="sim-ir-inss">INSS descontado (R$)</label>
            <input id="sim-ir-inss" type="number" step="0.01" min="0" className="mono" value={sim.inss} onChange={(e) => setSim({ ...sim, inss: e.target.value })} placeholder={sim.rendimento !== "" ? `${inssAuto.toFixed(2).replace(".", ",")} (tabela)` : "pela tabela do INSS"} />
          </div>
        </div>
        {calc && (
          <div className="tabela-caixa">
            <table>
              <tbody>
                {linha("Rendimentos tributáveis", dinheiro(calc.rendimento))}
                {linha(`Deduções legais (INSS ${dinheiro(sim.inss === "" ? inssAuto : sim.inss)} + ${Number(sim.dependentes) || 0} dependente(s))`, dinheiro(calc.dedLegais))}
                {linha("Desconto simplificado", dinheiro(calc.dedSimpl))}
                {linha(`Dedução usada: ${calc.usaSimplificado ? "desconto simplificado (maior)" : "deduções legais (maior)"}`, `− ${dinheiro(calc.deducao)}`)}
                {linha(`Base de cálculo = ${num2(calc.rendimento)} − ${num2(calc.deducao)}`, dinheiro(calc.base))}
                {linha(calc.faixa?.aliquota ? `IR pela tabela = ${num2(calc.base)} × ${pct(calc.faixa.aliquota)} − ${num2(calc.faixa.deduzir)}` : "IR pela tabela (base na faixa isenta)", dinheiro(calc.imposto))}
                {linha(calc.rendimento <= rd.isencaoAte ? `Redução (rendimentos até ${num2(rd.isencaoAte)}: zera o imposto)`
                  : calc.rendimento <= rd.reducaoAte ? `Redução = ${num2(rd.constante)} − ${String(rd.fator).replace(".", ",")} × ${num2(calc.rendimento)}${calc.reducao < r2x(rd.constante - rd.fator * calc.rendimento) ? " (limitada ao IR)" : ""}`
                    : `Redução (rendimentos acima de ${num2(rd.reducaoAte)})`, `− ${dinheiro(calc.reducao)}`)}
                {linha(`IRRF a reter = ${num2(calc.imposto)} − ${num2(calc.reducao)}`, dinheiro(calc.devido), true)}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

// ---------------- Histórico ----------------
function Historico() {
  const [itens, setItens] = useState(null);
  const [erro, setErro] = useState("");
  useEffect(() => {
    getDocs(query(collection(db, "historico"), orderBy("em", "desc"), limit(100)))
      .then((s) => setItens(s.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch((e) => setErro(traduzirErro(e)));
  }, []);
  return (
    <section className="cartao sem-padding">
      <div className="cartao-topo"><h2>Histórico de alterações</h2><span className="pequeno suave">últimas 100</span></div>
      {erro && <div className="aviso erro" style={{ margin: 16 }}>{erro}</div>}
      <div className="tabela-caixa">
        <table>
          <thead><tr><th>Quando</th><th>Quem</th><th>Tabela</th><th>Item</th><th>Antes</th><th>Depois</th></tr></thead>
          <tbody>
            {!itens && !erro && <tr><td colSpan={6} className="suave">Carregando…</td></tr>}
            {itens?.length === 0 && <tr><td colSpan={6} className="suave">Nenhuma alteração registrada.</td></tr>}
            {itens?.map((h) => (
              <tr key={h.id}>
                <td className="pequeno mono">{h.em?.toDate?.().toLocaleString("pt-BR") || "…"}</td>
                <td>{h.porNome}</td>
                <td>{h.tabela}</td>
                <td className="mono">{h.item}</td>
                <td className="pequeno suave" style={{ maxWidth: 260, overflowWrap: "anywhere" }}>{h.antes ?? "—"}</td>
                <td className="pequeno" style={{ maxWidth: 260, overflowWrap: "anywhere" }}>{h.depois}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// cobertura: quais módulos de cada disciplina já têm questões no banco (09/12/2026)
function CoberturaBanco({ banco }) {
  const discs = DISCIPLINAS.filter((d) => d.modulos?.length);
  const tem = new Set(banco.map((m) => `${m.disciplina}-${Number(m.modulo)}`));
  return (
    <div className="cobertura-banco" aria-label="Cobertura do banco de questões por módulo">
      <div className="pequeno suave" style={{ margin: "10px 0 6px" }}>Cobertura por módulo: <span className="chip-cob sim">00</span> com questões · <span className="chip-cob">00</span> sem questões</div>
      {discs.map((d) => {
        const n = d.modulos.length;
        const ok = d.modulos.filter((_, i) => tem.has(`${d.id}-${i + 1}`)).length;
        return (
          <div key={d.id} className="cobertura-linha">
            <span className="mono" style={{ minWidth: 44 }}>{d.sigla}</span>
            <span className="cobertura-chips">
              {d.modulos.map((t, i) => {
                const sim = tem.has(`${d.id}-${i + 1}`);
                return <span key={i} className={`chip-cob ${sim ? "sim" : ""}`} title={`${String(i + 1).padStart(2, "0")} — ${t}${sim ? "" : " (sem questões)"}`}>{String(i + 1).padStart(2, "0")}</span>;
              })}
            </span>
            <span className={`pequeno ${ok === n ? "" : "suave"}`}>{ok === n ? "completo ✓" : `${ok} de ${n}`}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------- Banco de questões (só professores; o administrador importa) ----------------
function BancoDeQuestoes({ papel }) {
  const [banco, setBanco] = useState(null);
  const [aberto, setAberto] = useState(null);
  const [msg, setMsg] = useState({});
  const carregar = () => lerBanco().then(setBanco).catch((e) => setMsg({ tipo: "erro", texto: traduzirErro(e) }));
  useEffect(() => { carregar(); }, []);
  const importar = async (e) => {
    const arq = e.target.files?.[0];
    e.target.value = "";
    if (!arq) return;
    setMsg({});
    try {
      const d = conferirArquivoBanco(await arq.text());
      const id = `${d.disciplina}-${String(d.modulo).padStart(2, "0")}`;
      if (banco?.some((m) => m.id === id) && !window.confirm(`O módulo ${id} já está no banco. Substituir pelas ${d.questoes.length} questões do arquivo?`)) return;
      await importarBanco(d);
      setMsg({ texto: `Importado: ${id} — ${d.questoes.length} questões.` });
      carregar();
    } catch (err) { setMsg({ tipo: "erro", texto: err.message || traduzirErro(err) }); }
  };
  const nomeDisc = (id) => DISCIPLINAS.find((d) => d.id === id)?.sigla || id;

  return (
    <section className="cartao">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <h2>Banco de questões</h2>
          <span className="pequeno suave">Questões teóricas por módulo, com gabarito e explicação. Só professores veem este banco; os alunos recebem as questões nas listas, sem o gabarito.</span>
        </div>
        {papel === "admin" && (
          <label className="botao" style={{ cursor: "pointer" }}>
            Importar arquivo (.json)
            <input type="file" accept=".json,application/json" onChange={importar} style={{ display: "none" }} />
          </label>
        )}
      </div>
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
      {!banco && !msg.texto && <p className="suave pequeno">Carregando…</p>}
      {banco && <CoberturaBanco banco={banco} />}
      {banco?.length === 0 && <div className="aviso atencao">Nenhum módulo no banco ainda. {papel === "admin" ? "Use \"Importar arquivo\" com o arquivo do banco de questões." : "O administrador importa o arquivo do banco."}</div>}
      {banco?.length > 0 && (
        <div className="tabela-caixa">
          <table>
            <thead><tr><th>Disciplina</th><th>Módulo</th><th>Questões</th><th></th></tr></thead>
            <tbody>
              {banco.map((m) => (
                <tr key={m.id}>
                  <td className="mono">{nomeDisc(m.disciplina)}</td>
                  <td>{String(m.modulo).padStart(2, "0")} — {tituloFormal(m.disciplina, m.modulo, m.titulo)}</td>
                  <td className="pequeno">{m.questoes.length} ({["me", "vf", "af"].map((t) => `${m.questoes.filter((q) => q.tipo === t).length} ${t === "me" ? "múltipla escolha" : t === "vf" ? "V/F" : "afirmações"}`).join(" · ")})</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="botao secundario pequeno" onClick={() => setAberto(aberto === m.id ? null : m.id)}>{aberto === m.id ? "Fechar" : "Ver questões"}</button>{" "}
                    {papel === "admin" && <button className="botao perigo pequeno" onClick={async () => {
                      if (!window.confirm(`Excluir o módulo ${m.id} do banco? As listas já enviadas continuam funcionando.`)) return;
                      try { await excluirModuloBanco(m); carregar(); } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); }
                    }}>Excluir</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {aberto && banco?.find((m) => m.id === aberto)?.questoes.map((q, i) => <Questao key={q.id} q={q} n={i + 1} modo="gabarito" explicacao={q.explicacao} />)}
    </section>
  );
}
