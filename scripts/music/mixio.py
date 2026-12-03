"""Mixing bus, reverb, loudness, limiter, WAV I/O and MP3 encoding."""
import os
import shutil
import subprocess
import tempfile
import wave

import numpy as np

from synth import SR, fft_filter

_rng = np.random.default_rng(99)


class Bus:
    """Stereo mix bus with a reverb send."""

    def __init__(self, seconds):
        n = int(seconds * SR) + SR
        self.dry = np.zeros((n, 2))
        self.send = np.zeros((n, 2))

    def _grow(self, end):
        if end > len(self.dry):
            extra = end - len(self.dry) + SR
            self.dry = np.vstack([self.dry, np.zeros((extra, 2))])
            self.send = np.vstack([self.send, np.zeros((extra, 2))])

    def add(self, sig, start_sec, gain=1.0, pan=0.0, send=0.15):
        if sig.ndim == 1:
            angle = (pan + 1) * np.pi / 4
            st = np.stack([sig * np.cos(angle), sig * np.sin(angle)], axis=1) * np.sqrt(2)
        else:
            st = sig
        st = st * gain
        s = int(round(start_sec * SR))
        if s < 0:
            st = st[-s:]
            s = 0
        e = s + len(st)
        self._grow(e)
        self.dry[s:e] += st
        if send:
            self.send[s:e] += st * send

    def render(self, rt60=1.3, wet=1.0):
        ir = make_ir(rt60)
        rev = np.stack([convolve(self.send[:, c], ir[:, c]) for c in range(2)], axis=1)
        out = self.dry + wet * rev[:len(self.dry)]
        return out


def make_ir(rt60=1.3):
    n = int((rt60 + 0.2) * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    pre = int(0.018 * SR)
    for c in range(2):
        noise = _rng.standard_normal(n)
        # darker tail: low-pass the noise more as it decays (two-band blend)
        bright = fft_filter(noise, lo=200, hi=7000)
        dark = fft_filter(noise, lo=150, hi=2500)
        mix = np.exp(-t / 0.25)
        tail = (bright * mix + dark * (1 - mix)) * np.exp(-6.9 * t / rt60)
        tail[:pre] = 0
        # a few early reflections
        for d, g in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.2)):
            k = int((d + 0.003 * c) * SR)
            tail[k] += g * 3
        ir[:, c] = tail
    ir /= np.sqrt(np.sum(ir ** 2, axis=0, keepdims=True)) * 2.2
    return ir


def convolve(x, h, block=1 << 16):
    """Overlap-add FFT convolution."""
    nh = len(h)
    nfft = 1 << int(np.ceil(np.log2(block + nh)))
    H = np.fft.rfft(h, nfft)
    out = np.zeros(len(x) + nh)
    for s in range(0, len(x), block):
        seg = x[s:s + block]
        if not np.any(seg):
            continue
        y = np.fft.irfft(np.fft.rfft(seg, nfft) * H, nfft)[:len(seg) + nh - 1]
        out[s:s + len(y)] += y
    return out


# ---------------------------------------------------------------- loudness (approx. BS.1770)

def _k_weight_gain(freqs, fs_ref=48000.0):
    w = 2 * np.pi * freqs / fs_ref
    z = np.exp(-1j * w)

    def biquad(b, a):
        return (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)

    h1 = biquad([1.53512485958697, -2.69169618940638, 1.19839281085285],
                [1.0, -1.69065929318241, 0.73248077421585])
    h2 = biquad([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])
    return np.abs(h1 * h2)


def lufs(x):
    """Integrated loudness (gated) of stereo array (n,2)."""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    elif x.shape[1] == 1:
        x = np.concatenate([x, x], 1)
    n = len(x)
    nfft = 1 << int(np.ceil(np.log2(n)))
    g = _k_weight_gain(np.fft.rfftfreq(nfft, 1 / SR))
    kw = np.stack([np.fft.irfft(np.fft.rfft(x[:, c], nfft) * g, nfft)[:n] for c in range(2)], 1)
    blk = int(0.4 * SR)
    hop = int(0.1 * SR)
    if n < blk:
        ms = np.mean(np.sum(kw ** 2, axis=1))
        return -0.691 + 10 * np.log10(ms + 1e-12)
    p2 = np.sum(kw ** 2, axis=1)
    cs = np.concatenate([[0], np.cumsum(p2)])
    starts = np.arange(0, n - blk + 1, hop)
    z = (cs[starts + blk] - cs[starts]) / blk
    l = -0.691 + 10 * np.log10(z + 1e-12)
    z = z[l > -70]
    if len(z) == 0:
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(z)) - 10
    z2 = z[(-0.691 + 10 * np.log10(z)) > rel]
    return -0.691 + 10 * np.log10(np.mean(z2) + 1e-12)


