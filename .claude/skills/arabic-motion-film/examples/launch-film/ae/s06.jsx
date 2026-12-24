// ===== S06 · 18.36–20.72 · BLUE · identity: one big letter and its colours → the camera whips sideways → interface: loose pieces hanging at different depths =====
(function () {
    newComp("S06_Design"); var CY = 1070, i, W = nul("EL_Journey", CAM), X2 = -540; span(W, 18.3, 20.76); kf(PX(W), [[19.36, 0], [19.66, 1080, "whip"]]);
    disc("SKY", 420, 1060, 1080, 60, { t0: 18.36, t1: 20.76, vx: 70 });
    var a = obj("letter", { t0: 18.36, t1: 19.7, w: 1180, pos: [540, CY], sync: 1, parent: W }), s = SC(a).value[0]; kf(SC(a), [[18.36, [s * 0.4, s * 0.4]], [18.60, [s * 1.06, s * 1.06], "out"], [18.78, [s, s], "settle"], [19.4, [s * 1.05, s * 1.05], "linr"]]); kf(RO(a), [[18.36, -40], [18.70, 0, "out"]]);
    var cc = ["INK", "WHITE", "TERRA", "LIME"]; for (i = 0; i < 4; i++) { var x = 540 + (1.5 - i) * 176, t = 18.80 + i * 0.045, c = shp("EL_Chip" + i, { type: "ell", size: [132, 132], fill: cc[i], pos: [x, 1530], t0: t, t1: 19.7, parent: W }); kf(PX(c), [[t, x - 1100], [t + 0.42, x, "out"]]); }
    // interface: nothing holds the pieces but the air between them
    var hero = shp("EL_Hero", { type: "ell", size: [470, 470], fill: "LIME", pos: [X2 - 190, 1040], t0: 19.4, t1: 20.76, parent: W }), to = obj("torus", { t0: 19.4, t1: 20.76, w: 760, pos: [X2 - 190, 1040], sync: 1, parent: W });
    var L = [[430, 850, 62, "WHITE"], [340, 942, 36, "SKY"], [250, 1006, 36, "SKY"]], li = []; for (i = 0; i < 3; i++) { li.push(shp("EL_Line" + i, { type: "rect", size: [L[i][0], L[i][2]], round: L[i][2] / 2, at: [-L[i][0] / 2, 0], fill: L[i][3], pos: [X2 + 440, L[i][1]], t0: 19.5 + i * 0.06, t1: 20.76, parent: W })); kf(SC(li[i]), [[19.54 + i * 0.06, [0, 100]], [19.90 + i * 0.06, [100, 100], "out"]]); }
    var bt = shp("EL_Button", { type: "rect", size: [400, 140], round: 70, fill: "WHITE", pos: [X2 + 200, 1300], t0: 19.6, t1: 20.76, parent: W }); kf(SC(bt), [[19.72, [0, 0]], [19.98, [100, 100], "back"], [20.32, [100, 100], "hold"], [20.37, [88, 88], "soft"], [20.52, [100, 100], "back"]]); txt("ابدأ", { size: 66, color: "BLUE", anchor: "m", pos: [0, 0], parent: bt, t0: 19.72, t1: 20.76, name: "IN_start" });
    var cu = obj("cursor", { t0: 20.0, t1: 20.76, w: 330, pos: [0, 0], ph: 0.7, parent: W }); kf(PX(cu), [[20.0, X2 - 420], [20.30, X2 + 250, "out"]]); kf(PY(cu), [[20.0, 1760], [20.30, 1410, "out"], [20.35, 1394, "soft"], [20.46, 1410, "soft"]]);
    var h = centerLine([{ s: "يصمّم", t: 18.38 }, { s: "لك", font: "L", t: 18.68 }], 340, { size: 92, color: "PAPER", t1: 19.5 }), h2 = centerLine([{ k: "hawiyya", t: 18.86, maxK: 260 }], 580, { size: 236, color: "LIME", t1: 19.5 }); pull(h2[0], 18.92, 19.34, 260); out(h, 19.35, 0.09); out(h2, 19.35, 0.09);
    var j = centerLine([{ s: "يبني", t: 19.48 }, { s: "لك", font: "L", t: 19.76 }], 340, { size: 92, color: "PAPER", t1: 20.76 }), j2 = centerLine([{ k: "wajiha", t: 19.98, maxK: 230 }], 580, { size: 228, color: "LIME", t1: 20.76 }); pull(j2[0], 20.04, 20.48, 230);
    var ST = stage3D(540, CY, /^FX_/); PZ(hero).setValue(60); PZ(to).setValue(-60); for (i = 0; i < 3; i++) PZ(li[i]).setValue(-110 + i * 30); PZ(bt).setValue(-200); PZ(cu).setValue(-280);
    kf(RY(ST), [[18.36, 26], [18.90, 0, "soft"], [19.36, -4, "linr"], [19.52, 26, "whip"], [19.92, -20, "out"], [20.72, -9, "linr"]]); kf(RO(ST), [[18.36, 6], [18.90, 0, "soft"], [19.36, 0, "hold"], [19.92, 3, "whip"], [20.72, 1, "linr"]]);
    leave(20.72, -1, "INK");
    SCN.push({ comp: C, t0: 18.36, t1: 20.72, rig: true, drift: false });
})();
