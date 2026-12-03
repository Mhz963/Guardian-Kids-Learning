"""Build all Guardian Kids music from note data.

Usage (from the project root):
    python scripts/music/build.py            # songs + loops + sfx + src/data/songs.json
    python scripts/music/build.py --only twinkle-twinkle,brush-brush-brush
    python scripts/music/build.py --skip-songs   # only loops and sfx
    python scripts/music/build.py --wav DIR      # also keep mastered WAVs in DIR (for checks)
"""
import argparse
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

from arrange import Song  # noqa: E402
from mixio import master, encode_mp3, decode_mp3, trim_tail, write_wav, lufs  # noqa: E402
import songs_en  # noqa: E402
import songs_orig  # noqa: E402
import songs_ur  # noqa: E402
import loops  # noqa: E402
import sfx  # noqa: E402
from synth import SR  # noqa: E402

ALL_SONGS = songs_en.SONGS + songs_orig.SONGS + songs_ur.SONGS


def build_song(spec, wav_dir=None):
    song = Song(spec)
    mix = song.render()
    mix = trim_tail(mix, -70, keep=0.3)
    out = master(mix, target_lufs=-16.0, ceiling_db=-1.6, fade_in=0.01, fade_out=1.2)
    dur = len(out) / SR
    path = os.path.join(ROOT, 'public', 'songs', spec['id'] + '.mp3')
    encode_mp3(out, path, kbps=128, channels=2)
    dec, sr = decode_mp3(path)  # report the real length of the encoded file
    dur = len(dec) / sr
    if wav_dir:
        write_wav(os.path.join(wav_dir, spec['id'] + '.wav'), out)
    return song.meta(dur), out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--skip-songs', action='store_true')
    ap.add_argument('--skip-extras', action='store_true')
    ap.add_argument('--wav', default='')
    a = ap.parse_args()
    for d in ('songs', 'music', 'sfx'):
        os.makedirs(os.path.join(ROOT, 'public', d), exist_ok=True)
    if a.wav:
        os.makedirs(a.wav, exist_ok=True)

    json_path = os.path.join(ROOT, 'src', 'data', 'songs.json')
    if not a.skip_songs:
        only = set(x for x in a.only.split(',') if x)
        existing = {}
        if only and os.path.exists(json_path):
            with open(json_path, encoding='utf-8') as f:
                existing = {s['id']: s for s in json.load(f)}
        metas = []
        for spec in ALL_SONGS:
            if only and spec['id'] not in only:
                if spec['id'] in existing:
                    metas.append(existing[spec['id']])
                continue
            t0 = time.time()
            meta, out = build_song(spec, a.wav or None)
            metas.append(meta)
            print(f"  {spec['id']:28s} {meta['duration']:6.1f}s  {lufs(out):6.1f} LUFS  ({time.time() - t0:.1f}s)")
        os.makedirs(os.path.dirname(json_path), exist_ok=True)
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(metas, f, ensure_ascii=False, indent=1)
        print(f'wrote {json_path} ({len(metas)} songs)')

    if not a.skip_extras:
        for name, x in loops.build_all():
            encode_mp3(x, os.path.join(ROOT, 'public', 'music', name + '.mp3'), kbps=96, channels=2)
            if a.wav:
                write_wav(os.path.join(a.wav, name + '.wav'), x)
            print(f'  music/{name}.mp3 {len(x) / SR:.1f}s {lufs(x):.1f} LUFS')
        for name, x in sfx.build_all():
            encode_mp3(x, os.path.join(ROOT, 'public', 'sfx', name + '.mp3'), kbps=96, channels=1)
            if a.wav:
                write_wav(os.path.join(a.wav, 'sfx-' + name + '.wav'), x)
        print('  sfx done')


if __name__ == '__main__':
    main()
