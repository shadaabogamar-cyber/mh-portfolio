# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""104 beats at 128 bpm, D minor: big-room house drive, saw stabs, darbuka and a hook. Beats match film.js."""
import os, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ["MOTION_REEL_SKILL"] + "/scripts")
from dsp import *
BPM, N = 128, 104
P = 60 / BPM; D = N * P
HERE = Path(__file__).resolve().parent
drums, perc, bass, music, lead, fx = (Bus(D, BPM) for _ in range(6))
CH = [(["D4","F4","A4","D5"],"D2"), (["D4","F4","Bb4","D5"],"Bb1"), (["C4","F4","A4","C5"],"F2"), (["C4","E4","G4","C5"],"C2")]
# drive sections; the gaps are the breaths before each drop
DROPS = [(8, 19), (20, 55), (68, 83), (84, 90), (92, 100)]
full = lambda b: any(a <= b < z for a, z in DROPS)
big = lambda b: 20 <= b < 55 or 68 <= b < 83 or 92 <= b < 100
theka = ["dha","ge","na","ti","na","ka","dhi","na","dha","ti","na","dhi","na","ka","na","ti"]
for b in range(100):
    ch = CH[(b // 4) % 4]
    if full(b):
        drums.add(kick(), b, 1.0)
        if b % 2: drums.add(clap(), b, .5, .05); drums.add(clap(True), b, .25, -.1)
        drums.add(hat(True), b + .5, .3, .2)
        for s in (0, .25, .5, .75): drums.add(hat(), b + s, .13 if s in (0, .5) else .1, -.3 if s == .25 else .3)
        for s in (.25, .5, .75): # rolling off-beat bass, octave jump on the last sixteenth
            r = ch[1] if s != .75 or b % 2 == 0 else ch[1][:-1] + str(int(ch[1][-1]) + 1)
            bass.add(bass_note(r, .115, 1500 if big(b) else 1000), b + s, .62)
    elif 2 <= b < 100 and b not in (19, 55, 83, 90, 91):
        drums.add(kick(True), b, .5); drums.add(hat(), b + .5, .13, .25)
        bass.add(bass_note(ch[1], .4, 500), b, .4)
    if b >= 4 and b not in (19, 55, 83, 91):
        for k in range(4 if full(b) else 2):
            st = .25 if full(b) else .5
            perc.add(bol(theka[(b % 4) * 4 + k * (1 if full(b) else 2)], sa=hz("D5")), b + st * k, (.42 if k == 0 else .27) * (1 if full(b) else .7), -.2 if k % 2 else .15)
# syncopated chord stabs
STAB = [0, .75, 1.5, 2.25, 3, 3.5]
for bar in range(25):
    b = bar * 4; notes, root = CH[bar % 4]
    for o in STAB:
        t = b + o
        if full(int(t)):
            music.add(pad_chord(notes, .2 if o != 3 else .16, 5200 if big(int(t)) else 2600, attack=.004, release=.09, voices=5, detune=.14), t, .5 if big(int(t)) else .34)
    if not full(b) or not full(b + 3):
        for t in range(b, b + 4):
            if not full(t) and t < 100 and t != 91: music.add(pad_chord(notes, P * 1.02, (700, 2200), attack=.03, release=.1), t, .22)
# the hook: a two-bar call and answer, saw layer under a qanun pluck
HOOK = [("D5",0),("D5",.5),("F5",.75),("E5",1.25),("D5",1.75),("A5",2.5),("G5",3),("F5",3.5)]
ANSW = [("F5",0),("F5",.5),("G5",.75),("E5",1.25),("C5",1.75),("E5",2.5),("D5",3),("C5",3.5)]
for bar in range(25):
    b = bar * 4
    for i, (n, o) in enumerate(HOOK if bar % 2 == 0 else ANSW):
        t = b + o
        if t >= 100 or int(t) in (19, 55, 83, 90, 91) or t < 8: continue
        lead.add(ks_pluck(hz(n), .5, .85, .3), t, .3 if full(int(t)) else .24, .2)
        if big(int(t)): lead.add(pad_chord([n, note_name(midi(n) - 12)], .17, 6500, attack=.003, release=.08, voices=5, detune=.18), t, .3, -.1)
# snare rolls that double in rate, risers, and a hit on every drop
def roll_up(a, z, g=.36):
    t = a
    while t < z - .01:
        q = (t - a) / (z - a); drums.add(clap(True), t, g * (.3 + .7 * q)); t += .5 if q < .5 else .25 if q < .8 else .125
for a, z in ((4, 8), (16, 20), (62, 68), (80, 84), (90, 92)): roll_up(a, z)
for hit in (8, 20, 44, 68, 84, 92):
    fx.add(riser(4 * P if hit != 92 else 2 * P), hit - (4 if hit != 92 else 2), .24)
    fx.add(sub_drop(1., 85, 32), hit, .55); fx.add(crash(1.8), hit, .32)
for hit in (24, 32, 36, 40, 47, 52, 76): fx.add(crash(1.1), hit, .18)
for i in range(4): perc.add(bol(["dha","dhi","dha","dha"][i], sa=hz("D5")), 55 + i * .25, .5)
fx.add(pad_chord(["D3","A3","D4","F4","A4","D5"], 3.4 * P, (7000, 900), attack=.004, release=.9), 100, .55)
drums.add(kick(), 100, 1.); fx.add(crash(2.4), 100, .4); fx.add(sub_drop(1.4, 80, 30), 100, .6)
for i, n in enumerate(["D5","F5","A5","D6"]): lead.add(ks_pluck(hz(n), 1.4, .75, .2), 100 + i * .5, .34, .2)
n = drums.x.shape[1]
duck = sidechain([b * P for b in range(100) if full(b)], n, .72, .13)
mix = drums.x + perc.x * .75 + bass.x * duck + reverb(music.x, .25) * duck + reverb(lead.x, .3) * (.35 + .65 * duck) + fx.x
L = int(D * SR); mix = mix[:, :L]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * 1.25)          # glue and density
k = int(.8 * SR); mix[:, -k:] *= np.linspace(1, 0, k) ** 1.5
mix *= 10 ** (-3 / 20) / np.abs(mix).max()
sf.write(HERE / "music.wav", mix.T, SR, subtype="PCM_24")
