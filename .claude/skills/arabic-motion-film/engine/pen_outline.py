"""pen_outline.py -> adds the pen-tool nib to outlines.json (tip at y=-1.15, slit and hole cut out)."""
import json
from shapely.geometry import Polygon,Point,box
def bz(a,b,c,d,n=22): return [tuple((1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k] for k in (0,1)) for t in [i/n for i in range(n)]]
side=bz((0,-1.15),(.20,-.74),(.56,-.46),(.60,.02))+bz((.60,.02),(.60,.16),(.44,.36),(.40,.52))+[(.40,.52)]
P=Polygon(side+[(-x,y) for x,y in side[::-1]]).buffer(.028).difference(Point(0,-.10).buffer(.12,32)).difference(box(-.012,-.84,.012,-.1))
p='../03_Design_Assets/outlines.json'; o=json.load(open(p,encoding='utf8')); o['pen']={'poly':[[list(map(list,r.coords[:-1])) for r in [P.exterior,*P.interiors]]]}; json.dump(o,open(p,'w',encoding='utf8'),ensure_ascii=False); print(P.geom_type,len(P.interiors),[k for k in o])
