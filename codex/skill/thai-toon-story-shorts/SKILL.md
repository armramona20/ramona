---
name: thai-toon-story-shorts
description: Make vertical (1080x1920) storytelling cartoon Shorts in a hand-inked old-cel style, fully drawn in code — Thai legends, history, true stories, ghost stories, "how X became Y" — from a story idea or a voiceover the user recorded. Covers the whole pipeline — pitch + script + titles, original caricature cast, 2.5D three.js diorama sets with a moving film camera (dolly, crane, over-the-shoulder, dolly zoom), word-timed Thai captions from Whisper, a synthesized sound bed, and an old-cartoon finish. Use this whenever the user wants a cartoon / animated story clip, a เล่าเรื่อง / เล่าประวัติ / ตำนาน / เรื่องผี / การ์ตูนเล่าเรื่อง video for YouTube Shorts, Reels or a Facebook page, wants to "make another one like แม่นาค", sends a voice file for a story clip, or mentions the TOON / cartoon-Shorts prompt — even if they don't say "skill" or "three.js".
---

Reply to the user in Thai. Skill files live in `~/.codex/skills/thai-toon-story-shorts/` (template/, references/, examples/).


# Thai ink-cartoon story Shorts

Turn one story into a 45–90 s vertical cartoon that looks hand-inked, with a camera that moves like a film camera through little dioramas. Everything is drawn in code (SVG ink kit → textures → three.js). No AI image/video generators, no stock art, no photos.

The worked example is `~/.codex/skills/thai-toon-story-shorts/examples/mae-nak/` (แม่นาคพระโขนง, 48.8 s, 14 shots). When unsure how something is done, look there first.

## Ground rules (read before pitching)

- **Not for selling products.** These clips have no real person using a product, so they must never go to TikTok Shop / product baskets (TikTok Shop demotes clips with no creator demonstrating the linked product on screen). Channels: YouTube Shorts, Reels, a Facebook page.
- **Original cast every story.** Never copy a character, look or set from a reference clip or another channel (copying gets videos claimed). Take only the *style* and the *story shape*. Do not reuse a cast/set across stories either — it reads as mass-produced and risks YouTube's "repetitive/inauthentic content" monetization rule.
- **Thai safety:** no monarchy (past kings as cartoons are also risky — avoid), never draw a real living person, avoid stories that defame identifiable families, keep gore implied (blood/violence limits ads). Legends/folk tales and old history are the safest ground.
- **Facts:** for true stories, check facts and tell the user anything you could not confirm. For legends, use only details common to most versions and say so.
- **Voice:** the user's own voice is best. AI TTS works but say once that a channel of all-AI voices + one template is a YPP risk.

## The workflow (stop for a "yes" at each ★)

Work in a new folder per story, e.g. `toon-<story-slug>/`, copied from `~/.codex/skills/thai-toon-story-shorts/template/`:
```bash
cp -r ~/.codex/skills/thai-toon-story-shorts/template toon-<slug> && cd toon-<slug> && npm i && npx playwright install chromium
pip install faster-whisper   # once per machine; the model downloads on first use
```

