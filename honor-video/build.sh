#!/bin/bash
# Builds out/final.mp4 from content.json (or CONTENT=/path/other.json ./build.sh)
set -e; cd "$(dirname "$0")"
[ -d node_modules/three ] || npm i --silent
python3 -c 'import numpy, scipy' 2>/dev/null || pip install -q numpy scipy
node render.mjs film "${WORKERS:-4}"
python3 audio.py
ffmpeg -v error -y -i out/picture.mp4 -i out/sound.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest out/final.mp4
ffmpeg -v error -y -i out/final.mp4 -c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -c:a copy -movflags +faststart out/share.mp4
echo "out/final.mp4 (full quality), out/share.mp4 (lighter)"
