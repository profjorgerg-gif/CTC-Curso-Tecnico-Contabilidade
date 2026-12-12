import { useEffect, useRef, useState } from "react";
import { useSessao, sair, NOME_PAPEL } from "./lib/sessao";
import Login from "./telas/Login";
import PrimeiroAcesso from "./telas/PrimeiroAcesso";
import Inicio from "./telas/Inicio";
import Disciplinas from "./telas/Disciplinas";
import Turmas from "./telas/Turmas";
import BancoDados from "./telas/BancoDados";
import Autorizados from "./telas/Autorizados";
import Checklist from "./telas/Checklist";
import Backup from "./telas/Backup";
import Suporte from "./telas/Suporte";
import Auditoria from "./telas/Auditoria";
import MinhaEmpresa from "./telas/Empresa";
import Escrituracao from "./telas/Escrituracao";
import Parametrizacao from "./telas/Parametrizacao";
import MinhasNotas from "./telas/Notas";
import Guia from "./telas/Guia";
import Ajuda from "./telas/Manuais";
import Questionarios from "./telas/Questionarios";
import ModoTeste from "./telas/ModoTeste";
import { lerModoTeste, matriculaDeTeste, NOME_ALUNO_TESTE, sairModoTeste } from "./lib/modoTeste";
import { definirProgressoVisto, lerVisualizacao, sairVisualizacao } from "./lib/visualizacao";
import { mostrarProgressoDoAluno, pararProgresso, restaurarMeuProgresso, sincronizarProgresso } from "./lib/progressoNuvem";
import { lerEmpresa } from "./lib/empresas";
import { disciplinasDe, naDisciplina } from "./lib/disciplinasDaTurma";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { MSG_SOMENTE_LEITURA } from "./lib/firestoreProtegido";
import { definirSessaoAuditoria, registrarAcesso } from "./lib/auditoria";
import { confirmadoNesteNavegador, useSaidaPorInatividade } from "./lib/seguranca";
import { definirDisciplinaEmUso, iniciarContagem, pararContagem } from "./lib/frequencia";
import { turmasDoAluno } from "./lib/turmas";
import { AvisoInatividade, IndicadorTempo } from "./componentes/AvisoInatividade";
import { ConfirmarAluno, ConfirmarProfessor } from "./telas/Confirmacao";
import Rodape from "./componentes/Rodape";
import Dashboard from "./telas/Dashboard";
import Certificacao from "./telas/Certificacao";
import Simbolo from "./componentes/Simbolo";
import { BotaoTutorial } from "./componentes/Tutoriais";
import { tutorialDaTela } from "./dados/tutoriais";
import MenuLateral, { GRUPOS } from "./componentes/MenuLateral";
import Mesa from "./componentes/Mesa";
import { useMesa } from "./lib/useMesa";
import { aguardandoMim, listarChamados } from "./lib/suporte";
import { limparRascunhosVencidos } from "./lib/rascunho";

limparRascunhosVencidos(); // rascunhos locais com mais de 14 dias

// Itens do menu por perfil
const MENUS = {
  aluno: [["inicio", "Início"], ["disciplinas", "Minhas disciplinas"], ["empresa", "Minha empresa"], ["parametrizacao", "Parametrização"], ["escrituracao", "Escrituração"], ["questionarios", "Questionários"], ["notas", "Minhas notas"], ["turmas", "Minhas turmas"], ["banco", "Tabelas para consulta"], ["ajuda", "Como usar o CTC"], ["suporte", "Suporte"]],
  professor: [["inicio", "Início"], ["disciplinas", "Disciplinas"], ["turmas", "Turmas e alunos"], ["dashboard", "Desempenho da turma"], ["certificacao", "Certificados"], ["guia", "Guia Pedagógico"], ["banco", "Tabelas e questões"], ["backup", "Backup"], ["teste", "Ver como aluno"], ["suporte", "Suporte"]],
  admin: [["inicio", "Início"], ["disciplinas", "Disciplinas"], ["turmas", "Turmas e alunos"], ["dashboard", "Desempenho da turma"], ["certificacao", "Certificados"], ["guia", "Guia Pedagógico"], ["banco", "Tabelas e questões"], ["backup", "Backup"], ["teste", "Ver como aluno"], ["suporte", "Suporte"], ["auditoria", "Auditoria"], ["autorizados", "Professores e administradores"], ["checklist", "Checklist de pendências"]],
};

