# Kashida (المطّة)

A stretched word must look written, not typed with dashes. The word is turned into one welded shape and pulled from the two middle points of the kashida (top and bottom), so it opens as a single calm curve from letter to letter.

1. Put exactly one tatweel in the word: `"murattaba": "مرتبـة"` in `film.json › kashida`.
2. **Where:** normally just before the last letter (انتبـه، هويـة، واضـح). Use the middle when the letter before the last does not join to the left (ا د ذ ر ز و), or when the end looks bad (كلـود، الإيقـاع، بلنـدر).
3. `PY gly.py` draws every word stretched on one sheet. Zoom in: the kashida must sit on the baseline and leave the letter from its foot, never from its head (the usual trap with ج ح خ).
4. In a scene: `centerLine([{ k: "murattaba", t: 1.2, maxK: 240 }], 590, { size: 220, color: "BLUE" })` and `pull(layer, 1.3, 1.8, 240)`. 130–300 px over about 0.4 s. Give a key word one kashida, not two.
5. It can spring back to the natural word when the next line starts: add keys to `pK(layer)`.
6. "No clean joint in this font" means the font's tatweel cannot be welded (common in geometric sans fonts). Use a Naskh-like display font for accent words; the build shows the plain word until then.
7. In 3D: `film.json › kashida3d`, `PY kash3d.py`, and the 'Closed' shape key in `examples/launch-film/blender/b4_ibdai.py`.
