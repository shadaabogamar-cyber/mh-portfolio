// ===== 99_master.jsx — assembly, audio, markers =====
(function () {
    newComp("00_MASTER", "00_MASTER"); var M = C, i, l, a; WORLD.remove(); CAM.remove(); M.bgColor = [PAL.INK[0], PAL.INK[1], PAL.INK[2]]; M.motionBlurSamplesPerFrame = CFG.MB;
    var AUD = [["11_Audio_Stems/VO_voiceover.wav", "VO"], ["11_Audio_Stems/MUSIC_bed.wav", "MUSIC"], ["11_Audio_Stems/SFX_stem.wav", "SFX"]];
    for (i = 0; i < AUD.length; i++) { var f = new File(CFG.ROOT + AUD[i][0]); if (!f.exists) continue; a = app.project.importFile(new ImportOptions(f)); a.parentFolder = folder("06_AUDIO"); l = M.layers.add(a); l.name = "AUD_" + AUD[i][1]; l.startTime = 0; }
    for (i = 0; i < CFG.BGS.length; i++) { var b = CFG.BGS[i]; l = M.layers.add(BG[b[0]]); l.name = "BG_" + b[0] + "_" + (i + 1); l.inPoint = b[1]; l.outPoint = Math.min(DUR, b[2]); l.collapseTransformation = true; }
    for (i = 0; i < SCN.length; i++) {
        l = M.layers.add(SCN[i].comp); l.name = SCN[i].comp.name; l.inPoint = Math.max(0, SCN[i].t0); l.outPoint = Math.min(DUR, SCN[i].t1); l.collapseTransformation = !SCN[i].rig; l.motionBlur = true;
        var ps = l.property("ADBE Transform Group").property("ADBE Position"); ps.setValue([ps.value[0], ps.value[1] + (SCN[i].rig ? 0 : 70 * K)]);
        if (SCN[i].drift !== false) { var sp = l.property("ADBE Transform Group").property("ADBE Scale"); sp.setValueAtTime(l.inPoint, [100, 100]); sp.setValueAtTime(l.outPoint, [101.6, 101.6]); }
    }
    var adj = M.layers.addSolid([1, 1, 1], "ADJ_Grain", CW, CH, 1, DUR); adj.adjustmentLayer = true; var nz = adj.property("ADBE Effect Parade").addProperty("ADBE Noise"); nz.property(1).setValue(2.0); nz.property(2).setValue(0);
    app.project.bitsPerChannel = CFG.BPC; app.project.expressionEngine = "javascript-1.0"; app.project.save(new File(CFG.AEP)); C = M; var n = 0, k, j, er = [];
    for (k = 1; k <= app.project.numItems; k++) if (app.project.item(k) instanceof CompItem) { var ci = app.project.item(k); n += ci.numLayers; if (CFG.CHECK) for (j = 1; j <= ci.numLayers; j++) exprErr(ci.layer(j), ci.name + "/" + ci.layer(j).name, er); }
    log("layers " + n + (er.length ? "\nEXPR " + er.join("\nEXPR ") : ""));
    for (k = 0; k < TXTS.length; k++) try { var tp = TXTS[k][0].property("ADBE Text Properties").property("ADBE Text Document"); if (tp.expressionEnabled && tp.expression) continue; var tw = TXTS[k][0].sourceRectAtTime(TXTS[k][0].inPoint + 0.05, false).width; if (Math.abs(tw - TXTS[k][1]) > 2) log("TEXT SIZE " + TXTS[k][2] + "/" + TXTS[k][0].name + " " + TXTS[k][1].toFixed(0) + " > " + tw.toFixed(0)); } catch (e) { log("TEXT SIZE check " + e); }
    if (CFG.CHECK) try { layoutCheck(); } catch (e) { log("check " + e); }
})();
function exprErr(g, nm, er) { for (var q = 1; q <= g.numProperties; q++) { var p = g.property(q); try { if (p.numProperties) exprErr(p, nm, er); else if (p.canSetExpression && p.expressionEnabled && p.expressionError) er.push(nm + " " + p.name + ": " + p.expressionError.substr(0, 140)); } catch (e) { } } }
