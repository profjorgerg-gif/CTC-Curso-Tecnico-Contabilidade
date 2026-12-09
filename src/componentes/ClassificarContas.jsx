// Exercício "Classifique as contas" (Módulo 02 — Plano de Contas, 09/12/2026): para cada conta, o
// aluno escolhe o grupo, a natureza do saldo e se ela recebe lançamento. O gabarito sai do próprio
// plano de contas do CTC (o mesmo das Consultas e da Escrituração). Não vale nota; o andamento fica
// salvo (no navegador e na nuvem, ver lib/progressoNuvem.js).
import { useEffect, useState } from "react";
import { usePlano } from "../lib/contabil";

const GRUPOS = [["1", "Ativo"], ["2", "Passivo"], ["3", "Patrimônio Líquido"], ["4", "Receitas"], ["5", "Despesas"], ["6", "Custos"]];
const nomeGrupo = (g) => GRUPOS.find(([c]) => c === g)?.[1] || g;
const chave = (id) => `ctc-pratica-${id}`;
function lerProgresso(id) { try { return JSON.parse(localStorage.getItem(chave(id)) || "null"); } catch { return null; } }
function gravarProgresso(id, p) { try { localStorage.setItem(chave(id), JSON.stringify(p)); } catch { /* sem armazenamento */ } }
const vazio = () => ({ respostas: {}, tentativas: 0, concluido: false, viu: false });

// por que a conta tem essa natureza e por que recebe (ou não) lançamento
function explicar(c, plano) {
  const g = c.codigo[0];
  const redutora = /^\(\s*[-−]\s*\)/.test(c.nome);
  const filhos = plano.contas.some((x) => x.codigo.startsWith(`${c.codigo}.`));
  const natGrupo = ["1", "5", "6"].includes(g) ? "Devedora" : "Credora";
  const partes = [`Grupo ${g} — ${nomeGrupo(g)}.`];
  partes.push(redutora ? `É redutora: natureza ${c.natureza.toLowerCase()}, oposta à do grupo.` : `Natureza ${c.natureza.toLowerCase()}${c.natureza === natGrupo ? ", como o grupo" : ""}.`);
  partes.push(c.aceitaLancamento ? "Recebe lançamento: é o último nível do seu ramo." : filhos ? "Não recebe lançamento: é desdobrada em contas abaixo dela, que recebem os lançamentos; ela só soma." : "Não recebe lançamento.");
  return partes.join(" ");
}

