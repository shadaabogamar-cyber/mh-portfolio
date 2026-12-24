// ===== 00_lib.jsx — build helpers (design space 1080x1920, scaled by CFG.K through the WORLD null) =====
var K = CFG.K, FPS = CFG.FPS, DUR = CFG.DUR;
var CW = Math.round(1080 * K), CH = Math.round(1920 * K);
var LOG = [];
function log(s) { LOG.push(s); }

function hex(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255, 1]; }
var PAL = { INK: hex(0x0B0B0D), PAPER: hex(0xF4F4F0), BLUE: hex(0x2340FF), LIME: hex(0xD4FF2E), WHITE: hex(0xFFFFFF), INK2: hex(0x1A1A1F) };
function usePal() { for (var k in (CFG.PAL || {})) PAL[k] = hex(parseInt(CFG.PAL[k], 16)); }   // film.json > palette wins over the defaults
usePal();
function colv(c) { return (typeof c == "string") ? PAL[c] : c; }
// named palette colours stay linked to 00_CTRL > PALETTE (change once, whole film follows)
function setCol(prop, c) {
    prop.setValue(colv(c));
    if (typeof c == "string" && CFG.LINK) prop.expression = 'comp("00_CTRL").layer("PALETTE").effect("' + c + '")(1)';
}

// ---------- easing: cubic-bezier presets -> AE temporal ease ----------
var EZ = {
    out:    [0.16, 1.00, 0.30, 1.00],   // strong ease-out: every entrance
    reveal: [0.10, 0.90, 0.20, 1.00],   // wipes / reveals
    whip:   [0.70, 0.00, 0.30, 1.00],   // whip / scene-to-scene moves
    inn:    [0.70, 0.00, 0.84, 0.00],   // exits
    expo:   [0.85, 0.00, 0.95, 0.25],   // iris / zoom-through before a cut
    soft:   [0.40, 0.00, 0.20, 1.00],   // gentle moves
    back:   [0.30, 1.55, 0.60, 1.00],   // single overshoot built into the curve
    settle: [0.33, 0.00, 0.20, 1.00],   // settle after an overshoot key
    antic:  [0.50, -0.45, 0.75, 0.30]   // anticipation dip before leaving
};
function dimsOf(prop) {
    var t = prop.propertyValueType;
    if (t == PropertyValueType.TwoD) return 2;
    if (t == PropertyValueType.ThreeD) return 3;
    return 1;
}
function isNum(prop) {
    var t = prop.propertyValueType;
    return t == PropertyValueType.OneD || t == PropertyValueType.TwoD || t == PropertyValueType.ThreeD;
}
// keys: [[time, value, ease], ...]  — ease names the curve of the segment ARRIVING at that key ("lin", "hold" or an EZ name)
function kf(prop, keys) {
    var i, n = keys.length, d;
    for (i = 0; i < n; i++) prop.setValueAtTime(keys[i][0], keys[i][1]);
    var dims = dimsOf(prop), num = isNum(prop);
    for (i = 0; i < n; i++) {
        var ki = prop.nearestKeyIndex(keys[i][0]);
        var nameIn = (i > 0) ? (keys[i][2] || "out") : null;
        var nameOut = (i < n - 1) ? (keys[i + 1][2] || "out") : null;
        var eIn = [], eOut = [];
        var v = prop.keyValue(ki);
        for (d = 0; d < dims; d++) {
            var sIn = 0, fIn = 16.67, sOut = 0, fOut = 16.67, b, dv, dt, pv, nv;
            if (nameIn && EZ[nameIn]) {
                b = EZ[nameIn]; fIn = Math.max(0.1, (1 - b[2]) * 100);
                if (num) {
                    pv = prop.keyValue(prop.nearestKeyIndex(keys[i - 1][0]));
                    dv = (dims == 1) ? (v - pv) : (v[d] - pv[d]); dt = keys[i][0] - keys[i - 1][0];
                    sIn = ((1 - b[3]) / Math.max(0.001, 1 - b[2])) * dv / dt;
                }
            }
            if (nameOut && EZ[nameOut]) {
                b = EZ[nameOut]; fOut = Math.max(0.1, b[0] * 100);
                if (num) {
                    nv = prop.keyValue(prop.nearestKeyIndex(keys[i + 1][0]));
                    dv = (dims == 1) ? (nv - v) : (nv[d] - v[d]); dt = keys[i + 1][0] - keys[i][0];
                    sOut = (b[1] / Math.max(0.001, b[0])) * dv / dt;
                }
            }
            eIn.push(new KeyframeEase(sIn, fIn)); eOut.push(new KeyframeEase(sOut, fOut));
        }
        try { prop.setTemporalEaseAtKey(ki, eIn, eOut); } catch (e) { log("ease fail " + prop.name + " " + e.toString()); }
        var tIn = (nameIn == "lin") ? KeyframeInterpolationType.LINEAR : (nameIn == "hold") ? KeyframeInterpolationType.HOLD : KeyframeInterpolationType.BEZIER;
        var tOut = (nameOut == "lin") ? KeyframeInterpolationType.LINEAR : (nameOut == "hold") ? KeyframeInterpolationType.HOLD : KeyframeInterpolationType.BEZIER;
        if (nameIn == "lin" || nameIn == "hold" || nameOut == "lin" || nameOut == "hold") {
            try { prop.setInterpolationTypeAtKey(ki, tIn, tOut); } catch (e2) {}
        }
    }
}

