# Tutorial do administrador: cadastrar vídeo-aulas (link e player de exemplo).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-adm.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
CARD = """(() => { const d = document.createElement('div'); d.id = '__dica';
  d.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:rgba(2,6,23,.85);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .4s';
  d.innerHTML = `<div style="background:#0f1b2d;border:1px solid #334155;border-radius:14px;padding:34px 44px;font:500 22px Inter,system-ui,sans-serif;color:#e2e8f0;line-height:1.9;box-shadow:0 20px 60px rgba(0,0,0,.6)">
  <div style="color:#fbbf24;font-weight:700;margin-bottom:10px">Antes de cadastrar</div>
  <div>▶ <b>YouTube</b>: publique como <b>não listado</b></div>
  <div>▶ <b>Google Drive</b>: compartilhe com <b>qualquer pessoa com o link</b></div>
  <div>▶ Copie o link do vídeo</div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => { d.style.opacity = 1; }); })()"""
PLAYER = open(os.path.join(HERE, "player_exemplo.html")).read()

async def preparar(r):
    async def falso(route): await route.fulfill(status=200, content_type="text/html; charset=utf-8", body=PLAYER)
    await r.pg.context.route("**/*youtube*/**", falso)
    await r.pg.context.route("**/*drive.google.com/**", falso)
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    VA = lambda: pg.locator("main h2", has_text="Vídeo-aulas").first.locator("xpath=ancestor::section[1]")
    async def s1():
        await r.hl(pg.locator(".topo").get_by_text("Administrador").first, 6); await r.move(pg.locator(".topo").get_by_text("Administrador").first, 1000)
    async def s2():
        await r.clear(); await pg.evaluate(CARD); await r.wait(6500)
        await pg.evaluate("(() => { const d = document.getElementById('__dica'); d.style.opacity = 0; setTimeout(() => d.remove(), 450); })()")
    async def s3():
        await r.clear(); await r.click(M("Disciplinas"), 500); await r.wait(800)
        await r.click(pg.locator("main").get_by_role("button", name="Abrir").first, 500); await r.wait(1000)
        e = pg.locator("main").get_by_role("button", name="Estudar", exact=True).first; await r.scroll_to(e); await r.hl(e.locator("xpath=.."), 5)
        await r.click(e, 500); await r.wait(1200)
    async def s4():
        await r.clear(); s = VA(); await r.scroll_to(s); await r.hl(s, 6)
        await r.click(s.get_by_role("button", name="+ Adicionar vídeo"), 600); await r.wait(500)
    async def s5():
        await r.clear(); t = pg.locator("#va-titulo"); await r.click(t, 400); await t.press_sequentially("Aula 1 — O que é Contabilidade", delay=35)
        u = pg.locator("#va-url"); await r.click(u, 400); await u.press_sequentially("https://youtu.be/Exemplo0001", delay=30)
        d = pg.locator("#va-desc"); await r.click(d, 400); await d.press_sequentially("Introdução ao módulo 01.", delay=30)
        await r.click(VA().get_by_role("button", name="Salvar", exact=True), 500); await r.wait(1500)
    async def s6():
        s = VA(); await r.scroll_to(s); await r.hl(s, 6); await r.wait(500)
        await r.move(s.locator("iframe").first, 900)
    async def s7():
        await r.clear(); s = VA()
        for n in ["Editar", "↑", "↓", "Excluir"]:
            b = s.get_by_role("button", name=n).first
            if await b.count(): await r.hl(b, 5); await r.move(b, 450); await r.wait(350)
        await r.clear()
    async def s8():
        v = pg.locator("main").get_by_role("button", name="←").first
        if not await v.count(): v = pg.locator("main button", has_text="←").first
        await r.click(v, 500); await r.wait(1200)
        selo = pg.locator("main").get_by_text("Vídeo-aulas (1)", exact=False).first; await r.scroll_to(selo); await r.hl(selo, 6); await r.move(selo, 700)
    async def s9():
        await r.clear(); g = pg.locator("main h2", has_text="Vídeos gerais da disciplina").first; await r.scroll_to(g)
        await r.hl(g.locator("xpath=ancestor::section[1]"), 6); await r.move(g, 700)
    async def s10():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600); await r.hl(pg.locator("main h1, main h2").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
