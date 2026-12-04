# Vídeos da trilha da CB (aluno). Uso: rec_trilha.py <video> <saida> <duracoes.json>
# video = minha-empresa | parametrizacao | saldos-iniciais | lancamentos | relatorios | questionarios
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO, OUT, DUR = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
ESTADO = {"minha-empresa": "e-base.json", "parametrizacao": "e-cadastro.json", "saldos-iniciais": "estado.json",
          "lancamentos": "estado-saldos.json", "relatorios": "e-lancado.json", "questionarios": "e-quest.json"}[VIDEO]
SEED = json.load(open(os.path.join(HERE, ESTADO)))
VISTOS = None
if VIDEO == "relatorios":
    VISTOS = {f"ctc-fluxo-AL1-{e}": "1" for e in ["razao", "estoque", "balancete", "dre", "are", "dlpa", "balanco", "lancamentos", "saldos"]}


def menu(pg, t):
    return pg.locator("nav.menu").get_by_text(t, exact=True).first


async def preparar(r):
    await r.pg.goto(URL + "#inicio")
    await r.pg.reload()
    await r.wait(1800)
    if VIDEO in ("saldos-iniciais", "lancamentos", "relatorios"):
        await r.pg.goto(URL + "#escrituracao")
        await r.wait(1500)
        if VIDEO == "lancamentos":
            # o quadro já visto (abre sozinho só na primeira vez; aqui o foco é o formulário)
            pass


