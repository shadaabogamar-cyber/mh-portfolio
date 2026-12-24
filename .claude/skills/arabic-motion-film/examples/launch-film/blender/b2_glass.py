import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import random, bmesh
FLAT=float(os.environ.get('FLAT','1.075')); SHD=.16
from mathutils import Matrix
s=reset(9.6,13.2); random.seed(6)
# ---------- world: a round set that gets repainted paper -> blue by a radial wipe that follows the orbit
def setmat(name,rough):
    m=principled(name,PAPER,rough); nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    g=N.new('ShaderNodeNewGeometry'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sp.inputs[0])
    ng=N.new('ShaderNodeMath'); ng.operation='MULTIPLY'; ng.inputs[1].default_value=-1; L.new(sp.outputs['Y'],ng.inputs[0])
    at=N.new('ShaderNodeMath'); at.operation='ARCTAN2'; L.new(sp.outputs['X'],at.inputs[0]); L.new(ng.outputs[0],at.inputs[1])   # 0 at camera start, + toward +x
    fr=N.new('ShaderNodeMath'); fr.operation='MULTIPLY_ADD'; L.new(at.outputs[0],fr.inputs[0]); fr.inputs[1].default_value=1/(2*math.pi); fr.inputs[2].default_value=1.0
    md=N.new('ShaderNodeMath'); md.operation='FRACT'; L.new(fr.outputs[0],md.inputs[0])
    lt=N.new('ShaderNodeMath'); lt.operation='LESS_THAN'; L.new(md.outputs[0],lt.inputs[0]); lt.name='Wipe'
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(lt.outputs[0],mx.inputs['Factor']); mx.inputs['A'].default_value=PAPER; mx.inputs['B'].default_value=BLUE
    L.new(mx.outputs['Result'],b.inputs['Base Color'])
    # flat studio: most of the colour is its own light, so floor and wall read as one clean surface and only a soft shadow stays
    e=N.new('ShaderNodeEmission'); L.new(mx.outputs['Result'],e.inputs[0]); e.inputs[1].default_value=FLAT; ms=N.new('ShaderNodeMixShader'); ms.inputs[0].default_value=SHD; L.new(e.outputs[0],ms.inputs[1]); L.new(b.outputs[0],ms.inputs[2]); L.new(ms.outputs[0],N['Material Output'].inputs['Surface'])
    lt.inputs[1].default_value=0
    for t,v in ((11.02,0),(12.08,1.001)): lt.inputs[1].default_value=v; lt.inputs[1].keyframe_insert('default_value',frame=F(t))
    fc=fcurves(nt)[0]; a,c=fc.keyframe_points[:2]; dx=c.co.x-a.co.x
    a.handle_right_type=c.handle_left_type='FREE'; a.handle_right=(a.co.x+dx*.5,a.co.y); c.handle_left=(a.co.x+dx*.55,1)
    return m
floor=setmat('SetPaint',.55)
me=bpy.data.meshes.new('Set'); bm=bmesh.new(); R0=13; prof=[(.001,0),(3,0),(6,0),(R0-3,0)]+[(R0-3+3*math.sin(a),3-3*math.cos(a)) for a in [i*math.pi/2/14 for i in range(1,15)]]+[(R0,26)]
n=128; rows=[[bm.verts.new((r*math.cos(2*math.pi*k/n),r*math.sin(2*math.pi*k/n),z)) for r,z in prof] for k in range(n)]
for k in range(n):
    for i in range(len(prof)-1): bm.faces.new((rows[k][i],rows[(k+1)%n][i],rows[(k+1)%n][i+1],rows[k][i+1]))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); st=link(bpy.data.objects.new('Set',me)); me.shade_smooth(); me.materials.append(floor)
