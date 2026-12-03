"""Numeric listen-check of the built audio + waveform/spectrogram PNGs.

    python scripts/music/verify.py                 # checks all MP3s, prints a table
    python scripts/music/verify.py --png OUTDIR --songs twinkle-twinkle,lab-pe-aati-hai-dua
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

from mixio import decode_mp3, lufs  # noqa: E402


def stats(x, sr):
    mono = x.mean(axis=1) if x.ndim == 2 else x
    peak = np.max(np.abs(x))
    # longest stretch below -50 dBFS (RMS in 50 ms windows), ignoring the last 1.5 s fade
    w = int(0.05 * sr)
    n = len(mono) // w
    rms = np.sqrt(np.mean(mono[:n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    quiet = 20 * np.log10(rms) < -50
    quiet[-int(1.5 / 0.05):] = False
    longest = cur = 0
    for q in quiet:
        cur = cur + 1 if q else 0
        longest = max(longest, cur)
    return {
        'dur': len(mono) / sr, 'peak_db': 20 * np.log10(peak + 1e-12),
        'lufs': lufs(x if x.ndim == 2 else np.stack([x, x], 1)),
        'gap_s': longest * 0.05,
    }


def spectrogram_png(x, sr, path, title='', lines=None, seconds=None):
    mono = x.mean(axis=1) if x.ndim == 2 else x
    if seconds:
        mono = mono[:int(seconds * sr)]
    W, H_wave, H_spec = 1400, 160, 360
    img = Image.new('RGB', (W, H_wave + H_spec + 40), (16, 20, 34))
    d = ImageDraw.Draw(img)
    d.text((8, 4), title, fill=(255, 255, 255))
    # waveform (min/max per column)
    n = len(mono)
    cols = np.array_split(mono, W)
    top = 22
    for i, c in enumerate(cols):
        if len(c) == 0:
            continue
        lo, hi = c.min(), c.max()
        y0 = top + H_wave / 2 - hi * H_wave / 2
        y1 = top + H_wave / 2 - lo * H_wave / 2
        d.line([(i, y0), (i, y1)], fill=(126, 200, 242))
    # -1 dBFS guide lines
    g = 10 ** (-1 / 20)
    for yy in (top + H_wave / 2 - g * H_wave / 2, top + H_wave / 2 + g * H_wave / 2):
        d.line([(0, yy), (W, yy)], fill=(255, 138, 128))
    # spectrogram (log frequency 40 Hz - 16 kHz)
    nfft = 4096
    hop = max(1, (n - nfft) // W)
    win = np.hanning(nfft)
    spec = np.zeros((H_spec, W))
    freqs = np.fft.rfftfreq(nfft, 1 / sr)
    fbins = np.geomspace(40, 16000, H_spec + 1)
    idx = np.searchsorted(freqs, fbins)
    for i in range(W):
        s = i * hop
        seg = mono[s:s + nfft]
        if len(seg) < nfft:
            seg = np.pad(seg, (0, nfft - len(seg)))
        mag = np.abs(np.fft.rfft(seg * win))
        for j in range(H_spec):
            a, b = idx[j], max(idx[j] + 1, idx[j + 1])
            spec[H_spec - 1 - j, i] = mag[a:b].max()
    db = 20 * np.log10(spec + 1e-9)
    db = np.clip((db - (db.max() - 80)) / 80, 0, 1)
    rgb = np.stack([db ** 0.8 * 255, db ** 1.6 * 230, (1 - db) * 90 + db ** 3 * 120], -1).astype(np.uint8)
    img.paste(Image.fromarray(rgb), (0, top + H_wave + 10))
    total = n / sr
    # lyric line markers
    if lines:
        for ln in lines:
            for wd in ln['words']:
                xpix = int(wd['start'] / total * W)
                d.line([(xpix, top), (xpix, top + 10)], fill=(255, 217, 102))
            xs = int(ln['start'] / total * W)
            d.line([(xs, top), (xs, top + H_wave)], fill=(143, 220, 194))
    # second ticks
    for sec in range(0, int(total) + 1, 5):
        xpix = int(sec / total * W)
        d.line([(xpix, top + H_wave + 10 + H_spec), (xpix, top + H_wave + 18 + H_spec)], fill=(200, 200, 200))
        d.text((xpix + 2, top + H_wave + 12 + H_spec), f'{sec}s', fill=(200, 200, 200))
    img.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--png', default='')
    ap.add_argument('--songs', default='twinkle-twinkle,lab-pe-aati-hai-dua')
    a = ap.parse_args()
    with open(os.path.join(ROOT, 'src', 'data', 'songs.json'), encoding='utf-8') as f:
        meta = {s['id']: s for s in json.load(f)}
    total = 0
    rows = []
    for sub in ('songs', 'music', 'sfx'):
        folder = os.path.join(ROOT, 'public', sub)
        for fn in sorted(os.listdir(folder)):
            if not fn.endswith('.mp3'):
                continue
            p = os.path.join(folder, fn)
            size = os.path.getsize(p)
            total += size
            x, sr = decode_mp3(p)
            st = stats(x, sr)
            sid = fn[:-4]
            flag = []
            if st['peak_db'] > -1.0:
                flag.append('PEAK')
            if sub == 'songs' and st['gap_s'] > 0.5:
                flag.append('GAP')
            if sub == 'songs' and sid in meta and abs(meta[sid]['duration'] - st['dur']) > 0.15:
                flag.append(f"DUR json={meta[sid]['duration']}")
            rows.append((sub, fn, st, size, flag))
            print(f"{sub:6s} {fn:32s} {st['dur']:7.2f}s peak {st['peak_db']:6.2f} dBFS  "
                  f"{st['lufs']:6.1f} LUFS  gap {st['gap_s']:.2f}s  {size / 1024:7.1f} KB {' '.join(flag)}")
            if a.png and sid in a.songs.split(','):
                spectrogram_png(x, sr, os.path.join(a.png, sid + '.png'), title=f'{fn}  {st["dur"]:.1f}s',
                                lines=meta.get(sid, {}).get('lines'))
    print(f'TOTAL {total / 1024 / 1024:.2f} MB, {len(rows)} files, '
          f'{sum(1 for r in rows if r[4])} flagged')


if __name__ == '__main__':
    main()