// ---------- comps ----------
var C = null, WORLD = null, CAM = null, FOLD = {};
function folder(name) { if (!FOLD[name]) FOLD[name] = app.project.items.addFolder(name); return FOLD[name]; }
function TR(l) { return l.property("ADBE Transform Group"); }
function PX(l) { return TR(l).property("ADBE Position_0"); }
function PY(l) { return TR(l).property("ADBE Position_1"); }
function SC(l) { return TR(l).property("ADBE Scale"); }
function RO(l) { return TR(l).property("ADBE Rotate Z"); }
function OP(l) { return TR(l).property("ADBE Opacity"); }
function AN(l) { return TR(l).property("ADBE Anchor Point"); }
function sep(l) { TR(l).property("ADBE Position").dimensionsSeparated = true; }
function place(l, x, y) { PX(l).setValue(x); PY(l).setValue(y); }
function span(l, a, b) { l.inPoint = Math.max(0, a); l.outPoint = Math.min(DUR, b); }
function nul(name, parent) {
    var l = C.layers.addNull(DUR); l.name = name;
    AN(l).setValue([0, 0]); sep(l); place(l, 0, 0);
    if (parent) l.setParentWithJump(parent);
    return l;
}
function newComp(name, fold) {
    C = app.project.items.addComp(name, CW, CH, 1, DUR, FPS);
    C.parentFolder = folder(fold || "01_SCENES");
    C.motionBlur = true; C.shutterAngle = 180; C.shutterPhase = -90;
    C.motionBlurSamplesPerFrame = CFG.MB; C.motionBlurAdaptiveSampleLimit = Math.max(CFG.MB, 32);
    WORLD = nul("WORLD_scale"); SC(WORLD).setValue([K * 100, K * 100]);
    CAM = nul("CAM", WORLD); AN(CAM).setValue([540, 960]); place(CAM, 540, 960);
    return C;
}
function adopt(l, o) {
    sep(l);
    l.setParentWithJump(o.parent || CAM);
    place(l, o.pos ? o.pos[0] : 0, o.pos ? o.pos[1] : 0);
    if (o.rot != null) RO(l).setValue(o.rot);
    if (o.scale != null) SC(l).setValue([o.scale, o.scale]);
    if (o.op != null) OP(l).setValue(o.op);
    l.motionBlur = (o.mb !== false);
    span(l, (o.t0 != null) ? o.t0 : 0, (o.t1 != null) ? o.t1 : DUR);
}

// ---------- shape layers ----------
function VG(l, g) { return l.property("ADBE Root Vectors Group").property(g || 1).property("ADBE Vectors Group"); }
function GT(l, g) { return l.property("ADBE Root Vectors Group").property(g || 1).property("ADBE Vector Transform Group"); }
function zeros(n) { var a = [], i; for (i = 0; i < n; i++) a.push([0, 0]); return a; }
function mkShape(it) { var s = new Shape(); s.vertices = it.v; s.inTangents = it.i || zeros(it.v.length); s.outTangents = it.o || zeros(it.v.length); s.closed = !!it.closed; return s; }
function addGroup(l, g, gi) {
    var root = l.property("ADBE Root Vectors Group");
    var grp = root.addProperty("ADBE Vector Group"); grp.name = g.name || ("g" + gi);
    var items = g.items || [g], i, p, it;
    for (i = 0; i < items.length; i++) {
        it = items[i];
        if (it.type == "rect") {
            p = VG(l, gi).addProperty("ADBE Vector Shape - Rect");
            p.property("ADBE Vector Rect Size").setValue(it.size);
            if (it.round != null) p.property("ADBE Vector Rect Roundness").setValue(it.round);
            if (it.at) p.property("ADBE Vector Rect Position").setValue(it.at);
        } else if (it.type == "ell") {
            p = VG(l, gi).addProperty("ADBE Vector Shape - Ellipse");
            p.property("ADBE Vector Ellipse Size").setValue(it.size);
            if (it.at) p.property("ADBE Vector Ellipse Position").setValue(it.at);
        } else {
            p = VG(l, gi).addProperty("ADBE Vector Shape - Group");
            p.property("ADBE Vector Shape").setValue(mkShape(it));
        }
    }
    if (g.trim) { p = VG(l, gi).addProperty("ADBE Vector Filter - Trim"); if (g.trim == 2) p.property("ADBE Vector Trim Type").setValue(2); }
    if (g.stroke) {
        p = VG(l, gi).addProperty("ADBE Vector Graphic - Stroke");
        setCol(p.property("ADBE Vector Stroke Color"), g.stroke);
        p.property("ADBE Vector Stroke Width").setValue(g.sw || 4);
        p.property("ADBE Vector Stroke Line Cap").setValue(g.cap || 2);
        p.property("ADBE Vector Stroke Line Join").setValue(g.join || 2);
        if (g.strokeOp != null) p.property("ADBE Vector Stroke Opacity").setValue(g.strokeOp);
    }
    if (g.fill) {
        p = VG(l, gi).addProperty("ADBE Vector Graphic - Fill");
        setCol(p.property("ADBE Vector Fill Color"), g.fill);
        if (g.fillOp != null) p.property("ADBE Vector Fill Opacity").setValue(g.fillOp);
    }
    if (g.gpos) GT(l, gi).property("ADBE Vector Position").setValue(g.gpos);
    if (g.grot != null) GT(l, gi).property("ADBE Vector Rotation").setValue(g.grot);
}
// d: one group, or {groups:[...]} — plus pos, t0, t1, parent, rot, scale, op
function shp(name, d) {
    var l = C.layers.addShape(); l.name = name;
    var gs = d.groups || [d], i;
    for (i = 0; i < gs.length; i++) addGroup(l, gs[i], i + 1);
    adopt(l, d);
    return l;
}
function sub(l, mn, g, n) {           // n-th property with matchName mn inside group g
    var vg = VG(l, g), i, c = 0;
    for (i = 1; i <= vg.numProperties; i++) if (vg.property(i).matchName == mn) { c++; if (c == (n || 1)) return vg.property(i); }
    return null;
}
function pRectSize(l, g, n) { return sub(l, "ADBE Vector Shape - Rect", g, n).property("ADBE Vector Rect Size"); }
function pRectRound(l, g, n) { return sub(l, "ADBE Vector Shape - Rect", g, n).property("ADBE Vector Rect Roundness"); }
function pRectPos(l, g, n) { return sub(l, "ADBE Vector Shape - Rect", g, n).property("ADBE Vector Rect Position"); }
function pEllSize(l, g, n) { return sub(l, "ADBE Vector Shape - Ellipse", g, n).property("ADBE Vector Ellipse Size"); }
function pPath(l, g, n) { return sub(l, "ADBE Vector Shape - Group", g, n).property("ADBE Vector Shape"); }
function pFill(l, g) { return sub(l, "ADBE Vector Graphic - Fill", g).property("ADBE Vector Fill Color"); }
function pFillOp(l, g) { return sub(l, "ADBE Vector Graphic - Fill", g).property("ADBE Vector Fill Opacity"); }
function pStroke(l, g) { return sub(l, "ADBE Vector Graphic - Stroke", g).property("ADBE Vector Stroke Color"); }
function pSW(l, g) { return sub(l, "ADBE Vector Graphic - Stroke", g).property("ADBE Vector Stroke Width"); }
function pStrokeOp(l, g) { return sub(l, "ADBE Vector Graphic - Stroke", g).property("ADBE Vector Stroke Opacity"); }
function pTrimS(l, g) { return sub(l, "ADBE Vector Filter - Trim", g).property("ADBE Vector Trim Start"); }
function pTrimE(l, g) { return sub(l, "ADBE Vector Filter - Trim", g).property("ADBE Vector Trim End"); }
function pTrimO(l, g) { return sub(l, "ADBE Vector Filter - Trim", g).property("ADBE Vector Trim Offset"); }
function pGOp(l, g) { return GT(l, g).property("ADBE Vector Group Opacity"); }
function pGPos(l, g) { return GT(l, g).property("ADBE Vector Position"); }
function pGScale(l, g) { return GT(l, g).property("ADBE Vector Scale"); }
function pGRot(l, g) { return GT(l, g).property("ADBE Vector Rotation"); }

