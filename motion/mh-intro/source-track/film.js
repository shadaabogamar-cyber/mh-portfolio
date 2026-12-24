// MH Intro: pure function of time, timed in beats (120 bpm, u = 2t).
import * as M from './lib/motion.js';
import { makeMosaic } from './lib/mosaic.js';
import { LOGO } from './logo.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, fill, rrect, hash01, bump, mix } = M;

const C = { gold: '#F7C22E', navy: '#0E1240', cream: '#FFF6DE', indigo: '#3A2FC4', deep: '#0A0D30', white: '#FFFFFF', soft: '#FFE9A8' };
const F9 = (s) => `900 ${s}px Cairo`, F7 = (s) => `700 ${s}px Cairo`;
const logo = new Path2D(LOGO), LC = [290, 275], CELL = 16, FOC = 1500;
const cx = W / 2, cy = H / 2;
let IM, mosaic, dots = [], cells = [], heroCell, words = {};
const idOf = (x, y) => (x * 37 + y * 11 + Math.floor(x * y * 0.5) * 3) % 100;

// ------------------------------------------------------------ helpers
const seg = (u, a, b, e = E.inOutCubic) => e(prog(u, a, b));
const S = (ctx, f) => { ctx.save(); f(); ctx.restore(); };
function at(ctx, x, y, sx, sy, f, rot = 0) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sx, sy); f(); ctx.restore(); }
function T(ctx, s, x, y, f, col, align = 'center') { ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align; ctx.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
const width = (ctx, s, f) => { ctx.font = f; ctx.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; return ctx.measureText(s).width; };
function tile(ctx, id, x, y, w, h, r = 0) {           // cover-crop one atlas image into a box
  const c = 400, sx = (id % 10) * c, sy = Math.floor(id / 10) * c, a = w / h, sw = a >= 1 ? c : c * a, sh = a >= 1 ? c / a : c;
  if (r) { ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip(); }
  ctx.drawImage(IM.atlas, sx + (c - sw) / 2 + 2, sy + (c - sh) / 2 + 2, sw - 4, sh - 4, x, y, w, h);
  if (r) ctx.restore();
}
function shadow(ctx, col, b, y) { ctx.shadowColor = col; ctx.shadowBlur = b; ctx.shadowOffsetY = y; }
function disc(ctx, x, y, r, col) { if (r <= 0) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function drawLogo(ctx, x, y, s, col, rot = 0) { S(ctx, () => { ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-LC[0], -LC[1]); ctx.fillStyle = col; ctx.fill(logo, 'evenodd'); }); }

// ------------------------------------------------------------ video clips (frame sequences of the real works)
// The film was written on a 128 bpm beat axis (u). This maps the supplied track's beats onto it: [film beat, track beat from the drop].
const TP = 0.6313, T0 = 0.1, MAP = [[0, -8], [2.75, -6], [4, -4], [8, 0], [17.9, 6.5], [20, 8], [22, 10], [24, 12], [24.6, 12.5], [25.95, 13.5], [28, 15], [30, 16.5], [32, 18], [33.5, 18.75], [34, 19.5], [35, 20.25], [36, 21], [36.75, 21.5], [37.5, 22], [38.25, 22.5], [39, 23], [40, 24], [44, 28], [47, 31], [48.5, 32.5], [50, 34], [51.5, 35.5], [53, 37], [54, 38], [56, 40], [60.7, 43], [64, 45], [66.4, 47], [68, 48], [76, 54], [77.4, 55], [78, 55.5], [78.7, 56], [80, 58], [84, 60], [84.5, 60.5], [86, 62], [87.6, 64], [89.3, 66], [90.95, 67.25], [92, 68], [93.2, 69], [94, 69.5], [96, 70.75], [96.35, 71], [98, 72], [104, 76.5]];
const hermite = (X, Y) => { const n = X.length, d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), h = X.slice(1).map((x, i) => x - X[i]); // monotone cubic: speed never jumps
  const m = X.map((_, i) => { if (!i) return d[0]; if (i === n - 1) return d[n - 2]; const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; return (a + b) / (a / d[i - 1] + b / d[i]); });
  return (x) => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const q = (x - X[i]) / h[i], q2 = q * q, q3 = q2 * q;
    return (2 * q3 - 3 * q2 + 1) * Y[i] + (q3 - 2 * q2 + q) * h[i] * m[i] + (3 * q2 - 2 * q3) * Y[i + 1] + (q3 - q2) * h[i] * m[i + 1]; }; };
const toU = hermite(MAP.map((p) => p[1]), MAP.map((p) => p[0])), U = (t) => toU((t - T0) / TP - 8);
const toBeat = (u) => { let a = -8, b = 76.5; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (toU(c) < u) a = c; else b = c; } return a + 8; };
const BPM = 128, SPB = 60 / BPM, SH = 20; // SH: scenes after the works were written 20 beats earlier
const CLIPS = { // name: [u0, u1, first frame, speed, frames]
  mahmoud: [19.3, 22.8, 14, 1.9, 96], idea: [22, 24.8, 4, 2.0, 78], auc: [24, 28.8, 0, 1.1, 48], a1: [25.6, 28.8, 0, 1.1, 48], a2: [25.6, 28.8, 0, 1.1, 48], a3: [25.6, 28.8, 6, 1.1, 48],
  f1: [35.6, 41.2, 2, 1.2, 66], f2: [35.6, 41.2, 2, 1.2, 66], f3: [35.6, 41.2, -4, 1.2, 66], f4: [35.6, 41.2, -27, 1.2, 66], f5: [35.6, 41.2, -28, 1.2, 66],
  // the rest are in local beats: see LAG
  driver: [24, 26.8, 0, 1.5, 79], ramadan: [26, 30.6, 4, 2.0, 78],
  q1: [28, 31.8, 0, 1.2, 66], q2: [28.5, 32, 0, 1.2, 66], q3: [29, 32.3, 0, 1.3, 66], q4: [29.5, 32.8, 0, 1.2, 66],
  q5: [30, 32.8, 4, 1.4, 66], q6: [30.5, 32.8, 4, 1.6, 66], q7: [31, 32.8, 6, 1.5, 66], q8: [31, 32.8, 0, 1.4, 66],
  r1: [31.8, 36.8, 2, 1.05, 78], r2: [31.8, 36.8, 0, 1.05, 78], r3: [31.8, 36.8, 0, 1.05, 78], r4: [31.8, 36.8, 0, 1.05, 78],
  skate: [35.8, 40.2, 0, 1.45, 108] };
// the editing wall: three columns, a cut somewhere every half beat
const WALL = [['w1', 'w4', 'w7', 'w10', 'w14'], ['w2', 'w5', 'w8', 'w11', 'w13'], ['w3', 'w6', 'w9', 'w12', 'w15']];
const wallAt = (c, k) => 39 + c * 0.5 + k * 1.5;
WALL.forEach((col, c) => col.forEach((n, k) => { CLIPS[n] = [k ? wallAt(c, k) : 38.7, k === 4 ? 48.2 : wallAt(c, k + 1) + 0.5, 0, k ? 1 : 0.75, k === 4 ? 57 : 30]; }));
const LAG = (n) => (/^(mahmoud|idea|auc|a\d|f\d)$/.test(n) ? 0 : /^(driver|ramadan|q\d)$/.test(n) ? 4 : 8);
const cache = new Map();
const cidx = (n, u) => { const [a, , f0, sp, len] = CLIPS[n]; return clamp(Math.floor(f0 + (u - a) * SPB * 30 * sp), 0, len - 1); };
async function load(n, i) {
  const k = `${n}/${String(i + 1).padStart(3, '0')}`;
  if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); return v; }
  const im = new Image(); im.src = `assets/clips/${k}.jpg`; await im.decode(); cache.set(k, im);
  while (cache.size > 60) cache.delete(cache.keys().next().value);
}
const clip = (n, u) => cache.get(`${n}/${String(cidx(n, u) + 1).padStart(3, '0')}`);
function full(ctx, n, u, z = 1) { const im = clip(n, u); if (!im) throw new Error(`clip ${n} not loaded at u=${u}`); at(ctx, cx, cy, z, z, () => ctx.drawImage(im, -cx, -cy, W, H)); }

