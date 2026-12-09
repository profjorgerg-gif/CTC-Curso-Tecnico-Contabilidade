// Seção "Vídeo-aulas" de um módulo (ou os vídeos gerais da disciplina): player + lista.
// O administrador adiciona, edita, reordena e exclui; os demais só assistem.
import { useState } from "react";
import { enderecoDoPlayer, novoIdVideo, origemDoVideo, salvarVideos } from "../lib/videoaulas";
import { traduzirErro } from "../lib/sessao";
import { aulasDo } from "../dados/aulas";

export default function VideoAulas({ disciplina, chave, titulo = "Vídeo-aulas", todos, aoMudar, admin }) {
  const lista = todos?.[chave] || [];
  // aulas do CTC (arquivos do próprio site) vêm primeiro; depois os vídeos cadastrados (YouTube/Drive)
  const locais = aulasDo(disciplina.id, chave);
  const itens = [...locais, ...lista];
  const [atual, setAtual] = useState(itens[0]?.id || null);
  const [form, setForm] = useState(null); // { id?, titulo, url, descricao }
  const [msg, setMsg] = useState({});
  const [salvando, setSalvando] = useState(false);
  const video = itens.find((v) => v.id === atual) || itens[0];

  const gravar = async (nova, resumo) => {
    setSalvando(true);
    try {
      const modulos = { ...todos, [chave]: nova };
      if (!nova.length) delete modulos[chave];
      await salvarVideos(disciplina.id, modulos, resumo);
      aoMudar(modulos); setMsg({}); return true;
    } catch (e) { setMsg({ tipo: "erro", texto: traduzirErro(e) }); return false; }
    finally { setSalvando(false); }
  };
  const salvarForm = async () => {
    const t = form.titulo.trim();
    if (!t) return setMsg({ tipo: "erro", texto: "Dê um título ao vídeo." });
    if (!enderecoDoPlayer(form.url)) return setMsg({ tipo: "erro", texto: "Link não reconhecido. Use um link do YouTube (youtube.com/watch?v=… ou youtu.be/…) ou do Google Drive (drive.google.com/file/d/…)." });
    const v = { id: form.id || novoIdVideo(), titulo: t, url: form.url.trim(), descricao: form.descricao.trim() };
    const nova = form.id ? lista.map((x) => (x.id === form.id ? v : x)) : [...lista, v];
    if (await gravar(nova, `${form.id ? "editou" : "adicionou"} "${t}" (módulo ${chave})`)) { setAtual(v.id); setForm(null); }
  };
  const mover = (i, d) => {
    const n = [...lista]; const j = i + d; if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]]; gravar(n, `reordenou o módulo ${chave}`);
  };
  const excluir = (v) => { if (window.confirm(`Excluir o vídeo "${v.titulo}"? (o vídeo continua no YouTube/Drive; sai só do CTC)`)) gravar(lista.filter((x) => x.id !== v.id), `excluiu "${v.titulo}" (módulo ${chave})`); };

  // o espaço aparece sempre, mesmo vazio, para professor e aluno saberem onde os vídeos vão ficar
  if (!itens.length && !admin) {
    return (
      <section className="cartao" aria-label={titulo}>
        <h2 style={{ margin: 0 }}>▶ {titulo}</h2>
        <p className="suave pequeno" style={{ margin: 0 }}>Ainda não há vídeo-aulas aqui. Quando forem publicadas, aparecem neste espaço.</p>
      </section>
    );
  }
  return (
    <section className="cartao" aria-label={titulo}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0 }}>▶ {titulo}{itens.length ? ` (${itens.length})` : ""}</h2>
        {admin && !form && <button className="botao pequeno" onClick={() => setForm({ titulo: "", url: "", descricao: "" })}>+ Adicionar vídeo</button>}
      </div>
      {!lista.length && admin && !form && <p className="suave pequeno" style={{ margin: 0 }}>Nenhum vídeo ainda. Publique o vídeo no YouTube (como "não listado") ou no Google Drive ("qualquer pessoa com o link") e cole o link aqui.</p>}
      {video?.local && (
        <div className="video-palco">
          <video key={video.id} src={`/aulas/${video.arquivo}`} poster={`/aulas/${video.arquivo.replace(/\.mp4$/, ".jpg")}`} controls playsInline preload="metadata" />
        </div>
      )}
      {video && !video.local && (
        <div className="video-palco">
          <iframe key={video.id} src={enderecoDoPlayer(video.url)} title={video.titulo} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      )}
      {video?.descricao && <p style={{ margin: 0 }}><strong>{video.titulo}.</strong> {video.descricao}</p>}
      {itens.length > 1 || (admin && lista.length) ? (
        <ol className="video-lista">
          {itens.map((v, k) => { const i = k - locais.length; return (
            <li key={v.id} className={v.id === video?.id ? "ativo" : ""}>
              <button type="button" className="video-item" onClick={() => setAtual(v.id)}>
                <span className="mono">{String(k + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1 }}>{v.titulo}</span>
                <span className="pequeno suave">{v.local ? "CTC" : origemDoVideo(v.url)}</span>
              </button>
              {admin && !v.local && (
                <span style={{ display: "flex", gap: 4 }}>
                  <button type="button" className="botao secundario pequeno" aria-label="Subir" disabled={i === 0 || salvando} onClick={() => mover(i, -1)}>↑</button>
                  <button type="button" className="botao secundario pequeno" aria-label="Descer" disabled={i === lista.length - 1 || salvando} onClick={() => mover(i, 1)}>↓</button>
                  <button type="button" className="botao secundario pequeno" onClick={() => setForm({ ...v, descricao: v.descricao || "" })}>Editar</button>
                  <button type="button" className="botao perigo pequeno" disabled={salvando} onClick={() => excluir(v)}>Excluir</button>
                </span>
              )}
            </li>
          ); })}
        </ol>
      ) : null}
      {form && (
        <div className="cartao" style={{ padding: 14, gap: 10 }}>
          <strong className="pequeno">{form.id ? "Editar vídeo" : "Novo vídeo"}</strong>
          <div className="campo"><label htmlFor="va-titulo">Título</label><input id="va-titulo" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Ex.: Partidas dobradas na prática" /></div>
          <div className="campo"><label htmlFor="va-url">Link do YouTube ou do Google Drive</label><input id="va-url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://youtu.be/… ou https://drive.google.com/file/d/…" />
            {form.url && <span className={`pequeno ${enderecoDoPlayer(form.url) ? "suave" : ""}`} style={enderecoDoPlayer(form.url) ? {} : { color: "var(--erro, #e07a6a)" }}>{enderecoDoPlayer(form.url) ? `✓ Link de ${origemDoVideo(form.url)} reconhecido` : "Link não reconhecido"}</span>}
          </div>
          <div className="campo"><label htmlFor="va-desc">Descrição (opcional)</label><textarea id="va-desc" rows={2} value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} style={{ minHeight: 0, fontFamily: "inherit" }} /></div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="botao pequeno" disabled={salvando} onClick={salvarForm}>{salvando ? "Salvando…" : "Salvar"}</button>
            <button className="botao secundario pequeno" onClick={() => { setForm(null); setMsg({}); }}>Cancelar</button>
          </div>
        </div>
      )}
      {msg.texto && <div className={`aviso ${msg.tipo || ""}`} role="status">{msg.texto}</div>}
    </section>
  );
}
