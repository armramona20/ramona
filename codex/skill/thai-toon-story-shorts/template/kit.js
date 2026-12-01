// Hand-inked cartoon kit: every line is a filled variable-width polygon (no SVG stroke).
// Fixed seeds so each part redraws identically on every frame.
const W = 1080, H = 1920;
const C = {
  ink: '#170b08', inkR: '#4d140a',
  cob: '#26387e', cobD: '#151d48', cobDD: '#0c1130', cobL: '#4660b0',
  sal: '#e98a78', salD: '#b5605d', salL: '#f7bba4',
  cream: '#efe2cc', creamD: '#c9b49a', lilac: '#d2c4e4',
  gold: '#f2c14e', goldD: '#c48f2c', red: '#a32a24', redD: '#6e1a18',
  hair: '#160d12', lime: '#86b03c', limeD: '#557a22',
  ghost: '#c7d0c0', ghostD: '#8f9c90', ghostDD: '#5d6a62',
  wood: '#a95f4c', woodD: '#6f3a35', woodN: '#3a2c55', woodND: '#241c3d',
};

function R(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = v => (Math.round(v * 10) / 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
// spring overshoot 0→1 for pose snaps
const spring = t => t <= 0 ? 0 : t >= 1.2 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(14 * t);

function cr(pts, closed = false, per = 6) {
  const out = [], n = pts.length;
  if (n < 2) return pts.slice();
  const get = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / per));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';

// variable-width ink stroke
function ink(pts, w = 4, seed = 1, o = {}) {
  const r = R(seed), s = cr(pts, false, 5), n = s.length;
  if (n < 2) return '';
  const ph = r() * 6.28, wob = o.wob ?? 0.8, tp = o.tp ?? 0.2;
  const L = [], Rt = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const tap = o.taper === false ? 1 : Math.pow(Math.min(1, u / tp, (1 - u) / tp), 0.6);
    const pr = 0.75 + 0.25 * Math.sin(u * 6 + ph);
    const hw = Math.max(0.3, w * 0.5 * tap * pr);
    const x = s[i][0] + Math.sin(u * 13 + ph * 2) * wob, y = s[i][1] + Math.cos(u * 11 + ph) * wob;
    L.push([x - dy * hw, y + dx * hw]); Rt.push([x + dy * hw, y - dx * hw]);
  }
  const col = o.c || (w < 2.4 ? C.inkR : C.ink);
  const op = o.op ?? (w < 2.4 && !o.c ? 0.8 : null);
  return `<path d="${poly(L.concat(Rt.reverse()))}" fill="${col}"${op != null ? ` opacity="${op}"` : ''}/>`;
}

// filled shape with jittered hand-cut edge and a two-stroke ink outline
function shape(pts, fill, seed = 1, w = 4, o = {}) {
  const r = R(seed), jt = o.jit ?? 1.4;
  const j = pts.map(p => [p[0] + (r() - .5) * jt, p[1] + (r() - .5) * jt]);
  let out = fill ? `<path d="${poly(cr(j, true, 6))}" fill="${fill}"${o.op != null ? ` opacity="${o.op}"` : ''}/>` : '';
  if (w > 0) {
    const n = j.length, k = Math.max(2, Math.floor(n / 2) + (seed % 3) - 1);
    out += ink(j.slice(0, k + 2), w, seed + 7, o) + ink(j.slice(k).concat([j[0], j[1]]), w, seed + 13, o);
  }
  return out;
}
const fillOnly = (pts, fill, op) => `<path d="${poly(cr(pts, true, 6))}" fill="${fill}"${op != null ? ` opacity="${op}"` : ''}/>`;