# ---------- hero title, ink -> glass by a radial tap
SZ=1.56
tm=bpy.data.materials.new('TitleInkToGlass'); tm.use_nodes=True; nt=tm.node_tree; N=nt.nodes; L=nt.links
ink=N['Principled BSDF']; ink.inputs['Base Color'].default_value=INK; ink.inputs['Roughness'].default_value=.35; ink.inputs['Coat Weight'].default_value=.4
gl=glass_nodes(nt,tint=(.97,.99,1),ior=1.47,disp=.028)
tc=N.new('ShaderNodeTexCoord'); ds=N.new('ShaderNodeVectorMath'); ds.operation='DISTANCE'; L.new(tc.outputs['Object'],ds.inputs[0]); 
nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3.2; L.new(tc.outputs['Object'],nz.inputs['Vector'])
ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(nz.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.35; L.new(ds.outputs['Value'],ad.inputs[2])
rad=N.new('ShaderNodeValue'); rad.name='GlassRadius'; rad.outputs[0].default_value=0
sb=N.new('ShaderNodeMath'); sb.operation='SUBTRACT'; L.new(rad.outputs[0],sb.inputs[0]); L.new(ad.outputs[0],sb.inputs[1])
rm=N.new('ShaderNodeMapRange'); L.new(sb.outputs[0],rm.inputs['Value']); rm.inputs['From Min'].default_value=0; rm.inputs['From Max'].default_value=.03
mx=N.new('ShaderNodeMixShader'); L.new(rm.outputs[0],mx.inputs[0]); L.new(ink.outputs[0],mx.inputs[1]); L.new(gl.outputs[0],mx.inputs[2])
# lime energy rim at the moving edge
ab=N.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; L.new(sb.outputs[0],ab.inputs[0]); r2=N.new('ShaderNodeMapRange'); L.new(ab.outputs[0],r2.inputs['Value']); r2.inputs['From Min'].default_value=.10; r2.inputs['From Max'].default_value=.0
em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=LIME; em.inputs[1].default_value=4
m2=N.new('ShaderNodeMixShader'); L.new(r2.outputs[0],m2.inputs[0]); L.new(mx.outputs[0],m2.inputs[1]); L.new(em.outputs[0],m2.inputs[2])
# typing reveal: transparent left of the caret
sx=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sx.inputs[0]); car=N.new('ShaderNodeValue'); car.name='CaretX'; gt=N.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; L.new(sx.outputs[0],gt.inputs[0]); L.new(car.outputs[0],gt.inputs[1])
tr=N.new('ShaderNodeBsdfTransparent'); m3=N.new('ShaderNodeMixShader'); L.new(gt.outputs[0],m3.inputs[0]); L.new(tr.outputs[0],m3.inputs[1]); L.new(m2.outputs[0],m3.inputs[2]); L.new(m3.outputs[0],N['Material Output'].inputs['Surface'])
title=glyph('unwan',SZ,.62,.078,tm,'Title_عنوان',bres=8)
zm=min(v.co.z for v in title.data.vertices)
for v in title.data.vertices: v.co.z-=zm
TW=title['w']; TH=max(v.co.z for v in title.data.vertices); 
tops=max(title.data.vertices,key=lambda v:v.co.z); tap=(tops.co.x,0,TH); ds.inputs[1].default_value=tap; print('DBG',TW,TH,tap)
def nodekey(o,keys):
    for k in keys: o.default_value=k[1]; o.keyframe_insert('default_value',frame=F(k[0]))
    p=o.path_from_id('default_value')
    for fc in fcurves(o.id_data):
        if fc.data_path==p:
            ks=fc.keyframe_points
            for i in range(1,len(ks)):
                a,b=ks[i-1],ks[i]; e=keys[i][2] if len(keys[i])>2 else SOFT; dx=b.co.x-a.co.x; dy=b.co.y-a.co.y
                a.handle_right_type='FREE'; b.handle_left_type='FREE'; a.handle_right=(a.co.x+dx*e[0],a.co.y+dy*e[1]); b.handle_left=(a.co.x+dx*e[2],a.co.y+dy*e[3])
nodekey(rad.outputs[0],[(10.18,-.2),(10.80,TW*1.12,(.35,.1,.5,1))])
car.outputs[0].default_value=-TW
key(title,'scale',[(9.6,(1,1,1)),(10.18,(1,)*3),(10.24,(1.03,1,.94)),(10.42,(.99,1,1.03)),(10.62,(1,1,1))])
key(title,'location',[(12.36,(0,0,0)),(13.10,(0,0,.30),SOFT),(13.2,(0,0,.34),LINEAR)])
key(title,'rotation_euler',[(12.36,0),(12.8,-.05),(13.2,.0)],1)
# ---------- lime pixel = caret
lime=principled('LimeGloss',LIME,.25,coat=.8,emit=.32); Q=.34
px=rbox(Q,Q,Q,.025,5,lime,'LimePixel'); pr=empty('PixelRig'); px.parent=pr
key(pr,'location',[(9.6,(tap[0],0,TH+Q/2)),(9.90,(tap[0],0,TH+Q/2)),(10.05,(tap[0],0,TH+.95),UP),(10.18,(tap[0],0,TH+Q/2),GRAV),(10.24,(tap[0],0,TH*.94+Q/2)),(10.42,(tap[0],0,TH*1.03+Q/2)),(10.62,(tap[0],0,TH+Q/2)),
  (12.36,(tap[0],0,TH+Q/2)),(13.10,(tap[0],0,TH+Q/2+.55),SOFT),(13.2,(tap[0],0,TH+Q/2+.60),LINEAR)])
