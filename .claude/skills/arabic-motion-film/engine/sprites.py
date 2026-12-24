"""3D objects as alpha loops, dropped into the flat motion scenes."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
which=os.environ['SPRITE']; N=96
s=reset(0,N/60); s.frame_start=0; s.frame_end=N-1; s.render.resolution_x=s.render.resolution_y=1000
blue=principled('Blue',BLUE,.18,coat=1); lime=principled('Lime',LIME,.25,coat=.8,emit=.18); ink=principled('Ink',INK,.16,coat=1); white=principled('Paper',PAPER,.3,coat=.5); terra=principled('Terra',TERRA,.36,coat=.3); sky=principled('Sky',SKY,.3,coat=.6)
r=empty('Spin'); r2=empty('Tilt'); r.parent=r2; r2.rotation_euler=(math.radians(14),0,0)
def spin(o,ax=2,turns=1,wob=0):
    o.parent=r
    if wob: 
        for f in range(0,N+1,4): r.rotation_euler[ax]=wob*math.sin(2*math.pi*f/N); r.keyframe_insert('rotation_euler',index=ax,frame=f)
    else: key(r,'rotation_euler',[(0,0),(N/60,2*math.pi*turns,LINEAR)],ax)
def prim(fn,mat):
    fn(); o=bpy.context.object; o.data.materials.append(mat); o.data.shade_smooth(); return o
lens=60
# any other name = a key of film.json > outlines (a word or a letter), extruded in the main colour
if which=='cube': o=rbox(1.35,1.35,1.35,.09,6,lime); r2.rotation_euler=(math.radians(26),0,0); spin(o,2,.25*2)
elif which=='bluecube': o=rbox(1.35,1.35,1.35,.09,6,blue); r2.rotation_euler=(math.radians(26),0,0); spin(o,2,.5)
elif which=='mark': o=glyph('mark',2.3,.42,.04,terra,center='xy'); spin(o,2,0,.55); key(o,'rotation_euler',[(0,0),(N/60,2*math.pi/1,LINEAR)],1)
elif which=='torus': o=prim(lambda:bpy.ops.mesh.primitive_torus_add(major_radius=.66,minor_radius=.29,major_segments=128,minor_segments=48,rotation=(math.pi/2,0,0)),blue); spin(o,2,1)
elif which=='ball': o=prim(lambda:bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=.95),ink); o.parent=r
elif which=='letter': o=glyph('letter',2.1,.55,.07,white,center='xy'); spin(o,2,0,.75)
elif which=='letter_blue': o=glyph('letter',2.1,.55,.07,blue,center='xy'); spin(o,2,0,.75)
elif which=='capsule':
    o=prim(lambda:bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.5,depth=1.7),sky); b=o.modifiers.new('b','BEVEL'); b.width=.42; b.segments=12; o.rotation_euler=(0,math.radians(40),0); spin(o,2,1)
elif which=='cursor':
    import bmesh
    P=[(0,0),(0,-1.62),(.40,-1.25),(.66,-1.84),(.93,-1.72),(.67,-1.14),(1.17,-1.10)]
    OUT['cur']={'poly':[[ [[x-.5,y+.92] for x,y in P] ]]}; o=glyph('cur',1.12,.34,.06,ink); 
    m2=glyph('cur',1.12,.18,.02,white,'rim'); m2.parent=o; 
    for v in m2.data.vertices: pass
    zc=sum(v.co.z for v in o.data.vertices)/len(o.data.vertices)
    m2.scale=(1.16,1,1.12); m2.location=(0,.06,-.02)
    o.location=(0,0,0); spin(o,2,0,.30)
elif which=='pen':   # the pen tool: a nib with its slit and hole, and a lime collar. The tip sits on the turning axis, so it never moves
    o=glyph('pen',1,.42,.026,white,center=''); spin(o,2,0,.62); c=rbox(.98,.52,.30,.06,6,lime); c.parent=o; c.location=(0,0,.74); r2.rotation_euler=(0,0,0)
elif which=='swatch':   # a fan of colour cards on one pin
    o=empty('Fan'); 
    for i,(m_,a_) in enumerate(((blue,-42),(terra,-14),(lime,14),(white,42))):
        b=rbox(.62,.085,1.75,.04,5,m_); h=empty('h%d'%i); h.parent=o; h.location=(0,.12*(i-1.5),-.85); h.rotation_euler=(0,math.radians(a_),0); b.parent=h; b.location=(0,0,.72)
    pin=prim(lambda:bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.11,depth=.62,rotation=(math.pi/2,0,0)),ink); pin.parent=o; pin.location=(0,0,-.85); spin(o,2,0,.55)
elif which=='card':
    o=rbox(1.55,.10,2.0,.07,6,lime); fold=rbox(.95,.03,.085,.012,3,ink); fold.parent=o; fold.location=(0,-.055,-.25); f2=rbox(.62,.03,.085,.012,3,ink); f2.parent=o; f2.location=(.165,-.055,-.5); f3=rbox(.42,.05,.42,.05,4,blue); f3.parent=o; f3.location=(.265,-.06,.42); spin(o,2,0,.6); r2.rotation_euler=(math.radians(8),0,math.radians(-6))
else: o=glyph(which,2.1,.55,.07,blue,center='xy'); spin(o,2,0,.6)
world(PAPER,.55)
area('Key',(-4,-5,5.5),(0,0,0),2.6,420); area('Rim',(4,3,3),(0,0,0),2,330); area('Strip',(3.6,-4,.6),(0,0,0),.7,80,(1,1,1),5); area('Low',(0,-3,-4),(0,0,0),3,60,(.85,.9,1))
cam,tg=camera(lens,None); cam.location=(0,-6.2,0); 
alpha(s); finish(s,'S_'+which,36,blur=False)
