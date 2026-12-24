"""setup.py -> checks this computer and prepares the Python packages (in ~/.motion_film/venv, nothing else is touched).
  python setup.py          check only
  python setup.py --install   also create the environment and install the packages (about 3 GB with the speech model on first use)"""
import sys, os, subprocess, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(os.path.expanduser('~'), '.motion_film', 'venv'); PY = os.path.join(V, *(('Scripts', 'python.exe') if os.name == 'nt' else ('bin', 'python')))
PK = 'numpy scipy soundfile librosa opencv-python-headless uharfbuzz fonttools shapely skia-pathops svgpathtools openai-whisper'.split(); IM = 'numpy scipy soundfile librosa cv2 uharfbuzz fontTools shapely pathops svgpathtools whisper'.split()
sys.path.insert(0, os.path.join(HERE, '..', 'engine')); sys.stdout.reconfigure(encoding='utf-8', errors='replace'); import tools
if '--install' in sys.argv:
    if not os.path.exists(PY): subprocess.run([sys.executable, '-m', 'venv', V], check=True)
    subprocess.run([PY, '-m', 'pip', 'install', '--upgrade', 'pip', *PK], check=True)
ok = True
def row(name, good, fix, need=True):
    global ok; ok &= bool(good) or not need; print(('[OK]      ' if good else '[MISSING] ' if need else '[OPTIONAL]') + ' ' + name + (': ' + str(good) if good and good is not True else '') + ('' if good else '  ->  ' + fix))
print('Python', sys.version.split()[0])
row('After Effects', tools.ae(), 'install Adobe After Effects (2024 or newer; made and tested with 2026)')
row('FFmpeg', shutil.which('ffmpeg'), 'winget install Gyan.FFmpeg   /   brew install ffmpeg')
rb = shutil.which('ffmpeg') and 'rubberband' in subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout
row('FFmpeg rubberband filter (fits the song to the beat)', rb, 'use a full FFmpeg build')
row('Blender', tools.blender(), 'only for 3D objects: install it free from blender.org (made with 5.2)', need=False)
py = PY if os.path.exists(PY) else sys.executable; r = subprocess.run([py, '-c', 'import importlib.util as u;print(" ".join(m for m in %r if not u.find_spec(m)))' % IM], capture_output=True, text=True).stdout.split()
row('Python packages', not r, 'python setup.py --install   (missing: %s)' % ' '.join(r))
if not r:
    f = eval(subprocess.run([py, '-c', 'import sys;sys.path.insert(0,%r);import tools;print([k for k in tools.fonts() if k and "thmanyah" in k.lower()])' % os.path.join(HERE, '..', 'engine')], capture_output=True, text=True, encoding='utf8').stdout or '[]')
    row('Thmanyah fonts (the look of the example film)', len(f) and '%d styles' % len(f), 'download them from the official site font.thmanyah.com and install them; any other installed Arabic font also works', need=False)
print('\nRun every script of this skill with:', py)
print('In After Effects once: Preferences > Scripting & Expressions > tick "Allow Scripts to Write Files and Access Network", then close After Effects.')
print('READY' if ok else 'NOT READY: fix the lines marked MISSING')
