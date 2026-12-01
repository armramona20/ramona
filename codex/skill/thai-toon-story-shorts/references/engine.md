# 3D diorama engine (engine3d.js)

Hand-inked SVG drawings become textures on planes placed in real 3D space; a perspective camera films them. Units are arbitrary (~1 unit ≈ 1 svg px at scale 1); ground is y = 0, y is up, the camera usually looks toward −z.

## Contents
1. Shot anatomy
2. `cut()` — the one call you use most
3. Ready-made sets: `room()`, `night()`, `mistSheets()`, extras
4. Camera recipes
5. Gotchas (all hit in practice)

## 1. Shot anatomy

```js
B.myShot = async () => {
  const S = newS(bgColor, fogColor, fogNear, fogFar);   // a fresh THREE.Scene per shot
  await room(S, {...}) or await night(S, {...});          // a set
  S.hero = await cut(S, (lt, t) => heroBust({expr: ...}), VB_BUST, { pos: [0, 420, 0], anchor: [0, 0], billboard: true });
  S.update = (lt, t) => {                                 // called every frame BEFORE textures redraw
    S.tickRoom(t);                                        // or S.tickNight(t) / S.tickMist(t)
    setCam(V(x, y, z), V(lookX, lookY, lookZ), fov, roll);
  };
  return S;
};
```
`SHOTS` (in story.js) maps time ranges to builder names. The driver builds a shot on its first frame, disposes the previous one, calls `update`, redraws animated cut-outs, renders, and adds a CSS blur-whip (~5 frames) across every cut not listed in `HARD_CUTS`. A shot may also set `S.css = lt => 'sepia(1) ...'` (whole-frame CSS filter, e.g. flashback) and `S.flashAt = lt => 0..1` (white flash overlay).

Expressions should change every 0.3–0.8 s while a character is on screen (look direction, blink, small mouth changes) — drive them from `lt` inside the cut-out function.

## 2. `cut(S, svg, viewBox, opts)`

`svg` is a string (static) or `(lt, t) => string` (redrawn every frame only if the string changed). `viewBox` is `'x y w h'` in svg units.

