// Cast v2: stronger caricature. Big lumpy heads, small features crowded in the middle,
// structure drawn as folds/ticks, individual teeth, barbed facial hair, one signature feature each:
//   มาก = huge square jaw + scar through the left brow + jug ears
//   นาก = high forehead, winged eyeliner, champak flower behind the ear, beauty mark
//   ยาย = cropped grey hair, stretched earlobes, betel-red mouth with two teeth
// Overrides nakHead / makHead / oldWoman from cast.js (load after it).

function teethRow(x0, x1, y, h, n, dir, seed) {
  let s = ''; const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w, hh = h * (0.8 + 0.2 * Math.sin(i * 2.3 + seed)) * (i === 0 || i === n - 1 ? .75 : 1);
    const y2 = y + dir * hh;
    s += `<path d="M${f1(x + 1)} ${f1(y)} L${f1(x + w - 1)} ${f1(y)} L${f1(x + w - 1.5)} ${f1(y2 - dir * 3)} Q${f1(x + w / 2)} ${f1(y2 + dir * 2)} ${f1(x + 1.5)} ${f1(y2 - dir * 3)}Z" fill="#f3ecd6" stroke="${C.ink}" stroke-width="1.6"/>`;
  }
  return s;
}
const warpJaw = (pts, jaw, from = -110, span = 150) => pts.map(([x, y]) => [x, y + (y > from ? jaw * Math.min(1, (y - from) / span) : 0)]);

