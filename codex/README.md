# ใช้กับ Codex (OpenAI)

เลือกแบบใดแบบหนึ่ง (หรือทั้งสองแบบ)

## แบบ A: โฟลเดอร์สตูดิโอ + AGENTS.md (ใช้ได้กับ Codex ทุกเวอร์ชัน รวมถึง Codex cloud)
1. คัดลอกโฟลเดอร์ `toon-studio/` ไปไว้ในเครื่อง (หรือ push ขึ้น GitHub ถ้าจะใช้ Codex cloud)
2. `cd toon-studio && codex` แล้วพิมพ์ เช่น "ทำการ์ตูนเล่าเรื่องกระสือ 45 วินาที"
Codex จะอ่าน AGENTS.md เอง แต่ละเรื่องจะถูกสร้างใน `stories/toon-<ชื่อเรื่อง>/`

## แบบ B: Codex skill (Codex CLI เวอร์ชันที่รองรับ skills)
```bash
mkdir -p ~/.codex/skills && cp -r skill/thai-toon-story-shorts ~/.codex/skills/
```
จากนั้นพิมพ์ขอได้จากโฟลเดอร์ไหนก็ได้ ถ้า Codex ของคุณยังไม่รองรับ skills ให้ใช้แบบ A

## คำสั่งลัด /toon (ไม่บังคับ)
```bash
mkdir -p ~/.codex/prompts && cp prompts/toon.md ~/.codex/prompts/
```
ใช้: `/prompts:toon STORY="ตำนานกระสือ"` (บางเวอร์ชันพิมพ์ `/toon`)

## เครื่องต้องมี
Node 18+, Python 3 (numpy), ffmpeg ที่มี libass และรัน `pip install faster-whisper` หนึ่งครั้ง
sandbox ของ Codex ปิดอินเทอร์เน็ตเป็นค่าเริ่มต้น ตอนติดตั้งแพ็กเกจหรือโหลดโมเดล Whisper ครั้งแรก Codex จะขออนุญาต ให้กดอนุมัติ
