// แม่นาค test short: 14 shots hung on the voice timings (seconds).
const SHOTS = [
  ['lime', 0.0, 4.45], ['under', 4.45, 8.9], ['canal', 8.9, 13.6], ['nak', 13.6, 17.3], ['makHappy', 17.3, 19.9],
  ['boat', 19.9, 25.2], ['whisper', 25.2, 27.7], ['house', 27.7, 31.1], ['shrug', 31.1, 33.2], ['pov', 33.2, 35.9],
  ['shock', 35.9, 37.9], ['flash', 37.9, 42.9], ['back', 42.9, 45.95], ['ghost', 45.95, 47.4], ['black', 47.4, 48.8],
];
const DURATION = 48.8;

const cam = (cx, cy, z = 1, rot = 0, d = 1) => {
  const X = 540 + (cx - 540) * d, Y = 960 + (cy - 960) * d, Z = 1 + (z - 1) * d;
  return `translate(540 960) rotate(${f1(rot)}) scale(${Z.toFixed(4)}) translate(${f1(-X)} ${f1(-Y)})`;
};
const BLUR = (px, s) => `<g filter="url(#b${px})">${s}</g>`;
const flick = t => 0.86 + 0.1 * Math.sin(t * 17) * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 41);
function fireflies(t, n, x0, y0, x1, y1, seed) {
  const r = R(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), ph = r() * 6.28, sp = .3 + r() * .5;
    const x = bx + Math.sin(t * sp + ph) * 40, y = by + Math.cos(t * sp * 1.3 + ph) * 26, a = Math.max(0, Math.sin(t * 2.2 + ph * 3));
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${C.gold}" opacity="${(a * .25).toFixed(2)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3" fill="#fff6c8" opacity="${a.toFixed(2)}"/>`;
  }
  return s;
}
function mist(t, y, seed, op = .14, c = C.lilac) {
  const r = R(seed); let s = '';
  for (let i = 0; i < 6; i++) { const x = ((r() * 1600 + t * (20 + r() * 25)) % 1800) - 400; s += `<ellipse cx="${f1(x)}" cy="${f1(y + r() * 120)}" rx="${f1(260 + r() * 200)}" ry="${f1(40 + r() * 30)}" fill="${c}" opacity="${op}"/>`; }
  return `<g filter="url(#b9)">${s}</g>`;
}

