# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""104 beats at 128 bpm, D harmonic minor: dark oriental deep bass, half-time clap, lone pluck and breathy lead. Original melody."""
import os, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ["MOTION_REEL_SKILL"] + "/scripts")
from dsp import *
BPM, N = 128, 104
P = 60 / BPM; D = N * P
HERE = Path(__file__).resolve().parent
drums, perc, bass, music, lead, fx = (Bus(D, BPM) for _ in range(6))
CH = [(["D3","A3","D4","F4"],"D2"), (["Bb2","F3","Bb3","D4"],"Bb1"), (["G2","D3","G3","Bb3"],"G1"), (["A2","E3","A3","C#4"],"A1")]
DROPS = [(8, 19), (20, 55), (68, 83), (84, 90), (92, 100)]
full = lambda b: any(a <= b < z for a, z in DROPS)
gap = (19, 55, 83, 90, 91)
def sub(note, beats, glide=None):                       # long saturated 808-style bass
    n = int(beats * P * SR); t = np.arange(n) / SR; f = np.full(n, hz(note))
    if glide: k = int(.7 * n); f[k:] = np.geomspace(hz(note), hz(glide), n - k)
    ph = 2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-t * 55))) / SR
    x = np.tanh(2.1 * np.sin(ph)) + .16 * np.tanh(3 * np.sin(2 * ph))
    return x * np.minimum(1, t / .004) * np.exp(-t * .9) * np.minimum(1, (n - np.arange(n)) / (.03 * SR))
