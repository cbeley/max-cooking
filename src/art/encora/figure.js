// ENCORA, PUT TOGETHER: one function draws the woman, her afterimage and every still, from a plain snapshot of numbers.
import { clamp, lerp, begin, frame, unframe, push, pop, mat, mul, setInk, loop, tube, brush, dot, clip, unclip } from './ink.js';
import { faceShape, features, seam } from './head.js';
import { LOCKS, lock, dome, fringe, scarf, boat, pour } from './hair.js';
import { torso, armOf, arm, hand, chip, headAt } from './body.js';

const { sin, cos, abs, hypot, exp } = Math;

/** The head's own bend: melting, and twisting like taffy. */
function bender(s) {
  const { v, t } = s, ml = v.melt, tw = v.twist; if (ml < 0.02 && abs(tw) < 0.02) return null;
  return (x, y, o) => {
    if (tw) { const a = tw * exp(-(x * x + y * y) / 14000) * 1.6, C = cos(a), S = sin(a), X = x * C - y * S; y = x * S + y * C; x = X; }
    if (ml > 0) { const d = clamp((y + 90) / 200, 0, 1.4); y += ml * d * d * (30 + 30 * sin(x * 0.052 + 1.2 + t * 0.8)); x += ml * d * 8 * sin(y * 0.04 + t * 1.4); } o[0] = x; o[1] = y;
  };
}
/** Head placement, with squash and the smear along its own velocity. */
export function headMatrix(s) {
  const { v, t, hv } = s, h = headAt(v), sk = v.shake, x = h.x + (sk ? sin(t * 91) * sk * 5 : 0), y = h.y + (sk ? cos(t * 77) * sk * 4 : 0), sp = hypot(hv[0], hv[1]), k = clamp((sp - 260) / 5200, 0, 0.5), q = clamp(v.sq, -0.5, 0.9);
  let m = mat(x, y, h.a, h.s * (1 - q * 0.62), h.s * (1 + q));
  if (k > 0) { const a = Math.atan2(hv[1], hv[0]); m = mul(mul([1, 0, 0, 1, x, y], mul(mul(mat(0, 0, a, 1, 1), [1 + k, 0, 0, 1 - k * 0.45, 0, 0]), mat(0, 0, -a, 1, 1))), mul([1, 0, 0, 1, -x, -y], m)); } return m;
}
function earring(s, q) {
  const { v, p, t } = s, x = q * (110 * v.fw + v.glass * 20) - v.turn * 9, y = 30, e = s.ear[q < 0 ? 0 : 1]; loop([[x, y - 22], [x + q * 13, y - 28], [x + q * 19, y - 12], [x + q * 10, y + 8], [x - q * 2, y + 14]], p.skin, 4.6); if (!p.ghost) brush([[x + q * 5, y - 16], [x + q * 12, y - 16], [x + q * 7, y - 2]], 4, p.skinS);
  push(x + q * 7, y + 12, e.a - v.ha * 0.8); tube([[0, 0, 2], [0, 24, 2]], p.gold, 3, 2); dot(0, 2, 5, 5, p.gold, 3); dot(0, 42, 19, 19, p.gold, 4.4); dot(0, 42, 13.5, 13.5, p.white); if (!p.ghost) { const a = t * 2.1 + (q > 0 ? 1 : 0); brush([[0, 42], [sin(a) * 11, 42 - cos(a) * 11]], 4, p.spot, 1, 0.6, 1); brush([[0, 42], [sin(a / 9) * 7, 42 - cos(a / 9) * 7]], 4.4, p.ink, 1, 0.6, 1); } pop();
}
const CRACKS = [ // gold seams in her face: [points, sauce at which they start]
  [[[-114, 22, 1], [-100, 26, 1], [-92, 42, 0.8], [-76, 46, 0.8], [-68, 62, 0.5], [-58, 64, 0.2]], -9],
  [[[-92, 42, 0.7], [-96, 58, 0.6], [-88, 70, 0.2]], -9],
];
function cracks(s) { for (const [pts, at] of CRACKS) seam(pts, (s.sauce - at) / 0.8, s.p, 3.6); }

/** s: a snapshot (rig.js). Draws in her own space: chest at 0,0, eyes about 290 above. */
export function figure(c, s, o) {
  const { p, v } = s; begin(c, { ink: p.ink, lw: o.lw, coarse: o.coarse, deform: o.deform, boil: Math.floor(s.t * 9), boilAmt: o.coarse ? 0 : 0.35 }); s.hs = headAt(v).s; s.floor = o.floor == null ? 400 : o.floor;
  const m = headMatrix(s), bend = bender(s), tied = s.look === 'apron', AL = armOf(s, -1), AR = armOf(s, 1);
  frame(m, bend); dome(s); unframe();
  if (!tied) { lock(s, 2); lock(s, 3); } for (let i = LOCKS.length - 1; i > 3; i--) if (!tied || i < 6) lock(s, i);
  torso(s);
  for (const A of [AL, AR]) if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A); }
  chip(s);
  frame(m, bend); earring(s, -1); if (v.turn < 0.1 || tied) earring(s, 1); faceShape(s); cracks(s); features(s); fringe(s); if (tied) scarf(s); else boat(s, 0); unframe();
  if (!tied) { frame(m, bend); const P = v.hair > 0.5 ? null : pour(s); unframe(); lock(s, 0, P); } lock(s, 1);
  for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A); }
}
