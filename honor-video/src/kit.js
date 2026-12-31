import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { mergeGeometries };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const backOut = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
export const fbm = (x, y, o = 4) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a /= 2; } return s; };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx, ry) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
export const mat = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
export const shade = (hex, k) => '#' + new THREE.Color(hex).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
export const colored = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

// ---- text: Arabic is shaped by the browser on a canvas, then stacked in depth so it reads as solid letters
export function textMesh(str, { height = 1, color = '#fff', side = '#c98a12', outline = null, depth = 0.22, layers = 9, maxW = 0 }) {
  const px = 200, f = `800 ${px}px Baloo`;
  let [c, g] = canvas(8, 8); g.font = f; g.direction = 'rtl';
  const w = Math.ceil(g.measureText(str).width) + 90, h = 330;
  const draw = (fill, stroke) => { const [cc, q] = canvas(w, h); q.font = f; q.direction = 'rtl'; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.lineJoin = 'round';
    if (stroke) { q.strokeStyle = stroke; q.lineWidth = 20; q.strokeText(str, w / 2, 215); }
    q.fillStyle = fill; q.fillText(str, w / 2, 215); const t = tex(cc); t.generateMipmaps = true; return t; };
  let s = height / px; if (maxW && (w - 70) * s > maxW) s = maxW / (w - 70);
  const geo = new THREE.PlaneGeometry(w * s, h * s), grp = new THREE.Group();
  const back = new THREE.MeshLambertMaterial({ map: draw(side, outline ? side : null), alphaTest: 0.5, emissive: side, emissiveIntensity: 0.12 });
  const front = new THREE.MeshBasicMaterial({ map: draw(color, outline), transparent: true, depthWrite: false });
  for (let i = 0; i < layers; i++) { const m = new THREE.Mesh(geo, back); m.position.z = -depth + (depth * i) / layers; m.castShadow = i === 0; grp.add(m); }
  const top = new THREE.Mesh(geo, front); top.position.z = 0.012; top.renderOrder = 5; grp.add(top);
  grp.userData.w = w * s; return grp;
}
export function starGeo(r = 0.4, d = 0.14) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -d / 2); }

// ---- textures
export function plaster(base, seed = 1, brick = false) { const [c, g] = canvas(512, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(150,90,40,.022)'; const s = 3 + r() * 34; g.beginPath(); g.ellipse(r() * 512, r() * 512, s, s * 0.35, r() * 0.5, 0, 7); g.fill(); }
  if (brick) { g.strokeStyle = 'rgba(110,60,20,.16)'; g.lineWidth = 3; for (let y = 0; y < 8; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(512, y * 64); g.stroke(); for (let x = 0; x < 4; x++) { const X = x * 128 + (y % 2) * 64; g.beginPath(); g.moveTo(X, y * 64); g.lineTo(X, y * 64 + 64); g.stroke(); } } } return c; }
export function sadu(g, x, w, H, flip) { // woven border band, drawn along the length
  const cols = ['#241a2e', '#e8553f', '#f5b52e', '#fff6e6', '#0b8f8b']; const a = [0.12, 0.08, 0.5, 0.08, 0.12, 0.1]; let p = x; const seq = flip ? [4, 2, 0, 2, 1, 3] : [3, 1, 2, 0, 2, 4];
  a.forEach((q, i) => { g.fillStyle = cols[seq[i]]; g.fillRect(p, 0, q * w + 1, H); if (q === 0.5) { const n = 8, s = H / n; for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? '#e8553f' : '#fff6e6'; g.beginPath(); g.moveTo(p + 2, k * s + s / 2); g.lineTo(p + (q * w) / 2, k * s + 2); g.lineTo(p + q * w - 2, k * s + s / 2); g.lineTo(p + (q * w) / 2, k * s + s - 2); g.fill(); g.fillStyle = '#241a2e'; g.fillRect(p + (q * w) / 2 - 4, k * s + s / 2 - 4, 8, 8); } } p += q * w; }); }
