// Generic 2D set pieces for night/Thai-village stories, drawn with kit.js.
// sky(), palms(), stiltHouse(), water(), fireflies/mist (2D), longArm() (slow snake-like reaching limb), DEFS (gradients + filters).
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
function longArm(spine, frac, curl, seed = 800) {
  const sp = partial(spine, frac); if (sp.length < 2) return '';
  let s = limb(sp, 50, 36, '#e3b2a1', seed);
  // knuckle-like joints every so often
  for (let i = 2; i < sp.length - 1; i += 3) { const p = sp[i]; s += ink([[p[0] - 16, p[1] - 4], [p[0] - 6, p[1] + 2]], 2.2, seed + i) + ink([[p[0] + 4, p[1] + 4], [p[0] + 14, p[1] - 2]], 2.2, seed + i + 50); }
  const e = sp[sp.length - 1], pe = sp[sp.length - 2], a = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
  s += hand(e[0], e[1], a, 1.25, '#e3b2a1', seed + 90, { curl, len: 1.6, nails: '#2a1414' });
  return s;
}
const DEFS = `<defs>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".5" stop-color="#f29a6a" stop-opacity=".22"/><stop offset="1" stop-color="#f29a6a" stop-opacity="0"/></radialGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#e6dcff" stop-opacity=".55"/><stop offset=".35" stop-color="#b9b3ee" stop-opacity=".18"/><stop offset="1" stop-color="#b9b3ee" stop-opacity="0"/></radialGradient>
  <radialGradient id="bloodglow"><stop offset="0" stop-color="#5a1424" stop-opacity=".9"/><stop offset="1" stop-color="#0d0612" stop-opacity="0"/></radialGradient>
  <filter id="b7"><feGaussianBlur stdDeviation="7"/></filter><filter id="b9"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="sepia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .52 .13 0 0  .27 .46 .11 0 0  .19 .33 .09 0 0  0 0 0 1 0"/></filter>
</defs>`;

if (typeof module !== 'undefined') module.exports = {};
