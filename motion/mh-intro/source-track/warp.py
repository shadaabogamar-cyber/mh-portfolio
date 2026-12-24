import json
P=.6313; T0=.1; TAIL=2.35; DUR=round((T0+80*P+TAIL)*60)/60
# [film beat, music beat counted from the drop]
A=[(0,-8),(2.75,-6),(4,-4),(8,0),(17.9,6.5),(20,8),(22,10),(24,12),(24.6,12.5),(25.95,13.5),(28,15),(30,16.5),(32,18),(33.5,18.75),(34,19.5),(35,20.25),(36,21),(36.75,21.5),(37.5,22),(38.25,22.5),(39,23),(40,24),(44,28),(47,31),(48.5,32.5),(50,34),(51.5,35.5),(53,37),(54,38),(56,40),(60.7,43),(64,45),(66.4,47),(68,48),(76,54),(77.4,55),(78,55.5),(78.7,56),(80,58),(84,60),(84.5,60.5),(86,62),(87.6,64),(89.3,66),(90.95,67.25),(92,68),(93.2,69),(94,69.5),(96,70.75),(96.35,71),(98,72),(104,76.5)]
s=open('mhintro/film.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
W=f'''// The film was written on a 128 bpm beat axis (u). This maps the supplied track's beats onto it: [film beat, track beat from the drop].
const TP = {P}, T0 = {T0}, MAP = {json.dumps(A)};
const hermite = (X, Y) => {{ const n = X.length, d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), h = X.slice(1).map((x, i) => x - X[i]); // monotone cubic: speed never jumps
  const m = X.map((_, i) => {{ if (!i) return d[0]; if (i === n - 1) return d[n - 2]; const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; return (a + b) / (a / d[i - 1] + b / d[i]); }});
  return (x) => {{ if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const q = (x - X[i]) / h[i], q2 = q * q, q3 = q2 * q;
    return (2 * q3 - 3 * q2 + 1) * Y[i] + (q3 - 2 * q2 + q) * h[i] * m[i] + (3 * q2 - 2 * q3) * Y[i + 1] + (q3 - q2) * h[i] * m[i + 1]; }}; }};
const toU = hermite(MAP.map((p) => p[1]), MAP.map((p) => p[0])), U = (t) => toU((t - T0) / TP - 8);
const toBeat = (u) => {{ let a = -8, b = 76.5; for (let i = 0; i < 40; i++) {{ const c = (a + b) / 2; if (toU(c) < u) a = c; else b = c; }} return a + 8; }};
'''
i=s.index('const SPRING') if s.startswith('const SPRING') else s.index('const BPM = 128'); s=s[:i]+W+s[i:]
r("[80, 'end', 'impact', { gain: 0.6 }], [80, 'play beats', 'bell', { pitch: 'D6' }]","[78, 'end', 'impact', { gain: 0.7 }]")
r("hits: HITS, shutter","hits: HITS.map(([b, ...r]) => [toBeat(b), ...r]), shutter")
r("samples: (t) => { const u = t / SPB,","samples: (t) => { const u = U(t),")
r("const u = t / SPB - LAG(n)","const u = U(t) - LAG(n)")
r("i <= cidx(n, u + 0.08)","i <= cidx(n, u + 0.12)")
open('mhintro3/film.js','w').write(s)
json.dump({"title":"MH Intro","duration":DUR,"formats":["16x9"],"poster":DUR-1.5},open('mhintro3/film.json','w'))
json.dump({"offset":T0,"period":P,"bpm":60/P,"beats":[T0+k*P for k in range(84)],"downbeats":[T0+4*k*P for k in range(21)],"sections":[{"name":"intro","beat":0},{"name":"drop","beat":8}],"source":"dentist track"},open('mhintro3/beats.json','w'))
print('DUR',DUR,DUR*60)
