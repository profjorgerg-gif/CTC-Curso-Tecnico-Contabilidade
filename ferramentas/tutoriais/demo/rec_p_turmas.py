# Tutorial do professor: Criar a turma e matricular os alunos. Uso: rec_p_turmas.py <saida> <duracoes.json>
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
    modo = lambda i: pg.locator("label.opcao-modo").nth(i)
    async def s1():
        await r.hl(M("Turmas e matrículas"), 6); await r.move(M("Turmas e matrículas"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Turmas e matrículas"), 500); await r.wait(700)
        await r.type_(pg.locator("#t-nome"), "Contabilidade 102 — Noturno", 70)
        await r.hl(pg.locator("#t-sem"), 6); await r.move(pg.locator("#t-sem"), 500)
    async def s3():
        await r.clear(); await r.scroll_to(modo(0)); await r.hl(modo(0), 6); await r.move(modo(0), 700)
    async def s4():
        await r.clear(); await r.hl(modo(1), 6); await r.click(modo(1), 500); await r.wait(500)
        cb = pg.locator(".grade-linha").nth(1).locator("input[type=checkbox]")
        await r.click(cb, 600)
    async def s5():
        await r.clear(); s = pg.get_by_label("Professor responsável por RH")
        await r.hl(pg.locator(".grade-disciplinas"), 6); await r.move(s, 800)
    async def s6():
        await r.clear(); t = pg.locator("#t-lista"); await r.scroll_to(t)
        await r.click(t, 500)
        await t.press_sequentially("Ana Clara Souza, 2027001\nBruno Lima, 2027002\nCarla Mendes, 2027003", delay=35)
        await r.hl(t, 6)
    async def s7():
        await r.clear(); await r.click(pg.get_by_role("button", name="Criar turma"), 500); await r.wait(1500)
        lin = pg.locator("main tr", has_text="Contabilidade 102").first
        await r.scroll_to(lin); await r.hl(lin, 4); await r.wait(900); await r.clear()
        await r.click(lin.get_by_role("button", name="Abrir"), 500); await r.wait(1200)
    async def s8():
        c = pg.locator(".chips-disc"); await r.hl(c, 8)
        await r.click(c.get_by_role("tab", name="RH"), 600); await r.wait(900)
        await r.click(c.get_by_role("tab", name="CB"), 600)
    async def s9():
        await r.clear(); a = pg.locator("#sec-alunos"); await r.scroll_to(a); await r.hl(a, 6)
        await r.move(a.get_by_role("button", name="Retirar").first, 700); await r.wait(600)
        await r.move(a.get_by_role("button", name="Desvincular conta").first, 700)
    async def s10():
        await r.clear(); a = pg.locator("#sec-alunos")
        await r.hl(a.locator("tbody tr").first, 4); await r.move(a.locator("tbody tr td").nth(2), 800)
    async def s11():
        await r.clear(); b = pg.get_by_role("button", name="Excluir turma")
        await r.scroll_to(b); await r.hl(b.locator("xpath=ancestor::section[1]"), 6); await r.move(b, 800)
    async def s12():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(800)
        await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