// A página atual fica no endereço (#turmas, #banco...) para sobreviver ao F5
const lerPagina = () => (window.location.hash || "#inicio").slice(1).split("/");

// Toda tela leva o rodapé de direitos autorais
const comRodape = (tela) => <div className="pagina">{tela}<Rodape /></div>;

export default function App() {
  const sessao = useSessao();
  const [rota, setRota] = useState(lerPagina);

  useEffect(() => {
    const ouvir = () => setRota(lerPagina());
    window.addEventListener("hashchange", ouvir);
    return () => window.removeEventListener("hashchange", ouvir);
  }, []);
  // modo de teste: o professor vê o CTC como aluno (ver lib/modoTeste.js)
  const [, setVersaoTeste] = useState(0);
  useEffect(() => {
    const ouvir = () => { setVersaoTeste((n) => n + 1); setRota(lerPagina()); };
    window.addEventListener("ctc-modo-teste", ouvir);
    return () => window.removeEventListener("ctc-modo-teste", ouvir);
  }, []);

  // Mesa (janelas flutuantes) do professor e do administrador: a escolha fica neste navegador;
  // o endereço com ?mesa=0 desliga (saída de emergência)
  const mesa = useMesa({ home: "inicio", chaveAuto: "ctc-mesa-auto" });
  const [modoMesa, setModoMesaEstado] = useState(() => {
    try {
      if (/[?&]mesa=0(&|$)/.test(window.location.search)) { localStorage.setItem("ctc-mesa", "0"); return false; }
      return localStorage.getItem("ctc-mesa") === "1";
    } catch { return false; }
  });
  const setModoMesa = (v) => { setModoMesaEstado(v); try { localStorage.setItem("ctc-mesa", v ? "1" : "0"); } catch { /* sem armazenamento */ } };
  const mesaAtiva = useRef(false); // atualizado a cada render, abaixo
  const telasValidas = useRef(new Set());
  const abrirNaMesa = (partes) => {
    if (!mesaAtiva.current) return;
    const [p, ...r] = partes;
    if (telasValidas.current.has(p)) mesa.abrir(p, r);
  };
  const ir = (...partes) => { abrirNaMesa(partes); window.location.hash = partes.join("/"); };
  useEffect(() => { abrirNaMesa(rota); }, [rota.join("/")]); // links e endereços abrem janela na Mesa
  const [badgeMesa, setBadgeMesa] = useState(0);
  const mesaIniciada = useRef(false);
  useEffect(() => { // chamados aguardando você, no menu "Hoje" da Mesa
    if (!modoMesa || !sessao.usuario || sessao.papel === "aluno" || sessao.carregando) return;
    listarChamados(sessao).then((c) => setBadgeMesa(aguardandoMim(sessao, c))).catch(() => {});
  }, [modoMesa, sessao.usuario?.uid, sessao.papel, sessao.carregando]);
  // visualização do aluno: aviso quando alguém tenta gravar
  const [bloqueio, setBloqueio] = useState(0);
  useEffect(() => {
    let t;
    const ouvir = () => { setBloqueio(Date.now()); clearTimeout(t); t = setTimeout(() => setBloqueio(0), 5000); };
    window.addEventListener("ctc-somente-leitura", ouvir);
    return () => { window.removeEventListener("ctc-somente-leitura", ouvir); clearTimeout(t); };
  }, []);

  // visualização do aluno: traz as marcas de progresso gravadas na empresa dele
  const chaveVer = (() => { const v = sessao.usuario ? lerVisualizacao(sessao.usuario.uid) : null; return v ? `${v.turmaId}|${v.matricula}` : ""; })();
  const [progressoPronto, setProgressoPronto] = useState("");
  useEffect(() => {
    if (!chaveVer) { definirProgressoVisto(null); setProgressoPronto(""); return; }
    const [t, m] = chaveVer.split("|");
    // a empresa do aluno em cada disciplina da turma
    getDoc(doc(db, "turmas", t)).then(async (s) => {
      const real = s.exists() ? { id: s.id, ...s.data() } : { id: t };
      const empresas = await Promise.all(disciplinasDe(real).map((d) => lerEmpresa(naDisciplina(real, d), m).catch(() => null)));
      if (!disciplinasDe(real).length) empresas.push(await lerEmpresa(t, m).catch(() => null));
      definirProgressoVisto(Object.fromEntries(empresas.filter(Boolean).map((e) => [e.id, e.progresso || {}])));
      // o andamento dos exercícios dos módulos, gravado na nuvem pelo aluno
      const uidAluno = (await getDoc(doc(db, "matriculas", m)).catch(() => null))?.data()?.uid;
      const prog = uidAluno ? (await getDoc(doc(db, "progresso", uidAluno)).catch(() => null))?.data() : null;
      mostrarProgressoDoAluno(prog?.dados || {});
    }).catch(() => definirProgressoVisto(null))
      .finally(() => setProgressoPronto(chaveVer));
  }, [chaveVer]);

  // progresso na nuvem: ao entrar, traz o andamento gravado em outro computador (lib/progressoNuvem.js)
  const uidLogado = sessao.usuario?.uid || "";
  const [progressoSinc, setProgressoSinc] = useState("");
  const [versaoConf, setVersaoConf] = useState(0);
  useEffect(() => {
    if (!uidLogado || sessao.carregando) { pararProgresso(); setProgressoSinc(""); return; }
    if (chaveVer) return; // na visualização, quem manda é o progresso do aluno
    if (!confirmadoNesteNavegador(uidLogado)) return;
    restaurarMeuProgresso();
    let vivo = true;
    sincronizarProgresso(uidLogado).finally(() => { if (vivo) setProgressoSinc(uidLogado); });
    return () => { vivo = false; };
  }, [uidLogado, sessao.carregando, chaveVer, versaoConf]);

  // confirmação a cada entrada (senha do professor / matrícula do aluno)
  const [, atualizar0] = useState(0);
  const atualizar = (f) => { atualizar0(f); setVersaoConf((n) => n + 1); };
  const confirmado = !!sessao.usuario && confirmadoNesteNavegador(sessao.usuario.uid);
  // frequência pelo tempo de uso (Lote 3): antes de sair, manda os minutos que faltam
  const sairComTempo = async () => { await pararContagem(true); sair(); };
  const inatividade = useSaidaPorInatividade(confirmado ? sessao.usuario.uid : null, sairComTempo, sessao.papel);
  const alunoReal = confirmado && sessao.papel === "aluno" && !!sessao.perfil?.matricula && !sessao.carregando;
  useEffect(() => {
    if (!alunoReal) return undefined;
    let vivo = true;
    turmasDoAluno(sessao.perfil.matricula)
      .then((ts) => { if (vivo) iniciarContagem({ uid: sessao.usuario.uid, matricula: sessao.perfil.matricula, turmas: ts }); })
      .catch(() => {});
    return () => { vivo = false; pararContagem(true); };
  }, [alunoReal, sessao.usuario?.uid, sessao.perfil?.matricula]);
  // o tempo vai para a disciplina aberta (continua nela até o aluno abrir outra)
  useEffect(() => { if (rota[0] === "disciplinas" && rota[1]) definirDisciplinaEmUso(rota[1]); }, [rota[0], rota[1]]);
  const avisoInat = <AvisoInatividade restam={inatividade.restam} continuar={inatividade.continuar} limiteMin={inatividade.limiteMin} />;

  // auditoria: guarda quem está usando e registra a entrada (uma vez por sessão, depois de confirmar)
  useEffect(() => {
    definirSessaoAuditoria(sessao);
    if (confirmado && sessao.papel && !sessao.carregando) registrarAcesso(sessao);
  }, [sessao.usuario?.uid, sessao.papel, sessao.perfil?.nome, sessao.carregando, confirmado]);

  if (sessao.carregando) return comRodape(<div className="tela-login"><p className="suave">Carregando…</p></div>);
  if (!sessao.usuario) return comRodape(<Login />);
  if (sessao.erro) {
    return comRodape(
      <div className="tela-login">
        <div className="caixa-login">
          <div className="aviso erro">{sessao.erro}</div>
          <button className="botao secundario" onClick={sair}>Sair e tentar de novo</button>
        </div>
      </div>
    );
  }
  if (sessao.papel === "aluno" && !sessao.perfil?.matricula) {
    return comRodape(<PrimeiroAcesso usuario={sessao.usuario} aoConcluir={sessao.recarregar} />);
  }
  if (!confirmado) {
    const aoConfirmar = () => atualizar((n) => n + 1);
    return comRodape(sessao.papel === "aluno"
      ? <ConfirmarAluno sessao={sessao} aoConfirmar={aoConfirmar} />
      : <ConfirmarProfessor sessao={sessao} aoConfirmar={aoConfirmar} />);
  }

  const ver = sessao.papel !== "aluno" ? lerVisualizacao(sessao.usuario.uid) : null;
  const teste = sessao.papel !== "aluno" && !ver ? lerModoTeste(sessao.usuario.uid) : null;
  const sess = ver
    ? { ...sessao, papel: "aluno", papelReal: sessao.papel, teste: { turmaId: ver.turmaId, turmaNome: ver.turmaNome }, visualizacao: ver, perfil: { nome: ver.nome, matricula: ver.matricula } }
    : teste
      ? { ...sessao, papel: "aluno", papelReal: sessao.papel, teste, perfil: { nome: NOME_ALUNO_TESTE, matricula: matriculaDeTeste(sessao.usuario.uid) } }
      : sessao;
  if (ver && progressoPronto !== chaveVer) return comRodape(<div className="tela-login"><p className="suave">Abrindo a visualização do aluno…</p></div>);
  if (!ver && progressoSinc !== uidLogado) return comRodape(<div className="tela-login"><p className="suave">Carregando o seu progresso…</p></div>);
  const papel = sess.papel;
  // no modo de teste o Suporte só escreve ao professor da turma (você mesmo)
  // na visualização de um aluno o Suporte fica fora (nada é gravado)
  const menu = ver ? MENUS.aluno.filter(([id]) => id !== "suporte") : MENUS[papel];
  // telas abertas por dentro de outras (sem item próprio no menu)
  const ocultas = papel === "aluno" ? [] : ["escrituracao"];
  const [pagina, ...resto] = menu.some(([id]) => id === rota[0]) || ocultas.includes(rota[0]) ? rota : ["inicio"];
  const props = { sessao: sess, papel, ir, rota: resto };
  const tela = (pg, rr) => {
    const p = { ...props, rota: rr };
    switch (pg) {
      case "inicio": return <Inicio {...p} />;
      case "disciplinas": return <Disciplinas {...p} />;
      case "turmas": return <Turmas {...p} />;
      case "dashboard": return papel !== "aluno" ? <Dashboard {...p} /> : null;
      case "certificacao": return papel !== "aluno" ? <Certificacao {...p} /> : null;
      case "banco": return <BancoDados {...p} />;
      case "autorizados": return <Autorizados {...p} />;
      case "checklist": return <Checklist {...p} />;
      case "backup": return <Backup {...p} />;
      case "suporte": return <Suporte {...p} />;
      case "auditoria": return <Auditoria {...p} />;
      case "empresa": return <MinhaEmpresa {...p} />;
      case "parametrizacao": return <Parametrizacao {...p} />;
      case "notas": return <MinhasNotas {...p} />;
      case "guia": return <Guia {...p} />;
      case "ajuda": return <Ajuda {...p} />;
      case "questionarios": return <Questionarios {...p} />;
      case "teste": return <ModoTeste {...p} />;
      case "escrituracao": return <Escrituracao key={rr.join("/")} {...p} />;
      default: return null;
    }
  };

  // ---------- Mesa: só professor e administrador, fora da conta de teste e da visualização ----------
  const podeMesa = papel !== "aluno" && !teste && !ver;
  mesaAtiva.current = podeMesa && modoMesa;
  telasValidas.current = new Set([...menu.map(([id]) => id), ...ocultas]);
  if (mesaAtiva.current) {
    if (mesa.janelas.length === 0 && !mesaIniciada.current) {
      mesaIniciada.current = true;
      setTimeout(() => { mesa.abrir("inicio", []); if (pagina !== "inicio") mesa.abrir(pagina, resto); }, 0);
    }
    const rotulos = Object.fromEntries(menu);
    const usados = new Set(GRUPOS.flatMap((g) => g.itens));
    const grupos = [...GRUPOS, { rotulo: "outros", itens: menu.map(([id]) => id).filter((id) => !usados.has(id)) }]
      .map((g) => ({ ...g, itens: g.itens.filter((id) => rotulos[id]) })).filter((g) => g.itens.length);
    const menuMesa = grupos.flatMap((g) => (!g.rotulo
      ? g.itens.map((id) => ({ key: id, label: rotulos[id] }))
      : [{ label: g.rotulo.charAt(0).toUpperCase() + g.rotulo.slice(1), itens: g.itens.map((id) => ({ key: id, label: rotulos[id], badge: id === "suporte" ? badgeMesa : 0 })) }]));
    const tituloDe = (chave, foco) => {
      if (chave === "escrituracao") return `Escrituração do aluno${foco?.[1] ? ` · ${foco[1]}` : ""}`;
      return rotulos[chave] || chave;
    };
    return (
      <>{avisoInat}<Mesa menu={menuMesa} mesa={{ ...mesa, abrir: (k, f) => mesa.abrir(k, f ?? []) }} renderTela={(k, f) => tela(k, f || [])} tituloDe={tituloDe}
        turmaNome={`${sess.perfil?.nome || sessao.usuario.displayName} · ${NOME_PAPEL[papel]}`}
        resumo="cada janela mostra a mesma tela do menu lateral"
        acoes={{ voltarClassico: () => setModoMesa(false), sair: sairComTempo }} /></>
    );
  }

  return comRodape(
    <>
      {avisoInat}
      <header className="topo">
        <div className="marca">
          <Simbolo className="marca-simbolo" titulo="CTC" />
          <span className="suave">Conhecimento, Técnica e Competência</span>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span className="pequeno suave">{sess.perfil?.nome || sessao.usuario.displayName}</span>
          <span className={`selo ${ver ? "azul" : teste ? "ocre" : "verde"}`}>{ver ? "Visualizando" : teste ? "Conta de teste" : NOME_PAPEL[papel]}</span>
          {!ver && !teste && papel === "aluno" && <IndicadorTempo />}
          <BotaoTutorial key={pagina} tutorial={tutorialDaTela(papel, pagina)} rotulo="▶ Tutorial desta tela" />
          {podeMesa && <button className="botao secundario pequeno botao-mesa" title="Abrir as telas em janelas flutuantes, lado a lado" onClick={() => { mesaIniciada.current = false; mesa.limpar(); setModoMesa(true); }}>🗔 Mesa</button>}
          <button className="botao secundario pequeno" onClick={sairComTempo}>Sair</button>
        </div>
      </header>
      {teste && (
        <div className="faixa-teste" role="status">
          <span><strong>Conta de teste</strong> · {teste.turmaNome} · você está usando o CTC como aluno ({sess.perfil.matricula})</span>
          <button className="botao pequeno" onClick={sairModoTeste}>Sair da conta de teste</button>
        </div>
      )}
      {ver && (
        <div className="faixa-ver" role="status">
          <span><strong>Visualizando como aluno</strong> · {ver.turmaNome} · {ver.nome} ({ver.matricula}) · <strong>somente leitura</strong>: nada é gravado</span>
          <button className="botao pequeno" onClick={sairVisualizacao}>Encerrar visualização</button>
        </div>
      )}
      {ver && bloqueio > 0 && (
        <div className="aviso atencao aviso-flutuante" role="alert">{MSG_SOMENTE_LEITURA} Os dados de {ver.nome} não foram alterados.</div>
      )}
      <div className="corpo">
        <MenuLateral menu={menu} pagina={pagina} ir={ir} sessao={sess} papel={papel} />
        <main className="conteudo">
          {tela(pagina, resto)}
        </main>
      </div>
    </>
  );
}
