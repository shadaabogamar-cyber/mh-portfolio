import sys,subprocess,numpy as np
from scipy import signal
SR=11025
for f in sys.argv[1:]:
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,np.float32).astype(float); H=110
    _,_,S=signal.stft(x,SR,nperseg=512,noverlap=512-H); S=np.abs(S); fr=np.fft.rfftfreq(512,1/SR); L=np.log1p(30*S); on=np.maximum(0,np.diff(L,axis=1)).sum(0); on-=np.convolve(on,np.ones(100)/100,'same'); lo=np.maximum(0,np.diff(np.log1p(30*S[(fr<130)]).sum(0))); hz=SR/H
    n=len(on); best=(0,)
    for bpm in np.arange(100,150,.05):
        p=hz*60/bpm; z=np.exp(-2j*np.pi*np.arange(n)/p); s=abs((on*z).sum()); 
        if s>best[0]: best=(s,bpm,np.angle((on*z).sum()))
    s,bpm,ph=best; p=60/bpm; t0=(-ph/(2*np.pi))%1*p; K=int((len(x)/SR-t0)/p)-1; bl=np.array([lo[int((t0+k*p)*hz)-3:int((t0+k*p)*hz)+5].sum() if int((t0+k*p)*hz)>3 else 0 for k in range(K)])
    # energy per beat, novelty between 8 beats before and after -> section starts
    E=np.array([np.sqrt((x[int((t0+k*p)*SR):int((t0+(k+1)*p)*SR)]**2).mean()) for k in range(K)]); band=np.array([[S[(fr>=a)&(fr<c),int((t0+k*p)*hz):int((t0+(k+1)*p)*hz)].mean() for a,c in((30,130),(130,500),(500,2000),(2000,5500))] for k in range(K)]); band=20*np.log10(band+1e-6)
    nov=[(np.abs(band[k:k+8].mean(0)-band[k-8:k].mean(0)).sum(),k) for k in range(8,K-8)]; nov.sort(reverse=True); pk=[]
    for v,k in nov:
        if all(abs(k-q)>7 for _,q in pk): pk.append((v,k))
        if len(pk)==8: break
    print(f.split('/')[-1],'bpm %.2f t0 %.3f'%(bpm,t0),'phase4',[round(bl[i::4].mean(),2) for i in range(4)]); print('  sections (beat, time, novelty, low dB jump):',[(k,round(t0+k*p,2),round(v,1),round(band[k:k+8,0].mean()-band[k-8:k,0].mean(),1)) for v,k in sorted(pk,key=lambda a:a[1])]); print('  level/8beats:',[round(20*np.log10(E[k:k+8].mean())) for k in range(0,K-7,8)])
