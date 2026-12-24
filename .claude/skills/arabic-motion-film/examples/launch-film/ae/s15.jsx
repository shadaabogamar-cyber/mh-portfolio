// ===== S15 · 39.94–43.5 · PAPER · comment «كلود» → the skill jumps out of the send button and lands beside «يوصلك بالخاص» → the shape closes on the opening colour =====
(function () {
    newComp("S15_CTA"); enter(39.94, -1, 420); var CB = 950, i;
    var d = disc("LIME", 250, 1330, 860, 90, { t0: 39.94, t1: 43.48 }); kf(PX(d), [[39.94, 900], [41.0, 860, "linr"], [41.62, 270, "whip"], [43.4, 300, "linr"]]); kf(PY(d), [[41.0, 1240], [41.62, 1360, "whip"]]);
    centerLine([{ s: "علّق", t: 39.98 }], 330, { size: 110, color: "INK", t1: 43.48 }); var k = centerLine([{ k: "claude", t: 40.28, maxK: 185 }], 600, { size: 276, color: "BLUE", t1: 43.48 }); pull(k[0], 40.36, 40.86, 185);
    // comment field
    var B = panel("EL_Comment", 880, 170, { pos: [540, CB], t0: 39.98, t1: 43.48, round: 85 }); kf(SC(B), [[40.0, [20, 100]], [40.26, [102, 100], "out"], [40.38, [100, 100], "settle"]]);
    typed("كلود", 780, CB + 24, 40.32, 40.62, 43.48, { size: 78 }); caretFor(["IN_cmd_كلود"], 780, CB, 84, "BLUE", null, 40.2, 41.0);
    var bu = obj("mark", { t0: 40.1, t1: 43.48, w: 200, pos: [882, CB], sync: 1 }); pop(bu, 40.12);
    var sd = shp("EL_Send", { groups: [{ name: "arrow", items: [poly([[0, 26], [0, -26]]), poly([[-22, -4], [0, -27], [22, -4]])], stroke: "INK", sw: 10 }, { name: "disc", type: "ell", size: [122, 122], fill: "LIME" }], pos: [190, CB], t0: 40.14, t1: 43.48 }); kf(SC(sd), [[40.16, [0, 0]], [40.4, [100, 100], "back"], [40.70, [100, 100], "hold"], [40.75, [78, 78], "soft"], [40.95, [100, 100], "back"], [42.42, [100, 100], "hold"], [42.48, [86, 86], "soft"], [42.72, [100, 100], "back"]]);
    var cu = obj("cursor", { t0: 40.4, t1: 41.2, w: 280, pos: [0, 0], ph: 0.2 }); kf(PX(cu), [[40.4, 640], [40.68, 252, "out"], [40.84, 252, "hold"], [41.12, -240, "inn"]]); kf(PY(cu), [[40.4, 1820], [40.68, CB + 84, "out"], [40.73, CB + 70, "soft"], [40.84, CB + 84, "soft"], [41.12, 1500, "inn"]]);
    // delivery: it slides in below the field and never touches it
    var c = obj("card", { t0: 40.98, t1: 43.5, w: 660, pos: [0, 0], sync: 1 }), s = SC(c).value[0]; kf(PX(c), [[41.0, -260], [41.52, 222, "out"]]); PY(c).setValue(1362); kf(RO(c), [[41.0, -60], [41.60, 5, "out"], [43.4, -3, "linr"]]); kf(SC(c), [[42.86, [s, s]], [42.94, [s * 0.92, s * 0.92], "soft"], [43.16, [s * 1.03, s * 1.03], "back"]]);
    centerLineAt([{ s: "يوصلك", font: "L", t: 41.24 }], 712, 1280, { size: 104, color: "INK", t1: 43.48 }); var p = centerLineAt([{ k: "khas", t: 41.44, maxK: 130 }], 712, 1450, { size: 158, color: "BLUE", t1: 43.48 }); pull(p[0], 41.52, 41.98, 130);
    iris("Loop", 222, 1362, 43.44, "BLUE", { s0: 0, d: 0.26 });
    SCN.push({ comp: C, t0: 39.94, t1: 43.5, drift: false });
})();
