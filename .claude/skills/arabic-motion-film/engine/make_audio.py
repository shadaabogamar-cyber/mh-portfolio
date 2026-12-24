"""make_audio.py - the film's cue list (every sound sits on the exact visual contact) and the music plan. Edit it, then run it."""
from mix_lib import *
fol(.10, 'Wood-hit 1', -11, 0, .2, 'hero lands', rate=.8); fol(.72, 'Button', -14, 0, .1, 'accent word'); page(1.98, -10)
# src: your licensed song. bpm: from song.py. beat: seconds per beat of the film grid (vo_beat.py). drop: song time of its drop after fitting. parts: (film in, film out, beats after the drop)
MUSIC = dict(src='../07_Music/source/SONG.mp3', bpm=124.0, beat=.48, drop=15.35, soft_until=0, end=DUR - .7, parts=[(0, DUR - .7, 0)])
if __name__ == '__main__': mix(MUSIC)
