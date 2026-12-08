# Tutorial do professor: Exercícios (sala, avaliativos e recuperação).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    r.pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await r.pg.goto(URL + "#turmas"); await r.pg.reload(); await r.wait(2000)
    await r.pg.locator("main tr", has_text="Contabilidade 101").first.get_by_role("button", name="Abrir").click(); await r.wait(1500)

def segs(r):
    pg = r.pg
    X = lambda: pg.locator("#sec-exercicios")
    async def sel(loc, valor):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})")
        await loc.select_option(valor)
    async def s1():
        await r.hl(pg.locator("main h1").first, 8); await r.move(pg.locator("main h1").first, 1000)
    async def s2():
        await r.clear(); await r.scroll_to(X()); await r.hl(X(), 6)
        await r.move(X().get_by_role("button", name="Lista de escrituração"), 700); await r.wait(600)
        await r.move(X().get_by_role("button", name="Lista de questões teóricas"), 600)
    async def s3():
        await r.clear(); await r.click(X().get_by_role("button", name="Lista de escrituração"), 500); await r.wait(800)
        t = pg.locator("#ex-tit"); await t.fill(""); await r.type_(t, "Lista 1 — Compras e vendas", 45)
        await sel(pg.locator("#ex-fin"), "avaliativa"); await r.wait(900); await sel(pg.locator("#ex-fin"), "sala")
    async def s4():
        await r.hl(pg.locator("#ex-ajuda"), 6); await r.move(pg.locator("#ex-ajuda"), 600); await r.wait(500)
        await r.clear(); await r.hl(pg.locator("#ex-prazo"), 6); await r.move(pg.locator("#ex-prazo"), 600)
    async def s5():
        await r.clear(); q = X().get_by_text("Quantidade de fatos", exact=True).first.locator("xpath=..")
        await r.scroll_to(q); await r.click(q.get_by_role("button", name="5", exact=True), 500); await r.wait(400)
        await r.hl(pg.locator("#ex-min").locator("xpath=ancestor::div[contains(@class,'linha-form')][1]"), 6); await r.wait(1500); await r.clear()
        tp = X().get_by_text("Tipos de operação", exact=True).first.locator("xpath=..")
        await r.scroll_to(tp); await r.hl(tp, 6)
    async def s6():
        await r.clear(); b = X().get_by_role("button", name="Gerar os fatos"); await r.scroll_to(b); await r.click(b, 500); await r.wait(1200)
        await pg.mouse.wheel(0, 400); await r.wait(900)
        e = X().get_by_role("button", name="Enviar para a turma"); await r.scroll_to(e); await r.click(e, 600); await r.wait(1200)
    async def s7():
        lin = X().locator("tr", has_text="Lista 1").first; await r.scroll_to(X()); await r.hl(lin, 4); await r.move(lin.locator("td").nth(1), 700)
    async def s8():
        await r.clear(); lin = X().locator("tr", has_text="Avaliação — Módulos 01 a 03").first; await r.hl(lin, 4)
        await r.move(lin.get_by_role("button", name="Liberar resultado"), 800)
    async def s9():
        lin = X().locator("tr", has_text="Avaliação — Módulos 01 a 03").first
        await r.click(lin.get_by_role("button", name="Fechar e lançar notas"), 700); await r.wait(1800)
    async def s10():
        await r.clear(); b = X().get_by_role("button", name="Gerar recuperação").first
        await r.scroll_to(X()); await r.hl(b, 6); await r.move(b, 800)
    async def s11():
        await r.clear(); await r.hl(X().get_by_role("button", name="Lista de questões teóricas"), 6); await r.move(X().get_by_role("button", name="Lista de questões teóricas"), 700)
        await r.wait(2800); await r.clear()
        m = X().get_by_role("button", name="Lista-modelo: regime de competência"); await r.hl(m, 6); await r.move(m, 700)
    async def s12():
        await r.clear(); await r.hl(X(), 6)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
