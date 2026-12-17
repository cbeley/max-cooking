// BANDIT, PUT TOGETHER: a fox in a blue heist jacket over a striped shirt, a red bandana, gloves for leaving no prints, and a cap with holes cut for his ears.
// Behind him, the tail: bigger than he is, one cream tip, and no rings at all. It says what he is thinking a moment before he does.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror } from '../kit/parts.js';
import { ear, faceShape, features, brow } from './head.js';

const { sin, cos, abs, max, min, PI } = Math;
/** A point along a quadratic chain through P, u 0..1. */
const along = (P, u) => { const n = P.length - 1, k = min(n - 1e-6, u * n), i = k | 0, f = k - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
function tail(s) {
  const { v, p, t, b2 } = s, ch = chestAt(s), wag = v.tail > 0.4 ? sin(t * 10) * 0.22 * min(1, v.tail) : sin(t * 1.3) * 0.05 * s.m.sway, droop = min(0, v.tail), fl = 1 + v.poof * 0.4, a = -0.12 + wag + droop * 0.4 - b2.x * 0.002, bx = ch.x - 70, by = ch.y + 230;
  const S = [[0, 0], [-70, -90], [-140, -230], [-150, -380], [-90 + droop * 40, -500 - droop * 60], [-10 + droop * 90, -540 - droop * 150]].map(([x, y], i) => { const r = a * (i / 5) * 1.4 + a, C = cos(r), Sn = sin(r); return [bx + x * C - y * Sn + b2.x * i * 0.06, by + x * Sn + y * C + b2.y * i * 0.05]; });
  const W = [30, 62, 84, 88, 72, 30].map((w) => w * fl), side = (q) => S.map((pt, i) => { const d = i ? [pt[0] - S[i - 1][0], pt[1] - S[i - 1][1]] : [S[1][0] - pt[0], S[1][1] - pt[1]], l = Math.hypot(d[0], d[1]) || 1, j = i > 1 && i < 5 ? 1 + sin(i * 2.3 + q) * 0.06 : 1; return [pt[0] - d[1] / l * W[i] * q * j, pt[1] + d[0] / l * W[i] * q * j]; });
  const L = side(1), R = side(-1), tip = S[5]; loop([...L.slice(0, 5), [tip[0], tip[1], 1], ...R.slice(0, 5).reverse()], p.fur, 6, 5);
  const m = along(S, 0.68), cut = [lerp(L[3][0], L[4][0], 0.4), lerp(L[3][1], L[4][1], 0.4)], cut2 = [lerp(R[3][0], R[4][0], 0.4), lerp(R[3][1], R[4][1], 0.4)];
  loop([R[1], R[2], R[3], along(S, 0.66), along(S, 0.4), along(S, 0.2)], p.furS, 0, 5); brush([along(L, 0.1), along(L, 0.3), along(L, 0.55)].map((q, i) => [lerp(q[0], m[0], 0.18), lerp(q[1], m[1], 0.18)]), 14, p.furH, 0.2, 0.2, 4);
  const z = [cut, ...[0.25, 0.5, 0.75].map((u, i) => { const q = [lerp(cut[0], cut2[0], u), lerp(cut[1], cut2[1], u)]; return [q[0] + (i % 2 ? 10 : -16), q[1] + (i % 2 ? 6 : 22), 1]; }), cut2, R[4], [tip[0], tip[1], 1], L[4]]; loop(z, p.cream, 0, 5); brush([L[4], [lerp(L[4][0], tip[0], 0.6), lerp(L[4][1], tip[1], 0.6)]], 10, p.creamH, 0.3, 0.1, 3); brush([R[4], [lerp(R[4][0], tip[0], 0.6), lerp(R[4][1], tip[1], 0.6)]], 12, p.creamS, 0.3, 0.1, 3); // one cream tip
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 2.2) * 1.6; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -94 - sh], [66, -86 - sh], [102, -70 - sh], [122, -40 - sh], [116, 10], [106, 80], [104, 170], [110, 360]]), p.cloth, 6); loop([[100, -70 - sh, 1], [120, -38 - sh], [112, 10], [102, 80], [100, 170], [106, 360, 1], [60, 360], [70, 120], [84, 20]], p.clothS, 0); brush([[-108, -30 - sh], [-104, 30], [-96, 100]], 10, p.clothH, 0.1, 0.1);
  const hw = (y) => (y < 0 ? lerp(52, 40, (y + 90) / 90) : lerp(40, 26, min(1, y / 200))), sy = [-88, 260]; loop([[-hw(sy[0]), sy[0], 1], [hw(sy[0]), sy[0], 1], [hw(0), 0], [hw(sy[1]), sy[1], 1], [-hw(sy[1]), sy[1], 1], [-hw(0), 0]], p.shirt, 4);
  for (let y = -64; y < 250; y += 36) { const y2 = y + 16; loop([[-hw(y) + 1, y, 1], [hw(y) - 1, y + 3, 1], [hw(y2) - 1, y2 + 3, 1], [-hw(y2) + 1, y2, 1]], p.stripe, 0, 2); } brush([[18, -80], [24, 40], [20, 200]], 10, 'rgba(43,16,48,.2)', 0.2, 0.2);
  for (const q of [-1, 1]) { loop([[q * 54, -92 - sh, 1], [q * 84, -76 - sh], [q * 92, -30], [q * 64, 20], [q * 44, 120, 1], [q * 30, 40], [q * 42, -30]], q > 0 ? p.clothS : p.clothH, 4.6, 5); brush([[q * 46, -24], [q * 34, 40], [q * 40, 130]], 4, p.clothS, 0.6, 0.6); }
  loop([[58, 30], [92, 28], [94, 76], [76, 82], [58, 74]], p.cloth, 4.2, 4); brush([[60, 40], [92, 38]], 4, p.clothS, 0.9, 0.9, 2); push(80, 70, 0.3 + sin(t * 2) * 0.06); tube([[0, 0, 2.6], [0, 22, 2.6]], p.gold, 2.8, 2); dot(0, 26, 7, 7, p.gold, 3.4); dot(0, 26, 2.8, 2.8, p.cloth); tube([[0, 32, 4], [0, 52, 3.6]], p.gold, 3.2, 2); brush([[0, 42], [6, 42]], 4, p.gold, 0.9, 0.9, 2); pop(); // the key. Nobody gave it to him. Yet
  pop(); const c = ch, nx = h.x - sin(h.a) * 104 * h.s, ny = h.y + 104 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 36 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 78 * c.s + ny) / 2, 32], [nx, ny, 36 * h.s]], p.fur, 5.5); dot(lerp(c.x, nx, 0.6) + 8, lerp(c.y - 70, ny, 0.6), 26, 30, p.cream);
  push(ch.x, ch.y - sh, ch.a, ch.s); tube([[-58, -84, 15], [-30, -66, 18], [0, -60, 19], [30, -66, 18], [58, -84, 15]], p.scarf, 5); for (let i = 0; i < 4; i++) dot(-40 + i * 26, -68 + (i % 3) * 2, 3, 3, p.scarfH); loop([[-46, -64, 1], [0, -50], [42, -66, 1], [6, 6, 1]], p.scarf, 5, 4); loop([[10, -54], [38, -62, 1], [8, 0, 1]], p.scarfS, 0, 3); for (const [x, y] of [[-14, -44], [12, -36], [-2, -22]]) dot(x, y, 3, 3, p.scarfH);
  push(52, -78, 0.4 + sin(t * 2.6) * 0.08); dot(0, 0, 13, 11, p.scarf, 4.4); loop([[4, 6], [26, 34], [16, 46, 1], [0, 14]], p.scarf, 4, 4); loop([[8, -2], [44, 6], [46, 22, 1], [10, 10]], p.scarfS, 4, 4); pop(); pop();
}
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 28), at(0.18, 30), at(0.45, 25), at(0.7, 23), at(0.86, 21)], p.cloth, 5.4); brush([off(0.1, 18 * sd), off(0.4, 16 * sd), off(0.8, 14 * sd)], 12, p.clothS); brush([off(0.1, -16 * sd), off(0.36, -14 * sd)], 6, p.clothH, 0.2, 0.2); brush([off(0.5, 10), off(0.56, -4), off(0.54, -16)], 4, p.clothS, 0.1, 0.1, 3); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 24), at(0.86, 21)], p.cloth, 5.4); tube([at(0.84, 22), at(0.92, 21), at(1, 15)], p.glove, 5); brush([off(0.85, -18), off(0.86, 0), off(0.85, 18)], 5, p.gloveH, 0.8, 0.8, 3);
}
/** The coin he will put INTO the till tonight. It turns over and over, like the question of whether to tell anyone. */
const coin = (s) => { const { p, t } = s, w = abs(cos(t * 2.4)) * 30 + 4; push(0, -96, 0.2); dot(0, 0, w, 30, p.gold, 4.4); if (w > 14) { dot(0, 0, w * 0.7, 21, p.goldS); brush([[-w * 0.24, -11], [w * 0.24, 11]], 5, p.gold, 0.9, 0.9, 2); } dot(-w * 0.42, -14, w * 0.18, 5, p.goldH); pop(); };
/** The cap. Two holes cut for the ears, one patch over a third hole he does not talk about. */
function cap(s) {
  const { p, v, b1, b2 } = s, h = v.hat, y = -max(0, h) * 40; push(14 + b1.x * 0.1 + b2.x * 0.08, -96 + b1.y * 0.12 + y, -0.14 + h * 0.06 - b2.x * 0.001, 0.8);
  loop([[-104, 8], [-112, -30], [-86, -70], [-24, -88], [52, -82], [104, -56], [128, -20], [120, 10]], p.hat, 5.6); loop([[40, -78], [100, -54], [124, -20], [116, 6], [70, 2], [80, -40]], p.hatS, 0, 5); brush([[-92, -40], [-60, -70], [-10, -82]], 9, p.hatH, 0.2, 0.1);
  loop([[50, 2], [126, -12], [176, 8, 1], [152, 26], [66, 20]], p.hatS, 5, 5); brush([[70, 12], [130, 2], [166, 10]], 4, p.hat, 0.4, 0.2, 3); brush([[-100, 4], [0, 10], [116, 6]], 8, p.hatS, 0.5, 0.5); dot(-8, -84, 12, 7, p.hat, 4);
  push(30, -50, 0.12); loop([[-21, -19, 1], [21, -21, 1], [23, 18, 1], [-20, 20, 1]], p.patch, 3.8, 2); for (const [x, y] of [[-15, -14], [15, -16], [17, 13], [-15, 15], [0, -18], [19, 0], [0, 17], [-17, 0]]) { brush([[x - 4, y - 4], [x + 4, y + 4]], 2.6, p.ink, 0.9, 0.9, 2); } brush([[-12, -8], [8, -12]], 4, p.patchH, 0.6, 0.6, 2); pop();
  pop();
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.glove, shade: p.gloveS, nail: null, fat: 1.12 }, held = v.prop > 0.5 ? () => coin(s) : null;
  tail(s); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s); features(s); cap(s); brow(s, -1); brow(s, 1); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
