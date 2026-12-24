"""mix_lib.py - foley cue sheet, real-music bed locked to the film's beat grid, and the final mix. The voice is only turned up; its timing is never touched."""
import sys, os, re, csv, json, subprocess, numpy as np, soundfile as sf
from scipy import signal
HERE0 = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE0); from sfx_lib import *
DUR = json.load(open('film.json', encoding='utf8'))['dur']; N = int(DUR * SR); OUT = '../11_Audio_Stems/'; os.makedirs(OUT, exist_ok=True); Q = []
def cue(t, gen, db, pan=0., rev=.12, what='', **k): Q.append((t, gen, k, db, pan, rev, what))
def fol(t, f, db, pan=0., rev=.1, what='', **k): cue(t, 'foley', db, pan, rev, what, f='2/' + f + '.wav', **k)
def page(t, db, alt=0): fol(t - .10, 'Paper Flip 2' if alt else 'Paper Flip', db, .25 if alt else -.25, .15, 'scene change'); fol(t, 'Box Empty', db - 2, 0, .12, 'scene change, body', lo=45)
def keys(a, b, n, db, pan=.2): cue(a, 'typing', db, pan, .05, 'typing', times=list(np.linspace(a, b, n)))
def pan2(x, p): a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def sfx():
    dry = np.zeros((N + SR, 2)); wet = np.zeros((N + SR, 2))
    for t, gen, k, db, pan, rev, what in Q:
        x = GEN[gen](**k); x = x / (np.abs(x).max() + 1e-9) * .6 if gen != 'foley' else x; y = pan2(x * 10 ** (db / 20), pan); a = max(0, int(round(t * SR))); n = min(len(y), len(dry) - a); dry[a:a + n] += y[:n]; wet[a:a + n] += y[:n] * rev
    r = np.random.default_rng(5); n = int(.9 * SR); ir = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / .16)[:, None]; ir = signal.sosfilt(signal.butter(2, [250, 6000], 'band', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    out = dry + 1.6 * np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:len(dry)] for c in (0, 1)], 1); csv.writer(open('../08_Sound_Effects/cue_sheet.csv', 'w', newline='', encoding='utf-8-sig')).writerows([('time_s', 'sound', 'gain_db', 'pan', 'event')] + [(round(q[0], 2), q[2].get('f', q[1]).replace('2/', ''), q[3], q[4], q[6]) for q in sorted(Q, key=lambda q: q[0])]); return out[:N]

def filt(x, kind, f, o=4): return signal.sosfiltfilt(signal.butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def lufs(x):
    f = OUT + '_t.wav'; sf.write(f, x.astype(np.float32), SR, subtype='FLOAT'); e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf-8', 'replace'); os.remove(f)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float((re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e) or ['-99'])[-1])   # a silent stem has no peak
def music(M):
    """M: src, bpm (song), beat (film, seconds), drop (song time of the drop after stretching), parts [(film_in, film_out, beats after the song's drop)], end (film time of the last hit)"""
    if not os.path.exists(M['src']): print('NO SONG at', M['src'], '- mixing voice and effects only'); return np.zeros((N, 2))
    ST = M['beat'] / (60 / M['bpm']); tmp = OUT + '_st.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', M['src'], '-af', 'rubberband=tempo=%.5f:transients=crisp' % (1 / ST), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le', tmp], check=True); m, _ = sf.read(tmp); os.remove(tmp); bed = np.zeros((N, 2)); P = M['parts']
    def lay(s, x0, x1, fi=.003, fo=.006):
        i, j = int(x0 * SR), min(N, int(x1 * SR)); k = int(s * SR); x = m[k:k + j - i].copy(); p, q = int(fi * SR), int(fo * SR); x[:p] *= np.linspace(0, 1, p)[:, None]; x[-q:] *= np.linspace(1, 0, q)[:, None]; bed[i:i + len(x)] += x
    def tapestop(s, x0, d=.34):
        n = int(d * SR); k = int(s * SR); seg = m[k:k + SR]; p = np.cumsum(np.linspace(1, 0, n) ** 1.3); i = int(x0 * SR); bed[i:i + n] += np.stack([np.interp(p, np.arange(len(seg)), seg[:, c]) for c in (0, 1)], 1) * np.linspace(1, 0, n)[:, None]
    for n_, (a, b, off) in enumerate(P):
        s = M['drop'] + off * M['beat']; last = n_ == len(P) - 1; lay(s, a, b + (.16 if last else 0), fo=.05 if last else .006)
        if n_ == 0 and len(P) > 1: tapestop(s + b - a, b)
    END = M['end']; k = int((s + END - a) * SR); hit = m[k:k + int(.16 * SR)]; r = np.random.default_rng(9); n = int(.9 * SR); ir = filt(r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / .17)[:, None], 'low', 4500, 2); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([signal.fftconvolve(hit[:, c], ir[:, c]) for c in (0, 1)], 1); i = int(END * SR); n = min(len(w), N - i); bed[i:i + n] += .5 * w[:n] * np.interp(np.arange(n) / SR, [0, .5, .7], [1, .7, 0])[:, None]
    t = np.arange(N) / SR; bed = filt(bed, 'high', 30, 2); play = np.where(t < END, sum(((t >= a) & (t < b)).astype(float) for a, b, _ in P), 0.); W = np.hanning(3 * SR); lv = np.sqrt(np.maximum(signal.fftconvolve((bed ** 2).mean(1) * play, W, 'same') / np.maximum(signal.fftconvolve(play, W, 'same'), 1), 1e-9)); ref = np.sqrt((bed[play > 0] ** 2).mean())
    g = np.clip(ref / lv, .7, 1.5); g = np.where(t < M.get('soft_until', 0), g * .9, g); return bed * g[:, None]          # one steady level