key(px,'rotation_euler',[(9.90,0),(10.18,-math.pi/2,LINEAR),(12.4,-math.pi/2),(13.2,-math.pi/2-.7,SOFT)],1)
key(px,'scale',[(10.12,(1,1,1)),(10.18,(.9,.9,1.15)),(10.24,(1.18,1.18,.72),SITE),(10.42,(1,1,1.05)),(10.6,(1,1,1))])
# glass gets something to refract in the calm part
# ---------- lights
world(PAPER,.42); 
st.visible_shadow=False
sm=bpy.data.lights.new('SoftSun','SUN'); sm.energy=1.5; sm.angle=math.radians(38); so=link(bpy.data.objects.new('SoftSun',sm)); so.rotation_euler=(math.radians(34),math.radians(-14),math.radians(-30))
# dark cards: classic dark-field edges for the glass, invisible to camera
blk=principled('BlackFlag',(0,0,0,1),1,spec=0)
for i,(x,y,w,h) in enumerate(((-4.4,2.6,1.6,7),(4.4,2.6,1.6,7),(-3.9,-4.5,1.0,6),(4.2,-5.0,1.2,6))):
    q=rbox(w,.03,h,.005,1,blk,f'Flag{i}'); q.location=(x,y,3); q.rotation_euler=(0,0,math.radians(-28 if x<0 else 28)*(1 if y>0 else -1)); q.visible_camera=False; q.visible_shadow=False; q.visible_diffuse=False
