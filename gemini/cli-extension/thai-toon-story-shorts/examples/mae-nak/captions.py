"""Thai caption chunks timed from Whisper character timings -> ASS subtitles.
Usage: python3 captions.py assets/words.json captions.ass
Chunks follow the script (spelling from the script, not Whisper); each chunk is placed
by its character position inside the spoken line.
"""
import json, sys

LINES = [
    ['มะนาวลูกหนึ่ง', 'กลิ้งตก', 'ร่องพื้นบ้าน', 'แล้วแขน', 'ของเมียเขา', 'ก็ยืดยาว', 'ลงไปเก็บ'],
    ['ชายคนนี้', 'ชื่อมาก', 'เพิ่งกลับ', 'จากสงคราม'],
    ['ที่บ้าน', 'มีนาก', 'เมียที่รักที่สุด', 'กับลูกน้อย', 'รออยู่'],
    ['แต่ทั้งหมู่บ้าน', 'ไม่มีใครกล้า', 'เดินผ่าน', 'บ้านหลังนี้'],
    ['เพื่อนบ้าน', 'แอบกระซิบว่า', 'บ้านนี้', 'ไม่มีคนอยู่', 'มานานแล้ว'],
    ['มากไม่เชื่อ', 'จนคืนนั้น', 'เขาเห็น', 'แขนข้างนั้น', 'ด้วยตาตัวเอง'],
    ['เพราะนาก', 'ตายตอนคลอดลูก', 'ตั้งแต่เขา', 'ยังไม่กลับบ้าน'],
    ['และคนที่รอเขา', 'อยู่ทุกคืน', 'คือผี'],
]
segs = json.load(open(sys.argv[1]))
assert len(segs) == len(LINES), (len(segs), len(LINES))


def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'


events = []
for seg, chunks in zip(segs, LINES):
    # per-character time table from Whisper (spread each token's chars across its span)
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
    big = r'\fs150\3c&H00100030&' if c == 'คือผี' else ''
    # tight face close-ups (whisper, shock, ghost) and the grab: drop the caption to the bottom, clear of mouths/hands
    if c == 'ลงไปเก็บ' or any(lo <= a < hi for lo, hi in [(25.2, 27.7), (35.9, 37.9), (45.95, 47.4)]): big += r'\an2\pos(540,1770)'
    # arrives dim for ~3 frames, then full, with a small pop
    out += f'Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{{big}\\alpha&H90&\\fscx88\\fscy88\\t(0,100,\\alpha&H00&\\fscx100\\fscy100)}}{c}\n'
open(sys.argv[2], 'w').write(out)
for a, b, c in events: print(f'{a:6.2f}-{b:6.2f} {c}')
