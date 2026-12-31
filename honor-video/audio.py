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
@memo
def choir(m, d, v):  # a small group singing an open vowel: detuned voices, late shared vibrato, vocal-tract formants
    t = tt(d + .25); r = np.random.default_rng(m * 7 + v); out = 0
    for k in range(5):
        vib = .22 * np.clip((t - .18) / .3, 0, 1) * np.sin(2*np.pi*(5.1 + r.uniform(-.4, .4))*t + r.uniform(0, 6))
        scoop = -.9 * np.exp(-t / .045); w = f(m + r.normal(0, .07)) * 2 ** ((vib + scoop) / 12); ph = np.cumsum(w) / SR + r.uniform()
        out = out + sum(np.sin(2*np.pi*h*ph) / h ** 1.15 for h in range(1, 15) if h * f(m) < 6000)
    form = [(720, 130, 1), (1180, 150, .62), (2650, 260, .26), (3400, 350, .12)] if v == 0 else [(430, 110, 1), (820, 130, .45), (2500, 260, .1)]
    y = sum(a * filt(out, [c - b, c + b], 'band') for c, b, a in form) + .12 * out + .004 * filt(r.normal(size=len(t)), [2500, 7000], 'band')
    return y / np.abs(y).max() * np.minimum(1, t / .055) * np.clip((d + .25 - t) / .25, 0, 1)
# A major / F# minor, four-bar loop; scale-degree melody in eighth notes (None = rest)
chords = [(42, [61,66,69]), (38, [62,66,69]), (45, [61,64,69]), (40, [59,64,68])]
# sung phrases: (beat, length in beats, note)
sung = {0: [(0,1.5,73),(1.5,.5,71),(2,1,69),(3,1,71)], 1: [(0,1.5,69),(1.5,.5,66),(2,2,66)], 2: [(0,1,69),(1,1,71),(2,1.5,73),(3.5,.5,76)], 3: [(0,3,71)],
        4: [(0,1,73),(1,1,76),(2,1.5,78),(3.5,.5,76)], 5: [(0,1.5,74),(1.5,.5,73),(2,1,71),(3,1,69)], 6: [(0,1,73),(1,.5,71),(1.5,.5,69),(2,2,69)], 7: [(0,1,68),(1,1,71),(2,2,69)]}
