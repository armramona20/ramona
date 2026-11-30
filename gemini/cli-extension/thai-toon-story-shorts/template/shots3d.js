// SHOTS (ES module): one async builder per shot name. Each returns S with S.update(lt, t) that moves things and sets the camera.
// lt = seconds since the shot started, t = film time. Animated cut-outs take a function (lt, t) => svg and are redrawn per frame.
import { THREE, cut, glowSprite, particles, newS, V, setCam, path, room, night, mistSheets, grass, VB_BUST, start } from './engine3d.js';

const B = {};
// Exterior: night canal, character on a cut-out, camera tracking + crane, blurred grass in the foreground for depth.
B.street = async () => {
  const S = newS(C.cobD, '#16204e', 1500, 7000);
  await night(S, { mx: 640, my: 760, bankZ: -200 });
  await cut(S, (lt, t) => stiltHouse(0, 0, 1, t, { lit: flick(t) }), '-300 -460 660 780', { pos: [800, -10, -1600], anchor: [0, 300], scale: 1.1 });
  S.guy = await cut(S, (lt) => demoBust({ expr: lt > 2 ? 'smug' : (lt % 1.3 < .12 ? 'blink' : 'neutral'), look: Math.sin(lt * 2) }), VB_BUST, { pos: [0, 260, 0], anchor: [0, 0], scale: .9, billboard: true, res: 1.2 });
  for (let i = 0; i < 5; i++) await cut(S, grass(2700 + i), '0 0 600 300', { pos: [-800 + i * 380, 0, 700], anchor: [300, 300], scale: 1.1, blur: 6, billboard: true, depthWrite: false, res: .8 });
  await mistSheets(S, 5, 40, -1500, -300, 2720);
  S.update = (lt, t) => { S.tickNight(t); S.tickMist(t); const p = path([[-500, 300, 1700], [-150, 420, 1400], [200, 520, 1250]]).getPoint(ease(lt / 3)); setCam(p, V(0, 470, 0), 40, Math.sin(t) * .01); };
  return S;
};
// Interior: lamp-lit room; dolly zoom (camera pulls back while the lens narrows) on the reveal.
B.close = async () => {
  const S = newS('#0b0816', '#130d22', 900, 3000);
  await room(S, { lampX: 440, lampY: 560 });
  S.guy = await cut(S, (lt) => demoBust({ expr: 'shock', drop: clamp(spring(lt * 2.2), 0, 1.15) }), VB_BUST, { pos: [0, 420, 0], anchor: [0, 0], billboard: true, res: 1.3 });
  S.update = (lt, t) => {
    S.tickRoom(t);
    const u = ease(clamp(lt / 1.4, 0, 1)), d = lerp(800, 2000, u), fov = 2 * Math.atan(Math.tan(23 * Math.PI / 180) * 800 / d) * 180 / Math.PI;
    const jolt = lt < .4 ? Math.sin(lt * 70) * 12 * (1 - lt / .4) : 0;
    setCam(V(jolt, 640, d), V(0, 640, 0), fov, jolt * .002);
  };
  return S;
};
start(B);