| opt | meaning |
|---|---|
| `pos: [x,y,z]` | where the anchor lands in the world |
| `anchor: [ax, ay]` | svg point placed at `pos` (default: centre). Use the feet/base for standing things (`[0, 1080]`), neck `[0,0]` for busts |
| `scale` | world units per svg unit (default 1) |
| `billboard: true` | yaw-rotates to face the camera every frame (characters, posts, trees). Keep camera orbits ≤ ~30° around a billboard or its flatness shows |
| `flat: true` | lies on the ground (floors, water, shadows, things crawling on the floor). svg +y → world +z |
| `rotY` | fixed yaw (walls) |
| `blur` | pre-blurred texture (px) — depth of field for near-lens foreground and far backgrounds |
| `res` | texture pixels per svg unit (1–2). Raise for close-ups, lower for big backdrops |
| `fog: false` | for sky backdrops (don't fog the sky) |
| `additive: true` | light effects (moon path on water) |
| `depthWrite`, `alphaTest`, `renderOrder`, `opacity`, `color`, `repeat` | see gotchas |

Busts use `VB_BUST = '-300 -400 600 860'` with origin at the base of the neck. Arms raised in a shrug need a wider box (`'-360 -420 720 880'`).

## 3. Sets

- `room(S, {lampX, lampY, win, gap:[svgX, svgY], lit})` — back wall (z = −500) with a moonlit window, two side walls (x = ±800), plank floor (1600×1600, centred z = 300; floor svg (x, y) → world (x − 800, 0, y − 500)), dark ceiling at y = 1000, an oil lamp with a flickering flame + glow sprite, a moonlight shaft from the window, dust motes. Call `S.tickRoom(t)` in `update`. `gap` draws a dark crack in the floor.
- `night(S, {mx, my, bankZ, bank})` — sky backdrop far away (z = −9000, scale 7), two palm rows at depth, a big water plane with scrolling ripples, a moon path on the water, a grassy bank, fireflies. Call `S.tickNight(t)`. **Moon placement:** the moon lands at world x = (mx − 550)·7, y = −600 + (1200 − my)·7; keep `mx` ≈ 400–700 and `my` ≈ 700–770 or the moon falls outside a portrait frame.
- `mistSheets(S, n, y, z0, z1, seed)` — soft drifting fog cards; call `S.tickMist(t)`.
- `particles(S, n, box, size, color, seed)` + `.userData.tick(t, amp)`, `glowSprite(S, pos, size, color, op)`, `beam(S, [4 points], color, op)` (additive light quad), `grass(seed)` (svg for foreground tufts).
- 2D pieces in sets.js for cut-outs: `stiltHouse(0,0,1,t,{lit, decay, figure})` (viewBox `'-300 -460 660 780'`, anchor `[0, 300]` = stilt bottoms), `palms()`, `sky()`, `water()`, `longArm(spine, frac, curl)`.

## 4. Camera recipes (all used in แม่นาค)

Use `path([[x,y,z], ...]).getPoint(ease(lt / shotLen))` for smooth multi-point moves, and a little roll `Math.sin(t)*.01` for a handheld feel.

- **Tracking + crane (walking character):** camera runs parallel to the walk ~1500–1700 away, rising from y 180 to 300; look slightly ahead of the character. Blurred grass cut-outs at z ≈ 700 slide past in front.
- **Slow push + arc (emotional close-up):** from (320, 600, 1500) to (−80, 660, 1120), look at the face, fov 42 → 38.
- **Low crane up to a reveal, then follow down:** start low between posts, rise and tilt to the source (a gap in the floor), then aim at the moving tip (e.g. a hand) as it comes down; narrow the fov on the payoff.
- **Over-the-shoulder POV (witness):** a dark, blurred cut-out of the witness's head + shoulder ~500 units in front of the camera at lower left (scale ~.45, `renderOrder: 4`, `depthWrite: false`), the event in sharp focus beyond. Keep the dolly short so the head doesn't swell over the subject.
- **Dolly zoom (shock):** camera distance d goes 800 → 2000 while `fov = 2·atan(tan(23°)·800/d)`, plus a 0.4 s jolt. The subject stays the same size; the room stretches behind.
- **Overhead (flashback / body):** look straight down from y ≈ 1500 at a `flat: true` layout, slow descent + roll; billboards in such a shot must copy the camera quaternion (`m.quaternion.copy(camera.quaternion)`) instead of yaw-billboarding.
- **Rush-in jump scare:** camera from z 1300 to 560 on a spring (`spring(lt*3)`), heavy shake for 0.45 s, white flash for 0.12 s, red glow, then a hard cut to black.
- **Low water level (boat passing):** camera at y ≈ 110 near the water, pan to follow a billboard boat moving diagonally toward the lens with a flat wake plane behind it.

## 5. Gotchas

- **Flat overlays vanish under the floor/water.** Transparent planes are depth-sorted by object centre; a flat overlay whose centre is farther than the floor's gets painted over. Give overlays `renderOrder: 3` (and `depthWrite: true` if it should occlude).
- **Near-lens foreground:** `depthWrite: false` + `blur` so it doesn't punch holes; anything within ~300 units of the camera fills the frame.
- **Close-ups too tight:** a bust at distance < 1000 with fov 40 shows only a face. Pull back to 1100–1500.
- **Aim, then check.** After writing a shot, render 2–3 stills of it before the full render; most bugs (off-frame subject, missing overlay, moon off-screen) are obvious in one still.
- **Performance:** each animated cut-out repaints its canvas every frame; keep `res` ≤ 2 and only animate what moves. Shots rebuild on their first frame (≈1–1.5 s).
- **Reaching limbs:** draw in a cut-out hanging from its source (anchor at the gap) so the limb always connects; put a darkening shadow blob on the ground under the hand as it nears.
- **Captions** are burned later by ffmpeg, never in the 3D page.
