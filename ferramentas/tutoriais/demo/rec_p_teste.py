# Tutorial do professor: Ver como aluno.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    sec = lambda t: pg.locator("main section", has_text=t).first
    async def sel(loc, valor):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})")
        await loc.select_option(valor)
    async def s1():
        await r.hl(M("Ver como aluno"), 6); await r.move(M("Ver como aluno"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Ver como aluno"), 500); await r.wait(900)
        await r.hl(sec("Experimentar"), 6); await r.wait(1600); await r.clear()
        await r.hl(sec("Visualizar um aluno"), 6); await r.wait(1200)
    async def s3():
        await r.clear(); s = sec("Experimentar"); await r.scroll_to(s)
        await r.hl(s.locator("tbody tr").first, 4); await r.wait(2200); await r.clear()
        await r.click(pg.get_by_role("button", name="Entrar com a conta de teste →").first, 600); await r.wait(1500)
    async def s4():
        for t in ["Minhas disciplinas", "Minha empresa", "Parametrização", "Escrituração", "Questionários", "Minhas notas"]:
            g = M(t); await r.hl(g, 5); await r.move(g, 380); await r.wait(250)
        await r.click(M("Minha empresa"), 500); await r.wait(800)
    async def s5():
        await r.clear(); f = pg.locator(".faixa-teste"); await r.hl(f, 4); await r.move(f.locator("strong"), 800)
    async def s6():
        await r.clear(); await r.click(pg.locator(".faixa-teste").get_by_role("button", name="Sair da conta de teste"), 600); await r.wait(1500)
        if not await pg.get_by_role("button", name="Zerar dados de teste").count():
            await r.click(M("Ver como aluno"), 500); await r.wait(900)
        z = pg.get_by_role("button", name="Zerar dados de teste").first; await r.hl(z, 6); await r.move(z, 700)
    async def s7():
        await r.clear(); s = sec("Visualizar um aluno"); await r.scroll_to(s); await r.hl(s, 6)
        await sel(pg.locator("#ver-aluno"), "2027001"); await r.wait(400)
        await r.clear(); await r.click(pg.get_by_role("button", name="Visualizar como este aluno →"), 600); await r.wait(1500)
    async def s8():
        f = pg.locator(".faixa-ver"); await r.hl(f, 4); await r.move(f.locator("strong").nth(1), 900); await r.wait(1500)
        await r.clear(); await r.click(M("Escrituração"), 500); await r.wait(1200)
    async def s9():
        b = pg.locator(".faixa-ver").get_by_role("button", name="Encerrar visualização")
        await r.hl(b, 6); await r.wait(2200); await r.clear(); await r.click(b, 600); await r.wait(1200)
    async def s10():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600)
        await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
