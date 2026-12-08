# Vídeo "Comece aqui: o CTC do professor". Uso: rec_prof.py <saida> <duracoes.json>
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}


async def preparar(r):
    await r.pg.goto(URL + "#inicio")
    await r.pg.reload()
    await r.wait(2000)


def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    sec = lambda i: pg.locator(f"#{i}")
    topo = lambda: pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")

    async def abrir_turma():
        await r.click(M("Turmas e matrículas"), 500); await r.wait(600)
        await r.click(pg.get_by_role("button", name="Abrir", exact=True).first, 500); await r.wait(900)

    async def s1():
        await r.hl(pg.locator(".topo .marca"), 8); await r.move(pg.locator(".topo .marca"), 1200)
    async def s2():
        await r.clear(); t = pg.locator("main table").first
        await r.scroll_to(t); await r.hl(t, 6); await r.move(t.locator("tbody tr").first, 900)
    async def s3():
        await r.clear(); await topo()
        for t in ["hoje", "preparar e consultar", "ferramentas"]:
            g = pg.locator("nav.menu").get_by_text(t, exact=False).first
            await r.hl(g, 5); await r.move(g, 500); await r.wait(900)
        await r.clear()
    async def s4():
        await r.click(M("Guia Pedagógico"), 500); await r.wait(900)
        f = pg.get_by_text("Preparar a turma", exact=True).first
        await r.scroll_to(f); await r.hl(f.locator("xpath=ancestor::section[1]"), 6); await r.move(f, 700)
        await pg.mouse.wheel(0, 500); await r.wait(800)
    async def s5():
        await r.clear(); await abrir_turma()
        a = sec("sec-alunos"); await r.scroll_to(a); await r.hl(a, 6); await r.move(a.locator("table").first, 700)
    async def s6():
        await r.clear(); p = sec("sec-parametros"); await r.scroll_to(p); await r.hl(p, 6)
        await r.move(p.get_by_role("button", name="Definir parâmetros"), 800)
    async def s7():
        await r.clear(); await topo(); await r.click(M("Guia Pedagógico"), 500); await r.wait(700)
        for t in ["Plano Semestral", "Plano Anual", "Sequência Didática (Plano de Aula)"]:
            b = pg.locator("main button", has_text=t).first; await r.hl(b, 5); await r.move(b, 450); await r.wait(700)
        await r.clear()
    async def s8():
        g = pg.locator("nav.menu").get_by_text("Ver como aluno", exact=True).first
        await r.hl(g, 6); await r.click(g, 600); await r.wait(900)
    async def s9():
        await r.clear(); await r.click(M("Disciplinas"), 500); await r.wait(600)
        await r.click(pg.get_by_role("button", name="Abrir").first, 500); await r.wait(700)
        await r.click(M("Guia Pedagógico"), 500); await r.wait(500)
        b = pg.locator("main button", has_text="Slides").first; await r.hl(b, 5); await r.click(b, 500)
    async def s10():
        await r.clear(); await r.click(M("Dashboard da turma"), 500); await r.wait(900)
        k = pg.locator("main .cartao").nth(1)
        await r.hl(pg.get_by_text("Precisa de atenção agora", exact=True).first.locator("xpath=ancestor::section[1]"), 6)
        await r.move(pg.get_by_text("Precisa de atenção agora", exact=True).first, 700)
    async def s11():
        await r.clear(); await abrir_turma()
        e = sec("sec-empresas"); await r.scroll_to(e); await r.hl(e, 6)
        await r.move(e.get_by_role("button", name="Escrituração").first, 700)
    async def s12():
        await r.clear(); x = sec("sec-exercicios"); await r.scroll_to(x); await r.hl(x, 6)
        await r.move(x.get_by_role("button", name="Liberar resultado").first, 900)
    async def s13():
        await r.clear(); a = sec("sec-acompanhamento"); await r.scroll_to(a)
        b = pg.locator("main button", has_text="Relatório de orientação").first; await r.hl(b, 6); await r.click(b, 600); await r.wait(700)
        await r.hl(a, 6)
    async def s14():
        await r.clear(); n = sec("sec-notas"); await r.scroll_to(n); await r.hl(n, 6)
        await r.move(n.get_by_role("button", name="Salvar e publicar para os alunos"), 900)
    async def s15():
        await r.clear(); await topo(); await r.click(M("Certificação"), 500); await r.wait(900)
        b = pg.get_by_role("button", name="Emitir para os aprovados", exact=False).first
        await r.scroll_to(b); await r.hl(b.locator("xpath=ancestor::section[1]"), 6); await r.move(b, 700)
    async def s16():
        await r.clear(); await topo(); await r.click(M("Backup"), 500); await r.wait(900)
        c = pg.locator("main .cartao").first; await r.hl(c, 6); await r.move(c, 700)
    async def s17():
        await r.clear(); await r.click(M("Suporte"), 500); await r.wait(700)
        bt = pg.locator(".topo .botao-tutorial"); await r.hl(bt, 6); await r.move(bt, 800)
    async def s18():
        await r.clear(); await r.click(M("Guia Pedagógico"), 500); await r.wait(700)
        b = pg.locator("main button", has_text="Guia do professor").first; await r.hl(b, 6); await r.move(b, 700)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18]


asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