def segs(r):
    pg = r.pg
    M = lambda t: menu(pg, t)
    aba = lambda t: pg.locator("main button", has_text=t).filter(has_text=t).first

    if VIDEO == "minha-empresa":
        async def s1():
            await r.hl(M("Minha empresa"), 6); await r.move(M("Minha empresa"), 900)
        async def s2():
            await r.clear(); await r.click(M("Minha empresa"), 500); await r.wait(900)
            nome = pg.locator("form.cartao h2, form.cartao strong").first
            await r.hl(pg.locator("form.cartao").first, 6)
        async def s3():
            await r.clear(); q = pg.get_by_text("Como funciona esta etapa", exact=False).first
            await r.hl(q.locator("xpath=ancestor::section[1]"), 6); await r.move(q, 700)
        async def s4():
            await r.clear()
            for sel in ["#rs-demo_2027001", "#nf-demo_2027001"]:
                await r.hl(pg.locator(sel), 6); await r.move(pg.locator(sel), 500); await r.wait(900)
        async def s5():
            await r.hl(pg.locator("#cnpj-demo_2027001"), 6); await r.move(pg.get_by_role("button", name="Gerar"), 700)
        async def s6():
            await r.clear(); await r.hl(pg.locator("#ramo-demo_2027001"), 6)
            await r.type_(pg.locator("#ramo-demo_2027001"), "Loja de materiais de escritório", 45)
        async def s7():
            await r.hl(pg.locator("#mun-demo_2027001").locator("xpath=../.."), 6)
            await r.move(pg.locator("#uf-demo_2027001"), 600)
        async def s8():
            await r.clear(); c = pg.locator("#cap-demo_2027001"); await r.hl(c, 6)
            await r.click(c, 500); await c.fill(""); await c.press_sequentially("50000", delay=160)
        async def s9():
            await r.clear(); b = pg.get_by_role("button", name="Salvar cadastro")
            await r.hl(b, 6); await r.click(b, 700); await r.wait(800); await r.clear()
            await r.hl(pg.get_by_text("Cadastro completo", exact=True).first, 6)
        async def s10():
            await r.clear()
            await r.hl(M("Parametrização"), 6); await r.move(M("Parametrização"), 600); await r.wait(1300)
            await r.hl(M("Escrituração"), 6); await r.move(M("Escrituração"), 600)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

    if VIDEO == "parametrizacao":
        bt = lambda t: pg.locator("main button", has_text=t).first
        async def s1():
            await r.hl(M("Parametrização"), 6); await r.move(M("Parametrização"), 900)
        async def s2():
            await r.clear(); await r.click(M("Parametrização"), 500); await r.wait(900)
            q = pg.get_by_text("Como funciona esta etapa", exact=False).first
            await r.hl(q.locator("xpath=ancestor::section[1]"), 6)
        async def s3():
            await r.clear(); a = pg.locator("#p-contabil-exercicioInicio")
            await r.scroll_to(a); await r.hl(a.locator("xpath=../.."), 6); await r.move(a, 600)
        async def s4():
            await r.clear(); await r.scroll_to(bt("Competência"))
            await r.hl(bt("Competência").locator(".."), 6); await r.click(bt("Competência"), 600)
        async def s5():
            await r.clear(); await r.hl(bt("Permanente").locator(".."), 6); await r.click(bt("Permanente"), 600)
        async def s6():
            await r.clear(); await r.scroll_to(bt("PEPS")); await r.hl(bt("PEPS").locator(".."), 6)
            await r.move(bt("Média Ponderada"), 500); await r.wait(500); await r.click(bt("PEPS"), 500)
        async def s7():
            await r.clear(); await r.hl(bt("Mensal").locator(".."), 6); await r.click(bt("Mensal"), 600)
        async def s8():
            await r.clear(); c = pg.locator("#p-contabil-contadorCrc"); await r.scroll_to(c)
            await r.hl(pg.locator("#p-contabil-contadorNome"), 6); await r.wait(600)
            await r.hl(c, 6); await r.type_(c, "SC-012345/O", 70)
        async def s9():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(900)
            lg = pg.get_by_text("o professor faz", exact=True).first
            await r.hl(lg, 6); await r.move(lg, 700)
        async def s10():
            await r.clear(); b = pg.get_by_role("button", name="Confirmar parametrização Contábil")
            await r.scroll_to(b); await r.hl(b, 6); await r.click(b, 700); await r.wait(700)
            try:
                ok = pg.get_by_role("button", name="Confirmar", exact=True)
                if await ok.count(): await r.click(ok.first, 400)
            except Exception:
                pass
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

    if VIDEO == "saldos-iniciais":
        inp = lambda a: pg.locator(f'input[aria-label="{a}"]')
        async def s1():
            await r.hl(pg.locator("main .cartao").first, 6); await r.move(pg.locator("main .cartao").first, 800)
        async def s2():
            await r.clear(); await r.hl(aba("Saldos iniciais"), 6); await r.click(aba("Saldos iniciais"), 500)
        async def s3():
            await r.clear(); c = inp("Capital Subscrito — saldo credor"); await r.scroll_to(c)
            await r.hl(c.locator("xpath=ancestor::tr[1]"), 4); await r.move(c, 800)
        async def s4():
            await r.clear(); await r.hl(inp("Caixa Geral — saldo devedor").locator("xpath=ancestor::tr[1]"), 4); await r.wait(1500)
            await r.hl(inp("Banco X — saldo devedor").locator("xpath=ancestor::tr[1]"), 4)
        async def s5():
            await r.clear(); await r.type_(inp("Caixa Geral — saldo devedor"), "10000", 140)
            await r.type_(inp("Banco X — saldo devedor"), "40000", 140)
        async def s6():
            b = pg.get_by_label("Buscar conta"); await r.scroll_to(b); await r.hl(b, 6); await r.move(b, 600)
        async def s7():
            await r.clear(); s = pg.get_by_role("button", name="Salvar saldos iniciais")
            await r.scroll_to(s); tot = s.locator("xpath=..")
            await r.hl(tot, 6); await r.move(s, 700)
        async def s8():
            s = pg.get_by_role("button", name="Salvar saldos iniciais"); await r.clear(); await r.hl(s, 6); await r.click(s, 700); await r.wait(600)
        async def s9():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})"); await r.wait(700)
            for t in ["Razão por conta", "Balancete", "Balanço Patrimonial"]:
                await r.hl(aba(t), 5); await r.move(aba(t), 450); await r.wait(500)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9]

    if VIDEO == "lancamentos":
        async def s1():
            await r.hl(pg.locator("main .cartao").first, 6); await r.move(pg.locator("main .cartao").first, 700)
        async def s2():
            await r.clear(); await r.hl(aba("Lançamentos"), 6); await r.click(aba("Lançamentos"), 500)
        async def s3():
            await r.clear(); f = pg.get_by_text("Fato contábil", exact=False).first.locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
            await r.scroll_to(f); await r.hl(f, 6); await r.move(f, 700)
        async def s4():
            await r.clear(); t = pg.locator("#l-tipo"); await r.scroll_to(t); await r.hl(t, 6); await r.move(t, 500)
            await pg.select_option("#l-tipo", "Compra de mercadorias")
            await r.type_(pg.locator("#l-hist"), "Compra de mercadorias à vista", 35)
        async def s5():
            await r.clear(); l0 = pg.locator("#l-dc-0").locator("xpath=ancestor::div[contains(@style,'border-left')][1]")
            await r.hl(pg.locator("#l-conta-0").locator("xpath=../.."), 4); await r.move(pg.locator("#l-conta-0"), 600)
        async def s6():
            await r.clear(); c = pg.locator("#l-conta-0"); await r.type_(c, "1.1.3.01", 110); await pg.keyboard.press("Tab")
        async def s7():
            await r.hl(pg.locator("#l-qtd-0"), 5); await r.type_(pg.locator("#l-qtd-0"), "100", 180)
            await r.hl(pg.locator("#l-unit-0"), 5); await r.type_(pg.locator("#l-unit-0"), "20", 180)
        async def s8():
            await r.clear(); c = pg.locator("#l-conta-1"); await r.type_(c, "1.1.1.01", 90); await pg.keyboard.press("Tab")
            await r.type_(pg.locator("#l-valor-1"), "2000", 120)
            await r.hl(pg.get_by_role("button", name="+ Débito", exact=True).locator(".."), 6)
        async def s9():
            await r.clear(); b = pg.get_by_role("button", name="Lançar", exact=True); await r.click(b, 600); await r.wait(900)
            ok = pg.get_by_text("Fato 1 lançado", exact=False).first
            await r.scroll_to(ok); await r.hl(ok, 6)
        async def s10():
            await r.clear(); f = pg.get_by_text("Fato contábil", exact=False).first.locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
            await r.scroll_to(f); await r.hl(f, 6); await r.move(f, 600)
        async def s11():
            await r.clear(); d = pg.get_by_text("Livro Diário", exact=False).last
            await r.scroll_to(d); await r.wait(300); cb = pg.get_by_role("button", name="Corrigir").first
            await r.hl(cb, 6); await r.move(cb, 700)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]

    if VIDEO == "relatorios":
        async def s1():
            await r.hl(pg.locator("main .abas, main [role=tablist]").first if await pg.locator("main .abas, main [role=tablist]").count() else aba("Razão por conta"), 6)
            await r.move(aba("Razão por conta"), 700)
        async def s2():
            await r.clear(); await r.click(aba("Razão por conta"), 450); await r.wait(500)
            sel = pg.locator("#razao-conta"); await r.hl(sel, 6); await r.move(sel, 500)
            await pg.select_option("#razao-conta", index=1); await r.wait(600)
            raz = pg.locator("main").get_by_text("Saldo inicial", exact=False).first
            await r.scroll_to(raz); await r.clear(); await r.move(raz, 600)
        async def s3():
            await pg.evaluate("window.scrollTo({top: 0})"); await r.click(aba("Controle de estoque"), 450); await r.wait(600)
            k = pg.locator("main").get_by_text("Controle de estoque", exact=True).last.locator("xpath=ancestor::*[contains(@class,'cartao')][1]")
            await r.scroll_to(k); await pg.mouse.wheel(0, 300); await r.wait(600)
        async def s4():
            await pg.evaluate("window.scrollTo({top: 0})"); await r.click(aba("Balancete"), 450); await r.wait(600)
            t = pg.get_by_text("Fechado: débitos = créditos", exact=False).first
            await r.scroll_to(t); await r.hl(t, 6); await r.move(t, 600)
        async def s5():
            await r.clear(); await pg.mouse.wheel(0, 250); await r.wait(500)
            row = pg.locator("main table tbody tr").nth(1); await r.hl(row, 4); await r.move(row, 600)
        async def s6():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0})"); await r.click(aba("DRE"), 450); await r.wait(600)
            i = pg.locator('input[aria-label="Valor — Receita Bruta de Vendas e Serviços"]'); await r.scroll_to(i)
            await r.hl(i.locator("xpath=ancestor::*[contains(@class,'cartao')][1]"), 6); await r.type_(i, "3000", 150)
        async def s7():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0})"); await r.click(aba("Encerramento (ARE)"), 450); await r.wait(600)
            s = pg.locator('select[aria-label^="Lado do encerramento de 4.1.1.01"]'); await r.scroll_to(s)
            await r.hl(s.locator("xpath=ancestor::*[contains(@class,'cartao')][1]"), 6); await r.move(s, 600)
            await r.wait(900); await r.move(pg.locator("#are-transf"), 600)
        async def s8():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0})"); await r.wait(300)
            await r.hl(aba("DLPA"), 5); await r.move(aba("DLPA"), 500); await r.wait(600)
            await r.hl(aba("Balanço Patrimonial"), 5); await r.move(aba("Balanço Patrimonial"), 500)
        async def s9():
            await r.clear(); await r.click(aba("Balanço Patrimonial"), 400); await r.wait(600)
            t = pg.get_by_text("Ativo = Passivo + Patrimônio Líquido", exact=False).first
            await r.scroll_to(t); await r.hl(t, 6); await r.move(t, 600)
        async def s10():
            await r.clear(); await pg.evaluate("window.scrollTo({top: 0})"); await r.wait(300)
            await r.hl(aba("Lançamentos"), 6); await r.move(aba("Lançamentos"), 700)
        return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

    if VIDEO == "questionarios":
        async def s1():
            await r.hl(M("Questionários"), 6); await r.move(M("Questionários"), 800)
        async def s2():
            await r.clear(); await r.click(M("Questionários"), 500); await r.wait(900)
            t = pg.locator("main table").first; await r.scroll_to(t); await r.hl(t, 6)
        async def s3():
            await r.clear(); await r.click(pg.get_by_role("button", name="Responder").first, 600); await r.wait(900)
            q = pg.locator('[role="radiogroup"]').first; await r.scroll_to(q); await r.hl(q, 6)
        async def s4():
            await r.clear()
            for i in range(3):
                g = pg.locator('[role="radiogroup"]').nth(i); op = g.locator("label").nth(1 if i != 1 else 0)
                await r.scroll_to(op); await r.click(op, 450, 100)
        async def s5():
            b = pg.get_by_role("button", name="Enviar e ver a correção"); await r.scroll_to(b); await r.hl(b, 6); await r.click(b, 600)
            await r.wait(900); await r.clear(); res = pg.get_by_text("Resultado:", exact=False).first
            await r.scroll_to(res); await r.hl(res.locator(".."), 6)
        async def s6():
            await r.clear(); await r.click(pg.get_by_role("button", name="← Questionários"), 500); await r.wait(900)
            av = pg.get_by_text("Avaliação — Módulos 01 a 03", exact=False).first.locator("xpath=ancestor::tr[1]")
            await r.hl(av, 4); await r.move(av, 700)
        async def s7():
            await r.clear(); sel = pg.locator("main table tbody tr").nth(1).locator(".selo").first
            await r.hl(sel, 6); await r.move(sel, 600)
        async def s8():
            await r.clear(); await r.click(M("Minhas notas"), 600); await r.wait(800)
            c = pg.locator("main .cartao").first; await r.hl(c, 6)
        return [s1, s2, s3, s4, s5, s6, s7, s8]


asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, extra_ls=VISTOS))
