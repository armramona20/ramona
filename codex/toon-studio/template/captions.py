"""Thai caption chunks timed from Whisper character timings -> ASS subtitles.
Usage: python3 captions.py words.json captions.json captions.ass
captions.json = {
  "lines": [["chunk", "chunk", ...], ...],   # one list per spoken line, same order/count as Whisper segments;
                                               # 1-3 words per chunk, spelled from the script (not from Whisper)
  "low":   [[start, end], ...],              # optional: time ranges (tight face close-ups) where captions drop to the bottom
  "big":   {"chunk text": "red"}             # optional: punchline chunks drawn bigger ("red" or "yellow")
}
If Whisper split the audio into a different number of segments than "lines", merge/split lines to match first.
"""
import json, sys

words, cfg, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
segs = json.load(open(words)); cfg = json.load(open(cfg))
LINES, LOW, BIG = cfg['lines'], cfg.get('low', []), cfg.get('big', {})
if len(segs) != len(LINES):
    sys.exit(f'Whisper has {len(segs)} segments but captions.json has {len(LINES)} lines: merge/split lines to match.')

def ts(t):
    return f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'

events = []
for seg, chunks in zip(segs, LINES):
    ct = []
    for w in seg['words']:
        txt = w['w'].strip(); n = max(1, len(txt))
        for i in range(n): ct.append(w['s'] + (w['e'] - w['s']) * i / n)
    total = sum(len(c) for c in chunks); acc = 0; starts = []
    for c in chunks:
        starts.append(ct[min(len(ct) - 1, round(acc / total * len(ct)))]); acc += len(c)
    for i, c in enumerate(chunks):
        a = starts[i]; b = starts[i + 1] if i + 1 < len(chunks) else seg['end'] + 0.25
        events.append((a, max(b, a + 0.35), c))

HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Kanit ExtraBold,96,&H001AE2FF,&H001AE2FF,&H00080B17,&H64000000,0,0,0,0,100,100,0,0,1,8,3,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
out = HEAD
for a, b, c in events:
    tag = ''
    if c in BIG: tag += r'\fs150' + (r'\3c&H00100030&' if BIG[c] == 'red' else '')
    if any(lo <= a < hi for lo, hi in LOW): tag += r'\an2\pos(540,1770)'
    # arrives dim for ~3 frames, then full, with a small pop
    out += f'Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{{tag}\\alpha&H90&\\fscx88\\fscy88\\t(0,100,\\alpha&H00&\\fscx100\\fscy100)}}{c}\n'
open(out_path, 'w').write(out)
for a, b, c in events: print(f'{a:6.2f}-{b:6.2f} {c}')
