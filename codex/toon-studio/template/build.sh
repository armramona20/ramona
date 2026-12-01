#!/bin/bash
# frames (3D) -> old-cartoon finish -> Thai captions -> sound mix -> mp4 (1080x1920, 30 fps, -14 LUFS)
# env: RAW (rendered frames mp4), OUT, VOICE, WORDS, CAPS, SFX
set -e
cd "$(dirname "$0")"
RAW=${RAW:-film-raw.mp4}; OUT=${OUT:-film.mp4}; VOICE=${VOICE:-assets/voice.wav}; WORDS=${WORDS:-assets/words.json}; CAPS=${CAPS:-captions.json}; SFX=${SFX:-sfx.json}
[ -f "$RAW" ] || node render3d.js "$RAW" 30 film.html
python3 captions.py "$WORDS" "$CAPS" captions.ass > /dev/null
python3 sound.py "$VOICE" "$SFX" mix.wav
# finish: soften ink, unsharp rim, colour off-register, warm tone, lifted blacks, vignette, luma grain; captions burned AFTER the finish.
ffmpeg -y -v error -i "$RAW" -i mix.wav -filter_complex "\
[0:v]gblur=sigma=0.7,unsharp=5:5:0.6:5:5:0,chromashift=cbh=2:crh=-2,\
colorbalance=rs=.04:bs=-.03:rm=.03:bm=-.02,curves=all='0/0.05 0.5/0.5 1/0.97',\
vignette=angle=PI/5,noise=c0s=4:c0f=t,format=yuv420p,\
subtitles=captions.ass:fontsdir=assets/fonts[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]" \
-map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "done -> $OUT"
