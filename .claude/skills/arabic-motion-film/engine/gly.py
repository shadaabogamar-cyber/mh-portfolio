"""Kashida glyphs: word shaped with a tatweel -> per-glyph outlines (size 200, y down) + the joint points to weld."""
import uharfbuzz as hb, json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
def word(text,font,size=200):
    tt=TTFont(font); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); k=size/tt['head'].unitsPerEm
    f=hb.Font(hb.Face(hb.Blob.from_file_path(font))); b=hb.Buffer(); b.add_str(text); b.guess_segment_properties(); b.cluster_level=hb.BufferClusterLevel.CHARACTERS; hb.shape(f,b,{t:False for t in ['liga']}); W=sum(p.x_advance for p in b.glyph_positions); x=0; G=[]
    for g,p in zip(b.glyph_infos,b.glyph_positions):
        pen=DecomposingRecordingPen(gs); gs[order[g.codepoint]].draw(pen); C=[]; c=None; P=lambda q:((x+p.x_offset+q[0]-W)*k,-(p.y_offset+q[1])*k)
        for op,a in pen.value:
            a=[P(q) for q in a if q]
            if op=='moveTo': c=dict(v=[a[0]],i=[(0,0)],o=[]); C.append(c)
            elif op=='lineTo': c['o'].append((0,0)); c['v'].append(a[0]); c['i'].append((0,0))
            elif op in('curveTo','qCurveTo'):
                for a in ([a] if op=='curveTo' else list(decomposeQuadraticSegment(a))):
                    p0=c['v'][-1]
                    if len(a)==2: q,e=a; a=[tuple(p0[k]+2/3*(q[k]-p0[k]) for k in (0,1)),tuple(e[k]+2/3*(q[k]-e[k]) for k in (0,1)),e]
                    c['o'].append((a[0][0]-p0[0],a[0][1]-p0[1])); c['v'].append(a[2]); c['i'].append((a[1][0]-a[2][0],a[1][1]-a[2][1]))
            elif op in('closePath','endPath'):
                if abs(c['v'][-1][0]-c['v'][0][0])+abs(c['v'][-1][1]-c['v'][0][1])<.01 and len(c['v'])>1: c['i'][0]=c['i'][-1]; c['v'].pop(); c['i'].pop()
                else: c['o'].append((0,0))
        C.sort(key=lambda c:-(max(v[0] for v in c['v'])-min(v[0] for v in c['v']))*(max(v[1] for v in c['v'])-min(v[1] for v in c['v']))) if False else None
        G.append(dict(n=ord(text[g.cluster]),p=C)); x+=p.x_advance
    return G
def rev(c):
    v=c['v'][::-1]; return dict(v=v,i=c['o'][::-1],o=c['i'][::-1])
def weld(G):
    T=next(g for g in G if g['n']==0x640)['p'][0]; tl,tr=min(v[0] for v in T['v']),max(v[0] for v in T['v']); cx=lambda g:sum(v[0] for v in g['p'][0]['v'])/len(g['p'][0]['v'])
    R=min((g for g in G if g['p'] and g['n']!=0x640 and cx(g)>=tl),key=cx); L=max((g for g in G if g['p'] and g['n']!=0x640 and cx(g)<tl),key=cx)
    yt=min(v[1] for v in T['v'])
    # The font leaves small joining corners at the end of each letter. Walk past them to the letter's own corner, so the
    # stretch is one clean curve from body to body, pulled from its two middle points (top and bottom).
    def walk(c,k,st,top):
        n=len(c['v']); ok=(lambda y:1.12*yt<=y<=.85*yt) if top else (lambda y:.37*yt<=y<=1)
        for _ in range(n):
            if not ok(c['v'][(k+st)%n][1]): break
            k=(k+st)%n
        return k
    def edge(c,x,want):   # the short vertical edge that faces the kashida; want=+1: runs top->bottom. Only the foot on the baseline: ج ح خ also have a head edge above it
        n=len(c['v']); best=None
        for a in range(n):
            p,q=c['v'][a],c['v'][(a+1)%n]; dy=q[1]-p[1]
            if abs(p[0]-q[0])<14 and dy*want>12 and max(abs(p[0]-x),abs(q[0]-x))<30 and max(p[1],q[1])<=2 and min(p[1],q[1])>=1.15*yt: s=abs(p[0]-x)+abs(q[0]-x); best=min(best or (9e9,),(s,a))
        return best and (best[1],(best[1]+1)%n)
    import kash3d; r0,l0=R['p'][0],L['p'][0]; flat=lambda h:int(abs(h[0])>2*abs(h[1]) and abs(h[0])>1); hook=R['n'] in map(ord,'جحخ')
    for r in (r0,rev(r0)):          # fonts draw their outlines in different directions: take the pair that keeps both letters whole
        for l in (l0,rev(l0)):
            a,b=edge(r,tr,1),edge(l,tl,-1)
            if not a or not b: continue
            rt,rb,lt,lb=walk(r,a[0],-1,1),walk(r,a[1],1,0),walk(l,b[1],1,1),walk(l,b[0],-1,0); R['p'][0],L['p'][0]=r,l
            W=dict(R=[rb,rt],L=[lt,lb],sT=flat(l['o'][lt]),sB=flat(l['i'][lb]),sR=int(hook and flat(r['o'][rb])),sQ=int(hook and flat(r['i'][rt])))
            if all(kash3d.clean(G,W,D) for D in (70,110,150)): return W
    raise ValueError('no joint')
def build(words,font):
    GL,WD={},{}
    for k,t in words.items():
        try: G=word(t,font); WD[k]=weld(G)
        except Exception as e: print('kashida skipped, this font has no clean joint:',t,'|',e); continue
        r=lambda a:[[round(x,2),round(y,2)] for x,y in a]; GL[k+'_S']=[dict(n=g['n'],p=[dict(v=r(c['v']),i=r(c['i']),o=r(c['o'])) for c in g['p']]) for g in G]
    return GL,WD
if __name__=='__main__':   # gly.py -> draws every kashida word of film.json, stretched, on one sheet. Look at each joint zoomed in
    import kash3d; kash3d.sheet()