// ---------------- MAK ----------------
function makHead(o = {}) {
  const e = o.expr || 'neutral', drop = e === 'shock' ? clamp(o.drop ?? 1, 0, 1.2) : 0, jaw = 46 * drop;
  const lk = o.look ?? 0;
  let s = '';
  const base = [[-70, -362], [-102, -334], [-114, -274], [-118, -216], [-134, -160], [-150, -96], [-152, -36], [-136, 16], [-94, 48], [-40, 60], [0, 58], [40, 60], [94, 48], [136, 16], [152, -36], [150, -96], [134, -160], [118, -216], [114, -274], [102, -334], [70, -362], [0, -376]];
  const face = warpJaw(base, jaw);
  // jug ears
  for (const sg of [-1, 1]) {
    const ex = sg * 150, ear = blob(ex, -176, 34, 52, 81 + sg, .08, 12, sg * .25);
    s += shape(ear, C.sal, 83 + sg, 4) + ink([[ex - sg * 4, -206], [ex + sg * 14, -180], [ex - sg * 2, -150]], 2.6, 84 + sg) + fillOnly(blob(ex + sg * 4, -178, 12, 22, 85 + sg, .1, 8), C.salD);
  }
  s += shape(face, C.sal, 86, 5);
  s += clipped(face,
    fillOnly([[-170, -400], [-50, -400], [-96, 120], [-170, 120]], C.salD) +                       // hard diagonal shade
    fillOnly(warpJaw([[-110, 0], [110, 0], [80, 70], [-80, 70]], jaw), C.salD) +                    // under-jaw
    fillOnly([[70, -296], [108, -282], [104, -258], [74, -266]], C.salL, .7) +                          // lit brow ridge
    ticks(120, -130, -96 + jaw * .6, 130, 50 + jaw, 6, 1.6, 87, { c: C.ink, op: .5, ang: 1.5, spread: .6 }) + // stubble
    dots(30, -110, -170, 110, -110, 1.4, 88, C.salD, .8, (x, y) => Math.abs(x) > 50) +
    fillOnly([[-130, -400], [130, -400], [120, -300], [70, -318], [0, -324], [-70, -318], [-120, -300]], C.hair) + // crew cut
    dashRows(-120, -372, 120, -312, 9, 5, 1.6, 89, { c: C.cobL, op: .8, ang: -1.2 }));
  s += ink([[-120, -300], [-70, -318], [0, -324], [70, -318], [120, -300]], 3.5, 90);
  // forehead lines (raised on shock)
  const fl = e === 'shock' ? 3 : e === 'smug' ? 1 : 2;
  for (let i = 0; i < fl; i++) s += ink([[-60 + i * 6, -284 + i * 13], [0, -290 + i * 13], [58 - i * 6, -284 + i * 13]], 2, 91 + i);
  // brows: heavy; scar through the left one
  const by = e === 'shock' ? -252 : -232, tiltIn = e === 'smug' ? 6 : e === 'shock' ? -10 : e === 'angry' ? 14 : 0;
  s += shape([[-84, by + 8], [-52, by - 6], [-18, by + tiltIn], [-18, by + 12 + tiltIn], [-56, by + 8], [-84, by + 20]], C.hair, 94, 2.5) + shape([[84, by + 8], [52, by - 6], [18, by + tiltIn], [18, by + 12 + tiltIn], [56, by + 8], [84, by + 20]], C.hair, 95, 2.5);
  s += ink([[-70, by - 22], [-58, by + 4], [-46, by + 30]], 4, 96, { c: '#f0b8a6' }) + ink([[-72, by - 22], [-46, by + 30]], 1.4, 97);
  // eyes: small, close together
  if (e === 'shock') s += eye(-34, -196, { mode: 'shock', seed: 98, s: 1.05 }) + eye(34, -196, { mode: 'shock', seed: 99, s: 1.05 });
  else if (e === 'happy') s += ink([[-52, -192], [-34, -206], [-16, -192]], 5, 98) + ink([[16, -192], [34, -206], [52, -192]], 5, 99) + ink([[-56, -184], [-48, -178]], 1.8, 100) + ink([[56, -184], [48, -178]], 1.8, 101);
  else { const lid = e === 'smug' ? .78 : e === 'tired' ? .65 : .4; s += eye(-34, -196, { lid, seed: 98, look: lk }) + eye(34, -196, { lid, seed: 99, look: lk }); }
  // bags under the eyes
  s += ink([[-52, -176], [-34, -170], [-18, -176]], 1.6, 102) + ink([[18, -176], [34, -170], [52, -176]], 1.6, 103);
  // nose: long with a bulb tip
  const nose = [[-8, -204], [-18, -150], [-40, -118], [-32, -96], [-12, -94], [0, -100], [12, -94], [32, -96], [40, -118], [18, -150], [8, -204]];
  s += shape(nose, C.sal, 104, 3.8) + clipped(nose, fillOnly([[-60, -220], [-4, -220], [-8, -80], [-60, -80]], C.salD) + fillOnly(blob(16, -122, 8, 6, 105, .1, 8), C.salL));
  s += `<ellipse cx="-14" cy="-100" rx="6" ry="3.4" fill="${C.ink}"/><ellipse cx="14" cy="-100" rx="6" ry="3.4" fill="${C.ink}"/>`;
  // nose-to-jowl folds
  s += ink(warpJaw([[-44, -112], [-64, -70], [-72, -20], [-66, 18]], jaw), 3, 106) + ink(warpJaw([[44, -112], [64, -70], [72, -20], [66, 18]], jaw), 3, 107);
  // moustache with barbed edge
  const mst = [[-48, -84], [-20, -94], [0, -90], [20, -94], [48, -84], [34, -76], [0, -82], [-34, -76]];
  s += shape(mst, C.hair, 108, 2.5) + ticks(18, -46, -80, 46, -72, 7, 1.8, 109, { c: C.hair, ang: 1.57, spread: .5 });
  // mouth
  if (e === 'shock') {
    const mo = [[-40, -72], [0, -76], [40, -72], [34, -40 + jaw * 1.1], [0, -26 + jaw * 1.25], [-34, -40 + jaw * 1.1]];
    s += shape(mo, '#2a0a0a', 110, 3.8);
    s += clipped(mo, teethRow(-34, 34, -74, 12, 7, 1, 1) + fillOnly([[-26, -40 + jaw], [26, -40 + jaw], [18, -20 + jaw * 1.2], [-18, -20 + jaw * 1.2]], '#c4505a') + teethRow(-26, 26, -24 + jaw * 1.2, 9, 6, -1, 2));
  } else if (e === 'happy') {
    const mo = [[-52, -74], [0, -66], [52, -74], [36, -42], [0, -32], [-36, -42]];
    s += shape(mo, '#2a0a0a', 110, 3.8) + clipped(mo, `<rect x="-60" y="-80" width="120" height="10" fill="#e57a86"/>` + teethRow(-48, 48, -70, 12, 9, 1, 3) + fillOnly([[-20, -46], [20, -46], [12, -34], [-12, -34]], '#c4505a'));
    s += ink([[-58, -82], [-50, -72]], 2.2, 111) + ink([[58, -82], [50, -72]], 2.2, 112);
  } else if (e === 'smug') {
    s += ink([[-34, -66], [0, -64], [28, -70], [44, -84]], 4.5, 110) + ink([[46, -90], [50, -78]], 2, 111);
  } else s += ink([[-34, -64], [0, -61], [34, -64]], 4.5, 110);
  // chin cleft
  s += ink([[0, 30 + jaw], [2, 48 + jaw]], 2.6, 113);
  if (e === 'shock') s += [[-150, -270], [158, -250], [-160, -120]].map(([x, y], i) => shape([[x, y - 22], [x + 10, y + 4], [x, y + 14], [x - 10, y + 4]], '#bfe0f0', 114 + i, 2.5)).join('');
  return s;
}

