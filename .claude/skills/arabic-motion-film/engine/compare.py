"""compare.py CHECKED.mp4 NEW.mov -> frame-by-frame difference at 270 px wide (4 workers). Lists the frames that do not match."""
import sys,subprocess,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
W,H=270,480
def n(f): return int(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()[0].split(',')[0])
def rd(f,a,k): 
    b=subprocess.run(['ffmpeg','-v','error','-ss','%.5f'%max(0,a/60-.0005),'-i',f,'-frames:v',str(k),'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; return np.frombuffer(b,np.uint8).reshape(-1,H,W).astype(np.float32)
A,B=sys.argv[1:3]; N=min(n(A),n(B)); C=[(i*N//4,(i+1)*N//4-i*N//4) for i in range(4)]
def job(c):
    x,y=rd(A,*c),rd(B,*c); m=min(len(x),len(y)); d=np.abs(x[:m]-y[:m]); return c[0],np.array([[q.mean(),(q>40).mean()*100] for q in d])
R=np.vstack([r for _,r in sorted(ThreadPoolExecutor(4).map(job,C),key=lambda r:r[0])]); print('frames',n(A),n(B),'compared',len(R),'| mean difference median %.2f max %.2f'%(np.median(R[:,0]),R[:,0].max()))
bad=np.nonzero(R[:,1]>float(sys.argv[3]) if len(sys.argv)>3 else R[:,1]>1.0)[0]; g=[]
for i in bad:
    if g and i-g[-1][1]<=3: g[-1][1]=int(i)
    else: g.append([int(i),int(i)])
print('differing stretches (s):',[(round(a/60,2),round(b/60,2),round(float(R[a:b+1,1].max()),1)) for a,b in g])
