# Tutorial do professor: Dashboard e acompanhamento da turma.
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
    H = lambda t: pg.locator("main h2", has_text=t).first
    caixa = lambda t: H(t).locator("xpath=ancestor::section[1]")
    async def s1():
        await r.hl(M("Dashboard da turma"), 6); await r.move(M("Dashboard da turma"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Dashboard da turma"), 500); await r.wait(1200)
        t = pg.locator("main").get_by_text("Contabilidade 101 ·", exact=False).first; await r.hl(t, 6); await r.move(t, 600); await r.wait(1200)
        await r.clear(); b = pg.locator("main").get_by_role("button", name="Atualizar").first; await r.hl(b, 6); await r.click(b, 600)
    async def s3():
        await r.clear(); k = pg.locator("main").get_by_text("alunos ativos (últimos 7 dias)").first.locator("xpath=ancestor::*[contains(@class,'cartao') or contains(@class,'kpis') or contains(@class,'grade')][1]")
        await r.hl(k, 6); await r.move(pg.locator("main").get_by_text("alunos em risco").first, 1500)
    async def s4():
        await r.clear(); c = caixa("Precisa de atenção agora"); await r.scroll_to(c); await r.hl(c, 6); await r.wait(2500)
        await r.move(c.get_by_text("Abrir relatório").first, 800)
    async def s5():
        await r.clear(); c = caixa("Funil da trilha"); await r.scroll_to(c); await r.hl(c, 6)
        await r.move(c.get_by_text("quem falta").first, 900)
    async def s6():
        await r.clear(); c = caixa("Entregas por lista"); await r.scroll_to(c); await r.hl(c, 6)
        await r.move(c.get_by_text("quem falta").first, 800)
    async def s7():
        await r.clear(); c = caixa("Erros mais comuns da turma"); await r.scroll_to(c); await r.hl(c, 6); await r.wait(3500)
        await r.clear(); c = caixa("Atividade nas últimas 8 semanas"); await r.scroll_to(c); await r.hl(c, 6)
    async def s8():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(800)
        b = pg.locator("main").get_by_role("button", name="Imprimir").first; await r.hl(b, 6); await r.move(b, 600); await r.wait(900)
        await r.clear(); b = pg.locator("main").get_by_role("button", name="Exportar .csv").first; await r.hl(b, 6); await r.move(b, 600)
    async def s9():
        await r.clear(); await r.click(M("Turmas e matrículas"), 500); await r.wait(800)
        await r.click(pg.locator("main tr", has_text="Contabilidade 101").first.get_by_role("button", name="Abrir"), 500); await r.wait(1300)
        a = pg.locator("#sec-acompanhamento"); await r.scroll_to(a); await r.hl(a, 6)
        await r.move(a.locator("tbody tr").first, 800)
    async def s10():
        await r.clear(); a = pg.locator("#sec-acompanhamento")
        f = a.get_by_role("tab", name="Só quem está atrasado"); await r.click(f, 500); await r.wait(1000)
        f2 = a.get_by_role("tab", name="Só quem tem diferenças"); await r.move(f2, 500); await r.wait(500)
        await r.click(a.get_by_role("tab", name="Todos", exact=True), 500); await r.wait(600)
        n = a.locator("tbody tr").first.locator("td").first; await r.hl(n, 4); await r.move(n, 600)
    async def s11():
        await r.clear(); await r.hl(pg.locator("#sec-acompanhamento"), 6)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