// ---------------- sets ----------------
function interior(t, o = {}) {
  const f = flick(t); let s = `<rect x="-600" y="-600" width="2280" height="3120" fill="${C.woodND}"/>`;
  for (let i = 0, x = -600; x < 1700; x += 130, i++) {
    s += `<rect x="${x}" y="-600" width="130" height="2100" fill="${i % 2 ? C.woodN : '#33284d'}"/>`;
    s += ink([[x, -600], [x + 3, 400], [x - 2, 1500]], 3, 300 + i) + ticks(6, x + 20, -400, x + 110, 1400, 26, 1.6, 320 + i, { c: '#1b1530', ang: 1.57, spread: .1 });
  }
  // moonlit window + hard-edged shaft
  s += shape([[60, 330], [380, 330], [380, 760], [60, 760]], '#8ea6dc', 340, 5) + `<circle cx="300" cy="430" r="46" fill="${C.cream}"/>`;
  s += [140, 220, 300].map((x, i) => shape([[x - 9, 330], [x + 9, 330], [x + 9, 760], [x - 9, 760]], C.woodND, 341 + i, 3)).join('');
  s += fillOnly([[60, 760], [380, 760], [1000, 1760], [520, 1980]], C.lilac, .16);
  // floor
  s += `<rect x="-600" y="1480" width="2280" height="1100" fill="#2b2140"/>`;
  for (let i = 0; i < 12; i++) { const y = 1480 + i * i * 9 + i * 30; s += ink([[-600, y], [1700, y + 4]], 3, 350 + i) + ticks(8, -500, y + 8, 1600, y + 30, 30, 1.5, 360 + i, { c: '#1b1530', ang: 0, spread: .05 }); }
  // warm lamp patch (hard diagonal) on wall + floor
  s += fillOnly([[620, 380], [1300, 260], [1300, 2000], [760, 2000]], C.sal, .2 * f);
  // lamp on a shelf
  const lx = o.lampX ?? 900, ly = o.lampY ?? 980;
  s += `<circle cx="${lx}" cy="${ly - 70}" r="${f1(260 * f)}" fill="url(#glow)" opacity="${(.85 * f).toFixed(2)}"/>`;
  s += shape([[lx - 130, ly + 40], [lx + 160, ly + 40], [lx + 160, ly + 70], [lx - 130, ly + 70]], C.wood, 380, 4);
  s += shape([[lx - 40, ly + 40], [lx - 52, ly - 10], [lx + 52, ly - 10], [lx + 40, ly + 40]], C.goldD, 381, 4) + shape(blob(lx, ly - 20, 48, 26, 382, .04, 12), C.gold, 383, 4);
  s += shape([[lx, ly - 120 - 10 * f], [lx + 16, ly - 70], [lx, ly - 48], [lx - 16, ly - 70]], '#ffe7a0', 384, 2.5) + sparkle(lx + 4, ly - 82, .8 + .2 * f);
  return s;
}
function sky(t, o = {}) {
  let s = `<rect x="-600" y="-600" width="2280" height="2400" fill="${C.cobD}"/>` + fillOnly([[-600, 700], [1700, 300], [1700, 1800], [-600, 1800]], C.cob);
  const mx = o.mx ?? 800, my = o.my ?? 360;
  s += dots(60, -400, -400, 1500, 900, 1.6, 401, '#e8e6ff', .7);
  s += `<circle cx="${mx}" cy="${my}" r="300" fill="url(#halo)"/>` + shape(blob(mx, my, 74, 74, 402, .02, 16), C.cream, 403, 3.5) + dots(6, mx - 50, my - 40, mx + 40, my + 40, 6, 404, C.creamD, .8);
  return s;
}
function palms(y, seed, c = C.cobDD, n = 7, span = [-400, 1500]) {
  const r = R(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = span[0] + (i + r() * .6) * (span[1] - span[0]) / n, h = 260 + r() * 220, lean = (r() - .5) * 80;
    s += ink([[x, y], [x + lean * .5, y - h * .5], [x + lean, y - h]], 14, seed + i, { c, taper: false });
    for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6 + (r() - .5) * .3, L = 110 + r() * 60; const tx = x + lean, ty = y - h; s += limb([[tx, ty], [tx + Math.cos(a) * L * .6, ty + Math.sin(a) * L * .4 - 20], [tx + Math.cos(a) * L, ty + Math.sin(a) * L * .5 + 30]], 26, 4, c, seed * 7 + i * 13 + k, 0); }
  }
  return s + `<rect x="-600" y="${y}" width="2280" height="300" fill="${c}"/>`;
}
// house on stilts. o.lit (0..1), o.decay
function stiltHouse(x, y, sc, t, o = {}) {
  let s = '';
  const lit = o.lit ?? 0, dk = o.decay;
  // stilts
  [-180, -60, 60, 180].forEach((dx, i) => { s += shape([[dx - 12, 0], [dx + 12, 0], [dx + 14, 300], [dx - 10, 300]], C.woodND, 500 + i, 3.5); });
  // platform + walls
  s += shape([[-240, -10], [240, -10], [240, 20], [-240, 20]], C.woodN, 505, 4);
  const wall = [[-200, -10], [200, -10], [200, -250], [-200, -250]];
  s += shape(wall, C.woodN, 506, 4.5) + clipped(wall, [0, 1, 2, 3, 4, 5, 6].map(i => ink([[-200 + i * 60, -250], [-198 + i * 60, -10]], 2.4, 507 + i)).join('') + fillOnly([[-220, -260], [-60, -260], [-120, 0], [-220, 0]], C.woodND) + (dk ? ticks(14, -190, -240, 190, -20, 28, 2, 515, { ang: 1.2 }) : ''));
  // window
  const win = [[20, -200], [140, -200], [140, -90], [20, -90]];
  s += shape(win, lit > 0 ? C.gold : C.cobDD, 516, 4);
  if (lit > 0) s += `<circle cx="80" cy="-150" r="${f1(170 * lit)}" fill="url(#glow)" opacity="${(.7 * lit).toFixed(2)}"/>`;
  if (o.figure != null) s += clipped(win, `<g transform="translate(${f1(o.figure)} -150) scale(.32)">${shape([[-90, -190], [90, -190], [130, 400], [-130, 400]], C.ink, 517, 0)}${shape(blob(0, -190, 70, 84, 518, .04, 14), C.ink, 519, 0)}</g>`);
  if (dk) { // broken shutter, swinging
    const a = 18 + Math.sin(t * 1.3) * 5;
    s += g(`rotate(${f1(a)} 140 -200)`, shape([[140, -200], [196, -200], [196, -92], [140, -92]], C.woodND, 520, 3.5) + ink([[150, -190], [186, -100]], 2, 521));
  } else s += shape([[-140, -200], [-40, -200], [-40, -60], [-140, -60]], C.woodND, 522, 3.5);
  // thatched roof
  const roof = [[-280, -230], [0, -440], [280, -230]];
  s += shape(roof, dk ? '#4a3a52' : '#5b4a6e', 523, 5) + clipped(roof, dashRows(-280, -440, 280, -230, 18, 14, 2, 524, { c: '#2a1f3a', ang: 1.1 }) + fillOnly([[-300, -450], [0, -450], [0, -220], [-300, -220]], '#2a1f3a', .5) + (dk ? fillOnly([[60, -360], [130, -330], [100, -290], [40, -300]], C.cobDD) + fillOnly([[-150, -300], [-90, -310], [-110, -260]], C.cobDD) : ''));
  // steps
  s += ink([[230, 20], [300, 300]], 6, 525) + ink([[270, 20], [340, 300]], 6, 526) + [80, 150, 220].map((d, i) => ink([[234 + d * .25, 20 + d], [274 + d * .25, 20 + d]], 4, 527 + i)).join('');
  return g(`translate(${x} ${y}) scale(${sc})`, s);
}
function water(t, y0, y1, mx) {
  let s = `<rect x="-600" y="${y0}" width="2280" height="${y1 - y0}" fill="${C.cob}"/>` + fillOnly([[-600, y0], [1700, y0], [1700, y0 + 40], [-600, y0 + 60]], C.cobD);
  const r = R(600);
  for (let i = 0; i < 26; i++) {
    const y = y0 + 30 + r() * (y1 - y0 - 40), near = Math.abs((r() * 900 + mx - 450) - mx) < 260;
    const x = (r() * 1900 - 400) + Math.sin(t * 1.5 + i) * 18, l = 40 + r() * 90;
    s += ink([[x, y], [x + l, y + 2]], 3, 610 + i, { c: near ? C.salL : C.cobL, op: near ? .9 : .5, wob: .4 });
  }
  for (let i = 0; i < 9; i++) { const y = y0 + 40 + i * (y1 - y0) / 10, w = 30 + Math.sin(t * 2 + i) * 14 + i * 6; s += ink([[mx - w, y], [mx + w, y + 1]], 4, 640 + i, { c: C.cream, op: .85 }); }
  return s;
}
function lime(x, y, rad, rot, seed = 700) {
  const c = blob(0, 0, rad, rad, seed, .03, 16);
  let s = shape(c, C.lime, seed + 1, 4.5) + clipped(c, fillOnly([[-rad * 1.3, -rad * .2], [rad * 1.3, rad * .6], [rad * 1.3, rad * 1.3], [-rad * 1.3, rad * 1.3]], C.limeD) + g(`rotate(${f1(rot)})`, dots(26, -rad, -rad, rad, rad, 2.2, seed + 2, C.limeD, .8) + ink([[-rad * .2, -rad * .95], [0, -rad * 1.05], [rad * .2, -rad * .95]], 4, seed + 3)));
  s += `<ellipse cx="${-rad * .35}" cy="${-rad * .4}" rx="${rad * .22}" ry="${rad * .12}" fill="#e9f5c0" opacity=".8" transform="rotate(-30 ${-rad * .35} ${-rad * .4})"/>` + sparkle(-rad * .45, -rad * .5, .6);
  return g(`translate(${f1(x)} ${f1(y)})`, s);
}
// long pale arm along a spine, with knobbly extra joints
function longArm(spine, frac, curl, seed = 800) {
  const sp = partial(spine, frac); if (sp.length < 2) return '';
  let s = limb(sp, 50, 36, '#e3b2a1', seed);
  // knuckle-like joints every so often
  for (let i = 2; i < sp.length - 1; i += 3) { const p = sp[i]; s += ink([[p[0] - 16, p[1] - 4], [p[0] - 6, p[1] + 2]], 2.2, seed + i) + ink([[p[0] + 4, p[1] + 4], [p[0] + 14, p[1] - 2]], 2.2, seed + i + 50); }
  const e = sp[sp.length - 1], pe = sp[sp.length - 2], a = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
  s += hand(e[0], e[1], a, 1.25, '#e3b2a1', seed + 90, { curl, len: 1.6, nails: '#2a1414' });
  return s;
}
function floorPlanks(VPy, y0, y1, seed, lit) {
  let s = `<rect x="-600" y="${y0}" width="2280" height="${y1 - y0 + 400}" fill="${C.woodN}"/>`;
  const X = (bx, y) => 540 + (bx - 540) * (y - VPy) / (y1 - VPy);
  s += fillOnly(lit, C.wood, .9);
  for (let i = 0; i < 14; i++) {
    const bx = -800 + i * 190;
    s += ink([[X(bx, y0), y0], [X(bx, y1), y1]], 3.5, seed + i);
    s += ticks(10, Math.min(X(bx, y0), X(bx, y1)), y0, Math.max(X(bx + 190, y0), X(bx + 190, y1)), y1, 34, 1.6, seed + 40 + i, { c: C.woodD, ang: Math.atan2(y1 - y0, X(bx, y1) - X(bx, y0)), spread: .05, inside: (x, y) => x > X(bx, y) + 8 && x < X(bx + 190, y) - 8 });
  }
  return s;
}

