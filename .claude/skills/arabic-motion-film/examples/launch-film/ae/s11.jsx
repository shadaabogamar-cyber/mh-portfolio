// ===== S11 · 30.94–33.18 · GREY · on purpose ordinary: vague order, default layout, linear motion, no depth =====
(function () {
    newComp("S11_Ordinary"); var CY = 1130, i, t1 = 33.20; PAL.G1 = hex(0x8F8F8D); PAL.G2 = hex(0xB4B4B2); PAL.G3 = hex(0xE3E3E1);
    centerLine([{ s: "أمر", t: 30.96, m: "none" }, { s: "عشوائي", t: 31.10, m: "none" }], 420, { size: 100, color: "MUTED", t1: 31.70 });
    var P = shp("EL_Bar", { type: "rect", size: [840, 140], round: 12, fill: "G3", stroke: "G1", sw: 4, pos: [540, 760], t0: 30.96, t1: t1 }); typed("سوّ لي فيديو حلو", 920, 782, 31.02, 31.50, t1, { size: 62, color: "MUTED" });
    var R = nul("EL_Result", CAM); place(R, 540, CY + 40); span(R, 31.68, t1); fadeIn(R, 31.68, 0.2);
    var a = [shp("EL_Box", { type: "rect", size: [840, 560], fill: "G3", stroke: "G1", sw: 4, parent: R, t0: 31.68, t1: t1 }), shp("EL_Pic", { groups: [{ name: "sun", items: [circ(70)], fill: "G2", gpos: [130, -110] }, { name: "hill", items: [poly([[-190, 130], [-60, -50], [40, 70], [100, 10], [190, 130]], true)], fill: "G2" }], pos: [0, -60], parent: R, t0: 31.68, t1: t1 }), txt("عنوان هنا", { size: 58, color: "G1", anchor: "m", pos: [0, 190], parent: R, t0: 31.68, t1: t1, name: "IN_generic" })];
    for (i = 0; i < 3; i++) fadeIn(a[i], 31.72 + i * 0.16, 0.24);
    centerLine([{ s: "يعطيك", font: "L", t: 31.72, m: "none" }, { s: "شغل", t: 32.24, m: "none" }, { s: "عادي", t: 32.44, m: "none" }], 420, { size: 100, color: "INK", t1: t1 });
    RO(R).setValueAtTime(32.5, 0); RO(R).setValueAtTime(33.1, 1.2);
    leave(33.18, -1, "PAPER");
    SCN.push({ comp: C, t0: 30.94, t1: 33.18, drift: false });
})();