// ---------------- NAK ----------------
function nakHead(o = {}) {
  const ex = o.expr || 'soft', ghost = ex === 'ghost', sk = ghost ? C.ghost : C.sal, skD = ghost ? C.ghostD : C.salD;
  const face = [[-62, -352], [-98, -322], [-114, -262], [-116, -202], [-112, -150], [-102, -110], [-82, -70], [-52, -40], [-22, -24], [0, -20], [22, -24], [52, -40], [82, -70], [102, -110], [112, -150], [116, -202], [114, -262], [98, -322], [62, -352], [0, -364]];
  let s = '';
  s += shape([[-34, -60], [-38, 14], [38, 14], [34, -60]], sk, 13, 3.5) + fillOnly([[-34, -52], [34, -40], [36, -4], [-36, -16]], skD);
  if (ghost) s += ink([[-20, -40], [-14, -10], [-22, 10]], 1.6, 14, { c: '#3f4b6a' }) + ink([[18, -44], [24, -14]], 1.6, 15, { c: '#3f4b6a' });
  s += shape(face, sk, 16, 4.5);
  s += clipped(face, fillOnly([[-150, -400], [-46, -400], [-80, 0], [-150, 0]], skD) +
    fillOnly([[70, -168], [100, -156], [96, -132], [72, -140]], ghost ? '#e3e9de' : C.salL, .7) +
    (ghost ? ticks(26, -100, -160, 100, -60, 10, 1.6, 17, { c: C.ghostDD, ang: 1.4 }) : ticks(14, 46, -150, 96, -110, 8, 1.6, 17, { c: C.salD, ang: .9 })) +
    dots(16, -80, -160, 80, -100, 1.1, 18, ghost ? C.ghostDD : C.salD, .7, (x, y) => Math.abs(x) > 36));
  if (ghost) { // cracks
    s += ink([[-70, -330], [-60, -290], [-74, -262], [-62, -230]], 2, 19, { c: C.ghostDD }) + ink([[-60, -290], [-40, -280]], 1.6, 20, { c: C.ghostDD }) + ink([[78, -120], [64, -96], [72, -70]], 1.8, 21, { c: C.ghostDD });
  }
  // eyes
  const lk = o.look ?? 0;
  if (ghost) {
    s += eye(-36, -182, { mode: 'hollow', seed: 22, s: 1.25 }) + eye(36, -182, { mode: 'hollow', seed: 23, s: 1.25 });
    s += ink([[-64, -156], [-36, -146], [-12, -156]], 3, 24, { c: C.ghostDD }) + ink([[12, -156], [36, -146], [64, -156]], 3, 25, { c: C.ghostDD });
  } else if (ex === 'blink' || ex === 'dead') {
    s += ink([[-56, -180], [-36, -172], [-14, -180]], 5, 22) + ink([[14, -180], [36, -172], [56, -180]], 5, 23) + ink([[-58, -182], [-66, -188]], 3, 26) + ink([[58, -182], [66, -188]], 3, 27);
  } else {
    const lid = o.lid ?? (ex === 'eerie' ? .62 : .48);
    s += eye(-36, -182, { seed: 22, lid, look: lk }) + eye(36, -182, { seed: 23, lid, look: lk });
    s += ink([[-54, -186], [-64, -194]], 3.2, 26) + ink([[54, -186], [64, -194]], 3.2, 27); // winged liner
  }
  // brows: thin, high, arched
  const bU = ex === 'eerie' ? 4 : 0;
  s += ink([[-62, -222 + bU], [-38, -234], [-14, -226]], 3.2, 28) + ink([[14, -226], [38, -234], [62, -222 + bU]], 3.2, 29);
  // nose
  s += ink([[-5, -176], [-9, -136], [-4, -126]], 2.4, 30) + ink([[-14, -122], [-4, -116], [8, -118], [14, -124]], 2.8, 31) + `<circle cx="-6" cy="-121" r="2.2" fill="${C.ink}"/><circle cx="7" cy="-121" r="2.2" fill="${C.ink}"/>`;
  // mouth
  if (ghost) {
    const op = clamp(o.open ?? 1, 0, 1.3);
    const mo = [[-30, -96], [0, -102], [30, -96], [26, -96 + 56 * op], [0, -88 + 70 * op], [-26, -96 + 56 * op]];
    s += shape(mo, '#12030a', 32, 3.8);
    s += clipped(mo, teethRow(-26, 26, -100, 12, 6, 1, 4) + teethRow(-22, 22, -88 + 70 * op, 9, 5, -1, 5) + fillOnly([[-14, -70 + 40 * (op - 1)], [14, -70 + 40 * (op - 1)], [8, -58], [-8, -58]], '#4a1018'));
    s += ink([[-28, -40 + 30 * (op - 1)], [-30, -10]], 1.6, 33, { c: '#3a0a10' });
  } else {
    const sm = ex === 'smile' || ex === 'eerie' ? 1 : 0;
    s += shape([[-24, -88 + sm * -4], [-10, -96], [0, -92], [10, -96], [24, -88 + sm * -4], [10, -86], [-10, -86]], C.red, 32, 2.4);
    s += shape([[-22, -86 + sm * -3], [22, -86 + sm * -3], [14, -74], [-14, -74]], '#b8403a', 33, 2.2);
    s += ink([[-26, -88 + sm * -6], [0, -84], [26, -88 + sm * -6]], 2.6, 34) + ink([[-6, -80], [4, -80]], 1.8, 35, { c: '#f2c0b0' });
  }
  // beauty mark
  if (!ghost) s += `<circle cx="44" cy="-108" r="3" fill="${C.ink}"/>`;
  // front hair with strand lines
  const L = [[0, -366], [-64, -356], [-112, -300], [-126, -210], [-124, -110], [-110, -40], [-104, -140], [-94, -230], [-60, -300], [-8, -326]];
  const Rr = L.map(([x, y]) => [-x, y]);
  s += shape(L, C.hair, 36, 4) + shape(Rr, C.hair, 37, 4);
  for (let i = 0; i < 4; i++) {
    s += ink([[-6 - i * 12, -350 + i * 4], [-60 - i * 10, -320 + i * 10], [-96 - i * 6, -240 + i * 6], [-108 - i * 3, -140]], 1.6, 38 + i, { c: C.cobL, op: .7 });
    s += ink([[6 + i * 12, -350 + i * 4], [60 + i * 10, -320 + i * 10], [96 + i * 6, -240 + i * 6], [108 + i * 3, -140]], 1.6, 42 + i, { c: C.cobL, op: .7 });
  }
  if (ghost) {
    s += ink([[-22, -360], [-40, -260], [-28, -170], [-48, -60]], 5, 46) + ink([[16, -364], [32, -260], [20, -190], [36, -90]], 4, 47) + ink([[-66, -330], [-70, -220], [-58, -120]], 3, 48) + ink([[64, -330], [74, -230]], 3, 49);
  } else {
    // champak flower behind the right ear + gold earrings
    const fx = 118, fy = -238;
    for (let k = 0; k < 4; k++) { const a = -2.4 + k * .45; s += shape([[fx, fy], [fx + Math.cos(a - .18) * 22, fy + Math.sin(a - .18) * 22], [fx + Math.cos(a) * 46, fy + Math.sin(a) * 46], [fx + Math.cos(a + .18) * 22, fy + Math.sin(a + .18) * 22]], k % 2 ? C.cream : '#f6e6a8', 50 + k, 2.4); }
    s += `<circle cx="-112" cy="-118" r="9" fill="none" stroke="${C.gold}" stroke-width="4"/><circle cx="-112" cy="-118" r="9" fill="none" stroke="${C.ink}" stroke-width="1.2"/>` + sparkle(-104, -124, .35);
  }
  return s;
}