def reed(note, beats, bend=0.):                         # breathy flute-like voice with a slide in and late vibrato
    n = int(beats * P * SR); t = np.arange(n) / SR; f0 = hz(note)
    f = f0 * 2 ** (bend * np.exp(-t * 16) / 12 + .22 * np.clip((t - .18) / .3, 0, 1) * np.sin(2 * np.pi * 5.4 * t) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .34 * np.sin(2 * ph) + .2 * np.sin(3 * ph) + .07 * np.sin(5 * ph)
    air = filt(np.random.default_rng(int(f0)).normal(size=n), "bandpass", (f0 * 1.5, min(9000, f0 * 6))) * .16
    return (x + air) * np.minimum(1, t / .05) * np.minimum(1, (n - np.arange(n)) / (.09 * SR)) * .5
theka = ["dha","ti","na","ka","dhi","na","ti","na"]
for bar in range(25):
    b = bar * 4; notes, root = CH[bar % 4]
    if b < 100: music.add(pad_chord(notes, 4 * P * 1.01, (450, 1500) if bar % 2 else (1500, 500), attack=.25, release=.3), b, .5)
    for i in range(4):
        t = b + i
        if t >= 100 or t in gap: continue
        if full(t):
            for o, g in ({0: [(0, 1.), (.75, .6)], 1: [(.5, .8)], 2: [], 3: [(.25, .55), (.5, .9)]}[i]): drums.add(kick(), t + o, g)
            if i == 2: drums.add(clap(), t, .72); drums.add(clap(True), t, .3, .1)
            for s in range(4): drums.add(hat(), t + s * .25, [.2, .09, .15, .09][s], [-.3, .2, .3, -.2][s])
            if i == 3 and bar % 2: [drums.add(hat(), t + .5 + k / 12, .1 + .02 * k, .35) for k in range(6)]
            if i in (1, 3): drums.add(hat(True), t + .5, .2, .25)
            perc.add(bol(theka[i * 2], sa=hz("D5")), t, .34, -.25); perc.add(bol(theka[i * 2 + 1], sa=hz("D5")), t + .75, .28, .25)
        else:
            if t >= 2 and i % 2 == 0: drums.add(kick(True), t, .55)
            drums.add(hat(), t + .5, .1, .3)
    nxt = CH[(bar + 1) % 4][1]
    if full(b): bass.add(sub(root, 1.6), b, .8); bass.add(sub(root, 1.2), b + 1.75, .62) if full(b + 2) else None; bass.add(sub(root, .8, nxt), b + 3.25, .6) if full(b + 3) and b + 4 < 100 else None
    elif 4 <= b < 100: bass.add(sub(root, 2.5), b, .4)
# lonely pluck figure, answered an octave up through a dotted echo
FIG = [[("D5",0),("F5",.75),("E5",1.5),("C#5",2.25),("D5",3)], [("F5",0),("D5",.75),("Bb4",1.5),("D5",2.5),("E5",3.25)],
       [("G5",0),("F5",.75),("D5",1.5),("Bb4",2.25),("G4",3)], [("A4",0),("C#5",.75),("E5",1.5),("G5",2.25),("F5",2.75),("E5",3.25)]]
for bar in range(1, 25):
    for n, o in FIG[bar % 4]:
        t = bar * 4 + o
        if t >= 99.5 or int(t) in gap: continue
        for k, g in enumerate((.42, .17, .08)):
            if t + k * .75 < 100: lead.add(ks_pluck(hz(n), .9, .6, .3), t + k * .75, g, [.1, -.5, .5][k])
# the reed sings long notes over the drops
SONG = [[("A5",0,1.5,-1),("Bb5",1.5,.5,0),("A5",2,1.9,1)], [("F5",0,1.5,-1),("G5",1.5,.5,0),("F5",2,1.9,1)], [("D5",0,1,-2),("G5",1,1,-1),("Bb5",2,1.9,-1)], [("A5",0,1.4,1),("G5",1.5,.5,0),("E5",2,.9,0),("C#5",3,.9,0)]]
for bar in list(range(5, 14)) + list(range(17, 21)) + [23, 24]:
    for n, o, l, bd in SONG[bar % 4]:
        t = bar * 4 + o
        if t + l <= 100 and not any(int(t + q) in gap for q in np.arange(0, l, .5)): lead.add(reed(n, l, bd), t, .24, .05)
for a, z in ((16, 20), (62, 68), (80, 84), (90, 92)):
    t = a
    while t < z - .01: q = (t - a) / (z - a); drums.add(clap(True), t, .28 * (.25 + .75 * q)); t += .5 if q < .5 else .25 if q < .8 else .125
for hit in (8, 20, 44, 68, 84, 92):
    L = 2 if hit == 92 else 4
    fx.add(riser(L * P), hit - L, .22); fx.add(sub_drop(1.2, 80, 30), hit, .6); fx.add(crash(1.9), hit, .28)
for hit in (32, 36, 40, 52, 76): fx.add(crash(1.2), hit, .15)
fx.add(pad_chord(["D3","A3","D4","F4","A4"], 3.4 * P, (4500, 600), attack=.004, release=.9), 100, .7); drums.add(kick(), 100, 1.); fx.add(crash(2.2), 100, .32); fx.add(sub_drop(1.4, 80, 30), 100, .6)
lead.add(ks_pluck(hz("D5"), 1.6, .7, .2), 100, .4); lead.add(ks_pluck(hz("A5"), 1.4, .7, .2), 100.75, .28, .3)
n = drums.x.shape[1]
kt = [b * 4 + i + o for b in range(25) for i, os_ in {0: (0, .75), 1: (.5,), 3: (.25, .5)}.items() for o in os_ if full(b * 4 + i)]
duck = sidechain([k * P for k in sorted(kt)], n, .5, .12)
mix = drums.x + perc.x * .7 + bass.x * (.45 + .55 * duck) + reverb(music.x, .4) * duck + reverb(lead.x, .5) * (.4 + .6 * duck) + fx.x
mix = mix[:, :int(D * SR)]; mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * 1.1)
k = int(.8 * SR); mix[:, -k:] *= np.linspace(1, 0, k) ** 1.5; mix *= 10 ** (-3 / 20) / np.abs(mix).max()
sf.write(HERE / os.environ.get("OUT", "music.wav"), mix.T, SR, subtype="PCM_24")
