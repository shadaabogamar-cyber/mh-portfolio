"""kash3d.py -> adds kashida words to outlines.json as one welded outline (stretched) plus the numbers needed to close it again in Blender."""
import gly,json,numpy as np
from shapely.geometry import Polygon
SZ=200.
def bez(p,o,i,q,n=26): t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=map(np.array,(p,(p[0]+o[0],p[1]+o[1]),(q[0]+i[0],q[1]+i[1]),q)); return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def ring(v,i,o): return np.vstack([bez(v[k],o[k],i[(k+1)%len(v)],v[(k+1)%len(v)]) for k in range(len(v))])
def make(text,font,D,r=.012,c=.012):
    G=gly.word(text,font); W=gly.weld(G); return dict(text=text,**shape(G,W,D,r,c))
def clean(G,W,D=150):   # is the stretched word still the whole word, with a calm kashida that does not sag under the line?
    try: o=shape(G,W,D)
    except Exception: return False
    from shapely.ops import unary_union; S=unary_union([Polygon(q[0],q[1:]).buffer(0) for q in o['poly']]); Z=[]
    for ps in o['letters']:
        q=[Polygon(p).buffer(0) for p in ps]; b=q[0]
        for h in q[1:]: b=b.difference(h) if b.buffer(1e-4).contains(h.representative_point()) else b.union(h)
        Z.append(b)
    Z=unary_union(Z); K=S.difference(Z.buffer(.03)); return Z.difference(S.buffer(.02)).area<.03*Z.area and not K.is_empty and K.bounds[1]>-min(D*.07,4+D*.03)/SZ-.035
def shape(G,W,D,r=.012,c=.012):
    T=next(g for g in G if g['n']==0x640)['p'][0]; tl=min(p[0] for p in T['v']); yt=min(p[1] for p in T['v']); ADV=max(p[0] for p in T['v'])-tl-9.6
    cx=lambda g:np.mean([p[0] for p in g['p'][0]['v']]); GL=[g for g in G if g['n']!=0x640 and g['p']]; R=min((g for g in GL if cx(g)>=tl),key=cx); L=max((g for g in GL if cx(g)<tl),key=cx)
    def cut(q,e,dx):
        k=e[0]; V,I,O=[],[],[]
        while 1:
            V.append((q['v'][k][0]+dx,q['v'][k][1])); I.append(q['i'][k]); O.append(q['o'][k])
            if k==e[1]: return V,I,O
            k=(k+1)%len(q['v'])
    Rv,Ri,Ro=cut(R['p'][0],W['R'],0); Lv,Li,Lo=cut(L['p'][0],W['L'],ADV); LX=max(Lv[0][0],Lv[-1][0]); RX=min(Rv[0][0],Rv[-1][0]); Lv=[(x-D,y) for x,y in Lv]
    sag=min(D*.07,4+D*.03); m=(Rv[0][0]+Rv[-1][0]+Lv[0][0]+Lv[-1][0])/4; top,bot=(m,yt+sag),(m,sag); arc=lambda p,c:((c[0]-p[0])/3,(c[1]-p[1])*2/3)
    def flow(h,g): n=np.hypot(*g) or 1; k=np.hypot(*h); return (-g[0]/n*k,-g[1]/n*k)
    rt,lt,lb,rb=arc(Rv[-1],top),arc(Lv[0],top),arc(Lv[-1],bot),arc(Rv[0],bot); Ro[-1]=rt; Ri[0]=rb; Li[0]=lt; Lo[-1]=lb
    if W['sT']: Lo[0]=flow(Lo[0],lt)
    if W['sB']: Li[-1]=flow(Li[-1],lb)
    if W.get('sR'): Ro[0]=flow(Ro[0],rb)
    if W.get('sQ'): Ri[-1]=flow(Ri[-1],rt)
    LT=[[ring(q['v'],q['i'],q['o'])+[ADV-D if cx(g)<tl else 0,0] for q in g['p']] for g in GL]
    main=ring(Rv+[top]+Lv+[bot],Ri+[(-rt[0],0)]+Li+[(-lb[0],0)],Ro+[(-lt[0],0)]+Lo+[(-rb[0],0)]); P=[main]
    for g in GL:
        for j,q in enumerate(g['p']):
            if j==0 and (g is R or g is L): continue
            dx=ADV-D if cx(g)<tl else 0; P.append(ring([(x+dx,y) for x,y in q['v']],q['i'],q['o']))
    P=[Polygon(np.c_[p[:,0],-p[:,1]]/SZ).buffer(0) for p in P]; P.sort(key=lambda q:-q.area); g=None
    for q in P: g=q if g is None else (g.difference(q) if g.buffer(1e-4).contains(q.representative_point()) else g.union(q))
    g=g.buffer(c,quad_segs=8).buffer(-c-r,quad_segs=8).buffer(r,quad_segs=8).simplify(.0006); S=list(g.geoms) if hasattr(g,'geoms') else [g]
    return dict(letters=[[(np.c_[p[:,0],-p[:,1]]/SZ).tolist() for p in g] for g in LT],poly=[[list(map(list,x.coords[:-1])) for x in [q.exterior,*q.interiors]] for q in S if q.area>1e-5],D=D/SZ,LX=(LX-D)/SZ,RX=RX/SZ)
def draw(o,w=1500):
    import cv2; im=np.full((420,w,3),255,np.uint8); q=lambda r:(np.array(r)*[420,-420]*[w/1500*1,1]+[w-50,280]).astype(np.int32); cv2.fillPoly(im,[q(r) for s in o['poly'] for r in s],(200,60,30),cv2.LINE_AA); return im
def sheet():
    import cv2,tools; F=json.load(open('film.json',encoding='utf8')); r=[]
    for k,t in F['kashida'].items():
        try: r.append(draw(make(t,F['kashida_font'],150))); print('ok',t)
        except Exception as e: print('no joint in this font:',t,'|',e)
    if r:
        while len(r)%2: r.append(np.full_like(r[0],255))
        p=tools.tmp()+'kashida.jpg'; cv2.imwrite(p,np.vstack([np.hstack(r[i:i+2]) for i in range(0,len(r),2)])); print('look at',p)
if __name__=='__main__':   # film.json > kashida3d : {"ibdai_k": ["إبـداعي","K",150]}  (text with one tatweel, font slot, stretch)
    p='../03_Design_Assets/outlines.json'; out=json.load(open(p,encoding='utf8')); F=json.load(open('film.json',encoding='utf8'))
    for k,(t,f,D) in F.get('kashida3d',{}).items(): out[k]=make(t,F['font_files'][f],D); out[k].pop('letters'); print(k,len(out[k]['poly']))
    json.dump(out,open(p,'w',encoding='utf8'),ensure_ascii=False)
