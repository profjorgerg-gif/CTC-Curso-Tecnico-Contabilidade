# Tutorial do professor: Backup (gravado como administrador, para mostrar as três partes).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-adm.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    sec = lambda t: pg.locator("main h2", has_text=t).first.locator("xpath=ancestor::section[1]")
    async def s1():
        await r.hl(M("Backup"), 6); await r.move(M("Backup"), 1000)
    async def s2():
        await r.clear(); await r.click(M("Backup"), 500); await r.wait(900)
        await r.hl(pg.locator("main p").first, 6); await r.move(pg.locator("main p").first, 900)
    async def s3():
        await r.clear(); await r.hl(M("Backup"), 5); await r.wait(1200); await r.clear()
        await r.hl(pg.locator("main h1").first, 6)
    async def s4():
        await r.clear(); s = sec("Backup da turma"); await r.scroll_to(s); await r.hl(s, 6)
        sel = s.locator("select").first; bb, x, y = await r.center(sel)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})"); await sel.select_option(index=1); await r.wait(900)
        await r.click(s.get_by_role("button", name="Baixar backup da turma"), 600); await r.wait(1500)
    async def s5():
        await r.clear(); await r.hl(pg.locator("main p").first, 6); await r.move(pg.locator("main p").first, 900)
    async def s6():
        await r.clear(); s = sec("Backup completo"); await r.scroll_to(s); await r.hl(s, 6); await r.wait(2500)
        await r.clear(); s = sec("Restaurar backup"); await r.scroll_to(s); await r.hl(s, 6)
    async def s7():
        s = sec("Restaurar backup"); await r.move(s.get_by_role("button", name="Escolher arquivo de backup…"), 800); await r.wait(2500)
        await r.clear(); b = sec("Backup completo").get_by_role("button", name="Baixar backup completo"); await r.scroll_to(b); await r.hl(b, 6); await r.move(b, 700)
    async def s8():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