// ---------------- shots ----------------
const SCENES = {
  lime(lt, t) {
    const VPy = -900, y0 = 300, y1 = 2000;
    const X = (bx, y) => 540 + (bx - 540) * (y - VPy) / (y1 - VPy);
    let s = `<rect x="-600" y="-600" width="2280" height="${y0 + 600}" fill="${C.cobDD}"/>` + ink([[-600, y0 - 30], [1700, y0 - 30]], 4, 701) + `<rect x="-600" y="${y0 - 30}" width="2280" height="30" fill="${C.woodND}"/>`;
    s += floorPlanks(VPy, y0, y1, 710, [[420, y0], [1700, y0], [1700, y1 + 400], [60, y1 + 400]]);
    // the gap: a wider dark seam
    const gb = 540 - 190 * 0, gx = y => X(-800 + 7 * 190, y);
    s += fillOnly([[gx(y0) - 3, y0], [gx(y0) + 3, y0], [gx(y1) + 16, y1], [gx(y1) - 16, y1]], '#07050c');
    // dust in the lamp light
    s += dots(20, 500, 300, 1300, 1900, 2, 720 + Math.floor(lt * 2), '#ffe7c4', .35);
    // lime roll -> drop into the gap
    const rad = 78, tgtY = 1420, tgtX = gx(tgtY);
    const u = easeOut((lt - .2) / 2.6), x = lerp(1000, tgtX + 40, u), y = lerp(1560, tgtY, u);
    let lx = x, ly = y, sc = 1, op = 1, rot = -(1000 - x) / rad * 57.3;
    if (lt > 2.9) { const w = Math.sin((lt - 2.9) * 22) * 6 * Math.max(0, 1 - (lt - 2.9) / .6); lx = tgtX + 40 + w; rot += w; }
    if (lt > 3.5) { const d = ease((lt - 3.5) / .35); lx = lerp(tgtX + 40, tgtX, d); ly = tgtY + d * 60; sc = 1 - d * .55; op = 1 - d; }
    s += `<ellipse cx="${f1(lx + 20)}" cy="${f1(ly + rad * .85 * sc)}" rx="${f1(rad * sc)}" ry="${f1(14 * sc)}" fill="#000" opacity="${(.3 * op).toFixed(2)}"/>`;
    if (op > 0.02) s += g(`translate(${f1(lx)} ${f1(ly)}) scale(${sc.toFixed(3)})`, lime(0, 0, rad, rot), ` opacity="${op.toFixed(2)}"`);
    const z = lerp(1.1, 1.45, ease(lt / 4.4));
    return g(cam(lerp(760, tgtX + 40, ease(lt / 3.6)), lerp(1400, 1420, ease(lt / 4)), z), s);
  },
  under(lt, t) {
    let s = `<rect x="-600" y="-600" width="2280" height="3800" fill="${C.cobDD}"/>`;
    // floor underside + beams
    s += `<rect x="-600" y="-400" width="2280" height="660" fill="${C.woodND}"/>`;
    for (let i = 0; i < 12; i++) s += ink([[-600 + i * 190, -400], [-596 + i * 190, 250]], 3, 730 + i);
    s += shape([[-600, 200], [1700, 200], [1700, 262], [-600, 262]], C.woodN, 745, 4);
    // the gap glowing from the lamp above + a hard light beam
    s += fillOnly([[520, 250], [566, 250], [760, 2400], [420, 2400]], C.sal, .14) + shape([[516, 238], [570, 238], [568, 264], [518, 264]], '#ffd98a', 746, 2.5);
    // stilts: back thin, front thick
    [[300, 22, C.woodND], [800, 22, C.woodND]].forEach(([x, w, c], i) => s += shape([[x - w, 260], [x + w, 260], [x + w + 4, 2400], [x - w + 4, 2400]], c, 750 + i, 3));
    s += mist(t, 1900, 760, .12);
    // mud ground + puddle
    s += fillOnly([[-600, 2250], [1700, 2210], [1700, 3200], [-600, 3200]], '#1d1f3c') + ticks(60, -300, 2250, 1400, 2700, 14, 1.8, 761, { c: '#0b0c1f', ang: 0, spread: .3 });
    s += shape(blob(640, 2330, 200, 34, 762, .1, 14), '#2e3a78', 763, 3);
    const grab = lt > 3.45;
    if (!grab || lt < 3.7) s += lime(640, 2300, 26, 0, 764);
    // the arm: slow emerge, then a long fast stretch
    const frac = lt < 2.0 ? .2 * ease(lt / 2.0) : lerp(.2, 1, easeOut((lt - 2.0) / 1.45));
    const spine = [[543, 250], [620, 640], [470, 1080], [640, 1520], [540, 1950], [628, 2240]];
    s += longArm(spine, frac, grab ? clamp((lt - 3.45) * 4, 0, .9) : 0);
    if (grab && lt >= 3.7) { const tp = partial(spine, frac).slice(-1)[0]; s += lime(tp[0] + 30, tp[1] + 30, 26, 0, 764); }
    // front stilts on top (depth)
    [[90, 46, C.woodN], [990, 46, C.woodN]].forEach(([x, w, c], i) => s += shape([[x - w, 260], [x + w, 260], [x + w + 6, 2600], [x - w + 6, 2600]], c, 770 + i, 4.5) + ticks(10, x - w + 6, 400, x + w - 6, 2500, 30, 1.6, 772 + i, { c: '#1b1530', ang: 1.57, spread: .05 }));
    s += fireflies(t, 8, 0, 1200, 1080, 2300, 780);
    const tip = partial(spine, frac).slice(-1)[0];
    const cy = clamp(lerp(820, tip[1] - 120, ease(lt / 1.2)), 820, 1900);
    return g(cam(540, cy, 1.28), s);
  },
  canal(lt, t) {
    const cx = lerp(500, 620, ease(lt / 4.7));
    let s = g(cam(cx, 960, 1.05, 0, .2), sky(t, { mx: 820, my: 360 }));
    s += g(cam(cx, 960, 1.05, 0, .5), palms(1080, 801, C.cobDD, 8));
    s += g(cam(cx, 960, 1.05, 0, .7), stiltHouse(820, 1020, .75, t, { lit: flick(t) }) + water(t, 1180, 1520, 820));
    const mx = lerp(120, 560, lt / 4.7);
    s += g(cam(cx, 960, 1.05), fillOnly([[-600, 1500], [1700, 1440], [1700, 2400], [-600, 2400]], '#141a3e') + fillOnly([[-600, 1500], [1700, 1440], [1700, 1470], [-600, 1530]], C.salD, .8) +
      ticks(90, -500, 1480, 1600, 1560, 30, 2.4, 802, { c: '#0a0d26', ang: -1.57, spread: .5 }) +
      g(`translate(${f1(mx)} 1700) scale(1.55)`, makWalk(lt * 1.5)) + fireflies(t, 10, -200, 900, 1300, 1700, 803));
    return s;
  },
  nak(lt, t) {
    const z = lerp(1.0, 1.1, ease(lt / 3.7)), br = Math.sin(t * 2.2) * 4;
    const blink = (lt > 1.15 && lt < 1.27) || (lt > 3.0 && lt < 3.12);
    let s = g(cam(540, 960, z, 0, .4), BLUR(7, interior(t, { lampX: 860, lampY: 820 })));
    s += g(cam(540, 960, z), g(`translate(540 ${f1(1130 + br)}) scale(1.6)`, nak({ expr: blink ? 'blink' : 'soft', tilt: Math.sin(t * .8) * 2.5, lid: .5 })));
    return s;
  },
  makHappy(lt, t) {
    const nod = Math.sin(lt * 7) * 3 * Math.max(0, 1 - lt / 1.5), z = lerp(1.08, 1.0, ease(lt / 2.6));
    return g(cam(540, 960, z, 0, .4), BLUR(7, interior(t, { lampX: 200, lampY: 760 }))) +
      g(cam(lerp(520, 560, lt / 2.6), 960, z), g(`translate(540 ${f1(1180 + Math.sin(t * 2) * 3)}) scale(1.55)`, mak({ expr: 'happy', tilt: nod })));
  },
  boat(lt, t) {
    const cx = lerp(640, 440, ease(lt / 5.3)), bx = lerp(1060, 200, lt / 5.3);
    let s = g(cam(cx, 960, 1.05, 0, .2), sky(t, { mx: 220, my: 300 }));
    s += g(cam(cx, 960, 1.05, 0, .5), palms(1000, 811, C.cobDD, 6));
    s += g(cam(cx, 960, 1.05, 0, .75), stiltHouse(900, 940, 1.05, t, { lit: 0, decay: true }));
    let fg = water(t, 1060, 2400, 220);
    // wake behind the boat
    for (let i = 0; i < 6; i++) fg += ink([[bx + 260 + i * 40, 1500 + i * 10], [bx + 340 + i * 70, 1520 + i * 22]], 3, 820 + i, { c: C.cobL, op: .8 - i * .1 });
    const pad = Math.sin(t * 7);
    fg += g(`translate(${f1(bx)} 1440)`,
      g('translate(-70 20) scale(1.1)', villager({ pad, lk: 1, seed: 1, shirt: C.cobL })) + g('translate(140 20) scale(1.05)', villager({ pad: Math.sin(t * 7 + 1), lk: 1, seed: 2, shirt: C.salD })) +
      shape([[-300, 40], [320, 40], [270, 130], [-250, 130]], C.woodN, 830, 5) + ticks(16, -240, 60, 260, 120, 30, 1.6, 831, { c: '#1b1530', ang: 0, spread: .05 }) + fillOnly([[-300, 40], [320, 40], [316, 56], [-296, 56]], C.wood));
    fg += mist(t, 1250, 832, .1);
    s += g(cam(cx, 960, 1.05), fg);
    return s;
  },
  whisper(lt, t) {
    const z = lerp(1.0, 1.14, ease(lt / 2.5)), speaking = t > 25.42 && t < 27.08;
    const talk = speaking ? .25 + .55 * Math.abs(Math.sin(lt * 15)) : .05;
    let bg = sky(t, { mx: 300, my: 300 }) + palms(1250, 841, C.cobDD, 6) + stiltHouse(850, 1150, .9, t, { decay: true });
    return g(cam(540, 960, z, 0, .4), BLUR(9, bg)) + g(cam(540, 960, z), g(`translate(${f1(560 + Math.sin(t * 1.4) * 6)} 1330) scale(1.7)`, oldWoman({ talk, look: 1 })));
  },
  house(lt, t) {
    const z = lerp(1.0, 1.32, ease(lt / 3.4));
    let s = g(cam(600, 900, z, 0, .2), sky(t, { mx: 260, my: 330 }));
    s += g(cam(600, 900, z, 0, .5), palms(1150, 851, C.cobDD, 5));
    // dead tree
    let tree = ink([[120, 1500], [150, 1100], [110, 800], [170, 520]], 26, 852, { taper: false, c: C.cobDD }) + ink([[140, 900], [300, 760], [380, 700]], 12, 853, { c: C.cobDD }) + ink([[160, 700], [40, 560], [10, 470]], 10, 854, { c: C.cobDD }) + ink([[170, 560], [260, 430]], 8, 855, { c: C.cobDD });
    const bxp = ((lt * 300) % 1600) - 300;
    tree += `<path d="M${bxp} ${400 + Math.sin(lt * 3) * 20} q20 ${-14 + Math.sin(lt * 18) * 14} 40 0 q20 ${-14 + Math.sin(lt * 18) * 14} 40 0" stroke="${C.ink}" stroke-width="5" fill="none"/>`;
    const fig = lt > 1.9 && lt < 3.0 ? lerp(-60, 220, (lt - 1.9) / 1.1) : null;
    s += g(cam(600, 900, z, 0, .8), tree + stiltHouse(620, 1150, 1.25, t, { decay: true, lit: 0, figure: fig }) + water(t, 1490, 2400, 260) + mist(t, 1380, 856, .16));
    return s;
  },
  shrug(lt, t) {
    const sh = spring((lt - .2) * 1.6), shake = lt > .5 && lt < 1.6 ? Math.sin(lt * 14) * 5 : 0;
    return g(cam(540, 960, 1.02, 0, .4), BLUR(7, interior(t, { lampX: 860, lampY: 820 }))) +
      g(cam(540, 980, 1.0), g(`translate(540 1260) scale(1.35)`, mak({ expr: 'smug', shrug: clamp(sh, 0, 1.15), tilt: shake - 4 })));
  },
  pov(lt, t) {
    const z = lerp(1.0, 1.18, ease(lt / 2.7)), sx = Math.sin(t * 23) * 2, sy = Math.cos(t * 19) * 2;
    let s = interior(t, { lampX: 960, lampY: 760 });
    // floor in front with the gap
    s += fillOnly([[-600, 1320], [1700, 1320], [1700, 2600], [-600, 2600]], C.woodN) + fillOnly([[300, 1320], [1700, 1320], [1700, 2600], [600, 2600]], C.wood, .55);
    for (let i = 0; i < 9; i++) s += ink([[-600, 1320 + i * i * 14 + i * 20], [1700, 1324 + i * i * 14 + i * 20]], 3, 870 + i);
    s += fillOnly([[250, 1618], [520, 1618], [520, 1634], [250, 1634]], '#07050c');
    // Nak kneeling at the back, pounding chili (pestle bob) and her arm stretching to the gap
    const pound = Math.abs(Math.sin(t * 6)) * 18;
    s += g('translate(720 1110) scale(.62)', nakBack({ tilt: -3 }));
    s += shape(blob(900, 1290, 70, 40, 880, .05, 12), '#5a4a6a', 881, 4) + ink([[880, 1160 - pound], [900, 1280 - pound]], 14, 882, { taper: false, c: C.woodD });
    const arm = [[640, 1050], [560, 1200], [470, 1380], [400, 1560], [385, 1700]];
    s += longArm(arm, lerp(.05, 1, easeOut((lt - .25) / 1.7)), .3, 883);
    s += fillOnly([[250, 1634], [520, 1634], [540, 1700], [230, 1700]], C.woodN);
    // Mak's shoulder in the foreground (POV, second character)
    s += shape([[-200, 1500], [120, 1560], [220, 2000], [-200, 2000]], C.cobD, 884, 5) + shape([[-200, 1600], [40, 1640], [90, 1760], [-200, 1760]], C.redD, 885, 3);
    return g(cam(560 + sx, 1240 + sy, z), s);
  },
  shock(lt, t) {
    const k = spring(lt * 2.2), z = lerp(1.0, 1.16, clamp(lt * 6, 0, 1)), sh = lt < .5 ? Math.sin(lt * 70) * 10 * (1 - lt / .5) : 0;
    const heave = Math.sin(t * 9) * 6;
    return g(cam(540, 960, z, 0, .4), BLUR(9, interior(t, { lampX: 860, lampY: 820 }))) +
      g(cam(540 + sh, 960, z), g(`translate(540 ${f1(1220 - 40 * k + heave)}) scale(${(1.5 + heave * .002).toFixed(3)})`, mak({ expr: 'shock', drop: clamp(k, 0, 1.15), tilt: -6 * k })));
  },
  flash(lt, t) {
    const out = lt > 4.2 ? ease((lt - 4.2) / .5) : 0, f = (1 - out) * flick(t * 1.7);
    let s = `<rect x="-600" y="-600" width="2280" height="3120" fill="${C.woodND}"/>`;
    // woven mat
    const mat = [[100, 300], [980, 300], [1000, 1700], [80, 1700]];
    s += shape(mat, C.creamD, 890, 5) + clipped(mat, dashRows(80, 300, 1000, 1700, 28, 14, 2.2, 891, { c: '#9c8466', ang: .8 }) + dashRows(80, 314, 1000, 1700, 28, 14, 2.2, 892, { c: '#9c8466', ang: -.8 }));
    // Nak lying still, white cloth to the chest
    s += g('translate(540 760) rotate(180) scale(1.1)', nakHairBack({}));
    s += g('translate(540 760) scale(1.1)', shape(blob(0, 280, 230, 520, 893, .04, 18), C.creamD, 894, 4.5) + ticks(40, -200, 0, 200, 760, 22, 1.8, 895, { c: '#9c8466', ang: 1.4 }) + nakHead({ expr: 'blink' }));
    // candle + incense smoke
    const cx = 880, cy = 1400;
    s += `<circle cx="${cx}" cy="${cy - 120}" r="${f1(220 * f + 1)}" fill="url(#glow)" opacity="${(.55 * f).toFixed(2)}"/>`;
    s += shape([[cx - 26, cy], [cx + 26, cy], [cx + 26, cy - 100], [cx - 26, cy - 100]], C.cream, 898, 4);
    if (f > .05) s += shape([[cx, cy - 170 * (.5 + f * .5)], [cx + 14, cy - 122], [cx, cy - 104], [cx - 14, cy - 122]], '#ffe7a0', 899, 2.5);
    for (let i = 0; i < 4; i++) { const ph = lt * .8 + i * .7, y = cy - 140 - (ph % 3) * 260; s += ink([[cx, y + 60], [cx + Math.sin(ph * 2) * 40, y], [cx - Math.sin(ph * 2 + 1) * 50, y - 80]], 2.2, 900 + i, { c: '#d9d2c4', op: .7 * (1 - (ph % 3) / 3) }); }
    s += `<rect x="-600" y="-600" width="2280" height="3120" fill="#000" opacity="${(out * .75).toFixed(2)}"/>`;
    return g('', g(cam(540, lerp(1000, 960, lt / 5), lerp(1.02, 1.12, lt / 5), lerp(-2, 1, lt / 5)), s), ' filter="url(#sepia)"');
  },
  back(lt, t) {
    const z = lerp(1.0, 1.18, ease(lt / 3)), tilt = lt > 1.9 ? -10 * ease((lt - 1.9) / .9) : 0, br = Math.sin(t * 2) * 4;
    let s = interior(t, { lampX: 540, lampY: 700 });
    s += g(`translate(540 ${f1(1180 + br)}) scale(1.25)`, nakBack({ tilt }));
    // doorframe (Mak's POV)
    s += shape([[-200, -400], [140, -400], [140, 2400], [-200, 2400]], '#120d20', 910, 6) + shape([[940, -400], [1300, -400], [1300, 2400], [940, 2400]], '#120d20', 911, 6) + ticks(20, -150, -300, 120, 2300, 40, 1.8, 912, { c: '#2b2140', ang: 1.57, spread: .05 }) + ticks(20, 960, -300, 1260, 2300, 40, 1.8, 913, { c: '#2b2140', ang: 1.57, spread: .05 });
    return g(cam(540, 1000, z), s);
  },
  ghost(lt, t) {
    const k = spring(lt * 3), sh = lt < .45 ? (Math.sin(lt * 90) * 18) * (1 - lt / .45) : Math.sin(t * 30) * 2;
    const z = lerp(1.25, 1.05, k);
    let s = `<rect x="-600" y="-600" width="2280" height="3120" fill="#0d0612"/><circle cx="540" cy="900" r="900" fill="url(#bloodglow)"/>`;
    s += g(`translate(540 ${f1(1300)}) scale(2.05)`, nak({ expr: 'ghost', open: clamp(k, 0, 1.2), baby: false, tilt: -3 + Math.sin(t * 13) * 1.5 }));
    let out = g(cam(540 + sh, 900 + sh * .5, z, sh * .2), s);
    if (lt < .12) out += `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - lt / .12).toFixed(2)}"/>`;
    return out;
  },
  black() { return `<rect width="1080" height="1920" fill="#000"/>`; },
};

