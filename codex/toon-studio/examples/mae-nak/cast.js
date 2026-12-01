// Cast for "แม่นาค": original designs. Local origin = base of neck (0,0); head centre ~ (0,-175).

// ---------- NAK ----------
// expr: soft | blink | ghost ; o.ghost turns skin pale
function nakHead(o = {}) {
  const ghost = o.expr === 'ghost', sk = ghost ? C.ghost : C.sal, skD = ghost ? C.ghostD : C.salD;
  const face = blob(0, -175, 104, 126, 11, 0.04, 22, 0, 0.22);
  let s = '';
  // neck
  s += shape([[-36, -80], [-40, 10], [40, 10], [36, -80]], sk, 13, 3.5);
  s += fillOnly([[-36, -70], [36, -58], [38, -20], [-38, -30]], skD);
  s += shape(face, sk, 14, 4.5);
  // hard diagonal shade on the face (light from upper right)
  s += clipped(face, fillOnly([[-140, -330], [-40, -330], [-70, -20], [-140, -20]], skD) + fillOnly([[60, -250], [96, -230], [92, -190], [58, -205]], ghost ? '#e3e9de' : C.salL));
  // cheek pores / ticks
  s += dots(14, -70, -150, 70, -100, 1.2, 15, ghost ? C.ghostDD : C.salD, .7, (x, y) => Math.abs(x) > 34);
  // eyes / brows
  if (ghost) {
    s += eye(-36, -182, { mode: 'hollow', seed: 21, s: 1.15 }) + eye(36, -182, { mode: 'hollow', seed: 22, s: 1.15 });
    s += ticks(10, -70, -170, -44, -140, 9, 1.6, 23, { c: C.ghostDD, ang: 1.3 }) + ticks(10, 44, -170, 70, -140, 9, 1.6, 24, { c: C.ghostDD, ang: 1.3 });
    // veins
    s += ink([[-92, -230], [-80, -212], [-86, -196], [-74, -184]], 1.6, 25, { c: '#3f4b6a' }) + ink([[88, -238], [78, -220], [84, -200]], 1.6, 26, { c: '#3f4b6a' });
  } else {
    const m = o.expr === 'blink' ? 'blink' : 'open';
    s += eye(-36, -182, { mode: m, seed: 21, lid: o.lid ?? .45, look: o.look ?? 0 }) + eye(36, -182, { mode: m, seed: 22, lid: o.lid ?? .45, look: o.look ?? 0 });
  }
  s += ink([[-58, -214], [-36, -222], [-16, -216]], 3, 27) + ink([[16, -216], [36, -222], [58, -214]], 3, 28);
  // nose
  s += ink([[-4, -170], [-9, -140], [-2, -132], [6, -134]], 3.2, 29) + `<circle cx="-6" cy="-134" r="2.4" fill="${C.ink}"/><circle cx="7" cy="-134" r="2.4" fill="${C.ink}"/>`;
  // mouth
  if (ghost) {
    const open = o.open ?? 1;
    const mo = [[-26, -110], [0, -116], [26, -110], [22, -110 + 46 * open], [0, -104 + 56 * open], [-22, -110 + 46 * open]];
    s += shape(mo, '#1a0608', 31, 3.5);
    s += clipped(mo, [-20, -10, 0, 10].map((x, i) => `<rect x="${x - 4}" y="-114" width="9" height="${12 + (i % 2) * 3}" fill="#e8e3cf" stroke="${C.ink}" stroke-width="1.4"/>`).join('') + fillOnly([[-14, -76 + 30 * (open - 1)], [14, -76 + 30 * (open - 1)], [8, -66], [-8, -66]], '#5a1820'));
  } else {
    s += shape([[-22, -108], [-8, -114], [0, -111], [8, -114], [22, -108], [10, -100], [-10, -100]], C.red, 31, 2.6);
    s += ink([[-24, -107], [0, -104], [24, -107]], 2.6, 32);
  }
  // front hair: centre part curtains
  s += shape([[0, -300], [-62, -290], [-108, -236], [-120, -150], [-116, -60], [-100, -20], [-96, -120], [-84, -200], [-50, -252], [-8, -270]], C.hair, 33, 4);
  s += shape([[0, -300], [62, -290], [108, -236], [120, -150], [116, -60], [100, -20], [96, -120], [84, -200], [50, -252], [8, -270]], C.hair, 34, 4);
  // lit strands (moon / lamp on hair)
  s += ink([[-30, -288], [-70, -262], [-96, -200]], 2.2, 35, { c: C.cobL, op: .9 }) + ink([[30, -288], [72, -258], [98, -196]], 2.2, 36, { c: C.cobL, op: .9 });
  if (ghost) {
    // loose strands falling over the face
    s += ink([[-20, -280], [-40, -200], [-30, -120], [-46, -40]], 4.5, 37) + ink([[14, -284], [30, -210], [18, -150], [34, -60]], 3.5, 38) + ink([[-60, -260], [-66, -170], [-56, -90]], 3, 39);
  } else {
    s += `<circle cx="-104" cy="-118" r="7" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/>`;
  }
  return s;
}

