# Things that break without telling you

- `tools.py` runs After Effects without a window (`AfterFX.com -noui -r script.jsx` on Windows). Do not call `app.newProject()` there: the script dies silently. `AfterFX.exe --version` opens the window and hangs.
- No log after a build? `build.py` prints the last file reached. Usual causes: an image sequence that Blender is still writing (its placeholder is a 0-byte file: wait for the render), double quotes inside an expression string, a palette name given as an array.
- The JSX must be ASCII (`build.py` converts Arabic to `\uXXXX`).
- ExtendScript reads chained `a ? b : c ? d : e` wrongly. Use a lookup object or brackets.
- Numeric effect parameters must be passed as Numbers to `property()`.
- `saveFrameToPng` returns before the file exists; the build waits for the files.
- Two position keys closer than one frame overwrite each other: a move that must end before the next beat has to end one frame earlier.
- Source Text expressions: use `String(value.text || value)`.
- aerender fails on non-ASCII project paths: the build saves to an ASCII temp folder (`python tools.py` prints it) and `export.py NAME final` saves the project again inside `05_After_Effects`, so its links survive a move (`save_aep.py --check` lists missing files).
- Several aerender jobs at once are fine; joining their ProRes pieces needs no re-encode.
- The font merges the tatweel through `liga`; `gly.py` turns that off.
- Song tempo from a detector is a little off. A 0.05 BPM error is 50 ms after a minute; check with `beat_check.py`.
- 3D hero shots are rendered at 1440×2560 and scaled 1.5× in the `uhd` comp. That is exactly the size of `final`. For native 4K raise `resolution_x/y` in `kit.py › reset` (about 2.3× the render time).
- Once, After Effects drew every Arabic word as overlapping letters for a whole session; the same script was fine on the next run. Always compare the master with the checked preview: `compare.py preview.mp4 master.mov` lists frames that differ.
- The build says After Effects stopped without a log on a new computer: the scripting box in Preferences is off, After Effects is open, or a first-run dialog is waiting. Open it once by hand, close it, try again.
- The After Effects project links to files by path. Send the whole project folder, not only the `.aep`.
- Fonts and songs have licences: do not pack them into something you pass on; link to where they come from.
