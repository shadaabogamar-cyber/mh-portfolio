"""blend.py - Blender from one command, on any computer.
  blend.py sprite cube pen torus          build and render looping 3D objects (96 frames with alpha) -> 09_Render_Sequences/S_<name>
  blend.py stills script.py 1.2,1.8 50 24 quick stills of a hero shot (times, size %, samples) -> contact sheet
  blend.py build script.py                write 04_Blender/<NAME>.blend without rendering
  blend.py render NAME [NAME..] [--preview] [--again]   render finished .blend files (skips frames already there; --again renders them all)"""
import sys, os, subprocess, glob, tools
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H); T = tools.tmp(); B = tools.blender(); a = sys.argv[1:]
if not a: sys.exit(__doc__)
if not B: sys.exit('Blender was not found. Install it (free, blender.org) or set MF_BLENDER.')
def run(args, env=None, log='blender.log'):
    p = subprocess.run([B, '-b'] + args, env={**os.environ, **(env or {})}, capture_output=True, text=True, encoding='utf8', errors='replace', cwd=H); o = p.stdout + p.stderr; open(T + log, 'w', encoding='utf8').write(o)
    bad = [l for l in o.splitlines() if ('Error' in l or 'Traceback' in l) and 'WARNING' not in l]
    if bad: print('BLENDER SAYS:', *bad[-4:], sep='\n  ')
    return o
def render(names, preview=False, again=False):
    for n in names:
        run([os.path.join(R, '04_Blender', n + '.blend'), '--python-expr', 'import sys; sys.path.insert(0, %r); import kit; kit.gpu(); s=kit.bpy.context.scene; s.render.use_overwrite=%s; s.render.use_placeholder=True; s.render.resolution_percentage=%d; s.cycles.samples=%s' % (H, again, 50 if preview else 100, '24' if preview else 's.cycles.samples'), '-a'], log='render_%s.log' % n)
        f = glob.glob(os.path.join(R, '09_Render_Sequences', n, '*.png')); print(n, len(f), 'frames, empty files:', sum(os.path.getsize(x) == 0 for x in f))
flags = [x for x in a if x.startswith('--')]; a = [x for x in a if not x.startswith('--')]
if a[0] == 'sprite':
    for k in a[1:]: run(['--factory-startup', '-P', os.path.join(H, 'sprites.py')], dict(SPRITE=k)); render(['S_' + k], '--preview' in flags, True)
elif a[0] == 'render': render(a[1:], '--preview' in flags, '--again' in flags)
elif a[0] == 'build': run(['--factory-startup', '-P', os.path.join(H, a[1])]); print('built', a[1])
elif a[0] == 'stills':
    for f in glob.glob(T + 'still_*.png'): os.remove(f)
    run(['--factory-startup', '-P', os.path.join(H, a[1]), '--', 'stills', a[2], a[3] if len(a) > 3 else '50', a[4] if len(a) > 4 else '24'])
    subprocess.run([sys.executable, os.path.join(H, 'sheet.py'), T + 'stills.jpg', '400', '5', T + 'still_*.png']); print('look at', T + 'stills.jpg')
