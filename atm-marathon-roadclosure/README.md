# ปิดถนนจัดมาราธอน คนกรุงเทพฯ ได้อะไร? · code animation clip (9:16, 59.5s)

**Output:** `atm-marathon-roadclosure.mp4` – 1080x1920, 30fps, the supplied voiceover (`voiceover.wav`) + an original beat (`music.py`). Cover: `cover.jpg` (`node cover.js`).

9 scenes timed to word timestamps from the voiceover (`SC` and `data-in` in `index.html`):
hook (ปิดถนน 30 สาย / 70,000 นักวิ่ง) · drama + event name + 92 ประเทศ (crowd footage) · runners vs. commuters split (elite footage + traffic jam) ·
why downtown? · not just sport: tourism + income · Tokyo / London / New York · who gains (hotel / restaurant / people ?) · organiser management? · A/B poll.

Footage in `assets/footA` / `assets/footB` comes from the supplied TikTok clips (captions cropped off, original audio not used). The official event poster and the other outlet's news graphic were not used.
Rebuild: `./build.sh` (node + playwright, ffmpeg, numpy).
