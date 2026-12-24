"""tools.py - finds After Effects, Blender, FFmpeg, the temp folder and installed fonts on this computer. Every other script asks here; nothing is hard-coded.
Override with environment variables: MF_AE (folder that holds aerender), MF_BLENDER (blender program)."""
import os, sys, glob, re, shutil, tempfile
WIN, MAC = sys.platform.startswith('win'), sys.platform == 'darwin'
def _ver(p): return [int(x) for x in re.findall(r'\d+', p)]
def ae():
    """folder with aerender, newest version first"""
    if os.environ.get('MF_AE'): return os.environ['MF_AE']
    c = [p for d in filter(None, (os.environ.get('ProgramFiles'), r'C:\Program Files', r'D:\Program Files')) for p in glob.glob(os.path.join(d, 'Adobe', 'Adobe After Effects *', 'Support Files', 'aerender.exe'))] if WIN else glob.glob('/Applications/Adobe After Effects */aerender')
    return os.path.dirname(max(c, key=_ver)) if c else None
def aerender(): d = ae(); return d and os.path.join(d, 'aerender.exe' if WIN else 'aerender')
def run_jsx(path):
    """command that runs a script in After Effects without a window"""
    d = ae()
    if not d: sys.exit('After Effects was not found. Install it, or set MF_AE to the folder that holds aerender.')
    if WIN: return [os.path.join(d, 'AfterFX.com'), '-noui', '-r', path.replace('/', '\\')]
    return ['osascript', '-e', 'with timeout of 280 seconds', '-e', 'tell application "%s" to DoScriptFile "%s"' % (os.path.basename(d), path), '-e', 'end timeout']
def blender():
    if os.environ.get('MF_BLENDER'): return os.environ['MF_BLENDER']
    if WIN: c = [p for d in filter(None, (os.environ.get('ProgramFiles'), r'C:\Program Files')) for p in glob.glob(os.path.join(d, 'Blender Foundation', 'Blender *', 'blender.exe'))]
    else: c = [p for p in ('/Applications/Blender.app/Contents/MacOS/Blender',) if os.path.exists(p)]
    return max(c, key=_ver) if c else shutil.which('blender')
def tmp():
    """working folder with plain ASCII letters only (aerender cannot open a project from a path with Arabic letters)"""
    t = tempfile.gettempdir()
    if not t.isascii(): t = os.environ.get('PUBLIC', r'C:\Users\Public') if WIN else '/tmp'
    t = os.path.join(t, 'motion_film').replace('\\', '/') + '/'; os.makedirs(t, exist_ok=True); return t
def font_dirs():
    if WIN: return [os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'Windows', 'Fonts'), os.path.join(os.environ.get('WINDIR', r'C:\Windows'), 'Fonts')]
    return [os.path.expanduser('~/Library/Fonts'), '/Library/Fonts', os.path.expanduser('~/.fonts'), '/usr/share/fonts']
_F = {}
def fonts():
    """PostScript name -> file, for every installed font"""
    if not _F:
        from fontTools.ttLib import TTFont
        for d in font_dirs():
            for f in glob.glob(os.path.join(d, '**', '*.[ot]tf'), recursive=True):
                try:
                    with TTFont(f, lazy=True) as t: _F.setdefault(t['name'].getDebugName(6), f)
                except Exception: pass
    return _F
def cubic(tt):
    """glyph outlines of a TrueType font use another kind of curve; this tells the shapers to convert them"""
    return 'glyf' in tt
if __name__ == '__main__': print('AE      ', ae()); print('Blender ', blender()); print('FFmpeg  ', shutil.which('ffmpeg')); print('Temp    ', tmp()); print('Fonts   ', len(fonts()))