1. **Pitch + script ★** — If the user has no story, pitch 3–5 that fit the shapes in `~/.codex/skills/thai-toon-story-shorts/references/story.md`. Write the script in Thai: open in the middle of the strangest moment (present tense, one line), then who/what they wanted/the turn/the twist, one closing line. Short sentences; Thai narration runs ~5–6 syllables/s, so 30 s ≈ 150–170 syllables. Give 3 titles. Mark pauses with "…" and the 1–2 lines to stress. Give a short recording guide (quiet room, no music, one clean take, send the script text back with any changes). Then wait for the audio.
2. **Timing** — Put the audio at `assets/voice.wav`. Run `python3 -I transcribe.py assets/voice.wav assets/words.json`. Compare with the script; the real duration rules (the Mae Nak voice came back 47 s for a "30 s" script — just use it). Also run `ffmpeg -af silencedetect=n=-35dB:d=0.18` to see pauses; cuts land well on pauses.
3. **Cast + sets ★** — Design the cast in `story.js` (see `~/.codex/skills/thai-toon-story-shorts/references/style.md`): caricature heads, one signature feature each, varied builds, ≥5 expressions per lead (neutral, blink, smug/joy, anger, shock; plus grief/fear/ghost as the story needs). Render a cast sheet (a page that draws each character in every expression, screenshot with `still3d.js` or Playwright) and show it. Fix what looks like sticker blocks or generic faces before moving on.
4. **Shot list + contact sheet ★** — Break the script into clauses; every clause gets a shot with: who/what, expression, body action, camera move. Hang shot boundaries on the word times. Cycle close-up / wide / prop insert / reaction; never the same framing twice in a row; a second character reacting in ≥¼ of shots. Build each shot in `shots3d.js` (see `~/.codex/skills/thai-toon-story-shorts/references/engine.md` for the API and camera recipes), then render one still per shot with `PAGE=film.html node still3d.js <out_prefix> <t1> <t2> ...` and tile them into a contact sheet for the user.
5. **Render** — `node render3d.js film-raw.mp4 30 film.html` (≈1.2 s/frame on CPU → ~30 min for 50 s; run it in the background). Then fill `captions.json` + `sfx.json` and run `./build.sh` (finish → captions → sound → `film.mp4`).
6. **Check, then deliver** — pull frames every ~2 s into a sheet and look: captions clear of faces and hands, no broken/blank shots, the scare lands. Send the mp4. Report honestly what came out weaker than planned and, if the user gave a reference clip, an honest % closeness (don't round up).

For a first story in a new style, do a **10-second test** first (one character, one set, one expression change, captions on) — fixing style on 10 s costs minutes, on 90 s an afternoon.

## What the user liked / rejected (Mae Nak lessons — apply generally)

- **Flat 2D slides were rejected.** They wanted the camera to dolly/zoom through space "like a real film". Every shot needs real depth: ≥4 depth layers, a foreground element near the lens (blurred), fog with distance, a camera move with parallax. That is why the engine is 2.5D three.js, not flat SVG.
- **Creepy reveals: slow and continuous beats mechanical.** A smooth arm slowly stretching like a snake felt scarier than a bony multi-jointed arm snapping out. Prefer slow, organic, uninterrupted motion for horror; keep snaps/shakes for the shock moment itself.
- **Keep the geography of a reveal consistent.** When a later shot shows a character witnessing an event from the hook, stage it in the same place and direction (the arm reaching *down from under the house* in both), seen over the witness's blurred shoulder — not a new, different staging.
- **Close-ups too tight read badly.** A bust needs the camera ~1100–1500 units away at fov ~40 so the head and shoulders (and anything held) fit.
- Captions over a mouth or hand were flagged — drop them to the bottom in tight close-ups (`low` ranges in captions.json).

## Style in one paragraph (full guide: `~/.codex/skills/thai-toon-story-shorts/references/style.md`)

Thin warm-black ink (#170b08) drawn as variable-width polygons with tapered ends and a slight wobble (never SVG stroke, never thick sticker outlines). Flat fills, 4–5 locked colours per story; light is two flat tones split by a hard diagonal (night: salmon/pink lit, cobalt shadow, pale moon with halo; interiors: one warm lamp/window patch on a cool room). Texture is ticks, dots and dash rows — never long hatching. Caricature heads: big lumpy masses with small features crowded in the middle, structure drawn as folds/bags/jowls, individual teeth on open mouths, real jaw drops. Yellow (#ffe21a) rounded captions, 1–3 words, dark outline, lower middle.

## Files

| file | role |
|---|---|
| `~/.codex/skills/thai-toon-story-shorts/template/kit.js` | ink pen `ink()`, hand-cut fills `shape()`/`blob()`, textures `ticks()/dots()/dashRows()`, `limb()`, `hand()`, `eye()`, `teethRow()`, `warpJaw()` |
| `~/.codex/skills/thai-toon-story-shorts/template/sets.js` | generic 2D pieces: `sky()`, `palms()`, `stiltHouse()`, `water()`, `longArm()` (slow snake limb), `DEFS`, `flick()` |
| `~/.codex/skills/thai-toon-story-shorts/template/engine3d.js` | 3D engine: `cut()` SVG cut-outs in 3D, `room()`, `night()`, `mistSheets()`, `particles()`, `glowSprite()`, `beam()`, `setCam()`, `path()`, blur-whip driver |
| `~/.codex/skills/thai-toon-story-shorts/template/story.js` | **per story**: `SHOTS`, `DURATION`, `HARD_CUTS`, the cast drawing functions |
| `~/.codex/skills/thai-toon-story-shorts/template/shots3d.js` | **per story**: one builder per shot (`B.name = async () => S`) |
| `~/.codex/skills/thai-toon-story-shorts/template/captions.py`, `captions.json` | Thai caption chunks timed from Whisper → ASS (Kanit ExtraBold in `assets/fonts`) |
| `~/.codex/skills/thai-toon-story-shorts/template/sound.py`, `sfx.json` | synthesized beds + cues (whoosh, sting, heartbeat, boom, shriek, riser, creak…) ducked under the voice |
| `~/.codex/skills/thai-toon-story-shorts/template/build.sh` | finish (soft ink, rim, off-register colour, warm, vignette, grain) → captions → mix → mp4 |
| `~/.codex/skills/thai-toon-story-shorts/references/engine.md` | engine API, camera recipes, gotchas — read before writing `shots3d.js` |
| `~/.codex/skills/thai-toon-story-shorts/references/style.md` | full visual direction — read before designing the cast |
| `~/.codex/skills/thai-toon-story-shorts/references/story.md` | story shapes, script/title formulas, Thai story ideas, recording guide |
| `~/.codex/skills/thai-toon-story-shorts/examples/mae-nak/` | the complete first film (cast, 14 shots, captions, sound) |

## Environment notes (Codex on the user's own computer)

- Needs Node 18+, Python 3 with numpy, ffmpeg built with libass; once per machine `pip install faster-whisper numpy`. `npm i` in the story folder installs three.js + Playwright; `npx playwright install chromium` downloads the browser.
- Codex's sandbox blocks network by default: `npm i`, `pip install`, `npx playwright install` and the first Whisper run (model download) need network — ask the user to approve them (or run with network enabled). If Chromium fails to launch inside the sandbox, ask to run the render step outside it.
- Renders take ~1.2 s/frame on CPU: run them in the background and tell the user how long it will take.
- Show stills by saving PNGs and telling the user the path.
- Headless Chromium renders WebGL with SwiftShader (CPU): `render3d.js`/`still3d.js` already pass `--use-angle=swiftshader --enable-unsafe-swiftshader`.
- three.js comes from `node_modules` via an import map, so pages must be served over HTTP (the render scripts start a tiny server) — opening `file://` will fail to load the module.
- If faster-whisper fails with a PyAV `metadata_errors` error, it's the version mismatch `transcribe.py` already avoids by decoding with ffmpeg.
- libass can't read `.woff2`; the template ships Kanit as `.ttf`. Kanit's Thai subset has no Latin/digits — the Latin `.ttf` is included for fallback.
- Grain explodes file size: keep `-crf 23 -maxrate 14M` (a 49 s film ≈ 14 MB).
