---
name: arabic-motion-film
description: Turn a recorded Arabic voice-over into a finished vertical 9:16 motion-graphics video, built by script in After Effects with Blender 3D objects inside the flat scenes. The voice is the clock - every word, hit and song beat is placed from its measured time. Includes real stretched kashida (مطّة) headlines, a calm layout system, beat-matched music, workshop sound effects, previews, a master and editable .aep and .blend files. Use when the user gives a voice file or script and asks for a موشن جرافيك, فيديو موشن, إعلان, ريل, launch or announcement video, for kashida text animation, or to edit a film made with this skill.
---

# Arabic voice → After Effects + Blender film

The voice is the master clock. Never speed it up, cut it or rewrite it. Everything on screen is placed from its measured word times.
Reply in the user's language. Talk about the picture ("the word opens when you say it"), not about code.

## First time on a computer
1. `python scripts/setup.py` shows what is there and what is missing. `--install` creates `~/.motion_film/venv` and installs the packages; tell the user before you run it (large download).
2. It prints the Python to use. Use that one for every script below (`PY`).
3. The user must tick one box in After Effects by hand: Preferences › Scripting & Expressions › Allow Scripts to Write Files and Access Network. After Effects must be closed while a build runs.
4. Several versions installed? The newest is used. Set `MF_AE` to the folder that holds `aerender` to choose another.
Windows is tested. The macOS paths are written but not tested: if a build fails there, look at `engine/tools.py › run_jsx` first.

## Ask only for what you cannot decide
The voice file; brand colours and logo (one-path SVG) if there are any; a licensed song, or leave to look for one. Decide the rest yourself and show a preview.

## Steps
1. **Project**: `PY scripts/new_project.py "My film" voice.mp3` makes numbered folders, copies the engine, picks installed fonts, writes `12_Scripts/film.json` and one example scene. All later commands run inside `12_Scripts`.
2. **Brand**: `film.json › palette` (roles, not colours: BLUE = main, LIME = accent, INK = dark, PAPER = light, TERRA = the logo object, SKY = soft tint of the main colour). Logo: `03_Design_Assets/mark.svg`. Words needed as 3D or outline shapes: `film.json › outlines`. Then `PY glyphs.py`.
3. **Word times**: `PY <skill>/scripts/words.py "My film"` → `02_Voiceover/words.json`. Read it against the script, fix misheard spellings, tell the user where the voice differs from the script, and follow the voice.
4. **Beat grid**: choose the word where the energy jumps (the drop). `PY <skill>/scripts/vo_beat.py "My film" 13.14` lists tempos whose beats fall on the words.
5. **Song**: a real, licensed track. `PY <skill>/scripts/song.py a.mp3 b.mp3` prints tempo, sections and level. Pick one within 4 % of the grid tempo. Tell the user the title, author and licence limits.
6. **Scene list**: write it before coding. One idea and one hero object per phrase, and how each hero *becomes* the next background. Read `reference/layout-and-motion.md`.
7. **3D, only where flat shapes cannot do it** (about 30 % of the film): `PY blend.py sprite cube pen mark` makes looping objects with alpha; `PY blend.py stills b1_name.py 1.2,1.8` tests a hero shot. Skip this step if Blender is not installed.
8. **Scenes**: one file each, `ae/sNN.jsx`. Look at stills after every change: `PY build.py prev 0.5,1.2,2.0 --check` (sheet in the temp folder it uses, printed by `PY tools.py`; `--check` lists text collisions and margin breaks).
9. **Kashida**: words with one tatweel in `film.json › kashida`, then `PY gly.py` draws them all stretched. Judge every joint zoomed in. See `reference/kashida.md`.
10. **Sound**: edit `make_audio.py`: one cue per visible contact, plus the music plan. Run it, then `PY <skill>/scripts/beat_check.py "My film" .48 13.14`.
11. **Preview**: `PY build.py half`, `PY render.py half 4`, `PY export.py "preview 1"`. Look at frames across the whole film yourself, fix what is wrong, then send it. Change only what the user names in their notes.
12. **Final**, after the user approves the preview: `PY build.py final`, `PY render.py final 4`, `PY export.py "film" final`. `final` = 1440×2560 at 60 fps, enough for social media; `uhd` = 2160×3840. Then `PY compare.py ../10_Previews/preview.mp4 <temp>/film_final.mov` lists frames that differ from the approved preview.

## Learn from the finished film
`examples/launch-film/` holds all fifteen scenes, five Blender shots, the cue list and the settings of the film this skill was made from. Copy the scene that does what you need and change it.

| Need | Look at |
|---|---|
| Opening with a 3D object that lands | `ae/s01.jsx` + `blender/b1_open.py` |
| A cursor pulls a word open | `s02` |
| "Make it bigger", select, turn, glass word | `s03` + `b2_glass.py` |
| Beat drop: a pen tool draws, objects shoot out | `s04` |
| Type a command, it is carried out, landing waves | `s05` |
| Identity and interface | `s06` |
| Flat path moves a 3D object | `s07` + `b3_dallah.py` |
| The film shows itself on a strip | `s08` |
| One line joins design, motion and edit | `s09` |
| Everything stops | `s10` |
| Deliberately ordinary, then the good version | `s11`, `s12` |
| Tiles that turn out to be stairs | `s12` + `b5_steps.py` |
| A word comes out of an eye | `s12` |
| 3D kashida | `s13` + `b4_ibdai.py` |
| Call to action | `s14`, `s15` |

The example scenes use objects and outlines that a new project does not have: render the sprites they name (`obj("…")`) and add the `outlines` they need first.

## Quality gate
- Every `--check` line explained: a hit during an entrance is fine, a lasting one is not.
- Nothing cut by the frame, nothing under 60 px from the sides, no text over drawings, two headline lines at most.
- `export.py` reports the right frame count, no black or frozen moments, −14 LUFS ±0.3, peak under −1 dB.
- Say plainly what was only measured (you cannot hear the sound) and what was not checked.
- When something breaks, read `reference/gotchas.md` first.
