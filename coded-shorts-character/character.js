// Character builder: returns an SVG string. Every part is a parameter so the
// same function can later be driven frame-by-frame from the voice timing.
// viewBox 0 0 300 600, feet at y≈560.

const INK = '#1b1b22';

function limb(x, y, a1, a2, l1, l2) {
  // a1/a2 in degrees, 0 = straight down, positive = toward +x
  const r = d => (d * Math.PI) / 180;
  const ex = x + Math.sin(r(a1)) * l1, ey = y + Math.cos(r(a1)) * l1;
  const hx = ex + Math.sin(r(a1 + a2)) * l2, hy = ey + Math.cos(r(a1 + a2)) * l2;
  return { ex, ey, hx, hy };
}

function eyes(cx, cy, mode) {
  const L = cx - 26, R = cx + 26;
  if (mode === 'blink')
    return `<path d="M${L - 10} ${cy} q10 6 20 0 M${R - 10} ${cy} q10 6 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const one = x => {
    let s = `<ellipse cx="${x}" cy="${cy}" rx="9" ry="13" fill="${INK}"/><circle cx="${x + 3}" cy="${cy - 5}" r="3.2" fill="#fff"/>`;
    if (mode === 'smug') s += `<rect x="${x - 12}" y="${cy - 16}" width="24" height="12" fill="#fff"/><path d="M${x - 12} ${cy - 4} h24" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    if (mode === 'happy') s = `<path d="M${x - 11} ${cy + 3} q11 -16 22 0" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    return s;
  };
  return one(L) + one(R);
}

function mouth(cx, cy, m) {
  switch (m) {
    case 'open': // "aa"
      return `<path d="M${cx - 22} ${cy - 4} q22 4 44 0 q-4 30 -22 30 q-18 0 -22 -30z" fill="#5a1a22" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${cx - 11} ${cy + 20} q11 -9 22 0 q-11 7 -22 0z" fill="#e86a7a"/>`;
    case 'o':
      return `<ellipse cx="${cx}" cy="${cy + 8}" rx="11" ry="14" fill="#5a1a22" stroke="${INK}" stroke-width="4"/>`;
    case 'ee':
      return `<path d="M${cx - 24} ${cy} q24 18 48 0 q-24 6 -48 0z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    case 'grin':
      return `<path d="M${cx - 28} ${cy - 4} q28 4 56 0 q-6 32 -28 32 q-22 0 -28 -32z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${cx - 26} ${cy + 6} q26 4 52 0" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
    default: // closed smile
      return `<path d="M${cx - 20} ${cy} q20 16 40 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
}

/*
 pose: { armL:[a1,a2], armR:[a1,a2], legL, legR, tilt, eyes, mouth, bob }
 look: { top(svg for jacket/body), hat(cx,cy), extra, pants, shoes, blush }
*/
function character(look, pose = {}) {
  const p = Object.assign({ armL: [14, 6], armR: [14, 6], legL: [6, 0], legR: [6, 0], tilt: 0, eyes: 'open', mouth: 'smile', bob: 0 }, pose);
  const hx = 150, hy = 150 + p.bob;
  const sw = 7;
  const legs = [[132, p.legL, -1], [168, p.legR, 1]].map(([x, [a1, a2], s]) => {
    const k = limb(x, 400 + p.bob, a1 * s, a2 * s, 72, 72);
    return `<polyline points="${x},${395 + p.bob} ${k.ex},${k.ey} ${k.hx},${k.hy}" fill="none" stroke="${look.pants || INK}" stroke-width="${look.pantsW || sw}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${k.hx - 18} ${k.hy + 6} q2 -16 18 -14 q20 0 22 14z" fill="${look.shoes}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  }).join('');
  // arms: left side of the image is the character's right
  const arms = [[108, p.armL, -1], [192, p.armR, 1]].map(([x, [a1, a2], s]) => {
    const k = limb(x, 245 + p.bob, a1 * s, a2 * s, 70, 62);
    return { svg: `<polyline points="${x},${245 + p.bob} ${k.ex},${k.ey} ${k.hx},${k.hy}" fill="none" stroke="${look.sleeve || INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${k.hx}" cy="${k.hy}" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/>` };
  });
  const head = `<g transform="rotate(${p.tilt} ${hx} ${hy + 60})">
    ${look.behindHead ? look.behindHead(hx, hy) : ''}
    <circle cx="${hx}" cy="${hy}" r="74" fill="#fff" stroke="${INK}" stroke-width="5"/>
    ${look.blush ? `<ellipse cx="${hx - 46}" cy="${hy + 22}" rx="12" ry="7" fill="${look.blush}" opacity=".55"/><ellipse cx="${hx + 46}" cy="${hy + 22}" rx="12" ry="7" fill="${look.blush}" opacity=".55"/>` : ''}
    ${eyes(hx, hy + 2, p.eyes)}
    ${look.face ? look.face(hx, hy) : ''}
    ${mouth(hx, hy + 38, p.mouth)}
    ${look.hat ? look.hat(hx, hy) : ''}
  </g>`;
  return `<svg viewBox="0 0 300 600" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="150" cy="572" rx="70" ry="10" fill="#000" opacity=".12"/>
    ${legs}
    ${arms[0].svg}
    ${look.top(150, p.bob)}
    ${arms[1].svg}
    ${head}
  </svg>`;
}

