"""Word/character timings for a Thai voiceover with faster-whisper.
Usage: python3 -I transcribe.py voice.wav words.json [model=small]
Setup once: pip install faster-whisper   (the model downloads from Hugging Face on first run)
Prints each spoken segment; compare it with the script and fix the script/captions if the reader changed words.
"""
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]; model = sys.argv[3] if len(sys.argv) > 3 else 'small'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
audio = np.frombuffer(raw, np.float32)   # decode with ffmpeg ourselves (avoids PyAV version issues)
segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(audio, language='th', word_timestamps=True)
res = []
for s in segs:
    print(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text}')
    res.append({'start': s.start, 'end': s.end, 'text': s.text, 'words': [{'w': w.word, 's': w.start, 'e': w.end} for w in s.words]})
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