def limiter(x, ceiling_db=-1.6, attack=0.004, release=0.12):
    """Look-ahead peak limiter (vectorised envelope)."""
    ceil = 10 ** (ceiling_db / 20)
    peak = np.max(np.abs(x), axis=1)
    la = int(attack * SR)
    # sliding max over look-ahead window via block maxima
    pad = np.concatenate([peak, np.zeros(la)])
    win = np.lib.stride_tricks.sliding_window_view(pad, la + 1).max(axis=1)[:len(peak)]
    need = np.minimum(1.0, ceil / np.maximum(win, 1e-9))
    # smooth: instant attack (already looked ahead), exponential release, done blockwise
    g = need.copy()
    blk = 64
    nb = int(np.ceil(len(g) / blk))
    gb = np.array([g[i * blk:(i + 1) * blk].min() for i in range(nb)])
    rel = np.exp(-blk / (release * SR))
    sm = np.empty_like(gb)
    cur = 1.0
    for i, v in enumerate(gb):
        cur = v if v < cur else v + (cur - v) * rel
        sm[i] = cur
    # interpolate block gains back to samples, but never exceed the per-sample need
    gi = np.interp(np.arange(len(g)), np.arange(nb) * blk + blk / 2, sm)
    gi = np.minimum(gi, need)
    return x * gi[:, None]


def soft_clip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def master(x, target_lufs=-16.0, ceiling_db=-1.6, fade_in=0.02, fade_out=1.5, hp=35):
    if hp:
        x = np.stack([fft_filter(x[:, c], lo=hp) for c in range(2)], 1)
    l = lufs(x)
    x = x * 10 ** ((target_lufs - l) / 20)
    x = limiter(x, ceiling_db)
    # loudness may drop slightly after limiting; one corrective pass
    l2 = lufs(x)
    if abs(l2 - target_lufs) > 0.3:
        x = x * 10 ** ((target_lufs - l2) / 20)
        x = limiter(x, ceiling_db)
    n = len(x)
    if fade_in:
        k = int(fade_in * SR)
        x[:k] *= np.linspace(0, 1, k)[:, None]
    if fade_out:
        k = min(n, int(fade_out * SR))
        x[n - k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]
    return x


def trim_tail(x, thresh_db=-60, keep=0.25):
    a = np.max(np.abs(x), axis=1) if x.ndim == 2 else np.abs(x)
    idx = np.nonzero(a > 10 ** (thresh_db / 20))[0]
    if len(idx) == 0:
        return x
    end = min(len(x), idx[-1] + int(keep * SR))
    return x[:end]


# ---------------------------------------------------------------- files

def write_wav(path, x):
    if x.ndim == 1:
        x = x[:, None]
    data = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(data.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def read_wav(path):
    with wave.open(path) as w:
        ch = w.getnchannels()
        d = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
        sr = w.getframerate()
    return d.reshape(-1, ch), sr


def _vlc():
    for p in (shutil.which('vlc'), r'C:\Program Files\VideoLAN\VLC\vlc.exe',
              r'C:\Program Files (x86)\VideoLAN\VLC\vlc.exe'):
        if p and os.path.exists(p):
            return p
    return None


def encode_mp3(x, out_path, kbps=128, channels=2):
    """Encode float audio to MP3 with ffmpeg (preferred) or VLC (fallback)."""
    if channels == 1 and x.ndim == 2:
        x = x.mean(axis=1)
    if channels == 2 and x.ndim == 1:
        x = np.stack([x, x], 1)
    # VLC's encoder drops the final partial frames and writes nothing for very short input,
    # so append a little silence (and enforce a minimum length) before encoding.
    pad = int(0.2 * SR)
    if len(x) + pad < int(0.4 * SR):
        pad = int(0.4 * SR) - len(x)
    x = np.concatenate([x, np.zeros((pad,) + x.shape[1:])])
    tmp = tempfile.mkdtemp(prefix='gkmus_')
    wav = os.path.join(tmp, 'in.wav')
    write_wav(wav, x)
    if os.path.exists(out_path):
        os.remove(out_path)
    ff = shutil.which('ffmpeg')
    if ff:
        subprocess.run([ff, '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame',
                        '-b:a', f'{kbps}k', '-ac', str(channels), '-ar', str(SR), out_path], check=True)
    else:
        vlc = _vlc()
        if not vlc:
            raise RuntimeError('Neither ffmpeg nor VLC found for MP3 encoding')
        tmp_mp3 = os.path.join(tmp, 'out.mp3')
        sout = (f'#transcode{{acodec=mp3,ab={kbps},channels={channels},samplerate={SR}}}'
                f':std{{access=file,mux=dummy,dst={tmp_mp3}}}')
        subprocess.run([vlc, '-I', 'dummy', '--dummy-quiet', wav, '--sout', sout, 'vlc://quit'],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.move(tmp_mp3, out_path)
    shutil.rmtree(tmp, ignore_errors=True)
    if not os.path.exists(out_path) or os.path.getsize(out_path) < 200:
        raise RuntimeError(f'MP3 encoding failed for {out_path}')


def decode_mp3(path):
    tmp = tempfile.mkdtemp(prefix='gkdec_')
    wav = os.path.join(tmp, 'dec.wav')
    ff = shutil.which('ffmpeg')
    if ff:
        subprocess.run([ff, '-y', '-loglevel', 'error', '-i', path, wav], check=True)
    else:
        sout = f'#transcode{{acodec=s16l,samplerate={SR}}}:std{{access=file,mux=wav,dst={wav}}}'
        subprocess.run([_vlc(), '-I', 'dummy', '--dummy-quiet', path, '--sout', sout, 'vlc://quit'],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, sr = read_wav(wav)
    shutil.rmtree(tmp, ignore_errors=True)
    return x, sr
