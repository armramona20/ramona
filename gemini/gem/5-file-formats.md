# File formats the render pipeline reads (for the user to hand to Gemini CLI or Claude)

## SHOTS (story.js)
```js
const SHOTS = [['hook', 0, 4.45], ['under', 4.45, 8.9], /* ... */ ['black', 47.4, 48.8]];
const DURATION = 48.8;
const HARD_CUTS = [35.9, 45.95, 47.4];   // cuts that slam (scares); all others get a 5-frame blur-whip
```
Shot boundaries come from the voice timings (pauses between lines are the best cut points).

## captions.json
```json
{ "lines": [["มะนาวลูกหนึ่ง","กลิ้งตก","ร่องพื้นบ้าน"], ["ชายคนนี้","ชื่อมาก"]],
  "low": [[25.2, 27.7]],
  "big": {"คือผี": "red"} }
```
One list per spoken line (same count as the transcribed segments), 1–3 words per chunk, spelled exactly as in the script. `low` = time ranges of tight face close-ups where captions drop to the bottom. `big` = punchline chunks drawn bigger.

## sfx.json
```json
{ "duration": 48.8,
  "beds": [{"type": "drone"}, {"type": "insects", "from": 8.9, "to": 13.6}],
  "cues": [{"type": "whoosh", "t": 4.45}, {"type": "sting", "t": 6.55}, {"type": "heartbeat", "t": 31.2, "dur": 4.5},
           {"type": "boom", "t": 35.9}, {"type": "riser", "t": 42.9, "dur": 3.05}, {"type": "shriek", "t": 45.95}],
  "silence_from": 47.4 }
```
Cue types: whoosh, knock, creak(dur), sting, hit, heartbeat(dur), boom, shriek, pad(dur), puff, riser(dur), crack, rumble(dur). One cue per on-screen event on its impact time, ~8 per 10 s, under the voice.

## Shot list row (what the planner should write for each shot)
| time | shot name | who/what on screen | expression & action | set & depth layers (foreground / mid / back) | camera move | sound cue |
