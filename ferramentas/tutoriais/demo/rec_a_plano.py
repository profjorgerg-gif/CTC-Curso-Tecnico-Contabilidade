# Tutorial do aluno: Plano de Contas (CB módulo 02). Aluna fictícia.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-final.json")))
VISTOS = {f"ctc-fluxo-AL1-{e}": "1" for e in ["lancamentos", "suporte", "notas", "turmas", "disciplinas", "banco", "saldos", "razao", "roteiro"]}

async def preparar(r):
    await r.pg.goto(URL + "#disciplinas/cb/m02"); await r.pg.reload(); await r.wait(2200)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    T = lambda t: pg.locator("main").get_by_text(t, exact=True).first
    tab = lambda t: pg.locator("main").get_by_role("tab", name=t, exact=True)
    async def ver(loc, pad=6):
        await r.scroll_to(loc); await r.hl(loc, pad)
    async def s1():
        h = pg.locator("main h1, main h2").first; await r.hl(h, 8); await r.move(h, 1000)
    async def s2():
        await r.clear(); p = pg.locator("main p", has_text="é a lista organizada de todas as contas").first; await ver(p); await r.move(p, 800)
    async def s3():
        await r.clear(); l = pg.locator("main ul", has_text="Padronizar").first; await ver(l)
        await r.move(l.locator("li").nth(3), 900)
    async def s4():
        await r.clear(); t = pg.locator("main table", has_text="Recebe lançamento?").first; await ver(t)
        for i in range(3):
            await r.move(t.locator("tbody tr").nth(i), 500); await r.wait(1200)
    async def s5():
        await r.clear(); d = pg.locator("main", has_text="Só recebe lançamento a conta do").locator(".destaque, [class*=destaque]").first
        if not await d.count(): d = pg.locator("main").get_by_text("Só recebe lançamento a conta do", exact=False).first.locator("xpath=..")
        await ver(d); await r.move(d, 700)
    async def s6():
        await r.clear(); t = pg.locator("main table", has_text="Natureza do saldo").first; await ver(t)
        await r.move(t.locator("tbody tr").nth(0), 500); await r.wait(2500); await r.move(t.locator("tbody tr").nth(7), 1500)
    async def s7():
        await r.clear(); l = pg.locator("main ul", has_text="aumenta com débito e diminui com crédito").first; await ver(l); await r.wait(4500)
        await r.clear(); t = pg.locator("main table", has_text="Conta redutora").first; await ver(t)
    async def s8():
        await r.clear(); await r.click(M("Consultas"), 500); await r.wait(1000)
        await r.hl(tab("Plano de Contas"), 5); await r.wait(900); await r.clear()
        t = pg.locator("main table").first; await r.hl(t.locator("thead"), 5); await r.move(t.locator("thead th").last, 900)
    async def s9():
        await r.clear(); b = pg.get_by_label("Buscar conta"); await r.click(b, 400, 100); await b.press_sequentially("fornecedores", delay=80)
        await r.wait(600); t = pg.locator("main table").first; await r.hl(t.locator("tbody"), 5); await r.wait(2600); await r.clear()
        await r.hl(t.locator("tbody tr", has_text="Adiantamento a Fornecedores").first, 4); await r.wait(1500); await r.clear()
        await b.fill(""); await b.press_sequentially("2.1.1.", delay=160); await r.wait(600)
        await r.hl(t.locator("tbody"), 5)
    async def s10():
        await r.clear(); await r.click(M("Escrituração"), 500); await r.wait(1000)
        await r.click(pg.locator("main").get_by_role("tab", name="Lançamentos").first, 500); await r.wait(900)
        c = pg.locator("#l-conta-1"); await r.scroll_to(c); await r.hl(c.locator("xpath=.."), 5)
        await r.type_(c, "2.1.1.02", 120); await pg.keyboard.press("Tab"); await r.wait(400)
        await r.hl(c.locator("xpath=..").locator(".pequeno").first, 5)
    async def s11():
        await r.wait(1500); await r.clear(); await r.hl(pg.locator("#l-conta-1").locator("xpath=../.."), 5)
    async def s12():
        await r.clear(); await r.click(M("Minhas disciplinas"), 500); await r.wait(900); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, extra_ls=VISTOS))
