# Tutorial do professor: Suporte e devolução de tarefa (chamados fictícios).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof-sup.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    r.pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    tab = lambda t: pg.locator("main").get_by_role("tab", name=t)
    btn = lambda t: pg.locator("main").get_by_role("button", name=t).first
    async def sel(loc, idx):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},600)"); await r.wait(800); await pg.evaluate(f"__ripple({x},{y})")
        await loc.select_option(index=idx)
    async def s1():
        await r.hl(M("Suporte"), 6); await r.move(M("Suporte"), 1200)
    async def s2():
        await r.clear(); await r.click(M("Suporte"), 500); await r.wait(1000)
        c = pg.locator("main").get_by_text("Nº 0001").first; await r.scroll_to(c)
        await r.hl(c.locator("xpath=ancestor::*[self::li or self::button or self::a or contains(@class,'item')][1]"), 6); await r.move(c, 700)
    async def s3():
        await r.clear()
        await r.click(tab("Aguardando resposta (1)"), 450); await r.wait(700)
        await r.click(tab("Respondidos (1)"), 450); await r.wait(700)
        await r.click(tab("Todos"), 450); await r.wait(500)
        b = btn("⬇ Exportar todos (.txt)"); await r.hl(b, 6); await r.move(b, 600)
    async def s4():
        await r.clear(); await r.click(pg.locator("main").get_by_text("Compra a prazo não confere").first, 600); await r.wait(1000)
        m = pg.locator("main").get_by_text("Professor, lancei a compra", exact=False).first; await r.hl(m, 6)
    async def s5():
        await r.clear(); s = pg.locator("#ch-modelo"); await r.scroll_to(s); await r.hl(s, 6); await sel(s, 2); await r.wait(600); await r.clear()
        t = pg.locator("#ch-resp"); await r.click(t, 400); await pg.keyboard.press("End")
        await t.press_sequentially("\n\nCarla, na compra a prazo o crédito é em Fornecedores, não em Caixa.", delay=30)
        b = btn("Guardar como resposta rápida"); await r.hl(b, 6); await r.move(b, 500)
    async def s6():
        await r.clear(); b = btn("Enviar resposta"); await r.click(b, 600); await r.wait(1300)
        await r.scroll_to(pg.locator("main").get_by_text("Carla, na compra a prazo", exact=False).first)
    async def s7():
        await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(500)
        await r.click(btn("↩ Devolver tarefa"), 500); await r.wait(900)
        p = pg.locator("main").get_by_text("↩ Devolver tarefa a Carla", exact=False).first.locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
        await r.scroll_to(p); await r.hl(p, 6)
        o = p.locator("label", has_text="Só orientar sobre os").locator("input"); await r.click(o, 500)
    async def s8():
        await r.clear(); t = pg.locator("#dev-ori"); await r.click(t, 400)
        await pg.keyboard.press("Control+End"); await t.press_sequentially("\n\nCorrija o fato 3: Mercadorias a Fornecedores.", delay=30)
        await r.click(btn("↩ Devolver ao aluno"), 600); await r.wait(1200)
    async def s9():
        await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600)
        for t in ["🖨 Imprimir / salvar PDF", "⬇ Baixar texto (.txt)", "📋 Copiar"]:
            b = btn(t); await r.hl(b, 5); await r.move(b, 400); await r.wait(300)
        await r.clear(); e = btn("Encerrar chamado"); await r.scroll_to(e); await r.click(e, 600); await r.wait(800)
    async def s10():
        await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(500)
        v = btn("← Todos os chamados")
        if await v.count(): await r.click(v, 500); await r.wait(800)
        f = pg.locator("#ch-cat").locator("xpath=ancestor::*[contains(@class,'cartao')][1]"); await r.scroll_to(f); await r.hl(f, 6)
        await r.move(pg.locator("#ch-cat"), 600)
    async def s11():
        await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(600); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