// shoulders + sabai + baby bundle held at chest
function nakBust(o = {}) {
  const ghost = o.expr === 'ghost', sk = ghost ? C.ghost : C.sal, skD = ghost ? C.ghostD : C.salD;
  let s = '';
  const torso = [[-190, 40], [-120, 0], [-40, -6], [40, -6], [120, 0], [190, 40], [230, 420], [-230, 420]];
  s += shape(torso, sk, 41, 4.5);
  s += clipped(torso, fillOnly([[-260, 0], [-60, 0], [-140, 440], [-260, 440]], skD));
  // wrapped top (cream) + sabai sash diagonal (gold)
  const top = [[-170, 120], [170, 110], [200, 420], [-200, 420]];
  s += shape(top, C.cream, 42, 4);
  s += clipped(top, fillOnly([[-260, 100], [-90, 100], [-160, 440], [-260, 440]], C.creamD) + dashRows(-200, 140, 200, 420, 26, 9, 1.8, 43, { c: C.creamD }));
  const sash = [[-150, 30], [-60, 10], [200, 330], [190, 420], [110, 420]];
  s += shape(sash, C.gold, 44, 4);
  s += clipped(sash, fillOnly([[-200, 0], [-90, 0], [40, 440], [-200, 440]], C.goldD) + [0, 1, 2, 3, 4, 5].map(i => {
    const x = -90 + i * 52, y = 50 + i * 66; return `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${C.redD}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4" fill="${C.redD}"/>`;
  }).join(''));
  // baby bundle
  if (o.baby !== false) {
    const bx = 10, by = 250;
    const wrap = blob(bx, by, 150, 92, 45, 0.06, 18, -0.15);
    s += shape(wrap, ghost ? '#b9b9a8' : C.cream, 46, 4.5);
    s += clipped(wrap, dashRows(bx - 160, by - 100, bx + 160, by + 100, 22, 10, 2, 47, { c: C.creamD }) + fillOnly([[bx - 200, by + 10], [bx + 200, by - 30], [bx + 200, by + 120], [bx - 200, by + 120]], C.creamD, .7));
    const bf = blob(bx + 70, by - 40, 52, 46, 48, 0.05, 14);
    s += shape(bf, ghost ? C.ghostD : C.salL, 49, 3.5);
    s += ink([[bx + 46, by - 44], [bx + 56, by - 40], [bx + 64, by - 44]], 2.6, 50) + ink([[bx + 78, by - 46], [bx + 88, by - 42], [bx + 96, by - 46]], 2.6, 51);
    s += ink([[bx + 64, by - 22], [bx + 72, by - 20], [bx + 80, by - 23]], 2, 52);
    // forearms wrapping the bundle, one lit hand, one in shade
    s += limb([[-200, 120], [-170, 270], [-60, 330]], 60, 48, sk, 53);
    s += hand(-50, 318, -0.25, 1.05, skD, 54, { curl: .55 });
    s += limb([[200, 140], [205, 270], [160, 330]], 56, 46, sk, 55);
    s += hand(150, 334, 2.7, 1, sk, 56, { curl: .6 });
  }
  return s;
}
function nakHairBack(o = {}) {
  return g(`rotate(${o.tilt || 0} 0 -60)`, shape([[-112, -250], [-132, -130], [-150, 20], [-175, 200], [-190, 400], [-80, 430], [0, 410], [80, 430], [190, 400], [175, 200], [150, 20], [132, -130], [112, -250], [60, -305], [0, -312], [-60, -305]], C.hair, 12, 4.5));
}
function nak(o = {}) { return nakHairBack(o) + nakBust(o) + g(`rotate(${o.tilt || 0} 0 -60)`, nakHead(o)); }

