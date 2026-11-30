// STORY FILE (classic script): timing, the cast, and story-specific 2D drawings.
// Replace everything here for each new story. Shot times come from the voice (see transcribe.py).
// SHOTS: [name, start, end] in seconds; names must match B[name] in shots3d.js. End with a short 'black'.
const SHOTS = [['street', 0, 3.0], ['close', 3.0, 5.0], ['black', 5.0, 5.6]];
const DURATION = 5.6;
const HARD_CUTS = [3.0];          // cuts that should slam (scares) instead of blur-whipping

// ---- demo character: one silhouette feature (big jaw + bowl cut), five+ expressions ----
// Local origin = base of neck (0,0); head centre ~ (0,-180). Expressions: neutral | blink | smug | shock
function demoHead(o = {}) {
  const e = o.expr || 'neutral', jaw = e === 'shock' ? 40 * clamp(o.drop ?? 1, 0, 1.2) : 0;
  const face = [[-80, -340], [-112, -280], [-122, -190], [-138, -100], [-130, -20], [-80, 40 + jaw], [0, 56 + jaw], [80, 40 + jaw], [130, -20], [138, -100], [122, -190], [112, -280], [80, -340], [0, -352]];
  let s = shape(face, C.sal, 9001, 5) + clipped(face, fillOnly([[-170, -380], [-50, -380], [-90, 120], [-170, 120]], C.salD) +
    fillOnly([[-130, -380], [130, -380], [128, -250], [0, -262], [-128, -250]], C.hair) + ticks(60, -110, -60 + jaw, 110, 50 + jaw, 6, 1.6, 9002, { op: .5, ang: 1.5 }));
  if (e === 'shock') s += eye(-36, -196, { mode: 'shock', seed: 9003 }) + eye(36, -196, { mode: 'shock', seed: 9004 });
  else if (e === 'blink') s += eye(-36, -196, { mode: 'blink', seed: 9003 }) + eye(36, -196, { mode: 'blink', seed: 9004 });
  else s += eye(-36, -196, { seed: 9003, lid: e === 'smug' ? .75 : .4, look: o.look }) + eye(36, -196, { seed: 9004, lid: e === 'smug' ? .75 : .4, look: o.look });
  s += shape([[-6, -200], [-22, -120], [0, -108], [20, -118]], C.sal, 9005, 3.5);
  if (e === 'shock') { const mo = [[-36, -76], [36, -76], [30, -40 + jaw], [-30, -40 + jaw]]; s += shape(mo, '#2a0a0a', 9006, 3.5) + clipped(mo, teethRow(-32, 32, -78, 12, 6, 1, 1)); }
  else s += ink([[-30, -70], [0, e === 'smug' ? -66 : -64], [30, e === 'smug' ? -80 : -70]], 4.5, 9006);
  return s;
}
function demoBust(o = {}) {
  const torso = [[-170, 40], [-60, -4], [60, -4], [170, 40], [190, 440], [-190, 440]];
  return shape([[-34, -60], [-38, 10], [38, 10], [34, -60]], C.sal, 9010, 3.5) + shape(torso, C.cob, 9011, 4.5) +
    clipped(torso, fillOnly([[-220, 0], [-50, 0], [-120, 460], [-220, 460]], C.cobD) + ticks(30, -180, 40, 180, 440, 10, 1.6, 9012, { c: C.cobDD, ang: 1.4 })) +
    g(`rotate(${o.tilt || 0} 0 -60)`, demoHead(o));
}
