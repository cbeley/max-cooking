// MINNIE'S FACE: a doll's. A round forehead, everything small and low and exactly in the middle. Her eyes are true circles with no light in them. Eyes near y 8, chin near y 138.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { starShape } from '../kit/parts.js';

const { sin, abs, max, min, pow, sqrt } = Math;
export function contour(v) {
  const J = v.jaw, k = v.cheek * 18 + max(0, v.mw - 1.2) * 14, T = v.turn, X = (x, y) => x + T * (y > 80 ? 8 : 0), R = [[82, -122], [108, -66], [112, -8], [107 + k, 40 + J * 8], [88 + k, 84 + J * 30], [58 + k * 0.5, 115 + J * 62], [26, 133 + J * 82]]; return [[0, -146], ...R.map(([x, y]) => [X(x, y), y]), [T * 8, 137 + J * 86], ...R.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), J = v.jaw, T = v.turn; loop(K, p.skin, 5.6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], [C[7][0], C[7][1], 1], [52, 108 + J * 60], [76, 74 + J * 20], [88, 34], [92, -10]], p.skinS, 0, 5); loop([[-104, -40, 1], [-70, -92], [0, -118, 1], [70, -92], [104, -40, 1], [66, -70], [0, -98, 1], [-66, -70]], p.skinS, 0, 5);
  const b = v.bl; for (const q of [-1, 1]) { const x = q * 66 + T * 10, y = 56 + J * 10; fade(min(0.75, 0.3 + b * 0.28), () => { dot(x, y, 20 + b * 8, 12 + b * 7, p.spot); dot(x, y, 12 + b * 6, 7 + b * 4, p.spot); }); if (b > 1) for (let i = -1; i < 2; i++) brush([[x + i * 11 + 4, y - 7], [x + i * 11 - 4, y + 7]], 3.6, p.lip, 0.6, 0.6, 2); }
  for (const q of [-1, 1]) brush([[T * 12 + q * 24, 62], [T * 12 + q * 34, 76 + J * 10], [T * 12 + q * 36, 88 + J * 16]], 3.4, p.skinS, 0.1, 0.1, 3); // thirty years of the same smile
}
const CIRC = Array.from({ length: 9 }, (_, i) => -1 + i / 4);
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = min(1.16, L ? v.eoL : v.eoR), es = L ? v.esL : v.esR, low = v.low, R = 31, X = side * (46 + max(0, es - 1) * 18) + v.turn * 18, Y = 10 + v.ey + v.nod * 12; push(X, Y, 0, side * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), ly = (u) => lerp(R, 12, clamp(low)) * pr(u) + (low < 0 ? low * 4 : 0), uy = (u, k) => lerp(ly(u), -R * pr(u), min(1, k)), E = clamp(e);
  loop([...CIRC.map((u) => [u * (R + 3), -(R + 4) * pr(u)]), ...CIRC.slice(1, -1).reverse().map((u) => [u * R, uy(u, E) + 4])], p.lid, 0, 7);
  if (e > 0.06) {
    clip(loop([...CIRC.map((u) => [u * R, uy(u, E)]), ...CIRC.slice(1, -1).reverse().map((u) => [u * R, ly(u)])], v.glow > 0.4 ? '#fffbe8' : p.white, 3.4, 7));
    if (v.glow < 0.4) { push(clamp(v.gx, -1.2, 1.2) * 11 * side, clamp(v.gy, -1.1, 1.1) * 10 - 2, 0, side, 1); const r = 15.5 * v.ir; dot(0, 0, r, r, p.ink); dot(0, 0, r * 0.85, r * 0.85, p.iris); dot(0, r * 0.2, r * 0.62, r * 0.56, p.irisH); if (v.star > 0.4) starShape(0, 1, r * (0.86 + 0.08 * sin(t * 14)), p.gold, 2.4, sin(t * 6) * 0.2); else dot(0, 0, 8.6 * v.pu, 8.6 * v.pu, p.ink); if (v.spark > 0.1) { const q = min(1.1, v.spark); dot(-r * 0.36, -r * 0.4, r * 0.3 * q, r * 0.28 * q, '#fff'); dot(r * 0.36, r * 0.38, r * 0.14 * q, r * 0.14 * q, '#fff'); } pop(); loop([...CIRC.map((u) => [u * 40, uy(u, E) - 8]), ...CIRC.slice().reverse().map((u) => [u * 40, uy(u, E) + 4])], 'rgba(59,42,46,.18)', 0, 3); } unclip();
  }
  brush([[-R - 2, uy(-1, E) + 2, 0.5], ...[-0.8, -0.4, 0, 0.4, 0.8].map((u) => [u * (R + 1), uy(u, E) - 1, 1]), [R + 3, uy(1, E), 0.8], [R + 10, uy(1, E) - 5, 0.2]], 7, p.ink, 0.5, 0.1); for (const u of [0.45, 0.72, 0.94]) { const y = uy(u, E); brush([[u * R, y], [u * R + 6, y - 7 + (E < 0.1 ? 12 : 0)]], 4.4, p.ink, 0.9, 0.1, 2); } pop(); // three lashes a side. She has counted
  const bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR); push(X, Y - 46 - bh * 13 - max(0, es - 1) * 24, 0, side, 1); brush([[-24, 3 + a * 16, 0.8], [-6, -5 + a * 5, 1], [16, -7 - a * 3, 0.9], [34, 3 - a * 8, 0.3]], 6.4, p.hairD, 0.5, 0.1); pop();
  if (v.tear > 0.2 && (L || v.tear > 0.8)) { const y = Y + 22 + 40 * ((t * 0.25) % 1), k = min(1, v.tear * 1.6); loop([[X - 4, y - 12, 1], [X + 4, y], [X - 4, y + 8], [X - 12, y]], p.tear, 2.8, 5); dot(X - 6, y - 1, 2 * k, 3 * k, '#fff'); } // one. Two would be waste
}
const UM = [-1, -0.72, -0.4, -0.14, 0, 0.14, 0.4, 0.72, 1], TOP = [0, 0.5, 0.95, 1.1, 0.7, 1.1, 0.95, 0.5, 0];
export function mouth(s) {
  const { v, p, t } = s, w = 32 * v.mw, o = v.mo * 40, c = v.mc * 12 * max(1, v.mw * 0.9), pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.4 - v.ms * 7 * u, tp = (u) => cy(u) - o * 0.25 * pf(u), bt = (u) => cy(u) + o * 0.82 * pf(u), th = 1 / max(1, v.mw * 0.8), ut = 7 * th, lt = 10 * th; push(v.mx + v.turn * 12, 88 + v.my + v.jaw * 22 + v.nod * 8, 0);
  const top = UM.map((u, i) => [u * (w + 2), tp(u) - ut * TOP[i]]); top[0][2] = top[8][2] = top[4][2] = 1; loop([...top, ...UM.slice(1, -1).reverse().map((u) => [u * w, bt(u) + lt * pow(1 - u * u, 0.6)])], p.lip, 2.8, 4);
  if (o > 1.5) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[8][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w, bt(u)])], p.maw, 2, 5)); if (o > 18) { const y = bt(0) - o * 0.24; loop([[-w * 0.7, bt(0) + 20], [-w * 0.5, y + 4], [0, y - 4], [w * 0.5, y + 4], [w * 0.7, bt(0) + 20]], p.spot, 2.4); }
    if (v.te > 0.1) { const h = v.gr > 0.3 ? o * 1.2 : 12 * v.te, n = v.gr > 0.3 ? Math.round(5 + v.mw * 4) : 0; loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, v.gr > 0.3 ? bt(u) + 6 : tp(u) + h * (0.5 + 0.5 * sqrt(1 - u * u * 0.98))])], '#fffdf6', 2, 4); if (n) { for (let i = 1; i < n * 2; i++) { const u = -1 + i / n; brush([[u * w, tp(u) - 6], [u * w, bt(u) + 6]], 2.4, p.ink, 0.9, 0.9, 2); } brush(UM.map((u) => [u * w, lerp(tp(u), bt(u), 0.52)]), 2.6, p.ink, 0.9, 0.9, 3); } } unclip(); // rather a lot of teeth, all the same size
  } else brush(UM.map((u) => [u * (w + 3), cy(u) - (abs(u) === 1 ? 2 : 0)]), 3.6, p.ink, 0.5, 0.5, 4);
  dot(-w * 0.22, bt(0) + lt * 0.5, 4.4 * th, 1.8, p.lipH); for (const q of [-1, 1]) brush([[q * (w + 4), cy(q) - 8], [q * (w + 8), cy(q) - 1], [q * (w + 4), cy(q) + 4]], 3.6, p.fold, 0.1, 0.1, 3);
  if (v.drool > 0.1) { const d = v.drool * (36 + 10 * sin(t * 2.2)); tube([[w * 0.6, bt(0.6), 5], [w * 0.62, bt(0.6) + d * 0.6, 2.4], [w * 0.6 + sin(t * 5) * 4, bt(0.6) + d, 7]], p.tear, 2.6); } pop();
}
export function features(s) {
  const { v, p } = s, x = v.turn * 22, y = 50 + v.nod * 12; if (v.shade > 0.05) fade(min(0.62, v.shade * 0.42), () => loop([[-110, -44, 1], [-60, -112], [60, -112], [110, -44, 1], [108, 10], [94, 46], [0, 34], [-94, 46], [-108, 10]], p.ink, 0, 5)); // the light goes before the smile does
  loop([[x + 1, y - 20, 1], [x + 8, y - 4], [x + 9, y + 2], [x, y + 6], [x + 2, y - 4]], p.skinS, 0); brush([[x - 7, y + 2], [x, y + 6], [x + 8, y + 1]], 3.8, p.ink, 0.1, 0.1, 4); mouth(s); for (const q of [-1, 1]) eye(s, q);
}
