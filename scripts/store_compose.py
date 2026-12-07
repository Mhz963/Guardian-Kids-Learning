"""Play Store images for Guardian Kids -> store/final/: phone screenshots (1080x1920), the feature graphic (1024x500)
and the 512 icon. Run scripts/store_capture.py first.

    python scripts/store_compose.py
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "store" / "raw"
OUT = ROOT / "store" / "final"
FONT = ROOT / "node_modules/@fontsource/baloo-2/files/baloo-2-latin-{w}-normal.woff2"
INK = (43, 53, 80)
W, H = 1080, 1920

SCREENS = [
    ("01-home", "home", "Learn and play with Noor", "English, Urdu, Arabic, maths and more"),
    ("02-abc", "abc", "ABC with sounds and pictures", "Hear, trace and play every letter"),
    ("03-qaida", "qaida", "Urdu Qaida, letter by letter", "Every letter spoken and traced"),
    ("04-drive", "drive", "Learn to drive the safe way", "Car, motorbike and cycle on Pakistani roads"),
    ("05-life", "life", "Real life skills", "Shoelaces, a tie, crossing the road, swimming"),
    ("06-islamic", "islamic", "My Deen", "Duas from the Quran, recited by a Qari"),
    ("07-stories", "stories", "Stories that teach", "Read along in English and Urdu"),
    ("08-poems", "poems", "Rhymes and Urdu poems", "Sing along with favourite nazmein"),
    ("09-maths", "maths", "Maths made fun", "Count, add and take away"),
    ("10-games", "games", "Games that teach", "Memory, matching, bubbles and more"),
]


def font(size, w=800):
    return ImageFont.truetype(str(FONT).format(w=w), size)


def sky(w, h, seed):
    """Soft sky with clouds and green hills, like the app's own background."""
    rnd = random.Random(seed)
    img = Image.new("RGB", (w, h))
    top, bot = (143, 211, 247), (205, 235, 250)
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    clouds = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cd = ImageDraw.Draw(clouds)
    for _ in range(5):
        cx, cy, s = rnd.randint(0, w), rnd.randint(40, int(h * 0.3)), rnd.randint(50, 90) * w / 1080
        for dx, dy, r in [(-1.1, 0.2, 0.7), (0, 0, 1), (1.1, 0.25, 0.75)]:
            cd.ellipse([cx + dx * s - r * s, cy + dy * s - r * s, cx + dx * s + r * s, cy + dy * s + r * s], fill=(255, 255, 255, 150))
    img.paste(clouds, (0, 0), clouds)
    hills = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hills)
    for base, amp, col in [(0.86, 0.03, (143, 220, 194, 255)), (0.92, 0.025, (110, 200, 160, 255))]:
        pts = [(x, h * base + math.sin(x / w * 5 + base * 9) * h * amp) for x in range(0, w + 20, 20)]
        hd.polygon(pts + [(w, h), (0, h)], fill=col)
    img.paste(hills, (0, 0), hills)
    return img


def centered(d, y, s, f, fill, w):
    b = d.textbbox((0, 0), s, font=f)
    d.text(((w - (b[2] - b[0])) / 2 - b[0], y), s, font=f, fill=fill)
    return y + (b[3] - b[1])


def wrap(s, f, maxw):
    words, lines, cur = s.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if f.getlength(t) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = wd
    return lines + [cur]


def phone(shot, sw):
    """A rounded phone frame around the screenshot."""
    sh = int(shot.height * sw / shot.width)
    shot = shot.resize((sw, sh), Image.LANCZOS)
    pad = 18
    fw, fh = sw + pad * 2, sh + pad * 2
    frame = Image.new("RGBA", (fw + 60, fh + 60), (0, 0, 0, 0))
    shadow = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([30, 40, 30 + fw, 40 + fh], 70, fill=(30, 60, 100, 90))
    frame = Image.alpha_composite(frame, shadow.filter(ImageFilter.GaussianBlur(18)))
    body = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle([30, 30, 30 + fw, 30 + fh], 70, fill=INK + (255,))
    frame = Image.alpha_composite(frame, body)
    mask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw, sh], 54, fill=255)
    frame.paste(shot, (30 + pad, 30 + pad), mask)
    return frame


def compose(name, raw, head, sub):
    fr = sky(W, H, seed=sum(map(ord, name)))
    d = ImageDraw.Draw(fr)
    y = 80
    for line in wrap(head, font(80), W - 120):
        centered(d, y, line, font(80), INK, W)
        y += 92
    centered(d, y + 14, sub, font(44, 700), (52, 84, 130), W)
    y += 14 + 56 + 70
    shot = Image.open(RAW / f"{raw}.png").convert("RGB")
    avail = H - y - 40
    sw = min(720, int((avail - 96) * shot.width / shot.height))
    ph = phone(shot, sw)
    fr.paste(ph, ((W - ph.width) // 2, y - 30), ph)
    fr.save(OUT / f"{name}.png", optimize=True)


def feature_graphic():
    fw, fh = 1024, 500
    fr = sky(fw, fh, seed=7)
    noor = Image.open(ROOT / "assets/icon-foreground.png").convert("RGBA").resize((470, 470), Image.LANCZOS)
    fr.paste(noor, (-20, 20), noor)
    d = ImageDraw.Draw(fr)
    x = 410
    d.text((x, 92), "Guardian Kids", font=font(86), fill=INK)
    d.text((x + 4, 196), "Learn and play with Noor", font=font(44, 700), fill=(52, 84, 130))
    d.text((x + 4, 262), "English, Urdu, Arabic, maths,", font=font(36, 700), fill=INK)
    d.text((x + 4, 308), "stories, rhymes and life skills", font=font(36, 700), fill=INK)
    d.text((x + 4, 372), "No ads, works offline", font=font(36, 700), fill=(32, 130, 90))
    fr.save(OUT / "feature-graphic-1024x500.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for row in SCREENS:
        compose(*row)
        print(row[0], flush=True)
    feature_graphic()
    Image.open(ROOT / "assets/icon-only.png").convert("RGB").resize((512, 512), Image.LANCZOS).save(OUT / "app-icon-512.png")
    print("feature graphic, icon")


if __name__ == "__main__":
    main()
