"""Generate every spoken clip for the app as files, so the app needs no internet or TTS at runtime.

    python scripts/voice.py            # generate missing clips
    python scripts/voice.py --list     # only print how many clips are needed

Collects text from:
  - src/data/*.json   (keys en, ur, say_en, say_ur, title_en, title_ur, moral_en, moral_ur, explain_en, explain_ur)
  - string literals in src/**/*.tsx  (say(['text', 'en']) and { en: '...', ur: '...' })
  - templates the games build at runtime ("Which one starts with A?" ...)
Writes public/voice/<hash>.mp3 and src/data/voice-map.json  ({ en: {text: file}, ur: {text: file} }).
Later, recorded human voices can replace any file with the same name.
"""
import asyncio
import hashlib
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"
OUT = ROOT / "public" / "voice"
MAP = DATA / "voice-map.json"

VOICES = {"en": ("en-US-AnaNeural", "-6%", "+0Hz"), "ur": ("ur-PK-UzmaNeural", "-8%", "+0Hz"),
          "ar": ("ar-SA-HamedNeural", "-18%", "+0Hz")}
UR_FALLBACK = ("ur-IN-GulNeural", "-8%", "+0Hz")
# Exact pronunciations for qaida letter names. Bare letter names have no vowel marks and the
# Urdu engine guesses them wrongly, so they are spoken from a fully phonetic (Devanagari) spelling.
LETTER_VOICE = ("hi-IN-SwaraNeural", "-12%", "+0Hz")
LETTER_SAY = {
    "الف": "अलिफ़", "بے": "बे", "پے": "पे", "تے": "ते", "ٹے": "टे", "ثے": "से", "جیم": "जीम", "چے": "चे",
    "حے": "बड़ी हे", "خے": "ख़े", "دال": "दाल", "ڈال": "डाल", "ذال": "ज़ाल", "رے": "रे", "ڑے": "ड़े", "زے": "ज़े",
    "ژے": "झ़े", "سین": "सीन", "شین": "शीन", "صاد": "स्वाद", "ضاد": "ज़्वाद", "طوئے": "तोए", "ظوئے": "ज़ोए",
    "عین": "ऐन", "غین": "ग़ैन", "فے": "फ़े", "قاف": "क़ाफ़", "کاف": "काफ़", "گاف": "गाफ़", "لام": "लाम", "میم": "मीम",
    "نون": "नून", "واؤ": "वाओ", "چھوٹی ہے": "छोटी हे", "دو چشمی ہے": "दो चश्मी हे", "ہمزہ": "हमज़ा",
    "چھوٹی یے": "छोटी ये", "بڑی یے": "बड़ी ये",
}
VERSION = ""  # change to force regeneration of every clip
KEYS = {
    "en": {"en", "say_en", "title_en", "moral_en", "explain_en", "use_en"},
    "ur": {"ur", "say_ur", "title_ur", "moral_ur", "explain_ur", "use_ur"},
}
SKIP_FILES = {"voice-map.json", "songs.json", "quran.json"}
URDU = re.compile(r"[؀-ۿ]")


def walk(node, out):
    if isinstance(node, dict):
        for k, v in node.items():
            if isinstance(v, str):
                for lang, keys in KEYS.items():
                    if k in keys and v.strip():
                        out[lang].add(v.strip())
            else:
                walk(v, out)
    elif isinstance(node, list):
        for v in node:
            walk(v, out)


