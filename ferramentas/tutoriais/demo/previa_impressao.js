// Troca a janela de impressão por uma prévia dentro da página (para a gravação).
window.open = () => ({ document: { open() {}, close() {}, write(h) {
  const d = document.createElement("div"); d.id = "__previa";
  d.style.cssText = "position:fixed;inset:0;z-index:2147483640;background:rgba(2,6,23,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;opacity:0;transition:opacity .4s";
  d.innerHTML = '<div style="color:#fbbf24;font:600 18px Inter,system-ui,sans-serif">Prévia de impressão</div>';
  const f = document.createElement("iframe");
  f.style.cssText = "width:1120px;height:600px;border:0;border-radius:10px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)";
  f.srcdoc = h.replace(/<script>[\s\S]*?<\/script>/g, "");
  d.appendChild(f); document.body.appendChild(d);
  requestAnimationFrame(() => { d.style.opacity = 1; });
} } });
window.__previaFechar = () => { const d = document.getElementById("__previa"); if (d) { d.style.opacity = 0; setTimeout(() => d.remove(), 450); } };
