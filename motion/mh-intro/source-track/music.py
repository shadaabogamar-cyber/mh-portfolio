import numpy as np, soundfile as sf, json
x,r=sf.read('dent/src.wav'); P=.6313; T0=.1; D=5.4447; DUR=json.load(open('mhintro3/film.json'))['duration']
s=lambda b:int(round((D+b*P)*r))
# whole track, with its last two bars (56..64) played twice so the final hit closes the film
X=int(.012*r); a=x[s(-8)-int(T0*r):s(64)+X].copy(); b=x[s(56):s(64)+int(2.6*r)].copy()
w=np.linspace(0,1,X)[:,None]; out=np.zeros((int(DUR*r)+r,2)); n=len(a)-X
out[:n]=a[:n]; out[n:n+X]=a[n:]*np.cos(w*np.pi/2)+b[:X]*np.sin(w*np.pi/2); out[n+X:n+len(b)]=b[X:]
out=out[:int(DUR*r)]; out[:int(.02*r)]*=np.linspace(0,1,int(.02*r))[:,None]; k=int(1.2*r); out[-k:]*=np.linspace(1,0,k)[:,None]**1.5
sf.write('mhintro3/audio/music_full.wav',out,r,subtype='PCM_24'); print(len(out)/r, 'splice at',n/r,'peak',abs(out).max())
