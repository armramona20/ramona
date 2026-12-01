// 2.5D diorama engine: hand-inked SVG cut-outs placed in real 3D space, one moving camera per shot.
// Story files define globals SHOTS = [[name, start, end], ...], DURATION, optional HARD_CUTS (times with no blur-whip),
// then a module builds B[name] = async () => S (see shots3d.js) and calls start(B).
import * as THREE from 'three';
export { THREE };
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920); renderer.outputColorSpace = THREE.SRGBColorSpace;
const wrap = document.getElementById('wrap'), fx = document.getElementById('fx');
wrap.appendChild(renderer.domElement);
export const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 5, 20000);

// ---------- texture helpers ----------
async function paint(cv, svg, vb, blur = 0) {
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${cv.width}" height="${cv.height}" viewBox="${vb}" preserveAspectRatio="none">${DEFS}${svg}</svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc); await img.decode();
  const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.filter = blur ? `blur(${blur}px)` : 'none'; c.drawImage(img, 0, 0); c.filter = 'none';
}
// cut-out plane; svg anchor point [ax,ay] lands on the mesh origin
async function cut(S, svg, vb, o = {}) {
  const [x, y, w, h] = vb.split(' ').map(Number), sc = o.scale ?? 1;
  const res = o.res ?? 1.25, cv = document.createElement('canvas');
  cv.width = Math.min(4096, Math.round(w * res)); cv.height = Math.min(4096, Math.round(h * res));
  const blur = (o.blur || 0) * res;
  await paint(cv, typeof svg === 'function' ? svg(0, 0) : svg, vb, blur);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  if (o.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(o.repeat, o.repeat); }
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: o.alphaTest ?? .03, side: THREE.DoubleSide, fog: o.fog ?? true, depthWrite: o.depthWrite ?? true, opacity: o.opacity ?? 1 });
  if (o.color) mat.color = new THREE.Color(o.color);
  if (o.additive) { mat.blending = THREE.AdditiveBlending; mat.depthWrite = false; mat.alphaTest = 0; }
  const geo = new THREE.PlaneGeometry(w * sc, h * sc);
  const [ax, ay] = o.anchor ?? [x + w / 2, y + h / 2];
  geo.translate(-(ax - (x + w / 2)) * sc, (ay - (y + h / 2)) * sc, 0);
  const m = new THREE.Mesh(geo, mat);
  if (o.pos) m.position.set(...o.pos);
  if (o.flat) m.rotation.x = -Math.PI / 2;
  if (o.rotY != null) m.rotation.y = o.rotY;
  m.userData = { cv, tex, vb, blur, draw: typeof svg === 'function' ? svg : null, last: '', bill: o.billboard };
  if (o.renderOrder != null) m.renderOrder = o.renderOrder;
  S.scene.add(m); S.cuts.push(m); return m;
}
async function redraw(S, lt, t) {
  await Promise.all(S.cuts.filter(m => m.userData.draw).map(async m => {
    const svg = m.userData.draw(lt, t); if (svg === m.userData.last) return;
    m.userData.last = svg; await paint(m.userData.cv, svg, m.userData.vb, m.userData.blur); m.userData.tex.needsUpdate = true;
  }));
  for (const m of S.cuts) if (m.userData.bill) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
}
function glowSprite(S, pos, size, color = '#ffcf80', op = .8) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sp.scale.set(size, size, 1); sp.position.set(...pos); S.scene.add(sp); return sp;
}
function particles(S, n, box, size, color, seed) {
  const r = R(seed), pos = [];
  for (let i = 0; i < n; i++) pos.push(box[0] + r() * (box[3] - box[0]), box[1] + r() * (box[4] - box[1]), box[2] + r() * (box[5] - box[2]));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.3, 'rgba(255,220,140,.5)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(c), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  p.userData.base = pos.slice(); S.scene.add(p);
  p.userData.tick = (t, amp = 30) => { const a = p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { a.setX(i, p.userData.base[i * 3] + Math.sin(t * .7 + i) * amp); a.setY(i, p.userData.base[i * 3 + 1] + Math.cos(t * .9 + i * 1.3) * amp * .6); } a.needsUpdate = true; p.material.opacity = .55 + .45 * Math.sin(t * 2.3); };
  return p;
}
function beam(S, pts, color, op) {   // flat additive light quad between 4 points
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  S.scene.add(m); return m;
}
function newS(bg, fogC, near, far) { const s = new THREE.Scene(); s.background = new THREE.Color(bg); if (fogC) s.fog = new THREE.Fog(new THREE.Color(fogC), near, far); return { scene: s, cuts: [] }; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function setCam(pos, look, fov = 45, roll = 0) { camera.position.copy(pos); camera.lookAt(look); camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const path = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));

