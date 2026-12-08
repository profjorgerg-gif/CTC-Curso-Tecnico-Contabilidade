# Tutorial do professor: Planos (Semestral, Anual e Sequência Didática).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
PREVIA = open(os.path.join(HERE, "previa_impressao.js")).read()

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)
    await r.pg.evaluate(PREVIA)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    aba = lambda t: pg.get_by_role("tab", name=t, exact=True)
    topo = lambda: pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
    btn = lambda t: pg.locator("main").get_by_role("button", name=t, exact=True).first
    async def s1():
        await r.hl(M("Guia Pedagógico"), 6); await r.move(M("Guia Pedagógico"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Guia Pedagógico"), 500); await r.wait(600)
        await r.click(aba("Plano Semestral"), 500); await r.wait(1000)
        await r.hl(pg.locator("select#pl-turma"), 6); await r.move(pg.locator("select#pl-turma"), 600)
    async def s3():
        await r.clear(); await r.hl(aba("Plano Semestral"), 5); await r.wait(1500); await r.clear()
        await pg.mouse.wheel(0, 350); await r.wait(1500); await pg.mouse.wheel(0, 450); await r.wait(1500)
    async def s4():
        t = pg.locator("main textarea").nth(2); await r.scroll_to(t); await r.hl(t, 6); await r.click(t, 600)
    async def s5():
        await r.clear(); b = btn("Salvar"); await r.scroll_to(b); await r.click(b, 600); await r.wait(1200)
        await r.click(btn("Imprimir / PDF"), 600); await r.wait(2500)
    async def s6():
        await pg.evaluate("__previaFechar()"); await r.wait(500); await topo(); await r.wait(600)
        await r.click(aba("Plano Anual"), 500); await r.wait(1200)
        b = pg.locator("main strong", has_text="Bloco 1").first; await r.scroll_to(b)
        await r.hl(b.locator("xpath=ancestor::div[contains(@class,'cartao')][1]"), 6)
    async def s7():
        await r.clear(); b = pg.locator("main strong", has_text="Bloco 1").first.locator("xpath=..")
        await r.hl(b, 6)
        await r.click(b.locator("label", has_text="2º").locator("input"), 500); await r.wait(500)
        await r.click(b.locator("label", has_text="2º").locator("input"), 500); await r.wait(500)
        await r.clear(); await pg.mouse.wheel(0, -900); await r.wait(1200)
    async def s8():
        b = btn("Salvar"); await r.scroll_to(b); await r.hl(b.locator("xpath=.."), 6); await r.click(b, 600); await r.wait(900)
        await r.move(btn("Imprimir / PDF"), 600)
    async def s9():
        await r.clear(); await topo(); await r.wait(500)
        await r.click(aba("Sequência Didática (Plano de Aula)"), 500); await r.wait(1000)
        m = pg.get_by_label("Mês do novo plano"); await r.click(m, 500); await m.fill("2027-03"); await r.wait(400)
        await r.click(btn("Nova sequência didática"), 600); await r.wait(1200)
    async def s10():
        await pg.mouse.wheel(0, 500); await r.wait(1500)
        t = pg.locator("main textarea").nth(1); await r.scroll_to(t); await r.hl(t, 6); await r.wait(2500); await r.clear()
        b = btn("Salvar"); await r.scroll_to(b); await r.click(b, 600); await r.wait(900)
    async def s11():
        b = btn("Imprimir / PDF"); await r.scroll_to(b); await r.hl(b, 6); await r.move(b, 700)
    async def s12():
        await r.clear(); await topo(); await r.wait(700); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
