"""words.py PROJECT_FOLDER  -> 02_Voiceover/words.json  [{w, s, e, pk}]: every spoken word with a start time refined on the waveform (Whisper starts are often 50-200 ms early)."""
import sys, os, json, numpy as np, soundfile as sf, whisper
D = os.path.join(sys.argv[1], '02_Voiceover'); f = os.path.join(D, 'vo_48k.wav'); x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1); import librosa
r = whisper.load_model(os.environ.get('WHISPER', 'large-v3')).transcribe(librosa.resample(x.astype('float32'), orig_sr=sr, target_sr=16000), language='ar', word_timestamps=True, condition_on_previous_text=False)
db = 20 * np.log10(np.array([np.sqrt((x[i:i + sr // 50] ** 2).mean() + 1e-12) for i in range(0, len(x) - sr // 50, sr // 100)])); thr = np.percentile(db, 95) - 22; out = []
for w in (w for s in r['segments'] for w in s['words']):
    a, b = int(w['start'] * 100), int(w['end'] * 100); g = db[a:b + 1]; k = next((q for q in range(len(g)) if g[q] > thr), 0); out.append(dict(w=w['word'].strip(), s=round((a + k) / 100, 3), e=round(w['end'], 3), pk=round(float(g.max()) if len(g) else -99, 1)))
json.dump(out, open(os.path.join(D, 'words.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0); open(os.path.join(D, 'words.txt'), 'w', encoding='utf8').write('\n'.join('%.2f  %s' % (o['s'], o['w']) for o in out)); print(len(out), 'words written')
