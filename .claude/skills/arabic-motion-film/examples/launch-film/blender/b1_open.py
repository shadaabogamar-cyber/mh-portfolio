import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
s=reset(0,2.7)
paper=principled('Paper',PAPER,.6); blue=principled('BlueGloss',BLUE,.18,coat=1); ink=principled('InkGloss',INK,.22,coat=.6); lime=principled('LimeGloss',LIME,.25,coat=.8,emit=.15); terra=principled('ClaudeTerracotta',TERRA,.38,coat=.25)
# floor + cyc
import bmesh
me=bpy.data.meshes.new('Cyc'); bm=bmesh.new(); prof=[(-14,0)]+[(9+4*math.sin(a),4-4*math.cos(a)) for a in [i*math.pi/2/16 for i in range(17)]]+[(13,30)]
rows=[[bm.verts.new((x,y,z)) for y,z in prof] for x in (-30,30)]
for i in range(len(prof)-1): bm.faces.new((rows[0][i],rows[1][i],rows[1][i+1],rows[0][i+1]))
bm.to_mesh(me); bm.free(); cyc=link(bpy.data.objects.new('Cyc',me)); me.shade_smooth(); me.materials.append(paper)
HD=1.62; W=3.62
white=principled('PaperGloss',PAPER,.26,coat=.6); five=glyph('five',1,.62,.045,lime); six=glyph('six',1,.62,.045,lime); opus=glyph('opus',1,.62,.04,white); burst=glyph('mark',1.95,.42,.035,terra,center='xy')
def fit(o,h=None,w=None):
    k=h/(o['zmax']-o['zmin']) if h else w/o['w']; o.data.transform(__import__('mathutils').Matrix.Scale(k,4)); 
    z0=min(v.co.z for v in o.data.vertices)
    for v in o.data.vertices: v.co.z-=z0
    o['h']=max(v.co.z for v in o.data.vertices); o['ww']=max(v.co.x for v in o.data.vertices)-min(v.co.x for v in o.data.vertices)
fit(five,h=HD); fit(six,h=HD); fit(opus,w=W); 
for o in (five,six,opus):   # normalise thickness after fit
    y=max(abs(v.co.y) for v in o.data.vertices)
    for v in o.data.vertices: v.co.y*=.36/y
