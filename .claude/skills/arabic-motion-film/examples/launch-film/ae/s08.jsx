// ===== S08 · 23.74–26.62 · INK · the break: the shot freezes, the view pulls back to a long strip of this very film, then the strip rewinds sideways to the first frame =====
(function () {
    PAL.EDGE = hex(0x34343F); film(); newComp("S08_Reveal"); var T0 = 23.74, i, FW = 340, ST0 = 384, CY = 1130, FH = FW * 16 / 9, FT = [23.70, 21.95, 18.98, 18.05, 14.62, 11.60, 8.90, 2.36], N = FT.length, WY = CY + FH / 2 + 110;
    var R = rigAt("EL_FilmRig", 540, CY, T0, 26.66), W = nul("EL_Strip", R); span(W, T0, 26.66); var zoom = 1080 / FW * 100;
    kf(SC(R), [[23.78, [zoom, zoom]], [24.44, [100, 100], "whip"], [25.10, [96, 96], "linr"], [25.44, [88, 88], "whip"], [26.24, [112, 112], "soft"], [26.62, [116, 116], "linr"]]); kf(PY(R), [[23.78, 890], [24.44, CY, "whip"]]);
    kf(PX(W), [[23.80, 0], [24.46, 215, "whip"], [25.14, 235, "linr"], [26.24, ST0 * (N - 1) - 190, "soft"], [26.62, ST0 * (N - 1) - 175, "linr"]]);
    for (i = N - 1; i >= 0; i--) still("Strip" + i, FT[i], { w: FW, pos: [540 - ST0 * i, CY], parent: W, t0: T0, t1: 26.66, round: 34, line: "EDGE" });
    var wf = [], n = VOW.length, L = ST0 * N; for (i = 0; i < n; i++) wf.push({ type: "rect", size: [L / n * 0.55, Math.max(6, VOW[i] * 110)], round: 4, at: [540 + ST0 / 2 - (i + 0.5) * L / n, WY] }); var wv = shp("EL_Voice", { items: wf, fill: "LIME", pos: [0, 0], parent: W, t0: T0, t1: 26.66 }); fadeIn(wv, 24.1, 0.2);
    var h = centerLine([{ s: "وهالفيديو", t: 24.02 }, { s: "اللي", font: "L", t: 24.20 }], 330, { size: 92, color: "PAPER", t1: 25.2 }), h2 = centerLine([{ s: "تشوفه؟", font: "S", t: 24.34 }], 545, { size: 210, color: "LIME", t1: 25.2 }); out(h, 24.62); out(h2, 24.62);
    var j = centerLine([{ s: "انبنى", t: 24.76 }, { s: "بنفس", font: "L", t: 25.44 }], 330, { size: 92, color: "PAPER", t1: 26.66 }), j2 = centerLine([{ k: "tariqa", t: 25.76, maxK: 230 }], 540, { size: 196, color: "LIME", t1: 26.66 }); pull(j2[0], 25.82, 26.24, 230);
    var ST = stage3D(540, CY, /^FX_/); kf(RY(ST), [[23.80, 0], [24.46, -24, "whip"], [25.10, -17, "linr"], [25.46, 26, "whip"], [26.24, 0, "soft"]]); kf(RO(ST), [[23.80, 0], [24.46, 4, "whip"], [25.10, 3, "linr"], [25.46, -3, "whip"], [26.24, 0, "soft"]]);
    for (i = 1; i <= C.numLayers; i++) if (/^SHD_/.test(C.layer(i).name)) PZ(C.layer(i)).setValue(8);      // the edge sits behind its picture
    leave(26.62, 1, "PAPER");
    SCN.push({ comp: C, t0: T0, t1: 26.62, rig: true, drift: false });
})();
