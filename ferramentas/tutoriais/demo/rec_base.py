# Base dos robôs de gravação dos tutoriais do CTC (adaptado do kit rec_video1.py).
import asyncio, json, os, time, subprocess, shutil
from playwright.async_api import async_playwright

KIT = os.environ["KIT_DIR"]
OVERLAY = os.path.join(KIT, "bot", "overlay.js")
URL = "http://localhost:5173/"
DISPLAY = os.environ.get("DISPLAY", ":99")
GAP = 0.7


def log(*a):
    print(*a, flush=True)


class Robo:
    def __init__(self, pg):
        self.pg = pg

    async def center(self, loc):
        await loc.scroll_into_view_if_needed()
        bb = await loc.bounding_box()
        return bb, bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2

    async def move(self, loc, ms=750):
        bb, x, y = await self.center(loc)
        await self.pg.evaluate(f"__move({x},{y},{ms})")
        await self.pg.wait_for_timeout(ms)
        return bb

    async def click(self, loc, ms=750, pause=250):
        bb, x, y = await self.center(loc)
        await self.pg.evaluate(f"__move({x},{y},{ms})")
        await self.pg.wait_for_timeout(ms + pause)
        await self.pg.evaluate(f"__ripple({x},{y})")
        await loc.click()
        await self.pg.mouse.move(1275, 5)

    async def hl(self, loc, pad=8):
        bb = (await self.center(loc))[0]
        await self.pg.evaluate(f"__hl({bb['x']-pad},{bb['y']-pad},{bb['width']+2*pad},{bb['height']+2*pad})")

    async def clear(self):
        await self.pg.evaluate("__hlClear()")

    async def type_(self, loc, txt, delay=140):
        await self.click(loc)
        await loc.press_sequentially(txt, delay=delay)

    async def wait(self, ms):
        await self.pg.wait_for_timeout(ms)

    async def scroll_to(self, loc, ms=900):
        await self.pg.evaluate("""([el, ms]) => { const r = el.getBoundingClientRect(); window.scrollBy({ top: r.top - 140, behavior: 'smooth' }); }""", [await loc.element_handle(), ms])
        await self.pg.wait_for_timeout(ms)

    def T(self, t, exact=True):
        return self.pg.get_by_text(t, exact=exact).locator("visible=true").first


async def gravar(out, dur, seed, preparar, segs_fn, cookie_confirmado=True, logado=True, extra_ls=None, usuario=None):
    os.makedirs(out, exist_ok=True)
    prof = os.path.join(out, "perfil_chrome")
    shutil.rmtree(prof, ignore_errors=True)
    os.makedirs(os.path.join(prof, "Default"), exist_ok=True)
    json.dump({"translate": {"enabled": False}, "intl": {"accept_languages": "pt-BR,pt"},
               "translate_blocked_languages": ["pt", "pt-BR"]}, open(os.path.join(prof, "Default", "Preferences"), "w"))
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(
            prof, headless=False, no_viewport=True, locale="pt-BR",
            args=["--kiosk", "--force-device-scale-factor=1.5", "--window-size=1280,720", "--window-position=0,0",
                  "--no-first-run", "--disable-sync", "--disable-background-networking", "--disable-component-update",
                  "--disable-features=Translate,TranslateUI,OptimizationHints,MediaRouter", "--lang=pt-BR",
                  "--hide-scrollbars", "--disable-infobars"])
        await ctx.add_init_script(path=OVERLAY)
        pg = ctx.pages[0]
        pg.set_default_timeout(12000)
        await pg.goto(URL)
        await pg.evaluate("""([d, logado, ck, uu]) => {
            localStorage.clear(); localStorage.setItem('mockdb', JSON.stringify(d));
            const u = uu || { uid: 'AL1', email: 'ana.demo@gmail.com', displayName: 'Ana Clara Souza' };
            localStorage.setItem('mockpopup', JSON.stringify(u));
            if (logado) localStorage.setItem('mockuser', JSON.stringify(u));
            if (ck) document.cookie = `ctc-confirmado-${u.uid}=${Date.now() + 3600e3}; path=/`;
        }""", [seed, logado, cookie_confirmado, usuario])
        if extra_ls:
            await pg.evaluate("d => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); }", extra_ls)
        r = Robo(pg)
        await preparar(r)
        await pg.evaluate("__blackOn()")
        segs = segs_fn(r)
        assert len(segs) == len(dur), (len(segs), len(dur))
        raw = os.path.join(out, "tela.mkv")
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "x11grab", "-draw_mouse", "0",
                               "-video_size", "1920x1080", "-framerate", "30", "-i", DISPLAY,
                               "-c:v", "libx264", "-preset", "ultrafast", "-crf", "12", "-pix_fmt", "yuv420p", raw],
                              stdin=subprocess.PIPE)
        await asyncio.sleep(2.5)
        await pg.evaluate("__blackOff()")
        t0 = time.time()
        linha = []
        for i, seg in enumerate(segs):
            ini = time.time() - t0
            log(f"fala {i+1} começa em {ini:.2f}s (áudio {dur[i]:.2f}s)")
            try:
                await seg()
            except Exception:
                await pg.screenshot(path=os.path.join(out, f"erro_fala{i+1}.png"))
                ff.communicate(b"q")
                raise
            gasto = time.time() - t0 - ini
            resto = ini + dur[i] + GAP - (time.time() - t0)
            if resto > 0:
                await asyncio.sleep(resto)
            linha.append({"fala": i + 1, "inicio": round(ini, 3), "fim": round(time.time() - t0, 3), "acoes": round(gasto, 2)})
            if gasto > dur[i] + GAP:
                log(f"  atenção: ações levaram {gasto:.2f}s (mais que o áudio)")
        await asyncio.sleep(2.0)
        ff.communicate(b"q")
        json.dump({"segmentos": linha, "duracoes": dur}, open(os.path.join(out, "linha_do_tempo.json"), "w"), indent=1)
        await ctx.close()
        log("gravação concluída")