export default function ClassificarContas({ ex }) {
  const { plano, erro } = usePlano();
  const [p, setP] = useState(() => lerProgresso(ex.id) || vazio());
  const [conf, setConf] = useState(null);
  useEffect(() => { gravarProgresso(ex.id, p); }, [p]);

  if (erro) return <section className="cartao"><div className="aviso erro">{erro}</div></section>;
  if (!plano) return <section className="cartao"><p className="suave">Carregando o plano de contas…</p></section>;
  const contas = ex.contas.map((c) => plano.porCodigo[c]).filter(Boolean);
  const certo = (c) => ({ grupo: c.codigo[0], natureza: c.natureza, lanca: c.aceitaLancamento ? "sim" : "nao" });
  const resp = (c, k) => p.respostas[c.codigo]?.[k] || "";
  const mudar = (c, k, v) => { setConf(null); setP({ ...p, respostas: { ...p.respostas, [c.codigo]: { ...p.respostas[c.codigo], [k]: v } } }); };
  const bloqueado = p.concluido;

  // marca certo/errado só o que foi respondido; em branco fica sem cor e é contado à parte
  const marcar = () => {
    const marcas = {};
    contas.forEach((c) => { const g = certo(c); ["grupo", "natureza", "lanca"].forEach((k) => { if (resp(c, k)) marcas[`${c.codigo}.${k}`] = resp(c, k) === g[k]; }); });
    return marcas;
  };
  const conferir = () => {
    const marcas = marcar();
    const brancos = contas.length * 3 - Object.keys(marcas).length;
    const ok = brancos === 0 && Object.values(marcas).every(Boolean);
    setConf({ marcas, ok, brancos });
    setP({ ...p, tentativas: p.tentativas + 1, concluido: ok });
  };
  // mostra a resposta sem apagar o que o aluno marcou: as cores comparam e a explicação traz o certo
  const verResposta = () => { setConf(null); setP({ ...p, concluido: true, viu: true }); };
  const recomecar = () => { if (window.confirm("Recomeçar a classificação das contas?")) { setConf(null); setP(vazio()); } };

  const marcasVistas = bloqueado ? marcar() : conf?.marcas;
  const cor = (c, k) => (marcasVistas?.[`${c.codigo}.${k}`] === true ? "var(--verde-texto)" : marcasVistas?.[`${c.codigo}.${k}`] === false ? "var(--vermelho)" : undefined);
  const escolha = (c, k, rotulo, opcoes) => (
    <select aria-label={`${rotulo} — ${c.nome}`} value={resp(c, k)} disabled={bloqueado} onChange={(e) => mudar(c, k, e.target.value)}
      style={{ minHeight: 0, padding: "4px 8px", borderColor: cor(c, k) }}>
      <option value="">—</option>
      {opcoes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );
  const erros = conf ? Object.values(conf.marcas).filter((x) => !x).length : 0;
  const respostaDe = (c) => { const g = certo(c); return `Resposta: ${g.grupo} — ${nomeGrupo(g.grupo)} · ${g.natureza} · ${g.lanca === "sim" ? "recebe" : "não recebe"} lançamento.`; };

  return (
    <section className="cartao" style={{ gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "baseline" }}>
        <h2>{ex.titulo}</h2>
        <span className="pequeno suave">não vale nota</span>
      </div>
      <p className="pequeno suave" style={{ margin: 0 }}>{ex.instrucao}</p>
      <div className="tabela-caixa" style={{ border: "1px solid var(--linha)", borderRadius: 10 }}>
        <table>
          <thead><tr><th>Código</th><th>Conta</th><th>Grupo</th><th>Natureza</th><th>Recebe lançamento?</th></tr></thead>
          <tbody>
            {contas.map((c) => (
              <tr key={c.codigo}>
                <td className="mono">{c.codigo}</td>
                <td>{c.nome}{bloqueado && <div className="pequeno suave" style={{ marginTop: 4 }}>{p.viu && <strong style={{ color: "var(--tinta-media)" }}>{respostaDe(c)} </strong>}{explicar(c, plano)}</div>}</td>
                <td>{escolha(c, "grupo", "Grupo", GRUPOS.map(([g, n]) => [g, `${g} — ${n}`]))}</td>
                <td>{escolha(c, "natureza", "Natureza", [["Devedora", "Devedora"], ["Credora", "Credora"]])}</td>
                <td>{escolha(c, "lanca", "Recebe lançamento", [["sim", "Sim"], ["nao", "Não"]])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {conf && !conf.ok && <div className="aviso erro" role="status">{erros > 0 && <>Há {erros} resposta(s) errada(s) (borda vermelha). </>}{conf.brancos > 0 && <>Falta(m) {conf.brancos} resposta(s) em branco. </>}Dica: Ativo, Despesas e Custos são devedoras; Passivo, PL e Receitas, credoras — e as redutoras têm natureza oposta à do grupo.</div>}
      {p.concluido && <div className="aviso" role="status"><strong>{p.viu ? "Resposta:" : "Certo!"}</strong> {p.viu ? "Bordas verdes: o que você acertou; vermelhas: o que errou. Abaixo de cada conta está a resposta certa e a explicação." : `Você classificou as ${contas.length} contas${p.tentativas > 1 ? ` em ${p.tentativas} tentativas` : " na primeira tentativa"}. A explicação de cada uma está abaixo do nome.`}</div>}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {!bloqueado && <button className="botao" onClick={conferir}>Conferir</button>}
        {!bloqueado && p.tentativas > 0 && <button className="botao secundario" onClick={verResposta}>Ver a resposta</button>}
        <button className="botao secundario pequeno" style={{ marginLeft: "auto" }} onClick={recomecar}>Recomeçar</button>
      </div>
    </section>
  );
}