// Nak from behind: long hair down her back
function nakBack(o = {}) {
  let s = '';
  s += shape([[-200, 60], [-120, 10], [120, 10], [200, 60], [240, 520], [-240, 520]], C.sal, 61, 4.5);
  s += shape([[-180, 120], [180, 110], [210, 520], [-210, 520]], C.cream, 62, 4);
  s += clipped([[-180, 120], [180, 110], [210, 520], [-210, 520]], dashRows(-210, 140, 210, 520, 26, 9, 1.8, 63, { c: C.creamD }) + fillOnly([[-260, 100], [0, 100], [-60, 540], [-260, 540]], C.creamD));
  s += shape([[-60, 40], [-140, 80], [-80, 520], [-10, 520]], C.gold, 64, 4);
  // baby bundle peeking at her side
  s += shape(blob(190, 260, 70, 90, 65, .06, 14), C.cream, 66, 4);
  // head + hair from behind (tilt)
  s += g(`rotate(${o.tilt || 0} 0 -40)`,
    shape(blob(0, -175, 108, 128, 67, .04, 20, 0, .15), C.hair, 68, 4.5) +
    shape([[-112, -170], [-130, 0], [-140, 260], [-120, 470], [-30, 490], [0, 470], [40, 490], [130, 470], [146, 250], [132, 0], [112, -170]], C.hair, 69, 4.5) +
    [-90, -55, -20, 18, 55, 92].map((x, i) => ink([[x * .6, -290], [x * .9, -120], [x, 120], [x * 1.05, 420]], 2, 70 + i, { c: C.cobL, op: .7 })).join('') +
    `<circle cx="-104" cy="-150" r="7" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/>`);
  return s;
}

