"""Shared Blender 5.2 kit: brand materials, outline -> bevelled 3D, bezier-eased keys, studio light, render setup."""
import bpy, json, math, os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tools
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=json.load(open(os.path.join(ROOT,'03_Design_Assets','outlines.json'),encoding='utf8'))
FPS=60
def font_file(slot): return os.path.normpath(os.path.join(ROOT,'12_Scripts',FILM['font_files'][slot]))   # B L S K E of film.json
def F(t): return t*FPS
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
FILM=json.load(open(os.path.join(ROOT,'12_Scripts','film.json'),encoding='utf8')); _C=dict(PAPER='F4F4F0',INK='0B0B0D',BLUE='2340FF',LIME='D4FF2E',TERRA='D97757',WHITE='FFFFFF',DEEP='1428C8',SKY='8EA0FF'); _C.update(FILM.get('palette',{}))
PAPER,INK,BLUE,LIME,TERRA,WHITE,DEEP,SKY=[lin(_C[k]) for k in ('PAPER','INK','BLUE','LIME','TERRA','WHITE','DEEP','SKY')]
def gpu():
    """use the graphics card whatever its maker; fall back to the processor"""
    p=bpy.context.preferences.addons['cycles'].preferences; c=bpy.context.scene.cycles
    for k in ('OPTIX','CUDA','HIP','METAL','ONEAPI'):
        try: p.compute_device_type=k; p.get_devices()
        except Exception: continue
        if any(d.type==k for d in p.devices):
            for d in p.devices: d.use=(d.type==k)
            c.device='GPU'; return k
    c.device='CPU'; return 'CPU'