// ------------------------------------------------------------ S1 dot -> works grid -> into the logo   u 0..8
const COLS = 11, ROWS = 5, GX = 214, GY = 204, L0 = 0.30; // px per logo unit in the grid
function camera(u) {
  const K = [ // u, x, y, dist, pitch, yaw
    [6.3, LC[0], LC[1], FOC / L0, 0, 0], [8.2, 118, 330, 150, 0.82, 0.32], [10.4, 170, 110, 125, 1.02, -0.5],
    [12.4, 285, 300, 140, 0.98, -1.15], [14.3, 335, 170, 130, 1.0, -0.1], [16.2, 505, 330, 160, 0.9, 0.45], [17.9, LC[0], LC[1], 1060, 0, 0],
    [19.0, LC[0], LC[1], 1000, 0, 0], [20.1, (heroCell[0] + 0.5) * CELL, (heroCell[1] + 0.42) * CELL, 11, 0, 0]];
  if (u <= K[0][0]) return { x: K[0][1], y: K[0][2], dist: K[0][3], pitch: 0, yaw: 0 };
  let i = 1; while (i < K.length - 1 && u > K[i][0]) i++;
  const a = K[i - 1], b = K[i], q = prog(u, a[0], b[0]);
  const e = i === 1 ? E.inOutCubic : i === K.length - 1 ? E.inCubic : E.bezier(0.6, 0.12, 0.25, 0.95);
  const p = i === K.length - 2 || i === 1 || i === K.length - 1 ? e(q) : 0.22 * q + 0.78 * e(q);
  const dist = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), p));
  // while zooming, the look point must move with the magnification or the target swings off screen
  const pp = i === K.length - 1 ? clamp((1 / dist - 1 / a[3]) / (1 / b[3] - 1 / a[3])) ** 0.35 : p;
  return { x: lerp(a[1], b[1], pp), y: lerp(a[2], b[2], pp), dist, pitch: lerp(a[4], b[4], p), yaw: lerp(a[5], b[5], p) };
}
function sceneGrid(ctx, u) {
  fill(ctx, C.gold);
  const cam = camera(u), z = FOC / cam.dist / L0;
  const born = springU(u, -0.25, SPRING.bouncy), r0 = 30 * born * (1 - 0.45 * bump(u, 1.2, 0.45));
  const vy = springU(u, 1.45, SPRING.snappy), hx = (r) => springU(u, 2.0 + Math.abs(r) * 0.06, { stiffness: 220, damping: 24 });
  if (z < 14) S(ctx, () => {
    ctx.translate(cx + (LC[0] - cam.x) * FOC / cam.dist, cy + (LC[1] - cam.y) * FOC / cam.dist); ctx.rotate(-cam.yaw); ctx.scale(z, z);
    for (let r = -2; r <= 2; r++) for (let c = -5; c <= 5; c++) {
      const isLogo = !r && !c, d = Math.hypot(c, r * 1.1);
      const drift = r ? (r % 2 ? 1 : -1) * 26 * Math.max(0, u - 3.4) : 0;
      const x = c * GX * hx(r) + (r % 2 ? GX / 2 * hx(r) : 0) + drift - (r % 2 ? GX / 4 * hx(r) : 0), y = r * GY * vy;
      const open = springU(u, 2.75 + d * 0.17 + hash01(c * 9 + r, 5) * 0.12, { stiffness: 230, damping: 17 });
      const dr = lerp(r0, 11, clamp(vy));
      if (isLogo) { if (open < 0.6) disc(ctx, 0, 0, dr * (1 - open), C.navy); continue; }
      if (open <= 0.02) { disc(ctx, x, y, dr, C.navy); continue; }
      const R = lerp(dr, 86, open), im = dots[((r + 2) * COLS + c + 5) % dots.length];
      disc(ctx, x, y, R + 5, C.navy); ctx.drawImage(im, x - R, y - R, 2 * R, 2 * R);
    }
  });
  if (u > 2.6) {
    const k = springU(u, 2.75, { stiffness: 230, damping: 15 });
    if (u < 5.6) drawLogo(ctx, cx, cy, L0 * k, C.navy); else ctx.drawImage(mosaic({ ...cam, dist: cam.dist / Math.max(0.02, k), solid: 1 - seg(u, 5.6, 6.8), foc: FOC, cell: CELL }), 0, 0);
  }
}
// ------------------------------------------------------------ S2 flight over the mosaic   u 8..20
function sceneFlight(ctx, u) {
  fill(ctx, C.gold);
  const cam = camera(u);
  const fly = cells.map((c, i) => [c[0] * CELL, c[1] * CELL, c[4] * (0.5 - 0.5 * Math.cos(Math.PI * 2 * clamp((u - c[2]) / c[3]))), idOf(c[0], c[1])]);
  ctx.drawImage(mosaic({ ...cam, lift: 1, fly, foc: FOC, cell: CELL }), 0, 0);
  if (u > 19.4) cutIn(ctx, 'mahmoud', u, 19.5, (p) => { ctx.beginPath(); ctx.arc(cx, cy, 1200 * p, 0, 7); }, '#0AA58B');
}

