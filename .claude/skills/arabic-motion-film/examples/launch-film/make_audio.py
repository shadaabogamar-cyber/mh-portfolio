"""make_audio.py -> 11_Audio_Stems/{VO_voiceover,MUSIC_bed,SFX_stem,MIX_master}.wav for this film: the cue list and the music plan. The engine is mix_lib.py."""
from mix_lib import *
# S01
fol(.02, 'Metal Sword', -25, 0, .15, 'burst falls', d=.22, a=.35); fol(.27, 'Wood-hit 1', -10, 0, .2, 'burst lands', rate=.8); cue(.46, 'stretch', -22, 0, .12, 'kashida', d=.5); fol(.94, 'Box Empty', -7, 0, .15, 'OPUS lands', lo=40); fol(.94, 'Wood-hit 3', -13, 0, .2, 'OPUS lands')
fol(1.24, 'Wood-hit 2', -11, .2, .18, '5 lands'); fol(1.82, 'Button', -14, .05, .1, 'the point drops'); fol(2.08, 'Thud Sharp', -9, -.2, .15, '6 lands'); fol(2.08, 'Box Empty', -10, 0, .12, '6 lands', lo=40); page(2.62, -11)
# S02
fol(3.13, 'Click Sharp 2', -13, -.3, .1, 'cursor grabs the word'); cue(3.16, 'stretch', -16, -.1, .12, 'kashida is pulled', d=.46); fol(3.63, 'Suitcase Clip', -18, -.3, .1, 'lets go'); fol(3.70, 'Paper Slide', -21, 0, .08, 'word is squeezed shut', d=.2, lo=250); fol(3.90, 'Camera', -14, 0, .12, 'eye opens')
fol(4.10, 'Switch 4', -20, -.4, .08, 'looks left'); fol(4.31, 'Switch 4', -20, .4, .08, 'looks right'); fol(4.62, 'Lock 2', -16, 0, .1, 'eye shuts, bar is born')
# S03: every order is typed, sent, done
fol(4.84, 'Camera Zoom', -21, .2, .08, 'camera flies to the words', d=.4)
for a, b, n in ((5.06, 5.66, 9), (6.50, 6.90, 5), (7.34, 7.82, 7), (8.24, 8.74, 7), (9.26, 9.33, 2), (9.92, 10.38, 8), (11.0, 11.74, 12), (12.34, 12.84, 8)): keys(a, b, n, -21, -.2)
for t in (5.80, 6.98, 9.33, 10.14, 11.02, 13.0): fol(t, 'Click Down', -15, -.4, .08, 'send')
fol(5.88, 'Paper 2', -18, .1, .15, 'the lime closes into one calm circle', d=.5); fol(6.24, 'Wood-hit 2', -17, 0, .12, 'line docks on top'); fol(7.42, 'Switch 4', -19, .3, .08, 'scale tag'); fol(7.46, 'Zipper', -20, -.2, .08, 'outlines run ahead', d=.2, lo=300, rate=1.2); fol(7.79, 'Suitcase Clip', -14, 0, .1, 'the ink catches up')
fol(8.36, 'Zipper', -17, -.2, .08, 'more outlines run ahead', d=.28, lo=250); fol(8.75, 'Wood-hit 1', -10, 0, .18, 'the ink catches up'); fol(8.76, 'Box Empty', -13, 0, .12, 'the ink catches up', lo=45); fol(8.80, 'Paper Slide', -22, 0, .1, 'last lines ring out', d=.3, lo=300)
fol(9.35, 'Hammer 2', -9, 0, .15, 'STOP'); fol(9.63, 'Button', -14, -.1, .12, 'pixel lands on the alef'); fol(9.79, 'Wood-hit 4', -20, -.1, .12, 'second small bounce', rate=1.2)
fol(10.18, 'Glass Clink 4', -12, -.1, .35, 'tap: ink turns to glass'); fol(10.36, 'Glass Clink 2', -18, .2, .35, 'glass spreads'); fol(10.98, 'Camera Zoom', -17, 0, .08, 'camera orbits', d=1.4); fol(12.44, 'Lock', -17, 0, .1, 'camera stops')
# S04 drop: the pen strikes an anchor on every beat, and something flies out of the tip
fol(13.14, 'Hammer', -8, 0, .15, 'drop'); fol(13.14, 'Box Empty', -7, 0, .12, 'drop', lo=40)
for k, t in enumerate((13.62, 14.10, 14.58, 15.06)): p = (.3, 0, -.4, .4)[k]; fol(t - .30, 'Pencil Drawing', -17, p * .5, .05, 'the pen draws', d=.30, a=.12 * k); fol(t + .01, 'Click Sharp 2', -13, p, .1, 'anchor'); fol(t + .02, 'Wood-hit %d' % (k + 1), -12, p * .4, .15, 'object shoots out')
fol(15.24, 'Suitcase Clip', -15, 0, .12, 'all of it folds into Claude')
cue(14.48, 'stretch', -19, 0, .12, 'kashida', d=.44); page(15.34, -12, 1)
# S05
fol(15.46, 'Paper Slide', -22, -.4, .06, 'Claude rolls left', d=.3, lo=200); fol(16.18, 'Glass Clink 5', -17, 0, .3, 'Claude'); cue(16.26, 'stretch', -17, 0, .12, 'kashida', d=.5); fol(16.90, 'Paper 2', -19, 0, .1, 'line opens', d=.3); keys(16.96, 17.42, 12, -19); fol(17.58, 'Click Sharp 2', -8, -.4, .12, 'send')
fol(17.60, 'Paper 2', -20, 0, .08, 'the line closes', d=.18); fol(17.66, 'Paper Slide', -23, .5, .06, 'cube flies in', d=.24, lo=220); fol(17.94, 'Ball', -8, 0, .2, 'cube drops', lo=40); fol(17.94, 'Box Empty', -9, 0, .15, 'cube drops, body', lo=38); fol(17.98, 'Paper 2', -24, 0, .15, 'waves run out', d=.36, lo=300); fol(18.12, 'Ball', -17, 0, .15, 'small second touch', lo=45); page(18.34, -11)
# S06
fol(18.60, 'Wood-hit 2', -15, 0, .15, 'letter stands'); cue(18.94, 'stretch', -20, 0, .12, 'kashida', d=.4)
for i in range(4): fol(19.02 + i * .05, 'Switch 4', -19, .5 - i * .33, .08, 'colours roll in')
fol(19.40, 'Paper 2', -17, .3, .08, 'camera whips sideways', d=.3)
for i in range(3): fol(19.80 + i * .09, 'Wood-hit 4', -19, -.4 + i * .3, .1, 'loose pieces hang', rate=1.1)
cue(20.06, 'stretch', -22, 0, .12, 'kashida', d=.4); fol(20.35, 'Click Sharp 2', -8, .3, .12, 'button'); page(20.68, -11, 1)
# S07
fol(20.86, 'Pencil Drawing', -20, 0, .05, 'wire cube', d=.4); fol(21.24, 'Zipper', -18, 0, .1, 'wireframe is woven', d=.45, lo=220); fol(21.72, 'Polaroid', -18, 0, .12, 'surface scans up', d=.5); fol(22.16, 'Spoon on cup', -13, .2, .25, 'pot is done')
for i, (t, p) in enumerate(((22.72, -.4), (23.10, .4), (23.46, 0))): fol(t, 'Spoon on cup' if i == 1 else 'Glass Clink 2', -17, p, .2, 'pot lands'); fol(t, 'Box Empty', -13, p, .1, 'pot lands, body', lo=45); fol(t + .02, 'Switch 3', -20, p, .06, 'keyframe')
cue(23.12, 'stretch', -22, 0, .12, 'kashida', d=.4)
# S08 break
fol(23.72, 'Lock', -7, 0, .15, 'everything stops'); fol(23.80, 'Camera Zoom', -19, 0, .1, 'pull-back', d=.6); fol(24.44, 'Wood-hit 1', -13, 0, .2, 'strip rests', rate=.8); fol(25.16, 'Click Down', -12, .3, .1, 'strip is grabbed'); fol(25.20, 'Zipper', -17, 0, .1, 'strip rewinds sideways', lo=250, d=.95); cue(25.84, 'stretch', -19, 0, .15, 'kashida', d=.4); fol(26.24, 'Lock 2', -15, -.3, .1, 'at the first frame'); page(26.58, -11)
# S09 one line, one journey
fol(26.72, 'Pencil Drawing', -19, 0, .05, 'the line is drawn', d=.36); fol(26.92, 'Wood-hit 2', -15, 0, .15, 'letter stands'); cue(26.72, 'stretch', -22, 0, .12, 'kashida', d=.36)
for t in (27.18, 27.92, 28.78): fol(t, 'Paper 2', -18, -.3, .08, 'camera whips sideways', d=.26)
fol(27.36, 'Zipper', -19, 0, .08, 'cube rides the curve', d=.46, lo=300, rate=1.2); fol(27.86, 'Suitcase Clip', -17, -.4, .1, 'arrives'); fol(28.14, 'Polaroid', -20, 0, .06, 'the voice stands up', d=.2)
fol(28.46, 'Scissors', -12, .1, .1, 'cut'); fol(28.72, 'Lock 2', -14, 0, .1, 'joined again'); fol(29.36, 'Wood-hit 1', -11, 0, .2, 'Claude'); fol(29.36, 'Glass Clink 5', -17, 0, .3, 'Claude'); cue(29.42, 'stretch', -18, 0, .15, 'kashida', d=.44)
# S10
fol(30.17, 'Switch', -9, 0, .15, 'everything goes dark'); fol(30.31, 'Thud Sharp', -9, 0, .2, 'cube becomes the dot'); cue(30.28, 'stretch', -15, 0, .2, 'kashida', d=.46)
# S11 ordinary: dry office sounds, nothing else
keys(31.02, 31.48, 12, -22); fol(31.68, 'Click Down', -18, 0, 0, 'plain click'); 
for i in range(3): fol(31.76 + i * .16, 'Paper 3', -25, 0, 0, 'plain result', d=.08)
fol(32.60, 'Creak', -21, 0, .05, 'the frame sags', d=.3)
# S12
page(33.12, -8, 1); fol(33.44, 'Suitcase Clip', -15, 0, .1, 'the reference settles'); cue(33.52, 'stretch', -20, 0, .12, 'kashida', d=.36)
for t in (33.98, 34.98): fol(t, 'Paper 2', -18, .3, .08, 'camera whips sideways', d=.26)
for i, t in enumerate((34.16, 34.40, 34.64, 34.88)): fol(t, 'Wood-hit %d' % (i + 1), -13, .5 - i * .33, .12, 'step %d' % (i + 1), rate=.92 + .06 * i)
fol(35.12, 'Camera', -14, 0, .12, 'eye opens'); fol(35.40, 'Switch 4', -20, -.3, .08, 'looks'); fol(35.56, 'Switch 4', -19, 0, .08, 'looks at you'); fol(35.66, 'Camera Zoom', -20, 0, .1, 'the pupil opens', d=.2); fol(35.80, 'Wood-hit 2', -14, 0, .2, 'the word is out'); page(36.12, -11)
# S13
fol(36.26, 'Glass Clink 2', -18, .4, .35, 'camera passes the letters'); fol(36.52, 'Glass Clink 5', -20, -.2, .35, 'camera passes the letters'); fol(36.76, 'Camera Zoom', -18, 0, .1, 'pull-back', d=.28); fol(37.0, 'Glass Clink 4', -12, 0, .4, 'glass word stands'); cue(36.94, 'stretch', -17, 0, .25, 'glass kashida', d=.42); page(37.74, -11)
# S14
fol(38.36, 'Box Empty', -9, 0, .15, 'skill card stops', lo=40); fol(38.36, 'Wood-hit 3', -13, 0, .2, 'skill card stops'); cue(38.20, 'stretch', -20, 0, .12, 'kashida', d=.32); fol(38.72, 'Suitcase Clip', -18, 0, .1, 'the word springs back'); fol(38.54, 'Paper Slide', -21, 0, .06, 'word moves up', d=.2, lo=250)
for i, t in enumerate((38.98, 39.18, 39.38, 39.58)): p = .5 if i % 2 == 0 else -.5; fol(t - .30, 'Paper Slide', -21, p, .05, 'piece flies in', d=.22, lo=250); fol(t, 'Suitcase Clip', -14, p * .2, .1, 'the card takes it', rate=.94 + .06 * i)
page(39.92, -11, 1)
# S15
fol(40.22, 'Paper 2', -20, 0, .1, 'comment field', d=.2); keys(40.32, 40.60, 5, -17); cue(40.38, 'stretch', -18, 0, .15, 'kashida', d=.46); fol(40.74, 'Click Sharp 2', -7, -.4, .12, 'send'); fol(41.02, 'Paper Slide', -17, -.4, .06, 'skill slides in', d=.3, lo=250)
fol(41.46, 'Wood-hit 1', -12, -.3, .2, 'skill arrives'); fol(41.52, 'Glass Clink 5', -16, .2, .3, 'notification'); cue(41.56, 'stretch', -22, .2, .12, 'kashida', d=.38); fol(42.46, 'Button', -18, -.4, .1, 'send pulses'); fol(42.94, 'Wood-hit 2', -19, -.3, .15, 'card nods'); fol(43.38, 'Paper Flip', -14, 0, .15, 'closes on the opening colour', d=.12)

MUSIC = dict(src='../07_Music/source/Eugenio Mininni - Deep Urban (Mixkit).mp3', bpm=124.0, beat=.48, drop=15.351, soft_until=13.0, end=42.78,
             parts=[(0, 23.70, -13.14 / .48), (25.14, 30.17, 32), (33.18, 42.78, 320)])          # music stops twice: at the reveal and at "watch out"
if __name__ == '__main__': mix(MUSIC)
