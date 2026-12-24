// ===== S01 · 0.00–2.68 · BLUE · Claude drops in, Opus 5.6 stacks up. The Blender camera starts on the ground, slides sideways and swings back to the front =====
(function () {
    newComp("S01_Opus");
    var d = disc("SKY", 300, 1010, 1180, 62, { t0: 0, t1: 2.72 }); kf(PX(d), [[0, 860], [0.9, 240, "soft"], [2.14, 620, "soft"], [2.7, 640, "linr"]]);
    var k = MO["0.27"].floor; flatRing("Land", k[0] / 2, k[1] / 2 - 70, 0.27, 200, 1300, 0.10, "LIME", 8);
    shot("B1_open", 0, { t0: 0, t1: 2.70 });
    var a = centerLine([{ k: "claude", t: 0.25, maxK: 170 }, { s: "نزّل", font: "L", t: 0.40 }], 318, { size: 138, color: "PAPER", t1: 2.7 }); pull(a[0], 0.44, 0.98, 170);
    leave(2.66, 1, "PAPER");
    SCN.push({ comp: C, t0: 0, t1: 2.68, drift: false });
})();
