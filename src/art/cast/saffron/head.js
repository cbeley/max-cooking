// SAFFRON'S FACE: an anime heroine's. A soft round brow, a small pointed chin, and eyes that take up a third of it, with two lights in each.
// Eyes near y 14, chin near y 132. Stars in the eyes when the food is good enough to change her life.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { starShape, heart } from '../kit/parts.js';

const { sin, abs, max, min, pow, sqrt } = Math;
export function contour(v) {
  const J = v.jaw, k = v.cheek * 16, T = v.turn, X = (x, y) => x + T * (y > 70 ? 10 : 0), R = [[84, -118], [108, -64], [112, -6], [106 + k, 40 + J * 6], [84 + k, 82 + J * 24], [46 + k * 0.4, 116 + J * 50], [14, 132 + J * 70]];
  return [[0, -140], ...R.map(([x, y]) => [X(x, y), y]), [T * 10, 134 + J * 72], ...R.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn; loop(K, p.skin, 5.4, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], [C[7][0], C[7][1], 1], [44, 104], [70, 70], [84, 30], [88, -12]], p.skinS, 0, 5);
  const b = v.bl; for (const q of [-1, 1]) { const x = q * 64 + T * 12, y = 58; fade(min(0.8, 0.25 + b * 0.3), () => dot(x, y, 22 + b * 6, 11 + b * 4, p.spot)); if (b > 0.7) for (let i = -1; i < 2; i++) brush([[x + i * 10 + 5, y - 7], [x + i * 10 - 4, y + 6]], 3.4, p.lip, 0.6, 0.6, 2); } // anime blush: hatched
}
const U = Array.from({ length: 9 }, (_, i) => -1 + i / 4);
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = min(1.3, L ? v.eoL : v.eoR), es = L ? v.esL : v.esR, low = v.low, RX = 40, RY = 46, X = side * (53 + max(0, es - 1) * 16) + v.turn * 20, Y = 16 + v.ey + v.nod * 12; push(X, Y, 0, side * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), ly = (u) => lerp(RY * 0.8, RY * 0.35, clamp(low)) * pr(u) + (low < 0 ? low * 6 : 0), uy = (u, k) => lerp(ly(u), -RY * pr(u) - u * 6, min(1, k)), E = clamp(e, 0, 1.3);
  if (e > 0.06) {
    clip(loop([...U.map((u) => [u * RX, uy(u, E)]), ...U.slice(1, -1).reverse().map((u) => [u * RX, ly(u)])], p.white, 3, 7));
    push(clamp(v.gx, -1.2, 1.2) * 10 * side, clamp(v.gy, -1.1, 1.1) * 9 + 2, 0, side, 1); const r = 26 * v.ir;
    dot(0, 0, r * 0.8, r, p.ink); dot(0, 1, r * 0.72, r * 0.92, p.iris); loop([[-r * 0.72, -r * 0.1], [-r * 0.6, -r * 0.7], [0, -r * 0.94], [r * 0.6, -r * 0.7], [r * 0.72, -r * 0.1], [0, -r * 0.42]], p.irisD, 0, 5); dot(0, r * 0.45, r * 0.55, r * 0.38, p.irisH);
    if (v.star > 0.4) starShape(0, 2, r * (0.78 + 0.1 * sin(t * 16)), '#fff6a8', 2.4, sin(t * 7) * 0.3); else if (v.heart > 0.4) heart(0, 4, r * 0.05, p.lip, 2); else dot(0, 0, 8 * v.pu, 10 * v.pu, p.ink);
    const q = max(0.6, v.spark); dot(-r * 0.34, -r * 0.42, r * 0.3 * q, r * 0.36 * q, '#fff'); dot(r * 0.3, r * 0.4, r * 0.13 * q, r * 0.13 * q, '#fff'); pop(); unclip();
  }
  brush([[-RX - 4, uy(-1, E) + 4, 0.5], ...[-0.8, -0.4, 0, 0.4, 0.8].map((u) => [u * (RX + 1), uy(u, E) - 2, 1]), [RX + 6, uy(1, E) - 2, 1], [RX + 18, uy(1, E) - 12, 0.2]], 9, p.ink, 0.4, 0.1); // the lash line, winged
  for (const u of [0.55, 0.8, 1]) { const y = uy(u, E); brush([[u * RX, y - 2], [u * RX + 9, y - 12 + (E < 0.1 ? 18 : 0)]], 4.4, p.ink, 0.9, 0.1, 2); }
  if (e > 0.06) brush([[RX * 0.2, ly(0.2) + 1], [RX * 0.7, ly(0.7)], [RX + 2, ly(1) - 2]], 3, p.ink, 0.2, 0.6, 3); pop();
  const bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR); push(X, Y - 52 - bh * 14 - max(0, es - 1) * 24, 0, side, 1); brush([[-26, 4 + a * 14, 0.6], [-6, -5 + a * 4, 1], [16, -6 - a * 3, 0.8], [32, 3 - a * 8, 0.2]], 5, p.hairD, 0.5, 0.1); pop();
  if (v.tear > 0.2) { const y = Y + 30 + 40 * ((t * 0.3) % 1), k = min(1, v.tear * 1.5); loop([[X - side * 6, y - 12, 1], [X - side * 2, y], [X - side * 6, y + 8], [X - side * 14, y]], p.tear, 2.8, 5); dot(X - side * 8, y - 1, 2 * k, 3 * k, '#fff'); }
}
const UM = [-1, -0.72, -0.4, -0.14, 0, 0.14, 0.4, 0.72, 1];
export function mouth(s) {
  const { v, p, t } = s, w = 22 * v.mw, o = v.mo * 34, c = v.mc * 10 * max(1, v.mw * 0.9), pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.4 - v.ms * 6 * u, tp = (u) => cy(u) - o * 0.2 * pf(u), bt = (u) => cy(u) + o * 0.85 * pf(u); push(v.mx + v.turn * 14, 92 + v.my + v.jaw * 20 + v.nod * 8, 0);
  if (o > 1.5) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[8][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w, bt(u)])], p.maw, 3.4, 5)); if (o > 14) loop([[-w * 0.6, bt(0) + 20], [-w * 0.4, bt(0) - o * 0.28], [w * 0.4, bt(0) - o * 0.28], [w * 0.6, bt(0) + 20]], p.spot, 2.4);
    if (v.te > 0.1) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 7 * v.te * sqrt(1 - u * u * 0.98)])], '#fffdf6', 0, 4); unclip();
  } else brush(UM.map((u) => [u * (w + 2), cy(u)]), 3.6, p.ink, 0.5, 0.5, 4);
  brush([[-w * 0.3, cy(-0.3) - 3], [w * 0.2, cy(0.2) - 3]], 2.6, p.lip, 0.6, 0.6, 2); // lip gloss
  if (v.drool > 0.1) tube([[w * 0.5, bt(0.5), 4], [w * 0.52, bt(0.5) + v.drool * 30, 6]], p.tear, 2.4); pop();
}
export function features(s) {
  const { v, p } = s, x = v.turn * 24, y = 58 + v.nod * 12; brush([[x + 2, y - 8], [x + 6, y + 2], [x, y + 4]], 3, p.skinS, 0.3, 0.3, 3); mouth(s); for (const q of [-1, 1]) eye(s, q);
  if (v.aura > 0.3) for (let i = 0; i < 3; i++) starShape((i - 1) * 70, -190 - abs(i - 1) * -26 + sin(s.t * 9 + i) * 6, 13, '#fff6a8', 3, s.t * 2 + i);
}