// ---------- shared sets ----------
function wallSvg(seed, win = true, lampPatch = true) {
  let s = `<rect width="1600" height="1000" fill="${C.woodND}"/>`;
  for (let i = 0; i < 13; i++) s += `<rect x="${i * 125}" y="0" width="125" height="1000" fill="${i % 2 ? C.woodN : '#33284d'}"/>` + ink([[i * 125, 0], [i * 125 + 3, 1000]], 3.5, seed + i) + ticks(9, i * 125 + 18, 20, i * 125 + 108, 980, 34, 1.8, seed + 30 + i, { c: '#1b1530', ang: 1.57, spread: .08 });
  s += shape([[0, 940], [1600, 940], [1600, 1000], [0, 1000]], '#241c3d', seed + 60, 4);
  if (lampPatch) s += fillOnly([[980, 120], [1600, 60], [1600, 1000], [1120, 1000]], C.sal, .18);
  if (win) {
    s += shape([[220, 260], [560, 260], [560, 640], [220, 640]], '#8ea6dc', seed + 70, 6) + `<circle cx="470" cy="360" r="300" fill="url(#halo)"/><circle cx="470" cy="360" r="44" fill="${C.cream}"/>` + palms(640, seed + 71, '#3d4f95', 3, [200, 600]).replace(/<rect[^>]*height="300"[^>]*\/>/, '');
    s += [305, 390, 475].map((x, i) => shape([[x - 9, 260], [x + 9, 260], [x + 9, 640], [x - 9, 640]], C.woodND, seed + 80 + i, 3)).join('') + shape([[200, 640], [580, 640], [580, 668], [200, 668]], C.woodN, seed + 90, 4);
  }
  return s;
}
function floorSvg(seed, gap = null, lit = true) {
  let s = `<rect width="1600" height="1600" fill="#2b2140"/>`;
  if (lit) s += fillOnly([[700, 0], [1600, 0], [1600, 1600], [900, 1600]], C.wood, .55);
  for (let i = 0; i < 14; i++) s += ink([[i * 118, 0], [i * 118 + 4, 1600]], 3.4, seed + i) + ticks(14, i * 118 + 14, 10, i * 118 + 104, 1590, 36, 1.8, seed + 20 + i, { c: '#1b1530', ang: 1.57, spread: .05 });
  for (let k = 0; k < 6; k++) { const y = 140 + k * 260 + (k % 2) * 60; s += ink([[(k * 3 % 13) * 118, y], [(k * 3 % 13) * 118 + 118, y]], 2.6, seed + 50 + k); }
  if (gap) s += fillOnly([[gap[0] - 4, gap[1]], [gap[0] + 4, gap[1]], [gap[0] + 6, gap[1] + 260], [gap[0] - 6, gap[1] + 260]], '#050309');
  return s;
}
async function room(S, o = {}) {
  const W = 1600, Hh = 1000;
  await cut(S, wallSvg(2000, o.win ?? true), '0 0 1600 1000', { pos: [0, 0, -500], anchor: [800, 1000] });
  await cut(S, wallSvg(2100, false, false), '0 0 1600 1000', { pos: [-800, 0, 300], anchor: [800, 1000], rotY: Math.PI / 2 });
  await cut(S, wallSvg(2200, false, false), '0 0 1600 1000', { pos: [800, 0, 300], anchor: [800, 1000], rotY: -Math.PI / 2 });
  await cut(S, floorSvg(2300, o.gap, o.lit ?? true), '0 0 1600 1600', { pos: [0, 0, 300], flat: true, res: 1 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, 1600), new THREE.MeshBasicMaterial({ color: '#0e0a1a', side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, Hh, 300); S.scene.add(ceil);
  // lamp on a shelf against the back wall
  const lx = o.lampX ?? 520, ly = o.lampY ?? 560;
  await cut(S, shape([[-150, 40], [150, 40], [150, 70], [-150, 70]], C.wood, 2400, 4) + shape([[-40, 40], [-52, -10], [52, -10], [40, 40]], C.goldD, 2401, 4) + shape(blob(0, -20, 48, 26, 2402, .04, 12), C.gold, 2403, 4), '-170 -60 340 140', { pos: [lx, ly, -490], anchor: [0, 70] });
  S.flame = await cut(S, (lt, t) => { const f = flick(t); return shape([[0, -70 - 12 * f], [16, -22], [0, 0], [-16, -22]], '#ffe7a0', 2404, 2.5) + sparkle(4, -36, .7 + .3 * f); }, '-40 -100 80 110', { pos: [lx, ly + 110, -485], anchor: [0, 0] });
  S.glow = glowSprite(S, [lx, ly + 150, -470], 900, '#ffb070', .55);
  // moonlight shaft from the window to the floor
  if (o.win ?? true) S.shaft = beam(S, [[-580, 500, -495], [-240, 500, -495], [60, 0, 500], [-400, 0, 520]], '#9fb0ff', .07);
  S.dust = particles(S, 60, [-700, 40, -480, 700, 900, 700], 10, '#ffe6c0', 2405);
  S.tickRoom = t => { const f = flick(t); S.glow.material.opacity = .45 * f; S.glow.scale.setScalar(860 + 80 * f); S.dust.userData.tick(t * .4, 20); };
}
// night exterior: backdrop sky, palm rows at depth, water plane, bank
async function night(S, o = {}) {
  await cut(S, sky(0, { mx: o.mx ?? 1150, my: o.my ?? 360 }), '-500 -100 2200 1300', { pos: [0, -600, -9000], anchor: [550, 1200], scale: 7, fog: false, res: .9 });
  await cut(S, palms(1050, 2500, C.cobDD, 10, [-500, 1700]), '-500 500 2200 850', { pos: [0, -10, -5200], anchor: [550, 1050], scale: 3.4, res: .8 });
  await cut(S, palms(1050, 2510, '#121a44', 7, [-500, 1700]), '-500 500 2200 850', { pos: [400, -10, -3600], anchor: [550, 1050], scale: 2.4, res: .8 });
  let w = `<rect width="1000" height="1000" fill="${C.cob}"/>`; const r = R(2520);
  for (let i = 0; i < 60; i++) { const x = r() * 1000, y = r() * 1000; w += ink([[x, y], [x + 40 + r() * 80, y + 2]], 3, 2530 + i, { c: C.cobL, op: .6 }); }
  S.water = await cut(S, w, '0 0 1000 1000', { pos: [0, -4, -3000], flat: true, scale: 8, repeat: 1, res: 1 });
  S.water.material.map.repeat.set(4, 4);
  // moon path on the water
  let mp = ''; const r2 = R(2600);
  for (let i = 0; i < 40; i++) { const y = i * 25 + r2() * 10, w2 = 30 + r2() * 90 * (1 - i / 50); mp += ink([[300 - w2, y], [300 + w2, y + 2]], 4, 2610 + i, { c: C.cream, op: .85 }); }
  S.moonPath = await cut(S, mp, '0 0 600 1000', { pos: [((o.mx ?? 680) - 550) * 7 * .47, -2, -4200], flat: true, scale: 3, fog: false, additive: true, res: .8, renderOrder: 3 });
  if (o.bank !== false) {
    let b = `<rect width="1000" height="1000" fill="#141a3e"/>` + ticks(300, 0, 0, 1000, 1000, 16, 2.4, 2650, { c: '#0a0d26', ang: -1.57, spread: .6 });
    await cut(S, b, '0 0 1000 1000', { pos: [0, 0, (o.bankZ ?? -300) + 1500], flat: true, scale: 3 });
  }
  S.flies = particles(S, 50, [-1500, 80, -2000, 1500, 600, 800], 22, '#ffd27a', 2660);
  S.tickNight = t => { S.water.material.map.offset.set(Math.sin(t * .3) * .01, t * .01); S.flies.userData.tick(t, 40); };
}
async function mistSheets(S, n, y, z0, z1, seed) {
  S.mists = [];
  for (let i = 0; i < n; i++) {
    const m = await cut(S, `<ellipse cx="500" cy="128" rx="440" ry="80" fill="${C.lilac}" opacity=".5"/>`, '0 0 1000 256', { blur: 22, res: .5, pos: [-900 + i * 360, y + (i % 3) * 30, z0 + (z1 - z0) * i / n], scale: 1.4, depthWrite: false, alphaTest: 0, billboard: true });
    m.material.opacity = .35; S.mists.push(m);
  }
  S.tickMist = t => S.mists.forEach((m, i) => m.position.x = -900 + i * 360 + ((t * (24 + i * 6)) % 700) - 350);
}
const grass = seed => { let s = ''; const r = R(seed); for (let i = 0; i < 26; i++) { const x = r() * 600, h = 120 + r() * 180; s += limb([[x, 300], [x + (r() - .5) * 40, 300 - h * .6], [x + (r() - .5) * 90, 300 - h]], 14, 3, '#0b1030', seed + i, 0); } return s; };
const VB_BUST = '-300 -400 600 860';

// ---------- driver ----------
let cur = null, curName = '';
let B = {};
async function shotFor(name) {
  if (curName === name) return cur;
  if (cur) cur.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  cur = await B[name](); curName = name; return cur;
}
window.renderAt = async t => {
  let i = SHOTS.findIndex(([, a, b]) => t >= a && t < b); if (i < 0) i = SHOTS.length - 1;
  const [name, a] = SHOTS[i], lt = t - a;
  let css = '', tr = '', flash = 0;
  if (name === 'black') { renderer.setClearColor('#000'); renderer.clear(); wrap.style.filter = ''; fx.style.background = '#000'; return; }
  fx.style.background = '';
  const S = await shotFor(name);
  S.update(lt, t); await redraw(S, lt, t);
  renderer.render(S.scene, camera);
  if (S.css) css = S.css(lt);
  if (S.flashAt) flash = S.flashAt(lt);
  // blur-whip across soft cuts
  const cuts = SHOTS.slice(1).map(s => s[1]).filter(c => !(window.HARD_CUTS || []).includes(c));
  const near = cuts.map(c => t - c).find(d => Math.abs(d) < 0.085);
  if (near != null) { const k = 1 - Math.abs(near) / .085; css += ` blur(${(k * 18).toFixed(1)}px)`; tr = `translateX(${((near < 0 ? -1 : 1) * k * 120).toFixed(0)}px) scale(1.06)`; }
  wrap.style.filter = css; wrap.style.transform = tr;
  fx.style.background = flash ? `rgba(255,255,255,${flash.toFixed(2)})` : '';
};
export function start(shots) {
  B = shots; window.DURATION = DURATION;
  window.ready = async () => true;
  const q = new URLSearchParams(location.search); if (q.has('t')) window.renderAt(+q.get('t'));
}
export { paint, cut, redraw, glowSprite, particles, beam, newS, V, setCam, path, wallSvg, floorSvg, room, night, mistSheets, grass, VB_BUST };
