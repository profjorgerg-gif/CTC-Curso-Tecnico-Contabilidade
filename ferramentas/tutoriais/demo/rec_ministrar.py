# Vídeo "Como ministrar" (só professor): passa os slides do módulo conforme as falas.
# Uso: rec_ministrar.py <saida> <duracoes.json> <modulo 1..12> "<mapa>"   mapa: "1;1;2,3;4" (slides por fala)
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR, MOD, MAPA = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3]), sys.argv[4]
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
FALAS = [[int(x) for x in f.split(",")] for f in MAPA.split(";")]
atual = [1]

async def preparar(r):
    await r.pg.goto(URL + "#guia/slides"); await r.pg.reload(); await r.wait(2000)
    await r.pg.locator("main tbody tr").nth(MOD - 1).get_by_role("button", name="Abrir").click(); await r.wait(800)
    await r.pg.locator(".slide-palco").scroll_into_view_if_needed()
    await r.pg.evaluate("window.scrollTo(0, document.querySelector('.slide-palco').getBoundingClientRect().top + window.scrollY - 70)")
    await r.wait(500)

def segs(r):
    pg = r.pg
    async def ir_para(k):
        while atual[0] != k:
            await pg.keyboard.press("ArrowRight" if k > atual[0] else "ArrowLeft")
            atual[0] += 1 if k > atual[0] else -1
            await r.wait(120)
    def fala(i):
        async def f():
            alvos = FALAS[i]; d = DUR[i]
            for j, k in enumerate(alvos):
                await ir_para(k)
                if j < len(alvos) - 1: await r.wait(max(800, d * 1000 / len(alvos) - 300))
        return f
    return [fala(i) for i in range(len(FALAS))]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