function blob(cx, cy, rx, ry, seed = 1, lump = 0.05, n = 18, rot = 0, chin = 0) {
  const r = R(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + (r() - .5) * 2 * lump;
    let x = Math.cos(a) * rx * k; const y = Math.sin(a) * ry * k;
    if (chin && y > 0) x *= 1 - chin * (y / ry);
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
}

// short ticks / dots texture
function ticks(n, x0, y0, x1, y1, len, w, seed, o = {}) {
  const r = R(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    const a = (o.ang ?? r() * Math.PI) + (r() - .5) * (o.spread ?? 0.6), l = len * (0.6 + r() * 0.8);
    if (o.inside && !o.inside(x, y)) continue;
    s += ink([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], w, seed * 31 + i, { c: o.c, op: o.op, wob: 0.15 });
  }
  return s;
}
function dots(n, x0, y0, x1, y1, rad, seed, c = C.ink, op = 1, inside) {
  const r = R(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rr = rad * (0.5 + r());
    if (inside && !inside(x, y)) continue;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${c}" opacity="${op}"/>`;
  }
  return s;
}
// rows of small dashes (cloth, knit, thatch)
function dashRows(x0, y0, x1, y1, gap, len, w, seed, o = {}) {
  const r = R(seed); let s = '';
  for (let y = y0, row = 0; y < y1; y += gap, row++)
    for (let x = x0 + (row % 2) * gap * 0.5; x < x1; x += gap * (0.9 + r() * 0.3)) {
      if (o.inside && !o.inside(x, y)) continue;
      const a = (o.ang ?? 0.2) + (r() - .5) * 0.3;
      s += ink([[x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len]], w, seed * 17 + row * 101 + Math.round(x), { c: o.c, op: o.op, wob: 0.1 });
    }
  return s;
}
const sparkle = (x, y, s = 1, c = '#fff8e0') => `<path d="M${x} ${y - 22 * s} L${x + 4 * s} ${y - 4 * s} L${x + 22 * s} ${y} L${x + 4 * s} ${y + 4 * s} L${x} ${y + 22 * s} L${x - 4 * s} ${y + 4 * s} L${x - 22 * s} ${y} L${x - 4 * s} ${y - 4 * s}Z" fill="${c}"/>`;
const g = (tr, inner, extra = '') => `<g transform="${tr}"${extra}>${inner}</g>`;
let _uid = 0; const uid = p => p + (++_uid);
function clipped(clipPts, inner) { const id = uid('c'); return `<clipPath id="${id}"><path d="${poly(cr(clipPts, true, 6))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; }

// thick limb / arm built around a spine, tapered, filled + inked both sides
function limb(spine, w0, w1, fill, seed, inkW = 4) {
  const s = cr(spine, false, 6), n = s.length, L = [], Rt = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const hw = lerp(w0, w1, u) / 2 * (1 + 0.06 * Math.sin(u * 23 + seed));
    L.push([s[i][0] - dy * hw, s[i][1] + dx * hw]); Rt.push([s[i][0] + dy * hw, s[i][1] - dx * hw]);
  }
  return `<path d="${poly(L.concat(Rt.slice().reverse()))}" fill="${fill}"/>` + ink(L, inkW, seed) + ink(Rt, inkW, seed + 5);
}
// partial polyline by length fraction (for growing arms)
function partial(pts, frac) {
  const s = cr(pts, false, 4); let tot = 0; const seg = [];
  for (let i = 1; i < s.length; i++) { const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); seg.push(d); tot += d; }
  let want = tot * clamp(frac, 0.001, 1), out = [s[0]];
  for (let i = 1; i < s.length; i++) { if (want <= seg[i - 1]) { const t = want / seg[i - 1]; out.push([lerp(s[i - 1][0], s[i][0], t), lerp(s[i - 1][1], s[i][1], t)]); break; } want -= seg[i - 1]; out.push(s[i]); }
  // thin to ~12 pts for limb()
  const step = Math.max(1, Math.floor(out.length / 14)), thin = out.filter((_, i) => i % step === 0);
  if (thin[thin.length - 1] !== out[out.length - 1]) thin.push(out[out.length - 1]);
  return thin;
}
// a hand: palm + fingers along direction `ang` (radians), curl 0..1
function hand(x, y, ang, sz, fill, seed, o = {}) {
  const r = R(seed), curl = o.curl ?? 0, len = o.len ?? 1, nails = o.nails ?? C.ink;
  let s = '';
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
  const palm = blob(0, 0, 26 * sz, 22 * sz, seed, 0.06, 12).map(([u, v]) => P(u, v));
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const off = (-18 + i * 12) * sz, fl = (i === 0 || i === 3 ? 34 : 42) * sz * len;
    const pts = [[18 * sz, off], [18 * sz + fl * 0.5, off * 1.15], [18 * sz + fl * (1 - curl * 0.5), off * 1.2 + curl * fl * 0.6]];
    fingers.push(pts.map(([u, v]) => P(u, v)));
  }
  const thumb = [[4 * sz, -20 * sz], [22 * sz, -38 * sz], [38 * sz * (1 - curl * .4), -40 * sz]].map(([u, v]) => P(u, v));
  s += limb(thumb, 15 * sz, 11 * sz, fill, seed + 40, 3);
  s += shape(palm, fill, seed + 1, 3.5);
  fingers.forEach((f, i) => {
    s += limb(f, 12 * sz, 9 * sz, fill, seed + 50 + i, 3);
    const e = f[f.length - 1], pe = f[f.length - 2], a = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
    // short dark nail that stops at the fingertip
    s += `<ellipse cx="${f1(e[0] - Math.cos(a) * 4 * sz)}" cy="${f1(e[1] - Math.sin(a) * 4 * sz)}" rx="${f1(4.5 * sz)}" ry="${f1(3.2 * sz)}" transform="rotate(${f1(a * 57.3)} ${f1(e[0] - Math.cos(a) * 4 * sz)} ${f1(e[1] - Math.sin(a) * 4 * sz)})" fill="${nails}" opacity=".85"/>`;
    const k = f[1]; s += ink([[k[0] - sa * 4 * sz, k[1] + ca * 4 * sz], [k[0] + sa * 4 * sz, k[1] - ca * 4 * sz]], 1.8, seed + i * 9);
  });
  return s;
}
// ---- eyes ----
function eye(x, y, o = {}) {
  const s = o.s ?? 1, sd = o.seed ?? 1, mode = o.mode ?? 'open', lookX = (o.look ?? 0) * 5 * s;
  if (mode === 'blink') return ink([[x - 18 * s, y], [x, y + 5 * s], [x + 18 * s, y - 1 * s]], 5 * s, sd);
  if (mode === 'shock') return `<ellipse cx="${x}" cy="${y}" rx="${23 * s}" ry="${25 * s}" fill="${C.lilac}"/>` + shape(blob(x, y, 23 * s, 25 * s, sd, 0.03, 14), null, sd, 3.5 * s) + `<circle cx="${x + lookX * .3}" cy="${y}" r="${3.2 * s}" fill="${C.ink}"/>`;
  if (mode === 'hollow') return shape(blob(x, y + 2 * s, 21 * s, 25 * s, sd, 0.12, 14), C.ink, sd, 4 * s) + `<circle cx="${x}" cy="${y + 4 * s}" r="${2.6 * s}" fill="#fffbe8"/>`;
  const lid = o.lid ?? 0.35;
  let out = shape([[x - 17 * s, y + 1 * s], [x - 8 * s, y - 8 * s], [x + 8 * s, y - 8 * s], [x + 17 * s, y], [x + 7 * s, y + 7 * s], [x - 8 * s, y + 7 * s]], C.lilac, sd, 0, { jit: .4 });
  out += `<circle cx="${x + lookX}" cy="${y}" r="${6 * s}" fill="${C.ink}"/><circle cx="${x + lookX + 2 * s}" cy="${y - 2 * s}" r="${1.6 * s}" fill="#fff" opacity=".8"/>`;
  // hooded lid as a cream/skin band + thick lash line
  const ly = y - 9 * s + lid * 14 * s;
  out += `<path d="M${x - 20 * s} ${y - 14 * s} L${x + 20 * s} ${y - 14 * s} L${x + 19 * s} ${ly + 2 * s} Q${x} ${ly - 4 * s} ${x - 19 * s} ${ly + 2 * s}Z" fill="${o.skin || C.sal}"/>`;
  out += ink([[x - 20 * s, ly + 3 * s], [x - 8 * s, ly - 2 * s], [x + 8 * s, ly - 2 * s], [x + 20 * s, ly + 2 * s]], 5.5 * s, sd + 3);
  out += ink([[x - 16 * s, y - 16 * s], [x, y - 20 * s], [x + 16 * s, y - 16 * s]], 1.8 * s, sd + 4);
  out += ink([[x - 12 * s, y + 11 * s], [x + 10 * s, y + 11 * s]], 1.6 * s, sd + 5);
  return out;
}

if (typeof module !== 'undefined') module.exports = {};

// individual teeth + jaw-drop warp (used by caricature mouths)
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

