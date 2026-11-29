# ประวัติ ภูมิ จิราธิวัฒน์ · code animation clip (9:16, 128.5s)

**Output:** `phum-jirathiwat-bio.mp4` – 1080x1920, 30fps, the supplied voiceover (`voiceover.wav`) + an original calm score (`music.py`). Cover: `cover.jpg` (`node cover.js`).

14 scenes, each cut and text entrance timed to word timestamps from the voiceover (`SC` and `data-in` in `index.html`):
hook · name + 4th generation · abroad · Tufts / UCLA · L Catterton + LVMH · hotels / GO! Hotel / data center · CG Capital 10,000 ล้านบาท ·
adventure (classic cars, motorbikes, travel) · dharma + mindfulness · "แต่แล้ว" 29 พ.ย. 2569 · reported passing (cause not disclosed) · merit-making rites 1–3 ธ.ค. วัดเทพศิรินทราวาส · loss · condolences.

Photos in `assets/photos` are cropped from the supplied images with news-outlet logos and text overlays removed.
Rebuild: `./build.sh` (node + playwright, ffmpeg, numpy). Live preview: serve the folder and open `index.html`; `?t=12.5` shows one frame.
