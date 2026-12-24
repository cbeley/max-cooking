// ROSA, PUT TOGETHER: shoulders first. Everyday she wears a chef's coat with the sleeves torn off; in the evening a red dress and the title belt.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, gather } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, starShape } from '../kit/parts.js';
import { faceShape, features } from './head.js';
import { cloud, falls, fringe, flower } from './hair.js';

const { sin, cos, abs, max, min } = Math;
const SIDE = [[150, 34], [142, 84], [96, 138], [92, 162], [142, 208], [180, 276], [190, 360]];
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.5) * 2, ev = s.look === 'evening'; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[34, -104 - sh], [44, -84 - sh], [92, -70 - sh], [140, -56 - sh], [160, -20 - sh * 0.5], [146, 30], [120, 70]]), p.skin, 6);
  loop([[40, -86 - sh, 1], [96, -70 - sh], [143, -54 - sh], [158, -18], [144, 30], [112, 40], [124, -4], [92, -40 - sh], [44, -56 - sh, 1]], p.skinS, 0); for (const q of [-1, 1]) brush([[q * 108, -50 - sh], [q * 62, -46 - sh], [q * 18, -32 - sh]], 6, q < 0 ? p.skinH : p.fold);
  (ev ? dress : coat)(s, br); pop(); const c = ch, nx = h.x - sin(h.a) * 92 * h.s, ny = h.y + 92 * h.s;
  tube([[c.x + sin(c.a) * 60, c.y - 62 * c.s - sh, 46 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 78 * c.s + ny) / 2, 40 * lerp(c.s, h.s, 0.5)], [nx, ny, 42 * h.s]], p.skin, 5.5); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -84 - sh, 39], [0, -56 - sh, 50]], p.skin, 0); pop();
  loop([[nx - 45 * h.s, ny - 6], [nx + 45 * h.s, ny - 6], [nx + 44 * h.s, ny + 76 * h.s], [nx + 24 * h.s, ny + 82 * h.s, 1], [nx + 2 * h.s, ny + 62 * h.s], [nx - 44 * h.s, ny + 48 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); if (ev) { tube([[-66, -62, 4], [-34, -36, 5], [0, -26, 6], [34, -36, 5], [66, -62, 4]], p.gold, 4.4); for (const [x, y, r] of [[0, -14, 13], [-28, -26, 8], [28, -26, 8]]) dot(x, y, r, r, p.gold, 4); brush([[-5, -19], [2, -21]], 5, p.goldH, 0.9, 0.9); } else { brush([[-50, -62], [-28, -24], [0, 4], [28, -24], [50, -62]], 4.6, p.gold, 0.9, 0.9); tube([[0, 4, 3], [0, 22, 3]], p.gold, 3.4); dot(0, 32, 8, 11, p.gold, 3.6); } pop(); // everyday: a spoon the size of a medal
}
function shadeBody(p) { loop([[132, 10], [146, 38, 1], [138, 84], [100, 140], [97, 164], [138, 206], [174, 276], [184, 360, 1], [84, 360, 1], [76, 220], [58, 160], [74, 112], [112, 66]], 'rgba(43,16,48,.28)', 0); for (const q of [-1, 1]) brush([[q * 122, 66], [q * 76, 92], [q * 24, 74], [q * 5, 46]], 8, 'rgba(43,16,48,.32)', 0.1, 0.1); brush([[-84, 148], [-40, 170], [0, 166]], 7, 'rgba(43,16,48,.26)'); }
function coat(s, br) {
  const { p } = s, V = [[0, 70, 1], [14, 34], [40, -4], [62, -50], [66, -78, 1], [118, -62, 1], [130, -20]]; loop(mirror([...V, ...SIDE]), p.cloth, 6); brush([[0, 30], [-2, 46], [0, 64]], 6, p.fold, 0.2, 0.7, 3);
  brush([[-128, 20], [-128, 60], [-96, 120]], 9, p.clothH, 0.1, 0.1); shadeBody(p); brush([[0, 70], [3, 130], [2, 200], [2, 360]], 6, p.clothS, 0.8, 0.8);
  for (const q of [-1, 1]) for (const y of [92, 130, 178]) { const x = q * 26 + 1; dot(x, y, 8.5, 8.5, p.gold, 4); dot(x - 2, y - 3, 3, 2.4, p.goldH); }
  for (const q of [1, -1]) { loop([[q * 2, 76, 1], [q * 18, 30], [q * 44, -8], [q * 60, -50], [q * 60, -86, 1], [q * 92, -78, 1], [q * 90, -18, 1], [q * 70, -8, 1], [q * 82, 10, 1], [q * 40, 52]], p.trim, 5.2, 5); if (q > 0) loop([[12, 64, 1], [38, 48], [78, 10, 1], [70, 0], [48, 26], [22, 48]], p.clothS, 0, 4); brush([[q * 12, 62], [q * 36, 34], [q * 68, 8]], 3.4, p.lip, 0.4, 0.2, 4); }
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const y = -58 + i * 18, x = q * (126 + i * 3 + (i === 3 ? 4 : 0)); brush([[x - q * 8, y - 2], [x + q * (5 + i % 2 * 6), y + 6]], 5, p.trim, 0.9, 0.1, 3); } // where the sleeves used to be
  tube([[-99, 150 + br, 12], [0, 162 + br, 13], [99, 150 + br, 12]], p.trim, 5); brush([[20, 172], [60, 168], [92, 160]], 8, p.trimS, 0.2, 0.4); loop([[34, 156], [58, 148], [66, 190], [60, 236], [34, 232], [28, 190]], p.trim, 5); brush([[44, 166], [48, 220]], 4, p.trimS); mask(p, -62, 190 + br);
}
/** Her old face, tucked into the apron strings. Nobody is supposed to notice. */
function mask(p, x, y) { push(x, y, -0.16, 0.92); loop([[-34, -34], [0, -42], [34, -34], [38, 2], [24, 34], [0, 46], [-24, 34], [-38, 2]], p.rose, 5); loop([[-7, -42], [7, -42], [10, -8], [0, 4], [-10, -8]], p.gold, 3.6, 5); for (const q of [-1, 1]) { loop([[q * 7, -2, 1], [q * 20, -17], [q * 32, -12, 1], [q * 22, 4]], p.gold, 3.6, 4); loop([[q * 11, -3, 1], [q * 20, -11], [q * 27, -9, 1], [q * 20, 0]], p.ink, 0, 4); } loop([[-15, 21], [0, 14], [15, 21], [0, 31]], p.white, 3.6, 5); loop([[-8, 21], [0, 18], [8, 21], [0, 26]], p.ink, 0, 4); brush([[-28, -24], [-30, 0], [-20, 24]], 4, p.roseH); pop(); }
function dress(s, br) {
  const { p } = s; loop([[-134, 10, 1], [-104, -14], [-70, -16], [-24, 6, 1], [10, -22], [50, -50], [94, -84, 1], [132, -62, 1], [140, -16], ...SIDE, ...SIDE.slice().reverse().map(([x, y]) => [-x, y])], p.cloth, 6); brush([[-14, 12], [-13, 26], [-8, 40]], 6, p.fold, 0.2, 0.7, 3);
  loop([[-128, 18], [-96, 0], [-72, 2], [-88, 60], [-114, 78]], p.clothH, 0); shadeBody(p); for (const [a, b, c2] of [[[128, -50], [60, 10], [-70, 60]], [[134, -20], [60, 40], [-90, 92]], [[138, 20], [70, 80], [-80, 122]]]) brush([a, b, c2], 8, p.clothS, 0.6, 0.05, 6); brush([[-134, 12], [-104, -12], [-70, -14], [-26, 8], [10, -20], [50, -48], [94, -82]], 6, p.gold, 0.8, 0.8);
  tube([[-102, 146 + br, 17], [0, 160 + br, 21], [102, 146 + br, 17]], p.ink, 4); loop([[-52, 124 + br], [0, 112 + br], [52, 124 + br], [64, 160 + br], [44, 198 + br], [0, 208 + br], [-44, 198 + br], [-64, 160 + br]], p.gold, 5.6); loop([[36, 126 + br], [56, 160 + br], [40, 190 + br], [0, 200 + br], [26, 160 + br]], p.goldS, 0); dot(0, 160 + br, 32, 32, p.lip, 4.4); // the belt. Nobody has asked for it back
  dot(0, 150 + br, 10, 13, p.gold, 3.6); tube([[0, 162 + br, 4], [0, 184 + br, 4]], p.gold, 3.4); brush([[-44, 134 + br], [-20, 124 + br], [4, 122 + br]], 6, p.goldH); for (const q of [-1, 1]) { tube([[q * 74, 136 + br, 13], [q * 78, 170 + br, 13]], p.gold, 4.4); }
}
/** These are the reason the doors in this building are so wide. */
function arm(s, A, part) {
  const { p, v } = s, { at, off, ang, z } = armLine(A), f = v.flex * (A.L ? 1 : 0.45), side = A.side, ev = s.look === 'evening', out = off(0.34, 1)[0] * side > at(0.34, 1)[0] * side ? 1 : -1;
  const mx = (A.sx + A.wx) / 2, my = (A.sy + A.wy) / 2, e1 = off(0.35, 10), e2 = off(0.35, -10), inn = Math.hypot(e1[0] - mx, e1[1] - my) < Math.hypot(e2[0] - mx, e2[1] - my) ? 1 : -1, big = max(0, f - 0.6);
  if (part !== 2) {
    if (big > 0.05) { const a = off(0.3, inn * (26 + big * 15)), r = (30 + big * 8) * z; dot(a[0], a[1], r, r, p.skin, 5.8); }
    tube([at(0, 46), at(0.12, 48), at(0.26, 45 + f * 5), at(0.4, 41 + f * 7), at(0.52, 31), at(0.64, 35), at(0.8, 28), at(1, 18)], p.skin, 5.8); if (ev && side < 0) tube([[A.sx + 24 * z, A.sy - 2 * z, 30 * z], [A.sx + 8 * z, A.sy + 4 * z, 40 * z], [at(0.12, 1)[0], at(0.12, 1)[1], 43 * z]], p.skin, 0, 4);
    const q = side > 0 ? out : -out; brush([off(0.02, 34 * q), off(0.2, 33 * q), off(0.38, 29 * q)], 20 * z, p.skinS, 0.2, 0.1); brush([off(0.56, 22 * q), off(0.7, 24 * q), off(0.92, 12 * q)], 14 * z, p.skinS, 0.2, 0.2); brush([off(0.1, -30 * q), off(0.24, -32 * q), off(0.38, -27 * q)], 9 * z, p.skinH, 0.1, 0.1);
    brush([off(0.17, 24 * q), off(0.22, 4 * q), off(0.2, -14 * q)], 6 * z, p.fold, 0.1, 0.1); brush([off(0.3, -out * 4), off(0.42, -out * (22 + f * 5)), off(0.5, -out * 12)], 6 * z, p.fold, 0.1, 0.2); if (big > 0.05) { const a = off(0.3, inn * (26 + big * 15)), r = (30 + big * 8) * z; dot(a[0], a[1], r - 1, r - 1, p.skin); for (let i = 0; i < 3; i++) { const g = ang(0.3) + inn * (1.1 + i * 0.5), R = r + 14 + sin(s.t * 12) * 2; brush([[a[0] + cos(g) * R, a[1] + sin(g) * R], [a[0] + cos(g) * (R + 17), a[1] + sin(g) * (R + 17)]], 7, p.ink, 0.9, 0.3, 2); } const h = ang(0.3) + inn * 1.2; brush([[a[0] + cos(h - 0.6) * r * 0.66, a[1] + sin(h - 0.6) * r * 0.66], [a[0] + cos(h) * r * 0.74, a[1] + sin(h) * r * 0.74], [a[0] + cos(h + 0.5) * r * 0.66, a[1] + sin(h + 0.5) * r * 0.66]], 9 * z, p.skinH); brush([off(0.17, inn * 22), off(0.3, inn * 12), off(0.43, inn * 24)], 6 * z, p.fold, 0.1, 0.1); }
    if (ev && A.L) tube([off(0.16, -50), off(0.18, 0, 1), off(0.16, 50)].map((a) => [a[0], a[1], 8 * z]), p.gold, 4.6);
  }
  if (part === 1) return; if (part === 2) tube([at(0.6, 34), at(0.8, 28), at(1, 18)], p.skin, 5.8);
  if (!ev) { tube([at(0.74, 33), at(0.86, 27), at(1.02, 20)], p.trim, 5.2); for (const u of [0.77, 0.85, 0.93]) brush([off(u, -25), off(u + 0.035, 0), off(u, 25)], 4.4, p.trimS, 0.6, 0.6, 3); brush([off(0.74, -31), off(0.755, 0), off(0.74, 31)], 7, p.rose, 0.9, 0.9, 3); } else for (const u of [0.86, 0.95]) tube([off(u, -22), off(u + 0.02, 0), off(u, 22)].map((a) => [a[0], a[1], 6 * z]), p.gold, 4.4, 4); // fight tape, or bangles
}
/** The spoon. It has a name, and you do not want to learn it. */
function spoon(p) { tube([[0, 74, 8], [0, 0, 8], [2, -150, 9]], p.wood, 5.2, 3); brush([[4, 70], [5, -60], [6, -140]], 5, p.woodS, 0.8, 0.8, 3); loop([[-13, -142], [-36, -186], [-32, -226], [2, -244], [36, -226], [40, -186], [17, -142]], p.wood, 5.6); loop([[-22, -188], [-18, -216], [2, -228], [23, -214], [26, -186], [4, -162]], p.woodS, 0); brush([[-27, -190], [-22, -216], [-6, -232]], 5, p.woodH); loop([[-9, -18], [-11, 4], [11, 4], [10, -18]], p.rose, 4, 3); }
function hoop(s, q) { const { v, p } = s, x = q * 111 * v.fw - v.turn * 8, y = 44, e = s.ear[q < 0 ? 0 : 1]; loop([[x, y - 30], [x + q * 14, y - 34], [x + q * 18, y - 16], [x + q * 8, y + 2], [x - q * 2, y + 6]], p.skin, 4.6, 5); push(x + q * 8, y, e.a - v.ha * 0.8); const R = (r, w, c, l) => tube(Array.from({ length: 13 }, (_, i) => { const a = -1.4 + i / 12 * 5.95; return [cos(a) * r, 36 + sin(a) * r * 1.06, w]; }), c, l, 3); R(34, 5, p.gold, 4.6); brush([[-29, 20], [-34, 38], [-26, 58]], 4, p.goldH, 0.2, 0.2, 4); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), ev = s.look === 'evening', AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.lip, long: 0.75, fat: 1.14 };
  frame(m, b); cloud(s); unframe(); falls(s, [2, 3]); torso(s); const held = v.prop > 0.5 ? () => spoon(p) : null;
  for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  falls(s, [0, 1]); frame(m, b); hoop(s, -1); hoop(s, 1); faceShape(s); features(s); unframe(); falls(s, [5]); frame(m, b); fringe(s); flower(s, -126, -100, ev ? 1.2 : 1); unframe();
  for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
