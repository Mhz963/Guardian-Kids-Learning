"""Numpy-only instrument synthesis for Guardian Kids Learning.

Every sound here is generated from maths (sines, filtered noise, Karplus-Strong),
so all audio is 100% original.
"""
import numpy as np

SR = 44100
_rng = np.random.default_rng(1234)


def midi_hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def tarr(seconds):
    return np.arange(int(seconds * SR)) / SR


def env_adr(n, attack, release, hold=None):
    """Linear attack, flat, linear release envelope of n samples."""
    e = np.ones(n)
    a = max(1, int(attack * SR))
    r = max(1, int(release * SR))
    a = min(a, n)
    e[:a] = np.linspace(0, 1, a)
    if r < n:
        e[n - r:] *= np.linspace(1, 0, r)
    return e


def fft_filter(x, lo=None, hi=None, slope=1.0):
    """Zero-phase band filter via FFT with smooth (Butterworth-like) magnitude."""
    n = len(x)
    if n == 0:
        return x
    nfft = 1 << int(np.ceil(np.log2(n + 64)))
    X = np.fft.rfft(x, nfft)
    f = np.fft.rfftfreq(nfft, 1 / SR)
    g = np.ones_like(f)
    order = 2 * slope
    if lo:
        g *= 1.0 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi:
        g *= 1.0 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * g, nfft)[:n]


# ---------------------------------------------------------------- melodic voices

def marimba(m, dur, vel=1.0, ring=0.55):
    """Warm marimba: strong fundamental plus the tuned 4x and ~10x bar partials."""
    f = midi_hz(m)
    length = dur + ring
    t = tarr(length)
    base = 0.75 * (523.25 / f) ** 0.45
    tau1 = np.clip(base, 0.22, 1.1)
    parts = [(1.0, 1.0, tau1), (3.99, 0.22 * vel, tau1 * 0.22), (9.85, 0.05 * vel, tau1 * 0.08),
             (2.0, 0.06, tau1 * 0.5)]
    y = np.zeros_like(t)
    for ratio, amp, tau in parts:
        fr = f * ratio
        if fr > SR * 0.45:
            continue
        y += amp * np.sin(2 * np.pi * fr * t) * np.exp(-t / tau)
    # soft mallet: tiny low-passed noise thump
    k = int(0.006 * SR)
    noise = _rng.standard_normal(k) * np.linspace(1, 0, k) ** 2
    y[:k] += 0.06 * vel * fft_filter(noise, hi=2500)
    a = int(0.002 * SR)
    y[:a] *= np.linspace(0, 1, a)
    # gentle cut-off after the note's written duration + ring
    r = int(0.12 * SR)
    y[-r:] *= np.linspace(1, 0, r)
    return y * vel


def xylophone(m, dur=1.2, vel=1.0):
    """Brighter, drier xylophone (partials at 3x and 6x)."""
    f = midi_hz(m)
    t = tarr(dur)
    tau = np.clip(0.45 * (523.25 / f) ** 0.5, 0.15, 0.7)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
         + 0.32 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / (tau * 0.3))
         + 0.10 * np.sin(2 * np.pi * f * 6.1 * t) * np.exp(-t / (tau * 0.12)))
    k = int(0.004 * SR)
    y[:k] += 0.12 * fft_filter(_rng.standard_normal(k), lo=1500, hi=7000) * np.linspace(1, 0, k)
    a = int(0.0015 * SR)
    y[:a] *= np.linspace(0, 1, a)
    r = int(0.05 * SR)
    y[-r:] *= np.linspace(1, 0, r)
    return y * vel


def glock(m, dur=1.6, vel=1.0):
    """Glockenspiel / bell sparkle: free-bar partial ratios."""
    f = midi_hz(m)
    t = tarr(dur)
    y = np.zeros_like(t)
    for ratio, amp, tau in [(1.0, 1.0, 0.9), (2.756, 0.35, 0.25), (5.404, 0.12, 0.08)]:
        fr = f * ratio
        if fr < SR * 0.45:
            y += amp * np.sin(2 * np.pi * fr * t) * np.exp(-t / tau)
    a = int(0.001 * SR)
    y[:a] *= np.linspace(0, 1, a)
    r = int(0.1 * SR)
    y[-r:] *= np.linspace(1, 0, r)
    return y * vel


def whistle(m, dur, vel=1.0):
    """Soft ocarina/whistle that sustains the melody so children can follow long notes."""
    f = midi_hz(m)
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    vib_amt = np.clip((t - 0.22) / 0.3, 0, 1) * 0.0045
    phase = 2 * np.pi * f * np.cumsum(1 + vib_amt * np.sin(2 * np.pi * 5.3 * t)) / SR
    y = np.sin(phase) + 0.12 * np.sin(2 * phase) + 0.04 * np.sin(3 * phase)
    breath = fft_filter(_rng.standard_normal(n), lo=1500, hi=5000) * 0.015
    y = y + breath
    e = env_adr(n, 0.035, 0.09)
    return y * e * vel


