// ===== 02_ext.jsx — additions for this film: Blender layers inside flat scenes, brand prompt bar, irises. Design space 1080x1920; the master shifts every scene 70 px down (optical centre) =====
PAL.SKY = hex(0x8EA0FF); PAL.TERRA = hex(0xD97757); PAL.MUTED = hex(0x5E5E68); PAL.LINE = hex(0xDEDED8); usePal();
var FT = {}, R3 = CFG.ROOT + "09_Render_Sequences/";
function item(rel, seq, loop) {
    if (FT[rel]) return FT[rel]; var f = new File(CFG.ROOT + rel), it, sp = /S_/.test(rel);
    if (!f.exists) { log("MISSING " + rel); it = app.project.importPlaceholder(rel.split("/").pop(), sp ? 1000 : 1440, sp ? 1000 : 2560, 60, loop ? 1.6 : 4); }
    else { var io = new ImportOptions(f); if (seq) io.sequence = true; it = app.project.importFile(io); if (seq) it.mainSource.conformFrameRate = 60; if (it.mainSource.hasAlpha) it.mainSource.alphaMode = AlphaMode.STRAIGHT; if (loop) it.mainSource.loop = loop; }
    it.parentFolder = folder(seq ? "02_BLENDER" : "05_ASSETS"); FT[rel] = it; return it;
}
// any footage placed by its centre; o.w = width in design pixels
function pic(name, it, o) { var l = C.layers.add(it); l.name = name; if (o.start != null) l.startTime = o.start; AN(l).setValue([it.width / 2, it.height / 2]); var s = o.w ? o.w / it.width * 100 : 100; adopt(l, o); SC(l).setValue([s, s]); return l; }
function pad4(n) { return ("0000" + n).slice(-4); }
// full-frame Blender shot (frame numbers are global: file 0576 = 9.6 s)
function shot(name, first, o) { o.w = o.w || 1080; o.pos = o.pos || [540, 890]; o.start = first / 60; o.mb = false; var l = pic("F3D_" + name, item("09_Render_Sequences/" + name + "/" + name + "_" + pad4(first) + ".png", true), o); l.label = 9; var it = l.source, en = Math.min(DUR, o.t1); if (first / 60 + it.duration < en - 0.02) { log("SHORT " + name + " " + it.duration.toFixed(2)); l.timeRemapEnabled = true; l.property("ADBE Time Remapping").expression = "Math.min(value, " + (it.duration - 0.02).toFixed(3) + ")"; l.outPoint = en; } return l; }
// looping 3D object (1.6 s loop with alpha)
function obj(key, o) { var it = item("09_Render_Sequences/S_" + key + "/S_" + key + "_0000.png", true, 40); o.start = o.sync ? Math.floor(o.t0 / 1.6) * 1.6 : Math.max(0, o.t0 - 1.6 + (o.ph || 0)); if (o.start > o.t0) o.start = o.t0; o.w = o.w || 400; var l = pic("EL_3D_" + key + (++WN), it, o); l.label = 9; return l; }
// an element grows until it is the next background: covers the frame exactly at t
function iris(name, x, y, t, color, o) { o = o || {}; var d = o.d || 0.3, l = shp("FX_Iris_" + name, { type: "rect", size: [100, 100], round: o.sq ? 14 : 50, fill: color, pos: [x, y], t0: t - d, t1: t + 0.05 }); if (o.rot) RO(l).setValue(o.rot); kf(SC(l), [[t - d, [o.s0 || 0, o.s0 || 0]], [t, [4700, 4700], "expo"]]); return l; }
function scaleKeys(l, ks) { var i, a = []; for (i = 0; i < ks.length; i++) a.push([ks[i][0], ks[i][1] instanceof Array ? ks[i][1] : [ks[i][1], ks[i][1]], ks[i][2]]); kf(SC(l), a); return l; }
function vnum(l, name) { return SL(l, name); }
// command typed by truncating one string, so the joins stay right; no blur while typing
function typed(str, x, y, a, b, t1, o) {
    o = o || {}; var l = txt(str, { font: "B", size: o.size || 62, color: o.color || "INK", pos: [x, y], t0: a - 0.02, t1: t1, parent: o.parent, name: (o.pre || "IN_") + "cmd_" + str }); rightJust(l); l.motionBlur = false;
    var p = l.property("ADBE Text Properties").property("ADBE Text Document"); p.expression = "var s = String(value.text || value), n = Math.floor(linear(time, " + a.toFixed(3) + ", " + b.toFixed(3) + ", 0, s.length) + 0.001); s.slice(0, Math.max(0, n));"; return l;
}
function caretFor(names, x, y, h, col, par, t0, t1) { // blinking caret that follows whichever command is being typed
    var c = shp("IN_Caret", { type: "rect", size: [6, h], round: 3, fill: col, pos: [x, y], parent: par, t0: t0, t1: t1, mb: false }); var q = []; for (var i = 0; i < names.length; i++) q.push('"' + names[i] + '"');
    PX(c).expression = "var n = [" + q.join(",") + "], w = 0, i, L; for (i = 0; i < n.length; i++) { L = thisComp.layer(n[i]); if (time >= L.inPoint && time < L.outPoint) w = L.sourceRectAtTime(time, false).width; } value - w - 14;";
    OP(c).expression = "Math.floor(time * 2.6) % 2 ? 0 : 100;"; return c;
}
function pin(l, p) { l.setParentWithJump(p); return l; }
function selFrame(name, w, h, par, x, y, t0, t1, col, sw) { // Illustrator selection box from the portfolio site
    var it = [], hs = 24, i, j; for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) if (i || j) it.push({ type: "rect", size: [hs, hs], at: [i * w / 2, j * h / 2] });
    return shp(name, { groups: [{ name: "handles", items: it, fill: "WHITE", stroke: col || "BLUE", sw: sw || 5 }, { name: "frame", type: "rect", size: [w, h], stroke: col || "BLUE", sw: sw || 5 }], pos: [x, y], parent: par, t0: t0, t1: t1 });
}
function raysAt(name, x, y, n, r0, r1, t, col, o) { o = o || {}; var r = shp("FX_" + name, { items: burst(n, r0, r1, o.rot || 0.26), trim: 1, stroke: col, sw: o.sw || 7, pos: [x, y], t0: t, t1: t + 0.5, parent: o.parent }); draw(r, t, 0.2); undraw(r, t + 0.2, 0.2); return r; }
function flatRing(name, x, y, t, w0, w1, k, col, sw) { var l = shp("FX_" + name, { type: "ell", size: [w0, w0 * k], stroke: col, sw: sw || 6, pos: [x, y], t0: t, t1: t + 0.62, mb: false }); kf(pEllSize(l), [[t, [w0, w0 * k]], [t + 0.6, [w1, w1 * k], "out"]]); kf(OP(l), [[t, 90], [t + 0.6, 0, "soft"]]); return l; }
// the eye, all drawn flat: lids, iris, ink pupil in the middle, one small light. pEllSize(e.iris, 2) opens the pupil. open: [[t, 0..1, ease]], look: [[t, dx, ease]]
function eye(x, y, w, h, t0, t1, open, look, o) {
    o = o || {}; var R = nul("EL_EyeRig" + (++WN), CAM); place(R, x, y); span(R, t0, t1); function lid(k) { var q = Math.max(k, 0.004) * h * 0.66; return mkShape({ v: [[-w / 2, 0], [w / 2, 0]], o: [[w * 0.17, -q], [-w * 0.17, q]], i: [[w * 0.17, q], [-w * 0.17, -q]], closed: true }); }
    var ks = [], i; for (i = 0; i < open.length; i++) ks.push([open[i][0], lid(open[i][1]), open[i][2]]);
    function lp(nm, d) { d.items = [poly([[0, 0], [1, 1]], true)]; d.parent = R; d.t0 = t0; d.t1 = t1; var l = shp(nm, d); kf(pPath(l), ks); return l; }
    var wh = lp("EL_EyeWhite", { fill: "WHITE" }), ir = shp("EL_Iris", { groups: [{ name: "light", type: "ell", size: [h * 0.105, h * 0.105], at: [h * 0.105, -h * 0.11], fill: "WHITE" }, { name: "pupil", type: "ell", size: [h * 0.38, h * 0.38], fill: "INK" }, { name: "iris", type: "ell", size: [h * 0.84, h * 0.84], fill: o.iris || "BLUE" }], parent: R, t0: t0, t1: t1 }); kf(PX(ir), look);
    var ma = lp("MAT_EyeA", { fill: "WHITE" }); ir.setTrackMatte(ma, TrackMatteType.ALPHA);
    var ln = lp("EL_EyeLids", { stroke: "INK", sw: o.sw || 16 }); return { rig: R, iris: ir, lids: ln, white: wh };
}

