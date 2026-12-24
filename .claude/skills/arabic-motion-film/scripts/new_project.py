"""new_project.py TARGET_FOLDER VOICE_FILE [--tail=1.5] [--font=PostScriptName-Bold,Light,Display,Black]
Makes the numbered production folders, copies the engine, converts the voice to 48 kHz (its timing is never changed) and writes film.json with one working scene.
Fonts: Thmanyah when it is installed, else the first Arabic family found, or name four fonts yourself (bold, light, display for accent words, black)."""
import sys, os, shutil, json, subprocess, glob
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(K, 'engine')); sys.stdout.reconfigure(encoding='utf-8', errors='replace'); import tools
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
if len(a) < 2: sys.exit(__doc__)
T, V, TAIL = os.path.abspath(a[0]), a[1], float(o.get('tail', 1.5)); j = lambda *q: os.path.join(T, *q)
if os.path.exists(j('12_Scripts')): sys.exit('A project already exists there; nothing was changed.')
F = tools.fonts(); low = {k.lower(): k for k in F if k}
SETS = [('thmanyahsans-Bold', 'thmanyahsans-Light', 'thmanyahserifdisplay-Bold', 'thmanyahsans-Black'), ('IBMPlexSansArabic-Bold', 'IBMPlexSansArabic-Light', 'IBMPlexSansArabic-Bold', 'IBMPlexSansArabic-Bold'), ('Tajawal-Bold', 'Tajawal-Light', 'Tajawal-Bold', 'Tajawal-Black'), ('Cairo-Bold', 'Cairo-Light', 'Cairo-Bold', 'Cairo-Black')]
S = [tuple(x.strip() for x in o['font'].split(','))] if o.get('font') else [s for s in SETS if all(x.lower() in low for x in s)]
if not S or len(S[0]) != 4 or any(x.lower() not in low for x in S[0]): sys.exit('No complete Arabic font set found. Install the Thmanyah fonts (font.thmanyah.com), IBM Plex Sans Arabic, Tajawal or Cairo, or pass --font=Bold,Light,Display,Black with four installed PostScript names.')
N = dict(zip('BLSK', [low[x.lower()] for x in S[0]])); N['E'] = N['B']
for d in '01_References 02_Voiceover 03_Design_Assets/fonts 04_Blender 05_After_Effects 07_Music/source 08_Sound_Effects/foley 09_Render_Sequences 10_Previews 11_Audio_Stems 11_Final_Exports 12_Scripts'.split(): os.makedirs(j(d), exist_ok=True)
shutil.copytree(os.path.join(K, 'engine'), j('12_Scripts'), dirs_exist_ok=True, ignore=shutil.ignore_patterns('__pycache__')); shutil.copy(os.path.join(K, 'assets', 'blob.png'), j('03_Design_Assets', 'blob.png'))
FF = {}
for k, n in N.items(): p = 'fonts/' + os.path.basename(F[n]); shutil.copy(F[n], j('03_Design_Assets', p)); FF[k] = '../03_Design_Assets/' + p
shutil.copy(V, j('02_Voiceover', 'vo_original' + os.path.splitext(V)[1])); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s24le', j('02_Voiceover', 'vo_48k.wav')], check=True)
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', j('02_Voiceover', 'vo_48k.wav')], capture_output=True, text=True).stdout); dur = round((d + TAIL) * 60) / 60
json.dump(dict(dur=dur, fps=60, backgrounds=[['BLUE', 0, 2.0], ['PAPER', 2.0, 9999]], palette=dict(INK='0B0B0D', PAPER='F4F4F0', BLUE='2340FF', LIME='D4FF2E', SKY='8EA0FF', TERRA='D97757'), fonts=N, font_files=FF, kashida_font=FF['S'], kashida=dict(word='كلمـة'), outlines=dict(letter=['ع', 'K']), kashida3d={}, wire=''), open(j('12_Scripts', 'film.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for s in ('disc.py', 'glyphs.py', 'make_foley.py'): subprocess.run([sys.executable, s], cwd=j('12_Scripts'), check=True, env={**os.environ, 'PYTHONUTF8': '1'})
print('\nproject ready:', T, '| film length %.2f s | fonts:' % dur, ', '.join(sorted(set(N.values()))), '\nnext: words.py (word times), set film.json > palette to the brand colours, then write scenes in 12_Scripts/ae/sNN.jsx and run: build.py prev 0.5,1.2 --check')
