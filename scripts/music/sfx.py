"""UI sound effects, xylophone notes and drum pads (mono)."""
import numpy as np

import synth as S
from synth import SR, fft_filter
from mixio import make_ir, convolve

_rng = np.random.default_rng(7)


def _place(buf, sig, t, gain=1.0):
    s = int(t * SR)
    e = min(len(buf), s + len(sig))
    buf[s:e] += sig[:e - s] * gain


def _verb(x, amount=0.18, rt60=0.9):
    ir = make_ir(rt60)[:, 0]
    wet = convolve(x, ir)[:len(x) + len(ir)]
    y = np.concatenate([x, np.zeros(len(ir))])
    return y + amount * wet[:len(y)]


def _finish(x, peak_db, tail_db=-60):
    a = np.abs(x)
    idx = np.nonzero(a > a.max() * 10 ** (tail_db / 20))[0]
    x = x[:idx[-1] + int(0.02 * SR)] if len(idx) else x
    k = min(len(x), int(0.02 * SR))
    x[-k:] *= np.linspace(1, 0, k)
    x[:16] *= np.linspace(0, 1, 16)
    return x / (np.max(np.abs(x)) + 1e-12) * 10 ** (peak_db / 20)


def tap():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    f = 520 + 520 * np.exp(-t / 0.012)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.022)
    y[:int(0.002 * SR)] += fft_filter(_rng.standard_normal(int(0.002 * SR)), lo=2000, hi=8000) * 0.15
    return _finish(y, -8)


def pop():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 280 + 1100 * (1 - np.exp(-t / 0.025))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) * np.minimum(t / 0.003, 1)
    return _finish(_verb(y, 0.08, 0.4), -6)


def correct():
    x = np.zeros(int(1.6 * SR))
    for k, m in enumerate([84, 88, 91]):
        _place(x, S.glock(m, 1.2), 0.07 * k, 0.6)
        _place(x, S.marimba(m - 12, 0.3, 0.9), 0.07 * k, 0.5)
    _place(x, S.glock(96, 1.3), 0.21, 0.45)
    # soft shimmer
    n = int(0.5 * SR)
    sh = fft_filter(_rng.standard_normal(n), lo=7000, hi=14000) * np.exp(-np.arange(n) / SR / 0.15)
    _place(x, sh, 0.21, 0.04)
    return _finish(_verb(x, 0.2), -3)


def try_again():
    x = np.zeros(int(0.9 * SR))
    for k, m in enumerate([76, 72]):
        n = int(0.32 * SR)
        t = np.arange(n) / SR
        f = S.midi_hz(m)
        y = (np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.18)
        y *= np.minimum(t / 0.012, 1)
        _place(x, y, 0.16 * k, 0.8)
        _place(x, S.marimba(m - 12, 0.25, 0.6), 0.16 * k, 0.25)
    return _finish(_verb(x, 0.15), -9)


def star():
    x = np.zeros(int(1.5 * SR))
    seq = [79, 84, 86, 88, 91, 93, 96, 98]
    for k, m in enumerate(seq):
        _place(x, S.glock(m, 1.0, 0.8 + 0.03 * k), 0.045 * k, 0.4)
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    sh = fft_filter(_rng.standard_normal(n), lo=6000, hi=15000)
    tw = (np.sin(2 * np.pi * 23 * t) * 0.5 + 0.5) * np.minimum(t / 0.1, 1) * np.exp(-t / 0.35)
    _place(x, sh * tw, 0.05, 0.05)
    return _finish(_verb(x, 0.25, 1.2), -4)


def whoosh():
    n = int(0.65 * SR)
    t = np.arange(n) / SR
    noise = _rng.standard_normal(n)
    # time-varying band: crossfade between bands as a sweep
    lo = fft_filter(noise, lo=300, hi=1200)
    mid = fft_filter(noise, lo=1000, hi=3500)
    hi = fft_filter(noise, lo=3000, hi=9000)
    p = t / t[-1]
    y = lo * np.clip(1 - 2 * p, 0, 1) + mid * (1 - np.abs(2 * p - 1)) + hi * np.clip(2 * p - 1, 0, 1)
    env = np.sin(np.pi * np.clip(p, 0, 1)) ** 2
    return _finish(y * env, -7)