// ===== the film inside itself: one comp with the finished scenes, so cards and screens always show real frames =====
var FILM = null, FN = 0;
function film() {
    if (FILM) return FILM; var sv = [C, WORLD, CAM], i, l, b; newComp("FILM_so_far", "02_NESTED"); FILM = C; WORLD.remove(); CAM.remove(); FILM.bgColor = [0, 0, 0];
    for (i = 0; i < CFG.BGS.length; i++) { b = CFG.BGS[i]; l = FILM.layers.add(BG[b[0]]); l.inPoint = b[1]; l.outPoint = Math.min(DUR, b[2]); l.collapseTransformation = true; }
    for (i = 0; i < SCN.length; i++) { l = FILM.layers.add(SCN[i].comp); l.inPoint = Math.max(0, SCN[i].t0); l.outPoint = SCN[i].t1; l.collapseTransformation = !SCN[i].rig; if (!SCN[i].rig) { var p = l.property("ADBE Transform Group").property("ADBE Position"); p.setValue([p.value[0], p.value[1] + 70 * K]); } }
    C = sv[0]; WORLD = sv[1]; CAM = sv[2]; return FILM;
}
// a real frame of this film as a rounded card. ft: film time (number) or an expression string
function still(name, ft, o) {
    var f = film(), h = o.w * 16 / 9, R = nul("EL_Frame_" + name, o.parent || CAM); place(R, o.pos[0], o.pos[1]); if (o.rot) RO(R).setValue(o.rot); span(R, o.t0, o.t1);
    if (o.line) shp("SHD_" + name, { groups: [{ name: "edge", type: "rect", size: [o.w + 10, h + 10], round: (o.round || 30) + 5, stroke: o.line, sw: 5, fill: "INK" }], parent: R, t0: o.t0, t1: o.t1 });
    var l = C.layers.add(f); l.name = "IN_Film_" + name; l.timeRemapEnabled = true; l.property("ADBE Time Remapping").expression = String(ft); AN(l).setValue([f.width / 2, f.height / 2]); adopt(l, { parent: R, t0: o.t0, t1: o.t1, mb: false }); SC(l).setValue([o.w / f.width * 100, o.w / f.width * 100]);
    var m = shp("MAT_" + name, { type: "rect", size: [o.w, h], round: o.round || 30, fill: "WHITE", parent: R, t0: o.t0, t1: o.t1, mb: false }); l.setTrackMatte(m, TrackMatteType.ALPHA); return R;
}
function pop(l, t, d) { punch(l, t, 0, 12, d || 0.34); return l; }
function panel(name, w, h, o) { // white card with ink outline and a hard ink shadow, like the prompt bar
    o.groups = [{ name: "card", type: "rect", size: [w, h], round: o.round || 48, fill: o.fill || "WHITE", stroke: o.line || "INK", sw: o.sw || 5 }, { name: "shadow", type: "rect", size: [w, h], round: o.round || 48, fill: o.shade || "INK", gpos: [0, o.drop != null ? o.drop : 12] }]; return shp(name, o);
}