export function carpetTex(color) { const [c, g] = canvas(512, 512); g.fillStyle = color; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = `rgba(0,0,0,${0.03 + 0.05 * h2(y, 3)})`; g.fillRect(0, y, 512, 2); } sadu(g, 0, 84, 512); sadu(g, 428, 84, 512, true); return c; }
export function skyTex() { const W = 3072, H = 1536, [c, g] = canvas(W, H), im = g.createImageData(W, H);
  const stops = [[0, [66, 150, 214]], [0.28, [116, 190, 228]], [0.41, [188, 220, 226]], [0.485, [255, 222, 184]], [0.52, [255, 206, 160]], [1, [240, 200, 160]]];
  for (let y = 0; y < H; y++) { const v = y / H; let k = 0; while (v > stops[k + 1][0] && k < stops.length - 2) k++; const u = clamp((v - stops[k][0]) / (stops[k + 1][0] - stops[k][0]));
    for (let x = 0; x < W; x++) { const el = Math.max(0.03, 0.5 - v), a = (x / W) * Math.PI * 2, px = Math.cos(a) / (el + 0.1), py = Math.sin(a) / (el + 0.1);
      let d = v < 0.5 ? ss(0.47, 0.72, fbm(px * 0.9 + 9, py * 0.9 + 4, 5)) * ss(0.0, 0.09, 0.5 - v) : 0; const lit = 0.93 + 0.07 * noise(px * 2, py * 2), i = (y * W + x) * 4;
      for (let q = 0; q < 3; q++) im.data[i + q] = lerp(lerp(stops[k][1][q], stops[k + 1][1][q], u), [255, 246, 234][q] * lit, d * 0.92); im.data[i + 3] = 255; } }
  g.putImageData(im, 0, 0); return c; }
export function doorTex(a, b, gold) { const [c, g] = canvas(256, 768); g.fillStyle = a; g.fillRect(0, 0, 256, 768); g.strokeStyle = gold; g.lineWidth = 8; g.strokeRect(12, 12, 232, 744);
  for (let r = 0; r < 5; r++) { const y = 28 + r * 144; g.fillStyle = r % 2 ? b : shade(a, -0.35); g.fillRect(28, y, 200, 130); g.save(); g.translate(128, y + 65);
    if (r % 2) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff6e6' : gold; g.beginPath(); g.moveTo(-90 + i * 31, 50); g.lineTo(-74 + i * 31, -50); g.lineTo(-58 + i * 31, 50); g.fill(); }
    else { for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#fff6e6' : gold; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, -30); g.lineTo(0, -56); g.lineTo(-16, -30); g.fill(); } g.fillStyle = '#e8553f'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); } g.restore(); } return c; }

// ---- geometry
export function crenels(w, step = 1.5, h = 1.1, d = 0.7) { const s = new THREE.Shape(), n = Math.max(1, Math.round(w / step)), q = w / n; s.moveTo(-w / 2, -0.05); for (let i = 0; i < n; i++) { const x = -w / 2 + i * q; [[0, 0], [0.12, 0], [0.12, 0.35], [0.28, 0.35], [0.28, 0.7], [0.5, 1], [0.72, 0.7], [0.72, 0.35], [0.88, 0.35], [0.88, 0], [1, 0]].forEach(([a, b]) => s.lineTo(x + a * q, b * h)); } s.lineTo(w / 2, -0.05);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); }
export function archPath(P, x, w, h, y0 = 0) { const r = w / 2; P.moveTo(x - r, y0); P.lineTo(x - r, y0 + h - r); P.quadraticCurveTo(x - r, y0 + h - r * 0.25, x, y0 + h); P.quadraticCurveTo(x + r, y0 + h - r * 0.25, x + r, y0 + h - r); P.lineTo(x + r, y0); P.closePath(); return P; }
export function wallGeo(w, h, d, holes = [], tris = []) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); holes.forEach((o) => s.holes.push(archPath(new THREE.Path(), o.x, o.w, o.h, o.y || 0.001)));
  tris.forEach(([x, y, r]) => { const p = new THREE.Path(); p.moveTo(x - r, y); p.lineTo(x + r, y); p.lineTo(x, y + r * 1.7); p.closePath(); s.holes.push(p); });
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -d / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 5, uv.getY(i) / 5); return g; }
export function archTrim(w, h, t, d) { const s = archPath(new THREE.Shape(), 0, w + t * 2, h + t); s.holes.push(archPath(new THREE.Path(), 0, w, h, 0.001)); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -d / 2); }
export function palmGeo(seed) { const r = rng(seed), parts = [], H = 6.2; const bend = (y) => 0.5 * (y / H) ** 2;
  const tr = new THREE.CylinderGeometry(0.2, 0.34, H, 9, 22).translate(0, H / 2, 0), p = tr.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.14 * (Math.round((y / H) * 22) % 2); p.setXYZ(i, p.getX(i) * k + bend(y), y, p.getZ(i) * k); } tr.deleteAttribute('uv'); parts.push(colored(tr.toNonIndexed(), '#a8713f'));
  for (let f = 0; f < 17; f++) { const a = (f / 17) * 6.283 * 2 + r() * 0.3, up = f < 8 ? 1.5 : 0.5, L = 3.1 + r() * 0.5, pos = [], col = []; const at = (u) => [u * L * 0.95, up * u - (1.5 + up * 0.75) * u * u * 1.15, 0];
    const c1 = new THREE.Color(f % 2 ? '#2f9a48' : '#3fb257'), c2 = new THREE.Color('#8fd05a');
    for (let i = 1; i < 19; i++) { const u = i / 19, A = at(u), B = at(u + 0.055), l = 0.95 * Math.sin(Math.PI * (0.15 + u * 0.82)) + 0.08, C = at(Math.min(1.1, u + 0.16)); for (const sg of [1, -1]) { const tri = [A, B, [C[0], C[1] - l * 0.45, sg * l]]; if (sg < 0) tri.reverse(); tri.forEach((v) => { pos.push(...v); const c = c1.clone().lerp(c2, u * 0.7); col.push(c.r, c.g, c.b); }); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.rotateY(a).translate(bend(H), H, 0); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * 0.3, 0.9, nn.getZ(i) * 0.3); parts.push(g); }
  return mergeGeometries(parts); }