// the hero: 4-point AI spark with concave sides
function sparkItem(r, cx, cy) {
    cx = cx || 0; cy = cy || 0; var k = r * 0.74;
    return { type: "path", closed: true,
        v: [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]],
        i: [[0, k], [-k, 0], [0, -k], [k, 0]],
        o: [[0, k], [-k, 0], [0, -k], [k, 0]] };
}
function spark(name, r, color, o) { o = o || {}; o.items = [sparkItem(r)]; o.fill = color; return shp(name, o); }
function circ(d) { return { type: "ell", size: [d, d] }; }
function lineItem(x1, y1, x2, y2) { return { type: "path", v: [[x1, y1], [x2, y2]] }; }
function poly(v, closed) { return { type: "path", v: v, closed: !!closed }; }

// ---------- text ----------
// o.font: "B" (Thmanyah Sans Bold) | "L" (Thmanyah Sans Light) | "S" (Thmanyah Serif Display Bold, accent words only); anchor: "c" = centre on baseline, "r"/"l" = right/left on baseline, "m" = true middle
function txt(str, o) {
    var l = C.layers.addText(str); l.name = (o.name || ("TXT_" + str));
    var p = l.property("ADBE Text Properties").property("ADBE Text Document");
    var d = p.value;
    d.resetCharStyle(); d.resetParagraphStyle();
    d.font = ({ K: CFG.FK, E: CFG.FE, L: CFG.FL, S: CFG.FS })[o.font] || CFG.FB; d.fontSize = o.size || 100;
    d.applyFill = true; d.applyStroke = false; d.fillColor = colv(o.color || "PAPER").slice(0, 3);
    d.tracking = 0;
    d.justification = ParagraphJustification.CENTER_JUSTIFY;
    try { d.direction = o.ltr ? ParagraphDirection.DIRECTION_LEFT_TO_RIGHT : ParagraphDirection.DIRECTION_RIGHT_TO_LEFT; } catch (e) {}
    p.setValue(d); if (p.value.font != d.font) log("font " + d.font + " missing, got " + p.value.font);
    var r = l.sourceRectAtTime(0, false), a = o.anchor || "c";
    if (a == "m") AN(l).setValue([r.left + r.width / 2, r.top + r.height / 2]);
    else if (a == "r") AN(l).setValue([r.left + r.width, 0]);
    else if (a == "l") AN(l).setValue([r.left, 0]);
    else AN(l).setValue([r.left + r.width / 2, 0]);
    RECT[l.id] = r; TXTS.push([l, r.width, C.name]);
    adopt(l, o);
    return l;
}
var TXTS = [];   // every text layer with the width it was measured at; 99_master checks them again at the end
var FN_E = 0, RECT = {};   // text bounds measured at creation (sourceRectAtTime is unreliable outside the layer span)
function TW(l) { return RECT[l.id].width; }
function TH(l) { return RECT[l.id].height; }
// lays a line of separately animated words right-to-left, centred on cx; returns layers in reading order
function rtlLine(words, cx, y, o) {
    o = o || {}; var ls = [], ws = [], tot = 0, i, gap = (o.gap != null) ? o.gap : (words[0].size || o.size || 100) * 0.26;
    for (i = 0; i < words.length; i++) {
        var wo = { font: words[i].font || o.font, size: words[i].size || o.size, color: words[i].color || o.color, anchor: "c", t0: o.t0, t1: o.t1, parent: o.parent };
        var l = txt(words[i].s, wo); ls.push(l); ws.push(TW(l)); tot += ws[i];
    }
    tot += gap * (words.length - 1);
    var x = cx + tot / 2;
    for (i = 0; i < ls.length; i++) { place(ls[i], x - ws[i] / 2, y); x -= ws[i] + gap; }
    return ls;
}

