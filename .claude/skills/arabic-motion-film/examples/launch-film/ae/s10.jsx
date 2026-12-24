// ===== S10 · 30.17–30.94 · INK · everything stops: one exclamation mark, its dot is the 3D cube =====
(function () {
    newComp("S10_Careful"); var h = centerLine([{ s: "بس", t: 30.17 }], 400, { size: 120, color: "PAPER", t1: 30.94 }), k = centerLine([{ k: "intibah", t: 30.24, maxK: 280 }], 680, { size: 262, color: "LIME", t1: 30.94 }); pull(k[0], 30.28, 30.76, 280);
    var R = rigAt("EL_BangRig", 540, 1200, 30.1, 31); kf(SC(R), [[30.17, [150, 150]], [30.42, [100, 100], "out"], [30.94, [104, 104], "linr"]]); kf(RO(R), [[30.17, 9], [30.42, 0, "out"]]);
    shp("EL_Bang", { items: [poly([[-62, -190], [62, -190], [34, 190], [-34, 190]], true)], fill: "PAPER", stroke: "PAPER", sw: 30, pos: [540, 1040], t0: 30.17, t1: 30.94, parent: R });
    var c = obj("cube", { t0: 30.17, t1: 30.94, w: 340, pos: [540, 1400], sync: 1, parent: R }), s = SC(c).value[0]; kf(PY(c), [[30.17, 1100], [30.31, 1406, "inn"], [30.40, 1350, "out"], [30.50, 1400, "inn"]]); kf(SC(c), [[30.31, [s, s]], [30.35, [s * 1.18, s * 0.8], "soft"], [30.46, [s, s], "out"]]); c.moveAfter(C.layer("EL_Bang"));
    SCN.push({ comp: C, t0: 30.17, t1: 30.94, drift: false });
})();
