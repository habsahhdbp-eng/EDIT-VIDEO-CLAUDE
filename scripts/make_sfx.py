"""Generate original (royalty-free) sound effects + a light music bed.

Usage: python3 scripts/make_sfx.py public/sfx
"""
import os
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def save(path, x, stereo_width=0.0):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    if stereo_width:
        d = int(SR * 0.008)
        l = x
        r = np.concatenate([np.zeros(d), x[:-d]]) * (1 - stereo_width) + x * stereo_width
        st = np.stack([l, r], axis=1)
    else:
        st = np.stack([x, x], axis=1)
    data = (st * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t(dur):
    return np.arange(int(SR * dur)) / SR


def env_ad(n, attack, decay_pow=3.0):
    a = int(SR * attack)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[a:] = np.linspace(1, 0, n - a) ** decay_pow
    return e


def onepole_lp(x, cutoff):
    """Time-varying one-pole low-pass. cutoff: scalar or array (Hz)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    y = np.zeros_like(x)
    acc = 0.0
    k = 1 - np.exp(-2 * np.pi * cutoff / SR)
    for i in range(len(x)):
        acc += k[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(dur=0.55, up=True):
    tt = t(dur)
    n = len(tt)
    noise = rng.standard_normal(n)
    sweep = np.linspace(400, 6000, n) if up else np.linspace(6000, 400, n)
    lp = onepole_lp(noise, sweep)
    hp = lp - onepole_lp(lp, sweep * 0.25)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    return hp * e


def pop(f0=900, f1=260, dur=0.14):
    tt = t(dur)
    f = np.geomspace(f0, f1, len(tt))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env_ad(len(tt), 0.003, 2.5)


def ding(f=1318.5, dur=1.4):
    tt = t(dur)
    x = np.zeros_like(tt)
    for mult, amp, dec in [(1, 1.0, 3.0), (2.76, 0.45, 5.0), (5.4, 0.25, 8.0), (2.0, 0.3, 4.0)]:
        x += amp * np.sin(2 * np.pi * f * mult * tt) * np.exp(-dec * tt)
    a = int(SR * 0.002)
    x[:a] *= np.linspace(0, 1, a)
    return x


def sparkle(dur=1.2):
    tt = t(dur)
    x = np.zeros_like(tt)
    notes = [2093, 2637, 3136, 3951, 4186, 3136, 3951, 5274]
    for i, f in enumerate(notes):
        start = int(i * 0.07 * SR)
        seg = tt[: len(tt) - start]
        tone = np.sin(2 * np.pi * f * seg) * np.exp(-9 * seg) * (0.9 ** i)
        x[start:] += tone
    return x


def impact(dur=0.9):
    tt = t(dur)
    f = 45 + 110 * np.exp(-18 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-4.5 * tt)
    click = rng.standard_normal(len(tt)) * np.exp(-60 * tt) * 0.5
    return body + onepole_lp(click, 3000)


def riser(dur=1.0):
    tt = t(dur)
    n = len(tt)
    noise = rng.standard_normal(n)
    sweep = np.geomspace(300, 9000, n)
    x = onepole_lp(noise, sweep)
    x -= onepole_lp(x, sweep * 0.3)
    f = np.geomspace(200, 1200, n)
    tone = 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = np.linspace(0, 1, n) ** 2
    e[-int(SR * 0.02):] *= np.linspace(1, 0, int(SR * 0.02))
    return (x + tone) * e


def click(dur=0.05):
    tt = t(dur)
    return np.sin(2 * np.pi * 2400 * tt) * np.exp(-120 * tt) + 0.4 * rng.standard_normal(len(tt)) * np.exp(-200 * tt)


def shutter():
    a = click(0.05)
    gap = np.zeros(int(SR * 0.06))
    b = click(0.06) * 0.7
    return np.concatenate([a, gap, b])


def music_bed(bars=40, bpm=100):
    """Soft, bouncy lo-fi style loop: pads + bass + kick + hats + light pluck."""
    beat = 60 / bpm
    total = bars * 4 * beat
    n = int(SR * total)
    out = np.zeros(n)
    tt_all = np.arange(n) / SR
    # I–vi–IV–V in C (C, Am, F, G), each 1 bar
    chords = [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 349.23],
    ]
    roots = [65.41, 55.00, 43.65, 49.00]
    bar_len = 4 * beat
    for b in range(bars):
        c = chords[b % 4]
        s = int(b * bar_len * SR)
        e = min(n, int((b + 1) * bar_len * SR))
        seg = tt_all[: e - s]
        pad = np.zeros_like(seg)
        for f in c:
            pad += np.sin(2 * np.pi * f * seg + 0.3 * np.sin(2 * np.pi * 0.5 * seg))
            pad += 0.3 * np.sin(2 * np.pi * f * 2.001 * seg)
        pe = np.minimum(1, seg / 0.25) * np.minimum(1, (seg[-1] - seg + 1e-3) / 0.2)
        out[s:e] += 0.05 * pad * pe
        # bass on beats 1 and 3 (+ an off-beat pickup)
        for bt in [0, 2, 3.5]:
            bs = s + int(bt * beat * SR)
            dur = beat * (0.9 if bt != 3.5 else 0.45)
            bn = min(int(dur * SR), n - bs)
            if bn <= 0:
                continue
            st = np.arange(bn) / SR
            out[bs:bs + bn] += 0.22 * np.sin(2 * np.pi * roots[b % 4] * 2 * st) * np.exp(-2.5 * st)
        # pluck arpeggio on 8ths
        for k in range(8):
            ps = s + int(k * beat / 2 * SR)
            pn = min(int(0.35 * SR), n - ps)
            if pn <= 0:
                continue
            st = np.arange(pn) / SR
            f = c[[0, 2, 1, 3, 2, 1, 3, 2][k]] * 2
            out[ps:ps + pn] += 0.045 * np.sin(2 * np.pi * f * st) * np.exp(-11 * st)
    # drums
    steps = int(total / (beat / 2))
    for i in range(steps):
        p = int(i * beat / 2 * SR)
        if i % 2 == 0 and (i // 2) % 4 in (0, 2) or (i % 8 == 7):
            k = impact(0.35)[: n - p] * 0.25
            out[p:p + len(k)] += k
        if (i // 2) % 4 in (1, 3) and i % 2 == 0:  # snap/clap
            cn = min(int(0.18 * SR), n - p)
            st = np.arange(cn) / SR
            nz = rng.standard_normal(cn)
            out[p:p + cn] += 0.12 * (nz - onepole_lp(nz, 1500)) * np.exp(-25 * st)
        hn = min(int(0.05 * SR), n - p)
        st = np.arange(hn) / SR
        nz = rng.standard_normal(hn)
        hh = (nz - onepole_lp(nz, 7000)) * np.exp(-90 * st)
        out[p:p + hn] += (0.05 if i % 2 else 0.03) * hh
    # gentle fade-in / out
    fi = int(SR * 1.0)
    out[:fi] *= np.linspace(0, 1, fi)
    fo = int(SR * 2.5)
    out[-fo:] *= np.linspace(1, 0, fo)
    return out


def main():
    d = sys.argv[1] if len(sys.argv) > 1 else "public/sfx"
    os.makedirs(d, exist_ok=True)
    save(f"{d}/whoosh.wav", whoosh(0.55, True), 0.6)
    save(f"{d}/whoosh-down.wav", whoosh(0.5, False), 0.6)
    save(f"{d}/pop.wav", pop())
    save(f"{d}/pop-high.wav", pop(1500, 500, 0.1))
    save(f"{d}/ding.wav", ding())
    save(f"{d}/sparkle.wav", sparkle(), 0.5)
    save(f"{d}/impact.wav", impact())
    save(f"{d}/riser.wav", riser(), 0.5)
    save(f"{d}/click.wav", click())
    save(f"{d}/shutter.wav", shutter())
    save(f"{d}/music-bed.wav", music_bed(), 0.4)
    print("ok", sorted(os.listdir(d)))


if __name__ == "__main__":
    main()