// ---------- reusable motion systems (each with its own weight) ----------
function fadeIn(l, t, d) { kf(OP(l), [[t, 0], [t + (d || 0.12), 100, "lin"]]); }
function fadeOut(l, t, d) { var v = OP(l).valueAtTime(t, false); kf(OP(l), [[t, v], [t + (d || 0.12), 0, "lin"]]); l.outPoint = Math.min(DUR, t + (d || 0.12) + 0.02); }
// rise from below, settles hard
function rise(l, t, dy, d) { var y = PY(l).value; d = d || 0.3; kf(PY(l), [[t, y + (dy || 46)], [t + d, y, "out"]]); fadeIn(l, t, d * 0.4); if (l.inPoint < t) l.inPoint = t; }
// slide in along x (dx>0 = from the right, the Arabic reading side)
function slide(l, t, dx, d) { var x = PX(l).value; d = d || 0.32; kf(PX(l), [[t, x + dx], [t + d, x, "out"]]); fadeIn(l, t, d * 0.35); if (l.inPoint < t) l.inPoint = t; }
// scale punch with one controlled overshoot
function punch(l, t, from, over, d) {
    var s = SC(l).value[0]; d = d || 0.34; from = (from != null) ? from : 0; over = (over != null) ? over : 8;
    kf(SC(l), [[t, [s * from / 100, s * from / 100]], [t + d * 0.5, [s * (100 + over) / 100, s * (100 + over) / 100], "out"], [t + d, [s, s], "settle"]]);
    if (from > 0) fadeIn(l, t, d * 0.3);
    if (l.inPoint < t) l.inPoint = t;
}
// exit: shrink + fade, fast
function exitS(l, t, d, to) { var s = SC(l).valueAtTime(t, false)[0]; d = d || 0.16; to = (to != null) ? to : 0; kf(SC(l), [[t, [s, s]], [t + d, [s * to / 100, s * to / 100], "inn"]]); l.outPoint = Math.min(DUR, t + d); }
function exitY(l, t, dy, d) { var y = PY(l).valueAtTime(t, false); d = d || 0.16; kf(PY(l), [[t, y], [t + d, y + dy, "inn"]]); fadeOut(l, t + d * 0.4, d * 0.6); }
// text revealed from behind a fixed edge (track matte), rising from its baseline
function maskUp(l, t, d, pad) {
    var r = RECT[l.id], y = PY(l).value, x = PX(l).value; d = d || 0.36; pad = pad || 0;
    var a = AN(l).value;
    var m = shp("MAT_" + l.name, { type: "rect", size: [r.width + 60, r.height + 40 + pad], fill: "PAPER",
        pos: [x + (r.left + r.width / 2 - a[0]), y + (r.top + r.height / 2 - a[1]) - pad / 2], t0: t, t1: l.outPoint, parent: l.parent, mb: false });
    m.moveBefore(l);
    l.setTrackMatte(m, TrackMatteType.ALPHA);
    kf(PY(l), [[t, y + r.height + 30], [t + d, y, "reveal"]]);
    if (l.inPoint < t) l.inPoint = t;
    return m;
}
// draw a stroke on
function draw(l, t, d, g, ez) { kf(pTrimE(l, g), [[t, 0], [t + (d || 0.3), 100, ez || "out"]]); if (l.inPoint < t) l.inPoint = t; }
function undraw(l, t, d, g) { kf(pTrimS(l, g), [[t, 0], [t + (d || 0.2), 100, "inn"]]); l.outPoint = Math.min(DUR, t + (d || 0.2)); }
// slow breathing float, no keyframes (reusable expression system)
function floatY(l, amp, per, ph) { PY(l).expression = "value + Math.sin((time/" + (per || 3.2) + " + " + (ph || 0) + ")*2*Math.PI)*" + (amp || 8) + ";"; }
function spin(l, dps) { RO(l).expression = "value + time*" + dps + ";"; }

// soft background blob (white radial PNG tinted by Fill)
var BLOB = null;
function blob(name, color, x, y, size, op, drift) {
    if (!BLOB) { BLOB = app.project.importFile(new ImportOptions(new File(CFG.ROOT + "03_Design_Assets/blob.png"))); BLOB.parentFolder = folder("05_ASSETS"); }
    var l = C.layers.add(BLOB); l.name = name;
    var f = l.property("ADBE Effect Parade").addProperty("ADBE Fill");
    setCol(f.property("ADBE Fill-0002"), color);
    adopt(l, { pos: [x, y], scale: size / 1024 * 100, op: op, mb: false });
    if (drift) {
        PX(l).expression = "value + Math.sin(time*" + (0.11 + drift * 0.013) + "+" + drift + ")*" + (60 + drift * 9) + ";";
        PY(l).expression = "value + Math.cos(time*" + (0.09 + drift * 0.011) + "+" + drift * 2 + ")*" + (80 + drift * 7) + ";";
    }
    return l;
}

