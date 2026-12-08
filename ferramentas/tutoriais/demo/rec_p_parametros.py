# Tutorial do professor: Parâmetros e lançamentos da turma.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#turmas"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    P = lambda: pg.locator("#sec-parametros")
    async def sel(loc, valor):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})")
        await loc.select_option(valor)
    async def s1():
        lin = pg.locator("main tr", has_text="Contabilidade 101").first
        await r.hl(lin, 4); await r.move(lin.get_by_role("button", name="Abrir"), 1000)
    async def s2():
        await r.clear(); await r.click(pg.locator("main tr", has_text="Contabilidade 101").first.get_by_role("button", name="Abrir"), 500); await r.wait(1200)
        h = pg.locator("main h2", has_text="Contabilidade Básica").first; await r.hl(h, 6); await r.wait(900); await r.clear()
        b = P().get_by_role("button", name="Definir parâmetros"); await r.scroll_to(b); await r.click(b, 600); await r.wait(600)
    async def s3():
        lab = P().locator("label", has_text="Fixar: Método de avaliação do estoque").first
        await r.scroll_to(lab); await r.click(lab.locator("input"), 600); await r.wait(500)
        await r.hl(lab.locator("xpath=.."), 6); await r.wait(2500); await r.clear()
        b = P().get_by_role("button", name="Salvar parâmetros da turma"); await r.scroll_to(b); await r.click(b, 600)
    async def s4():
        e = pg.locator("#sec-empresas"); await r.scroll_to(e); await r.hl(e, 6)
        await r.move(e.get_by_role("button", name="Destravar parâmetros").first, 900)
    async def s5():
        await r.clear(); c = pg.locator("#cfg-ajuda"); sec = c.locator("xpath=ancestor::section[1]")
        await r.scroll_to(sec); await r.hl(sec, 6); await r.wait(900); await r.clear()
        await sel(c, "livre"); await r.hl(c.locator("xpath=.."), 6)
    async def s6():
        c = pg.locator("#cfg-ajuda"); await r.wait(500); await sel(c, "estrutura"); await r.wait(2600); await sel(c, "completo")
    async def s7():
        c = pg.locator("#cfg-ajuda"); await r.wait(400); await sel(c, "estrutura"); await r.clear()
        x = pg.locator("#sec-exercicios"); await r.scroll_to(x); await r.hl(x, 6); await r.wait(3000)
        await r.clear(); await r.scroll_to(pg.locator("#cfg-ajuda").locator("xpath=ancestor::section[1]"))
    async def s8():
        t = pg.locator("#cfg-trib"); await r.hl(t.locator("xpath=.."), 6); await r.move(t, 700); await r.wait(3000)
        await sel(t, "sim"); await r.wait(1500); await sel(t, "nao")
    async def s9():
        await r.clear(); c = pg.locator("#cfg-ajuda"); await sel(c, "completo"); await r.wait(300)
        b = c.locator("xpath=ancestor::section[1]").get_by_role("button", name="Salvar", exact=True)
        await r.click(b, 600); await r.wait(600); await r.hl(c.locator("xpath=ancestor::section[1]"), 6)
    async def s10():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(800)
        await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
