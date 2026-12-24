// ===== S02 · 2.66–4.66 · PAPER · the cursor pulls the word «مصمّم» open; it squeezes shut and opens as an eye =====
(function () {
    newComp("S02_Designer"); enter(2.66, 1, 460);
    var d = disc("LIME", 760, 940, 1000, 85, { t0: 2.66, t1: 4.66, vx: -70 });
    var a = centerLine([{ s: "وإذا", font: "L", t: 2.72 }, { s: "أنت", t: 2.9 }], 640, { size: 92, color: "INK", t1: 3.8 }); out(a, 3.62);
    var R = rigAt("EL_WordRig", 540, 910, 2.6, 3.9), b = centerLine([{ k: "musammim", t: 3.02, maxK: 230 }], 970, { size: 232, color: "INK", t1: 3.86, parent: R }); pull(b[0], 3.14, 3.62, 230);
    kf(RO(R), [[3.02, -7], [3.62, 0, "soft"]]); kf(SC(R), [[3.68, [100, 100]], [3.86, [108, 0.5], "inn"]]);
    // the hand that pulls: it holds the left end of the word and leaves the frame with it
    var cu = obj("cursor", { t0: 2.80, t1: 3.92, w: 330, pos: [0, 0], ph: 0.5 }); kf(PX(cu), [[2.80, 1300], [3.10, 330, "out"], [3.16, 330, "hold"], [3.62, 210, "soft"], [3.70, 210, "hold"], [3.90, -260, "inn"]]); kf(PY(cu), [[2.80, 1560], [3.10, 1150, "out"], [3.16, 1150, "hold"], [3.62, 1150, "soft"], [3.70, 1150, "hold"], [3.90, 1330, "inn"]]);
    var E = rigAt("EL_EyeCam", 540, 960, 3.8, 4.7), e = eye(540, 960, 800, 490, 3.84, 4.66, [[3.86, 0], [4.05, 1.06, "out"], [4.16, 1, "settle"], [4.45, 1, "hold"], [4.62, 0, "inn"]], [[4.05, 0], [4.13, -130, "whip"], [4.22, -130, "hold"], [4.32, 130, "whip"], [4.37, 130, "hold"], [4.46, 0, "whip"]]); pin(e.rig, E); kf(SC(E), [[3.84, [172, 172]], [4.30, [100, 100], "out"], [4.45, [100, 100], "hold"], [4.62, [90, 90], "soft"]]); kf(RO(E), [[3.84, -10], [4.30, 0, "out"]]);
    var c = centerLine([{ s: "ركّز", t: 3.94 }, { s: "معي", font: "L", t: 4.12 }], 470, { size: 132, color: "INK", t1: 4.6 }); out(c, 4.44);
    SCN.push({ comp: C, t0: 2.66, t1: 4.66, drift: false });
})();
