#!/usr/bin/env python3
"""Study a motion video: search YouTube, read a transcript, or build a contact sheet."""
import argparse, json, math, re, subprocess, sys
from pathlib import Path


def ytdlp(*args):
    try:
        import yt_dlp  # noqa: F401
    except ImportError:
        sys.exit("yt-dlp is missing: install it in a venv and run this script with that python")
    return subprocess.run([sys.executable, "-m", "yt_dlp", "--retries", "0",
                           "--extractor-retries", "0", *args], capture_output=True, text=True)


def search(a):
    r = ytdlp("--flat-playlist", "--print",
              "%(id)s | %(title)s | %(channel)s | %(duration)ss | %(view_count)s views",
              f"ytsearch{a.n}:{a.query}")
    print(r.stdout or r.stderr)
    return 0 if r.stdout else 1


def transcript(a):
    m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/|^)([\w-]{11})(?![\w-])", a.video)
    if not m:
        sys.exit("not a YouTube link or id")
    vid, out = m[1], Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    src = out / f"{vid}.{a.lang}.json3"
    if not src.exists():
        r = ytdlp("--ignore-no-formats-error", "--skip-download", "--write-subs",
                  "--write-auto-subs", "--sub-langs", a.lang, "--sub-format", "json3",
                  "-o", str(out / "%(id)s"), f"https://www.youtube.com/watch?v={vid}")
        if not src.exists():
            if "429" in r.stderr:
                sys.exit("YouTube is rate limiting (429). Stop and try again later.")
            sys.exit(f"no '{a.lang}' transcript\n{r.stderr[-800:]}")
    text, last = "", -99
    for e in json.loads(src.read_text(encoding="utf-8")).get("events", []):
        t = "".join(s.get("utf8", "") for s in e.get("segs", [])).replace("\n", " ").strip()
        if not t:
            continue
        s = e["tStartMs"] // 1000
        if s - last >= 30:
            text += f"\n[{s // 60}:{s % 60:02d}] "
            last = s
        text += t + " "
    dst = out / f"{vid}.txt"
    dst.write_text(text.strip() + "\n", encoding="utf-8")
    print(dst)


def frames(a):
    f = Path(a.file).resolve()
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", str(f)], capture_output=True, text=True)
    if p.returncode:
        sys.exit(p.stderr)
    dur = a.dur or float(p.stdout) - a.start
    if dur <= 0:
        sys.exit("--start is past the end of the video")
    fps = a.fps or min(4, 40 / dur)
    n = max(1, math.ceil(dur * fps))
    if n > 80:
        sys.exit(f"{n} frames is too many for one sheet: lower --fps or --dur")
    cols = min(8, n)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    dst = out / f"{f.stem}_sheet_{a.start:g}s_{dur:.1f}s.png"
    vf = f"fps={fps},scale=240:-2,tile={cols}x{math.ceil(n / cols)}:padding=4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a.start), "-t", str(dur),
                    "-i", str(f), "-vf", vf, "-frames:v", "1", str(dst)], check=True)
    print(f"{dst}\nleft to right, top to bottom; one frame every {1 / fps:.3f}s from {a.start:g}s")


p = argparse.ArgumentParser(description=__doc__)
s = p.add_subparsers(required=True)
c = s.add_parser("search"); c.add_argument("query"); c.add_argument("-n", type=int, default=6); c.set_defaults(f=search)
c = s.add_parser("transcript"); c.add_argument("video"); c.add_argument("--lang", default="en"); c.add_argument("--out", required=True); c.set_defaults(f=transcript)
c = s.add_parser("frames"); c.add_argument("file"); c.add_argument("--out", required=True)
c.add_argument("--start", type=float, default=0); c.add_argument("--dur", type=float); c.add_argument("--fps", type=float); c.set_defaults(f=frames)
a = p.parse_args()
sys.exit(a.f(a))
