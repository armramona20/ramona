# Visual direction (hand-inked old-cel cartoon)

Adapted from the free "TOON" cartoon-Shorts prompt (shared by @treyscalez) and tuned on แม่นาค. The style is fixed; only the story, cast, sets and palette change.

## Line
Thin dip-pen ink, ~3–5 px at 1080 wide, drawn with `ink()` (filled variable-width polygon: Catmull-Rom smoothing, pressure, tapered ends, slight wobble). Warm sepia-black `#170b08`; the finest strokes (<2.4 px) go dark red `#4d140a`, slightly see-through — `ink()` does this automatically. Never thick even sticker outlines. Fixed seeds per part so nothing shimmers between frames.

## Colour
Flat fills, no gradients on characters. Lock 4–5 colours per story from its world: one blue (cobalt/periwinkle), one warm skin tone for the whole cast (salmon/hot pink/orange-red), one pale (cream/lilac), one or two accents (gold, red, green). Skin gets one darker tone where shade falls (hard diagonal split) and a small lighter patch where bone catches light — keep the light patch small and soft (opacity ~.7) or it reads as a stuck-on block.
Night: lit surfaces salmon/pink, shadow cobalt, pale moon with a soft halo. Day: pale blue sky, warm sunlit surfaces, blue-violet shadows. Interiors: one shaft/patch of warm light on a cool room; one sparkle glint on a lamp, coin or blade.

## Cast
Caricature, not anatomy. Every character: one silhouette + one feature you'd recognise across a room (Mak = huge square jaw + scar through a brow + jug ears; Nak = high forehead, winged liner, champak flower behind the ear, beauty mark; the old neighbour = cropped grey hair, stretched earlobes, betel-red mouth with two teeth). Big lumpy heads with small features crowded in the middle. Vary builds (one huge, one thin, one short). Age/weight as structure: jowls, nose-to-jowl folds, stacked eye bags, forehead rows that follow the skull. Eyes small with a hooded lid, lilac whites, thick lash line. Facial hair solid with barbed edges (ticks).
Expressions per lead ≥5: neutral, blink, anger, smug/joy, shock (+ grief/fear/ghost). Open mouths fully drawn: lip rim, dark interior, tongue, each tooth (`teethRow`), gums on a grin; the jaw really drops (`warpJaw`) and the chin goes with it. Shock = lilac discs with pinprick pupils, brows up, forehead lines. Anger = small pupils, brows driven down.
Hands: separate lit and shaded hands, padded fingers, knuckle creases, short dark nail that stops at the fingertip (`hand()`).
Ghost variant: pale grey-green skin, hollow black eyes with a pinprick, cracks and veins, loose hair strands across the face, mouth stretched open with individual teeth.
Extras: same line, fewer marks.

## Texture
Ticks, dots, dash rows — never long hatching. Dash rows for knit, thatch, woven mats, cloth; ticks for stubble, pores, wood grain; real pattern on cloth (plaid sash, medallions, brocade).

## Sets & props
Build each location from the story, in depth layers. Every noun in the script gets a visual (a lime, a letter, a coin), drawn in the same ink and flat colour. Something always moves in the background (fireflies, mist, water, smoke, a bird, a crowd).

## Finish (build.sh does it)
Soften ink ~0.7 px, unsharp rim, colour 2 px off-register, warm tone, lifted blacks, light vignette, fine luma grain. Captions burned after the finish so they stay crisp: yellow `#ffe21a`, Kanit ExtraBold, dark outline, lower middle, 1–3 words, timed to the words, arriving dim for ~3 frames.
