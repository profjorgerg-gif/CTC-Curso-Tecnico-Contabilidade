# Vídeos finais do aluno. Uso: rec_final.py <video> <saida> <duracoes.json>
# video = minhas-disciplinas | fatos-orientados | minhas-notas | suporte
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO, OUT, DUR = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
SEED = json.load(open(os.path.join(HERE, "e-final.json")))
VISTOS = {f"ctc-fluxo-AL1-{e}": "1" for e in ["lancamentos", "suporte", "notas"]}


async def preparar(r):
    await r.pg.goto(URL + "#inicio")
    await r.pg.reload()
    await r.wait(1800)
    if VIDEO == "fatos-orientados":
        await r.pg.goto(URL + "#escrituracao")
        await r.wait(1500)


def segs(r):
    pg = r.pg
    M = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first
    topo = lambda: pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")

    if VIDEO == "minhas-disciplinas":
        async def s1():
            await r.hl(M("Minhas disciplinas"), 6); await r.move(M("Minhas disciplinas"), 900)
        async def s2():
            await r.clear(); await r.click(M("Minhas disciplinas"), 500); await r.wait(700)
            c = pg.locator("main .grade .cartao").first; await r.hl(c, 6); await r.move(c, 600)
        async def s3():
            await r.clear(); await r.click(pg.get_by_role("button", name="Abrir").first, 500); await r.wait(800)
            v = pg.locator('section[aria-label="Vídeos desta disciplina"]'); await r.hl(v, 6); await r.move(v, 600)
            await r.wait(1500); await r.clear()
            e = pg.get_by_role("heading", name="Ementa oficial"); await r.hl(e, 6)
        async def s4():
            await r.clear(); m = pg.get_by_role("heading", name="Módulos", exact=True); await r.scroll_to(m)
            li = pg.locator("main ol li").first; await r.hl(li, 4); await r.move(li.locator(".selo").first, 700)
        async def s5():
            await r.clear(); s = pg.locator("main ol li").nth(3).get_by_text("Tutoriais do CTC", exact=False)
            await r.hl(s, 5); await r.move(s, 700)
        async def s6():
            await r.clear(); await r.click(pg.locator("main ol li").nth(3).get_by_role("button", name="Estudar"), 600); await r.wait(900)
            t = pg.locator('section[aria-label="Tutoriais do CTC para a prática deste módulo"]'); await r.scroll_to(t); await r.hl(t, 6)
            await r.wait(1500); await r.clear(); await pg.mouse.wheel(0, 900); await r.wait(900)
        async def s7():
            pp = pg.get_by_role("heading", name="Próximo passo", exact=True)
            await r.scroll_to(pp); caixa = pp.locator("xpath=ancestor::section[1]"); await r.hl(caixa, 6)
            await r.move(caixa.get_by_role("button").first, 700)
        async def s8():
            await r.clear(); b = pg.get_by_role("button", name="Marcar como estudado"); await r.hl(b, 6); await r.click(b, 600); await r.wait(900)
            await r.clear(); await r.click(pg.get_by_role("button", name="← Contabilidade Básica"), 500); await r.wait(900)
            m = pg.get_by_role("heading", name="Módulos", exact=True); await r.scroll_to(m); await pg.mouse.wheel(0, 200); await r.wait(400)
            li = pg.locator("main ol li").nth(3); await r.hl(li, 4)
        async def s9():
            await r.clear(); await topo(); await r.wait(600)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9]

    if VIDEO == "fatos-orientados":
        aba = lambda t: pg.locator("main button", has_text=t).first
        async def s1():
            await r.hl(pg.locator("main .cartao").first, 6); await r.move(pg.locator("main .cartao").first, 700)
        async def s2():
            await r.clear(); await r.click(aba("Lançamentos"), 500); await r.wait(700)
            f = aba("Fatos orientados"); await r.scroll_to(f); await r.hl(f, 6); await r.move(f, 500)
        async def s3():
            await r.clear(); fato = pg.get_by_text("Fato contábil", exact=False).first.locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
            await r.hl(fato, 6); await r.wait(900)
            await r.move(pg.get_by_label("Fato anterior"), 500); await r.wait(500); await r.move(pg.get_by_label("Próximo fato"), 500)
        async def s4():
            await r.clear()
            await pg.select_option("#l-tipo", "Compra de mercadorias"); await r.wait(300)
            await pg.locator("#l-hist").fill("Compra de mercadorias à vista")
            c = pg.locator("#l-conta-0"); await r.click(c, 300, 50); await c.fill("1.1.3.01"); await pg.keyboard.press("Tab")
            await pg.locator("#l-qtd-0").fill("100"); await pg.locator("#l-unit-0").fill("20")
            c1 = pg.locator("#l-conta-1"); await c1.fill("1.1.1.01"); await pg.keyboard.press("Tab"); await pg.locator("#l-valor-1").fill("2000")
            await r.click(pg.get_by_role("button", name="Lançar", exact=True), 500); await r.wait(800)
            ok = pg.get_by_text("Fato 1 lançado", exact=False).first; await r.scroll_to(ok); await r.hl(ok, 6)
        async def s5():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0})"); await r.click(aba("Lançamentos"), 300, 50); await r.wait(500)
            ab = aba("Lista de sala"); await r.scroll_to(ab)
            await r.hl(ab.locator(".."), 6); await r.move(ab, 600)
        async def s6():
            await r.clear(); await r.click(aba("Lista de sala"), 500); await r.wait(800)
            f = pg.get_by_label("Próximo fato").locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
            await r.scroll_to(f); await r.hl(f, 6)
        async def s7():
            await r.clear(); ab = aba("Avaliação — Operações"); await r.scroll_to(ab); await r.click(ab, 500); await r.wait(800)
            pz = pg.get_by_text("15/04/2027", exact=False).first
            try:
                await r.scroll_to(pz); await r.hl(pz, 6)
            except Exception:
                await r.hl(ab, 6)
        async def s8():
            await r.clear(); await r.click(M("Minhas notas"), 600); await r.wait(800)
            rec = pg.get_by_text("Recuperação", exact=True).first; await r.hl(rec, 6); await r.move(rec, 600)
        async def s9():
            await r.clear(); await r.click(M("Escrituração"), 500); await r.wait(700)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9]

    if VIDEO == "minhas-notas":
        async def s1():
            await r.hl(M("Minhas notas"), 6); await r.move(M("Minhas notas"), 900)
        async def s2():
            await r.clear(); await r.click(M("Minhas notas"), 500); await r.wait(800)
            c = pg.locator("main .cartao").first; await r.hl(c, 6); await r.move(c.locator("h2, strong").first, 600)
        async def s3():
            await r.clear(); row = pg.locator("main table tbody tr").first; await r.hl(row, 4); await r.move(row.locator("td").nth(3), 700)
            await r.wait(1200); await r.move(row.locator("td").last, 500)
        async def s4():
            await r.clear(); m = pg.locator("main table tr", has_text="Média parcial").first; f = pg.locator("main table tr", has_text="Frequência").first
            await r.hl(m, 4); await r.move(m.locator("td").last, 600); await r.wait(1000)
            await r.hl(f, 4); await r.move(f.locator("td").last, 500)
        async def s5():
            await r.clear(); t = pg.locator("main p.suave").first; await r.hl(t, 6); await r.move(t, 700)
            await r.wait(2000); await r.clear(); s = pg.get_by_text("Na média", exact=True).first; await r.hl(s, 6)
        async def s6():
            await r.clear(); await r.hl(M("Suporte"), 6); await r.move(M("Suporte"), 900)
        return [s1, s2, s3, s4, s5, s6]

    if VIDEO == "suporte":
        async def s1():
            await r.hl(M("Suporte"), 6); await r.move(M("Suporte"), 900)
        async def s2():
            await r.clear(); await r.click(M("Suporte"), 500); await r.wait(800)
            c = pg.locator("#ch-cat"); await r.hl(c, 6); await r.move(c, 600)
            opts = await pg.eval_on_selector_all("#ch-cat option", "l => l.map(o => o.value)")
            if len(opts) > 1: await pg.select_option("#ch-cat", opts[1])
        async def s3():
            await r.clear(); rd = pg.locator('input[name="ch-destino"]')
            await r.hl(rd.first.locator("xpath=ancestor::*[2]"), 6); await r.click(rd.first, 500); await r.wait(1500)
            await r.move(rd.nth(1), 600); await r.wait(800); await r.move(rd.first, 400)
        async def s4():
            await r.clear(); i = pg.locator("#ch-rel"); await r.hl(i, 6); await r.type_(i, "Módulo 05, aba DRE", 45)
        async def s5():
            await r.clear(); a = pg.locator("#ch-ass"); await r.click(a, 300, 50); await a.fill("Dúvida na DRE")
            m = pg.locator("#ch-msg"); await r.click(m, 300, 50); await m.fill("Professor, a Receita Líquida ficou diferente. Pode conferir?")
            b = pg.get_by_role("button", name="Enviar chamado"); await r.hl(b, 6); await r.click(b, 500)
        async def s6():
            await r.clear(); await r.wait(800); await pg.mouse.wheel(0, 600); await r.wait(800)
        async def s7():
            await r.clear(); t = pg.locator("main button", has_text="Aguardando resposta").first
            try:
                await t.scroll_into_view_if_needed(timeout=3000); await r.hl(t.locator(".."), 6)
            except Exception:
                pass
        async def s8():
            await r.clear(); await topo(); await r.wait(500)
        return [s1, s2, s3, s4, s5, s6, s7, s8]


asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, extra_ls=VISTOS))
