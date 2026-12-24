"""render.py MODE JOBS [a-b ...]  -> renders p_MODE.aep in parallel pieces (ProRes) and joins them without re-encoding.  a-b = seconds, default the whole film. --join: join every piece on disk (after re-rendering a part)."""
import sys,os,subprocess,time,re,json,tools
JOIN='--join' in sys.argv; sys.argv=[a for a in sys.argv if a!='--join']; MODE=sys.argv[1]; J=int(sys.argv[2]); T=tools.tmp(); AE=tools.aerender(); FILM=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'film.json'),encoding='utf8')); F=round(FILM['dur']*FILM['fps'])
R=[tuple(int(round(float(v)*60)) for v in a.split('-')) for a in sys.argv[3:]] or [(0,F)]
tot=sum(b-a for a,b in R); P=[]
for a,b in R:
    n=max(1,round(J*(b-a)/tot)); P+=[(a+(b-a)*i//n,a+(b-a)*(i+1)//n) for i in range(n)]
t=time.time(); run=[]; out=[]
for i,(a,b) in enumerate(P):
    o=f'{T}r_{MODE}_{a:04d}.mov'; out.append(o)
    if os.path.exists(o): os.remove(o)
    run.append(subprocess.Popen([AE,'-project',f'{T}p_{MODE}.aep','-comp','00_MASTER','-s',str(a),'-e',str(b-1),'-RStemplate','Best Settings','-OMtemplate','High Quality','-output',o,'-sound','OFF','-continueOnMissingFootage'],stdout=open(f'{T}r_{MODE}_{a:04d}.txt','w'),stderr=subprocess.STDOUT)); time.sleep(2)
for r in run: r.wait()
bad=[o for o in out if not os.path.exists(o)]; print('pieces',len(out),'missing',bad,round(time.time()-t),'s')
if JOIN: import glob; out=sorted(glob.glob(f'{T}r_{MODE}_*.mov')) # every finished piece on disk, in film order
if not bad:
    open(f'{T}list_{MODE}.txt','w').write(''.join(f"file '{o}'\n" for o in out)); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{T}list_{MODE}.txt','-c','copy',f'{T}film_{MODE}.mov'],check=True); print(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt','-of','csv=p=0',f'{T}film_{MODE}.mov'],capture_output=True,text=True).stdout)
