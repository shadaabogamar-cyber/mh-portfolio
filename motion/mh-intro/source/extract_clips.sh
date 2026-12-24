#!/bin/sh
# Frame sequences of the featured works (run from the repository root).
W=site/media/works; O=motion/mh-intro/source/assets/clips
x() { mkdir -p "$O/$1"; ffmpeg -v error -y -ss "$3" -t "$4" -i "$W/$2.mp4" -vf "fps=30,$5" -q:v 2 "$O/$1/%03d.jpg"; }
F=scale=1920:1080:flags=lanczos
x cab logoanim-cab 1.0 2.6 $F
x mahmoud logoanim-mahmoud 3.4 3.2 $F
x auctions motion-auctions 0 1.6 $F
x idea logoanim-ieda 5.0 2.6 crop=640:360:40:460,$F
x ramadan motion-ramadan 9.0 2.6 crop=1080:608:0:0,$F
x salamtak motion-salamtak 9.2 1.8 $F
x r1 reel-caramel 7.7 2.6 crop=568:1280:36:0,scale=480:1080
x r2 motion-cab-3d 5.6 2.6 crop=568:1280,scale=480:1080
x r3 reel-oreo 1.4 2.6 crop=568:1280,scale=480:1080
x r4 reel-focus 1.0 2.6 crop=568:1280,scale=480:1080
