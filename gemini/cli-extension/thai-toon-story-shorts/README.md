# ติดตั้งใน Gemini CLI

```bash
# วิธีที่ 1: ติดตั้งจากโฟลเดอร์นี้
gemini extensions install ./thai-toon-story-shorts
# วิธีที่ 2: คัดลอกเอง
mkdir -p ~/.gemini/extensions && cp -r thai-toon-story-shorts ~/.gemini/extensions/
```
เครื่องต้องมี Node 18+, Python 3 (numpy), ffmpeg ที่มี libass และรัน `pip install faster-whisper` หนึ่งครั้ง
ใช้งาน: เปิด `gemini` ในโฟลเดอร์งาน แล้วพิมพ์ `/toon ทำการ์ตูนเล่าเรื่องกระสือ` หรือพิมพ์ขอเป็นภาษาปกติ