def mix(M):
    x, sr = sf.read('../02_Voiceover/vo_48k.wav'); assert sr == SR; x = x if x.ndim == 1 else x.mean(1); vo = np.zeros((N, 2)); n = min(N, len(x)); vo[:n] = x[:n, None]; fx = sfx(); bed = music(M); V = lufs(vo)[0]
    bed = bed - .5 * filt(bed, 'band', [800, 4200], 1); bed *= 10 ** ((V - float(os.environ.get('UNDER', '7.2')) - lufs(bed)[0]) / 20) if bed.any() else 1; fx *= 10 ** ((V - float(os.environ.get('SFXU', '12.5')) - lufs(fx)[0]) / 20)
    def env(x, a): w = np.hanning(int(a * SR)); return np.sqrt(np.maximum(signal.fftconvolve((x ** 2).mean(1), w / w.sum(), 'same'), 1e-12))
    S = filt(bed, 'band', [800, 4600], 2); ve = env(filt(vo, 'band', [900, 4200], 2), .25); need = np.clip(7.5 - 20 * np.log10(ve / env(S, .25)), 0, 10) * np.clip((env(vo, .15) / .012 - .5) * 2, 0, 1); need = np.repeat(signal.order_filter(need[::480], np.ones(31), 30), 480)[:N]; w = np.hanning(int(.3 * SR)); need = signal.fftconvolve(need, w / w.sum(), 'same'); bed = bed - S * (1 - 10 ** (-need / 20))[:, None]
    m = vo + bed + fx; g = 10 ** ((-14 - lufs(m)[0]) / 20)
    for _ in range(3):
        sf.write(OUT + '_a.wav', (m * g).astype(np.float32), SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '_a.wav', '-af', 'aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=false,aresample=48000', '-c:a', 'pcm_s24le', OUT + 'MIX_master.wav'], check=True); I, Pk = lufs(sf.read(OUT + 'MIX_master.wav')[0]); g0 = g; g *= 10 ** ((-14 - I) / 20)
    os.remove(OUT + '_a.wav')
    for nme, x in (('MUSIC_bed', bed), ('VO_voiceover', vo), ('SFX_stem', fx)): sf.write(OUT + nme + '.wav', np.clip(x * g0, -1, 1).astype(np.float32), SR, subtype='PCM_24')
    R = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); bv, bb, bf = (filt(y, 'band', [900, 4200], 2) for y in (vo, bed, fx)); h = SR // 2; ld = [(i / 2, round(float(R(bv[i * h:(i + 1) * h]) - R((bb + bf)[i * h:(i + 1) * h])), 1)) for i in range(int(DUR * 2)) if R(vo[i * h:(i + 1) * h]) > R(vo) - 8]
    print('master %.1f LUFS, peak %.1f dBTP | stems VO %.1f MUSIC %.1f SFX %.1f' % ((I, Pk) + tuple(lufs(x * g0)[0] for x in (vo, bed, fx)))); ld and print('voice lead over music+sfx in the speech band: min %.1f median %.1f; under 4 dB:' % (min(v for _, v in ld), np.median([v for _, v in ld])), [x for x in ld if x[1] < 4]); print('bed per second:', [round(float(R(bed[i * SR:(i + 1) * SR] * g0))) for i in range(int(DUR))])
