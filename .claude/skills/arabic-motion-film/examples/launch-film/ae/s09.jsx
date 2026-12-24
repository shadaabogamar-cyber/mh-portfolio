// ===== S09 · 26.62–30.17 · PAPER · one continuous line, one sideways journey: design → motion (the line bends, the cube rides it) → edit (the line becomes the voice, cut and joined) → Claude =====
(function () {
    newComp("S09_AllClaude"); enter(26.62, 1, 420); var CY = 1080, i, W = nul("EL_Journey", CAM), X = [540, -540, -1620, -2700], ST; span(W, 26.55, 30.2);
    kf(PX(W), [[27.12, 0], [27.38, 1080, "whip"], [27.86, 1080, "hold"], [28.12, 2160, "whip"], [28.72, 2160, "hold"], [28.98, 3240, "whip"]]);
    // the line
    var ln = shp("EL_OneLine", { items: [{ type: "path", v: [[1300, 1440], [-110, 1440], [-900, 920], [-1195, 1110], [-2380, 1110]], o: [[-300, 0], [-430, 0], [-150, 0], [-160, 0], [0, 0]], i: [[0, 0], [300, 0], [430, 0], [140, 0], [300, 0]] }], trim: 1, stroke: "INK", sw: 10, pos: [0, 0], t0: 26.62, t1: 30.2, parent: W });
    kf(pTrimE(ln), [[26.62, 0], [27.02, 32, "out"], [27.30, 35.6, "linr"], [27.84, 60.6, "linr"], [28.18, 69.6, "soft"], [28.70, 69.6, "hold"], [28.98, 100, "whip"]]);
    // 1 · design
    disc("LIME", 540, 1010, 820, 90, { t0: 26.55, t1: 27.5, parent: W }); var a = obj("letter_blue", { pos: [540, 1040], w: 1120, t0: 26.55, t1: 27.5, sync: 1, parent: W }), s = SC(a).value[0]; kf(SC(a), [[26.62, [s * 0.5, s * 0.5]], [26.92, [s * 1.05, s * 1.05], "out"], [27.08, [s, s], "settle"]]); kf(RO(a), [[26.62, 46], [26.98, 0, "out"]]);
    // 2 · motion
    var x0 = -110, x1 = -900, yb = 1440, yt = 920, kd = []; for (i = 0; i < 2; i++) { kd.push(shp("EL_KeyD" + i, { type: "rect", size: [44, 44], round: 6, fill: "BLUE", pos: [i ? x1 : x0, i ? yt : yb], rot: 45, t0: 27.2 + i * 0.6, t1: 28.3, parent: W })); pop(kd[i], 27.2 + i * 0.6, 0.24); }
    var cb = obj("cube", { t0: 27.16, t1: 28.3, w: 500, pos: [x0, yb], sync: 1, parent: W }), cs = SC(cb).value[0]; slider(cb, "u", 0); kf(SL(cb, "u"), [[27.32, 0], [27.84, 1, "linr"]]); PX(cb).expression = 'var u = effect("u")(1), m = 1 - u; m*m*m*' + x0 + ' + 3*m*m*u*' + (x0 - 430) + ' + 3*m*u*u*' + (x1 + 430) + ' + u*u*u*' + x1 + ';'; PY(cb).expression = 'var u = effect("u")(1), m = 1 - u; (m*m*m + 3*m*m*u)*' + yb + ' + (3*m*u*u + u*u*u)*' + yt + ' - 136;'; kf(RO(cb), [[27.32, 0], [27.58, -14, "soft"], [27.84, 0, "soft"]]);
    // 3 · edit: the recorded voice, cut and joined
    var n = 34, hw = 430, sd = [[], []]; for (i = 0; i < n; i++) { var bx = hw - (i + 0.5) * 2 * hw / n; sd[bx > 0 ? 0 : 1].push({ type: "rect", size: [13, Math.max(18, VOW[i + 24] * 400)], round: 6.5, at: [bx, 0] }); }
    var wv = []; for (i = 0; i < 2; i++) { var g = i ? -1 : 1, w = shp("EL_Wave" + i, { items: sd[i], fill: "BLUE", pos: [X[2], 1110], t0: 27.9, t1: 29.1, parent: W }); wv.push(w); kf(PX(w), [[28.44, X[2]], [28.52, X[2] + g * 70, "out"], [28.60, X[2] + g * 70, "hold"], [28.72, X[2], "inn"]]); kf(RO(w), [[28.44, 0], [28.52, g * 5, "out"], [28.60, g * 5, "hold"], [28.72, 0, "inn"]]); kf(SC(w), [[27.96, [100, 0]], [28.26, [100, 108], "out"], [28.38, [100, 100], "settle"]]); }
    var ct = shp("EL_Cut", { items: [lineItem(0, -300, 0, 300)], trim: 1, stroke: "LIME", sw: 16, pos: [X[2], 1110], t0: 28.38, t1: 28.72, parent: W }); draw(ct, 28.38, 0.12); undraw(ct, 28.56, 0.14);
    // 4 · all of it: Claude
    var d2 = disc("LIME", X[3] - 40, 1060, 900, 90, { t0: 28.7, t1: 30.2, parent: W }), ds = SC(d2).value[0]; kf(SC(d2), [[29.30, [ds * 0.2, ds * 0.2]], [29.72, [ds, ds], "back"]]); kf(OP(d2), [[29.28, 0], [29.36, 90, "lin"]]);
    var b = obj("mark", { t0: 28.68, t1: 30.2, w: 1000, pos: [X[3], 1090], sync: 1, parent: W }), z = SC(b).value[0]; kf(RO(b), [[28.72, 200], [29.24, 0, "out"]]); kf(SC(b), [[28.72, [z * 0.8, z * 0.8]], [29.30, [z * 0.86, z * 0.86], "linr"], [29.50, [z * 1.08, z * 1.08], "back"], [29.70, [z, z], "settle"]]);
    var hs = [["tasmim", 26.64, 27.09, 210, 198], ["haraka", 27.22, 27.81, 230, 212], ["montage", 27.94, 28.64, 200, 186]]; for (i = 0; i < 3; i++) { var l = centerLine([{ k: hs[i][0], t: hs[i][1], maxK: hs[i][3] }], 500, { size: hs[i][4], color: "INK", t1: hs[i][2] + 0.14 }); pull(l[0], hs[i][1] + 0.06, hs[i][2] - 0.10, hs[i][3]); out(l, hs[i][2], 0.1); }
    var f = centerLine([{ s: "كله", font: "S", t: 28.78 }, { k: "biclaude", t: 29.32, color: "BLUE", maxK: 240 }], 500, { size: 194, color: "INK", t1: 30.17 }); pull(f[1], 29.40, 29.90, 240);
    ST = stage3D(540, CY, /^FX_/); var ry = [[26.62, -22], [27.02, 0, "soft"]], T = [27.25, 27.99, 28.85]; for (i = 0; i < 3; i++) ry.push([T[i] - 0.13, 0, "hold"], [T[i] + 0.02, 20, "soft"], [T[i] + 0.34, 0, "out"]); kf(RY(ST), ry); kf(RO(ST), [[26.62, -5], [27.02, 0, "soft"], [27.12, 0, "hold"], [27.38, 4, "whip"], [27.84, -2, "soft"], [28.12, 0, "whip"]]);
    SCN.push({ comp: C, t0: 26.62, t1: 30.17, rig: true, drift: false });
})();