def ks_pluck(m, length=1.6, bright=0.5, decay=0.9965):
    """Karplus-Strong plucked string with exact tuning (rendered at a matched rate, resampled)."""
    f = midi_hz(m)
    N = max(2, int(round(SR / f - 0.5)))
    sr_k = (N + 0.5) * f  # the two-point average adds half a sample of delay
    L = int(length * sr_k) + N + 2
    y = np.zeros(L)
    exc = _rng.uniform(-1, 1, N + 1)
    # pluck brightness: smooth the excitation (warm nylon) and remove DC
    for _ in range(int(3 - 2 * bright)):
        exc = 0.5 * (exc + np.roll(exc, 1))
    exc -= exc.mean()
    y[:N + 1] = exc
    k = N + 1
    while k < L:
        e = min(k + N, L)
        y[k:e] = decay * 0.5 * (y[k - N:e - N] + y[k - N - 1:e - N - 1])
        k = e
    n_out = int(length * SR)
    pos = np.arange(n_out) * (sr_k / SR)
    out = np.interp(pos, np.arange(L), y)
    # body warmth: gentle low-pass + tiny low-mid emphasis
    out = fft_filter(out, lo=90, hi=5200)
    out /= (np.max(np.abs(out)) + 1e-9)
    a = int(0.0015 * SR)
    out[:a] *= np.linspace(0, 1, a)
    return out


_uke_cache = {}


def uke_note(m, bright=0.5):
    key = (m, round(bright, 1))
    if key not in _uke_cache:
        _uke_cache[key] = ks_pluck(m, 1.8, bright)
    return _uke_cache[key]


def bass(m, dur, vel=1.0):
    """Soft round bass: sine body with a little 2nd/3rd harmonic so it reads on small speakers."""
    f = midi_hz(m)
    n = int((dur + 0.06) * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t)
         + 0.32 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35)
         + 0.14 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.18))
    y *= np.exp(-t / 1.2)
    y *= env_adr(n, 0.006, 0.07)
    return y * vel


def pad_chord(midis, dur, vel=1.0):
    """Soft warm pad (additive detuned saw, rolled off). Returns stereo (n,2)."""
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in midis:
        f = midi_hz(m)
        for ch, det in ((0, -0.0035), (1, 0.0035)):
            ff = f * (1 + det)
            v = np.zeros(n)
            for h in range(1, 6):
                if ff * h > 6000:
                    break
                v += (1.0 / h ** 1.6) * np.sin(2 * np.pi * ff * h * t + h * 0.7 + ch)
            out[:, ch] += v
    e = env_adr(n, 0.35, 0.5)
    out *= e[:, None] * vel / max(1, len(midis))
    return out


# ---------------------------------------------------------------- percussion

def _noise(n):
    return _rng.standard_normal(n)


def kick(vel=1.0, soft=True):
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    f = 48 + 72 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / (0.13 if soft else 0.18))
    click = fft_filter(_noise(int(0.004 * SR)), lo=1000, hi=5000) * 0.15
    y[:len(click)] += click
    y *= env_adr(n, 0.001, 0.03)
    return y * vel


def shaker(vel=1.0):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    e = np.minimum(t / 0.012, 1) * np.exp(-np.maximum(t - 0.012, 0) / 0.028)
    y = fft_filter(_noise(n), lo=5500, hi=13000) * e
    return y * vel * 0.6


def tambourine(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    noise = fft_filter(_noise(n), lo=6000, hi=14000) * np.exp(-t / 0.06)
    jingle = np.zeros(n)
    for fr in (5230, 6870, 8110, 9540, 11020):
        jingle += np.sin(2 * np.pi * fr * t + _rng.uniform(0, 6.28)) * np.exp(-t / 0.09)
    y = 0.6 * noise + 0.08 * jingle
    y *= env_adr(n, 0.001, 0.02)
    return y * vel * 0.7


def clap(vel=1.0):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for off in (0.0, 0.009, 0.018):
        k = int(off * SR)
        seg = np.exp(-np.arange(n - k) / SR / 0.008)
        y[k:] += seg
    y += 0.5 * np.exp(-t / 0.06)
    y *= fft_filter(_noise(n), lo=900, hi=4500)
    return y * vel * 0.5


def snare(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 330 * t) * np.exp(-t / 0.03)
    nz = fft_filter(_noise(n), lo=1800, hi=9000) * np.exp(-t / 0.075)
    y = 0.55 * tone + 0.8 * nz
    y *= env_adr(n, 0.001, 0.02)
    return y * vel


def hat(vel=1.0):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    metal = np.zeros(n)
    for fr in (3150, 4370, 5560, 6830, 8120, 9910):
        metal += np.sign(np.sin(2 * np.pi * fr * t))
    y = fft_filter(0.6 * _noise(n) + 0.15 * metal, lo=7000, hi=15000) * np.exp(-t / 0.022)
    return y * vel


def tom(vel=1.0, base=118):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = base * (1 + 0.35 * np.exp(-t / 0.05))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.16) + 0.15 * fft_filter(_noise(n), lo=300, hi=2500) * np.exp(-t / 0.02)
    y *= env_adr(n, 0.001, 0.03)
    return y * vel


def tabla_dha(vel=1.0):
    """Tabla 'dha': dayan 'na' (pitched ring with harmonic overtones) + bayan 'ge' (gliding bass)."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f0 = 330.0
    na = np.zeros(n)
    for h, amp, tau in [(1, 1.0, 0.35), (2, 0.55, 0.22), (3, 0.35, 0.15), (4, 0.18, 0.1), (5, 0.1, 0.07)]:
        na += amp * np.sin(2 * np.pi * f0 * h * t) * np.exp(-t / tau)
    na += 0.25 * fft_filter(_noise(n), lo=2000, hi=8000) * np.exp(-t / 0.006)
    fb = 82 + 30 * (1 - np.exp(-t / 0.12))  # bayan pitch rises (palm glide)
    ge = np.sin(2 * np.pi * np.cumsum(fb) / SR) * np.exp(-t / 0.3)
    y = 0.55 * na + 0.9 * ge
    y *= env_adr(n, 0.001, 0.05)
    return y * vel