// ---------- MAK ---------- big jaw, crew cut, thin build, plaid pha-khao-ma sash
// expr: happy | smug | shock | neutral ; pose: rest | shrug(0..1)
function makHead(o = {}) {
  const e = o.expr || 'neutral', drop = e === 'shock' ? (o.drop ?? 1) : 0;
  let s = '';
  const jawY = 34 * drop;
  const face = [[-92, -280], [-104, -200], [-108, -120], [-118, -60], [-104, -10 + jawY * .6], [-60, 20 + jawY], [0, 32 + jawY], [60, 20 + jawY], [104, -10 + jawY * .6], [118, -60], [108, -120], [104, -200], [92, -280], [0, -305]];
  // ears
  s += shape(blob(-112, -150, 22, 34, 81, .08, 10), C.sal, 82, 3.5) + shape(blob(112, -150, 22, 34, 83, .08, 10), C.sal, 84, 3.5);
  s += shape(face, C.sal, 85, 4.5);
  s += clipped(face, fillOnly([[-140, -330], [-30, -330], [-80, 80], [-140, 80]], C.salD) +
    fillOnly([[-60, 0 + jawY], [60, 0 + jawY], [40, 40 + jawY], [-40, 40 + jawY]], C.salD) +
    ticks(70, -100, -70, 100, 20 + jawY, 5, 1.6, 86, { c: C.ink, op: .55, ang: 1.5, spread: .5 }) + // stubble
    fillOnly([[-110, -310], [110, -310], [104, -232], [60, -246], [0, -250], [-60, -246], [-104, -232]], C.hair) + // crew cut
    dots(60, -100, -300, 100, -240, 1.6, 87, C.cobL, .7));
  s += ink([[-104, -232], [-60, -246], [0, -250], [60, -246], [104, -232]], 3.5, 88);
  // brows: thick, change with expression
  const by = e === 'shock' ? -224 : -206, bt = e === 'smug' ? 0.15 : e === 'shock' ? -0.25 : 0;
  s += shape([[-70, by + 6 + bt * 40], [-24, by - 4], [-20, by + 8], [-70, by + 16 + bt * 40]], C.hair, 89, 2.5) + shape([[70, by + 6 + bt * 40], [24, by - 4], [20, by + 8], [70, by + 16 + bt * 40]], C.hair, 90, 2.5);
  // eyes
  if (e === 'shock') s += eye(-44, -170, { mode: 'shock', seed: 91, s: 1.1 }) + eye(44, -170, { mode: 'shock', seed: 92, s: 1.1 });
  else if (e === 'happy') s += ink([[-62, -168], [-44, -182], [-26, -168]], 5, 91) + ink([[26, -168], [44, -182], [62, -168]], 5, 92);
  else { const lid = e === 'smug' ? .75 : .4; s += eye(-44, -172, { lid, seed: 91, look: o.look }) + eye(44, -172, { lid, seed: 92, look: o.look }); }
  // nose (long)
  s += shape([[-4, -170], [-22, -110], [-14, -96], [10, -96], [16, -108]], C.sal, 93, 3.5) + `<circle cx="-8" cy="-100" r="3" fill="${C.ink}"/><circle cx="7" cy="-100" r="3" fill="${C.ink}"/>`;
  // moustache
  s += shape([[-40, -78], [-6, -88], [6, -88], [40, -78], [30, -70], [0, -76], [-30, -70]], C.hair, 94, 2.5);
  // mouth
  if (e === 'shock') {
    const mo = [[-40, -64], [0, -70], [40, -64], [34, -40 + jawY], [0, -26 + jawY * 1.2], [-34, -40 + jawY]];
    s += shape(mo, '#2a0a0a', 95, 3.5);
    s += clipped(mo, [-30, -18, -6, 6, 18, 30].map((x, i) => `<path d="M${x - 5} -68 h10 v${13 - Math.abs(i - 2.5) * 1.5} q-5 4 -10 0z" fill="#f1ead3" stroke="${C.ink}" stroke-width="1.6"/>`).join('') +
      [-22, -8, 6, 20].map(x => `<path d="M${x - 5} ${-24 + jawY * 1.2} h10 v-10 q-5 -4 -10 0z" fill="#f1ead3" stroke="${C.ink}" stroke-width="1.6"/>`).join('') +
      fillOnly([[-18, -36 + jawY], [18, -36 + jawY], [12, -22 + jawY], [-12, -22 + jawY]], '#c4505a'));
  } else if (e === 'happy') {
    const mo = [[-46, -66], [0, -62], [46, -66], [30, -40], [0, -32], [-30, -40]];
    s += shape(mo, '#2a0a0a', 95, 3.5) + clipped(mo, `<rect x="-46" y="-68" width="92" height="12" fill="#f1ead3"/>` + [-30, -15, 0, 15, 30].map(x => `<path d="M${x} -68 v11" stroke="${C.ink}" stroke-width="1.6"/>`).join('') + `<rect x="-46" y="-58" width="92" height="3" fill="#e57a86"/>`);
  } else if (e === 'smug') {
    s += ink([[-30, -60], [0, -58], [26, -62], [40, -72]], 4.5, 95);
  } else s += ink([[-30, -60], [0, -57], [30, -60]], 4.5, 95);
  if (e === 'shock') s += [[-120, -240], [128, -220], [-130, -120]].map(([x, y], i) => shape([[x, y - 18], [x + 9, y + 4], [x, y + 12], [x - 9, y + 4]], '#bfe0f0', 96 + i, 2.5)).join('');
  return s;
}
function makBust(o = {}) {
  let s = '';
  const sh = o.shrug || 0;
  const torso = [[-170, 30 - sh * 30], [-60, -4], [60, -4], [170, 30 - sh * 30], [190, 440], [-190, 440]];
  s += shape([[-36, -60], [-40, 10], [40, 10], [36, -60]], C.sal, 101, 3.5) + fillOnly([[-36, -50], [36, -40], [38, 0], [-38, -10]], C.salD);
  s += shape(torso, C.cob, 102, 4.5);
  s += clipped(torso, fillOnly([[-220, 0], [-50, 0], [-120, 460], [-220, 460]], C.cobD) + ticks(30, -180, 40, 180, 440, 10, 1.6, 103, { c: C.cobDD, ang: 1.4 }));
  s += shape([[-50, -4], [0, 60], [50, -4], [30, -6], [0, 30], [-30, -6]], C.sal, 104, 3);
  // plaid sash across the chest
  const sash = [[-170, 60 - sh * 30], [-110, 30], [190, 300], [180, 380]];
  s += shape(sash, C.red, 105, 4);
  s += clipped(sash, [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${-200 + i * 52}" y="0" width="16" height="460" fill="${C.cream}" opacity=".75"/><rect x="-220" y="${20 + i * 52}" width="460" height="14" fill="${C.cob}" opacity=".6"/>`).join('') + fillOnly([[-220, 0], [-100, 0], [-160, 460], [-220, 460]], C.redD, .5));
  // arms: rest -> shrug (forearms up, palms open)
  const lA = [[-150, 50 - sh * 30], [lerp(-190, -230, sh), lerp(220, 150, sh)], [lerp(-170, -300, sh), lerp(380, 60, sh)]];
  const rA = [[150, 50 - sh * 30], [lerp(190, 230, sh), lerp(220, 150, sh)], [lerp(170, 300, sh), lerp(380, 60, sh)]];
  s += limb(lA, 62, 50, C.sal, 106) + limb(rA, 62, 50, C.sal, 107);
  if (sh > .2) s += hand(lA[2][0], lA[2][1], -1.9 - sh * .5, 1.05, C.salD, 108, { curl: .15 }) + hand(rA[2][0], rA[2][1], -1.2 + sh * .5, 1.05, C.sal, 109, { curl: .15 });
  return s;
}
function mak(o = {}) { const sh = o.shrug || 0; return makBust(o) + g(`translate(0 ${-sh * 26}) rotate(${o.tilt || 0} 0 -60)`, makHead(o)); }

// Mak full body, small, walking with a bundle on a stick (for wide shots). phase in cycles.
function makWalk(ph, o = {}) {
  const sw = Math.sin(ph * Math.PI * 2), bob = Math.abs(Math.cos(ph * Math.PI * 2)) * 6;
  let s = '';
  const leg = (a, sd, c) => limb([[0, 0], [Math.sin(a) * 60, 70], [Math.sin(a) * 110, 140]], 26, 20, c, sd, 3);
  s += g(`translate(0 ${-bob})`,
    leg(-sw * .5, 111, C.cobD) + leg(sw * .5, 112, C.cob) +
    shape([[-46, -150], [46, -150], [52, 10], [-52, 10]], C.cob, 113, 3.5) +
    shape([[-50, -140], [-30, -150], [50, -40], [44, -20]], C.red, 114, 3) +
    limb([[-40, -130], [-50 - sw * 20, -60], [-46 - sw * 40, 0]], 22, 18, C.salD, 115, 3) +
    // stick + bundle over right shoulder
    ink([[40, -140], [110, -230]], 6, 116) + shape(blob(120, -250, 44, 36, 117, .1, 12), C.redD, 118, 3.5) + dashRows(84, -276, 156, -224, 12, 6, 1.6, 120, { c: C.red }) + ink([[110, -286], [118, -268], [128, -286]], 3, 121) +
    limb([[40, -130], [70, -150], [86, -180]], 22, 18, C.sal, 119, 3) +
    g('translate(0 -150) scale(.42)', makHead({ expr: o.expr || 'neutral' })));
  return s;
}

// ---------- OLD NEIGHBOUR (whisperer) ---------- betel-stained mouth, grey bun, big ears
function oldWoman(o = {}) {
  const talk = o.talk || 0; let s = '';
  s += shape(blob(0, -330, 70, 56, 121, .1, 14), '#9c98a8', 122, 4) + ticks(18, -60, -370, 60, -290, 14, 2, 123, { c: '#6c6878', ang: .4 });
  s += shape([[-150, 60], [-60, 10], [60, 10], [150, 60], [180, 400], [-180, 400]], C.cob, 124, 4.5);
  s += shape([[-36, -60], [-40, 20], [40, 20], [36, -60]], C.sal, 125, 3.5);
  s += shape(blob(-118, -160, 30, 46, 126, .08, 10), C.sal, 127, 3.5);
  const face = blob(0, -170, 112, 140, 128, .06, 22, 0, .1);
  s += shape(face, C.sal, 129, 4.5);
  s += clipped(face, fillOnly([[-150, -330], [-30, -330], [-90, 20], [-150, 20]], C.salD) +
    fillOnly([[-120, -320], [120, -320], [110, -270], [0, -258], [-110, -270]], '#9c98a8') +
    // wrinkles that follow the skull
    [[-80, -240, 160], [-70, -226, 140], [-60, -212, 120]].map(([x, y, w], i) => ink([[x, y], [x + w / 2, y - 6], [x + w, y]], 2, 130 + i)).join('') +
    ink([[-70, -130], [-84, -80], [-64, -40]], 3, 133) + ink([[70, -130], [84, -80], [64, -40]], 3, 134) +
    ink([[-60, -60], [-40, -20], [0, -8], [40, -20], [60, -60]], 2.2, 135) +
    ticks(30, -100, -160, 100, -40, 6, 1.4, 136, { c: C.salD, ang: 1.5 }));
  // eyes glancing sideways, stacked bags
  s += eye(-40, -170, { seed: 137, lid: .55, look: o.look ?? 1 }) + eye(40, -170, { seed: 138, lid: .55, look: o.look ?? 1 });
  s += ink([[-60, -150], [-40, -144], [-22, -150]], 1.8, 139) + ink([[22, -150], [40, -144], [60, -150]], 1.8, 140) + ink([[-58, -142], [-40, -136], [-24, -142]], 1.6, 141) + ink([[24, -142], [40, -136], [58, -142]], 1.6, 142);
  s += shape([[-6, -170], [-26, -100], [-14, -88], [14, -90], [18, -104]], C.sal, 143, 3.5);
  // betel-stained mouth, few teeth
  const mo = [[-30, -66], [0, -70], [30, -66], [24, -60 + 26 * talk], [0, -54 + 30 * talk], [-24, -60 + 26 * talk]];
  s += shape(mo, '#3a0a0e', 144, 3.5) + clipped(mo, `<path d="M-14 -70 h8 v10 h-8z M8 -70 h7 v8 h-7z" fill="#8a3a2a" stroke="${C.ink}" stroke-width="1.4"/>`);
  s += ink([[-34, -66], [0, -72], [34, -66]], 3, 145, { c: C.redD });
  // cupped hand beside the mouth (lit)
  s += limb([[150, 400], [170, 200], [96, -40]], 62, 50, C.sal, 146);
  s += hand(90, -60, -2.4, 1.15, C.sal, 147, { curl: .5 });
  return s;
}
// boat villager (extra): conical ngop hat, simple marks
function villager(o = {}) {
  const pad = o.pad || 0; let s = '';
  s += shape([[-40, -110], [40, -110], [48, 20], [-48, 20]], o.shirt || C.cobL, 151 + (o.seed || 0), 3.5);
  s += limb([[30, -90], [70 + pad * 30, -40], [90 + pad * 50, 10]], 18, 15, C.sal, 152 + (o.seed || 0), 3);
  s += ink([[110 + pad * 60, -80], [60 + pad * 30, 120]], 6, 153);
  s += shape(blob(0, -160, 40, 46, 154 + (o.seed || 0), .05, 12), C.sal, 155 + (o.seed || 0), 3.5);
  s += eye(-14 + (o.lk || 0) * 8, -162, { mode: 'shock', s: .45, seed: 156 }) + eye(14 + (o.lk || 0) * 8, -162, { mode: 'shock', s: .45, seed: 157 });
  s += `<ellipse cx="${(o.lk || 0) * 6}" cy="-130" rx="7" ry="9" fill="#2a0a0a"/>`;
  s += shape([[-80, -186], [0, -246], [80, -186], [0, -176]], C.gold, 158 + (o.seed || 0), 3.5) + dashRows(-70, -232, 70, -186, 12, 6, 1.4, 159, { c: C.goldD, inside: (x, y) => y > -246 + Math.abs(x) * .75 });
  return s;
}
