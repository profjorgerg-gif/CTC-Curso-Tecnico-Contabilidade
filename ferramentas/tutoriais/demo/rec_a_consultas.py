# Tutorial do aluno: Consultas (aluna fictícia em CB e RH).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-aluno-rh.json")))
VISTOS = {f"ctc-fluxo-AL1-{e}": "1" for e in ["lancamentos", "suporte", "notas", "turmas", "disciplinas", "banco"]}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    tab = lambda t: pg.locator("main").get_by_role("tab", name=t, exact=True)
    H = lambda t: pg.locator("main h2", has_text=t).first
    topo = lambda: pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
    async def digita(loc, v, d=110):
        await r.click(loc, 400, 100); await loc.fill(""); await loc.press_sequentially(v, delay=d)
    async def s1():
        await r.hl(M("Consultas"), 6); await r.move(M("Consultas"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Consultas"), 500); await r.wait(900)
        await r.hl(tab("Plano de Contas").locator("xpath=.."), 6); await r.wait(2500); await r.clear()
        s = pg.locator("main .selo", has_text="Somente consulta").first; await r.hl(s, 5); await r.move(s, 500)
    async def s3():
        await r.clear(); t = pg.locator("main table").first; await r.hl(t.locator("thead"), 5)
        await r.move(t.locator("tbody tr").nth(4), 800)
    async def s4():
        await r.clear(); b = pg.get_by_label("Buscar conta"); await r.hl(b, 6); await digita(b, "fornecedores", 90)
        await r.wait(800); await r.clear(); await r.hl(pg.locator("main table").first.locator("tbody"), 6)
    async def s5():
        await r.clear(); await r.click(tab("INSS"), 500); await r.wait(800); await r.hl(pg.locator("main table").first, 5); await r.wait(2200); await r.clear()
        await r.scroll_to(H("Simulador do INSS")); await digita(pg.locator("#sim-inss"), "2500")
        await r.hl(H("Simulador do INSS").locator("xpath=ancestor::section[1]"), 6); await r.wait(1500); await r.clear()
        await topo(); await r.wait(500); await r.click(tab("IRRF"), 500); await r.wait(600)
    async def s6():
        await r.click(tab("Folha de Pagamento"), 500); await r.wait(900); await pg.mouse.wheel(0, 900); await r.wait(1200)
        h = pg.locator("main").get_by_text("HE 50% (dias úteis)").first; await r.scroll_to(h); await r.hl(h.locator("xpath=.."), 6)
    async def s7():
        await r.clear(); await topo(); await r.wait(500); await r.hl(M("Suporte"), 6); await r.move(M("Suporte"), 700)
    async def s8():
        await r.clear(); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, extra_ls=VISTOS))
