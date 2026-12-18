// ETHEL, PUT TOGETHER: a lilac cardigan over a pink polka-dot dress, three strings of pearls, a heart locket with Gerald in it, and a lace fan for the warm moments.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, heart, small } from '../kit/parts.js';
import { ear, hair, faceShape, features, brow, specs } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.6) * 2; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -92 - sh], [74, -86 - sh], [118, -70 - sh], [138, -36 - sh], [132, 20], [124, 100], [124, 210], [130, 360]]), p.cloth, 6); loop([[118, -70 - sh, 1], [136, -34 - sh], [128, 20], [118, 100], [116, 210], [122, 360, 1], [84, 360], [90, 110], [104, 10]], p.clothS, 0); brush([[-124, -30 - sh], [-120, 50], [-112, 140]], 12, p.clothH, 0.1, 0.1);
  loop([[-70, -92], [70, -92], [74, 0], [66, 200, 1], [-66, 200, 1], [-74, 0]], p.dress, 4.4); loop([[30, -90], [70, -92], [72, 0], [64, 200], [30, 200]], p.dressS, 0); if (!small()) for (const [x, y] of [[-40, -40], [6, -20], [44, -50], [-30, 40], [24, 60], [-50, 110], [10, 130], [46, 120], [-16, 180]]) dot(x, y + br * 0.5, 7, 7, p.dot);
  loop([[-74, -80, 1], [-40, -92], [0, -54], [40, -92], [74, -80, 1], [60, -30], [0, 10, 1], [-60, -30]], p.dress, 4, 4); // a sweetheart neckline, she will have you know
  for (const q of [-1, 1]) { loop([[q * 50, -96 - sh, 1], [q * 96, -88 - sh], [q * 90, -20], [q * 70, 80], [q * 64, 230, 1], [q * 52, 120], [q * 58, 20], [q * 66, -60]], q > 0 ? p.clothS : p.cloth, 4.6, 5); for (const y of [0, 70, 140]) dot(q * 66, y, 6, 6, p.pearl, 2.6); }
  pop();
  const c = ch, nx = h.x - sin(h.a) * 136 * h.s, ny = h.y + 136 * h.s; tube([[c.x + sin(c.a) * 50, c.y - 64 * c.s - sh, 28 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 26], [nx, ny, 30 * h.s]], p.skin, 5.2); loop([[nx - 28 * h.s, ny - 8], [nx + 28 * h.s, ny - 8], [nx + 26 * h.s, ny + 50 * h.s], [nx - 26 * h.s, ny + 34 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); for (let r = 0; r < 3; r++) { const q = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; q.push([u * (52 + r * 8), -84 + (1 - u * u) * (30 + r * 18) + sin(t * 1.6 + r) * 1.5 * r]); } for (const [x, y] of q) dot(x, y, 6.4 - r * 0.5, 6.4 - r * 0.5, p.pearl, 2.4); }
  push(0, -10 + br, sin(t * 1.6) * 0.06); tube([[0, -26, 2], [0, -10, 2]], p.gold, 2, 2); heart(0, 4, 1.7, p.gold, 3.6); heart(0, 3, 1.1, p.goldH, 0); pop(); pop(); // the locket. Gerald is in it, waving
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 30), at(0.2, 28), at(0.5, 24), at(0.82, 22), at(0.86, 24)], p.cloth, 5.2); brush([off(0.1, 18 * sd), off(0.45, 16 * sd), off(0.8, 14 * sd)], 11, p.clothS); brush([off(0.12, -16 * sd), off(0.4, -14 * sd)], 6, p.clothH, 0.2, 0.2); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 24), at(0.86, 24)], p.cloth, 5.2); tube([at(0.84, 25), at(0.88, 25), at(0.91, 24)], p.clothH, 4); tube([at(0.9, 16), at(0.97, 14)], p.skin, 4.4);
}
/** The fan: pink lace, opened with a snap. v.flut says how hard she is fanning; love makes it a blur. */
function fan(s) {
  const { p, t, v } = s, f = clamp(v.flut, 0, 3), a = sin(t * (4 + f * 7)) * 0.18 * min(1, f); push(4, -30, a - 0.15); const N = 9, R = 120, q = [[0, 10, 1]];
  for (let i = 0; i <= N; i++) { const g = -1.1 + i / N * 2.2; q.push([sin(g) * R, -cos(g) * R + 10, 1]); } loop(q, p.fan, 4.6, 2); for (let i = 1; i < N; i++) { const g = -1.1 + i / N * 2.2; brush([[0, 6], [sin(g) * R * 0.95, -cos(g) * R * 0.95 + 10]], 3, i % 2 ? p.fanS : p.fanH, 0.4, 0.4, 2); }
  if (!small()) for (let i = 0; i <= 12; i++) { const g = -1.08 + i / 12 * 2.16; dot(sin(g) * (R + 4), -cos(g) * (R + 4) + 10, 9, 9, p.lace, 2.4); } dot(0, 8, 9, 9, p.gold, 2.6); pop();
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.nail, long: 0.6, fat: 0.95 }, held = v.prop > 0.5 ? () => fan(s) : null;
  frame(m, b); hair(s, true); unframe(); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s); features(s); brow(s, -1); brow(s, 1); hair(s, false); specs(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
