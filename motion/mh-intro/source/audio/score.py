# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""44 s at 120 bpm, D minor: house pulse, darbuka and a qanun-like pluck. Beat numbers match film.js."""
import json, os, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ["MOTION_REEL_SKILL"] + "/scripts")
from dsp import *
D, BPM, N = 44, 120, 88
HERE = Path(__file__).resolve().parent
drums, perc, bass, music, lead = (Bus(D, BPM) for _ in range(5))
CH = [(["D3","A3","D4","F4"],"D2"), (["Bb2","F3","Bb3","D4"],"Bb1"), (["F3","C4","F4","A4"],"F2"), (["C3","G3","C4","E4"],"C2")]
full = lambda b: 8 <= b < 36 or 48 <= b < 63 or 64 <= b < 70 or 72 <= b < 79
theka = ["dha","ge","na","ti","na","ka","dhi","na"]
riff = [("D5",0),("F5",.5),("E5",.75),("D5",1.5),("A4",2),("D5",2.5),("E5",3),("F5",3.5)]
riff2 = [("A5",0),("G5",.5),("F5",.75),("E5",1.5),("F5",2),("E5",2.5),("D5",3)]
for b in range(80):
    f = full(b)
    if f:
        drums.add(kick(), b, 1.0); drums.add(hat(), b+.5, .24, .25)
        for s in (.25,.75): drums.add(hat(), b+s, .08, -.3)
        if b % 2: drums.add(clap(), b, .42, .05)
    elif b >= 2 and b not in (63, 70, 71, 79):
        drums.add(kick(True), b, .45); drums.add(hat(), b+.5, .1, .25)
    if b >= 4 and b not in (63, 79):
        for k in (0,1): perc.add(bol(theka[(b%4)*2+k], sa=hz("D5")), b+.5*k, (.4 if k==0 else .26)*(1 if f else .7), -.18)
for bar in range(20):
    b = bar*4; notes, root = CH[bar%4]; f = full(b)
    music.add(pad_chord(notes, 2.1, 2400 if f else (500,1300), attack=.02 if f else .08), b, .32 if f else .24)
    for h in range(8):
        t = b+h*.5
        if full(int(t)): bass.add(bass_note(root if h%2==0 else root[:-1]+str(int(root[-1])+1), .22, 1000), t, .58 if h%2==0 else .42)
    if bar >= 2 and bar not in (9, 10):
        for n, o in (riff if bar%2==0 else riff2):
            if b+o < 79: lead.add(ks_pluck(hz(n), .55, .75, .3), b+o, .26, .2)
for hit in (8, 20, 48, 64):
    music.add(riser(1.6), hit-3.2, .16); drums.add(sub_drop(1., 80, 32), hit, .5); drums.add(crash(1.5), hit, .22)
music.add(riser(1.0), 78, .14)
music.add(pad_chord(["D3","A3","D4","F4","A4"], 3.9, (5000,900), attack=.005, release=1.2), 80, .5)
drums.add(kick(), 80, 1.); drums.add(crash(2.4), 80, .3); drums.add(sub_drop(1.3,70,30), 80, .55)
for i, n in enumerate(["D5","F5","A5","D6"]): lead.add(ks_pluck(hz(n), 1.4, .7, .2), 81+i*.5, .28, .2)
n = drums.x.shape[1]
duck = sidechain([b*.5 for b in range(80) if full(b)], n, .5, .1)
mix = drums.x + perc.x*.8 + (bass.x + reverb(music.x,.35))*duck + reverb(lead.x,.4)
mix = mix[:, :D*SR]; k = int(1.5*SR); mix[:, -k:] *= np.linspace(1,0,k)**1.5
mix *= 10**(-3/20)/np.abs(mix).max()
sf.write(HERE/"music.wav", mix.T, SR, subtype="PCM_24")
json.dump({"offset":0.0,"period":.5,"bpm":BPM,"beats":[b*.5 for b in range(N+1)],"downbeats":[b*2. for b in range(N//4+1)],
  "sections":[{"name":"intro","beat":0},{"name":"works","beat":8},{"name":"who","beat":36},{"name":"services","beat":48},{"name":"cta","beat":64},{"name":"end","beat":80}],"source":"score.py"}, open(HERE.parent/"beats.json","w"))
