# Tutorial do professor: Relatório de orientação.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#turmas"); await r.pg.reload(); await r.wait(2000)
    await r.pg.locator("main tr", has_text="Contabilidade 101").first.get_by_role("button", name="Abrir").click(); await r.wait(1500)
    await r.pg.evaluate("window.scrollTo(0, 0)")

def segs(r):
    pg = r.pg
    A = lambda: pg.locator("#sec-acompanhamento")
    btn = lambda t: A().get_by_role("button", name=t).first
    async def s1():
        await r.hl(pg.locator("main h1").first, 8); await r.move(pg.locator("main h1").first, 1000)
    async def s2():
        await r.clear(); await r.scroll_to(A()); await r.hl(A(), 6); await r.wait(1200); await r.clear()
        t = A().get_by_text("Relatório de orientação", exact=True).first; await r.hl(t, 6); await r.click(t, 600); await r.wait(1000)
    async def s3():
        await r.clear(); tb = A().locator("table").first; await r.hl(tb, 6)
        await r.move(tb.locator("thead th").nth(2), 900); await r.wait(900); await r.move(tb.locator("thead th").nth(3), 700)
    async def s4():
        await r.clear(); lin = A().locator("tr", has_text="Ana Clara Souza").first
        await r.hl(lin, 4); await r.click(lin.get_by_role("button", name="Ver relatório"), 600); await r.wait(1200)
    async def s5():
        await r.clear(); tb = A().locator("table").first; await r.scroll_to(tb); await r.hl(tb, 6)
        await r.move(tb.locator("tbody tr").nth(2), 900)
    async def s6():
        await r.clear(); p = A().get_by_text("○ conferir").first; await r.scroll_to(p); await r.hl(p, 6); await r.move(p, 700); await r.wait(2200)
        await r.clear(); f = A().get_by_role("button", name="Fatos orientados").first
        if await f.count(): await r.click(f, 500); await r.wait(900); await r.click(A().get_by_role("button", name="Todos").first, 500)
    async def s7():
        await r.clear(); await r.scroll_to(A().get_by_text("Relatório de orientação — Ana", exact=False).first)
        b = btn("📋 Copiar texto para o aluno"); await r.hl(b, 6); await r.click(b, 700)
    async def s8():
        await r.clear(); b = btn("🖨 Imprimir / salvar PDF"); await r.hl(b, 6); await r.move(b, 800)
    async def s9():
        await r.clear(); b = btn("🕒 Registro do processo"); await r.hl(b, 6); await r.click(b, 600); await r.wait(1300)
        await r.clear(); await pg.mouse.wheel(0, 350)
    async def s10():
        await r.clear(); await r.scroll_to(A().get_by_text("Relatório de orientação — Ana", exact=False).first)
        await r.hl(A().get_by_text("Relatório de orientação — Ana", exact=False).first, 6)
    async def s11():
        await r.clear(); b = A().get_by_role("button", name="← Resumo da turma"); await r.click(b, 600); await r.wait(800); await r.hl(A(), 6)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
