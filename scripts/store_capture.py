"""Capture phone screenshots of the app for the Play listing -> store/raw/ (dev server on :5190 must be running).

    python scripts/store_capture.py

Uses headless Edge and the CDP helper from the Guardian Angel video tools, like Guardian English's listing.
A sample child profile is seeded so screens look lived-in.
"""
import asyncio, base64, json, os, subprocess, sys, tempfile, time
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"D:\Stuff\github\cssguardianangel-video\tutorials")
from capture_cdp import CDP  # noqa: E402

BASE = "http://localhost:5191/"  # production build (kids-dist), loads fast
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
TABLET = os.environ.get("GK_DEVICE") == "tablet"
OUT = ROOT / "store" / ("raw_tablet" if TABLET else "raw")
VW, VH, DPR = (800, 1280, 2) if TABLET else (412, 892, 3)


def seed():
    today = date.today()
    days = [str(today - timedelta(days=k)) for k in range(10)]
    prog = {f"abc:{c}": 2 for c in "ABCDEFGHIJKL"}
    prog.update({"life:shoelace": 1, "life:tie": 1, "life:cycle": 1, "life:cross": 1, "time:clock": 3})
    return {
        "profiles": [{
            "id": "p1", "name": "Ayesha", "band": "explorer", "color": "#FFD9A8", "avatar": "kid_girl_2", "gender": "girl", "age": 6,
            "stars": 148, "stickers": ["apple", "ant", "mosque", "body_thumb", "duck", "star", "sun", "moon"],
            "progress": prog, "minutes": {d: 12 for d in days}, "daily": {d: 9 + k for k, d in enumerate(days)}, "created": str(today - timedelta(days=30)),
        }],
        "current": "p1",
        "settings": {"lang": "both", "islamic": True, "sound": False, "music": False, "voice": False, "limitMin": 0, "speechRate": 1,
                     "dailyGoal": 15, "currency": "pkr", "musicVol": 0.22, "calm": True},
        "extraMin": {},
    }


CLICK = """(t, i) => { const el = [...document.querySelectorAll('button')].filter(b => b.innerText.includes(t))[i || 0]; if (el) el.click(); return !!el }"""
SHOTS = [
    ("home", "#/", [f"({CLICK})('Ayesha')"]),
    ("abc", "#/abc", []),
    ("letter", "#/abc/B", []),
    ("qaida", "#/qaida", []),
    ("life", "#/life-skills", []),
    ("drive", "#/life-skills/car_manual", [f"({CLICK})('Drive to school')", "window.scrollTo(0, document.querySelector('.drive-guide').getBoundingClientRect().top + scrollY - 90)"]),
    ("world", "#/world", []),
    ("stories", "#/stories", []),
    ("islamic", "#/islamic", []),
    ("games", "#/games", []),
    ("poems", "#/poems", [f"({CLICK})('Urdu poems')"]),
    ("maths", "#/maths", []),
    ("time", "#/time", []),
    ("stickers", "#/stickers", []),
]


async def main():
    import aiohttp
    OUT.mkdir(parents=True, exist_ok=True)
    port = 9373
    profile = tempfile.mkdtemp(prefix="edge-gk-")
    proc = subprocess.Popen([EDGE, "--headless=new", f"--remote-debugging-port={port}", "--hide-scrollbars", "--force-prefers-reduced-motion",
                             "--autoplay-policy=user-gesture-required", f"--user-data-dir={profile}", "about:blank"])
    only = set(sys.argv[1:])
    try:
        async with aiohttp.ClientSession() as http:
            for _ in range(80):
                try:
                    async with http.get(f"http://127.0.0.1:{port}/json/list") as r:
                        page = next(t for t in await r.json() if t["type"] == "page")
                        break
                except Exception:
                    time.sleep(0.25)
            async with http.ws_connect(page["webSocketDebuggerUrl"], max_msg_size=0) as ws:
                cdp = CDP(ws)
                await cdp.call("Page.enable")
                await cdp.call("Runtime.enable")
                await cdp.call("Emulation.setDeviceMetricsOverride", width=VW, height=VH, deviceScaleFactor=DPR, mobile=True)
                await cdp.call("Page.navigate", url=BASE)
                await asyncio.sleep(5)
                await cdp.js(f"localStorage.setItem('guardian-kids-v1', {json.dumps(json.dumps(seed()))})")
                for name, path, steps in SHOTS:
                    if only and name not in only:
                        continue
                    # hash routes: change the hash and reload, so every screen starts fresh
                    await cdp.js(f"location.hash = {json.dumps(path[1:])}; setTimeout(() => location.reload(), 50); 1")
                    await asyncio.sleep(6)
                    for st in steps:
                        await cdp.js(st)
                        await asyncio.sleep(1.5)
                    await asyncio.sleep(1.5)
                    png = await cdp.call("Page.captureScreenshot", format="png")
                    (OUT / f"{name}.png").write_bytes(base64.b64decode(png["data"]))
                    print(name, flush=True)
    finally:
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1)


if __name__ == "__main__":
    asyncio.run(main())
