"""glyphs.py -> 03_Design_Assets/outlines.json : every word, letter and logo that Blender or After Effects needs as a shape.
film.json > outlines : {"title": ["عنوان","K"], "letter": ["ع","K"]}  (key: [text, font slot of film.json > fonts])
Logo: put one-path SVG in 03_Design_Assets/mark.svg; without it a neutral star is drawn. The pen-tool nib is always added."""
import uharfbuzz as hb, pathops, json, sys, re
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont
FILM=json.load(open('film.json',encoding='utf8'))
import os,math
def outline(text,font,track=0,split=False):
    path=FILM['font_files'][font]; tt=TTFont(path); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); upm=tt['head'].unitsPerEm
    f=hb.Font(hb.Face(hb.Blob.from_file_path(path))); b=hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(f,b,{'kern':True,'liga':True,'calt':True})
    x=0; whole=pathops.Path(); parts=[]
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        pth=pathops.Path(); gs[order[i.codepoint]].draw(TransformPen(pth.getPen(glyphSet=gs),(1,0,0,1,x+p.x_offset,p.y_offset)))
        whole.addPath(pth); parts.append((i.cluster,pth)); x+=p.x_advance+track
    def conv(P):
        P.simplify(fix_winding=True,keep_starting_points=False); P.convertConicsToQuads(); cs=[];c=None
        PV=pathops.PathVerb
        for v,pts in P:
            pts=[(a/upm,b/upm) for a,b in pts]
            if v==PV.MOVE: c={'start':pts[0],'seg':[]}; cs.append(c); cur=pts[0]
            elif v==PV.LINE: c['seg'].append(['L',pts[0]]); cur=pts[0]
            elif v==PV.CUBIC: c['seg'].append(['C',*pts]); cur=pts[-1]
            elif v==PV.QUAD:
                q,on=pts
                c1=(cur[0]+2/3*(q[0]-cur[0]),cur[1]+2/3*(q[1]-cur[1])); c2=(on[0]+2/3*(q[0]-on[0]),on[1]+2/3*(q[1]-on[1]))
                c['seg'].append(['C',c1,c2,on]); cur=on
        return cs
    r=dict(text=text,font=font,width=x/upm,contours=conv(whole))
    if split: r['parts']=[conv(p) for _,p in parts]
    return r
def svg_outline(d,vb):
    from svgpathtools import parse_path,Line,CubicBezier,Arc,QuadraticBezier
    cs=[]
    for sub in parse_path(d).continuous_subpaths():
        n=lambda z:((z.real-vb/2)/vb,(vb/2-z.imag)/vb)
        c={'start':n(sub[0].start),'seg':[]}
        for s in sub:
            if isinstance(s,Line): 
                if abs(s.end-s.start)>1e-6: c['seg'].append(['L',n(s.end)])
            elif isinstance(s,CubicBezier): c['seg'].append(['C',n(s.control1),n(s.control2),n(s.end)])
            else:
                for k in range(1,9): c['seg'].append(['L',n(s.point(k/8))])
        cs.append(c)
    return dict(text='claude',font='svg',width=1,contours=cs)
def polys(d,r,n=14,c=.012):
    """sampled + corner-rounded polygons [[outer,hole,...],...] for clean bevels in Blender"""
    from shapely.geometry import Polygon; from shapely.ops import unary_union
    rings=[]
    for ct in d['contours']:
        p=[ct['start']]; 
        for s in ct['seg']:
            a=p[-1]
            if s[0]=='L': p.append(s[1])
            else:
                for i in range(1,n+1):
                    t=i/n; u=1-t; p.append(tuple(u**3*a[k]+3*u*u*t*s[1][k]+3*u*t*t*s[2][k]+t**3*s[3][k] for k in (0,1)))
        rings.append(Polygon(p).buffer(0))
    rings.sort(key=lambda q:-q.area); g=None
    for q in rings:
        g=q if g is None else (g.difference(q) if g.buffer(1e-4).contains(q.representative_point()) else g.union(q))
    g=g.buffer(c,quad_segs=8).buffer(-c-r,quad_segs=8).buffer(r,quad_segs=8).simplify(.0006)
    G=list(g.geoms) if hasattr(g,'geoms') else [g]
    return [[list(map(list,x.coords[:-1])) for x in [q.exterior,*q.interiors]] for q in G if q.area>1e-5]
def star(n=8,a=.5,b=.27):
    p=[((a if q%2==0 else b)*math.sin(math.pi*q/n),(a if q%2==0 else b)*math.cos(math.pi*q/n)) for q in range(2*n)]; return dict(text='mark',font='svg',width=1,contours=[{'start':p[0],'seg':[['L',q] for q in p[1:]]}])
if __name__=='__main__':
    out={k:outline(t,f) for k,(t,f) in FILM.get('outlines',{}).items()}; R={k:.045 if len(v[0])>3 else .012 for k,v in FILM.get('outlines',{}).items()}; m='../03_Design_Assets/mark.svg'
    if os.path.exists(m):
        t=open(m,encoding='utf8').read(); d=' '.join(re.findall(r'<path[^>]*? d="([^"]+)"',t)); vb=[float(x) for x in re.search(r'viewBox="([^"]+)"',t).group(1).replace(',',' ').split()]; out['mark']=svg_outline(d,max(vb[2:]))
    else: out['mark']=star()
    for k,v in out.items(): v['poly']=polys(v,.012 if k!='mark' or os.path.exists(m) else .03,14,.004 if k=='mark' else R[k])
    json.dump(out,open('../03_Design_Assets/outlines.json','w',encoding='utf8'),ensure_ascii=False)
    for k,v in out.items(): print(k,round(v['width'],2),len(v['contours']))
    import pen_outline
