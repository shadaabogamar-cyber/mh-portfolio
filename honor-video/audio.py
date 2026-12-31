"""Original score and sound effects, built from out/timeline.json. Every reveal lands on a beat (120 BPM)."""
import json, os, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; here = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(f'{here}/out/timeline.json'))
T = TL['total']; N = int(T * SR); B = 0.5; rs = np.random.default_rng(4)
def bus(): return np.zeros((N + SR * 4, 2))
mus, sfx, wet = bus(), bus(), bus()
def add(b, x, t, g=1.0, pan=0.0, send=0.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    n = min(len(x), len(b) - i)
    if n <= 0: return
    b[i:i+n] += x[:n] * g
    if send: wet[i:i+n] += x[:n] * g * send
f = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, c, k: sosfilt(butter(2, c, k, fs=SR, output='sos'), x, axis=0)
tt = lambda d: np.arange(int(d * SR)) / SR
cache = {}
def memo(fn):
    def g(*a):
        k = (fn.__name__, a)
        if k not in cache: cache[k] = fn(*a)
        return cache[k]
    return g
@memo
def marimba(m):
    t = tt(1.0); w = f(m); return (np.sin(2*np.pi*w*t)*np.exp(-t*6) + .32*np.sin(2*np.pi*w*3.93*t)*np.exp(-t*16) + .1*np.sin(2*np.pi*w*9.2*t)*np.exp(-t*40)) * np.minimum(1, t/.002)
@memo
def bell(m):
    t = tt(1.8); w = f(m); return sum(a*np.sin(2*np.pi*w*r*t)*np.exp(-t*d) for a, r, d in [(1,1,2.6),(.4,2.76,5),(.2,5.4,9)]) * np.minimum(1, t/.002)
@memo
def oud(m):  # plucked string pair
    out = 0
    for det in (0.9985, 1.0015):
        p = SR / (f(m) * det); n = int(p); L = int(SR * 1.1); y = np.zeros(L + n + 2); y[1:n+1] = filt(rs.uniform(-1, 1, n), 4200, 'low'); fr = p - n
        for s in range(n + 1, L, n - 1):
            e = min(s + n - 1, L); a = y[s-n:e-n]; b = y[s-n-1:e-n-1]; y[s:e] = .9945 * ((1 - .5 - fr*.3) * a + (.5 + fr*.3) * b)
        out = out + y[1:L]
    t = np.arange(len(out)) / SR; return filt(out, 90, 'high') * np.exp(-t * 2.2) * np.minimum(1, (t[-1]-t)/.05)
@memo
def bass(m):
    t = tt(.55); w = f(m); return np.tanh(1.5*(np.sin(2*np.pi*w*t) + .3*np.sin(4*np.pi*w*t))) * np.exp(-t*3.2) * np.minimum(1, t/.006) * np.minimum(1, (.55-t)/.05)
@memo
def strings(m, d):
    t = tt(d + .5); x = sum(((t * f(m) * k + p) % 1) * 2 - 1 for k, p in [(.996,0),(1,.3),(1.004,.7)]); x = filt(x, 2100, 'low'); return x * np.minimum(1, t/.22) * np.clip((d + .5 - t)/.5, 0, 1) / 3
@memo
def kick():
    t = tt(.35); return np.sin(2*np.pi*(46*t + 90*.035*(1-np.exp(-t/.035)))) * np.exp(-t*11)
@memo
def dum():
    t = tt(.4); return np.sin(2*np.pi*(82*t + 45*.03*(1-np.exp(-t/.03)))) * np.exp(-t*12) + .1*filt(rs.normal(size=len(t)), 900, 'low')*np.exp(-t*60)
@memo
def tek():
    t = tt(.14); return filt(rs.normal(size=len(t)), [1700, 6500], 'band')*np.exp(-t*48)*1.4 + .35*np.sin(2*np.pi*760*t)*np.exp(-t*50)
@memo
def clap(v):
    r = np.random.default_rng(v); t = tt(.22); x = filt(r.normal(size=len(t)), [900, 4200], 'band'); return x * sum(np.where(t > o, np.exp(-(t-o)*k), 0) for o, k in [(0,190),(.011,190),(.023,30)])
@memo
def jingle():
    t = tt(.12); return filt(rs.normal(size=len(t)), 7200, 'high') * np.exp(-t*34)
# D major, four-bar loop; scale-degree melody in eighth notes (None = rest)
chords = [(38, [62,66,69]), (45, [61,64,69]), (47, [62,66,71]), (43, [62,67,71])]
mel = {0: [74,None,78,79,81,None,78,None], 1: [76,None,73,76,81,79,78,76], 2: [78,None,74,78,83,None,81,79], 3: [79,78,76,74,76,None,None,None],
       4: [81,None,81,83,81,79,78,None], 5: [79,78,76,None,73,76,81,None], 6: [83,None,83,85,86,None,83,81], 7: [79,81,83,81,79,78,76,None]}
Tf, Ts, fin = TL['Tf'], 10.0, TL['finaleText']; tea = TL['teacher']['t'] - 1
bars = int(np.ceil(T / 2))
for b in range(bars):
    t0 = b * 2.0; root, ch = chords[b % 4]; body = t0 >= Ts; big = t0 >= fin; gate = tea <= t0 < Tf; calm = Tf <= t0 < fin; last = t0 + 2 >= T - 1
    if last: root, ch = chords[0]
    for m in ch + ([ch[0] + 12] if big or gate else []): add(mus, strings(m, 2.0), t0, .05 if body else .06, (m % 5 - 2) * .25, .5)
    if last:
        for m in (62, 66, 69, 74, 78): add(mus, bell(m), t0, .12, 0, .8)
        add(mus, kick(), t0, .8); add(mus, bass(38), t0, .45); continue
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[2], ch[0] + 12]
    for i, m in enumerate(arp):
        if t0 + i*.25 >= .25: add(mus, marimba(m + 12), t0 + i * .25, (.17 if body else .15) * (1 if i % 2 == 0 else .72), .45 * (-1) ** i, .3)
    if body or t0 >= 2:  # melody
        line = mel[(b % 4) + (4 if (b // 4) % 2 else 0)]
        for i, m in enumerate(line):
            if m is None or (calm and i % 2): continue
            tm = t0 + i * .25
            add(mus, oud(m - 12), tm, .42 if body else .24, -.12, .25)
            if big or gate or (body and (b // 4) % 2): add(mus, bell(m + 12), tm, .055, .3, .6)
    if body and not calm:
        for i, k in enumerate([1, 0, .55, .45, 1, .35, .6, 0]):
            if k: add(mus, bass(root if i % 4 != 3 else root + 7), t0 + i * .25, .17 * k)
        for i in (0, 1, 2, 3): add(mus, kick(), t0 + i * B, .4 if i % 2 == 0 else .3)
        for i in (1, 3): add(mus, clap(b % 4 * 2 + i), t0 + i * B, .38, .1, .3)
    if t0 >= 4 and not calm:  # maqsum
        for p, d in [(0,1),(.25,0),(.75,0),(1.0,1),(1.5,0)]: add(mus, dum() if d else tek(), t0 + p, (.2 if d else .3) * (1 if body else .7), -.25, .15)
        for i in range(16): add(mus, jingle(), t0 + i * .125, .05 * (1 if i % 4 == 2 else .45) * (1.4 if big else 1), .5)
    if calm:
        for i in range(8): add(mus, tek(), t0 + i * .25, .06 + .03 * (t0 - Tf + i * .25), .2 * (-1) ** i, .3)
# effects: file, time of its loudest moment
def load(n):
    r, x = wavfile.read(f'{here}/sfx/{n}.wav'); x = x / (2**31 if x.dtype == np.int32 else 2**15 if x.dtype == np.int16 else 1.0); x = x if x.ndim > 1 else np.stack([x, x], 1)
    if r != SR: x = np.stack([np.interp(np.arange(0, len(x), r / SR), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    m = np.abs(x).max(1); return x / m.max(), int(np.argmax(m)) / SR
F = {n: load(n) for n in 'whoosh_a whoosh_b hit shimmer pop riser big door firework_1 firework_2 firework_3 applause'.split()}
def cue(n, t, g, send=0.0, align=True): x, pk = F[n]; add(sfx, x, t - (pk if align else 0), g, 0, send)
def chime(t, base, g=.1):
    for i, m in enumerate([0, 4, 7, 12]): add(sfx, bell(base + m), t + i * .0625, g, -.4 + i * .27, .7)
cue('hit', 1.6, .4); cue('shimmer', 1.75, .3, .3); chime(1.5, 74); cue('hit', 3.6, .35); cue('pop', 3.8, .3); cue('pop', 4.2, .25)
cue('riser', 7.0, .3); cue('door', 7.05, .5, .3, False); cue('big', 7.1, .4); cue('whoosh_a', 7.8, .5); cue('applause', 7.2, .16, 0, False)
for i, b in enumerate(TL['boards']):
    t = b['t']; cue('whoosh_a' if i % 2 else 'whoosh_b', t - .4, .42 if i % 2 else .26); cue('hit', t + .02, .32); cue('pop', t + .22, .28); cue('pop', t + .6, .2); cue('shimmer', t + .45, .2, .3); chime(t, [74, 73, 74, 74][int(t // 2) % 4], .085)
for d in (TL['teacher'], TL['principal']): cue('whoosh_a', d['t'] - .4, .5); cue('big', d['t'] + .02, .42); cue('shimmer', d['t'] + .4, .3, .4); chime(d['t'], 74, .13); cue('applause', d['t'], .17, 0, False)
cue('whoosh_a', Tf + .5, .5); cue('whoosh_b', Tf + 2.3, .25); cue('shimmer', Tf + 1.4, .3, .4); cue('riser', fin, .32); cue('big', fin + .02, .6); chime(fin, 74, .15); cue('applause', fin, .34, 0, False); cue('applause', fin + 3.6, .28, 0, False)
for k in range(9): cue(f'firework_{k % 3 + 1}', fin + .55 + k * .95, .3, .15)
# room, ducking, master
n = int(1.7 * SR); ir = np.stack([np.random.default_rng(s).normal(size=n) for s in (1, 2)], 1) * np.exp(-np.arange(n) / SR * 4.2)[:, None]; ir = filt(filt(ir, 5500, 'low'), 250, 'high'); ir /= np.sqrt((ir**2).sum(0))
rv = np.stack([fftconvolve(wet[:, c], ir[:, c])[:len(wet)] for c in (0, 1)], 1) * .55
env = np.abs(sfx).max(1); env = sosfilt(butter(1, 5, 'low', fs=SR, output='sos'), env); duck = 1 / (1 + 1.3 * np.clip(env, 0, 1))
x = (mus * 1.15 + rv) * duck[:, None] + sfx * .85; x = filt(x, 32, 'high')[:N]; hi = filt(x, 5000, 'high'); x = x + .55 * filt(x, 1500, 'high') + .8 * hi
x = np.tanh(x * 1.25 / np.percentile(np.abs(x), 99.7) * .62) ; t = np.arange(N) / SR; x *= (np.clip(t / .05, 0, 1) * np.clip((T - t) / 1.4, 0, 1))[:, None]
wavfile.write(f'{here}/out/raw.wav', SR, (x * .9 * 32767).astype(np.int16))
os.system(f'ffmpeg -v error -y -i "{here}/out/raw.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=192000,alimiter=limit=0.66:level=false,aresample=48000" "{here}/out/sound.wav"')