def page():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    noise = _rng.standard_normal(n)
    swish = fft_filter(noise, lo=1500, hi=7000)
    env = np.sin(np.pi * np.clip(t / 0.38, 0, 1)) ** 1.5 * (t < 0.38)
    y = swish * env * 0.6
    for c in _rng.uniform(0.04, 0.34, 9):  # paper crinkles
        k = int(c * SR)
        m = int(0.004 * SR)
        y[k:k + m] += fft_filter(_rng.standard_normal(m), lo=2500, hi=9000) * np.linspace(1, 0, m) * 0.8
    thump = np.sin(2 * np.pi * 140 * t) * np.exp(-np.maximum(t - 0.36, 0) / 0.03) * (t > 0.36)
    y += 0.3 * thump
    return _finish(y, -9)


def celebrate():
    bpm = 150
    b = 60 / bpm
    x = np.zeros(int(2.4 * SR))
    mel = [(0, 72), (0.5, 76), (1.0, 79), (1.5, 84), (2.0, 84)]
    for beat, m in mel:
        _place(x, S.marimba(m, b * 0.6, 1.0), beat * b, 0.5)
        _place(x, S.glock(m + 12, 1.2, 0.8), beat * b, 0.18)
    # final chord at beat 3 (~1.2 s): strum + bass + tambourine + sparkle
    tc = 3 * b
    for si, m in enumerate([60, 64, 67, 72]):
        _place(x, S.uke_note(m, 0.7)[:int(1.1 * SR)] * np.linspace(1, 0, int(1.1 * SR)) ** 0.6, tc + si * 0.012, 0.35)
    _place(x, S.bass(48, 0.8), tc, 0.4)
    _place(x, S.kick(), tc, 0.5)
    for k in range(4):
        _place(x, S.tambourine(), k * b * 0.5 + 0.2, 0.18)
    _place(x, S.tambourine(), tc, 0.3)
    for k, m in enumerate([88, 91, 96, 100]):
        _place(x, S.glock(m, 1.0, 0.7), tc + 0.05 + 0.06 * k, 0.2)
    _place(x, S.marimba(84, 0.8, 1.0), tc, 0.45)
    y = _verb(x, 0.22, 1.1)
    y = y[:int(2.0 * SR)]
    k = int(0.4 * SR)
    y[-k:] *= np.linspace(1, 0, k) ** 2
    return y / np.max(np.abs(y)) * 10 ** (-2 / 20)


def xylo(m):
    y = S.xylophone(m, 1.4, 1.0)
    return _finish(_verb(y, 0.12, 0.7), -3)


def drum_kick():
    return _finish(S.kick(1.0, soft=False), -2)


def drum_snare():
    return _finish(_verb(S.snare(), 0.12, 0.6), -2)


def drum_hat():
    return _finish(S.hat(), -5)


def drum_clap():
    return _finish(_verb(S.clap(), 0.2, 0.7), -3)


def drum_tom():
    return _finish(S.tom(), -2)


def drum_tabla():
    return _finish(_verb(S.tabla_dha(), 0.1, 0.6), -2)


def build_all():
    out = [('tap', tap()), ('correct', correct()), ('try', try_again()), ('star', star()),
           ('whoosh', whoosh()), ('celebrate', celebrate()), ('pop', pop()), ('page', page())]
    # xylophone C major scale; files are named by note, sounding one octave up (as real xylophones do)
    names = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
    midis = [60, 62, 64, 65, 67, 69, 71, 72]
    for nm, m in zip(names, midis):
        out.append((f'xylo-{nm}', xylo(m + 12)))
    out += [('drum-kick', drum_kick()), ('drum-snare', drum_snare()), ('drum-hat', drum_hat()),
            ('drum-clap', drum_clap()), ('drum-tom', drum_tom()), ('drum-tabla', drum_tabla())]
    return out
