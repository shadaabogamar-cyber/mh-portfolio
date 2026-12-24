"""Workshop foley helpers. Recordings live in 08_Sound_Effects/foley; make_foley.py writes a starter set, your own recordings replace them file by file."""
import os, subprocess, shutil, glob, numpy as np
from scipy import signal
SR = 48000; rng = np.random.default_rng(11); HERE = os.path.dirname(os.path.abspath(__file__))
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def edge(x, a=0.002, r=0.006):
    n = len(x); na = max(1, int(a * SR)); nr = max(1, int(r * SR)); x = x.copy()
    x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def sweep(f0, f1, d, curve=3.0):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-curve * t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def svf(x, fc, q=0.6):          # time-varying band-pass (state variable)
    low = band = 0.0; out = np.empty(len(x)); f = 2 * np.sin(np.pi * np.minimum(fc, SR / 6.5) / SR)
    for i in range(len(x)):
        low += f[i] * band; high = x[i] - low - q * band; band += f[i] * high; out[i] = band
    return out

# ---------- SFX generators (mono) ----------
def pop(f0=560, f1=250, d=0.11, tau=0.03):
    t = tt(d); s = sweep(f0, f1, d, 6) * np.exp(-t / tau); s += 0.25 * sweep(f0 * 2, f1 * 2, d, 6) * np.exp(-t / (tau * 0.6))
    return edge(s, 0.0015, 0.01)
def tick(f=2300, d=0.035):
    t = tt(d); s = hp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.004) * 0.5 + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.008)
    return edge(s, 0.0005, 0.004)
def click(d=0.07):
    t = tt(d); s = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.012) * 0.9; s[:len(tick())] += tick(2900) * 0.7
    return edge(s, 0.0005, 0.01)
def whoosh(d=0.42, f0=350, f1=3200, f2=900, peak=0.45, q=0.7):
    n = int(d * SR); t = np.arange(n) / n
    fc = np.where(t < peak, f0 * (f1 / f0) ** (t / peak), f1 * (f2 / f1) ** ((t - peak) / (1 - peak)))
    env = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    return edge(svf(rng.standard_normal(n), fc, q) * env, 0.004, 0.02)
def impact(d=0.9):
    t = tt(d); f = 40 + 62 * np.exp(-t / 0.045); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24)
    s += lp(rng.standard_normal(len(t)), 170) * np.exp(-t / 0.07) * 1.6; s += hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.004) * 0.12
    return edge(np.tanh(s * 1.4) / 1.2, 0.001, 0.05)
def riser(d=0.6):
    n = int(d * SR); t = np.arange(n) / n; fc = 300 * (16) ** t
    s = svf(rng.standard_normal(n), fc, 0.5) * t ** 2.4 + 0.18 * np.sin(2 * np.pi * np.cumsum(220 * 3.2 ** t) / SR) * t ** 2
    return edge(s, 0.01, 0.006)
def scribble(d=0.3):
    t = tt(d); m = 0.55 + 0.45 * np.sin(2 * np.pi * 21 * t + 3 * np.sin(2 * np.pi * 5 * t))
    return edge(bp(rng.standard_normal(len(t)), 1800, 6000) * m * np.sin(np.pi * t / d) ** 0.7, 0.01, 0.03)
def gliss(f0, f1, d=0.32):
    t = tt(d); s = sweep(f0, f1, d, 3.5) + 0.3 * sweep(f0 * 2, f1 * 2, d, 3.5)
    return edge(s * np.sin(np.pi * t / d) ** 0.8, 0.01, 0.03)
def thud(d=0.2, f=120):
    t = tt(d); s = sweep(f, f * 0.5, d, 5) * np.exp(-t / 0.045) + lp(rng.standard_normal(len(t)), 400) * np.exp(-t / 0.02) * 0.5
    return edge(s, 0.001, 0.02)
def suck(d=0.3):                # reverse swell that cuts dead
    return edge(whoosh(d * 1.6, 300, 2600, 2400, 0.92, 0.6)[: int(d * SR)] if False else whoosh(d, 2600, 500, 2200, 0.9, 0.6), 0.01, 0.004)
def chime(f=880, d=0.9):        # warm bell for the logo-less end hit (no sparkle)
    t = tt(d); s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (0.35 / m)) for m, a in ((1, 1), (2.0, 0.35), (3.01, 0.12)))
    return edge(s, 0.003, 0.05)
def spin(d=0.95, n=22):         # clock hands racing: accelerating then settling ticks
    out = np.zeros(int(d * SR)); u = np.linspace(0, 1, n); pos = (3 * u ** 2 - 2 * u ** 3) * (d - 0.05)
    for i, p in enumerate(pos):
        k = tick(1500 + 900 * np.sin(np.pi * u[i])) * (0.5 + 0.5 * np.sin(np.pi * u[i])); a = int(p * SR); out[a:a + len(k)] += k[: len(out) - a]
    return out