mel = {k: [None] * 8 for k in range(8)}
for k, fill in {1: (73,74,76), 3: (76,74,73), 5: (76,78,76), 7: (71,73,76)}.items(): mel[k][5:8] = fill
Tf, Ts, fin = TL['Tf'], 10.0, TL['finaleText']; tea = TL['teacher']['t'] - 1
bars = int(np.ceil(T / 2))
for b in range(bars):
    t0 = b * 2.0; root, ch = chords[b % 4]; body = t0 >= Ts; big = t0 >= fin; gate = tea <= t0 < Tf; calm = Tf <= t0 < fin; last = t0 + 2 >= T - 1
    if last: root, ch = 45, [61, 64, 69]
    for m in ch + ([ch[0] + 12] if big or gate else []): add(mus, strings(m, 2.0), t0, .05 if body else .06, (m % 5 - 2) * .25, .5)
    if last:
        for m in (57, 61, 64, 69, 73): add(mus, bell(m), t0, .12, 0, .8)
        add(mus, kick(), t0, .8); add(mus, bass(45), t0, .45); [add(mus, choir(m, 2.2, 0), t0, .16, p, .6) for m, p in ((69, -.3), (73, .3), (64, 0))]; continue
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[2], ch[0] + 12]
    for i, m in enumerate(arp):
        if t0 + i*.25 >= .25: add(mus, marimba(m + 12), t0 + i * .25, (.09 if body else .13) * (1 if i % 2 == 0 else .72), .45 * (-1) ** i, .3)
    if t0 >= 2:
        key = (b % 4) + (4 if (b // 4) % 2 or big else 0)
        for bt, d, m in sung[key]:
            add(mus, choir(m, d * B, 0), t0 + bt * B, .34 if body else .24, -.1, .45); add(mus, choir(m - 12, d * B, 0), t0 + bt * B, .15, .15, .3)
            if big or gate: add(mus, choir(m - 5 if (m - 5) % 12 in (1, 2, 4, 6, 8, 9, 11) else m - 4, d * B, 0), t0 + bt * B, .15, .4, .5)
        for m, p in zip(ch, (-.6, .6, 0)): add(mus, choir(m, 2.0, 1), t0, .075, p, .6)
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
        for p, d in [(0,1),(.25,0),(.75,0),(1.0,1),(1.5,0)]: add(mus, dum() if d else tek(), t0 + p, (.34 if d else .34) * (1 if body else .7), -.25, .15)
        for i in range(16): add(mus, jingle(), t0 + i * .125, .05 * (1 if i % 4 == 2 else .45) * (1.4 if big else 1), .5)
    if calm:
        for i in range(8): add(mus, tek(), t0 + i * .25, .06 + .03 * (t0 - Tf + i * .25), .2 * (-1) ** i, .3)
# effects: file, time of its loudest moment
SONG = os.environ.get('MUSIC')  # with a sung track the effects step back: no pops, softer hits, applause only at the end
SOFT = dict(pop=0, hit=.55, whoosh_a=.8, whoosh_b=.8, shimmer=1.0, big=.7, riser=.6, applause=.75, door=.9) if SONG else {}
def load(n):
    r, x = wavfile.read(f'{here}/sfx/{n}.wav'); x = x / (2**31 if x.dtype == np.int32 else 2**15 if x.dtype == np.int16 else 1.0); x = x if x.ndim > 1 else np.stack([x, x], 1)
    if r != SR: x = np.stack([np.interp(np.arange(0, len(x), r / SR), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    m = np.abs(x).max(1); return x / m.max(), int(np.argmax(m)) / SR
F = {n: load(n) for n in 'whoosh_a whoosh_b hit shimmer pop riser big door firework_1 firework_2 firework_3 applause'.split()}
def cue(n, t, g, send=0.0, align=True):
    x, pk = F[n]; g *= SOFT.get(n, 1)
    if not g or (SONG and n == 'applause' and t < fin - .1): return
    add(sfx, x, t - (pk if align else 0), g, 0, send)
def chime(t, base, g=.1):
    for i, m in enumerate([0, 4, 7, 12]): add(sfx, bell(base + m), t + i * .0625, g, -.4 + i * .27, .7)
cue('hit', 1.6, .4); cue('shimmer', 1.75, .3, .3); chime(1.5, 69); cue('hit', 3.6, .35); cue('pop', 3.8, .3); cue('pop', 4.2, .25)
cue('riser', 7.0, .3); cue('door', 7.05, .5, .3, False); cue('big', 7.1, .4); cue('whoosh_a', 7.8, .5); cue('applause', 7.2, .16, 0, False)
for i, b in enumerate(TL['boards']):
    t = b['t']; cue('whoosh_a' if i % 2 else 'whoosh_b', t - .4, .42 if i % 2 else .26); cue('hit', t + .02, .32); cue('pop', t + .22, .28); cue('pop', t + .6, .2); cue('shimmer', t + .45, .2, .3); chime(t, [73, 73, 69, 76][int(t // 2) % 4], .085)
for d in (TL['teacher'], TL['principal']): cue('whoosh_a', d['t'] - .4, .5); cue('big', d['t'] + .02, .42); cue('shimmer', d['t'] + .4, .3, .4); chime(d['t'], 69, .13); cue('applause', d['t'], .17, 0, False)
cue('whoosh_a', Tf + .5, .5); cue('whoosh_b', Tf + 2.3, .25); cue('shimmer', Tf + 1.4, .3, .4); cue('riser', fin, .32); cue('big', fin + .02, .6); chime(fin, 69, .15); cue('applause', fin, .34, 0, False); cue('applause', fin + 3.6, .28, 0, False)
for k in range(9): cue(f'firework_{k % 3 + 1}', fin + .55 + k * .95, .3, .15)
# room, ducking, master
n = int(1.7 * SR); ir = np.stack([np.random.default_rng(s).normal(size=n) for s in (1, 2)], 1) * np.exp(-np.arange(n) / SR * 4.2)[:, None]; ir = filt(filt(ir, 5500, 'low'), 250, 'high'); ir /= np.sqrt((ir**2).sum(0))
rv = np.stack([fftconvolve(wet[:, c], ir[:, c])[:len(wet)] for c in (0, 1)], 1) * .55
env = np.abs(sfx).max(1); env = sosfilt(butter(1, 5, 'low', fs=SR, output='sos'), env); duck = 1 / (1 + 1.3 * np.clip(env, 0, 1))
x = (mus * 1.15 + rv) * duck[:, None] + sfx * .85; x = filt(x, 32, 'high')[:N]; hi = filt(x, 5000, 'high'); x = x + .55 * filt(x, 1500, 'high') + .8 * hi
x = np.tanh(x * 1.25 / np.percentile(np.abs(x), 99.7) * .62) ; t = np.arange(N) / SR
if SONG:  # supplied track, kept clean: level, light ducking under the effects, long fade
    import subprocess
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-stream_loop', '-1', '-ss', os.environ.get('MUSIC_START', '0'), '-i', SONG, '-t', str(T), '-af', 'loudnorm=I=-16:TP=-2:LRA=11', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], stdout=subprocess.PIPE, check=True).stdout
    y = np.zeros((N, 2)); z = np.frombuffer(raw, np.float32).reshape(-1, 2)[:N]; y[:len(z)] = z
    d = 1 / (1 + .7 * np.clip(env[:N], 0, 1)); x = y * d[:, None] * np.clip((T - t) / 3, 0, 1)[:, None] + filt(sfx[:N], 40, 'high') * .5; x /= max(1, np.abs(x).max())
x *= (np.clip(t / .05, 0, 1) * np.clip((T - t) / 1.4, 0, 1))[:, None]
wavfile.write(f'{here}/out/raw.wav', SR, (x * .9 * 32767).astype(np.int16))
os.system(f'ffmpeg -v error -y -i "{here}/out/raw.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=192000,alimiter=limit=0.46:level=false,aresample=48000" "{here}/out/sound.wav"')