// ------------------------------------------------------------ S3 real works, each cut shaped by the brand   u 20..36
const TR = 0.55;
function star(ctx, x, y, r, rot) { ctx.beginPath(); for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const a = rot + k * Math.PI / 4 + i * Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); if (i === 3) ctx.closePath(); } }
function cutIn(ctx, name, u, u0, shape, col) { // colour leads, picture follows through the same shape
  const p = seg(u, u0 - 0.12, u0 + TR, E.inOutCubic), q = seg(u, u0 + 0.06, u0 + TR + 0.16, E.inOutCubic);
  if (p <= 0) return;
  if (q < 1) S(ctx, () => { shape(p); ctx.clip('nonzero'); fill(ctx, col); });
  if (q > 0) S(ctx, () => { if (q < 1) { shape(q); ctx.clip('nonzero'); } full(ctx, name, u, 1.12 - 0.12 * seg(u, u0, u0 + 1.4, E.outCubic)); });
}
const circle = (x, y) => (p) => { ctx2d.beginPath(); ctx2d.arc(x, y, 1250 * p, 0, 7); };
let ctx2d;
function sceneWorks(ctx, u) {
  ctx2d = ctx;
  if (u < 22.8) cutIn(ctx, 'mahmoud', u, 19.5, circle(cx, cy), '#0AA58B');
  if (u > 21.8 && u < 24.8) cutIn(ctx, 'idea', u, 22, (p) => { // play triangle
    const r = 2700 * p; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + (1 - p) * 0.9; ctx[i ? 'lineTo' : 'moveTo'](cx - 80 + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); }, '#B98BEE');
  if (u > 23.8 && u < 28.8) sceneAuctions(ctx, u);
  if (u > 27.7 && u < 36.7) lateWorks(ctx, u - 4);
  if (u > 35.8 && u < 41) sceneFlexe(ctx, u);
  if (u > 39.7) sceneColumns(ctx, u - 8, ['r4', 'r3', 'r2', 'r1'], 31.75, 0);
}
function lateWorks(ctx, u) {
  if (u > 23.8 && u < 26.8) cutIn(ctx, 'driver', u, 24, (p) => { // wave
    const b = lerp(-160, H + 160, p); ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(W, -10);
    for (let x = W; x >= 0; x -= 24) ctx.lineTo(x, b + 130 * Math.sin(x / 300 + p * 5) * Math.sin(p * Math.PI)); ctx.closePath(); }, C.white);
  if (u > 25.8 && u < 30.4) cutIn(ctx, 'ramadan', u, 26, (p) => star(ctx, cx, cy, 1700 * p, 1.2 * (1 - p)), C.gold);
  if (u > 27.9 && u < 33) sceneQuad(ctx, u);
}
function sceneAuctions(ctx, u) { // Mobasher: the brand's own green hill rises, the mark lands, then the platform fans out
  const G = '#127466', p = seg(u, 23.8, 24.5, E.inOutCubic), up = seg(u, 25.75, 26.4, E.bezier(0.6, 0, 0.15, 1));
  S(ctx, () => {
    if (p < 1) { const R = 2100; ctx.beginPath(); ctx.arc(cx, H + 60 + R - (H + 420) * p, R, 0, 7); ctx.clip(); }
    const im = clip('auc', Math.max(u, 24)); if (!im) throw new Error('auc at ' + u);
    const z = lerp(1.25 + 0.05 * seg(u, 24, 25.7, E.outCubic), 0.86, up);
    fill(ctx, G); S(ctx, () => { ctx.beginPath(); ctx.rect(560, 0, 800, up > 0 ? lerp(H, 470, up) : H); if (up > 0) ctx.clip(); at(ctx, cx, cy - 330 * up, z, z, () => ctx.drawImage(im, 480, 270, 960, 600, -480, -270, 960, 600)); });
    [['a2', -1, 26.0], ['a3', 1, 26.15], ['a1', 0, 25.8]].forEach(([n, side, u0]) => {
      const k = springU(u, u0, { stiffness: 210, damping: 19 }); if (k <= 0) return;
      const w = side ? 780 : 940, h = w * 596 / 976, c = clip(n, u); if (!c) throw new Error(n + ' at ' + u);
      const fan = springU(u, u0 + 0.25, { stiffness: 160, damping: 15 }), fl = 7 * Math.sin(u * 1.3 + side * 2);
      at(ctx, cx + side * 560 * fan, 745 + Math.abs(side) * 26 + (1 - k) * 900 + fl, 1, 1, () => {
        S(ctx, () => { shadow(ctx, 'rgba(3,40,34,.5)', 60, 26); rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill(); });
        rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.clip(); ctx.drawImage(c, -w / 2, -h / 2, w, h); }, side * 0.1 * fan + (1 - k) * 0.12 * (side || 1)); });
  });
}
function sceneFlexe(ctx, u) { // his Flexe film as a snapping strip of five scenes, one per chord stab
  const p = seg(u, 35.85, 36.45, E.inOutCubic); if (p <= 0) return;
  const pos = [36.75, 37.5, 38.25, 39].reduce((m, b) => m + seg(u, b - 0.12, b + 0.42, E.outQuint), 0);
  S(ctx, () => {
    if (p < 1) { const e = lerp(W + 420, -420, p); ctx.beginPath(); ctx.moveTo(e + 200, 0); ctx.lineTo(W + 900, 0); ctx.lineTo(W + 900, H); ctx.lineTo(e - 200, H); ctx.closePath(); ctx.clip(); }
    fill(ctx, '#1C343B');
    S(ctx, () => { ctx.strokeStyle = '#F0525A'; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = ((i * 330 + u * 90 + pos * 420) % 2310) - 200; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(x + 60, i % 2 ? 60 : 900); ctx.lineTo(x + 10, i % 2 ? 190 : 1030); ctx.stroke(); } });
    [0, 4, 1, 3, 2].map((i) => i).sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos)).forEach((i) => {
      const d = pos - i, m = Math.min(1, Math.abs(d)), k = springU(u, 35.95 + Math.abs(i) * 0.12, { stiffness: 220, damping: 21 }), z = lerp(1, 0.8, E.inOutSine(m)), w = 574, h = 1020, im = clip('f' + (i + 1), u);
      if (Math.abs(d) > 2.4 || k <= 0) return; if (!im) throw new Error('flexe ' + i + ' at ' + u);
      at(ctx, cx + d * 610 - (1 - k) * 700, cy, z, z, () => { S(ctx, () => { shadow(ctx, 'rgba(4,14,18,.55)', 60, 24); rrect(ctx, -w / 2, -h / 2, w, h, 34); ctx.fillStyle = '#EEE'; ctx.fill(); });
        rrect(ctx, -w / 2, -h / 2, w, h, 34); ctx.clip(); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.fillStyle = `rgba(18,38,44,${0.45 * m})`; ctx.fillRect(-w / 2, -h / 2, w, h); }, d * 0.035);
    });
  });
}
function sceneQuad(ctx, u) { // four motion pieces punch in from the corners, then each turns over to another one
  for (let i = 0; i < 4; i++) {
    const ix = i % 2 ? 0 : 1, iy = i > 1 ? 1 : 0, u0 = 28 + i * 0.5, k = seg(u, u0 - 0.1, u0 + 0.5, E.outQuint); if (k <= 0) continue; // right column first (RTL)
    const f = seg(u, [30, 30.5, 31, 31][i] - 0.15, [30, 30.5, 31, 31][i] + 0.35, E.inOutCubic), w = cx, h = cy, g = 7;
    const x = ix * w + w / 2 + (1 - k) * (ix ? 1 : -1) * w, y = iy * h + h / 2 + (1 - k) * (iy ? 1 : -1) * h;
    const im = clip(f < 0.5 ? 'q' + (i + 1) : 'q' + (i + 5), u), sx = Math.max(0.01, Math.abs(Math.cos(f * Math.PI)));
    if (!im) throw new Error('quad ' + i + ' at ' + u);
    S(ctx, () => { ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); ctx.fillStyle = C.navy; ctx.fillRect(x - w / 2, y - h / 2, w, h);
      at(ctx, x, y, sx, 1, () => { rrect(ctx, -w / 2 + g, -h / 2 + g, w - 2 * g, h - 2 * g, 18); ctx.clip(); const z = 1.08 - 0.08 * seg(u, u0, u0 + 1.6, E.outCubic); ctx.scale(z, z); ctx.drawImage(im, -w / 2, -h / 2, w, h); }); });
  }
}
function sceneSkate(ctx, u) { // the columns are pushed out and the skater rides in with them
  const p = seg(u, 35.7, 36.35, E.bezier(0.7, 0, 0.2, 1));
  if (u < 36.4) S(ctx, () => { ctx.translate(-W * p, 0); fill(ctx, C.cream); sceneColumns(ctx, u, ['r4', 'r3', 'r2', 'r1'], 31.75, 0); });
  S(ctx, () => { ctx.translate(W * (1 - p), 0); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); const z = 1.03 + 0.06 * seg(u, 36, 39, E.linear); full(ctx, 'skate', u, z); });
}
const PILL = { w: 1060, h: 132, y: 540 };
function sceneColumns(ctx, u, names, u0, gone) { // tall works side by side; gone squeezes them into the search field
  const n = names.length, wn = W / n;
  for (let i = 0; i < n; i++) {
    const k = seg(u, u0 + i * 0.13, u0 + 0.7 + i * 0.13, E.outQuint), dir = i % 2 ? 1 : -1;
    if (k <= 0) continue;
    const m = seg(u, u0 + 0.85, u0 + 1.85), gap = 14 * m * (1 - gone), fw = PILL.w / n;
    const w = lerp(wn - gap, fw + 1, gone), h = lerp(H - gap * 2, PILL.h, gone);
    const x = lerp(i * wn + gap / 2, cx - PILL.w / 2 + i * fw, gone), y = lerp(gap, PILL.y - PILL.h / 2, gone) + (1 - k) * dir * H;
    const r = 40 * m, o = r + 26 * gone, q = r * (1 - gone), a = i ? q : o, b = i === n - 1 ? o : q;
    const list = Array.isArray(names[i]) ? names[i] : null;
    S(ctx, () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, [a, b, b, a]); ctx.clip();
      const put = (im, z, dy) => { if (!im) throw new Error('column ' + i + ' at ' + u); const s = Math.max(w / im.width, h / im.height) * z; ctx.drawImage(im, x + (w - im.width * s) / 2, y + dy + (h - im.height * s) / 2, im.width * s, im.height * s); };
      if (!list) put(clip(names[i], u), 1.1 - 0.1 * seg(u, u0, u0 + 3, E.outCubic), 0);
      else { let c = 0; while (c < 4 && u >= wallAt(i, c + 1)) c++;
        const at0 = wallAt(i, c), push = c ? seg(u, at0, at0 + 0.34, E.outQuint) : 1, d = (i + c) % 2 ? 1 : -1, z = 1.16 - 0.12 * seg(u, at0, at0 + 1.3, E.outCubic) + 0.05 * gone;
        if (push < 1) put(clip(list[c - 1], u), 1.04, -d * h * push * 1.08); put(clip(list[c], u), z, d * h * (1 - push) * 1.08); }
      if (gone > 0) { ctx.globalAlpha = seg(u, 47.5, 48, E.inQuad); ctx.fillStyle = C.white; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); } });
  }
}
function sceneWall(ctx, u) {
  if (u < 40.1) sceneSkate(ctx, u); else fill(ctx, C.cream);
  if (u >= 40.1) { ctx.globalAlpha = 1; fill(ctx, C.cream); }
  sceneColumns(ctx, u, WALL, 38.75, seg(u, 47.15, 48, E.bezier(0.75, 0, 0.15, 1)));
}

