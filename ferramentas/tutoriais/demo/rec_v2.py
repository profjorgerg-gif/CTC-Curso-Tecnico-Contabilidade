# Vídeo "Primeiro acesso ao CTC" (aluno). Uso: rec_v2.py <saida> <duracoes.json>
import asyncio, json, os, sys, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "estado.json")))
SEED.pop("usuarios/AL1", None)
SEED["matriculas/2027001"] = {"turmas": ["demo"], "nome": "Ana Clara Souza"}
CARD_W, CARD_H = 400, 560
K = CARD_W / 660
MARK = {"x": 44 * K, "y": 665 * K, "width": 572 * K, "height": 92 * K}


def img(nome):
    return "data:image/png;base64," + base64.b64encode(open(os.path.join(HERE, nome), "rb").read()).decode()


async def preparar(r):
    await r.pg.reload()
    await r.wait(2000)


def segs(r):
    pg = r.pg
    menu = lambda t: pg.locator("nav.menu").get_by_text(t, exact=True).first

    async def card(nome, legenda):
        await pg.evaluate("([s,w,h,m,c]) => __card(s,w,h,m,c)", [img(nome), CARD_W, CARD_H, MARK, legenda])
        await r.wait(500)
        x = await pg.evaluate("(()=>{const r=document.querySelector('#__card .mk').getBoundingClientRect();return [r.x+r.width*0.4,r.y+r.height/2]})()")
        await pg.evaluate(f"__move({x[0]},{x[1]},1000)")

    async def s1():
        await r.wait(500)
        await r.hl(pg.locator(".login-titulo"), 10)
        await r.move(pg.locator(".login-titulo h1"), 1200)

    async def s2():
        await r.clear()
        cx = r.T("Entrar no CTC").locator("xpath=ancestor::*[contains(@class,'cartao') or contains(@class,'login-caixa')][1]")
        await r.hl(r.T("Aluno(a)"), 6)
        await r.click(r.T("Aluno(a)"), 900)

    async def s3():
        await r.clear()
        b = pg.locator(".login-botao")
        await r.hl(b, 6)
        await r.move(b, 900)
        await r.wait(2600)
        await r.clear()
        await r.click(b, 300)

    async def s4():
        inp = pg.locator("#matricula")
        await inp.wait_for()
        await r.wait(500)
        await r.hl(inp, 6)
        await r.type_(inp, "2027001")
        await r.wait(900)
        await r.clear()
        await r.click(pg.get_by_role("button", name="Continuar"), 600)

    async def s5():
        sim = pg.get_by_role("button", name="Sim, sou eu")
        await sim.wait_for()
        await r.wait(300)
        await r.hl(pg.get_by_text("Você é", exact=False).first, 8)
        await r.move(pg.get_by_text("Você é", exact=False).first, 800)
        await r.wait(2200)
        await r.clear()
        await r.click(sim, 600)

    async def s6():
        await pg.get_by_text("Trilha do curso").wait_for()
        await r.wait(400)
        await card("erro-nao-encontrada.png", "Matrícula não encontrada")

    async def s7():
        await pg.evaluate("__cardClear()")
        await r.wait(600)
        await card("erro-outra-conta.png", "Matrícula ligada a outra conta")

    async def s8():
        await pg.evaluate("__cardClear()")
        await r.wait(500)
        await r.click(pg.locator(".topo").get_by_role("button", name="Sair"), 600, 150)
        await r.wait(700)
        try:
            await r.click(r.T("Aluno(a)"), 400, 100)
        except Exception:
            pass
        await r.click(pg.locator(".login-botao"), 500, 100)
        inp = pg.locator("#conf-mat")
        await inp.wait_for()
        await r.hl(inp, 6)
        await r.type_(inp, "2027001", 90)
        await r.clear()
        await r.click(pg.get_by_role("button", name="Entrar"), 500, 100)

    async def s9():
        await pg.get_by_text("Trilha do curso").wait_for()
        await r.wait(500)
        s = pg.locator(".topo").get_by_role("button", name="Sair")
        await r.hl(s, 6)
        await r.move(s, 900)

    async def s10():
        await r.clear()
        await r.click(menu("Minha empresa"), 700)
        await r.wait(900)
        c = pg.locator("#rs-demo_2027001").locator("xpath=ancestor::form[1]")
        await r.hl(c, 6)
        await r.move(pg.locator("#rs-demo_2027001"), 900)

    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]


asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=False, logado=False))
