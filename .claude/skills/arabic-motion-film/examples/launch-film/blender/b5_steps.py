"""B5: seen from straight above, four flat numbered tiles snap into a tidy square, one per beat; the camera drops and they turn out to be a spiral of stairs."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
s=reset(33.90,35.24); T0=33.90
blue=principled('Blue',BLUE,.38,coat=.25); white=principled('Paper',WHITE,.35,coat=.3,emit=.25); lime=principled('Lime',LIME,.28,coat=.6,emit=.2); ink=principled('Ink',INK,.3)
font=bpy.data.fonts.load(font_file('K'))
END=math.radians(-17); rig=empty('Stairs'); HIT=(34.16,34.40,34.64,34.88); W=1.34; HT=(.55,1.15,1.80,2.35); HOME=((.5,-.5),(-.5,-.5),(-.5,.5),(.5,.5))
# where every block floats before its turn: offset x,y,z and turn
MESS=[((.25,-.5,1.0),(.25,-.2,.9)),((-.5,-.35,1.4),(-.3,.25,-1.0)),((-.42,.02,.45),(.2,.35,1.1)),((.40,-.05,.30),(-.25,-.3,-1.2))]
for i,t in enumerate(HIT):
    h=HT[i]; g=empty('Block%d'%(i+1)); g.parent=rig; home=(HOME[i][0]*W,HOME[i][1]*W,0)
    b=rbox(W-.05,W-.05,h,.06,6,lime if i==3 else blue); b.parent=g; b.location=(0,0,h/2)
    cu=bpy.data.curves.new('n%d'%(i+1),'FONT'); cu.body=str(i+1); cu.font=font; cu.size=1.25; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=.03; cu.bevel_depth=.01; cu.bevel_resolution=3
    n=link(bpy.data.objects.new('Num%d'%(i+1),cu)); n.data.materials.append(ink if i==3 else white); n.parent=g; n.rotation_euler=(0,0,-END); n.location=(0,0,h+.02)
    (dx,dy,dz),(ax,ay,az)=MESS[i]; p0=(home[0]+dx,home[1]+dy,dz); p1=(home[0]+dx*.8,home[1]+dy*.8,dz+.1)
    key(g,'location',[(T0,p0),(t-.17,p1,LINEAR),(t,home,RUSH)])
    key(g,'rotation_euler',[(T0,(ax,ay,az)),(t-.17,(ax*.6,ay*.6,az*.6),LINEAR),(t-.01,(0,0,0),RUSH)])
    key(g,'scale',[(T0,(.62,)*3),(t-.17,(.66,)*3),(t,(1,1,1.04),RUSH),(t+.05,(1.05,1.05,.90),SITE),(t+.17,(1,1,1),SITE)])
key(rig,'rotation_euler',[(T0,END+1.9),(34.94,END,SOFT),(35.24,END-.05,LINEAR)],2)
fl=rbox(40,40,.02,.001,1); fl.location=(0,0,-.012); fl.is_shadow_catcher=True
world(PAPER,.36)
area('Key',(-1.8,-2.8,9),(0,0,1.0),3.4,760); area('Rim',(5,2,4),(0,0,1.4),2,300); area('Front',(2.5,-6,3.2),(0,0,1.2),1.4,130)
cam,tg=camera(31,None)
key(cam,'location',[(T0,(0,-.5,9.4)),(34.30,(0,-1.2,9.2),SOFT),(34.92,(-.6,-6.0,6.4),SOFT),(35.24,(-.7,-6.1,6.0),LINEAR)])
key(tg,'location',[(T0,(0,0,.2)),(34.92,(0,0,1.0),SOFT),(35.24,(0,0,1.0),LINEAR)])
alpha(s); finish(s,'B5_steps',40)