// ------------------------------------------------------------ S4 search -> name -> what he does   u 36..48
const Q = 'مصمم موشن جرافيك';
function pill(ctx, x, y, w, h, col, r = h / 2, sh = 0.16) { S(ctx, () => { shadow(ctx, `rgba(14,18,64,${sh})`, 46, 16); rrect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = col; ctx.fill(); }); }
function searchBar(ctx, u) {
  pill(ctx, cx, 0, PILL.w, PILL.h, C.white);
  const k = springU(u, 36, SPRING.bouncy), ix = cx + PILL.w / 2 - PILL.h / 2;
  disc(ctx, ix, 0, 50 * k, C.navy);
  at(ctx, ix - 5, -5, k, k, () => { ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.moveTo(12, 12); ctx.lineTo(25, 25); ctx.stroke(); });
  const n = Math.floor(clamp((u - 36.6) / 2.9) * Q.length + 0.001), s = Q.slice(0, n), f = F7(62), x = ix - 84;
  if (n) T(ctx, s, x, 21, f, C.navy, 'right');
  const w = n ? width(ctx, s, f) : 0;
  if (u < 36.6 || u > 39.5 ? Math.floor(u * 2) % 2 === 0 : true) { ctx.fillStyle = C.indigo; ctx.fillRect(x - w - 12, -34, 6, 68); }
}
const CARDS = [['هوية', C.indigo, C.white], ['إعلان', '#E4312B', C.white], ['قصة', '#0AA58B', C.white], ['ريلز', C.navy, C.gold], ['حركة', C.gold, C.navy]];
function sceneWho(ctx, u) {
  fill(ctx, C.cream);
  const hw = 'محمد حمدان', flip = seg(u, 40, 40.7, E.inOutCubic);      // 3-D flip: search bar rolls into the name
  const up = seg(u, 42.8, 43.5, E.bezier(0.7, 0, 0.2, 1)), a = flip * Math.PI / 2;
  const s = lerp(1, 0.46, up), y = lerp(cy, 330, up);
  const press = 1 - 0.05 * bump(u, 39.85, 0.25);
  if (flip < 1) at(ctx, cx, cy - Math.sin(a) * 90, press, Math.cos(a) * press, () => { ctx.translate(-cx, 0); searchBar(ctx, u); });
  if (flip > 0) at(ctx, cx, y + Math.cos(a) * 90, s * (1 + 0.05 * wobble(u - 40.7, 1.6, 4)), s * Math.sin(a), () => { pill(ctx, 0, 0, 900, 210, C.navy, 52, 0.25); T(ctx, hw, 0, 45, F9(128), C.gold); });
  if (u > 43) {
    const f = F9(150), line = 'فكرتك تصير', lw = width(ctx, line, f), cw = 430, g = 44, x1 = cx + (lw + g + cw) / 2, base = 650;
    const p = seg(u, 43.1, 44, E.outQuint);
    S(ctx, () => { ctx.beginPath(); ctx.rect(0, base - 170, W, 250); ctx.clip(); T(ctx, line, x1, base + (1 - p) * 230, f, C.navy, 'right'); });
    const kx = x1 - lw - g - cw / 2, ky = base - 48, U0 = 44, step = 0.6, h = 230;
    if (u > U0 - 0.3) {
      const i = Math.min(CARDS.length - 1, Math.max(0, Math.floor((u - U0) / step))), q = u < U0 ? 1 : seg(u, U0 + i * step, U0 + i * step + 0.42, E.inOutCubic);
      const grow = seg(u, 47.35, 48, E.inExpo), pop = u < U0 + 0.2 ? springU(u, U0 - 0.3, SPRING.bouncy) : 1;
      const face = (c, ang, shade) => { const cs = Math.cos(ang); if (cs <= 0.02) return; at(ctx, kx, ky + Math.sin(ang) * h / 2, pop, cs * pop, () => { pill(ctx, 0, 0, cw, h, c[1], 40, 0.2); T(ctx, c[0], 0, 48, F9(140), c[2]); if (shade > 0) { ctx.globalAlpha = shade; rrect(ctx, -cw / 2, -h / 2, cw, h, 40); ctx.fillStyle = C.deep; ctx.fill(); ctx.globalAlpha = 1; } }); };
      if (i > 0 && q < 1) face(CARDS[i - 1], -q * Math.PI / 2, q * 0.5);
      face(CARDS[i], (i === 0 ? 0 : (1 - q) * Math.PI / 2), i === 0 ? 0 : (1 - q) * 0.5);
      if (grow > 0) { const w2 = lerp(cw, W * 1.1, grow), h2 = lerp(h, H * 1.15, grow); rrect(ctx, lerp(kx, cx, grow) - w2 / 2, lerp(ky, cy, grow) - h2 / 2, w2, h2, 40); ctx.fillStyle = mix(C.gold, C.navy, seg(u, 47.6, 48)); ctx.fill();
        const z = lerp(1, 5, grow); ctx.globalAlpha = 1 - seg(u, 47.7, 47.97); at(ctx, lerp(kx, cx, grow), lerp(ky, cy, grow), z, z, () => T(ctx, 'حركة', 0, 48, F9(140), C.navy)); ctx.globalAlpha = 1; }
    }
  }
}

// ------------------------------------------------------------ S5 services as an editing timeline (RTL)   u 48..56
const LAYERS = [ // name, bar start, bar end (0 = right edge of the time area), colour, atlas ids
  ['الهوية البصرية', 0.00, 0.42, '#F7C22E', [0, 7, 2, 10, 13, 8, 1]], ['الموشن جرافيك', 0.12, 0.72, '#7C6BFF', [70, 71, 69, 74, 75, 73, 72]],
  ['تحريك الشعارات', 0.30, 0.62, '#19C2A0', [82, 80, 83, 81]], ['مونتاج وريلز', 0.42, 0.92, '#FF5A4E', [84, 86, 87, 88, 85, 95, 96]],
  ['الرسم التوضيحي', 0.56, 0.86, '#FF8FC0', [62, 64, 65, 67, 63, 66]], ['الذكاء الاصطناعي', 0.70, 1.00, '#39B6FF', []]];
function sceneTimeline(ctx, u) {
  fill(ctx, C.navy);
  const out = seg(u, 55.2, 56, E.inCubic), X1 = 1330, X0 = 90, top = 214, rh = 128, bh = 100;
  const head = clamp(0.02 + 0.98 * seg(u, 49.3, 54.6, (t) => 0.35 * t + 0.65 * E.inOutSine(t))), hx = X1 - head * (X1 - X0);
  S(ctx, () => {
    const cam = lerp(1.06, 1, seg(u, 48, 50, E.outCubic)); M.zoomAbout(ctx, cam * (1 - 0.1 * out), cx, cy); ctx.globalAlpha = 1;
    // ruler
    const rk = seg(u, 47.7, 48.8, E.outQuint);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i <= 40; i++) { const x = X1 - (X1 - X0) * i / 40; if (i / 40 > rk) break; ctx.fillRect(x - 1.5, 150 + (i % 5 ? 14 : 0), 3, i % 5 ? 16 : 30); }
    LAYERS.forEach(([name, a, b, col, ids], i) => {
      const y = top + i * rh, k = seg(u, 47.75 + i * 0.14, 48.75 + i * 0.14, E.outQuint), xa = X1 - a * (X1 - X0), xb = X1 - b * (X1 - X0), hit = 49.3 + 0; 
      const on = prog(head, a, a + 0.03), live = on > 0 && head < b + 0.02 ? 1 : 0, exit = E.inBack(prog(u, 55.1 + i * 0.06, 55.8 + i * 0.06), 1.2);
      ctx.save(); ctx.translate((i % 2 ? 1 : -1) * exit * 2200, 0);
      ctx.fillStyle = 'rgba(255,255,255,.055)'; rrect(ctx, X0 - 20 + (1 - k) * 1900, y - 6, W - 2 * X0 + 40, rh - 12, 22); ctx.fill();
      const pop = 1 + 0.08 * wobble((head - a) * 9, 0.9, 2.4) * (head > a ? 1 : 0);
      at(ctx, W - X0 - 14 + (1 - k) * 700, y + 72, pop, pop, () => T(ctx, name, 0, 0, F9(58), on > 0 ? col : 'rgba(255,255,255,.62)', 'right'));
      const w = (xa - xb) * k; // bar grows leftwards from its in-point
      if (w > 4) S(ctx, () => {
        rrect(ctx, xa - w, y, w, bh, 18); ctx.fillStyle = col; ctx.fill(); ctx.clip();
        if (ids.length) for (let j = 0; j * 150 < w; j++) tile(ctx, ids[j % ids.length], xa - 6 - (j + 1) * 150, y + 7, 143, bh - 14, 12);
        else for (let j = 0; j < 7; j++) { const tw = 0.7 + 0.3 * Math.sin(u * 3 + j * 1.9), R = (j % 2 ? 22 : 38) * tw; at(ctx, xa - 34 - j * 52, y + bh / 2 + (j % 2 ? 14 * (j % 4 === 1 ? 1 : -1) : 0), R, R, () => { ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(0, -1); ctx.quadraticCurveTo(.12, -.12, 1, 0); ctx.quadraticCurveTo(.12, .12, 0, 1); ctx.quadraticCurveTo(-.12, .12, -1, 0); ctx.quadraticCurveTo(-.12, -.12, 0, -1); ctx.fill(); }); }
        const px = Math.max(xa - w, Math.min(hx, xa)); ctx.fillStyle = 'rgba(10,13,48,.55)'; ctx.fillRect(xa - w, y, px - (xa - w), bh);
      });
      if (k > 0.98) [xa, xb].forEach((x, j) => { const d = springU(u, j ? 49.3 + 5.3 * b * 0.9 : 49.2 + i * 0.14, SPRING.bouncy); if (d > 0) at(ctx, x, y + bh / 2, d, d, () => { ctx.rotate(Math.PI / 4); ctx.fillStyle = C.white; shadow(ctx, 'rgba(0,0,0,.4)', 12, 4); rrect(ctx, -13, -13, 26, 26, 5); ctx.fill(); }); });
      ctx.restore();
    });
    const hk = seg(u, 48.7, 49.3, E.outCubic) * (1 - out);
    ctx.fillStyle = C.gold; ctx.fillRect(hx - 3, 150, 6, (top + 6 * rh - 150) * hk);
    at(ctx, hx, 138, hk, hk, () => { ctx.beginPath(); ctx.moveTo(-24, -34); ctx.lineTo(24, -34); ctx.lineTo(24, 4); ctx.lineTo(0, 30); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill(); });
    const tk = seg(u, 48.4, 49.2, E.outQuint); S(ctx, () => { ctx.beginPath(); ctx.rect(1360, 40, 520, 150); ctx.clip(); T(ctx, 'خدماتي', W - X0 - 14, 150 + (1 - tk) * 150 + out * 180, F9(84), C.white, 'right'); });
  });
}

