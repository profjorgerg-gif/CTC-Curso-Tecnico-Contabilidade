import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Mesa (aprovada em 01/12/2026, a partir da plataforma da CI Unidade II): menus no topo + janelas
// flutuantes + barra de tarefas. Só organiza a tela: cada janela mostra a MESMA tela que o menu
// lateral já mostra. Nada é gravado aqui. Estilos em estilos.css (.mesa…).


function Aviso({ aviso, texto, limpar }) {
  useEffect(() => { const t = setTimeout(limpar, 3500); return () => clearTimeout(t); }, [aviso.n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div role="status" style={{ position: "absolute", left: "50%", bottom: 16, transform: "translateX(-50%)", background: "#1E2A38", color: "#fff", padding: "8px 16px", boxShadow: "0 6px 20px rgba(0,0,0,.3)", zIndex: 6000, maxWidth: "90%" }}>{texto}</div>;
}

function Menu({ menu, abrir, extras }) {
  const [aberto, setAberto] = useState(-1);
  useEffect(() => {
    const f = (e) => { if (!e.target.closest(".mesa-mn")) setAberto(-1); };
    document.addEventListener("pointerdown", f);
    return () => document.removeEventListener("pointerdown", f);
  }, []);
  const grupos = [...menu, ...extras];
  return (
    <>
      {grupos.map((g, gi) => {
        const bg = g.badge > 0 ? <span className="mesa-bg">{g.badge}</span> : null;
        if (g.key) return (
          <div className="mesa-mn" key={gi}><button onClick={() => { setAberto(-1); abrir(g.key); }}>{g.label}{g.novo && <span className="mesa-novo">novo</span>}{bg}</button></div>
        );
        return (
          <div className={"mesa-mn" + (aberto === gi ? " open" : "")} key={gi} onMouseEnter={() => { if (aberto >= 0) setAberto(gi); }}>
            <button onClick={() => setAberto(aberto === gi ? -1 : gi)}>{g.label}</button>
            <div className="mesa-dd" style={g.direita ? { left: "auto", right: 0 } : undefined}>
              {g.itens.map((it, ii) => it === null ? <hr key={ii} /> : it.cab ? <div key={ii} className="mesa-cab">{it.label}</div> : (
                <button key={ii} style={it.recuo ? { paddingLeft: 28 } : undefined} onClick={() => { setAberto(-1); if (it.acao) it.acao(); else abrir(it.key); }}>
                  <span>{it.bloq ? "🔒 " : ""}{it.label}</span>
                  <span>{it.aviso && <small>{it.aviso}</small>}{it.badge > 0 && <span className="mesa-bg">{it.badge}</span>}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

export default function Mesa({ menu, mesa, renderTela, tituloDe, turmaNome, resumo, acoes, brand = "CTC · Mesa", homeChave = "inicio", homeLabel = "⌂ Início", atalho = null, textoAviso = null, extrasMenu = null }) {
  const deskRef = useRef(null);
  const snapRef = useRef(null);
  useLayoutEffect(() => {
    const medir = () => { if (deskRef.current) mesa.definirArea(deskRef.current.clientWidth, deskRef.current.clientHeight); };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { janelas } = mesa;
  const topo = [...janelas].filter((j) => !j.min).sort((a, b) => b.z - a.z)[0];

  function zona(e) {
    const r = deskRef.current.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (y < 0) return null;
    if (x < 10) return "esq";
    if (x > r.width - 10) return "dir";
    if (y < 6) return "max";
    return null;
  }
  function mostrarSnap(z) {
    const s = snapRef.current; if (!s) return;
    if (!z) { s.style.display = "none"; return; }
    const W = deskRef.current.clientWidth, H = deskRef.current.clientHeight;
    Object.assign(s.style, { display: "block", top: "0", height: H + "px", left: z === "dir" ? W / 2 + "px" : "0", width: (z === "max" ? W : W / 2) + "px" });
  }
  function arrastar(e, j) {
    if (e.target.closest("button") || j.max || window.innerWidth <= 760) return;
    const el = e.currentTarget.closest(".mesa-win"), t = e.currentTarget;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop, D = deskRef.current;
    t.setPointerCapture(e.pointerId); mesa.focar(j.chave);
    const mv = (ev) => {
      mostrarSnap(zona(ev));
      el.style.left = Math.max(-el.offsetWidth + 80, Math.min(D.clientWidth - 80, ox + ev.clientX - sx)) + "px";
      el.style.top = Math.max(0, Math.min(D.clientHeight - 30, oy + ev.clientY - sy)) + "px";
    };
    const up = (ev) => {
      t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up);
      const z = zona(ev); mostrarSnap(null);
      if (z) mesa.encaixar(j.chave, z); else mesa.geometria(j.chave, { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up);
  }
  function redimensionar(e, j, d) {
    e.preventDefault(); e.stopPropagation();
    const h = e.currentTarget, el = h.closest(".mesa-win");
    const sx = e.clientX, sy = e.clientY, L = el.offsetLeft, T = el.offsetTop, W = el.offsetWidth, H = el.offsetHeight;
    h.setPointerCapture(e.pointerId); mesa.focar(j.chave);
    const mv = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy; let l = L, t = T, w = W, hh = H;
      if (d.includes("e")) w = Math.max(300, W + dx);
      if (d.includes("s")) hh = Math.max(160, H + dy);
      if (d.includes("w")) { w = Math.max(300, W - dx); l = L + W - w; }
      if (d.includes("n")) { hh = Math.max(160, H - dy); t = T + H - hh; }
      Object.assign(el.style, { left: l + "px", top: Math.max(0, t) + "px", width: w + "px", height: hh + "px" });
    };
    const up = () => {
      h.removeEventListener("pointermove", mv); h.removeEventListener("pointerup", up);
      mesa.geometria(j.chave, { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    h.addEventListener("pointermove", mv); h.addEventListener("pointerup", up);
  }

  const extras = [
    { label: "Janela", itens: [
      { label: "Organizar em cascata", acao: () => mesa.organizar("cascata") },
      { label: "Organizar lado a lado", acao: () => mesa.organizar("lado") },
      { label: "Minimizar todas", acao: () => mesa.minimizarTodas() },
      { label: "Fechar todas (menos a inicial)", acao: () => mesa.fecharTodas() },
    ] },
    { label: "Exibição", direita: true, itens: [
      { label: "☰ Voltar ao menu lateral", acao: acoes.voltarClassico },
    ] },
  ];

  return (
    <div className="mesa" role="application" aria-label="Mesa">
      <div className="mesa-bar" role="menubar">
        <div className="mesa-brand">{brand}</div>
        <Menu menu={menu} abrir={(k) => mesa.abrir(k)} extras={extrasMenu || extras} />
        <div className="mesa-sp" />
        <div className="mesa-info">
          <span className="nome">{turmaNome}</span>
          {acoes.tema && <button onClick={acoes.tema.alternar} title="Trocar entre modo claro e escuro">{acoes.tema.tema === "escuro" ? "☀️" : "🌙"}</button>}
          <button onClick={acoes.voltarClassico} title="Voltar ao menu lateral de antes (para imprimir, por exemplo)">☰ Menu lateral</button>
          <button onClick={acoes.sair}>{acoes.rotuloSair || "Sair"}</button>
        </div>
      </div>
      <button type="button" className="mesa-sair-fixo" onClick={acoes.voltarClassico} title="Voltar ao menu lateral">☰ Menu lateral</button>
      <div className="mesa-desk" ref={deskRef}>
        {janelas.map((j) => {
          const on = topo && topo.chave === j.chave;
          return (
            <div key={j.chave} className={"mesa-win" + (on ? " on" : "") + (j.max ? " max" : "") + (j.min ? " min" : "")} role="dialog" aria-label={tituloDe(j.chave, j.foco)}
              style={{ left: j.x, top: j.y, width: j.w, height: j.h, zIndex: j.z }} onPointerDown={() => { if (!on) mesa.focar(j.chave); }}>
              <div className="mesa-wt" onPointerDown={(e) => arrastar(e, j)} onDoubleClick={(e) => { if (!e.target.closest("button")) mesa.alternarMax(j.chave); }}>
                <span className="tt">{tituloDe(j.chave, j.foco)}</span>
                <button className="sn" title="Encaixar na metade esquerda" aria-label="Encaixar à esquerda" onClick={() => mesa.encaixar(j.chave, "esq")}>◧</button>
                <button className="sn" title="Encaixar na metade direita" aria-label="Encaixar à direita" onClick={() => mesa.encaixar(j.chave, "dir")}>◨</button>
                <button title="Minimizar" aria-label="Minimizar" onClick={() => mesa.minimizar(j.chave)}>–</button>
                <button title="Maximizar" aria-label="Maximizar" onClick={() => mesa.alternarMax(j.chave)}>▢</button>
                <button className="x" title="Fechar" aria-label="Fechar" onClick={() => mesa.fechar(j.chave)}>✕</button>
              </div>
              <div className="mesa-wb">{renderTela(j.chave, j.foco)}</div>
              {["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((d) => <i key={d} className="rz" data-d={d} onPointerDown={(e) => redimensionar(e, j, d)} />)}
            </div>
          );
        })}
        {mesa.aviso && textoAviso && <Aviso aviso={mesa.aviso} texto={textoAviso(mesa.aviso.chave)} limpar={mesa.limparAviso} />}
        <div className="mesa-snap" ref={snapRef} style={{ display: "none" }} />
        {janelas.length === 0 && <div style={{ padding: 40, color: "var(--ink-soft,#5B6672)" }}>Nenhuma janela aberta. Use o menu no topo ou o botão “⌂ Início” na barra de baixo.</div>}
      </div>
      <div className="mesa-task">
        <button className="home" onClick={() => mesa.abrir(homeChave, null, { avisar: false })} title="Voltar ao início">{homeLabel}</button>
        {atalho && <button onClick={() => mesa.abrir(atalho.chave, null, { avisar: false })} title={atalho.label}>{atalho.label}</button>}
        {janelas.filter((j) => j.chave !== homeChave && (!atalho || j.chave !== atalho.chave)).map((j) => (
          <button key={j.chave} className={(topo && topo.chave === j.chave ? "on" : "") + (j.min ? " m" : "")} onClick={() => (topo && topo.chave === j.chave ? mesa.minimizar(j.chave) : mesa.focar(j.chave))}>{tituloDe(j.chave, j.foco)}</button>
        ))}
        <span className="sep" />
        <button className={mesa.auto ? "on" : ""} aria-pressed={!!mesa.auto} onClick={() => mesa.setAuto(!mesa.auto)} title="Arruma as janelas sozinho ao abrir, fechar ou minimizar (1 = tela toda, 2 = lado a lado, 3 = 1 + 2, 4 = grade)">{mesa.auto ? "☑" : "☐"} Organizar sozinho</button>
        <button onClick={() => mesa.organizar("lado")}>▦ Lado a lado</button>
        <button onClick={() => mesa.organizar("cascata")}>❐ Cascata</button>
        <button onClick={() => mesa.minimizarTodas()}>Minimizar todas</button>
        <button onClick={() => mesa.fecharTodas()}>Fechar todas</button>
        <span className="st">{janelas.length} janela(s){resumo ? " · " + resumo : ""}</span>
      </div>
    </div>
  );
}
