// ===== S12 · 33.18–36.14 · PAPER · one clear reference in perspective → whip → four tiles from above turn out to be stairs → whip → your eye, and «أنت» comes out of its pupil =====
(function () {
    newComp("S12_Method"); enter(33.18, -1, 420); var CY = 1090, i, W = nul("EL_Journey", CAM), X = [540, -540, -1620]; span(W, 33.1, 36.2); kf(PX(W), [[33.92, 0], [34.18, 1080, "whip"], [34.92, 1080, "hold"], [35.20, 2160, "whip"]]);
    disc("LIME", 660, 1060, 1000, 88, { t0: 33.18, t1: 36.16, vx: -60 });
    var R = still("Ref", 12.62, { w: 470, pos: [X[0], CY + 20], parent: W, t0: 33.18, t1: 34.3, round: 44 }); kf(RO(R), [[33.18, 12], [33.60, 0, "out"]]); kf(SC(R), [[33.18, [130, 130]], [33.60, [100, 100], "out"], [33.92, [103, 103], "linr"]]);
    // steps: seen from straight above they are four flat numbers; the camera drops and they stand up as stairs (Blender, 04_Blender/B5_steps)
    var S = shot("B5_steps", 2034, { t0: 33.90, t1: 35.22, pos: [X[1], 1115], parent: W });
    // soft edges, so the shadow on the floor melts before the picture ends
    var mk = S.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sw = S.source.width, sh = S.source.height, b = 0.09 * sw; mk.property("ADBE Mask Shape").setValue(mkShape({ v: [[b, b], [sw - b, b], [sw - b, sh - b], [b, sh - b]], closed: true })); mk.property("ADBE Mask Feather").setValue([sw * 0.17, sw * 0.17]);
    // the eye that decides
    var e = eye(X[2], CY, 860, 540, 34.95, 36.14, [[35.02, 0], [35.30, 1.05, "out"], [35.44, 1, "settle"]], [[35.30, 0], [35.40, -130, "whip"], [35.46, -130, "hold"], [35.58, 0, "whip"]]); pin(e.rig, W);
    var h1 = centerLine([{ s: "مرجع", t: 33.20 }], 340, { size: 92, color: "INK", t1: 34.1 }), g1 = centerLine([{ k: "wadih", t: 33.44, maxK: 230 }], 560, { size: 216, color: "BLUE", t1: 34.1 }); pull(g1[0], 33.50, 33.90, 230); out(h1, 33.94, 0.1); out(g1, 33.94, 0.1);
    var h2 = centerLine([{ s: "وخطوات", t: 34.08 }], 340, { size: 92, color: "INK", t1: 35.1 }), g2 = centerLine([{ k: "murattaba", t: 34.44, maxK: 250 }], 560, { size: 226, color: "BLUE", t1: 35.1 }); pull(g2[0], 34.50, 34.90, 250); out(h2, 34.96, 0.1); out(g2, 34.96, 0.1);
    // «أنت» is born inside the pupil, grows out of the eye and flies past the camera as the blue takes the frame
    kf(pEllSize(e.iris, 2), [[35.60, [205, 205]], [35.66, [170, 170], "soft"], [35.86, [372, 372], "back"], [36.10, [372, 372], "hold"]]); kf(pGOp(e.iris, 1), [[35.60, 100], [35.70, 0, "soft"]]);
    var h3 = centerLine([{ s: "وعينك", t: 35.10 }], 340, { size: 110, color: "INK", t1: 36.1 }); out(h3, 35.94, 0.1);
    iris("Eye", 540, CY, 36.14, "BLUE", { s0: 372, d: 0.22 });
    var you = txt("أنت", { font: "S", size: 225, color: "WHITE", anchor: "m", pos: [540, CY], t0: 35.62, t1: 36.16, name: "IN_You" }); kf(SC(you), [[35.62, [0, 0]], [35.84, [108, 108], "out"], [35.92, [100, 100], "settle"], [36.14, [430, 430], "expo"]]); kf(OP(you), [[36.04, 100], [36.14, 0, "soft"]]);
    var ST = stage3D(540, CY, /^(FX_|IN_You)/); kf(RY(ST), [[33.18, -38], [33.66, 14, "out"], [33.92, 8, "linr"], [34.06, 24, "whip"], [34.36, 0, "out"], [34.92, 0, "hold"], [35.08, 20, "soft"], [35.36, 0, "out"]]); kf(RO(ST), [[33.18, -5], [33.66, 2, "out"], [34.06, -4, "whip"], [34.90, 2, "linr"], [35.36, 0, "out"]]);
    SCN.push({ comp: C, t0: 33.18, t1: 36.14, rig: true, drift: false });
})();