// ------------------------------------------------------------ S6 numbers   u 56..64
const ORDER = [...Array(100).keys()].sort((a, b) => hash01(a, 21) - hash01(b, 21));
function roll(ctx, vals, u, xr, y, f, col) { // odometer: vals = [[u, text], ...], latin digits, left aligned at xr
  let i = 0; while (i < vals.length - 1 && u >= vals[i + 1][0]) i++;
  const q = i === 0 ? 1 : seg(u, vals[i][0], vals[i][0] + 0.42, E.outBack), h = 250;
  S(ctx, () => { ctx.beginPath(); ctx.rect(xr - 460, y - 205, 920, h); ctx.clip();
    if (q < 1 && i > 0) T(ctx, vals[i - 1][1], xr, y + h * q, f, col); T(ctx, vals[i][1], xr, y - h * (1 - q), f, col); });
}
function sceneNumbers(ctx, u) {
  fill(ctx, C.navy);
  const suck = seg(u, 63.05, 63.7, E.inExpo), gx = 110, gy = 120, gw = 840, gh = 840;
  const stages = [[55.75, 2, 3], [57.4, 4, 6], [58.7, 8, 12]];
  S(ctx, () => {
    ctx.translate(cx * suck, cy * suck); ctx.scale(1 - suck, 1 - suck); ctx.rotate(suck * 0.5);
    let si = 0; while (si < 2 && u >= stages[si + 1][0]) si++;
    const [us, r, c] = stages[si], cw = gw / c, ch = gh / r, g = [16, 10, 6][si];
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
      const n = j * c + i, d = hash01(n, 3 + si) * 0.4 + (si ? 0 : n * 0.06), k = springU(u, us + d, { stiffness: 300, damping: 22 });
      const x = gx + i * cw, y = gy + j * ch, wave = u > 60 ? seg(u, 60 + (i + j) * 0.055, 60.6 + (i + j) * 0.055) : 0; // flip wave on the second number
      if (si && k < 1) { const [, r0, c0] = stages[si - 1], pi = Math.floor(i / 2), pj = Math.floor(j / 2); // the parent image stays until this piece turns
        if (k < 0.5) { const pw = gw / c0, ph = gh / r0; S(ctx, () => { rrect(ctx, x + g / 2, y + g / 2, cw - g, ch - g, 12); ctx.clip(); tile(ctx, ORDER[pj * c0 + pi], gx + pi * pw, gy + pj * ph, pw, ph); }); } }
      const sx = si ? clamp(k * 2 - 1, 0, 1.2) : k, fx = Math.abs(Math.cos(wave * Math.PI));
      if (sx <= 0.01) continue;
      const id = ORDER[(n + (wave > 0.5 ? 37 : 0)) % 100];
      at(ctx, x + cw / 2, y + ch / 2, sx * Math.max(0.02, fx), si ? 1 : k, () => tile(ctx, id, -cw / 2 + g / 2, -ch / 2 + g / 2, cw - g, ch - g, [26, 16, 9][si]));
    }
  });
  S(ctx, () => {
    const nx = 1415, k = seg(u, 55.8, 56.8, E.outQuint);
    ctx.translate((cx - 0) * suck, cy * suck); ctx.scale(1 - suck, 1 - suck); ctx.translate((1 - k) * -700 * 0, (1 - k) * 700);
    roll(ctx, [[56, '6'], [57.4, '24'], [58.0, '96'], [58.7, '+1000'], [60, '750']], u, nx, 560, F9(270), C.white);
    const a = 'مشروع منجز', b = 'شريك نجاح', q = seg(u, 60, 60.5, E.inOutCubic);
    S(ctx, () => { ctx.beginPath(); ctx.rect(960, 610, 940, 160); ctx.clip(); T(ctx, a, nx, 712 + q * 170, F9(98), C.gold); T(ctx, b, nx, 712 - (1 - q) * 170, F9(98), C.gold); });
  });
  if (suck > 0) disc(ctx, cx, cy, 34 * seg(u, 63.3, 63.7, E.outCubic) + 1300 * seg(u, 63.7, 64.05, E.inCubic), C.gold);
}

// ------------------------------------------------------------ S7 words that act out what they say   u 64..71
function sceneWords(ctx, u) {
  fill(ctx, C.gold);
  const f = F9(300), y = cy + 95;
  if (u < 66) { // "you have an idea?" slams in, squashes out
    const words = ['عندك', 'فكرة؟'], w = words.map((s) => width(ctx, s, f)), g = 70, tot = w[0] + w[1] + g; let x = cx + tot / 2;
    const o = seg(u, 65.55, 66, E.inExpo);
    words.forEach((s, i) => { const k = springU(u, 63.95 + i * 0.5, SPRING.bouncy); if (k > 0) at(ctx, x - w[i] / 2, y, lerp(0.4, 1, k) * (1 + o * 0.5), lerp(0.4, 1, k) * (1 - o), () => { ctx.globalAlpha = clamp(k * 3); T(ctx, s, 0, 0, f, C.navy); }); x -= w[i] + g; });
  } else if (u < 67.6) { // drawn: outline first, ink fills from the right
    const s = 'نصمّمها', w = width(ctx, s, f), k = springU(u, 65.95, SPRING.snappy), p = seg(u, 66.45, 67.15), o = seg(u, 67.35, 67.6, E.inCubic);
    at(ctx, cx - o * 260, y, k, k, () => {
      ctx.lineWidth = 12; ctx.strokeStyle = C.navy; ctx.lineJoin = 'round'; ctx.font = f; ctx.direction = 'rtl'; ctx.textAlign = 'center';
      ctx.strokeText(s, 0, 0); ctx.fillStyle = C.gold; ctx.fillText(s, 0, 0);
      ctx.beginPath(); ctx.rect(w / 2 + 40 - (w + 80) * p, -420, (w + 80) * p, 640); ctx.clip(); T(ctx, s, 0, 0, f, C.navy);
      });
    if (p > 0 && p < 1) { const x = cx + w / 2 + 40 - (w + 80) * p; ctx.fillStyle = C.indigo; ctx.fillRect(x - 5, y - 290, 10, 440); rrect(ctx, x - 20, y - 310, 40, 40, 8); ctx.fill(); rrect(ctx, x - 20, y + 130, 40, 40, 8); ctx.fill(); }
  } else if (u < 69.3) { // moved: swings along an arc with an echo trail
    const pos = (v) => { const p = seg(v, 67.6, 69.1, E.linear); return { x: cx + 330 * Math.sin(p * Math.PI * 4) * (1 - p) ** 1.2, r: 0.16 * Math.sin(p * Math.PI * 4 + 0.6) * (1 - p), y: y - 90 * Math.abs(Math.sin(p * Math.PI * 4)) * (1 - p) }; };
    for (let i = 5; i >= 0; i--) { const q = pos(u - i * 0.075); ctx.globalAlpha = i ? 0.13 * (6 - i) / 2 : 1; at(ctx, q.x, q.y, 1, 1, () => T(ctx, 'نحرّكها', 0, 0, f, i ? C.indigo : C.navy), q.r); } ctx.globalAlpha = 1;
  } else { // launched: crouch, then up and away; leaves the dot
    const crouch = seg(u, 69.3, 70, E.outCubic), go = seg(u, 70, 70.5, E.inExpo), k = springU(u, 69.25, SPRING.snappy);
    const lines = go > 0 && go < 1;
    if (u >= 70 && u < 71) for (let i = 0; i < 16; i++) { const x = cx + (hash01(i, 8) - 0.5) * 1200, q = prog(u, 70.2 + hash01(i, 9) * 0.25, 70.75 + hash01(i, 9) * 0.25); if (q > 0 && q < 1) { ctx.fillStyle = C.navy; const hh = 320 * Math.sin(q * Math.PI); rrect(ctx, x, H * (1.1 - 1.4 * q), 8, hh, 4); ctx.fill(); } }
    at(ctx, cx + (u < 70 ? 5 * Math.sin(u * 60) * seg(u, 69.6, 70) : 0), y + 60 * crouch - go * 1500, k * (1 + 0.12 * crouch - 0.35 * go), k * (1 - 0.26 * crouch + 1.0 * go), () => T(ctx, 'ونطلقها', 0, 0, f, C.navy));
    const d = seg(u, 70.6, 71, E.inQuad); if (d > 0) disc(ctx, cx, lerp(-60, H + 45, d), 40, C.navy);
  }
}

