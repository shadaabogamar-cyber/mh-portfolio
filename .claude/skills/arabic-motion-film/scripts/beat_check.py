"""beat_check.py PROJECT_FOLDER BEAT_SECONDS IN1 [IN2 ...] -> how far the music's hits sit from the film grid after each entry (want 0 or half a beat for off-beat hats, within 15 ms)."""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
m, SR = sf.read(os.path.join(sys.argv[1], '11_Audio_Stems', 'MUSIC_bed.wav')); m = m.mean(1); B = float(sys.argv[2]); IN = [float(v) for v in sys.argv[3:]]; x = signal.sosfiltfilt(signal.butter(3, 3000, 'high', fs=SR, output='sos'), m); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))[::120]; d = np.maximum(0, np.diff(np.log(e + 1e-4))); hz = SR / 120
for r in IN:
    i, j = int(r * hz) + 20, min(len(d), int((r + 8) * hz)); t = np.arange(i, j) / hz; O = np.arange(-B / 2, B / 2, .005); f = np.array([d[i:j][np.abs((t - r - o + B / 2) % B - B / 2) < .012].sum() for o in O]); k = np.argsort(f)[::-1][:2]; print('entry %.2f: strongest hits at' % r, [int(round(O[q] * 1000)) for q in k], 'ms')
