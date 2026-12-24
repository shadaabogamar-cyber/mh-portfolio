// ===== S05 · 15.36–18.36 · PAPER · Claude rolls left and right with the words. You write one line; sent, it closes into a dot, and the cube flies in from the right, drops, and waves run out from where it hits =====
(function () {
    newComp("S05_Prompt"); var CY = 1090, i, g, BY = 1130, GY = 1420, W = 880;
    var d = disc("LIME", 330, 1090, 1060, 85, { t0: 15.36, t1: 18.36, vx: 110 }); kf(OP(d), [[15.36, 0], [15.62, 85, "soft"]]);
    var h = centerLine([{ s: "كذا", font: "L", t: 15.38 }, { s: "تشتغل", t: 15.56 }, { s: "مع", font: "L", t: 16.02 }], 340, { size: 92, color: "INK", t1: 17.0 }), hk = centerLine([{ k: "claude", t: 16.14, maxK: 280 }], 580, { size: 252, color: "BLUE", t1: 17.0 }); pull(hk[0], 16.24, 16.78, 280); out(h, 16.80); out(hk, 16.80);
    var b = obj("mark", { t0: 15.36, t1: 17.76, w: 960, pos: [540, CY], sync: 1 }), s = SC(b).value[0], z = 190 / 960; kf(SC(b), [[15.36, [s, s]], [15.74, [s * 0.78, s * 0.78], "out"], [16.78, [s * 0.78, s * 0.78], "hold"], [17.04, [s * z, s * z], "whip"], [17.54, [s * z, s * z], "hold"], [17.62, [0, 0], "inn"]]);
    kf(PX(b), [[15.36, 540], [15.86, 330, "soft"], [16.10, 330, "hold"], [16.70, 750, "soft"], [16.80, 750, "hold"], [17.04, 892, "whip"]]); kf(PY(b), [[16.78, CY], [17.04, BY, "whip"]]); kf(RO(b), [[15.36, 0], [15.86, -70, "soft"], [16.10, -70, "hold"], [16.70, 70, "soft"], [16.80, 70, "hold"], [17.04, 180, "whip"]]);
    // the line you write
    var P = shp("EL_Prompt", { groups: [{ name: "bar", type: "rect", size: [W, 156], round: 78, fill: "WHITE", stroke: "INK", sw: 5 }, { name: "shadow", type: "rect", size: [W, 156], round: 78, fill: "INK", gpos: [0, 11] }], pos: [540, BY], t0: 16.84, t1: 17.78 }); P.moveBefore(d);
    for (g = 1; g <= 2; g++) kf(pRectSize(P, g), [[16.84, [156, 156]], [17.10, [W + 16, 156], "out"], [17.22, [W, 156], "settle"], [17.58, [W, 156], "hold"], [17.70, [156, 156], "whip"]]);
    kf(SC(P), [[16.84, [0, 0]], [16.94, [100, 100], "out"], [17.66, [100, 100], "hold"], [17.76, [0, 0], "inn"]]);
    var ty = typed("مكعّب أزرق ينطّ", 794, BY + 21, 16.96, 17.44, 17.68, { size: 64, pre: "IN_" }); fadeOut(ty, 17.58, 0.08); caretFor(["IN_cmd_مكعّب أزرق ينطّ"], 794, BY, 72, "BLUE", null, 16.96, 17.56);
    var sd = shp("EL_Send", { groups: [{ name: "arrow", items: [poly([[0, 24], [0, -24]]), poly([[-20, -4], [0, -25], [20, -4]])], stroke: "INK", sw: 9 }, { name: "disc", type: "ell", size: [112, 112], fill: "LIME" }], pos: [178, BY], t0: 17.0, t1: 17.74 }); kf(SC(sd), [[17.0, [0, 0]], [17.2, [100, 100], "back"], [17.52, [100, 100], "hold"], [17.56, [78, 78], "soft"], [17.63, [0, 0], "inn"]]);
    var cu = obj("cursor", { t0: 17.2, t1: 18.0, w: 280, pos: [0, 0], ph: 0.3 }); kf(PX(cu), [[17.2, 620], [17.50, 236, "out"], [17.64, 236, "hold"], [17.90, -240, "inn"]]); kf(PY(cu), [[17.2, 1780], [17.50, BY + 88, "out"], [17.56, BY + 74, "soft"], [17.64, BY + 88, "soft"], [17.90, 1500, "inn"]]);
    // execution: one drop. The waves are flat ellipses on the floor under the cube: thick and close at first, thin and wide as they run out
    var HIT = 17.94, H2 = 18.12, F = GY - 168, FY = GY - 62, KY = 0.36;
    kf(SC(d), (function () { var q = SC(d).value[0]; return [[HIT, [q, q]], [HIT + 0.07, [q * 1.045, q * 1.045], "out"], [HIT + 0.30, [q, q], "settle"]]; })());
    function wave(t, w1, sw, life, op) { var l = shp("FX_Wave" + (++WN), { type: "ell", size: [200, 200 * KY], stroke: "BLUE", sw: sw, pos: [540, FY], t0: t, t1: t + life }); kf(pEllSize(l), [[t, [200, 200 * KY]], [t + life, [w1, w1 * KY], "out"]]); kf(pSW(l), [[t, sw], [t + life, sw * 0.18, "soft"]]); kf(OP(l), [[t, op], [t + life * 0.45, op, "hold"], [t + life, 0, "soft"]]); }
    var fl = shp("FX_WaveFill", { type: "ell", size: [200, 200 * KY], fill: "BLUE", pos: [540, FY], t0: HIT, t1: 18.36 }); kf(pEllSize(fl), [[HIT, [200, 200 * KY]], [18.34, [700, 700 * KY], "out"]]); kf(OP(fl), [[HIT, 34], [18.34, 0, "soft"]]);
    wave(HIT, 900, 26, 0.46, 100); wave(HIT + 0.06, 730, 20, 0.44, 100); wave(HIT + 0.12, 560, 15, 0.42, 100); wave(H2, 470, 12, 0.30, 90);
    var c = obj("bluecube", { t0: 17.62, t1: 18.36, w: 620, pos: [540, 0], sync: 1 }), k = SC(c).value[0]; kf(PX(c), [[17.62, 1340], [HIT, 540, "linr"]]); kf(PY(c), [[17.62, F - 330], [17.72, F - 390, "out"], [HIT, F, "inn"], [18.03, F - 62, "out"], [H2, F, "inn"]]); kf(RO(c), [[17.62, 75], [HIT, 0, "linr"]]);
    kf(SC(c), [[HIT - 0.04, [k * 0.97, k * 1.05]], [HIT + 0.03, [k * 1.18, k * 0.80], "out"], [18.03, [k * 0.97, k * 1.04], "soft"], [H2, [k, k], "soft"], [H2 + 0.04, [k * 1.06, k * 0.94], "out"], [18.24, [k, k], "soft"], [18.36, [k * 0.3, k * 0.3], "inn"]]);
    var w1 = centerLine([{ s: "تكتب", t: 16.94 }], 322, { size: 92, color: "INK", t1: 18.3 }), w2 = centerLine([{ k: "yunaffith", t: 17.56, maxK: 250 }], 606, { size: 222, color: "BLUE", t1: 18.3 }); pull(w2[0], 17.64, 18.12, 250); out(w1, 18.16); out(w2, 18.16);
    // the last wave does not stop: it becomes the next background, and the cube sinks into it
    var lw = shp("FX_Iris_Blue", { type: "ell", size: [100, 100], fill: "BLUE", pos: [540, FY], t0: 18.14, t1: 18.40 }); kf(SC(lw), [[18.14, [200, 72]], [18.36, [5000, 5000], "expo"]]); c.moveBefore(lw);
    SCN.push({ comp: C, t0: 15.36, t1: 18.36, drift: false });
})();
