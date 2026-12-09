# Tutorial do aluno: Minhas turmas (aluna fictícia em CB e RH).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-aluno-rh.json")))
VISTOS = {f"ctc-fluxo-AL1-{e}": "1" for e in ["lancamentos", "suporte", "notas", "turmas", "disciplinas"]}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    async def s1():
        await r.hl(M("Minhas turmas"), 6); await r.move(M("Minhas turmas"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Minhas turmas"), 500); await r.wait(900)
        m = pg.locator("main .mono").first; await r.hl(m, 5); await r.move(m, 600)
    async def s3():
        await r.clear(); t = pg.locator("main table").first; await r.hl(t, 6)
        for i in range(4):
            await r.move(t.locator("thead th").nth(i), 450); await r.wait(500)
        await r.clear(); await r.hl(t.locator("tbody tr").nth(1), 4)
    async def s4():
        await r.clear(); await r.hl(M("Minhas disciplinas"), 6); await r.move(M("Minhas disciplinas"), 800)
    async def s5():
        await r.clear(); await r.hl(pg.locator("main p").first, 5); await r.wait(2500); await r.clear()
        await r.hl(M("Suporte"), 6); await r.move(M("Suporte"), 700)
    async def s6():
        await r.clear(); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, extra_ls=VISTOS))
