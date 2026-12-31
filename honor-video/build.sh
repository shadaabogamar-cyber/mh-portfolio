#!/bin/bash
# Builds the finished video from content.json.
#   ./build.sh                      landscape 1920x1080 -> out/final.mp4
#   SHAPE=vertical ./build.sh       vertical 1080x1920  -> out/final-vertical.mp4
#   CONTENT=/path/other.json        other names;  MUSIC=/path/song.mp3  your own licensed track
#   SKIP_RENDER=1                   reuse the last picture (sound or logo changes only)
set -e; cd "$(dirname "$0")"
[ -d node_modules/three ] || npm i --silent
python3 -c 'import numpy, scipy' 2>/dev/null || pip install -q numpy scipy
v=""; pos="44:40"; [ "$SHAPE" = vertical ] && v="-vertical" && pos="54:170"
if [ -n "$SKIP_RENDER" ]; then node render.mjs timing; else node render.mjs film "${WORKERS:-4}"; fi
python3 audio.py
enc="-c:v libx264 -preset veryfast -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest"
if [ -f logo.png ]; then
  ffmpeg -v error -y -i out/picture$v.mp4 -i out/sound.wav -loop 1 -framerate 30 -i logo.png \
    -filter_complex "[2:v]scale=124:-1,format=rgba,fade=in:st=0.5:d=0.6:alpha=1[l];[0:v][l]overlay=$pos:shortest=1[v]" -map "[v]" -map 1:a $enc out/final$v.mp4
else ffmpeg -v error -y -i out/picture$v.mp4 -i out/sound.wav $enc out/final$v.mp4; fi
echo "out/final$v.mp4"
