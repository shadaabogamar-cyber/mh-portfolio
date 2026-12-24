// ===== 01_ctrl_bg.jsx — palette controller + backgrounds (calm: one colour and one very soft light) =====
var SCN = [];
(function () {   // the first word set in a font can be measured before that font is ready: set every font once and measure it before any scene is built
    newComp("TMP_fonts", "99_CTRL"); var F = ["B", "L", "S", "K", "E"], i, k, w = [], c = C; for (k = 0; k < 2; k++) for (i = 0; i < F.length; i++) { var l = txt("كلود نزّل Opus 5.6", { font: F[i], size: 100 }), r = l.sourceRectAtTime(0, false).width; if (k && Math.abs(r - w[i]) > 1) log("font " + F[i] + " settled " + w[i].toFixed(0) + " > " + r.toFixed(0)); w[i] = r; }
    TXTS = []; RECT = {}; c.remove(); C = null;
})();
(function () {
    var c = app.project.items.addComp("00_CTRL", 400, 400, 1, DUR, FPS); c.parentFolder = folder("99_CTRL");
    var n = c.layers.addNull(DUR); n.name = "PALETTE";
    var names = ["INK", "PAPER", "BLUE", "LIME", "WHITE", "INK2"], i, e;
    for (i = 0; i < names.length; i++) {
        e = n.property("ADBE Effect Parade").addProperty("ADBE Color Control"); e.name = names[i];
        n.property("ADBE Effect Parade").property(names[i]).property(1).setValue(PAL[names[i]]);
    }
})();
function bgComp(name, base, blobs, dots) {
    newComp(name, "04_BG"); var i, b;
    for (i = 0; i < blobs.length; i++) { b = blobs[i]; blob("blob_" + b[0] + "_" + i, b[0], b[1], b[2], b[3], b[4], i + 1); }
    if (dots) {
        var d = shp("DOT_GRID", { type: "ell", size: [3.4, 3.4], fill: dots, pos: [12, 12], op: 20, mb: false }), v = VG(d, 1), r, k;
        for (k = 0; k < 2; k++) {
            r = VG(d, 1).addProperty("ADBE Vector Filter - Repeater");
            r.property("ADBE Vector Repeater Copies").setValue(k ? 45 : 26);
            r.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue(k ? [0, 44] : [44, 0]);
        }
    }
    var s = shp("BASE_" + base, { type: "rect", size: [1200, 2100], fill: base, pos: [540, 960], mb: false }); s.moveToEnd();
    return C;
}
PAL.GREY = hex(0xCDCDCB); PAL.SKY = hex(0x8EA0FF); usePal();
var BG = {};
MK("bgA");
BG.GREY = bgComp("BG_GREY", "GREY", []);
MK("bgB");
BG.INK = bgComp("BG_INK", "INK", [["BLUE", 540, 1900, 1700, 16]]);
BG.PAPER = bgComp("BG_PAPER", "PAPER", []);
BG.BLUE = bgComp("BG_BLUE", "BLUE", [["SKY", 160, 200, 1500, 20]]);
BG.LIME = bgComp("BG_LIME", "LIME", [["PAPER", 900, 260, 1400, 30]]);