# eases (cubic-bezier) measured from the references
SETTLE=(.02,.40,.08,.92); SITE=(.22,1,.36,1); RUSH=(.70,0,.95,.40); SOFT=(.45,0,.2,1); BACK=(.30,1.5,.45,1); LINEAR=(.33,.33,.67,.67); GRAV=(.45,0,.9,.55); UP=(.1,.45,.55,1); SNAP=(.8,0,.1,1)
def reset(t0,t1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.fps=FPS; s.frame_start=round(F(t0)); s.frame_end=round(F(t1))-1
    s.render.engine='CYCLES'; s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.look='None'
    s.render.resolution_x=1440; s.render.resolution_y=2560; s.render.resolution_percentage=100
    w=bpy.data.worlds.new('World'); s.world=w; w.use_nodes=True
    return s
def fcurves(idb):
    ad=idb.animation_data; act=ad.action
    from bpy_extras import anim_utils
    return anim_utils.action_ensure_channelbag_for_slot(act,ad.action_slot).fcurves
def key(idb,path,keys,index=-1):
    """keys: [(time, value, ease_into_this_key)]"""
    vals=[]
    for k in keys:
        t,v=k[0],k[1]; e=k[2] if len(k)>2 else SOFT; vals.append((F(t),v,e))
    for f,v,e in vals:
        o=idb; p=path
        if '.' in path and not path.startswith('nodes'): 
            base,p=path.rsplit('.',1); o=idb.path_resolve(base)
        if index>=0: getattr(o,p)[index]=v
        else: setattr(o,p,v)
        o.keyframe_insert(p,index=index,frame=f)
    for fc in fcurves(idb):
        if fc.data_path!=path and not fc.data_path.endswith(path): continue
        if index>=0 and fc.array_index!=index: continue
        ks=fc.keyframe_points; es={round(f,3):e for f,v,e in vals}
        for i in range(1,len(ks)):
            a,b=ks[i-1],ks[i]; e=es.get(round(b.co.x,3),SOFT); dx=b.co.x-a.co.x; dy=b.co.y-a.co.y
            a.interpolation='BEZIER'; a.handle_right_type='FREE'; b.handle_left_type='FREE'
            a.handle_right=(a.co.x+dx*e[0],a.co.y+dy*e[1]); b.handle_left=(a.co.x+dx*e[2],a.co.y+dy*e[3])
def sock(node,name,keys):
    s=node.inputs[name]; tree=node.id_data
    for k in keys: s.default_value=k[1]; s.keyframe_insert('default_value',frame=F(k[0]))
    path=s.path_from_id('default_value')
    for fc in fcurves(tree):
        if fc.data_path!=path: continue
        ks=fc.keyframe_points
        for i in range(1,len(ks)):
            a,b=ks[i-1],ks[i]; e=next((k[2] for k in keys if abs(F(k[0])-b.co.x)<.01 and len(k)>2),SOFT); dx=b.co.x-a.co.x; dy=b.co.y-a.co.y
            a.interpolation='BEZIER'; a.handle_right_type='FREE'; b.handle_left_type='FREE'
            a.handle_right=(a.co.x+dx*e[0],a.co.y+dy*e[1]); b.handle_left=(a.co.x+dx*e[2],a.co.y+dy*e[3])
def empty(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(o); o.location=loc; o.parent=parent; return o
def link(o): 
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    return o
def glyph(key_,size=1,depth=.3,bevel=.03,mat=None,name=None,res=12,center='x',bres=5):
    """outline json -> bevelled mesh. Stands in XZ, faces -Y, baseline at z=0."""
    d=OUT[key_]; cu=bpy.data.curves.new(name or key_,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.resolution_u=res
    for ring in [r for q in d['poly'] for r in q]:
        sp=cu.splines.new('POLY'); sp.points.add(len(ring)-1); sp.use_cyclic_u=True
        for i,p in enumerate(ring): sp.points[i].co=(p[0]*size,p[1]*size,0,1)
    cu.extrude=max(depth/2-bevel,.001); cu.bevel_depth=bevel; cu.bevel_resolution=bres; cu.offset=-bevel*.98
    ob=link(bpy.data.objects.new(name or key_,cu)); bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); 
    import bmesh
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004*size); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    xs=[v.co.x for v in bm.verts]; ys=[v.co.y for v in bm.verts]
    cx=(min(xs)+max(xs))/2; cy=(min(ys)+max(ys))/2 if center=='xy' else 0
    for v in bm.verts: x,y,z=v.co; v.co=(x-cx,-z,y-cy)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(me); bm.free()
    ob=link(bpy.data.objects.new(name or key_,me)); me.shade_smooth()
    try: me.set_sharp_from_angle(angle=math.radians(32))
    except Exception: pass
    if mat: me.materials.clear(); me.materials.append(mat)
    ob['w']=max(xs)-min(xs); ob['zmin']=min(ys); ob['zmax']=max(ys); return ob
def rbox(sx,sy,sz,r=.04,seg=5,mat=None,name='box'):
    import bmesh
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=(v.co.x*sx,v.co.y*sy,v.co.z*sz)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES'); bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new(name,me)); me.shade_smooth()
    try: me.set_sharp_from_angle(angle=math.radians(50))
    except Exception: pass
    if mat: me.materials.append(mat)
    return o
def principled(name,color,rough=.35,metal=0,coat=0,sheen=0,sss=0,emit=0,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=color; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.06; b.inputs['Specular IOR Level'].default_value=spec
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=color; b.inputs['Emission Strength'].default_value=emit
    return m
def glass_nodes(nt,tint=(1,1,1,1),rough=.0,ior=1.45,disp=.018):
    """three-IOR glass = subtle dispersion"""
    N=nt.nodes; L=nt.links; outs=[]
    for i,(c,d) in enumerate((((1,0,0),-disp),((0,1,0),0),((0,0,1),disp))):
        g=N.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value=tuple(c[k]*tint[k] for k in range(3))+(1,); g.inputs['Roughness'].default_value=rough; g.inputs['IOR'].default_value=ior+d; outs.append(g)
    a=N.new('ShaderNodeAddShader'); L.new(outs[0].outputs[0],a.inputs[0]); L.new(outs[1].outputs[0],a.inputs[1])
    b=N.new('ShaderNodeAddShader'); L.new(a.outputs[0],b.inputs[0]); L.new(outs[2].outputs[0],b.inputs[1]); return b
def glass(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    nt.links.new(glass_nodes(nt,**k).outputs[0],nt.nodes['Material Output'].inputs['Surface']); return m
def area(name,loc,target,size,power,color=(1,1,1),sizey=None,cam=False,spread=180):
    l=bpy.data.lights.new(name,'AREA'); l.energy=power; l.color=color[:3]; l.size=size; l.spread=math.radians(spread)
    if sizey: l.shape='RECTANGLE'; l.size_y=sizey
    o=link(bpy.data.objects.new(name,l)); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=cam; return o
def world(color,strength):
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=color; b.inputs[1].default_value=strength; return b
def camera(lens=50,fstop=None,focus=None,name='Cam'):
    c=bpy.data.cameras.new(name); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.clip_start=.01; c.clip_end=500
    o=link(bpy.data.objects.new(name,c)); bpy.context.scene.camera=o
    tgt=empty(name+'_Target'); k=o.constraints.new('TRACK_TO'); k.target=tgt; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_object=focus or tgt
    return o,tgt
def alpha(s):
    s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
def finish(s,name,samples=48,pct=None,blur=True,bounces=(8,4,8,8)):
    """save .blend, then render per CLI args: -- [stills t1,t2,..| anim a b] pct samples"""
    c=s.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    try: c.denoising_use_gpu=True; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'
    except Exception as e: print(e)
    c.max_bounces=12; c.diffuse_bounces,c.glossy_bounces,c.transmission_bounces,c.transparent_max_bounces=3,bounces[1],bounces[2]+2,bounces[3]
    c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6; c.blur_glossy=.5
    s.render.use_motion_blur=blur; s.render.motion_blur_shutter=.5; s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if s.render.film_transparent else 'RGB'; s.render.image_settings.color_depth='8'; s.render.image_settings.compression=25; s.render.dither_intensity=1
    s.render.filepath=f'//../09_Render_Sequences/{name}/{name}_'
    os.makedirs(os.path.join(ROOT,'09_Render_Sequences',name),exist_ok=True)
    print('RENDER ON',gpu())
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'04_Blender',name+'.blend'))
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    import time
    if a and a[0]=='stills':
        s.render.resolution_percentage=int(a[2]); c.samples=int(a[3]); T=[float(x) for x in a[1].split(',')]
        for t in T:
            s.frame_set(round(F(t))); s.render.filepath=os.path.join(tools.tmp(),f'still_{round(F(t)):04d}.png'); q=time.time(); bpy.ops.render.render(write_still=True); print('RT',t,round(time.time()-q,2))