// ------------------------------------------------------------ S8 contact   u 71..80
const MSG = 'مرحباً محمد، عندي مشروع';
function icon(ctx, kind, x, y, r) {
  disc(ctx, x, y, r, C.navy); ctx.strokeStyle = C.gold; ctx.lineWidth = r * 0.13; ctx.lineJoin = ctx.lineCap = 'round';
  if (kind === 'ig') { rrect(ctx, x - r * .5, y - r * .5, r, r, r * .3); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * .23, 0, 7); ctx.stroke(); disc(ctx, x + r * .27, y - r * .27, r * .07, C.gold); }
  else { ctx.beginPath(); ctx.arc(x, y, r * .52, 2.75, 2.1 + 6.283); ctx.lineTo(x - r * .56, y + r * .56); ctx.closePath(); ctx.stroke(); // chat bubble + handset
    S(ctx, () => { ctx.translate(x, y); ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.arc(r * .16, -r * .16, r * .36, 1.75, 2.96); ctx.stroke(); }); }
}
function sceneContact(ctx, u) {
  const open = seg(u, 70.95, 71.5, E.inOutCubic);
  if (open < 1) { sceneWords(ctx, Math.min(u, 70.99)); }
  S(ctx, () => { if (open < 1) { ctx.beginPath(); ctx.arc(cx, cy, 40 + 1150 * open, 0, 7); ctx.clip(); } fill(ctx, C.cream); });
  const sent = seg(u, 74.3, 75, E.bezier(0.7, 0, 0.2, 1)), close = seg(u, 79.3, 79.9, E.inBack), k = springU(u, 71.25, SPRING.snappy);
  const w = lerp(132, 1060, k), y = lerp(cy, 236, sent), s = lerp(1, 0.74, sent);
  S(ctx, () => {
    M.zoomAbout(ctx, Math.max(0.0001, 1 - close), cx, cy);
    at(ctx, cx, y, s * (1 - 0.05 * bump(u, 74.2, 0.2)), s * (1 - 0.05 * bump(u, 74.2, 0.2)), () => {
      const bg = mix(C.white, C.navy, sent);
      S(ctx, () => { shadow(ctx, 'rgba(14,18,64,.18)', 46, 16); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -66, w, 132, [66, 66, lerp(66, 10, sent), 66]); ctx.fill(); });
      const ik = springU(u, 71.6, SPRING.bouncy) * (1 - sent), ix = -w / 2 + 66;
      disc(ctx, ix, 0, 50 * ik, C.gold);
      if (ik > 0.01) at(ctx, ix, 0, ik, ik, () => { ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(22, -24); ctx.lineTo(12, 0); ctx.lineTo(22, 24); ctx.closePath(); ctx.fill(); });
      const n = Math.floor(clamp((u - 71.8) / 2.1) * MSG.length + 0.001), t = MSG.slice(0, n), f = F7(62), tw = width(ctx, MSG, f), x = lerp(w / 2 - 60, tw / 2, sent);
      if (n) T(ctx, t, x, 21, f, mix(C.navy, C.gold, sent), 'right');
      if (u > 71.7 && u < 74.2) { ctx.fillStyle = C.indigo; ctx.fillRect(x - (n ? width(ctx, t, f) : 0) - 12, -34, 6, 68); }
    });
    if (u > 74.8) {
      const p = seg(u, 74.8, 75.6, E.outQuint);
      S(ctx, () => { ctx.beginPath(); ctx.rect(0, 320, W, 240); ctx.clip(); T(ctx, 'خلّينا نبدأ', cx, 490 + (1 - p) * 240, F9(170), C.navy); });
      [['wa', '+972 59 962 2582'], ['ig', '@mohammed_sh_hamdan']].forEach(([ic, s2], i) => {
        const a = springU(u, 75.3 + i * 0.3, { stiffness: 240, damping: 22 }); if (a <= 0) return;
        const yy = 672 + i * 158, W2 = 960, ww = lerp(124, W2, a);
        S(ctx, () => { shadow(ctx, 'rgba(14,18,64,.13)', 34, 12); rrect(ctx, cx - ww / 2, yy - 62, ww, 124, 62); ctx.fillStyle = C.white; ctx.fill(); });
        icon(ctx, ic, cx - ww / 2 + 62, yy, 48);
        S(ctx, () => { ctx.beginPath(); ctx.rect(cx - ww / 2 + 120, yy - 62, Math.max(0, ww - 140), 124); ctx.clip(); T(ctx, s2, cx - ww / 2 + 160, yy + 21, F9(62), C.navy, 'left'); });
      });
    }
  });
  const g = seg(u, 79.5, 80, E.inCubic); if (g > 0) disc(ctx, cx, cy, 30 * prog(u, 79.5, 79.7) + 1200 * g, C.gold);
}

// ------------------------------------------------------------ S9 logo   u 80..88
function sceneEnd(ctx, u) {
  fill(ctx, C.gold);
  const ly = 430, dp = springU(u, 79.9, SPRING.bouncy), d = seg(u, 80, 81.5, E.inOutCubic), fl = seg(u, 80.9, 81.7), s0 = 1.12;
  const br = 1 + 0.012 * Math.max(0, u - 82) / 2;
  // slow rays (his own logo intro's sunburst), kept flat
  S(ctx, () => { ctx.translate(cx, ly); ctx.rotate(u * 0.03); ctx.fillStyle = '#FFD257'; const R = 1500 * seg(u, 81, 82.6, E.outCubic); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a, a + 0.15); ctx.closePath(); ctx.fill(); } });
  const pop = 1 + 0.05 * wobble(u - 81.6, 1.5, 3.5) * (u > 81.6 ? 1 : 0);
  S(ctx, () => { ctx.translate(cx, ly); ctx.scale(s0 * pop * br, s0 * pop * br); ctx.translate(-LC[0], -LC[1]);
    if (fl < 1) { ctx.strokeStyle = C.navy; ctx.lineWidth = 4; ctx.lineJoin = 'round'; const Lp = 3300; ctx.setLineDash([Lp * d, Lp]); ctx.stroke(logo); ctx.setLineDash([]); }
    if (fl > 0) { ctx.beginPath(); const e = 720 * fl; ctx.moveTo(-60, 0); ctx.lineTo(-60 + e + 90, 0); ctx.lineTo(-60 + e - 60, 560); ctx.lineTo(-120, 560); ctx.closePath(); ctx.clip(); ctx.fillStyle = C.navy; ctx.fill(logo, 'evenodd'); } });
  const p = seg(u, 82, 82.8, E.outQuint), q = seg(u, 82.6, 83.5, E.outQuint);
  S(ctx, () => { ctx.beginPath(); ctx.rect(0, 745, W, 172); ctx.clip(); T(ctx, 'محمد حمدان', cx, 868 + (1 - p) * 180, F9(128), C.navy); });
  S(ctx, () => { const w = 1000 * q; ctx.beginPath(); ctx.rect(cx - w / 2, 915, w, 110); ctx.clip(); T(ctx, 'شريك النمو الرقمي · من غزة إلى العالم', cx, 982, F7(50), C.navy); });
}

// ------------------------------------------------------------ S8 ending: the mark swings in, everything hangs from it   v 71..84
const SUB = LOGO.split(/(?=M)/).filter((x) => x.trim()).map((d) => { const n = d.match(/-?\d+\.?\d*/g).map(Number), X = n.filter((_, i) => !(i % 2)), Y = n.filter((_, i) => i % 2);
  return { p: new Path2D(d), x: (Math.min(...X) + Math.max(...X)) / 2, y: (Math.min(...Y) + Math.max(...Y)) / 2 }; });