// ---------------- three original looks ----------------
const LOOKS = {
  // A: "Pun" — orange knit beanie with pompom, oversized mustard hoodie
  pun: {
    name: 'ปั้น', tag: 'หมวกไหมพรม + ฮู้ดดี้ตัวโคร่ง',
    sleeve: '#e8b23a', shoes: '#f4f1ea', pants: '#3a4a6b', pantsW: 10, blush: '#ff8f7a',
    top: (cx, b) => `<path d="M${cx - 48} ${222 + b} q48 -14 96 0 l14 170 q-62 14 -124 0z" fill="#e8b23a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${cx - 26} ${300 + b} h52 v34 q-26 8 -52 0z" fill="#d49a24" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M${cx - 10} ${226 + b} l-4 40 M${cx + 10} ${226 + b} l4 40" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    hat: (cx, cy) => `<path d="M${cx - 76} ${cy - 18} q2 -92 76 -94 q74 2 76 94z" fill="#e2572f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="${cx - 80}" y="${cy - 34}" width="160" height="28" rx="12" fill="#c8431f" stroke="${INK}" stroke-width="5"/>
      ${[-56, -28, 0, 28, 56].map(d => `<path d="M${cx + d} ${cy - 30} v20" stroke="${INK}" stroke-width="2.5" opacity=".45"/>`).join('')}
      <circle cx="${cx}" cy="${cy - 118}" r="20" fill="#f4f1ea" stroke="${INK}" stroke-width="5"/>`,
  },
  // B: "Kru Tum" — round glasses, small moustache, brown cardigan, red bow tie
  tum: {
    name: 'ครูตุ้ม', tag: 'แว่นกลม + หนวด + คาร์ดิแกน',
    sleeve: '#8a5a3b', shoes: '#4a2e20', pants: '#2b2b33', pantsW: 9,
    top: (cx, b) => `<path d="M${cx - 46} ${222 + b} q46 -12 92 0 l10 172 q-56 12 -112 0z" fill="#8a5a3b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${cx - 20} ${224 + b} l20 60 l20 -60" fill="#f2efe6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M${cx} ${284 + b} v104" stroke="${INK}" stroke-width="4"/>
      ${[310, 340, 370].map(y => `<circle cx="${cx + 9}" cy="${y + b}" r="4.5" fill="#f2d27a" stroke="${INK}" stroke-width="2.5"/>`).join('')}
      <path d="M${cx - 18} ${226 + b} l18 9 l-18 9z M${cx + 18} ${226 + b} l-18 9 l18 9z" fill="#d23b3b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    face: (cx, cy) => `<circle cx="${cx - 26}" cy="${cy + 2}" r="22" fill="none" stroke="${INK}" stroke-width="5"/>
      <circle cx="${cx + 26}" cy="${cy + 2}" r="22" fill="none" stroke="${INK}" stroke-width="5"/>
      <path d="M${cx - 4} ${cy} h8" stroke="${INK}" stroke-width="5"/>
      <path d="M${cx - 26} ${cy + 32} q13 -12 26 -2 q13 -10 26 2 q-13 6 -26 0 q-13 6 -26 0z" fill="#3a2a22" stroke="${INK}" stroke-width="3"/>`,
    behindHead: (cx, cy) => `<path d="M${cx - 72} ${cy + 10} q-12 -30 6 -52 M${cx + 72} ${cy + 10} q12 -30 -6 -52" stroke="#9a9aa2" stroke-width="16" fill="none" stroke-linecap="round"/>`,
    hat: (cx, cy) => `<path d="M${cx - 30} ${cy - 72} q12 -10 22 0 q10 -12 22 -2" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
  },
  // C: "Praew" — black bob with fringe, red bandana, white tee, denim overalls
  praew: {
    name: 'แพรว', tag: 'ผมบ็อบ + ผ้าโพกแดง + เอี๊ยม',
    sleeve: '#f4f1ea', shoes: '#e24a4a', pants: '#4f74b8', pantsW: 11, blush: '#ff8f9e',
    top: (cx, b) => `<path d="M${cx - 44} ${222 + b} q44 -12 88 0 l8 172 q-52 12 -104 0z" fill="#f4f1ea" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${cx - 36} ${276 + b} h72 l10 118 q-46 10 -92 0z" fill="#4f74b8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M${cx - 30} ${280 + b} l-12 -54 M${cx + 30} ${280 + b} l12 -54" stroke="#4f74b8" stroke-width="10" stroke-linecap="round"/>
      <circle cx="${cx - 30}" cy="${282 + b}" r="5" fill="#f2d27a" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx + 30}" cy="${282 + b}" r="5" fill="#f2d27a" stroke="${INK}" stroke-width="2.5"/>
      <rect x="${cx - 18}" y="${300 + b}" width="36" height="28" rx="4" fill="#3f62a3" stroke="${INK}" stroke-width="3.5"/>`,
    behindHead: (cx, cy) => `<path d="M${cx - 84} ${cy + 46} q-10 -90 30 -118 q54 -34 108 0 q40 28 30 118 q-20 10 -34 0 l-4 -40 h-96 l-4 40 q-14 10 -30 0z" fill="#22202a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    hat: (cx, cy) => `<path d="M${cx - 70} ${cy - 26} q4 -34 34 -30 q36 6 72 0 q30 -4 34 30 q-30 -8 -70 -6 q-40 2 -70 6z" fill="#22202a"/>
      <path d="M${cx - 76} ${cy - 40} q76 -36 152 0 l-4 -18 q-72 -40 -144 0z" fill="#e24a4a" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      ${[-40, -10, 22, 50].map(d => `<circle cx="${cx + d}" cy="${cy - 60 + Math.abs(d) / 6}" r="3.2" fill="#fff"/>`).join('')}
      <path d="M${cx + 72} ${cy - 48} l26 -10 l-6 20z M${cx + 72} ${cy - 44} l24 14 l-20 6z" fill="#e24a4a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  },
};

// angles are "outward positive" for both sides (mirrored in limb code)
const POSES = {
  idle: {},
  talk: { mouth: 'open', armL: [34, 70], armR: [14, 6], tilt: -3 },
  point: { mouth: 'grin', eyes: 'smug', armR: [125, 15], armL: [10, 4], tilt: 4 },
  shrug: { mouth: 'o', armL: [60, 80], armR: [60, 80], tilt: -6 },
  happy: { mouth: 'grin', eyes: 'happy', armL: [150, 15], armR: [150, 15], bob: -10, legL: [24, -40], legR: [6, 0] },
};

if (typeof module !== 'undefined') module.exports = { character, LOOKS, POSES };
