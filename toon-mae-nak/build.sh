#!/bin/bash
# Full build: frames -> old-cartoon finish -> captions -> sound mix.
set -e
cd "$(dirname "$0")"
RAW=${RAW:-build-raw.mp4}; OUT=${OUT:-mae-nak-test.mp4}
[ -f "$RAW" ] || node render.js build-raw.mp4 30
python3 captions.py assets/words.json captions.ass > /dev/null
python3 sound.py assets/voice.wav mix.wav
# finish: soften ink, unsharp rim, colour bleed + 2px off-register, warm tone, lifted blacks, vignette, luma grain.
# captions are burned AFTER the finish so the text stays crisp.
ffmpeg -y -v error -i "$RAW" -i mix.wav -filter_complex "\
[0:v]gblur=sigma=0.7,unsharp=5:5:0.6:5:5:0,\
chromashift=cbh=2:crh=-2,\
colorbalance=rs=.04:gs=.0:bs=-.03:rm=.03:bm=-.02,\
curves=all='0/0.05 0.5/0.5 1/0.97',\
vignette=angle=PI/5,\
noise=c0s=4:c0f=t,\
format=yuv420p,\
subtitles=captions.ass:fontsdir=assets/fonts[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]" \
-map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "done -> $OUT"
