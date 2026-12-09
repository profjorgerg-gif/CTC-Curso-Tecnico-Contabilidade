# Tutorial do professor: Banco de Dados (questões de exemplo, fictícias).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof-banco.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    tab = lambda t: pg.locator("main").get_by_role("tab", name=t, exact=True)
    H = lambda t: pg.locator("main h2", has_text=t).first
    topo = lambda: pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
    async def digita(loc, v):
        await r.click(loc, 400, 100); await loc.fill(""); await loc.press_sequentially(v, delay=110)
    async def s1():
        await r.hl(M("Banco de Dados"), 6); await r.move(M("Banco de Dados"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Banco de Dados"), 500); await r.wait(900)
        abas = tab("Plano de Contas").locator("xpath=.."); await r.hl(abas, 6); await r.move(tab("Folha de Pagamento"), 900)
    async def s3():
        await r.clear(); t = pg.locator("main table").first; await r.hl(t.locator("thead"), 5)
        await r.move(t.locator("tbody tr").nth(3), 800); await r.wait(1500); await r.clear(); await pg.mouse.wheel(0, 500); await r.wait(1200)
        await topo(); await r.wait(500); await r.hl(tab("Histórico de alterações"), 5)
    async def s4():
        await r.clear()
        for t in ["CFOP", "NCM", "IBS/CBS"]:
            await r.click(tab(t), 400); await r.wait(1100)
    async def s5():
        await r.click(tab("INSS"), 500); await r.wait(800); await r.hl(pg.locator("main table").first, 6); await r.wait(2500)
        await r.clear(); h = pg.locator("main").get_by_text("Fórmula em cada faixa").first; await r.scroll_to(h); await r.hl(h.locator("xpath=.."), 6)
    async def s6():
        await r.clear(); s = pg.locator("#sim-inss"); await r.scroll_to(H("Simulador do INSS")); await digita(s, "3500")
        await r.wait(500); c = H("Simulador do INSS").locator("xpath=ancestor::section[1]"); await r.hl(c, 6); await pg.mouse.wheel(0, 300)
    async def s7():
        await r.clear(); await topo(); await r.wait(500); await r.click(tab("IRRF"), 500); await r.wait(800)
        await r.hl(pg.locator("main table").first, 5); await r.wait(1800); await r.clear()
        await r.scroll_to(H("Simulador do IRRF")); await digita(pg.locator("#sim-ir-rend"), "4500"); await digita(pg.locator("#sim-ir-dep"), "1")
        await r.hl(H("Simulador do IRRF").locator("xpath=ancestor::section[1]"), 6)
    async def s8():
        await r.clear(); await topo(); await r.wait(500); await r.click(tab("Folha de Pagamento"), 500); await r.wait(900)
        await r.hl(pg.locator("main").get_by_text("Folha de Pagamento — fórmulas de cálculo").first.locator("xpath=.."), 6); await r.wait(2000)
        await r.clear(); await pg.mouse.wheel(0, 600); await r.wait(1500); await pg.mouse.wheel(0, 600)
    async def s9():
        h = pg.locator("main").get_by_text("HE 50% (dias úteis)").first; await r.scroll_to(h); await r.hl(h.locator("xpath=.."), 6); await r.wait(2500)
        await r.clear(); await pg.mouse.wheel(0, 500)
    async def s10():
        await r.clear(); await topo(); await r.wait(500); await r.click(tab("Banco de questões"), 500); await r.wait(900)
        v = pg.locator("main").get_by_role("button", name="Ver questões").first; await r.click(v, 600); await r.wait(900)
        await pg.mouse.wheel(0, 350); await r.wait(500)
    async def s11():
        await r.clear(); await topo(); await r.wait(500); await r.click(tab("Histórico de alterações"), 500); await r.wait(900)
        await r.hl(H("Histórico de alterações").locator("xpath=ancestor::section[1]"), 6)
    async def s12():
        await r.clear(); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