HO=opus['h']; print('HO',HO,five['ww'],six['ww'])
q=.52; gap=(W-five['ww']-six['ww']-q)/2
x5=-W/2+five['ww']/2; x6=W/2-six['ww']/2; xq=-W/2+five['ww']+gap+q/2
cube=rbox(q,q,q,.035,5,lime,'LimePixel')
R=.96
# --- motion (voice: burst .04, lands .28, OPUS .86, five 1.18, point 1.66, six 2.02)
xp=x5+five['ww']/2-.10
g=empty('TopRig',(xp,0,0))       # pivot = top-right corner of the 5
opus.parent=g; opus.location=(-xp,0,0); bz=empty('BurstRig',(-xp,0,0),g); burst.parent=bz
key(opus,'location',[(.80,-HO-.15),(.93,.16,SITE),(1.06,0,SOFT)],2)
key(bz,'location',[(0,3.9),(.27,R*.90,GRAV),(.33,R*.80,UP),(.48,R*1.12,UP),(.62,R*.92,GRAV),(.80,R*.92),(.93,HO+R+.50,SITE),(1.13,HO+R*.92,GRAV),(1.18,HO+R*.90),(1.34,HO+R*1.10,UP),(1.50,HO+R*.92,GRAV),(1.98,HO+R*.92),(2.10,HO+R*1.22,UP),(2.26,HO+R*.90,GRAV),(2.34,HO+R*.93)],2)
key(burst,'rotation_euler',[(0,1.9),(.27,.35,LINEAR),(.6,.0,SITE),(.8,0),(1.13,-.785*2,SITE),(1.3,-.785*2),(1.98,-.785*2+.95,GRAV),(2.35,-.785*2+.3,SITE)],1)
key(burst,'scale',[(0,(1,1,1)),(.26,(.97,1,1.05)),(.33,(1.1,1,.86),UP),(.5,(.97,1,1.04)),(.66,(1,1,1))])
key(bz,'location',[(1.30,-xp),(1.98,-xp+.62,GRAV),(2.3,-xp,SITE)],0)
key(g,'rotation_euler',[(1.12,0),(1.24,-.05,SITE),(1.40,.05),(1.55,.06),(1.98,.40,GRAV),(2.09,-.045,SITE),(2.2,.012),(2.32,0)],1)
key(g,'location',[(1.10,0),(1.23,HD+.20,SITE),(1.40,HD,GRAV),(1.98,HD),(2.08,HD+.16,SITE),(2.22,HD,GRAV)],2)
key(five,'location',[(1.09,-HD-.1),(1.21,.10,SITE),(1.36,0,SOFT)],2); five.location.x=x5
key(six,'location',[(1.94,-HD-.1),(2.06,.12,SITE),(2.22,0,SOFT)],2); six.location.x=x6
cube.location=(xq,-.02,0)
key(cube,'location',[(1.56,-q),(1.68,q/2+.42,UP),(1.82,q/2,GRAV),(1.88,q/2+.06,UP),(1.94,q/2,GRAV)],2)
key(cube,'rotation_euler',[(1.56,-1.2),(1.82,0,LINEAR)],0)
cam,tg=camera(50,2.0,None)
foc=empty('Focus'); cam.data.dof.focus_object=foc
# opens on the ground, right beside the landing; slides along the floor to the right, then swings back to the front while the name stacks up
key(cam,'location',[(0,(-1.9,-3.5,.42)),(.27,(-1.7,-3.9,.40),GRAV),(.82,(1.7,-5.0,.50),(.35,0,.3,1)),(1.02,(3.0,-7.8,.75),SITE),(1.40,(3.3,-9.4,1.0),SOFT),(2.14,(0,-12.0,2.2),(.45,0,.15,1)),(2.7,(.05,-11.7,2.2),LINEAR)])
key(tg,'location',[(0,(0,0,2.3)),(.27,(0,0,1.45),GRAV),(.82,(0,0,1.35),SOFT),(1.02,(0,0,2.0),SITE),(1.40,(0,0,2.6),SOFT),(2.14,(0,0,2.75),(.45,0,.15,1)),(2.7,(0,0,2.75),LINEAR)])
cam.constraints[0].use_target_z=True; key(tg,'rotation_euler',[(0,-.16),(.27,-.12,GRAV),(.82,.10,SOFT),(1.40,.12,SOFT),(2.14,0,(.45,0,.15,1))],1)
foc.location=(0,-.2,1.3); cam.data.lens=40; cam.data.dof.aperture_fstop=5.6
world(PAPER,.22)
area('Key',(-6,-7,9),(0,0,1.5),3.2,820); area('Rim',(6,5,6),(0,0,1.5),2.5,520,(1,.97,.9)); area('Strip',(4.5,-6,3),(0,0,1.5),1.0,110,(1,1,1),6); area('BackGlow',(0,8,3),(0,14,4),8,260)
from bpy_extras.object_utils import world_to_camera_view as w2c
import json as J
P={}
for t in (.27,.93,1.21,1.82,2.06,2.3,2.4,2.5,2.6,2.7):
    s.frame_set(round(F(t))); dg=bpy.context.evaluated_depsgraph_get(); q2=lambda x,y,z:(lambda q:[round(q.x*2160,1),round((1-q.y)*3840,1)])(w2c(s,cam.evaluated_get(dg),Vector((x,y,z))))
    P[t]=dict(floor=q2(0,0,0),cube0=q2(xq-q/2,-q/2-.02,q),cube1=q2(xq+q/2,-q/2-.02,0),top=q2(0,0,HD+HO+2.0))
J.dump(P,open(os.path.join(ROOT,'12_Scripts','match_open.json'),'w'))
cyc.is_shadow_catcher=True
ho=rbox(60,40,.02,.001,1,paper,'FloorHoldout'); ho.location=(0,0,-.03); ho.is_holdout=True; ho.visible_shadow=False; ho.visible_glossy=False; ho.visible_diffuse=False
alpha(s); finish(s,'B1_open',40)