export function flowerGeo() { const parts = []; for (let i = 0; i < 5; i++) parts.push(colored(new THREE.CircleGeometry(0.15, 7).scale(1, 0.75, 1).rotateY(-0.35).translate(0.16, 0, 0.02).rotateZ((i / 5) * 6.283), '#ffffff')); parts.push(colored(new THREE.SphereGeometry(0.075, 7, 5).translate(0, 0, 0.05), '#ffd257')); return mergeGeometries(parts); }
export function balloonGroup(colors, s = 1) { const G = new THREE.Group(), pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = u * Math.PI * 0.86; pts.push(new THREE.Vector2(Math.max(0.001, Math.sin(a) * 1.5 * (u > 0.6 ? 1 - (u - 0.6) * 0.5 : 1)), Math.cos(a) * 1.75)); }
  const g = new THREE.LatheGeometry(pts.reverse(), 32).toNonIndexed(), p = g.attributes.position, col = [], cs = colors.map((c) => new THREE.Color(c)); for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, zz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; const k = Math.floor(((Math.atan2(zz, x) + Math.PI) / 6.2832) * 16); const c = y < -0.95 ? cs[0] : cs[k % 2]; for (let q = 0; q < 3; q++) col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.add(mesh(g, mat('#fff', { vertexColors: true, side: 2 }), 0, 1.75, 0)); G.add(mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.5, 10), mat('#b97a3f'), 0, -1.05, 0)); for (const [x, y] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) G.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), mat('#7c4a22'), x, -0.3, y)); G.scale.setScalar(s); return G; }
export function rockWall(len, h, side, seed) { const nx = Math.round(len / 1.1), ny = 16, g = new THREE.PlaneGeometry(len, h, nx, ny), p = g.attributes.position, col = [], a = new THREE.Color('#c9713c'), b = new THREE.Color('#eba565'), d = new THREE.Color('#a9532d');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + h / 2, st = noise(1, y * 1.5 + seed) * 0.9, w = fbm(x * 0.13 + seed, y * 0.12, 4); const top = h * (0.62 + 0.55 * noise(x * 0.11 + seed, 3)), Y = (y / h) * top; const o = w * 4.6 + st + Math.pow(y / h, 2) * 3; p.setXYZ(i, x, Y, -o); const c = a.clone().lerp(b, noise(x * 0.05, Y * 1.7 + w * 2)).lerp(d, 0.55 * noise(3, Y * 3.1 + w)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const q = g.toNonIndexed(); q.computeVertexNormals(); q.rotateY(side > 0 ? -Math.PI / 2 : Math.PI / 2); return q; }
export function rockArch(w, h, seed) { const g = new THREE.TorusGeometry(w / 2, 1.5, 14, 44, Math.PI), p = g.attributes.position, n = g.attributes.normal, col = [], a = new THREE.Color('#c06a38'), b = new THREE.Color('#eba565'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = fbm(x * 0.5 + seed, y * 0.8 + z * 0.6, 4) * 2.4 - 0.7 + Math.abs(x) * 0.09; p.setXYZ(i, x + n.getX(i) * k, (y + n.getY(i) * k * 0.7) * (h / (w / 2)), z + n.getZ(i) * k); const c = a.clone().lerp(b, noise(2, y * 2.2 + k)); col.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }
