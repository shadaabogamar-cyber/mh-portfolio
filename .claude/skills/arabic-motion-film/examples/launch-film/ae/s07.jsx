// ===== S07 · 20.72–23.74 · INK · wireframe → pot (Blender render) → a flat motion path makes it hop left and right =====
(function () {
    newComp("S07_Model"); enter(20.72, -1, 420); var i, FY = 1370, Q = 0.74, P = MP.path, KY = MP.keys, v = [], R = rigAt("EL_PotRig", 540, 1200, 20.5, 23.8);
    function M2(x, y) { return [540 + (x / 2 - 540) * Q, FY + (y / 2 - 70 - 1222) * Q]; }
    var d = disc("BLUE", 700, 980, 1180, 90, { t0: 20.72, t1: 23.76, vx: -90 });
    var fl = shp("FX_Floor", { type: "ell", size: [820, 170], stroke: "PAPER", sw: 4, strokeOp: 34, pos: [540, FY], t0: 20.72, t1: 23.76, mb: false, parent: R }); kf(SC(fl), [[20.76, [0, 0]], [21.2, [100, 100], "out"]]);
    for (i = 0; i < P.length; i += 2) v.push(M2(P[i][1], P[i][2]));
    var tr = shp("FX_Path", { items: [poly(v)], trim: 1, stroke: "LIME", sw: 8, pos: [0, 0], t0: 22.32, t1: 23.76, mb: false, parent: R }); kf(pTrimE(tr), [[22.32, 0], [23.46, 100, "linr"]]);
    var pot = shot("B3_dallah", 1233, { t0: 20.56, t1: 23.76, w: 1080 * Q, pos: [540, FY + (890 - 1222) * Q], parent: R });
    for (i = 0; i < KY.length; i += 2) { var k = shp("FX_Key" + i, { type: "rect", size: [36, 36], round: 5, fill: "LIME", pos: [0, 0], rot: 45, t0: KY[i][0], t1: 23.76, parent: R }), kp = M2(KY[i][1], KY[i][2]); place(k, kp[0], kp[1]); pop(k, KY[i][0], 0.24); }
    kf(SC(R), [[20.60, [150, 150]], [21.16, [104, 104], "out"], [22.14, [106, 106], "linr"], [22.50, [100, 100], "soft"], [23.74, [104, 104], "linr"]]); kf(RO(R), [[20.60, 9], [21.16, 0, "out"], [22.24, 0, "hold"], [22.70, -4, "soft"], [23.10, 4, "soft"], [23.46, 0, "soft"]]);
    var h = centerLine([{ s: "يسوّي", t: 20.82 }, { s: "لك", font: "L", t: 21.02 }, { s: "مجسّم", t: 21.22 }], 330, { size: 92, color: "PAPER", t1: 22.2 }), h2 = centerLine([{ k: "blender", t: 21.68, maxK: 230 }], 545, { size: 216, color: "LIME", t1: 22.2 }); pull(h2[0], 21.72, 22.06, 230); out(h, 22.04); out(h2, 22.06);
    var j = centerLine([{ s: "ويحرّكه", t: 22.18 }, { s: "لك", font: "L", t: 22.52 }], 330, { size: 92, color: "PAPER", t1: 23.74 }), j2 = centerLine([{ s: "أفتر", font: "S", t: 22.82 }, { k: "effects", t: 23.04, maxK: 170 }], 530, { size: 152, color: "LIME", t1: 23.74 }); pull(j2[1], 23.10, 23.52, 170);
    SCN.push({ comp: C, t0: 20.70, t1: 23.74, drift: false });
})();
