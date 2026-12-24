// ===== S03 · 4.62–13.16 · one prompt line runs the shot. It starts as a macro with the camera travelling along the words; the loud lime shrinks into the calm disc; the flat word turns into the Blender word in place =====
(function () {
    newComp("S03_Commands"); var i, g, PL = item("03_Design_Assets/calm_plate.png"), q = function (v) { return v / 2; }, PY0 = 270;
    var cx = q(MG.title[0][0] + MG.title[1][0]) / 2, cy = q(MG.title[0][1] + MG.title[1][1]) / 2 - 70, tw = q(MG.title[1][0] - MG.title[0][0]), th = q(MG.title[0][1] - MG.title[1][1]);
    var dx = q(MG.disc[0][0]), dy = q(MG.disc[0][1]) - 70, dd = q(MG.disc[1][0] - MG.disc[0][0]) * 2;
    var d0 = disc("LIME", 760 - 70 * 2, 940, 1000, 85, { t0: 4.62, t1: 5.1 });
    pic("EL_CalmRoom", PL, { pos: [540, 890], w: 1080, t0: 5.2, t1: 9.96, mb: false });
    // loud: lime fills the frame. calm: it closes into one circle and melts into the gradient disc of the room
    var lo = shp("FX_Loud", { type: "ell", size: [dd, dd], fill: "LIME", pos: [540, 910], t0: 4.62, t1: 6.76, mb: false }), big = 2700 / dd * 100; kf(SC(lo), [[4.64, [0, 0]], [5.04, [big, big], "soft"], [5.84, [big, big], "hold"], [6.42, [100, 100], "whip"]]); kf(PX(lo), [[5.84, 540], [6.42, dx, "whip"]]); kf(PY(lo), [[5.84, 910], [6.42, dy, "whip"]]); kf(OP(lo), [[6.38, 100], [6.74, 0, "soft"]]);
    var gl = shot("B2_glass", 576, { t0: 9.80, t1: 13.16 }); fadeIn(gl, 9.80, 0.1);
    // --- the flat title. Scaling the way a designer sees it: the blue outline splits off the word and runs ahead in steps, the ink catches up, the last lines ring outwards
    var S1 = 36, S2 = 60, FW = tw + 76, FH = th + 86, fk = [[7.16, S1], [7.44, S1, "hold"], [7.64, S2, "out"], [8.34, S2, "hold"], [8.60, 100, "out"]];
    var RR = [[7.40, 0], [7.70, 3, "out"], [8.30, 3, "hold"], [8.66, -4, "out"], [9.26, -4, "hold"], [9.35, 0.8, "inn"], [9.50, 0, "settle"]];
    function wires(n, from, to, a, land, ring) { // n outlines between two sizes, one every 3 frames
        for (var w = 0; w < n; w++) {
            var it = [], z, v; for (z = 0; z < WIRE.length; z++) { v = []; for (var u = 0; u < WIRE[z].length; u++) v.push([WIRE[z][u][0] * tw, WIRE[z][u][1] * tw]); it.push(poly(v, true)); }
            var goal = from + (to - from) * (w + 1) / n, t = a + w * 0.05, l = shp("FX_Wire" + (++WN), { items: it, stroke: "BLUE", sw: 5, pos: [cx, cy], t0: t, t1: land + 0.5 });
            scaleKeys(l, [[t, from], [t + 0.17, goal, "out"], [land, goal, "hold"], [land + 0.44, to + ring * (w + 1), "out"]]); kf(OP(l), [[t, 0], [t + 0.05, 100, "lin"], [land + 0.06, 100, "hold"], [land + 0.44, 0, "soft"]]); kf(RO(l), RR);
        }
    }
    wires(3, S1, S2, 7.46, 7.70, 4.5); wires(4, S2, 100, 8.36, 8.66, 4.5);
    var R = nul("EL_TitleRig", CAM); place(R, cx, cy); span(R, 6.4, 9.94);
    var T = txt("عنوان", { font: "K", size: 300, color: "INK", pos: [0, 0], parent: R, t0: 6.58, t1: 9.92, name: "IN_Title" }), r = RECT[T.id], fs = tw / r.width; rightJust(T); SC(T).setValue([fs * 100, fs * 100]); place(T, (r.width / 2) * fs, -(r.top + r.height / 2) * fs);
    T.property("ADBE Text Properties").property("ADBE Text Document").expression = "var s = String(value.text || value), n = Math.floor(linear(time, 6.56, 7.02, 0, s.length) + 0.001); s.slice(0, Math.max(0, n));";
    scaleKeys(R, [[6.5, S1], [7.58, S1, "hold"], [7.66, S1 - 2, "soft"], [7.80, S2 + 3, "out"], [7.94, S2, "settle"], [8.52, S2, "hold"], [8.61, S2 - 4, "soft"], [8.77, 104, "out"], [8.93, 100, "settle"], [9.27, 100, "hold"], [9.35, 91, "inn"], [9.42, 102, "out"], [9.52, 100, "settle"]]); kf(RO(R), RR);
    // the corners run with the outline and keep their size; the tag counts the real growth
    var FR = nul("EL_FrameRig", CAM); place(FR, cx, cy); span(FR, 7.1, 9.4); kf(RO(FR), RR); slider(FR, "Size", S1); kf(SL(FR, "Size"), fk); var sx, sy, zx = 'thisComp.layer("EL_FrameRig").effect("Size")(1) / 100';
    for (sx = -1; sx < 2; sx += 2) for (sy = -1; sy < 2; sy += 2) { var hd = shp("EL_Handle" + (++WN), { type: "rect", size: [28, 28], round: 5, fill: "BLUE", parent: FR, pos: [0, 0], t0: 7.16, t1: 9.36 }); PX(hd).expression = zx + " * " + (sx * FW / 2).toFixed(1) + ";"; PY(hd).expression = zx + " * " + (sy * FH / 2).toFixed(1) + ";"; fadeIn(hd, 7.16, 0.1); fadeOut(hd, 9.24, 0.1); }
    var tg = shp("EL_ScaleTag", { groups: [{ name: "arrows", items: [poly([[-82, 13], [-56, -13]]), poly([[-72, -13], [-56, -13], [-56, 3]]), poly([[-66, 13], [-82, 13], [-82, -3]])], stroke: "WHITE", sw: 6 }, { name: "pill", type: "rect", size: [226, 76], round: 38, fill: "BLUE" }], parent: FR, pos: [0, 0], t0: 7.40, t1: 9.36 });
    PX(tg).expression = zx + " * " + (FW / 2).toFixed(1) + " - 113;"; PY(tg).expression = zx + " * " + (FH / 2).toFixed(1) + " + 82;"; pop(tg, 7.42); fadeOut(tg, 9.24, 0.1);
    var tn = txt("300%", { font: "E", size: 46, color: "WHITE", ltr: true, anchor: "m", pos: [32, 0], parent: tg, t0: 7.40, t1: 9.36, name: "IN_ScaleValue" }); tn.motionBlur = false; tn.property("ADBE Text Properties").property("ADBE Text Document").expression = 'Math.round(thisComp.layer("EL_FrameRig").effect("Size")(1) / ' + S1 + ' * 100) + "%";';
    var cu = obj("cursor", { t0: 7.0, t1: 9.5, w: 280, pos: [0, 0], ph: 0.9 }); function tip(s) { return [cx - FW / 2 * s + 60, cy + FH / 2 * s + 84]; } var p1 = tip(S1 / 100), p2 = tip(S2 / 100), p3 = tip(1);
    kf(PX(cu), [[7.0, 700], [7.30, p1[0], "out"], [7.44, p1[0], "hold"], [7.64, p2[0], "out"], [8.34, p2[0], "hold"], [8.60, p3[0], "out"], [9.28, p3[0], "hold"], [9.48, -260, "inn"]]); kf(PY(cu), [[7.0, 1660], [7.30, p1[1], "out"], [7.44, p1[1], "hold"], [7.64, p2[1], "out"], [8.34, p2[1], "hold"], [8.60, p3[1], "out"], [9.28, p3[1], "hold"], [9.48, 1500, "inn"]]);
    // --- flat lime pixel lands on the alef and is handed over to the 3D cube
    var px0 = q(MG.cube[0][0] + MG.cube[1][0]) / 2, py0 = q(MG.cube[0][1] + MG.cube[1][1]) / 2 - 70, ps = q(MG.cube[1][0] - MG.cube[0][0]);
    var px = shp("EL_Pixel", { type: "rect", size: [ps, ps], round: 6, fill: "LIME", pos: [px0, py0], t0: 9.44, t1: 9.90 }); kf(PY(px), [[9.44, -160], [9.63, py0, "inn"], [9.71, py0 - 44, "out"], [9.79, py0, "inn"]]); kf(RO(px), [[9.44, -90], [9.63, 0, "linr"]]); scaleKeys(px, [[9.61, 100], [9.655, [120, 78], "soft"], [9.74, [97, 104], "soft"], [9.82, 100, "soft"]]);
    // --- the prompt line, born from the closed eyelid: macro first, then it docks on top
    var PB = nul("EL_PromptRig", CAM), Z = 168; place(PB, 540, 910); span(PB, 4.62, 13.16);
    kf(PX(PB), [[4.62, 540], [5.02, 262, "whip"], [5.76, 900, "soft"], [5.86, 916, "linr"], [6.26, 540, "whip"]]); kf(PY(PB), [[5.86, 910], [6.26, PY0, "whip"], [12.98, PY0, "hold"], [13.14, 1040, "expo"]]); scaleKeys(PB, [[4.62, 111], [5.02, Z, "whip"], [5.86, Z, "hold"], [6.26, 100, "whip"], [12.90, 100, "hold"], [13.0, 94, "soft"], [13.14, 60, "inn"]]); kf(RO(PB), [[4.62, 0], [5.02, -4, "whip"], [5.86, 2, "soft"], [6.26, 0, "whip"]]);
    var bar = shp("EL_Prompt", { groups: [{ name: "bar", type: "rect", size: [720, 16], round: 8, fill: "INK", stroke: "INK", sw: 5 }, { name: "shadow", type: "rect", size: [720, 16], round: 8, fill: "INK", gpos: [0, 0] }], parent: PB, pos: [0, 0], t0: 4.62, t1: 13.16 });
    for (g = 1; g <= 2; g++) { kf(pRectSize(bar, g), [[4.66, [720, 16]], [4.98, [880, 156], "out"]]); kf(pRectRound(bar, g), [[4.66, 8], [4.98, 78, "out"]]); } kf(pFill(bar, 1), [[4.70, PAL.INK], [4.86, PAL.WHITE, "lin"]]); kf(pGPos(bar, 2), [[4.80, [0, 0]], [5.02, [0, 11], "out"]]);
    var bu = obj("mark", { parent: PB, pos: [352, 0], t0: 4.86, t1: 13.16, w: 190 }), bs = SC(bu).value[0]; kf(SC(bu), [[4.86, [0, 0]], [5.06, [bs * 1.15, bs * 1.15], "out"], [5.22, [bs, bs], "settle"]]);
    var bt = shp("EL_Send", { groups: [{ name: "arrow", items: [poly([[0, 24], [0, -24]]), poly([[-20, -4], [0, -25], [20, -4]])], stroke: "INK", sw: 9 }, { name: "disc", type: "ell", size: [112, 112], fill: "LIME" }], parent: PB, pos: [-362, 0], t0: 4.9, t1: 13.16 });
    var press = [5.80, 6.98, 7.44, 8.30, 9.33, 10.14, 11.02, 13.0], bk = [[4.9, [0, 0]], [5.14, [100, 100], "back"]]; for (i = 0; i < press.length; i++) { bk.push([press[i] - 0.04, [100, 100], "hold"], [press[i] + 0.02, [80, 80], "soft"], [press[i] + 0.2, [100, 100], "back"]); } kf(SC(bt), bk);
    var CM = [["خلفية هادية", 5.06, 5.68, 6.44], ["عنوان", 6.50, 6.92, 7.30], ["كبّره شوي", 7.34, 7.84, 8.20], ["كبّره أكثر", 8.24, 8.76, 9.24], ["بس!", 9.26, 9.34, 9.88], ["حوّله زجاج", 9.92, 10.40, 10.96], ["لفّ الكاميرا حوله", 11.0, 11.76, 12.28], ["طيّر كل شي", 12.34, 12.86, 13.16]], nm = [];
    for (i = 0; i < CM.length; i++) nm.push(typed(CM[i][0], 254, 21, CM[i][1], CM[i][2], CM[i][3], { parent: PB, size: 64 }).name);
    caretFor(nm, 254, 0, 72, "BLUE", PB, 5.0, 13.16);
    iris("Drop", 540, 1040, 13.14, "INK", { d: 0.2, s0: 20 });
    SCN.push({ comp: C, t0: 4.62, t1: 13.15, drift: false });
})();
