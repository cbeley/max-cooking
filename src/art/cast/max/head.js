// MAX'S FACE: a long jaw, jug ears, two big round eyes that never quite match, no lips, and a grin that has to turn the corner. Eyes near y 0, chin near y 158.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape } from '../kit/parts.js';

const { sin, abs, max, min, pow, sqrt } = Math;
export function contour(v) {
  const J = v.jaw, k = v.cheek * 18 + max(0, v.mw - 1) * 9, T = v.turn, w = v.fw, far = T >= 0 ? 1 : -1, t = min(1, abs(T)), X = (x, y) => x * w + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 100 ? 12 : 0);
  const R = [[70, -124], [94, -66], [97, -14], [101 + k, 34 + J * 8], [97 + k * 1.2, 70 + J * 26], [76 + k * 0.8, 110 + J * 56], [38, 141 + J * 84]]; return [[0, -140], ...R.map(([x, y]) => [X(x, y), y]), [T * 14, 152 + J * 92], ...R.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}
export function ear(s, q) { const { v, p, t } = s, x = q * 96 * v.fw - v.turn * 12, y = 14, w = sin(t * 9) * 0.03 * s.m.sway; push(x, y, q * (0.16 + w), q, 1); loop([[-8, -26, 1], [14, -40], [36, -30], [38, -2], [20, 24], [-8, 30, 1]], p.skin, 5.4); loop([[2, -14], [16, -26], [27, -18], [25, 0], [10, 14]], p.skinS, 0); brush([[6, -12], [20, -14], [14, 4]], 5, p.fold, 0.2, 0.2, 4); if (q < 0) { push(22, -28, 0.5); tube([[-17, 0, 8], [17, 0, 8]], '#ffe2b0', 4.2, 2); dot(0, 0, 5.4, 5, '#f0b878'); pop(); } pop(); }
export function faceShape(s) {
  const { v, p } = s, J = v.jaw, K = contour(v), T = v.turn; loop(K, p.skin, 6.2, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [48 + T * 6, 138 + J * 82], [72, 104 + J * 52], [78, 66 + J * 12], [70, 40], [82, 10], [80, -30]], p.skinS, 0, 5); loop([[C[14][0], C[14][1], 1], C[15], C[0], C[1], C[2], [84, -38, 1], [66, -62], [20, -56], [-30, -64], [-78, -44]], p.skinS, 0, 5);
  if (v.soot > 0.3) fade(v.soot * 0.6, () => { for (const q of [[-64, 40, 28, 17], [56, 76, 24, 14], [-30, 130, 22, 10], [20, -50, 34, 12]]) { dot(q[0], q[1], q[2], q[3], '#5b4650'); dot(q[0] + 9, q[1] - 8, q[2] * 0.6, q[3] * 0.8, '#5b4650'); } });
  const bl = v.bl; for (const q of [-1, 1]) { const x = q * 70 + T * 12, y = 54 + J * 14; if (bl > 0.1) fade(min(0.6, 0.16 + bl * 0.25), () => dot(x, y, 22 + bl * 7, 12 + bl * 6, p.spot, 0, q * -0.2)); for (const [a, b] of [[-12, -6], [2, -10], [10, 2], [-4, 5]]) dot(x + a, y + b, 2.5, 2.3, p.fold); } // freckles
  for (let i = 0; i < 3; i++) { const x = T * 14 - 7 + i * 7, y = 137 + J * 88 + (i === 1 ? 2 : 0); brush([[x, y], [x + 2, y + 9]], 3.4, p.brow, 0.9, 0.2, 2); } // the beard, all of it
}
const U = [-1, -0.82, -0.45, 0, 0.45, 0.82, 1];
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 42, X = side * (49 + v.ex + max(0, es - 1) * 12) * v.fw + T * 20, Y = v.ey - 4 + v.nod * 13; push(X, Y, side * v.et * -0.2, side * (1 - 0.14 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), ly = (u) => lerp(38, 4, clamp(low * 0.5)) * pr(u) + 6, uy = (u, k) => lerp(ly(u), -52 * pr(u), min(k, 1.12)), lid = clamp(1 - e);
  loop([...U.map((u) => [u * (W + 1), -54 * pr(u)]), ...U.slice(1, -1).reverse().map((u) => [u * (W + 1), ly(u) - 2])], p.skin, 0, 5); loop([...U.map((u) => [u * (W - 1), -50 * pr(u)]), ...U.slice(1, -1).reverse().map((u) => [u * (W - 1), uy(u, e) + 6])], p.skinS, 0, 5);
  if (e > 0.06) {
    clip(loop([...U.map((u) => [u * W, uy(u, e)]), ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); push(clamp(v.gx, -1.2, 1.2) * 14 * side - v.cr * 18 - 4, clamp(v.gy, -1.1, 1.1) * 15 - 3 + lid * 12, 0, side, 1); const r = 24 * v.ir;
    if (v.star > 0.4) { dot(0, 0, r * 1.35, r * 1.35, p.iris, 3); starShape(0, 1, r * 1.2 * (1 + 0.1 * sin(t * 15)), p.hairH, 2.6, sin(t * 7) * 0.2); } else {
      dot(0, 0, r * 1.06, r * 1.12, p.ink); dot(0, 0, r * 0.9, r * 0.96, p.iris); dot(0, r * 0.38, r * 0.66, r * 0.46, p.irisH); if (v.heart > 0.3) { heart(0, 1, r / 14 * (1 + 0.12 * sin(t * 12)), p.lip); dot(-5, -5, 3.4, 3, '#fff'); } else { dot(0, 0, 13.5 * v.pu, 14.5 * v.pu, p.ink); if (v.flame > 0.4) { const f = sin(t * 19) * 3; loop([[f, -19, 1], [7, -5], [12, 3], [7, 13], [-7, 13], [-12, 3], [-5, -4]], p.hair, 2.4); loop([[f * 0.5, -5, 1], [5, 5], [0, 11], [-5, 5]], p.hairH, 0); } dot(-r * 0.36, -r * 0.42, r * 0.34, r * 0.3, '#fff'); dot(r * 0.4, r * 0.4, r * 0.15, r * 0.15, '#fff'); } } pop();
    loop([...U.map((u) => [u * 46, uy(u, e) - 12]), ...U.slice().reverse().map((u) => [u * 46, uy(u, e) + 6])], 'rgba(43,16,48,.2)', 0); if (v.tear > 0.3) loop([[-34, 44], [-26, ly(-0.6) - 5], [0, ly(0) - 8 - 2 * sin(t * 5)], [26, ly(0.6) - 5], [34, 44]], p.tear, 0); unclip();
  }
  brush([[-W - 1, uy(-1, e) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, uy(u, e) - 1, 1]), [W + 3, uy(1, e) + 1, 0.9], [W + 14, uy(1, e) - 3, 0.2]], 10, p.ink, 0.5, 0.1); brush([[W * 0.96, ly(0.96) - 3], [W * 0.5, ly(0.5) + 1], [W * 0.05, ly(0.05) + 1]], 4, p.ink, 0.4, 0.05); if (low > 1.1) brush([[-22, ly(-0.5) + 8], [2, ly(0) + 8], [24, ly(0.6) + 7]], 3.6, p.fold); pop(); tears(s, side, X, Y + 10);
}
/** Two matchsticks that have opinions of their own. They float in front of the hat if they must. */
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 47 * v.fw + v.turn * 22, v.ey - 70 - bh * 18 - max(0, e - 1) * 14 + v.nod * 13, side * (-0.1 + a * -0.4), side, 1); loop([[-30, -1], [-20, -11], [10, -17], [36, -9], [50, 9, 1], [24, 0], [2, -2], [-24, 8]], p.brow, 4.2); brush([[-20, -4], [6, -10], [28, -5]], 3.4, p.hair, 0.2, 0.1, 4); pop(); }
const UM = [-1, -0.74, -0.42, -0.16, 0.16, 0.42, 0.74, 1];
export function mouth(s) {
  const { v, p, t } = s, w = 46 * v.mw, o = v.mo * 46, c = v.mc * 19, sk = v.ms * 15, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.2 * pf(u), bt = (u) => cy(u) + o * 0.9 * pf(u);
  push(v.mx + v.turn * 18 + 4, 92 + v.my + v.jaw * 20 + v.nod * 9, v.mr, 1);
  if (v.lp > 1.6) { const k = (v.lp - 1) / 2; loop([[-22, -2, 1], [-15, -15 * k], [-4, -18 * k], [0, -12 * k], [5, -18 * k], [17, -15 * k], [25, -6, 1], [17, 14 * k], [0, 18 * k], [-14, 13 * k]], p.lip, 4); brush([[-20, -1], [0, 2], [24, -5]], 4.4, p.ink); for (const q of [-1, 1]) brush([[q * 38, -12], [q * 46, 2], [q * 40, 16]], 4.6, p.fold, 0.2, 0.2); pop(); return; }
  if (o > 2.5) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; const lo = UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)]); clip(loop([...a, ...lo], p.maw, 4.6, 6)); if (v.to < 1.2) { const y = bt(0) - o * 0.28; loop([[-w * 0.7, bt(0) + 20], [-w * 0.5, y + 6], [-w * 0.1, y - 2], [w * 0.06, y + 3], [w * 0.5, y + 4], [w * 0.7, bt(0) + 20]], p.lip, 2.8); }
    const th = v.te * 15 + v.gr * o * 0.5, ed = (u) => tp(u) + th * (0.45 + 0.55 * sqrt(1 - u * u * 0.98)); loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, ed(u)])], '#fffdf6', 2.4, 4); if (o > 8) { const g = -w * 0.06; loop([[g, lerp(tp(0), ed(0), 0.15), 1], [g + 4.5, ed(0) + 3, 1], [g - 4.5, ed(0) + 3, 1]], p.maw, 0, 1); } // the gap
    if (v.gr > 0.3) { loop([...UM.map((u) => [u * w * 1.1, ed(u) + 2.5]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], '#fffdf6', 2.4, 4); for (let i = -3; i < 4; i++) { const x = i / 3.6 * w; if (i) brush([[x, tp(0) - 18], [x * 1.01, lerp(tp(0), bt(0), 0.5)], [x, bt(0) + 14]], 3, p.ink, 0.9, 0.9, 3); } } unclip(); brush([[-w * 0.22, bt(-0.2) + 11], [2, bt(0) + 14], [w * 0.26, bt(0.2) + 11]], 5, p.skinS, 0.1, 0.1, 4);
  } else { brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.8 : 1]), 8, p.ink, 0.6, 0.6); brush([[-12, cy(0) + 14], [2, cy(0) + 17], [15, cy(0) + 14]], 5, p.skinS, 0.1, 0.1, 3); }
  for (const q of [-1, 1]) if (v.mc > 0.4) { const d = 5 + 5 * min(1.6, v.mc); brush([[q * (w + 2) - q * 4, cy(q) - d], [q * (w + 8), cy(q) - 1], [q * (w + 1), cy(q) + d]], 6.4, p.ink, 0.1, 0.1, 4); } // the corners, where the grin has to brake
  if (v.to > 0.15 && v.to < 1.2 && o > 4) { const l = v.to, x = w * 0.28; tube([[x, bt(0.28) - 10, 15], [x + 4 + sin(t * 8) * 2, bt(0.28) + 14, 18 * min(1, l + 0.3)], [x + 10 + sin(t * 8 - 0.6) * 6, bt(0.28) + 10 + l * 36, 14]], p.lip, 4); brush([[x, bt(0.28)], [x + 7, bt(0.28) + l * 32]], 4, p.lipS); } pop();
}
export function nose(s) { const { v, p } = s, x = v.turn * 32, y = 44 + v.nod * 14 + v.jaw * 4; loop([[x - 13, y + 3], [x - 10, y - 8], [x + 3, y - 14], [x + 16, y - 7], [x + 16, y + 5], [x + 4, y + 11], [x - 8, y + 10]], p.skin, 4.4); loop([[x + 13, y - 8], [x + 14, y + 4], [x + 4, y + 9], [x - 6, y + 8], [x + 5, y + 2]], p.skinS, 0); dot(x - 4, y - 3, 3.6, 3, p.skinH); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 74, -56, s.p.spot); sweat(s, [[-108, -40], [112, -22], [100, 4]]); }