def stretch(d=0.7, tone=1.0, land=0.0):     # kashida: no pitch glide. A soft brush of air whose level and brightness follow the real speed of the stretch
    n = int((d + 0.12) * SR); p = np.linspace(0, 1, 4000)
    bx = 3 * (1 - p) ** 2 * p * 0.62 + 3 * (1 - p) * p ** 2 * 0.12 + p ** 3; by = 3 * (1 - p) * p ** 2 + p ** 3          # same ease as the picture
    x = np.linspace(0, (d + 0.12) / d, n); y = np.interp(x, bx, by); v = np.gradient(y); v = np.convolve(v, np.hanning(int(0.05 * SR)), "same"); v = np.clip(v / v.max(), 0, 1)
    air = lp(svf(rng.standard_normal(n), (260 + 1150 * v) * tone, 0.95), 3200); body = lp(rng.standard_normal(n), 240)
    s = (air / np.abs(air).max() + 0.35 * body / np.abs(body).max()) * v ** 0.75
    if land: k = pop(250, 150, 0.12, 0.028); a = int(d * 0.72 * SR); m = min(len(k), n - a); s[a:a + m] += k[:m] * land      # felt-soft touch as it settles
    return edge(s, 0.02, 0.05)
def typing(times):
    d = times[-1] - times[0] + 0.06; out = np.zeros(int(d * SR))
    for x in times:
        k = tick(rng.uniform(1700, 2600)) * rng.uniform(0.6, 1); a = int((x - times[0]) * SR); out[a:a + len(k)] += k[: len(out) - a]
    return out

GEN = dict(pop=pop, tick=tick, click=click, whoosh=whoosh, impact=impact, riser=riser, scribble=scribble, gliss=gliss, thud=thud, suck=suck, chime=chime, spin=spin, stretch=stretch)
# ---------- recordings from 08_Sound_Effects/foley ----------
FD = HERE + "/../08_Sound_Effects/foley/"; _C = {}
def load(name):
    if name not in _C:
        loc = FD + name.split("/")[-1]
        if not os.path.exists(loc): raise SystemExit("missing sound: 08_Sound_Effects/foley/" + name.split("/")[-1] + "  (run make_foley.py, or put your own recording there under this name)")
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", loc, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        _C[name] = np.frombuffer(b, np.float32).astype(float)
    return _C[name]
def env(x, ms=10): h = int(ms * SR / 1000); return np.sqrt(np.convolve(x ** 2, np.ones(h) / h, "same"))
def level(x): return x * min(0.6 / (np.abs(x).max() + 1e-9), 1 / (3.2 * env(x, 30).max() + 1e-9))      # even loudness between sharp and soft recordings
def foley(f, d=None, a=0.0, rate=1.0, lo=60, hi=None, fade=0.04, at="on"):
    x = hp(load(f), lo); x = lp(x, hi) if hi else x; e = env(x)
    i = max(0, int(np.argmax(e > 0.12 * e.max())) - 96) + int(a * SR); x = x[i:]                      # starts exactly on its attack
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if d: x = x[:int(d * SR)]
    else: e = env(x); x = x[:min(len(x), int(np.nonzero(e > 0.02 * e.max())[0][-1]) + 400)]
    return level(edge(x, 0.001, min(fade, len(x) / SR / 2)))
def texture(f, d, grain=0.07, seed=5, thr=0.4):      # endless even surface from a short recording (random overlapping grains)
    r = np.random.default_rng(seed); x = hp(load(f), 90); e = env(x, 20); g = int(grain * SR); ok = np.nonzero(e[:-g] > thr * e.max())[0]; n = int(d * SR); out = np.zeros(n + g); w = np.hanning(g)
    for p in range(0, n, g // 4): s = r.choice(ok); k = x[s:s + g]; out[p:p + g] += k / (np.sqrt((k ** 2).mean()) + 1e-6) * w
    return out[:n]
PULL = os.environ.get("PULL", "pen")
def stretch(d=0.7, land=0.0, tone=1.0):       # kashida = one stroke of a reed pen: pressure and brightness follow the real speed of the stretch
    n = int((d + 0.10) * SR); p = np.linspace(0, 1, 4000)
    bx = 3 * (1 - p) ** 2 * p * 0.62 + 3 * (1 - p) * p ** 2 * 0.12 + p ** 3; by = 3 * (1 - p) * p ** 2 + p ** 3
    y = np.interp(np.linspace(0, (d + 0.10) / d, n), bx, by); v = np.gradient(y); v = np.convolve(v, np.hanning(int(0.04 * SR)), "same"); v = np.clip(v / v.max(), 0, 1)
    if PULL == "tape": a = texture("2/Duct Tape.wav", d + 0.10, 0.05, thr=0.3); s = lp(a, 5200) * v ** 0.6
    elif PULL == "leather": a = texture("2/Leather.wav", d + 0.10, 0.16, thr=0.3); s = lp(a, 2600) * v ** 0.5
    else: a = texture("2/Pencil Drawing.wav", d + 0.10, 0.11); s = (lp(a, 1500) * 1.3 * v ** 0.45 + lp(hp(a, 1500), 5200) * 0.8 * v ** 1.2)
    s = s / np.abs(s).max()
    if land: k = foley("2/Thud 5.wav"); q = int(d * 0.62 * SR); m = min(len(k), n - q); s[q:q + m] += k[:m] * land
    return level(edge(s, 0.01, 0.06))
GEN.update(foley=foley, stretch=stretch)
# ---------- cue sheet: (time s, name, generator, kwargs, gain dB, pan -1..1, reverb send 0..1, visual event) ----------
GEN["typing"] = typing
