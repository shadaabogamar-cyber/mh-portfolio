import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import bmesh
s=reset(20.55,23.8)
BG=lin('101014')
def smoothprof(P,n):
    # Catmull-Rom through (r,z)
    out=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; out.append(tuple(max(0,.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3)) for j in (0,1)))
    return out+[P[-1]]
def lathe(name,P,seg,mat,n=1):
    pr=smoothprof(P,n) if n>1 else P; me=bpy.data.meshes.new(name); bm=bmesh.new()
    rows=[[bm.verts.new((r*math.cos(2*math.pi*k/seg),r*math.sin(2*math.pi*k/seg),z)) for r,z in pr] for k in range(seg)]
    for k in range(seg):
        for i in range(len(pr)-1): bm.faces.new((rows[k][i],rows[(k+1)%seg][i],rows[(k+1)%seg][i+1],rows[k][i+1]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new(name,me)); me.materials.append(mat); 
    if n>1: me.shade_smooth()
    return o
def tube(name,pts,radii,squash,mat,seg,res):
    """swept elliptical tube in the XZ plane"""
    P=smoothprof([(p[0]+5,p[1]) for p in pts],res) if res>1 else [(p[0]+5,p[1]) for p in pts]; P=[(a-5,b) for a,b in P]
    R=smoothprof([(r,0) for r in radii],res) if res>1 else [(r,0) for r in radii]
    me=bpy.data.meshes.new(name); bm=bmesh.new(); rows=[]
    for i,(x,z) in enumerate(P):
        a=P[max(i-1,0)]; b=P[min(i+1,len(P)-1)]; tx,tz=b[0]-a[0],b[1]-a[1]; L=math.hypot(tx,tz); nx,nz=-tz/L,tx/L; r=R[i][0]
        rows.append([bm.verts.new((x+nx*r*math.cos(2*math.pi*k/seg),r*squash*math.sin(2*math.pi*k/seg),z+nz*r*math.cos(2*math.pi*k/seg))) for k in range(seg)])
    for i in range(len(rows)-1):
        for k in range(seg): bm.faces.new((rows[i][k],rows[i][(k+1)%seg],rows[i+1][(k+1)%seg],rows[i+1][k]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new(name,me)); me.materials.append(mat)
    if res>1: me.shade_smooth()
    return o
BODY=[(0,0),(.60,0),(.66,.03),(.62,.10),(.52,.20),(.62,.38),(.80,.62),(.78,.84),(.60,1.08),(.42,1.30),(.37,1.44),(.44,1.58),(.54,1.68)]
RIM=[(.54,1.68),(.575,1.705),(.575,1.745),(.53,1.77)]
LID=[(.53,1.77),(.49,1.84),(.36,1.92),(.20,2.02),(.11,2.14),(.085,2.22)]
KNOB=[(.05,2.20),(.125,2.27),(.14,2.34),(.105,2.42),(.045,2.48),(.03,2.56),(0,2.66)]
SP=[(-.42,1.02),(-.66,1.16),(-.86,1.38),(-1.02,1.62),(-1.22,1.78)]; SR=[.27,.21,.145,.10,.045]
HP=[(.44,1.50),(.78,1.58),(1.03,1.36),(1.05,1.02),(.92,.74),(.72,.62)]; HR=[.075,.085,.085,.08,.075,.06]
rig=empty('DallahRig')
def cutmat(m,name,above):
    """keep only what is above/below a rising scan plane (object Z)"""
    nt=m.node_tree; N=nt.nodes; L=nt.links; out=N['Material Output']; src=out.inputs['Surface'].links[0].from_socket
    g=N.new('ShaderNodeTexCoord'); g.object=rig; sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Object'],sp.inputs[0])
    c=N.new('ShaderNodeMath'); c.operation='GREATER_THAN' if above else 'LESS_THAN'; c.name=name; L.new(sp.outputs['Z'],c.inputs[0])
    t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); L.new(c.outputs[0],mx.inputs[0]); L.new(t.outputs[0],mx.inputs[1]); L.new(src,mx.inputs[2]); L.new(mx.outputs[0],out.inputs['Surface']); return c
def scan(c,keys):
    for k in keys: c.inputs[1].default_value=k[1]; c.inputs[1].keyframe_insert('default_value',frame=F(k[0]))
blue=principled('BlueLacquer',BLUE,.16,coat=1); lime=principled('LimeGloss',LIME,.25,coat=.8,emit=.2); ink=principled('Handle',lin('F4F4F0'),.28,coat=.8)
wire=principled('Wire',LIME,.5,emit=1.4)
parts=[lathe('Body',BODY,128,blue,10),lathe('Rim',RIM,128,lime,6),lathe('Lid',LID,128,blue,10),lathe('Knob',KNOB,96,lime,10),tube('Spout',SP,SR,.62,blue,48,14),tube('HandleTube',HP,HR,1.25,ink,32,14)]
low=[lathe('wBody',BODY[1:],12,wire),lathe('wLid',RIM[2:]+LID,12,wire),lathe('wKnob',KNOB,8,wire),tube('wSpout',SP,SR,.62,wire,8,1),tube('wHandle',HP,HR,1.25,wire,6,1)]
for o in parts: o.parent=rig
for o in low: o.parent=rig; m=o.modifiers.new('Wireframe','WIREFRAME'); m.thickness=.018; m.use_replace=True
for m in (blue,lime,ink): c=cutmat(m,'ScanZ',False); scan(c,[(21.72,-.1),(22.12,2.8)])
c1=cutmat(wire,'WireTop',False); scan(c1,[(21.18,-.1),(21.56,2.8)]); c2=cutmat(wire,'WireBottom',True); scan(c2,[(21.72,-.1),(22.12,2.8)])
# SPECKS: a cut-away part that is not there yet is really off, and many layers of clear surface may stack
for o_,t_ in [(o,21.70) for o in parts]+[(o,21.16) for o in low]:
    for f_,v_ in ((F(20),True),(F(t_),False)): o_.hide_render=v_; o_.keyframe_insert('hide_render',frame=f_)
bpy.context.scene.cycles.transparent_max_bounces=48
# start from the default cube
cube=rbox(1.5,1.5,1.5,.002,1,None,'DefaultCube'); wm=principled('CubeWire',LIME,.5,emit=1.4); cube.data.materials.append(wm); m=cube.modifiers.new('Wireframe','WIREFRAME'); m.thickness=.022
import mathutils
cube.parent=rig; key(cube,'location',[(20.55,(0,0,.9))]); key(cube,'scale',[(20.55,(.01,)*3),(20.86,(1.08,)*3,SITE),(20.98,(1,1,1)),(21.16,(1,1,1)),(21.42,(.01,)*3,RUSH)])
key(cube,'rotation_euler',[(20.55,-1.2),(21.42,1.2,LINEAR)],2)
ring=bpy.data.meshes.new('ScanRing')
bpy.ops.mesh.primitive_torus_add(major_radius=1.35,minor_radius=.010,major_segments=128,minor_segments=10); rg=bpy.context.object; rg.name='ScanRing'; rg.data.materials.append(principled('RingGlow',LIME,.5,emit=3)); rg.parent=rig
key(rg,'location',[(21.18,(0,0,-.05)),(21.56,(0,0,2.75),LINEAR),(21.70,(0,0,-.05)),(22.12,(0,0,2.75),LINEAR)])
key(rg,'scale',[(21.17,(0,0,0)),(21.20,(1,1,1)),(21.52,(1,1,1)),(21.56,(0,0,0)),(21.70,(0,0,0)),(21.74,(1,1,1)),(22.06,(1,1,1)),(22.12,(0,0,0))])
# turntable, then a keyframed hop: left -> right -> centre
key(rig,'rotation_euler',[(20.55,-1.1),(22.20,-.25,(.2,.3,.4,1)),(22.34,-.25),(22.72,.30,SOFT),(23.10,-.30,SOFT),(23.45,0,SITE)],2)
key(rig,'location',[(22.24,0),(22.72,-.78,SOFT),(23.10,.78,SOFT),(23.48,0,SITE)],0)
key(rig,'location',[(22.24,0),(22.32,0),(22.52,1.05,UP),(22.72,0,GRAV),(22.91,1.05,UP),(23.10,0,GRAV),(23.28,.75,UP),(23.46,0,GRAV)],2)
key(rig,'scale',[(22.20,(1,1,1)),(22.30,(1.10,1.10,.84),SOFT),(22.40,(.94,.94,1.10),SITE),(22.66,(.97,.97,1.06)),(22.74,(1.09,1.09,.86),SITE),(22.86,(.95,.95,1.09)),(23.04,(.97,.97,1.05)),(23.12,(1.08,1.08,.87),SITE),(23.24,(.97,.97,1.06)),(23.42,(1,1,1.02)),(23.49,(1.07,1.07,.90),SITE),(23.62,(1,1,1),SITE)])
key(rig,'rotation_euler',[(22.32,0),(22.52,.16,SOFT),(22.72,0),(22.91,-.16,SOFT),(23.10,0),(23.28,.08),(23.46,0)],1)
# no floor: the grid, shadow, path and labels are drawn flat in After Effects
world(lin('5060A0'),.35)
area('Key',(-4.5,-4.5,6),(0,0,1.2),2.4,520); area('RimL',(-3.6,3.6,3.2),(0,0,1.3),1.2,420,(1,1,1),4); area('RimR',(4,2.6,2.6),(0,0,1.3),1.0,380,(.86,.92,1),4); area('Front',(3.2,-6,1.8),(0,0,1.2),1.0,110,(1,1,1),4)
cam,tg=camera(50,4,None,'CamModel')
key(cam,'location',[(20.55,(0,-5.6,2.6)),(20.9,(0,-8.4,2.7),SITE),(22.2,(.2,-8.9,2.5),LINEAR),(22.5,(0,-10.8,2.4),SOFT),(23.8,(0,-10.4,2.3),LINEAR)])
key(tg,'location',[(20.55,(0,0,1.0)),(22.2,(0,0,1.15)),(22.5,(0,0,1.45)),(23.8,(0,0,1.45))])
# export the 2D motion path for the After Effects overlay
from bpy_extras.object_utils import world_to_camera_view as w2c
import json as J
path=[]; keys=[]
s.frame_set(round(F(23.0))); 
def pt(t):
    s.frame_set(round(F(t))); dg=bpy.context.evaluated_depsgraph_get(); q=w2c(s,cam.evaluated_get(dg),rig.evaluated_get(dg).matrix_world.translation); return [round(q.x*2160,1),round((1-q.y)*3840,1)]
for f in range(round(F(22.32)),round(F(23.47))+1): path.append([round(f/60,4),*pt(f/60)])
for t in (22.32,22.52,22.72,22.91,23.10,23.28,23.46): keys.append([t,*pt(t)])
floor=[]
for f in range(round(F(20.55)),round(F(23.8)),3):
    s.frame_set(f); dg=bpy.context.evaluated_depsgraph_get(); q=w2c(s,cam.evaluated_get(dg),Vector((0,0,0))); floor.append([round(f/60,4),round(q.x*2160,1),round((1-q.y)*3840,1)])
J.dump(dict(path=path,keys=keys,floor=floor),open(os.path.join(ROOT,'12_Scripts','match_path.json'),'w'))
alpha(s); finish(s,'B3_dallah',40)