const RUN = [14, 12, 10, 8, 4, 2, 1, 3, 7, 9, 11, 13]; // film perforations: down the left strip, up the right one
const scaled = (ctx, s, k, col, rot = 0) => { if (k <= 0.01) return; S(ctx, () => { ctx.translate(s.x, s.y); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-s.x, -s.y); ctx.fillStyle = col; ctx.fill(s.p); }); };
function keyed(u, K) { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u < K[i][0]) return lerp(K[i - 1][1], K[i][1], K[i][2](prog(u, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; }
// Letters land one by one on a curve that flattens; x = 0 is the middle of the line. Arabic keeps its joins.
function arcLine(ctx, s, y, f, size, col, u, u0, step, bend) {
  const rtl = /[\u0600-\u06ff]/.test(s), tot = width(ctx, s, f), x0 = rtl ? tot / 2 : -tot / 2, dir = rtl ? -1 : 1;
  if (u > u0 + s.length * step + 2 && Math.abs(bend) < 2e-6) return T(ctx, s, x0, y, f, col, rtl ? 'right' : 'left');
  const w = (i) => (i >= s.length ? tot : i ? width(ctx, s.slice(0, i) + (rtl && s[i - 1] !== ' ' && s[i] !== ' ' ? '\u200d' : ''), f) : 0);
  for (let i = 0; i < s.length; i++) {
    const k = springU(u, u0 + i * step, { stiffness: 210, damping: 18 }); if (k <= 0.01 || s[i] === ' ') continue;
    const a = x0 + dir * w(i), b = x0 + dir * w(i + 1), m = (a + b) / 2, l = Math.min(a, b), e0 = i ? 0.8 : 40, e1 = i === s.length - 1 ? 40 : 0.8;
    S(ctx, () => { ctx.translate(m, y + bend * m * m + (1 - k) * 46); ctx.rotate(2 * bend * m + dir * (1 - k) * 0.7); ctx.scale(k, k); ctx.translate(-m, 0);
      ctx.beginPath(); ctx.rect(l - (rtl ? e1 : e0), -size * 1.3, Math.abs(b - a) + e0 + e1, size * 2); ctx.clip(); ctx.globalAlpha = clamp(k * 1.6); T(ctx, s, x0, 0, f, col, rtl ? 'right' : 'left'); });
  }
}
const STREAK = [[-46, 3, 0.62, 0.2], [-22, 2, 0.75, 0.05], [-8, 6, 1.0, 0.0], [10, 3, 0.8, 0.14], [22, 7, 0.95, 0.08], [44, 3, 0.55, 0.25]]; // x, width, length, delay
function sceneEnding(ctx, u) {
  const up = keyed(u, [[70.98, 0], [71.75, 1, E.outCubic]]);
  if (up < 1) sceneWords(ctx, Math.min(u, 70.999));
  S(ctx, () => { if (up < 1) { const R = lerp(2600, 1900, up); ctx.beginPath(); ctx.arc(cx, H + R + 30 - (H + 330) * up, R, 0, 7); ctx.clip(); } fill(ctx, C.navy);
    const lift = 88 * seg(u, 73.95, 74.75, E.bezier(0.6, 0, 0.15, 1)), CY = 388 - lift;
    const y = keyed(u, [[71.0, H + 330], [72.05, CY - 40, E.outCubic], [73.3, CY, E.inOutSine]]), sc = keyed(u, [[71.0, 0.62], [72.05, 1.07, E.outCubic], [73.3, 1, E.inOutSine]]) * (1 + 0.0016 * Math.max(0, u - 74));
    const bend = keyed(u, [[71, 0.00078], [72.1, 0.00042, E.outCubic], [73.1, -0.00005, E.inOutSine], [73.8, 0, E.inOutSine]]), k0 = 0.74;
    S(ctx, () => { ctx.translate(cx, y); ctx.scale(sc, sc);
      // speed lines hang from the mark and are reeled back in as it slows
      STREAK.forEach(([x, w, len, d]) => { const top = 205 + 190 * E.inCubic(prog(u, 72.1 + d, 73.1 + d)), L = 1000 * len * (1 - E.inOutCubic(prog(u, 71.75 + d, 73.0 + d))); if (L > 4 && u < 73.3) { rrect(ctx, x - w / 2, top, w, L, w / 2); ctx.fillStyle = C.gold; ctx.fill(); } });
      S(ctx, () => { ctx.scale(k0, k0); ctx.translate(-LC[0], -LC[1]);
        ctx.fillStyle = C.gold; ctx.fill(SUB[0].p);
        RUN.forEach((n, i) => scaled(ctx, SUB[n], springU(u, 71.9 + i * 0.07, { stiffness: 340, damping: 18 }), C.navy)); // the film strip opens frame by frame
        scaled(ctx, SUB[5], springU(u, 72.7, { stiffness: 300, damping: 20 }), C.navy);
        const beat = [74, 76, 78, 80].reduce((m, b) => m + (u >= b ? 0.2 * Math.exp(-(u - b) * 3.2) * Math.cos((u - b) * 5) : 0), 0);
        scaled(ctx, SUB[6], springU(u, 73.3, SPRING.bouncy) * (1 + beat), C.gold, -1.6 * (1 - springU(u, 73.3, SPRING.snappy)));
        const sh = prog(u, 77.7, 78.8); if (sh > 0 && sh < 1) S(ctx, () => { ctx.clip(logo, 'evenodd'); const x = lerp(740, -180, E.inOutSine(sh)); ctx.fillStyle = C.cream; ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x + 80, -20); ctx.lineTo(x - 70, 580); ctx.lineTo(x - 150, 580); ctx.closePath(); ctx.fill(); });
      });
      arcLine(ctx, 'محمد حمدان', 330, F9(128), 128, C.white, u, 71.2, 0.09, bend);
      arcLine(ctx, 'Mohammed Hamdan', 404, F7(56), 56, C.white, u, 71.25, 0.06, bend);
    });
    // second accent: twin slashes cut through under the mark, the tagline lands behind them
    [[0, 9, 0], [34, 5, 0.12]].forEach(([dy, w, d]) => { const q = prog(u, 74.0 + d, 75.0 + d), a = E.inOutCubic(clamp(q * 1.5)), b = E.inOutCubic(clamp(q * 1.5 - 0.5)); if (q > 0 && q < 1) { const X = (t) => lerp(-120, W + 120, t), Y = (t) => 960 + dy - 420 * t; ctx.strokeStyle = C.gold; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(b), Y(b)); ctx.lineTo(X(a), Y(a)); ctx.stroke(); } });
    S(ctx, () => { ctx.translate(cx, 0); arcLine(ctx, 'شريك النمو الرقمي · من غزة إلى العالم', 812, F7(52), 52, C.gold, u, 74.3, 0.04, keyed(u, [[74.3, 0.0002], [75.8, 0, E.outCubic]])); });
    const f = F7(46), items = [['wa', '+972 59 962 2582', 76], ['ig', '@mohammed_sh_hamdan', 76.35]], ws = items.map(([, t]) => width(ctx, t, f) + 144), tot = ws[0] + ws[1] + 36; let x = cx - tot / 2;
    items.forEach(([ic, t, b], i) => { const k = springU(u, b - 0.1, { stiffness: 230, damping: 20 }), w0 = ws[i], w = lerp(96, w0, k), mx = x + w0 / 2; x += w0 + 36; if (k <= 0) return;
      at(ctx, mx, 930, Math.min(1, k * 3), Math.min(1, k * 3), () => { rrect(ctx, -w / 2, -48, w, 96, 48); ctx.fillStyle = C.cream; ctx.fill(); icon(ctx, ic, -w / 2 + 48, 0, 37); S(ctx, () => { ctx.beginPath(); ctx.rect(-w / 2 + 96, -48, Math.max(0, w - 112), 96); ctx.clip(); T(ctx, t, -w / 2 + 104, 16, f, C.navy, 'left'); }); }); });
  });
}

