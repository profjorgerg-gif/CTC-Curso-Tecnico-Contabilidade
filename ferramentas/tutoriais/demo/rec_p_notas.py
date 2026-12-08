# Tutorial do professor: Notas e boletim.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
AV = "Avaliação — Módulos 01 a 03"
AL = ["Ana Clara Souza", "Bruno Lima", "Carla Mendes"]

async def preparar(r):
    r.pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await r.pg.goto(URL + "#turmas"); await r.pg.reload(); await r.wait(2000)
    await r.pg.locator("main tr", has_text="Contabilidade 101").first.get_by_role("button", name="Abrir").click(); await r.wait(1500)
    await r.pg.locator("#sec-exercicios tr", has_text=AV).get_by_role("button", name="Fechar e lançar notas").click(); await r.wait(2500)
    await r.pg.evaluate("window.scrollTo(0, 0)"); await r.wait(500)

def segs(r):
    pg = r.pg
    N = lambda: pg.locator("#sec-notas")
    L = lambda t: N().get_by_label(t, exact=True)
    async def digita(loc, v, ms=350):
        await r.click(loc, ms, 100); await loc.fill(""); await loc.press_sequentially(v, delay=90)
    async def s1():
        await r.hl(pg.locator("main h1").first, 8); await r.move(pg.locator("main h1").first, 1000)
    async def s2():
        await r.clear(); await r.scroll_to(N()); await r.hl(N(), 6); await r.move(N().get_by_text("Média mínima", exact=False).first, 800)
    async def s3():
        await r.clear(); h = N().locator("thead th").nth(1); await r.hl(h, 5); await r.wait(600)
        await r.move(L(f"{AV} — nota de Ana Clara Souza"), 800); await r.wait(1500); await r.clear()
        await r.hl(N().get_by_text("lista avaliativa", exact=True).first, 5)
    async def s4():
        await r.clear(); await r.click(N().get_by_role("button", name="+ Avaliação manual"), 500); await r.wait(500)
        await digita(pg.locator("#nt-tit"), "Prova 1"); await r.click(N().get_by_role("button", name="Incluir"), 400); await r.wait(600)
        for a, v in zip(AL, ["8", "6.5", "8.5"]):
            await digita(L(f"Prova 1 — nota de {a}"), v, 300)
    async def s5():
        a = pg.locator("#nt-aulas"); await r.scroll_to(a); await digita(a, "2"); await r.wait(500)
        t = N().get_by_text("Instrumentos com recuperação paralela", exact=False).first; await r.hl(t, 6); await r.move(t, 600)
    async def s6():
        await r.clear()
        for a, v in zip(AL, ["92", "80", "88"]):
            await digita(L(f"Frequência de {a}"), v, 300)
        for a, v in zip(AL, ["7", "6.5", "8"]):
            await digita(L(f"{AV} — recuperação de {a}"), v, 300)
        await r.hl(N().locator("tbody tr").nth(1), 4)
    async def s7():
        await r.clear()
        cbs = N().locator("thead input[type=checkbox]")
        for i in range(await cbs.count()):
            await r.click(cbs.nth(i), 400, 100)
        b = N().get_by_role("button", name="Salvar e publicar para os alunos"); await r.scroll_to(b); await r.hl(b, 6); await r.click(b, 600); await r.wait(1200)
    async def s8():
        await r.clear(); b = N().get_by_role("button", name="Exportar .csv"); await r.hl(b, 6); await r.move(b, 700)
    async def s9():
        await r.clear(); b = N().get_by_role("button", name="Encerrar o semestre"); await r.hl(b, 6); await r.click(b, 700); await r.wait(1500)
        await r.clear(); await r.scroll_to(N()); await r.hl(N().locator("tbody").first, 6)
    async def s10():
        await r.clear(); await r.hl(N(), 6)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
