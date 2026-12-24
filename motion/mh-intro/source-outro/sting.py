# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
import os,sys; sys.path.insert(0,os.environ["MOTION_REEL_SKILL"]+"/scripts")
from dsp import *
import numpy as np, soundfile as sf
P=60/128; D=4.0; b=Bus(D,128); w=Bus(D,128)
b.add(riser(.62),.15,.22); b.add(sub_drop(1.4,85,32),1.47,.75); b.add(kick(),1.47,.9); b.add(crash(2.),1.47,.22)
w.add(pad_chord(["D3","A3","D4","F4","A4"],2.6,(4200,500),attack=.005,release=1.),1.47,.6)
for n,o,g in (("D5",1.47,.4),("A5",1.97,.3),("D6",2.45,.34)): w.add(ks_pluck(hz(n),1.6,.7,.2),o,g)
x=(b.x+reverb(w.x,.5))[:,:int(D*SR)]; x=np.tanh(x/np.abs(x).max()*1.3); k=int(.9*SR); x[:,-k:]*=np.linspace(1,0,k)**1.5
x*=.7/np.abs(x).max()
for d in sys.argv[1:]: sf.write(d+"/audio/music.wav",x.T,SR,subtype="PCM_24")