// ------------------------------------------------------------ sound: every accent
const HITS = [
  [0, 'dot', 'pop', { pitch: 'D5' }], [1.5, 'column', 'whoosh', { len: 0.35 }], [2.1, 'rows', 'whoosh', { len: 0.4, from: 700, to: 2600 }],
  [2.75, 'logo opens', 'tok', { pitch: 'A4' }], [3.1, 'works open', 'pop', { pitch: 'D5' }], [3.35, 'works open', 'pop', { pitch: 'F5' }], [3.6, 'works open', 'pop', { pitch: 'A5' }], [3.9, 'works open', 'pop', { pitch: 'D6' }],
  [7.4, 'dive', 'whoosh', { len: 0.9 }], [8, 'land in mosaic', 'impact'], [9.3, 'glide', 'whoosh', { len: 0.8, gain: 0.2, pan: -0.3 }], [11.4, 'glide', 'whoosh', { len: 0.8, gain: 0.2, pan: 0.3 }], [13.4, 'glide', 'whoosh', { len: 0.8, gain: 0.2, pan: -0.3 }], [15.3, 'glide', 'whoosh', { len: 0.8, gain: 0.2, pan: 0.3 }],
  [17.1, 'pull back', 'whoosh', { len: 0.9, from: 2600, to: 500 }], [17.9, 'logo whole', 'thud'], [19.7, 'into the works', 'impact', { gain: 0.6 }],
  [22, 'triangle', 'whoosh+thud'], [24.1, 'auctions rise', 'whoosh', { len: 0.5 }], [24.6, 'auctions mark', 'thud+bell', { pitch: 'F5' }], [25.95, 'platform', 'whoosh+thud', { len: 0.35 }], [26.3, 'pay', 'click'], [26.45, 'approved', 'click+bell', { pitch: 'A5' }],
  ...[[24, 'wave', 'whoosh', { len: 0.45 }], [26, 'star', 'whoosh+bell', { pitch: 'A5' }],
  ...[0, 1, 2, 3].map((i) => [28 + i * 0.5, 'quad ' + i, 'thud+click']), ...[30, 30.5, 31].map((b) => [b, 'turn', 'whoosh', { len: 0.25, gain: 0.25 }]),
  [32, 'flexe', 'whoosh+thud', { len: 0.4 }], ...[32.75, 33.5, 34.25, 35].map((b) => [b, 'snap', 'click+tok', { pitch: 'D5' }]),
  ].map(([b, ...r]) => [b + 4, ...r]), ...[
  [32, 'column 1', 'thud'], [32.13, 'column 2', 'click'], [32.26, 'column 3', 'click'], [32.39, 'column 4', 'click'], [36, 'skate push', 'whoosh+impact', { len: 0.4, gain: 0.5 }],
  ...Array.from({ length: 15 }, (_, i) => [39 + i * 0.5, 'cut ' + i, i % 3 ? 'click' : 'thud+click', { pan: [-0.5, 0, 0.5][i % 3] }]),
  [47.7, 'squeeze', 'whoosh', { len: 0.5 }], [48, 'search', 'pop', { pitch: 'A5' }]].map(([b, ...r]) => [b + 8, ...r]),
  ...[
  [36.6, 'typing', 'type', { n: 16, len: 1.4 }], [39.85, 'press', 'click'], [40.35, 'flip', 'whoosh', { len: 0.35 }], [40.7, 'name', 'thud+bell', { pitch: 'D6' }], [43.1, 'line', 'whoosh', { len: 0.35, gain: 0.2 }],
  ...[0, 1, 2, 3, 4].map((i) => [+(44 + i * 0.6).toFixed(2), 'card ' + i, i === 4 ? 'thud+bell' : 'tok', { pitch: ['D5', 'F5', 'A5', 'C6', 'D6'][i] }]), [47.8, 'expand', 'whoosh', { len: 0.5 }],
  [48, 'timeline', 'impact', { gain: 0.5 }], ...[0, 1, 2, 3, 4, 5].map((i) => [48.5 + i * 0.14, 'layer ' + i, 'tick']),
  ...LAYERS.map((l, i) => { let v = 49.3; while (v < 55 && clamp(0.02 + 0.98 * E.inOutSine(0) + 0.98 * ((t) => 0.35 * t + 0.65 * E.inOutSine(t))(prog(v, 49.3, 54.6))) < l[1]) v += 0.02; return [+v.toFixed(2), 'service ' + i, 'tok', { pitch: ['D5', 'E5', 'F5', 'A5', 'C6', 'D6'][i] }]; }),
  [55.5, 'layers out', 'whoosh', { len: 0.5 }], [56.1, 'six works', 'pop', { pitch: 'D5' }], [57.4, 'split', 'click+pop', { pitch: 'F5' }], [58, 'roll', 'tick'], [58.7, '1000', 'thud+bell', { pitch: 'A5' }], [60, '750', 'thud+bell', { pitch: 'D6' }], [60.6, 'flip wave', 'whoosh', { len: 0.6, gain: 0.2 }],
  [63.5, 'suck', 'whoosh', { len: 0.5, from: 2600, to: 400 }], [64, 'have', 'impact', { gain: 0.6 }], [64.5, 'an idea', 'thud'], [66, 'design', 'pop', { pitch: 'A5' }], [66.8, 'ink', 'whoosh', { len: 0.5, gain: 0.2 }], [67.6, 'move', 'boing'], [68.35, 'swing', 'whoosh', { len: 0.4, gain: 0.18 }], [69.3, 'launch', 'thud'], [70.3, 'go', 'whoosh', { len: 0.7, from: 400, to: 5000 }],
  [70.95, 'dot lands', 'thud+pop', { pitch: 'D5' }], [71.45, 'hill and mark rise', 'whoosh', { len: 0.7, from: 300, to: 4200 }], [72, 'mark peaks', 'impact'], [72.15, 'streaks', 'whoosh', { len: 0.5, from: 5000, to: 900, gain: 0.18 }],
  ...[0, 1, 2, 3, 4, 5].map((i) => [+(71.95 + i * 0.14).toFixed(2), 'letters ' + i, 'tick', { gain: 0.25 }]), [73.2, 'mark settles', 'thud', { gain: 0.25 }], [73.4, 'play', 'pop+bell', { pitch: 'A5' }],
  [74.3, 'slash', 'whoosh', { len: 0.4, from: 900, to: 5200 }], [74.5, 'tagline', 'type', { n: 12, len: 0.6, gain: 0.3 }], [76, 'whatsapp', 'pop', { pitch: 'F5' }], [76.35, 'instagram', 'pop', { pitch: 'A5' }],
  [78, 'shine', 'bell', { pitch: 'D6', gain: 0.2 }], [78, 'end', 'impact', { gain: 0.7 }]].map(([b, ...r]) => [+(b + SH).toFixed(2), ...r])];

M.film({
  fonts: [F9(100), F7(60)], images: { atlas: 'assets/atlas.jpg' }, hits: HITS.map(([b, l, x, o = {}]) => { const G = { 'land in mosaic': 0.45, 'into the works': 0.35, 'mark peaks': 0.5, 'skate push': 0.4, timeline: 0.4, have: 0.45, end: 0.6, streaks: 0.12, roll: 0.4, swing: 0.4, typing: 0.45, move: 0.5, ink: 0.4, launch: 0.6, 'logo whole': 0.55, instagram: 0.5, whatsapp: 0.5, 'six works': 0.5, split: 0.45, 'card 0': 0.5, search: 0.5, design: 0.5, wave: 0.4 };
    const k = l.startsWith('cut ') ? 0.55 : G[l]; return [toBeat(b), l, x, k ? { ...o, gain: k } : o]; }), shutter: 0.55,
  samples: (t) => { const u = U(t), v = u - SH; if (u > 7 && u < 8) return 12; if (u > 5.6 && u < 20) return u < 6.3 || (u > 18.05 && u < 18.9) ? 1 : 5; if (u > 43.6 && u < 44.4) return 24; if ((u > 36.5 && u < 39.6) || (u > 46.7 && u < 56)) return 12;
    if (v > 70.6 && v < 72) return 20; return u > 56 && ((v > 40.9 && v < 42.7) || v > 82) ? 1 : 8; },
  async init(ctx, I) {
    IM = I; mosaic = makeMosaic(W, H, I.atlas, logo);
    const ids = ORDER.filter((i) => i !== 83);
    dots = ids.slice(0, 55).map((id) => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.beginPath(); x.arc(100, 100, 100, 0, 7); x.clip(); x.imageSmoothingQuality = 'high'; tile(x, id, 0, 0, 200, 200); return c; });
    const t = document.createElement('canvas').getContext('2d'), inside = (x, y) => [[.1, .1], [.9, .1], [.1, .9], [.9, .9]].every(([a, b]) => t.isPointInPath(logo, (x + a) * CELL, (y + b) * CELL, 'evenodd'));
    const all = []; for (let y = 0; y < 35; y++) for (let x = 0; x < 37; x++) if (inside(x, y)) all.push([x, y]);
    heroCell = all.find(([x, y]) => idOf(x, y) === 82) || all.find(([x, y]) => [81, 82].includes(idOf(x, y))) || all[0];
    window.CELLS = all.length; window.HERO = [...heroCell, idOf(...heroCell)];
    // hovering tiles: near the look point at the moment each one rises
    const used = new Set();
    for (let i = 0; i < 12; i++) { const u = 8.2 + i * 0.72, c = camera(u + 0.9), ax = c.x + (hash01(i, 31) - 0.5) * 70, ay = c.y - 25 + (hash01(i, 32) - 0.5) * 60;
      const b = all.filter((q) => !used.has(q + '')).sort((p, q) => Math.hypot(p[0] * CELL - ax, p[1] * CELL - ay) - Math.hypot(q[0] * CELL - ax, q[1] * CELL - ay))[0]; used.add(b + ''); cells.push([b[0], b[1], u, 2.6, 9 + 8 * hash01(i, 33)]); }
  },
  draw(ctx, _, t) { const u = U(t);
    const v = u - SH;
    if (u < 8) sceneGrid(ctx, u); else if (u < 20) sceneFlight(ctx, u);
    else if (u < 43.7) { if (u > 40.9) fill(ctx, C.cream); sceneWorks(ctx, u); } else if (u < 46.7) sceneSkate(ctx, u - 8); else if (u < 56) sceneWall(ctx, u - 8);
    else if (v < 48) sceneWho(ctx, v); else if (v < 56) sceneTimeline(ctx, v); else if (v < 64) sceneNumbers(ctx, v);
    else if (v < 71) sceneWords(ctx, v); else sceneEnding(ctx, v);
  },
}).then(() => { // clips load on demand, so seek waits for the frames this instant needs
  const seek = window.seek;
  window.seek = async (t) => { const jobs = []; for (const n in CLIPS) { const u = U(t) - LAG(n); if (u >= CLIPS[n][0] - 0.35 && u <= CLIPS[n][1] + 0.1) for (let i = cidx(n, u); i <= cidx(n, u + 0.12); i++) jobs.push([n, i]); }
    for (const j of jobs) await load(...j); seek(t);
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); }; // let the canvas present before the screenshot
});
