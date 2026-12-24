# Layout and motion

These are the rules of the example film. Keep the structure; colours and fonts come from the user's brand.

Design space 1080×1920; the master moves every scene 70 px down (optical centre). `CFG.K` scales it: `prev` 540×960, `half` 1080×1920, `final` 1440×2560, `uhd` 2160×3840.

**Text.** A small line (font slots B and L, 84–92, y≈340–366) above one big accent word (slot S, 160–230, y≈550–600). Two lines at most. Words appear when they are spoken, rising from behind an edge (`centerLine`). Do not print the whole sentence. When the sentence order matters, the first words stay on top.
**Colour.** INK, PAPER, BLUE; GREY only for "ordinary". Lime is an accent, never a resting full background (it tires the eye). Accent word: lime on ink/blue, blue on paper. One background shape for the whole film: `disc()`, a large circle that is crisp on one side and melts away on the other (lime on paper, sky on blue, blue on ink), drifting slowly sideways. No window light, no dot grids, no decorative rings or rays.
**Hero.** One big object, centred at y≈1090, everything else empty. **Nothing sits inside boxes**: no tiles with icons, no window frames, no badges; objects hang free at different sizes and depths. An object never enters or crosses the message field. Flat layers must touch the 3D: a line it stands on, a path it follows, a cursor that pulls.
**Transitions.** Mostly a sideways camera: `leave(t, dir, nextColour)` + `enter(t, dir)`; or a journey: put stations 1080 px apart under one null and whip it sideways, ideally joined by one continuous line. The object may also become the next background (`iris`), finishing exactly on the cut. No flashes, no shaking.
**Camera.** Every shot starts closer or tilted (1.3–1.7×, or RY ±20–38), settles in about 0.4 s, drifts, and rushes out. `stage3D` turns only the picture; headlines stay flat. Things move right and left, not only up. S04 is the model for a beat drop: a 3D pen tool flies one bezier line, strikes an anchor on every beat, and an object shoots out of its tip; macro first, wide at the end, everything inside the frame.
**Kashida.** See `kashida.md`. Many key words get one, one per word.
**Eases.** `out` entrances, `inn` exits, `whip` moves, `back`/`settle` for one overshoot, `expo` for an iris. Never linear, except on purpose.
**Sound.** Workshop sounds (wood, paper, glass, clicks), no stock whooshes or tonal glides. `make_foley.py` writes a starter set; real recordings under the same names sound better. Music about 7 LU under the voice at one steady level; effects about 12 LU under. Music only stops where the script stops.

## Helpers worth knowing
`centerLine`, `out`, `typed` + `caretFor`, `obj` (3D loop; `sync:1` keeps loops in phase across scenes), `shot` (full-frame Blender sequence, numbered by film frame), `still` (rounded card showing a real frame of this film), `eye` (drawn flat: iris, ink pupil, one light; `pEllSize(e.iris, 2)` opens the pupil), `disc`, `leave`/`enter`, `rigAt`, `pull`, `selFrame`, `iris`, `ripple`, `flatRing`, `raysAt`, `badge`, `panel`, `punch`/`pop`, `exitS`, `kash`/`pK`, `stage3D`.

**Show the action.** When the voice says "bigger", show scaling as a designer sees it: the outline runs ahead in steps, the ink catches up, a tag counts the percent (S03). "Organised steps" = tiles seen from above that turn out to be stairs (B5), not a chart. A word may be born from the hero («أنت» out of the pupil, S12). A kashida may spring back to the natural word when the next line begins (S14).

**Landings.** When an object hits the floor, no drawn ground line: flat elliptical waves run out from the contact point (S05 `wave`), thick and close first, thin and wide at the end; the last wave can grow into the next background.