back=area('BackGlow',(0,6.5,1.2),(0,13,2.6),4,0,(.75,.82,1)); key(back.data,'energy',[(11.2,0),(12.2,60)])
a1=area('KeyBox',(-7,-6,9),(0,0,1),3.5,560); a2=area('RimBox',(7,5,5),(0,0,1.4),2.6,460); a3=area('StripL',(-5.5,1.5,3),(0,0,1.2),.7,150,(1,1,1),6); a4=area('StripR',(5.0,-4,3.4),(0,0,1.2),.6,130,(1,1,1),6); a5=area('LimeKick',(-3.6,3.2,3.6),(0,0,1),1.4,120,LIME); a5.data.energy=0
key(a5.data,'energy',[(10.2,0),(10.7,150)])
# light card seen only through the glass: keeps the word readable on any background
cm=bpy.data.materials.new('RefractionCard'); cm.use_nodes=True; nt2=cm.node_tree; nt2.nodes.remove(nt2.nodes['Principled BSDF']); e2=nt2.nodes.new('ShaderNodeEmission'); nt2.links.new(e2.outputs[0],nt2.nodes['Material Output'].inputs['Surface'])
gc2=nt2.nodes.new('ShaderNodeTexCoord'); gs=nt2.nodes.new('ShaderNodeSeparateXYZ'); nt2.links.new(gc2.outputs['Generated'],gs.inputs[0]); rp=nt2.nodes.new('ShaderNodeValToRGB'); nt2.links.new(gs.outputs['Z'],rp.inputs[0]); nt2.links.new(rp.outputs[0],e2.inputs[0])
rp.color_ramp.elements[0].color=lin('3F5BFF'); rp.color_ramp.elements[1].color=lin('EAF0FF'); rp.color_ramp.elements[0].position=.15; rp.color_ramp.elements[1].position=.85
card=rbox(5.2,.02,2.6,.004,1,cm,'RefractionCard'); card.parent=title; card.location=(0,1.15,.95)
for a_ in ('visible_camera','visible_glossy','visible_diffuse','visible_shadow'): setattr(card,a_,False)
sock(e2,'Strength',[(9.6,.55),(10.95,.55),(11.25,0),(12.05,0),(12.4,.95,SOFT),(13.2,.95)])
DC=LIME; DA=.92; DR=2.75; DP=(.75,7.4,2.95)
# ---------- the disc: one crisp-edged gradient circle that always stands behind the word
dm=bpy.data.materials.new('Disc'); dm.use_nodes=True; dt=dm.node_tree; dt.nodes.remove(dt.nodes['Principled BSDF']); di=dt.nodes.new('ShaderNodeTexImage'); di.image=bpy.data.images.load(os.path.join(ROOT,'03_Design_Assets','disc.png')); di.image.colorspace_settings.name='Non-Color'; di.extension='CLIP'
de=dt.nodes.new('ShaderNodeEmission'); de.name='DiscColor'; dT=dt.nodes.new('ShaderNodeBsdfTransparent'); dx=dt.nodes.new('ShaderNodeMixShader'); da=dt.nodes.new('ShaderNodeMath'); da.operation='MULTIPLY'; da.name='DiscAlpha'; da.inputs[1].default_value=DA; dt.links.new(di.outputs['Alpha'],da.inputs[0]); dt.links.new(da.outputs[0],dx.inputs[0]); dt.links.new(dT.outputs[0],dx.inputs[1]); dt.links.new(de.outputs[0],dx.inputs[2]); dt.links.new(dx.outputs[0],dt.nodes['Material Output'].inputs['Surface']); de.inputs[0].default_value=DC; de.inputs[1].default_value=1.0
bpy.ops.mesh.primitive_plane_add(size=2); disc=bpy.context.object; disc.name='GradientDisc'; disc.data.materials.append(dm); disc.rotation_euler=(math.pi/2,0,0); disc.scale=(DR,DR,DR); disc.location=DP
disc.visible_shadow=False; disc.visible_diffuse=False
sock(de,'Color',[(11.44,LIME),(11.50,lin('7F93FF'),LINEAR)])
for t_,v_ in ((11.06,.92),(11.42,0),(11.60,0),(12.10,.9)): da.inputs[1].default_value=v_; da.inputs[1].keyframe_insert('default_value',frame=F(t_))
# ---------- cameras
rig=empty('OrbitRig'); cam,tg=camera(31,2.0,None,'CamOrbit'); cam.parent=rig; foc=empty('Focus',(0,-.2,.9)); cam.data.dof.focus_object=foc
key(cam,'location',[(9.6,(0,-8.7,1.55)),(9.98,(0,-8.7,1.55)),(11.02,(0,-7.9,1.4),SOFT),(11.7,(0,-5.6,.75),(.5,0,.5,1)),(12.42,(0,-8.3,1.25),(.4,0,.3,1)),(13.2,(0,-9.3,1.15),(.5,0,.7,.7))])
key(tg,'location',[(9.6,(0,0,1.25)),(9.98,(0,0,1.25)),(11.02,(0,0,1.1)),(11.7,(0,0,.9)),(12.42,(0,0,1.15)),(13.2,(0,0,1.3))])
key(rig,'rotation_euler',[(10.98,0),(12.44,2*math.pi,(.50,0,.22,1))],2)
foc.location=(0,-.3,.9)
disc.parent=rig
s.camera=cam
from bpy_extras.object_utils import world_to_camera_view as w2c
s.frame_set(round(F(9.7))); dg=bpy.context.evaluated_depsgraph_get(); yf=min(v.co.y for v in title.data.vertices)
pr2=lambda x,y,z:(lambda q:(round(q.x*2160,1),round((1-q.y)*3840,1)))(w2c(s,cam.evaluated_get(dg),Vector((x,y,z))))
import json as J; J.dump(dict(title=[pr2(-TW/2,yf,0),pr2(TW/2,yf,TH)],cube=[pr2(tap[0]-Q/2,-Q/2,TH),pr2(tap[0]+Q/2,-Q/2,TH+Q)],floor=pr2(0,0,0),disc=[pr2(DP[0],DP[1],DP[2]),pr2(DP[0]+DR,DP[1],DP[2])]),open(os.path.join(ROOT,'12_Scripts','match_glass.json'),'w'))
finish(s,'B2_glass',44,bounces=(8,6,10,8))
