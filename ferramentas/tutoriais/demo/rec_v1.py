# Vídeo "Comece aqui: o CTC em 3 minutos" (aluno). Uso: rec_v1.py <saida> <duracoes.json>
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "estado.json")))


async def preparar(r):
    await r.pg.reload()
    await r.wait(2000)


def segs(r):
    pg = r.pg
    menu = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first

    async def s1():  # tela de entrada
        await r.wait(500)
        await r.hl(pg.locator(".login-simbolo"), 10)
        await r.move(pg.locator(".login-simbolo"), 1400)
        await r.wait(1500)
        await r.hl(pg.locator(".login-titulo h1"), 8)
        await r.move(pg.locator(".login-titulo h1"), 900)

    async def s2():  # três pilares
        pil = pg.locator(".login-pilares li")
        for i in range(3):
            await r.hl(pil.nth(i), 6)
            await r.move(pil.nth(i), 600)
            await r.wait(2100)
        await r.clear()

    async def s3():  # entra e mostra a empresa (Escrituração mostra o nome da empresa)
        await r.click(r.T("Aluno(a)"), 600)
        await r.wait(300)
        await r.click(pg.locator(".login-botao"), 600)
        await pg.get_by_text("Trilha do curso").wait_for()
        await r.wait(600)
        await r.hl(pg.locator(".topo .pequeno.suave").first, 6)
        await r.move(pg.locator(".topo .pequeno.suave").first, 900)

    async def s4():  # trilha
        await r.clear()
        cb = pg.locator(".trilha > *").first
        await r.hl(cb, 6)
        await r.move(cb, 900)
        await r.wait(2500)
        await r.clear()
        await r.move(pg.locator(".trilha > *").nth(3), 900)
        await r.move(pg.locator(".trilha > *").nth(9), 900)

    async def s5():  # Minhas disciplinas -> CB -> módulo 1
        await r.click(menu("Minhas disciplinas"), 600)
        await r.wait(400)
        await r.click(pg.get_by_role("button", name="Abrir").first, 600)
        await r.wait(500)
        est = pg.get_by_role("button", name="Estudar").first
        await r.scroll_to(est)
        await r.click(est, 600)
        await r.wait(500)
        va = pg.locator('section[aria-label="Vídeo-aulas"]')
        await r.hl(va, 6)
        await r.move(va, 900)

    async def s6():  # Próximo passo
        await r.clear()
        pp = pg.get_by_role("heading", name="Próximo passo", exact=True)
        await pg.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior: 'smooth'})")
        await r.wait(1600)
        caixa = pp.locator("xpath=ancestor::section[1]")
        await r.hl(caixa, 6)
        await r.move(caixa.get_by_role("button").first, 900)

    async def s7():  # ordem: empresa, parametrização, escrituração
        await r.clear()
        await pg.evaluate("window.scrollTo({top: 0})")
        for t in ["Minha empresa", "Parametrização", "Escrituração"]:
            await r.hl(menu(t), 6)
            await r.move(menu(t), 650)
            await r.wait(1100)
        await r.clear()

    async def s8():  # Minha empresa
        await r.click(menu("Minha empresa"), 600)
        await r.wait(900)
        for sel in ["#rs-demo_2027001", "#nf-demo_2027001", "#ramo-demo_2027001", "#cap-demo_2027001"]:
            await r.hl(pg.locator(sel), 6)
            await r.move(pg.locator(sel), 500)
            await r.wait(500)
        await r.clear()

    async def s9():  # Parametrização
        await r.click(menu("Parametrização"), 600)
        await r.wait(1000)
        peps = pg.locator("main button", has_text="PEPS").first
        linha = peps.locator("xpath=..")
        await r.scroll_to(peps)
        await r.hl(linha, 8)
        await r.move(peps, 800)

    async def s10():  # Escrituração
        await r.clear()
        await r.click(menu("Escrituração"), 500)
        await r.wait(500)
        for t in ["Saldos iniciais", "Lançamentos", "Razão por conta", "Balancete", "DRE", "Balanço Patrimonial"]:
            b = pg.locator("main button", has_text=t).first
            await r.hl(b, 5)
            await r.move(b, 350)
            await r.wait(250)
        await r.clear()

    async def s11():  # Questionários e notas
        await r.click(menu("Questionários"), 600)
        await r.wait(1600)
        await r.click(menu("Minhas notas"), 600)
        await r.wait(900)
        card = pg.locator("main .cartao").first
        await r.hl(card, 6)
        await r.move(card, 700)

    async def s12():  # botão do tutorial e Ajuda
        await r.clear()
        await pg.evaluate("window.scrollTo({top: 0})")
        await r.wait(300)
        bt = pg.locator(".topo .botao-tutorial")
        await r.hl(bt, 6)
        await r.click(bt, 800)
        await r.wait(2600)
        await r.click(pg.get_by_role("button", name="Fechar ✕"), 600)
        await r.clear()
        await r.click(menu("Ajuda"), 600)
        await r.wait(700)
        await r.hl(pg.locator(".tut-lista").first, 6)

    async def s13():  # Suporte
        await r.clear()
        await r.click(menu("Suporte"), 600)
        await r.wait(900)
        f = pg.locator("main .cartao").first
        await r.hl(f, 6)
        await r.move(f, 700)

    async def s14():  # volta ao Início
        await r.clear()
        await r.click(menu("Início"), 600)
        await r.wait(800)
        c = pg.locator(".tut-comece")
        await r.hl(c, 6)
        await r.move(c.get_by_role("button").nth(1), 900)

    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14]


asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=False))
