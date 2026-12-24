// MINNIE, PUT TOGETHER: a bun you could calibrate instruments with, a cardigan done up to the top, and a tin of biscuits that taste of nothing.
import { loop, tube, brush, dot, push, pop, frame, unframe } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, flip } from '../kit/parts.js';
import { faceShape, features } from './head.js';

const { sin, cos, min } = Math;
function bun(s) {
  const { p, v } = s; dot(0, -196, 68, 64, p.hair, 5.6); loop([[40, -246], [64, -214], [62, -172], [34, -140], [10, -134], [42, -176], [50, -214]], p.hairD, 0);
  for (const r of [52, 36, 20]) brush(Array.from({ length: 9 }, (_, i) => { const a = 2.5 + i * 0.36; return [cos(a) * r - 2, -196 + sin(a) * r * 0.94]; }), 4, p.hairD, 0.1, 0.1, 3); brush([[-46, -214], [-30, -238], [-4, -246]], 11, p.hairH, 0.1, 0.1); brush([[-52, -190], [-50, -202]], 6, p.hairH, 0.5, 0.4, 2);
  loop([[-112, 8], [-120, -56], [-92, -122], [-40, -152], [40, -152], [92, -122], [120, -56], [112, 8], [60, 40], [-60, 40]], p.hair, 5.8); tube([[-40, -146, 7], [0, -154, 8], [40, -146, 7]], p.trim, 4.4);
  if (v.hair > 0.3) for (const [x, y, d, l] of [[-34, -240, -1, 30], [48, -232, 1, 36], [8, -258, 1, 26]]) { const k = min(1.6, v.hair); brush([[x, y], [x + d * l * 0.5 * k, y - l * 0.7 * k], [x + d * l * k, y - l * 0.5 * k]], 7, p.ink, 0.9, 0.1, 4); brush([[x, y + 1], [x + d * l * 0.5 * k, y - l * 0.66 * k], [x + d * l * 0.9 * k, y - l * 0.5 * k]], 3.4, p.hairM, 0.9, 0.1, 4); }
}
/** Two wings from a parting drawn with a ruler. Every line is the same distance from the next. */
function wings(s) {
  const { p, v, t } = s, W = [[1, -150, 1], [44, -146], [94, -118], [118, -62], [115, -4], [106, 18, 1], [102, -24], [84, -66], [46, -98], [1, -118, 1]]; loop(flip(W), p.hair, 4.8); loop(W, p.hair, 4.8);
  for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) { const k = i / 4, a = (x, y) => [q * x, y]; brush([a(5, -142 + k * 22), a(42 - k * 4, -136 + k * 34), a(88 - k * 8, -104 + k * 34), a(108 - k * 5, -50 + k * 20), a(108 - k * 2, -4)], i === 1 && q < 0 ? 10 : 4, i === 1 && q < 0 ? p.hairH : i % 2 ? p.hairM : p.hairD, 0.2, 0.1, 5); } }
  brush([[0, -150], [0, -119]], 4, p.ink, 0.9, 0.9, 2); if (v.hair > 0.3) { const k = min(1.3, v.hair), w = sin(t * 1.7) * 3 * (s.warm || 0); loop([[-8, -124, 1], [-36 * k, -84], [-40 * k + w, -38 * k, 1], [-26 * k, -80]], p.hair, 4, 5); if (k > 0.9) loop([[12, -122, 1], [52, -70], [46 + w, -22, 1], [36, -70]], p.hair, 4, 5); } // a hair out of place
}
function torso(s) {
  const { v, p } = s, ch = chestAt(s), h = headAt(s), sh = v.sh; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq)); const nx = h.x - ch.x; tube([[0, -56, 30], [nx * 0.5, -92, 24], [nx, -112 + v.hy + v.lean * 80, 25]], p.skin, 5); brush([[12, -104], [18, -84], [14, -70]], 14, p.skinS, 0.6, 0.3);
  loop(mirror([[24, -84 - sh], [64, -72 - sh], [96, -46 - sh], [104, 0], [97, 66], [84, 122], [96, 186], [112, 250], [118, 360]]), p.cloth, 5.8); loop([[70, -64 - sh, 1], [94, -42 - sh], [101, 0], [94, 66], [81, 122], [93, 186], [114, 360, 1], [56, 360, 1], [52, 180], [46, 110], [64, 50], [72, 0]], p.clothS, 0); brush([[-86, -38 - sh], [-92, 0], [-86, 50]], 8, p.clothH, 0.1, 0.1);
  for (const q of [-1, 1]) brush([[q * 84, 40], [q * 50, 56], [q * 14, 46]], 5, p.clothS, 0.1, 0.1); tube([[0, -60, 8], [0, 100, 8], [0, 360, 8]], p.trim, 4, 3); for (let i = 0; i < 9; i++) { const y = -34 + i * 27; dot(0, y, 6, 6, p.gold, 3.2); } // nine buttons, nine done up
  for (const q of [-1, 1]) { loop([[0, -70 - sh, 1], [q * 22, -86 - sh], [q * 52, -84 - sh], [q * 62, -58 - sh], [q * 38, -38 - sh], [q * 10, -44 - sh]], p.trim, 4.8, 6); brush([[q * 12, -54 - sh], [q * 36, -48 - sh], [q * 53, -62 - sh]], 3, p.trimS, 0.2, 0.2, 4); }
  push(0, -54 - sh); tube([[-10, 0, 3.4], [-10, -13, 3.4], [0, -21, 3.4], [10, -13, 3.4], [10, 0, 3.4]], p.gold, 3.6, 4); loop([[-17, 0], [17, 0], [17, 22], [0, 27], [-17, 22]], p.gold, 4.4, 4); dot(0, 9, 4, 4, p.ink); brush([[0, 10], [0, 19]], 4.4, p.ink, 0.9, 0.9, 2); dot(-10, 5, 2.6, 3, p.goldH); pop(); pop(); // the top button has a padlock
}
/** The tin. One biscuit on the label, life size. */
function tin(s) { const { p } = s, ch = chestAt(s), x = ch.x, y = 112 + ch.y; push(x, y, 0); loop([[-76, -24, 1], [76, -24, 1], [74, 46], [0, 56], [-74, 46]], p.tin, 5.6, 5); loop([[40, -22, 1], [72, -22, 1], [71, 43], [40, 50]], p.tinS, 0, 4); tube([[-80, -28, 11], [0, -20, 12], [80, -28, 11]], p.tin, 5, 5); brush([[-74, -32], [0, -25], [30, -26]], 5, p.trim, 0.4, 0.1); dot(-2, 22, 27, 24, p.trim, 4); dot(-2, 22, 17, 16, p.hairM, 3.6); for (const [a, b] of [[-8, 16], [4, 16], [-8, 28], [4, 28]]) dot(a, b, 2, 2, p.ink); pop(); }
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), d = A.side; if (part !== 2) { tube([at(-0.06, 24), at(0.1, 30), at(0.35, 27), at(0.62, 24), at(0.88, 20)], p.cloth, 5.4); brush([off(0.1, 16 * -d), off(0.4, 15 * -d), off(0.8, 11 * -d)], 11, d > 0 ? p.clothS : p.clothH, 0.1, 0.1); } else tube([at(0.5, 24), at(0.7, 23), at(0.88, 20)], p.cloth, 5.4);
  if (part !== 1) { tube([at(0.9, 13), at(1, 12)], p.skin, 4.6); tube([off(0.86, -19), off(0.875, 0), off(0.86, 19)].map((q) => [q[0], q[1], 7 * z]), p.trim, 4.2, 4); }
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: s.warm > 0.4 ? p.lip : p.skinH, long: 0.3, fat: 1.1 }, head = () => { frame(m, b); bun(s); for (const q of [-1, 1]) { const x = q * 111, y = 20; loop([[x - q * 6, y - 22], [x + q * 8, y - 22], [x + q * 11, y - 6], [x, y + 12], [x - q * 6, y + 8]], p.skin, 4.4, 5); dot(x + q * 2, y + 20, 8, 8, p.white, 3.8); dot(x - 1, y + 17, 2.6, 2.4, '#fff'); } faceShape(s); features(s); wings(s); unframe(); };
  torso(s); if (v.prop > 0.5) tin(s); for (const A of [AL, AR]) if (v.lean > 0.6 && !A.front) A.over = false; for (const A of [AL, AR]) if (!A.front) { arm(s, A); if (!A.over) hand(s, A, H); } else if (v.lean < 0.8) arm(s, A, 1); head(); for (const A of [AL, AR]) if (A.over) { if (A.front) arm(s, A, 2); hand(s, A, H); }
}
