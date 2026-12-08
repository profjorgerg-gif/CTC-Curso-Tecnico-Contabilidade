# Tutorial do professor: Certificação (notas fictícias, os três aprovados).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof-notas.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
PREVIA = open(os.path.join(HERE, "previa_impressao.js")).read()

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)
    await r.pg.evaluate(PREVIA)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    btn = lambda t: pg.locator("main").get_by_role("button", name=t).first
    campo = lambda i: pg.locator(i).locator("xpath=ancestor::div[contains(@class,'campo')][1]")
    async def sel(loc, idx):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})")
        await loc.select_option(index=idx)
    async def s1():
        await r.hl(M("Certificação"), 6); await r.move(M("Certificação"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Certificação"), 500); await r.wait(1000)
        await r.hl(campo("#ce-turma"), 6); await r.move(pg.locator("#ce-turma"), 700)
    async def s3():
        await r.clear(); c = pg.locator("#ce-curso"); await r.scroll_to(c); await r.hl(campo("#ce-curso"), 6)
        await sel(c, 1); await r.wait(1200); await sel(c, 0)
    async def s4():
        await r.clear(); p = pg.locator("#ce-periodo"); await r.click(p, 400); await p.fill("")
        await p.press_sequentially("fevereiro a julho de 2027", delay=40)
        for i in ["#ce-prof", "#ce-local", "#ce-data"]:
            await r.hl(campo(i), 4); await r.move(pg.locator(i), 350); await r.wait(250)
        await r.clear(); f = pg.locator("main label", has_text="Mostrar a frequência no verso").first; await r.hl(f, 5); await r.move(f, 500)
    async def s5():
        await r.clear(); c = pg.locator("#ce-ch-cb"); await r.scroll_to(c); await r.hl(campo("#ce-ch-cb"), 6); await r.move(c, 700)
    async def s6():
        await r.clear(); t = pg.locator("main table").first; await r.scroll_to(t); await r.hl(t, 6)
        await r.move(t.locator("tbody tr").first.locator("td").nth(3), 900); await r.wait(900); await r.move(t.locator("tbody tr").first.locator("td").nth(4), 700)
    async def s7():
        await r.clear(); b = btn("Emitir para os aprovados (3)"); await r.scroll_to(b)
        await r.hl(b.locator("xpath=ancestor::*[contains(@class,'cartao')][1]"), 6); await r.move(b, 800)
    async def s8():
        await r.clear(); await r.click(btn("Desmarcar"), 500); await r.wait(500)
        t = pg.locator("main table").first
        for i in [0, 2]:
            await r.click(t.locator("tbody tr").nth(i).locator("input[type=checkbox]"), 450, 100)
        b = btn("Emitir certificados"); await r.hl(b, 6); await r.move(b, 500); await r.wait(400); await r.clear(); await r.click(b, 300); await r.wait(1500)
    async def s9():
        await r.clear(); await r.wait(2500)
        await pg.evaluate("document.querySelector('#__previa iframe').contentWindow.scrollBy({top: 820, behavior: 'smooth'})"); await r.wait(3000)
    async def s10():
        await pg.evaluate("document.querySelector('#__previa iframe').contentWindow.scrollBy({top: 820, behavior: 'smooth'})"); await r.wait(3000)
        await pg.evaluate("__previaFechar()"); await r.wait(600)
    async def s11():
        await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