// ---------- extras ----------
EZ.curveA = [0.357, 0, 0.571, 1];
function cursorItem(s) { s = s || 1; var v = [[0, 0], [0, 62], [16, 48], [28, 75], [41, 69], [29, 43], [50, 42]], i, o = []; for (i = 0; i < v.length; i++) o.push([v[i][0] * s, v[i][1] * s]); return poly(o, true); }
function checkItem(s) { s = s || 1; return poly([[-30 * s, 2 * s], [-9 * s, 24 * s], [32 * s, -22 * s]]); }
function ripple(name, x, y, t, d0, d1, color, par, sw) {
    var l = shp(name, { type: "ell", size: [d0, d0], stroke: color, sw: sw || 4, pos: [x, y], t0: t, t1: t + 0.5, parent: par, mb: false });
    kf(pEllSize(l), [[t, [d0, d0]], [t + 0.48, [d1, d1], "out"]]);
    kf(OP(l), [[t, 80], [t + 0.48, 0, "soft"]]);
    return l;
}
function typeOn(l, t0, t1) {
    var p = l.property("ADBE Text Properties").property("ADBE Text Document"), s = p.value.text, n = s.length, i, d;
    for (i = 0; i <= n; i++) { d = p.value; d.text = s.substr(0, i); p.setValueAtTime(t0 + (t1 - t0) * i / n, d); }
}
function rightJust(l) {
    var p = l.property("ADBE Text Properties").property("ADBE Text Document"), d = p.value;
    d.justification = ParagraphJustification.LEFT_JUSTIFY; p.setValue(d); AN(l).setValue([0, 0]);
}
function slider(l, name, v) { var e = l.property("ADBE Effect Parade").addProperty("ADBE Slider Control"); e.name = name; l.property("ADBE Effect Parade").property(name).property(1).setValue(v || 0); }
function SL(l, name) { return l.property("ADBE Effect Parade").property(name).property(1); }
function burst(n, r0, r1, rot) { var a = [], i, t; for (i = 0; i < n; i++) { t = (rot || 0) + i * 2 * Math.PI / n; a.push(lineItem(Math.cos(t) * r0, Math.sin(t) * r0, Math.cos(t) * r1, Math.sin(t) * r1)); } return a; }

// ===== 3D stage: only the picture tilts, the headline stays flat and centred =====
function PZ(l) { return TR(l).property("ADBE Position_2"); }
function RX(l) { return TR(l).property("ADBE Rotate X"); }
function RY(l) { return TR(l).property("ADBE Rotate Y"); }
// call after every layer of the scene is keyed. x,y = pivot; skip = regex of graphics that stay flat. Pair with SCN flag rig:true
function stage3D(x, y, skip) {
    WORLD.threeDLayer = true; SC(WORLD).setValue([K * 100, K * 100, K * 100]); PY(WORLD).setValue(70 * K); CAM.threeDLayer = true;   // 70 = optical centre, done here because the comp is not collapsed
    var R = nul("RIG_Stage", CAM), i, j, l, p, hit; R.threeDLayer = true; AN(R).setValue([x, y, 0]); place(R, x, y);
    for (i = 1; i <= C.numLayers; i++) {
        l = C.layer(i); if (l.index == R.index || l.index == CAM.index || l.index == WORLD.index) continue;
        p = l; while (p.parent && p.parent.index != CAM.index) p = p.parent;      // top ancestor under CAM
        if (!p.parent || p.index == R.index || /^(TXT|KSH|MAT)/.test(p.name) || /^FX_PenPoint/.test(l.name) || (skip && skip.test(p.name))) continue;
        l.threeDLayer = true; if (p.index == l.index) { l.setParentWithJump(R); PZ(l).setValue(-(C.numLayers - l.index) * 0.1); } else PZ(l).setValue(-0.5);   // hair-thin steps: no two layers share a plane, so nothing flickers
    }
    R.moveToEnd(); return R;
}

