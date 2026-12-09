# Tutorial do professor: Mesa (janelas lado a lado).
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rec_base import gravar, URL
HERE = os.path.dirname(os.path.abspath(__file__))
OUT, DUR = sys.argv[1], json.load(open(sys.argv[2]))
SEED = json.load(open(os.path.join(HERE, "e-prof-sup.json")))
PROF = {"uid": "PROFD", "email": "prof.demo@gmail.com", "displayName": "Prof. Demonstração"}

async def preparar(r):
    await r.pg.goto(URL + "#inicio"); await r.pg.reload(); await r.wait(2000)

def segs(r):
    pg = r.pg
    mn = lambda t: pg.locator(".mesa-mn > button", has_text=t).first
    dd = lambda t: pg.locator(".mesa-mn.open .mesa-dd button", has_text=t).first
    win = lambda t: pg.locator(".mesa-win", has=pg.locator(".mesa-wt .tt", has_text=t)).first
    tit = lambda t: win(t).locator(".mesa-wt .tt")
    async def abrir(grupo, item):
        await r.click(mn(grupo), 500); await r.wait(400); await r.click(dd(item), 450); await r.wait(1000)
    async def arrasta(loc, dx, dy, ms=900):
        bb, x, y = await r.center(loc)
        await pg.evaluate(f"__move({x},{y},500)"); await r.wait(600)
        await pg.mouse.move(x, y); await pg.mouse.down()
        passos = 18
        for i in range(1, passos + 1):
            nx, ny = x + dx * i / passos, y + dy * i / passos
            await pg.mouse.move(nx, ny); await pg.evaluate(f"__move({nx},{ny},0)"); await r.wait(ms / passos)
        await pg.mouse.up(); await r.wait(500)
    async def s1():
        b = pg.locator(".topo").get_by_role("button", name="Mesa"); await r.hl(b, 6); await r.move(b, 1200)
    async def s2():
        await r.clear(); await r.click(pg.locator(".topo").get_by_role("button", name="Mesa"), 500); await r.wait(1500)
        await r.hl(pg.locator(".mesa-bar").first, 4); await r.wait(2200); await r.clear()
        await r.hl(pg.locator(".mesa-task").first, 4)
    async def s3():
        await r.clear(); await abrir("Hoje", "Dashboard da turma"); await abrir("Hoje", "Suporte")
    async def s4():
        await arrasta(tit("Suporte"), -260, 90); await r.wait(500)
        await arrasta(tit("Suporte"), 1200, 0, 1100); await r.wait(900)
        bb, x, y = await r.center(tit("Dashboard da turma")); await arrasta(tit("Dashboard da turma"), 3 - x, 0, 900); await r.wait(700)
        await r.move(win("Suporte").get_by_role("button", name="Encaixar à esquerda"), 500); await r.wait(300); await r.move(win("Suporte").get_by_role("button", name="Encaixar à direita"), 400)
    async def s5():
        t = tit("Dashboard da turma"); bb, x, y = await r.center(t)
        await pg.evaluate(f"__move({x},{y},500)"); await r.wait(700); await pg.evaluate(f"__ripple({x},{y})"); await t.dblclick(); await r.wait(1500)
        await pg.evaluate(f"__ripple({x},{y})"); await t.dblclick(); await r.wait(800)
        await r.move(win("Suporte").get_by_role("button", name="Minimizar"), 500); await r.wait(300); await r.move(win("Suporte").get_by_role("button", name="Fechar"), 400)
    async def s6():
        await r.click(pg.locator(".mesa-task button", has_text="Cascata").first, 500); await r.wait(1500)
        await r.click(pg.locator(".mesa-task button", has_text="Lado a lado").first, 500); await r.wait(1000)
    async def s7():
        await r.hl(win("Dashboard da turma"), 4); await r.wait(2000); await r.clear(); await r.hl(win("Suporte"), 4)
    async def s8():
        await r.clear(); b = pg.locator(".mesa-bar").get_by_role("button", name="☰ Menu lateral").first; await r.hl(b, 5); await r.move(b, 600); await r.wait(300); await r.clear(); await r.click(b, 200); await r.wait(1200)
    async def s9():
        await r.clear(); await r.hl(pg.locator(".topo").get_by_role("button", name="Mesa"), 6); await r.move(pg.locator(".topo").get_by_role("button", name="Mesa"), 700)
    async def s10():
        await r.clear(); await r.hl(pg.locator("main h1").first, 8)
    return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]

asyncio.run(gravar(OUT, DUR, SEED, preparar, segs, cookie_confirmado=True, logado=True, usuario=PROF))
