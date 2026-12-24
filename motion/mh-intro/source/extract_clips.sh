#!/bin/sh
# Frame sequences of the featured works (run from the repository root).
W=site/media/works; O=motion/mh-intro/source/assets/clips
x() { mkdir -p "$O/$1"; ffmpeg -v error -y -ss "$3" -t "$4" -i "$W/$2.mp4" -vf "fps=30,$5" -q:v 2 "$O/$1/%03d.jpg"; }
F=scale=1920:1080:flags=lanczos
x mahmoud logoanim-mahmoud 3.4 3.2 $F
x idea logoanim-ieda 5.0 2.6 crop=640:360:40:460,$F
x ramadan motion-ramadan 9.0 2.6 crop=1080:608:0:0,$F
x r1 reel-caramel 7.7 2.6 crop=568:1280:36:0,scale=480:1080
x r3 reel-oreo 1.4 2.6 crop=568:1280,scale=480:1080
x r4 reel-focus 1.0 2.6 crop=568:1280,scale=480:1080
x driver motion-salamtak 19.4 2.6 scale=1920:1080:flags=lanczos
x skate vfx-skate 6.3 3.6 scale=1920:1080:flags=lanczos
x q1 motion-keep-lane 0.6 2.2 scale=960:540:flags=lanczos
x q2 motion-road-lanes 22.4 2.2 scale=960:540:flags=lanczos
x q3 motion-wated 0.2 2.2 scale=960:540:flags=lanczos
x q4 motion-alagha 0.4 2.2 scale=960:540:flags=lanczos
x q5 motion-keep-lane 35.2 2.2 scale=960:540:flags=lanczos
x q6 motion-transport 46.4 2.2 scale=960:540:flags=lanczos
x q7 motion-traction 4.8 2.2 scale=960:540:flags=lanczos
x q8 motion-association 50.4 2.2 scale=960:540:flags=lanczos
x r2 motion-sama 1.5 2.6 crop=568:1280,scale=480:1080
x w1 reelv-destinations 4.3 1.0 crop=720:1215,scale=640:1080
x w2 reelv-destinations 6.3 1.0 crop=720:1215,scale=640:1080
x w3 reelv-summer 10.9 1.0 crop=720:1215,scale=640:1080
x w4 reelv-summer 8.0 1.0 crop=720:1215,scale=640:1080
x w5 reelv-destinations 17.0 1.0 crop=720:1215,scale=640:1080
x w6 reelv-destinations 11.6 1.0 crop=720:1215,scale=640:1080
x w7 reelv-made-with-love 12.2 1.0 crop=720:1215,scale=640:1080
x w8 reelv-made-with-love 21.95 1.0 crop=720:1215,scale=640:1080
x w9 reel-caramel-square 23.4 1.0 crop=426:720,scale=640:1080:flags=lanczos
x w10 reelv-summer 29.6 1.0 crop=720:1215,scale=640:1080
x w11 reelv-summer 41.0 1.0 crop=720:1215,scale=640:1080
x w12 reelv-novelist 18.0 1.0 crop=720:1215,scale=640:1080
x w13 reelv-made-with-love 31.0 1.9 crop=720:1215,scale=640:1080
x w14 reelv-summer 39.0 1.9 crop=720:1215,scale=640:1080
x w15 reelv-albayan-memories 11.0 1.9 crop=720:1215,scale=640:1080
x auc motion-auctions 70.7 1.6 $F
x a1 motion-auctions 4.4 1.6 crop=976:596:166:42
x a2 motion-auctions 46.9 1.6 crop=976:596:166:42
x a3 motion-auctions 50.9 1.6 crop=976:596:166:42
x city motion-road-lanes 37.1 3.2 $F
# Flexe film: the 1080x1920 original is not in this repository; pass its path as FLEXE=...
y() { mkdir -p "$O/$1"; ffmpeg -v error -y -ss "$2" -t 2.2 -i "$FLEXE" -vf "fps=30,scale=608:1080:flags=lanczos" -q:v 2 "$O/$1/%03d.jpg"; }
if [ -n "$FLEXE" ]; then y f1 0.55; y f2 6.75; y f3 12.1; y f4 20.9; y f5 23.4; fi
