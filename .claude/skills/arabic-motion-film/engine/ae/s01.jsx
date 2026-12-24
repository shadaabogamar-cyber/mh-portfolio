// ===== S01 · example scene (replace it): small line + accent word with a kashida + one hero object that becomes the next background =====
(function () {
    newComp("S01_Example"); var CY = 1090;
    var d = disc("SKY", 700, 1090, 1060, 60, { t0: 0, t1: 2.0, vx: -60 });
    var h = centerLine([{ s: "سطر", font: "L", t: 0.20 }, { s: "صغير", t: 0.40 }], 340, { size: 92, color: "PAPER", t1: 2.0 }), g = centerLine([{ k: "word", t: 0.70, maxK: 240 }], 590, { size: 230, color: "LIME", t1: 2.0 }); pull(g[0], 0.84, 1.40, 240); out(h, 1.70); out(g, 1.70);
    var c = shp("EL_Hero", { type: "rect", size: [420, 420], round: 90, fill: "LIME", pos: [540, CY], t0: 0.1, t1: 2.0 }); punch(c, 0.1, 0, 10, 0.4);
    iris("Paper", 540, CY, 2.0, "PAPER", { sq: true, s0: 420, d: 0.28 });
    SCN.push({ comp: C, t0: 0, t1: 2.0, drift: false });
})();