// ---------------- YAI (old neighbour) ----------------
function oldWoman(o = {}) {
  const talk = clamp(o.talk || 0, 0, 1), lk = o.look ?? 1; let s = '';
  // shawl / body: cobalt with small medallion pattern
  const body = [[-170, 60], [-70, 14], [70, 14], [170, 60], [200, 420], [-200, 420]];
  s += shape(body, C.cob, 124, 4.5) + clipped(body, fillOnly([[-240, 0], [-60, 0], [-130, 440], [-240, 440]], C.cobD) +
    [...Array(18)].map((_, i) => { const x = -170 + (i % 6) * 68 + (Math.floor(i / 6) % 2) * 34, y = 120 + Math.floor(i / 6) * 100; return `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${C.gold}" stroke-width="3" opacity=".8"/><circle cx="${x}" cy="${y}" r="4" fill="${C.gold}" opacity=".8"/>`; }).join(''));
  // neck with wattle
  s += shape([[-40, -60], [-46, 26], [46, 26], [40, -60]], C.sal, 125, 3.5) + ink([[-30, -30], [-10, -10], [0, 10]], 2, 126) + ink([[30, -30], [12, -8], [4, 12]], 2, 127) + fillOnly([[-40, -50], [40, -40], [42, -10], [-42, -20]], C.salD);
  // stretched earlobes
  for (const sg of [-1, 1]) {
    const ex = sg * 116, ear = [[ex, -220], [ex + sg * 26, -200], [ex + sg * 30, -150], [ex + sg * 26, -80], [ex + sg * 10, -50], [ex - sg * 4, -70], [ex, -150]];
    s += shape(ear, C.sal, 128 + sg, 3.5) + shape(blob(ex + sg * 14, -88, 7, 14, 130 + sg, .1, 8), C.cobDD, 131 + sg, 2);
  }
  const face = [[-70, -330], [-100, -300], [-112, -240], [-114, -180], [-104, -120], [-100, -76], [-82, -36], [-50, -12], [0, -2], [50, -12], [82, -36], [100, -76], [104, -120], [114, -180], [112, -240], [100, -300], [70, -330], [0, -340]];
  s += shape(face, C.sal, 133, 4.5);
  s += clipped(face,
    fillOnly([[-150, -380], [-40, -380], [-90, 40], [-150, 40]], C.salD) +
    fillOnly([[-100, -130], [-60, -120], [-62, -60], [-100, -70]], C.salD) + fillOnly([[100, -130], [64, -122], [66, -64], [100, -70]], '#cf7869') + // sunken cheeks
    fillOnly([[-130, -380], [130, -380], [120, -270], [60, -284], [0, -290], [-60, -284], [-120, -270]], '#a7a3b2') +   // cropped grey hair
    ticks(90, -120, -350, 120, -276, 9, 1.8, 134, { c: '#6c6878', ang: -1.3, spread: .7 }) +
    [0, 1, 2, 3].map(i => ink([[-74 + i * 4, -262 + i * 12], [-30, -268 + i * 12], [0, -264 + i * 12], [30, -268 + i * 12], [72 - i * 4, -262 + i * 12]], 2, 135 + i)).join('') + // forehead rows
    ticks(26, -100, -140, 100, 0, 7, 1.4, 139, { c: C.salD, ang: 1.5 }));
  s += ink([[-120, -270], [-60, -284], [0, -290], [60, -284], [120, -270]], 3, 140);
  // squinting eyes with stacked bags + crow's feet
  s += eye(-38, -190, { seed: 141, lid: .62, look: lk }) + eye(38, -190, { seed: 142, lid: .62, look: lk });
  for (let i = 0; i < 3; i++) s += ink([[-58, -172 + i * 8], [-38, -166 + i * 9], [-20, -172 + i * 8]], 1.6, 143 + i) + ink([[20, -172 + i * 8], [38, -166 + i * 9], [58, -172 + i * 8]], 1.6, 146 + i);
  s += ticks(4, -86, -206, -66, -180, 14, 1.6, 149, { ang: 3.4, spread: .9 }) + ticks(4, 66, -206, 86, -180, 14, 1.6, 150, { ang: -.2, spread: .9 });
  s += ink([[-62, -222], [-38, -230], [-16, -222]], 3, 151) + ink([[16, -222], [38, -230], [62, -222]], 3, 152);
  // nose (hooked)
  const nose = [[-6, -200], [-16, -140], [-30, -112], [-20, -98], [0, -104], [18, -98], [26, -112], [14, -150], [6, -200]];
  s += shape(nose, C.sal, 153, 3.6) + clipped(nose, fillOnly([[-40, -210], [-2, -210], [-4, -90], [-40, -90]], C.salD));
  s += `<ellipse cx="-11" cy="-104" rx="5" ry="3" fill="${C.ink}"/><ellipse cx="11" cy="-104" rx="5" ry="3" fill="${C.ink}"/>`;
  s += ink([[-34, -114], [-56, -70], [-50, -30]], 3, 154) + ink([[34, -114], [56, -70], [50, -30]], 3, 155);
  // betel-red mouth, two teeth
  const mo = [[-32, -76], [0, -80], [32, -76], [26, -70 + 28 * talk], [0, -64 + 34 * talk], [-26, -70 + 28 * talk]];
  s += shape(mo, '#3a0a0e', 156, 3.5) + clipped(mo, `<path d="M-16 -80 h9 v12 q-4 3 -9 0z M8 -80 h8 v9 q-4 3 -8 0z" fill="#9a4a32" stroke="${C.ink}" stroke-width="1.4"/>`);
  s += ink([[-36, -76], [0, -84], [36, -76]], 3.2, 157, { c: '#7a1810' }) + ticks(8, -30, -50 + 30 * talk, 30, -30 + 30 * talk, 6, 1.4, 158, { ang: 1.57 });
  // cupped hand beside the mouth: knuckles, a gold ring
  s += limb([[160, 420], [176, 200], [100, -40]], 64, 52, C.sal, 159) + ticks(10, 120, 60, 170, 300, 12, 1.6, 160, { c: C.salD });
  s += hand(92, -62, -2.4, 1.2, C.sal, 161, { curl: .5 });
  s += `<circle cx="72" cy="-52" r="6" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/>`;
  return s;
}

