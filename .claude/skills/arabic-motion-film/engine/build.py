"""build.py MODE [scenes...] [t,t,...]   MODE: prev (540x960) | half (1080x1920) | final (1440x2560, 16 bpc) | uhd (2160x3840, 16 bpc). With times: only saves stills of the master as a contact sheet."""
import sys,re,os,json,subprocess,time,glob
sys.stdout.reconfigure(encoding='utf-8',errors='replace'); os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
import gly,tools
MODE=sys.argv[1]; a=sys.argv[2:]; st=[x for x in a if re.match(r'^[\d.,]+$',x)]; tag=next((x[6:] for x in a if x.startswith('--tag=')),MODE); sc=[x for x in a if not x.startswith('--') and x not in st]
ROOT=os.path.abspath('..').replace('\\','/')+'/'; TMP=tools.tmp()
P=dict(prev=dict(K=.5,MB=8,BPC=8),half=dict(K=1,MB=12,BPC=8),final=dict(K=4/3,MB=16,BPC=16),uhd=dict(K=2,MB=16,BPC=16))[MODE]
FILM=json.load(open('film.json',encoding='utf8')); BGS=FILM['backgrounds']; FN=FILM['fonts']
AEP=TMP+f'p_{tag}.aep'
cfg=dict(P,FPS=FILM['fps'],DUR=FILM['dur'],ROOT=ROOT,TMP=TMP,FB=FN['B'],FL=FN['L'],FS=FN['S'],FK=FN['K'],FE=FN['E'],LINK='--link' in a,BGS=BGS,AEP=AEP,PAL=FILM.get('palette',{}),KTXT={k:v.replace('\u0640','') for k,v in FILM['kashida'].items()},CHECK=('--check' in a))
G,W=gly.build(FILM['kashida'],FILM['kashida_font']); jl=lambda f: json.load(open(f)) if os.path.exists(f) else {}
from shapely.geometry import Polygon as _P
def wire(k):   # welded outline of a word: width 1, centred, y down
    if not k: return []
    R=[r for q in json.load(open('../03_Design_Assets/outlines.json',encoding='utf8'))[k]['poly'] for r in q]; X=[p[0] for r in R for p in r]; Y=[p[1] for r in R for p in r]; w=max(X)-min(X); cx,cy=(max(X)+min(X))/2,(max(Y)+min(Y))/2
    return [[[round((x-cx)/w,4),round(-(y-cy)/w,4)] for x,y in list(_P(r).simplify(.002*w).exterior.coords)[:-1]] for r in R]
pre=f'var CFG={json.dumps(cfg)},WELD_X={json.dumps(W)},GLY={json.dumps(G)},MG={json.dumps(jl("match_glass.json"))},MP={json.dumps(jl("match_path.json"))},MO={json.dumps(jl("match_open.json"))},WIRE={json.dumps(wire(FILM.get("wire")))},VOW={json.dumps(jl("vo_wave.json") or [])},AEW={json.dumps(jl("ae_window.json"))};\n'
files=['ae/00_lib.jsx','ae/01_ctrl_bg.jsx','ae/02_ext.jsx']+([f'ae/{s}.jsx' for s in sc] if sc else sorted(glob.glob('ae/s[0-9]*.jsx')))+['ae/99_master.jsx']
body='\n'.join('MK("%s");\n'%f+open(f,encoding='utf-8-sig').read() for f in files)
stills=f'var MM=C,ts=[{st[0]}];for(var i=0;i<ts.length;i++)MM.saveFrameToPng(Math.round(ts[i]*60)/60,new File(CFG.TMP+"{tag}_"+pad4(Math.round(ts[i]*60))+".png"));var t0=new Date().getTime();while(new Folder(CFG.TMP).getFiles("{tag}_*.png").length<ts.length&&new Date().getTime()-t0<80000)$.sleep(400);$.sleep(800);' if st else ''
js=pre+'function MK(n){var f=new File(CFG.TMP+"'+tag+'.mk");f.open("a");f.write(n+"\\n");f.close();}\nvar LOG=[];app.beginSuppressDialogs();try{\n'+body+'\n'+stills+f'}}catch(e){{LOG.push("ERR "+e+" line "+e.line);}}var f=new File(CFG.TMP+"{tag}.log");f.encoding="UTF-8";f.open("w");f.write(LOG.join("\\n"));f.close();app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);app.quit();'
js=re.sub(r'[^\x00-\x7f]',lambda m:'\\u%04x'%ord(m[0]),js); p=TMP+tag+'.jsx'; open(p,'w',encoding='ascii').write(js)
for f in glob.glob(TMP+tag+'_*.png')+glob.glob(TMP+tag+'.log')+glob.glob(TMP+tag+'.mk'): os.remove(f)
t=time.time(); subprocess.run(tools.run_jsx(p),timeout=300,capture_output=True)
if not os.path.exists(TMP+tag+'.log'): sys.exit('After Effects stopped without a log. First time here? Turn on Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network, and close any open After Effects window. Last marks: '+(' '.join(open(TMP+tag+'.mk').read().split('\n')[-6:]) if os.path.exists(TMP+tag+'.mk') else 'none')+' %ds'%(time.time()-t))
L=open(TMP+tag+'.log',encoding='utf8').read(); print(L,round(time.time()-t),'s'); m=re.search(r'ERR .*line (\d+)',L)
if m: print('>>',js.split('\n')[int(m[1])-1][:500].encode().decode('unicode_escape',errors='replace'))
if st:
    import cv2,numpy as np
    r=[]
    for f in sorted(glob.glob(TMP+tag+'_*.png')):
        i=cv2.imread(f); 
        if i is None: continue
        i=cv2.resize(i,(324,576),interpolation=cv2.INTER_AREA); cv2.putText(i,'%.2f'%(int(f[-8:-4])/60),(6,20),0,.6,(0,0,255),2); r.append(i)
    n=min(8,len(r)) or 1
    while len(r)%n: r.append(np.zeros((576,324,3),np.uint8))
    if r: cv2.imwrite(TMP+tag+'.jpg',np.vstack([np.hstack(r[k:k+n]) for k in range(0,len(r),n)]))