// ===== v2 layout system: right margin XR, left margin XL, headline on top, one visual stage below =====
var XR = 984, XL = 96, SW = 888;
EZ.linr = [0.3333, 0.3333, 0.6667, 0.6667];   // true linear written as bezier
EZ.kash = [0.62, 0, 0.12, 1];        // the stretch: slow start, long soft landing
var KN = 0, WN = 0;
// Kashida word, built the way a lettering artist does it: the word is converted to outlines, the two letters around the
// joint are welded into ONE path, and the stretch is a single clean bowl with just two points in its middle
// (one on the top edge, one on the bottom edge, both with horizontal handles). One slider ("Kashida", px) opens it.
// o: size, color, pos (right edge on baseline; or centre when o.center), maxK
// WELD: contour points kept on each side of the joint. R = right letter [first (bottom), last (top)], L = left letter [first (top), last (bottom)]; smooth = end flows on from a curve
var WELD = {
    alkull:   { R: [3, 18],  L: [4, 2],  sT: 1, sB: 1 },   // كـــل
    lahza:    { R: [15, 10], L: [4, 2],  sT: 1, sB: 1 },   // ظـــة
    ikhtasar: { R: [8, 4],   L: [8, 6],  sT: 1, sB: 1 },   // صـــر
    // film words arrive from film.json (gly.py measures their joints)
    sanawat:  { R: [3, 12],  L: [3, 11], sT: 0, sB: 0 },   // نـــو
    jamie:    { R: [3, 12],  L: [13, 9], sT: 0, sB: 1 },   // يـــع
    farq:     { R: [12, 7],  L: [8, 6],  sT: 1, sB: 1 },   // فـــر
    khibra:     { R: [3, 12],  L: [8, 6],  sT: 1, sB: 1 },            // بـــر
    mukhtalifa: { R: [12, 7],  L: [4, 2],  sT: 1, sB: 1 },            // فـــة
    fikra:      { R: [4, 17],  L: [8, 6],  sT: 1, sB: 1 },            // كـــر
    takwin:     { R: [4, 17],  L: [3, 11], sT: 0, sB: 0 },            // كـــو
    haraka:     { R: [20, 15], L: [8, 6],  sT: 1, sB: 1, sR: 1 },     // حـــر
    sawt:       { R: [8, 4],   L: [3, 11], sT: 0, sB: 0 },            // صـــو
    tanfith:    { R: [3, 12],  L: [9, 7],  sT: 1, sB: 1 }             // يـــذ
};
for (var wk in WELD_X) WELD[wk] = WELD_X[wk];
var PLAIN = {};
function kash(key, font, o) {
    if (!GLY[key + "_" + font] || !WELD[key]) {   // this font has no joint the weld can use: show the plain word, unstretched
        log("NO KASHIDA for " + key + " in this font: plain word used"); var pw = txt(CFG.KTXT[key], { font: "S", size: o.size, color: o.color, anchor: o.center ? "c" : "r", pos: o.pos, t0: o.t0, t1: o.t1, parent: o.parent, name: "KSH_" + key + "_" + (++KN) }), pr = RECT[pw.id];
        RECT[pw.id] = { left: pr.left, top: pr.top, width: pr.width, height: pr.height, w0: pr.width }; PLAIN[pw.name] = 1; slider(pw, "Kashida", 0); return pw;
    }
    var G = GLY[key + "_" + font], WD = WELD[key], q = o.size / 200, ADV = 43.64, T = null, i, j, n, name = "KSH_" + key + "_" + (++KN);
    for (i = 0; i < G.length; i++) if (G[i].n == 0x640) T = G[i].p[0];
    var tl = 999, yt = 0; for (i = 0; i < T.v.length; i++) { tl = Math.min(tl, T.v[i][0]); yt = Math.min(yt, T.v[i][1]); }
    var minX = 999, maxX = -9999, minY = 999, maxY = -999, GL = [], rj = null, lj = null;
    function sc(a, dx) { var r = [], n; for (n = 0; n < a.length; n++) r.push([(a[n][0] + dx) * q, a[n][1] * q]); return r; }
    for (i = 0; i < G.length; i++) {
        if (G[i].n == 0x640) continue;
        var cx = 0; for (j = 0; j < G[i].p[0].v.length; j++) cx += G[i].p[0].v[j][0] / G[i].p[0].v.length;
        GL.push({ left: cx < tl, cx: cx, p: G[i].p });
    }
    for (i = 0; i < GL.length; i++) { if (GL[i].left) { if (!lj || GL[i].cx > lj.cx) lj = GL[i]; } else if (!rj || GL[i].cx < rj.cx) rj = GL[i]; }
    function cut(c, r, dx) { var v = sc(c.v, dx), a = sc(c.i, 0), b = sc(c.o, 0), k = r[0], out = { v: [], i: [], o: [] }; while (true) { out.v.push(v[k]); out.i.push(a[k]); out.o.push(b[k]); if (k == r[1]) break; k = (k + 1) % v.length; } return out; }
    var RC = cut(rj.p[0], WD.R, 0), LC = cut(lj.p[0], WD.L, ADV), items = [{ type: "path", closed: true, v: [[0, 0], [1, 0], [1, 1]] }], isLeft = [0];
    for (i = 0; i < GL.length; i++) for (j = 0; j < GL[i].p.length; j++) {
        var c = GL[i].p[j], dx = GL[i].left ? ADV : 0, v = sc(c.v, dx);
        for (n = 0; n < v.length; n++) { minX = Math.min(minX, v[n][0]); maxX = Math.max(maxX, v[n][0]); minY = Math.min(minY, v[n][1]); maxY = Math.max(maxY, v[n][1]); }
        if (j == 0 && (GL[i] === rj || GL[i] === lj)) continue;
        items.push({ type: "path", closed: true, v: v, i: sc(c.i, 0), o: sc(c.o, 0) }); isLeft.push(GL[i].left ? 1 : 0);
    }
    var l = C.layers.addShape(); l.name = name;
    addGroup(l, { name: "WORD (one welded shape)", items: items, fill: o.color }, 1);
    slider(l, "Kashida", 0);
    var w = maxX - minX, mid = o.center || o.mid;
    o.pos = o.center ? [o.pos[0] + w / 2 - maxX, o.pos[1]] : [o.pos[0] - maxX, o.pos[1]];
    adopt(l, o);
    function js(a) { var r = [], n; for (n = 0; n < a.length; n++) r.push("[" + a[n][0].toFixed(2) + "," + a[n][1].toFixed(2) + "]"); return "[" + r.join(",") + "]"; }
    KMID[l.id] = { m: (RC.v[0][0] + RC.v[RC.v.length - 1][0] + LC.v[0][0] + LC.v[LC.v.length - 1][0]) / 4, top: yt * q };
    var weld = 'var d = effect("Kashida")(1).value, sag = Math.min(d * 0.07, 4 + d * 0.03);\n' +
        '// right letter, then left letter (outline points left after the weld)\n' +
        'var Rv = ' + js(RC.v) + ', Ri = ' + js(RC.i) + ', Ro = ' + js(RC.o) + ';\nvar Lv = ' + js(LC.v) + ', Li = ' + js(LC.i) + ', Lo = ' + js(LC.o) + ';\n' +
        'var i, a = Rv.length - 1, b = Lv.length - 1;\nfor (i = 0; i <= b; i++) Lv[i] = [Lv[i][0] - d, Lv[i][1]];\n' +
        '// the two middle points of the kashida\nvar m = (Rv[0][0] + Rv[a][0] + Lv[0][0] + Lv[b][0]) / 4, top = [m, ' + (yt * q).toFixed(2) + ' + sag], bot = [m, sag];\n' +
        'function arc(p, c) { return [(c[0] - p[0]) / 3, (c[1] - p[1]) * 2 / 3]; }      // parabola: no second bend\n' +
        'function flow(h, g) { var n = Math.sqrt(g[0] * g[0] + g[1] * g[1]) || 1, k = Math.sqrt(h[0] * h[0] + h[1] * h[1]); return [-g[0] / n * k, -g[1] / n * k]; }   // letter curve runs straight into the arc\n' +
        'var rt = arc(Rv[a], top), lt = arc(Lv[0], top), lb = arc(Lv[b], bot), rb = arc(Rv[0], bot);\n' +
        'Ro[a] = rt; Ri[0] = rb; Li[0] = lt; Lo[b] = lb;\n' + (WD.sT ? 'Lo[0] = flow(Lo[0], lt);\n' : '') + (WD.sB ? 'Li[b] = flow(Li[b], lb);\n' : '') + (WD.sR ? 'Ro[0] = flow(Ro[0], rb);\n' : '') + (WD.sQ ? 'Ri[a] = flow(Ri[a], rt);\n' : '') +
        'createPath(Rv.concat([top], Lv, [bot]), Ri.concat([[-rt[0], 0]], Li, [[-lb[0], 0]]), Ro.concat([[-lt[0], 0]], Lo, [[-rb[0], 0]]), true);';
    var vg = VG(l, 1), np = 0;
    for (i = 1; i <= vg.numProperties; i++) if (vg.property(i).matchName == "ADBE Vector Shape - Group") {
        var pr = vg.property(i).property("ADBE Vector Shape");
        if (np == 0) { vg.property(i).name = "Welded letters + kashida"; pr.expression = weld; }
        else if (isLeft[np]) pr.expression = 'var d = effect("Kashida")(1).value, v = thisProperty.points(), i;\nfor (i = 0; i < v.length; i++) v[i] = [v[i][0] - d, v[i][1]];\ncreatePath(v, thisProperty.inTangents(), thisProperty.outTangents(), true);';
        if (pr.expressionError) log(name + " EXPR " + pr.expressionError);
        np++;
    }
    if (mid) PX(l).expression = 'value + effect("Kashida")(1) / 2;';
    var mk = o.maxK || 0;
    RECT[l.id] = { left: minX - mk, top: minY, width: w + mk * (mid ? 1.6 : 1), height: maxY - minY + mk * 0.04, w0: w };
    return l;
}
var KMID = {};
// the hand behind the stretch: the two real middle points of the kashida shown as pen-tool anchors, handles opening with it
function penPoints(k, t0, t1, c) {
    var M = KMID[k.id], i, s = 'thisComp.layer("' + k.name + '").effect("Kashida")(1).value', r = c.s || 22;
    for (i = 0; i < 2; i++) {
        var p = shp("FX_PenPoint" + (i + 1) + "_" + k.name, { groups: [{ name: "sq", type: "rect", size: [r, r], fill: c.fill, stroke: c.line, sw: 4 }, { name: "e1", type: "ell", size: [r * 0.6, r * 0.6], fill: c.line }, { name: "e2", type: "ell", size: [r * 0.6, r * 0.6], fill: c.line }, { name: "bar", items: [lineItem(-100, 0, 100, 0)], stroke: c.line, sw: 3 }], parent: k, pos: [0, 0], t0: t0, t1: t1 });
        PX(p).expression = M.m.toFixed(2) + " - " + s + " / 2;"; PY(p).expression = "var d = " + s + "; " + (i ? "0" : M.top.toFixed(2)) + " + Math.min(d * 0.07, 4 + d * 0.03);";
        pGPos(p, 2).expression = "[-" + s + " * 0.3, 0];"; pGPos(p, 3).expression = "[" + s + " * 0.3, 0];"; pGScale(p, 4).expression = "[Math.max(1, " + s + " * 0.3), 100];";
        fadeIn(p, t0, 0.12); fadeOut(p, t1 - 0.2, 0.18);
    }
}
function pK(l) { return SL(l, "Kashida"); }
// one line of separately timed words, right-aligned at x; a word may be {k:"key"} (kashida). Words to the left of a kashida follow its stretch.
// o.mid: the line stays centred on x: earlier words make room as each new word arrives, and a kashida opens to both sides
function line(words, x, y, o) {
    var ls = [], i, j, cur = x, kl = [], all = [], cum = [];
    for (i = 0; i < words.length; i++) {
        var w = words[i], size = w.size || o.size, l, wd, color = w.color || o.color, t1 = (w.t1 != null) ? w.t1 : o.t1, mt = null;
        if (w.k) { l = kash(w.k, w.font || "S", { size: size, color: color, pos: [cur, y], t0: w.t, t1: t1, parent: o.parent, maxK: w.maxK, mid: o.mid }); wd = RECT[l.id].w0; }
        else {
            l = txt(w.s, { font: w.font || o.font || "B", size: size, color: color, anchor: "r", pos: [cur, y], t0: w.t, t1: t1, parent: o.parent, name: "TXT" + (++WN) + "_" + w.s }); wd = TW(l);
        }
        l.motionBlur = true;
        if (w.m != "none") { if (w.m == "rise") rise(l, w.t, 34, 0.34); else mt = maskUp(l, w.t, 0.42, 34); }
        if (w.px) { var p = pixel(cur - wd - size * 0.2, y - size * 0.62, size * 0.15, w.px, w.t + 0.12, t1, o.parent); if (w.k) PX(p).expression = 'value - thisComp.layer("' + l.name + '").effect("Kashida")(1);'; ls.px = p; }
        if (w.k && !PLAIN[l.name]) kl.push([i, l.name]);
        cur -= wd; cum.push(x - cur); cur -= size * 0.27; ls.push(l); all.push([l, mt]);
    }
    ls.left = cur;
    // every word gives way to every kashida in the line: those to its right push it left; a centred line opens to both sides
    if (kl.length) for (i = 0; i < words.length; i++) {
        var ex = "value", em = "value", c, half = o.mid ? 0.5 : 0;
        for (j = 0; j < kl.length; j++) {
            c = half - (kl[j][0] < i ? 1 : 0); if (!c) continue;
            var term = ' + thisComp.layer("' + kl[j][1] + '").effect("Kashida")(1) * ' + c; ex += term; if (kl[j][0] != i) em += term;
        }
        if (ex != "value") PX(all[i][0]).expression = ex + ";"; if (em != "value" && all[i][1]) PX(all[i][1]).expression = em + ";";
    }
    if (o.mid) for (i = 0; i < words.length; i++) {
        var x0 = PX(all[i][0]).valueAtTime(0, true), keys = [[words[i].t, x0 + cum[i] / 2]], end = words[i].t, m0 = all[i][1] ? PX(all[i][1]).valueAtTime(0, true) : 0, mk = [[words[i].t, m0 + cum[i] / 2]];
        for (j = i + 1; j < words.length; j++) {
            var s = Math.max(end, words[j].t - 0.26); if (s > end + 0.01) { keys.push([s, x0 + cum[j - 1] / 2, "hold"]); mk.push([s, m0 + cum[j - 1] / 2, "hold"]); }
            end = Math.max(s + 0.2, words[j].t); keys.push([end, x0 + cum[j] / 2, "soft"]); mk.push([end, m0 + cum[j] / 2, "soft"]);
        }
        if (keys.length == 1) { PX(all[i][0]).setValue(keys[0][1]); if (all[i][1]) PX(all[i][1]).setValue(mk[0][1]); }
        else { kf(PX(all[i][0]), keys); if (all[i][1]) kf(PX(all[i][1]), mk); }
    }
    return ls;
}
function centerLine(words, y, o) { o.mid = true; return line(words, 540, y, o); }
// the small square that punctuates accent words on the site. pal: "L" lime/ink (paper) · "D" ink/lime (blue) · "B" blue/lime (ink)
function pixel(x, y, s, pal, t, t1, par) {
    var c = { L: ["LIME", "INK"], D: ["INK", "LIME"], B: ["BLUE", "LIME"] }[pal];
    var l = shp("EL_Pixel" + (++WN), { type: "rect", size: [s, s], fill: c[0], stroke: c[1], sw: 4, pos: [x, y], t0: t, t1: t1, parent: par });
    punch(l, t, 0, 12, 0.32); return l;
}
function card(name, x, y, w, h, o) { o = o || {}; o.groups = [{ name: "card", type: "rect", size: [w, h], round: o.round || 40, fill: o.fill || "WHITE", stroke: o.line || "INK", sw: 2.5, strokeOp: (o.lineOp != null) ? o.lineOp : 14 }]; o.pos = [x, y]; return shp(name, o); }
function out(ls, t, d) { var i; for (i = 0; i < ls.length; i++) fadeOut(ls[i], t + i * 0.006, d || 0.14); if (ls.px) fadeOut(ls.px, t, d || 0.12); }
function badge(str, x, y, t, t1, par) {          // numbered kicker: lime chip, ink outline, hard shadow
    var b = shp("EL_Badge" + str, { groups: [{ name: "chip", type: "rect", size: [104, 68], round: 18, fill: "LIME", stroke: "INK", sw: 4 }, { name: "shadow", type: "rect", size: [104, 68], round: 18, at: [6, 7], fill: "INK", stroke: "INK", sw: 4 }], pos: [x - 52, y], parent: par, t0: t, t1: t1 });
    punch(b, t, 0, 8, 0.34);
    var n = txt(str, { font: "B", size: 40, color: "INK", ltr: true, anchor: "m", pos: [0, 0], parent: b, t0: t, t1: t1, name: "IN_" + str }); return b;
}
// automatic layout check: any visible text overlapping other text or a graphic, or leaving the margins
function layoutCheck() {
    var i, a, b, t, n, rep = {}, res = [];
    function box(l, c) { var r = l.sourceRectAtTime(c.time, true), p = l.sourcePointToComp([r.left, r.top]), q = l.sourcePointToComp([r.left + r.width, r.top + r.height]); return [Math.min(p[0], q[0]) / K, Math.min(p[1], q[1]) / K, Math.max(p[0], q[0]) / K, Math.max(p[1], q[1]) / K]; }
    function kin(x, y) { var p = x.parent; while (p) { if (p == y) return true; p = p.parent; } p = y.parent; while (p) { if (p == x) return true; p = p.parent; } return false; }
    for (n = 0; n < SCN.length; n++) {
        if (SCN[n].flat) continue; var c = SCN[n].comp;
        for (t = SCN[n].t0 + 0.05; t < SCN[n].t1; t += 0.1) {
            c.time = t; var T = [], E = [];
            for (i = 1; i <= c.numLayers; i++) {
                var l = c.layer(i), nm = l.name.substr(0, 3); if (!(l.inPoint <= t && l.outPoint > t)) continue;
                if (nm != "TXT" && nm != "KSH" && nm != "EL_" && nm != "SH_" && nm != "IC_") continue;
                if (OP(l).valueAtTime(t, false) < 25 || SC(l).valueAtTime(t, false)[0] < 5) continue;
                var bx; try { bx = box(l, c); } catch (e) { continue; } if (bx[2] - bx[0] < 1) continue;
                ((nm == "TXT" || nm == "KSH") ? T : E).push([l, bx]);
            }
            for (a = 0; a < T.length; a++) {
                if (T[a][1][0] < 60 || T[a][1][2] > 1022) { var k0 = c.name + " MARGIN " + T[a][0].name; if (!rep[k0]) rep[k0] = [t, t]; rep[k0][1] = t; }
                var O = T.slice(a + 1).concat(E);
                for (b = 0; b < O.length; b++) {
                    if (kin(T[a][0], O[b][0])) continue; var p1 = T[a][1], p2 = O[b][1], ix = Math.min(p1[2], p2[2]) - Math.max(p1[0], p2[0]), iy = Math.min(p1[3], p2[3]) - Math.max(p1[1], p2[1]);
                    if (ix > 4 && iy > 4) { var k = c.name + " HIT " + T[a][0].name + " x " + O[b][0].name; if (!rep[k]) rep[k] = [t, t]; rep[k][1] = t; }
                }
            }
        }
    }
    for (var r in rep) res.push(r + "  " + rep[r][0].toFixed(2) + "-" + rep[r][1].toFixed(2));
    log("LAYOUT CHECK (" + res.length + ")\n" + res.join("\n"));
}