const DEFS = `<defs>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".5" stop-color="#f29a6a" stop-opacity=".22"/><stop offset="1" stop-color="#f29a6a" stop-opacity="0"/></radialGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#e6dcff" stop-opacity=".55"/><stop offset=".35" stop-color="#b9b3ee" stop-opacity=".18"/><stop offset="1" stop-color="#b9b3ee" stop-opacity="0"/></radialGradient>
  <radialGradient id="bloodglow"><stop offset="0" stop-color="#5a1424" stop-opacity=".9"/><stop offset="1" stop-color="#0d0612" stop-opacity="0"/></radialGradient>
  <filter id="b7"><feGaussianBlur stdDeviation="7"/></filter><filter id="b9"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="sepia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .52 .13 0 0  .27 .46 .11 0 0  .19 .33 .09 0 0  0 0 0 1 0"/></filter>
</defs>`;

function frameAt(t) {
  let i = SHOTS.findIndex(([, a, b]) => t >= a && t < b); if (i < 0) i = SHOTS.length - 1;
  const [name, a] = SHOTS[i];
  let body = SCENES[name](t - a, t);
  // blur-whip across cuts (about 5 frames), not on hard horror cuts
  const cuts = SHOTS.slice(1).map(s => s[1]).filter(c => ![45.95, 47.4, 35.9].includes(c));
  const near = cuts.map(c => t - c).find(d => Math.abs(d) < 0.085);
  let filt = '';
  if (near != null) {
    const k = 1 - Math.abs(near) / 0.085, dx = (near < 0 ? -1 : 1) * k * 140;
    filt = `<filter id="whip" x="-20%" width="140%"><feGaussianBlur stdDeviation="${f1(60 * k)} 0"/></filter>`;
    body = `<g filter="url(#whip)" transform="translate(${f1(dx)} 0)">${body}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${DEFS.replace('</defs>', filt + '</defs>')}<rect width="1080" height="1920" fill="#000"/>${body}</svg>`;
}
if (typeof module !== 'undefined') module.exports = { frameAt, SHOTS, DURATION };
