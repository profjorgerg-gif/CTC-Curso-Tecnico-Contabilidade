# Vídeo-aula de conteúdo (aluno): slides do módulo em tela cheia, conforme as falas.
# Uso: rec_aula.py <saida> <duracoes.json> <modulo 1..12> "<mapa>" "<revelar>"
#   mapa: "1;2;3,4" (slides por fala); revelar: frações (0-1) por fala em que o destaque aparece, ex. "0.6;0.7" ("-" = padrão 0.55)
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR, MOD, MAPA = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3]), sys.argv[4]
REV = [float(x) if x not in ("", "-") else 0.55 for x in (sys.argv[5].split(";") if len(sys.argv) > 5 else [])]
SEED = json.load(open(os.path.join(HERE, "e-prof.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}
FALAS = [[int(x) for x in f.split(",")] for f in MAPA.split(";")]
atual = [1]
MARGEM = os.environ.get("AULA_MARGEM") == "1"  # deixa a faixa da legenda livre (tabelas que vão até o pé do slide)
CSS = """
.slide-palco{position:fixed!important;inset:0;z-index:2147483000;max-width:none!important;display:flex;align-items:center;justify-content:center;background:#0b1312!important}
.slide-palco .slide{width:min(100vw,177.78vh)!important;border:none!important;border-radius:0!important;cursor:default}
.slide-palco .slide-numero{display:none}
#__cur{display:none!important}
.slide-destaque{transition:opacity .7s ease, transform .7s ease}
body.aula-oculto .slide-destaque{opacity:0;transform:translateY(1.2cqw)}
/* aula do aluno: no encaminhamento, só a coluna do aluno */
.slide-encaminhamento .slide-colunas > div:nth-child(2), .slide-encaminhamento .slide-tipo, .slide-encaminhamento > .slide-destaque{display:none!important}
.slide-encaminhamento .slide-colunas{grid-template-columns:1fr!important}
.slide-encaminhamento h4{font-size:0!important}
.slide-encaminhamento h4::after{content:"Agora é com você";font-size:2.4cqw}
"""

CSS_MARGEM = """
.slide-palco{align-items:flex-start!important;padding-top:6px}
.slide-palco .slide{width:min(100vw,calc((100vh - 74px) * 16 / 9))!important}
"""

async def preparar(r):
    await r.pg.goto(URL + "#guia/slides"); await r.pg.reload(); await r.wait(2000)
    await r.pg.locator("main tbody tr").nth(MOD - 1).get_by_role("button", name="Abrir").click(); await r.wait(800)
    await r.pg.add_style_tag(content=CSS + (CSS_MARGEM if MARGEM else ""))
    await r.pg.mouse.move(1279, 719)
    await r.wait(600)

def segs(r):
    pg = r.pg
    async def ir_para(k):
        while atual[0] != k:
            await pg.keyboard.press("ArrowRight" if k > atual[0] else "ArrowLeft")
            atual[0] += 1 if k > atual[0] else -1
            await r.wait(60)
    def fala(i):
        async def f():
            alvos = FALAS[i]; d = DUR[i]; parte = d / len(alvos)
            fr = REV[i] if i < len(REV) else 0.55
            for j, k in enumerate(alvos):
                mudou = atual[0] != k
                if mudou: await pg.evaluate("document.body.classList.add('aula-oculto')")
                await ir_para(k)
                tem = await pg.locator(".slide-palco .slide-destaque").locator("visible=true").count()
                if tem and mudou:
                    await r.wait(max(300, parte * fr * 1000))
                    await pg.evaluate("document.body.classList.remove('aula-oculto')")
                    if j < len(alvos) - 1: await r.wait(max(500, parte * (1 - fr) * 1000 - 300))
                else:
                    await pg.evaluate("document.body.classList.remove('aula-oculto')")
                    if j < len(alvos) - 1: await r.wait(max(800, parte * 1000 - 300))
        return f
    return [fala(i) for i in range(len(FALAS))]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