// ===== v3: the disc, the sideways camera, the kashida opener =====
// one large circle, crisp on one side and melting away on the other: the only background shape of the film. vx = slow sideways drift in px/s
var DISC = null;
function disc(color, x, y, size, op, o) {
    o = o || {}; if (!DISC) { DISC = app.project.importFile(new ImportOptions(new File(CFG.ROOT + "03_Design_Assets/disc.png"))); DISC.mainSource.alphaMode = AlphaMode.STRAIGHT; DISC.parentFolder = folder("05_ASSETS"); }
    var l = C.layers.add(DISC); l.name = "FX_Disc" + (++WN); setCol(l.property("ADBE Effect Parade").addProperty("ADBE Fill").property("ADBE Fill-0002"), color);
    o.pos = [x, y]; o.scale = size / 2400 * 100; o.op = op; adopt(l, o); if (o.vx) PX(l).expression = "value + (time - " + (o.t0 || 0).toFixed(2) + ") * " + o.vx + ";"; return l;
}
// sideways camera: the scene slides out and the next colour slides in beside it, covering the frame exactly at t. dir 1 = the camera goes right, -1 = left
function leave(t, dir, color, d) {
    d = d || 0.28; var k = dir > 0 ? 1 : -1; shp("FX_Pan", { items: [poly([[-560 * k, -1150], [900 * k, -1150], [900 * k, 1150], [-700 * k, 1150]], true)], fill: color, pos: [540 + 1080 * k, 960], t0: t - d - 0.02, t1: t + 0.06 }); kf(PX(CAM), [[t - d, 540], [t, 540 - 1080 * k, "inn"]]);
}
function enter(t, dir, dx, d) { kf(PX(CAM), [[t, 540 + dir * (dx || 420)], [t + (d || 0.5), 540, "out"]]); }
// opens a kashida from its middle to both sides
function pull(l, t0, t1, k, ez) { kf(pK(l), [[t0, 0], [t1, k, ez || "soft"]]); return l; }
// a null whose children keep scene coordinates; scale / rotate / slide it around x,y
function rigAt(name, x, y, t0, t1, par) { var r = nul(name, par || CAM); AN(r).setValue([x, y]); place(r, x, y); span(r, t0, t1); return r; }
function centerLineAt(words, x, y, o) { o.mid = true; return line(words, x, y, o); }
