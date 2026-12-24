"""vo_beat.py PROJECT_FOLDER DROP_WORD_TIME [bpm_min bpm_max] -> the tempo whose beats fall on the most word starts, with a beat exactly on the drop word."""
import sys, os, json, numpy as np
W = np.array([w['s'] for w in json.load(open(os.path.join(sys.argv[1], '02_Voiceover', 'words.json'), encoding='utf8'))]); D = float(sys.argv[2]); a, b = (float(v) for v in (sys.argv[3:5] or (105, 140))); R = []
for bpm in np.arange(a, b, .5):
    p = 60 / bpm / 2; e = np.abs((W - D) / p - np.round((W - D) / p)) * p; R.append((float(np.exp(-(e / .03) ** 2).mean()), bpm))
for s, bpm in sorted(R, reverse=True)[:5]: print('%.1f BPM  beat %.4f s  score %.3f' % (bpm, 60 / bpm, s))