def collect():
    out = {"en": set(), "ur": set(), "ar": set()}
    data = {}
    for f in sorted(DATA.glob("*.json")):
        if f.name in SKIP_FILES:
            continue
        d = json.loads(f.read_text(encoding="utf-8"))
        data[f.stem] = d
        walk(d, out)

    # literals in the source code
    for f in (ROOT / "src").rglob("*.tsx"):
        s = f.read_text(encoding="utf-8")
        for text, lang in re.findall(r"\[\s*'([^'\]\$`]+)'\s*,\s*'(en|ur)'\s*\]", s):
            out[lang].add(text.strip())
        for en, ur in re.findall(r"en:\s*'([^'\$`]+)'\s*,\s*ur:\s*'([^'\$`]+)'", s):
            out["en"].add(en.strip())
            out["ur"].add(ur.strip())

    # runtime templates
    for p in data.get("phonics", []):
        out["en"].add(f"Which one starts with {p['letter']}?")
        out["en"].add(p["letter"])
    for c in data.get("world", []):
        for it in c["items"]:
            if it.get("sound_en"):
                out["en"].add(f"Who says {it['sound_en']}?")
                out["en"].add(f"The {it['en']} says {it['sound_en']}")
    for c in data.get("colours", []):
        out["en"].add(f"Find {c['en']}")
        out["ur"].add(f"{c['ur']} رنگ تلاش کریں")
    for s in data.get("shapes", []):
        out["en"].add(f"Find the {s['en']}")
        out["ur"].add(f"{s['ur']} تلاش کریں")
    out["en"].add("Pop the")
    ev = data.get("everyday", {})
    for d in ev.get("days", []):
        out["en"].add(f"Today is {d['en']}")
        out["ur"].add(f"آج {d['ur']} ہے")
    # poems are recited line by line in their own language
    for p in data.get("poems", []):
        for ln in p.get("lines", []):
            if ln.get("text", "").strip():
                out["ur" if p.get("lang") == "ur" else "en"].add(ln["text"].strip())
    # No computer voice for Arabic: Quran, kalimas and duas are only played from real Qari recordings (src/recitation/).

    # sanity: Urdu strings must contain Urdu script, English must not
    out["ur"] = {t for t in out["ur"] if URDU.search(t)}
    out["en"] = {t for t in out["en"] if not URDU.search(t) and re.search(r"[A-Za-z0-9]", t)}
    return out


def fname(lang, text):
    tag = "L" if (lang == "ur" and text in LETTER_SAY) else ""
    key = f"{VERSION}{tag}|{lang}|{text}" if (VERSION or tag) else f"{lang}|{text}"
    return hashlib.md5(key.encode("utf-8")).hexdigest()[:12] + ".mp3"


async def tts(text, lang, path, sem, voice):
    async with sem:
        name, rate, pitch = voice
        if lang == "ur" and text in LETTER_SAY:
            name, rate, pitch = LETTER_VOICE
            text = LETTER_SAY[text]
        for attempt in range(4):
            try:
                await asyncio.wait_for(edge_tts.Communicate(text, name, rate=rate, pitch=pitch).save(str(path)), timeout=30)
                if path.exists() and path.stat().st_size > 800:
                    return True
            except Exception:
                await asyncio.sleep(1.5 * (attempt + 1))
        return False


async def pick_urdu_voice():
    probe = OUT / "_probe.mp3"
    try:
        await edge_tts.Communicate("سلام", VOICES["ur"][0]).save(str(probe))
        ok = probe.exists() and probe.stat().st_size > 800
    except Exception:
        ok = False
    probe.unlink(missing_ok=True)
    return VOICES["ur"] if ok else UR_FALLBACK


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    texts = collect()
    print({k: len(v) for k, v in texts.items()})
    if "--list" in sys.argv:
        return
    ur_voice = await pick_urdu_voice()
    print("urdu voice:", ur_voice[0])
    sem = asyncio.Semaphore(3)
    vmap = {"en": {}, "ur": {}, "ar": {}}
    jobs = []
    for lang, items in texts.items():
        voice = ur_voice if lang == "ur" else VOICES[lang]
        for t in sorted(items):
            fn = fname(lang, t)
            vmap[lang][t] = fn
            p = OUT / fn
            if not p.exists() or p.stat().st_size < 800:
                jobs.append((t, lang, p, voice))
    print("to generate:", len(jobs))
    done = 0
    failed = []
    for i in range(0, len(jobs), 64):
        batch = jobs[i:i + 64]
        res = await asyncio.gather(*(tts(t, l, p, sem, v) for t, l, p, v in batch))
        for (t, l, p, _), ok in zip(batch, res):
            if not ok:
                failed.append((l, t))
                vmap[l].pop(t, None)
        done += len(batch)
        print(f"{done}/{len(jobs)}", flush=True)
    # drop map entries whose file is missing
    for lang in vmap:
        vmap[lang] = {t: f for t, f in vmap[lang].items() if (OUT / f).exists()}
    MAP.write_text(json.dumps(vmap, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
    keep = {f for m in vmap.values() for f in m.values()}
    for f in OUT.glob("*.mp3"):
        if f.name not in keep:
            f.unlink()
    total = sum(f.stat().st_size for f in OUT.glob("*.mp3"))
    print(f"clips: {len(keep)}  size: {total / 1e6:.1f} MB  failed: {len(failed)}")
    for l, t in failed[:20]:
        print("  failed", l, t)


if __name__ == "__main__":
    asyncio.run(main())