// ---------------- the ghost arm: bony, extra joints, unfolds segment by segment ----------------
// joints: polyline from the gap/shoulder to the wrist. frac 0..1. Returns { svg, tip, ang }.
function boneArm(joints, frac, o = {}) {
  const n = joints.length - 1, segP = clamp(frac, 0, 1) * n, seed = o.seed ?? 3100;
  const pts = [joints[0]];
  for (let i = 0; i < n; i++) {
    const p = clamp(segP - i, 0, 1); if (p <= 0) break;
    const sp = p >= 1 ? 1 : clamp(spring(p * 1.1), 0, 1.1);     // each bone snaps out with a little overshoot
    const a = joints[i], b = joints[i + 1];
    pts.push([a[0] + (b[0] - a[0]) * sp, a[1] + (b[1] - a[1]) * sp]);
    if (p < 1) break;
  }
  const lit = o.lit ?? '#e2bfae', shd = o.shade ?? '#86738a', W0 = o.w0 ?? 58, W1 = o.w1 ?? 38;
  const wAt = i => lerp(W0, W1, i / Math.max(1, n));
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const wa = wAt(i) / 2, wb = wAt(i + 1) / 2, wm = (wa + wb) / 2 * .78;   // bony: narrow in the middle
    const P = (t, w) => [ax + dx * t + nx * w, ay + dy * t + ny * w];
    const left = [P(0, -wa), P(.5, -wm), P(1, -wb)], right = [P(0, wa), P(.5, wm), P(1, wb)];
    s += fillOnly(left.concat(right.slice().reverse()), lit);
    s += fillOnly(left.concat([P(1, -wb * .1), P(.5, -wm * .05), P(0, -wa * .1)]), shd);       // shadow side (hard split)
    s += ink(left, 3.6, seed + i * 7) + ink(right, 3, seed + i * 7 + 3);
    // veins + skin ticks
    s += ink([P(.15, wa * .3), P(.4, wm * .1), P(.7, wm * .35), P(.9, -wb * .1)], 1.6, seed + i * 7 + 5, { c: '#5d6596', op: .7 });
    s += ticks(6, Math.min(ax, bx) - 10, Math.min(ay, by), Math.max(ax, bx) + 10, Math.max(ay, by), 6, 1.3, seed + i * 11, { c: C.inkR, op: .5, ang: Math.atan2(dy, dx) + 1.57 });
  }
  // knobbly joints with wrinkle ticks
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], r = wAt(i) * .62, k = blob(x, y, r, r * .9, seed + 40 + i, .12, 10);
    s += shape(k, lit, seed + 50 + i, 3.2) + clipped(k, fillOnly([[x - r * 2, y - r * 2], [x - r * .1, y - r * 2], [x - r * .2, y + r * 2], [x - r * 2, y + r * 2]], shd));
    for (let w = 0; w < 3; w++) s += ink([[x - r * .5, y - 6 + w * 6], [x, y - 3 + w * 6], [x + r * .5, y - 6 + w * 6]], 1.6, seed + 60 + i * 3 + w);
  }
  const tip = pts[pts.length - 1], prev = pts[Math.max(0, pts.length - 2)];
  const ang = pts.length > 1 ? Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) : Math.PI / 2;
  if (pts.length > 1 && segP > n - 0.35) {
    // big bony hand with twitching fingers
    s += hand(tip[0], tip[1], ang, o.hand ?? 1.35, lit, seed + 90, { curl: o.curl ?? 0, len: 1.9, nails: '#1a0c10' });
  }
  return { svg: s, tip, ang };
}
