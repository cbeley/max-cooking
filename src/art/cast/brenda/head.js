// BRENDA'S FACE: broad as a windscreen. A bouffant that is, frankly, a sesame bun, a lettuce frill, glam eyeshadow, red lips, and under them a moustache she grew herself and is very proud of.
// Eyes near y 0, chin near y 160, half width near 116. The moustache leaks when she cries.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 100 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 16 + max(0, v.mw - 1) * 8, R = [[80, -110], [108, -60], [116, 0], [120 + k, 50 + J * 10], [110 + k, 100 + J * 34], [80, 140 + J * 64], [40, 158 + J * 84]]; return [[0, -120], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 164 + J * 92], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
/** The bun: a bouffant with seeds. Then the lettuce, worn like a headband by someone who has never been told no. */
export function bun(s, back) {
  const { v, p, t, b1, b2 } = s, e = v.hair, X = b1.x * 0.2 + b2.x * 0.2, Y = b1.y * 0.2 - e * 20; if (back) { loop([[-170, 40], [-186, -60], [-150, -170 + Y], [-60, -222 + Y], [40 + X, -228 + Y], [140 + X, -190 + Y], [190, -90], [180, 40], [120, 70], [-120, 70]], p.bun, 6, 6); loop([[90, -200 + Y], [150 + X, -180 + Y], [188, -90], [180, 30], [130, 60], [140, -60]], p.bunS, 0, 5); brush([[-150, -60], [-130, -150 + Y], [-60, -200 + Y]], 18, p.bunH, 0.2, 0.1, 5); for (const [x, y, a] of [[-120, -150, 0.4], [-60, -196, -0.3], [10, -206, 0.2], [80, -196, -0.5], [-150, -80, 0.9], [140, -140, -0.8], [-100, -110, 0.1], [40, -170, 0.6], [110, -100, 0.3]]) { push(x + X * 0.7, y + Y * 0.8, a); dot(0, 0, 10, 5, p.seed, 2.6); pop(); } return; }
  const F = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(-150, 150, u), y = -96 - sin(u * Math.PI) * 40 + Y * 0.3; F.push([x, y + (i % 2 ? 22 : 0) + sin(t * 3 + i) * 2 * s.m.sway]); } loop([...F, [150, -150 + Y * 0.3], [-150, -150 + Y * 0.3]], p.leaf, 5, 3); for (let i = 1; i < 12; i += 2) brush([F[i], [F[i][0], F[i][1] - 28]], 4, p.leafS, 0.1, 0.4, 2);
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]); loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 148 + J * 80], [76, 104 + J * 40], [90, 50], [86, -20]], p.skinS, 0, 5);
  for (const q of [-1, 1]) { const x = q * 76 + T * 14, y = 58 + J * 14; fade(min(0.7, 0.3 + v.bl * 0.25), () => dot(x, y, 28 + v.bl * 6, 15 + v.bl * 5, p.spot)); for (const [a, b] of [[-14, -8], [4, -12], [14, 4], [-6, 6]]) { push(x + a, y + b, a * 0.05); dot(0, 0, 4, 2.2, p.seed); pop(); } } // sesame freckles
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Big round eyes, a sky of blue shadow over them, lashes like a truck's mud flaps. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 40, X = side * (54 + max(0, es - 1) * 12) * v.fw + T * 24, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 16, ly = (u) => lerp(34, 6, clamp(low * 0.5, 0.3, 1)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -48 * pr(u), min(k, 1.15));
  loop([[-W - 6, 4], ...U.slice(1, -1).map((u) => [u * (W + 8), lerp(uy(u, e), -48 * pr(u), 0.5) - 18 * pr(u) - 4 + u * 6]), [W + 18, min(-18, uy(1, e) - 10), 1], ...U.slice(1, -1).reverse().map((u) => [u * W, uy(u, e) - 2])], p.lid, 0, 5);
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 25 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 13 * side - v.cr * 14, clamp(v.gy, -1.1, 1.1) * 12 + clamp(1 - e) * 10, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 4, 0.8); } else if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2.6, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.46, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13 * (1 + 0.1 * sin(t * 12)), p.heart, 2.4); else { dot(0, 0, 12 * v.pu, 13 * v.pu, p.ink); dot(-r * 0.36, -r * 0.42, r * 0.34, r * 0.3, '#fff'); dot(r * 0.4, r * 0.38, r * 0.14, r * 0.14, '#fff'); } } pop();
    loop([...U.map((u) => [u * 46, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 46, uy(u, e) + 6])], 'rgba(43,16,48,.2)', 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 6, top(1) - 2, 1], [W + 22, top(1) - 12, 0.3]], 11, p.ink, 0.5, 0.05); for (const u of [0.3, 0.62, 0.9]) brush([[u * W, top(u) - 2], [u * W + 8, top(u) - 18], [u * W + 18, top(u) - 22]], 6, p.ink, 0.9, 0.05, 3);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3.6, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 8);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 52 * v.fw + v.turn * 24, v.ey - 84 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.4), side, 1); loop([[-34, 6], [-20, -10], [10, -14], [44, -4, 1], [48, 4, 1], [14, -2], [-20, 8]], p.brow, 4, 5); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** Lips: red, wide, a gap in the teeth for whistling at traffic. The moustache rides above them and does whatever the mouth does, a bit late. */
export function mouth(s) {
  const { v, p, t } = s, w = 46 * v.mw, o = v.mo * 46, c = v.mc * 18, sk = v.ms * 14, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.2 * pf(u), bt = (u) => cy(u) + o * 0.9 * pf(u), lp = 7 * v.lp;
  push(v.mx + v.turn * 20 + 4, 104 + v.my + v.jaw * 22 + v.nod * 9, v.mr);
  if (o > 2.5) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; loop([...UM.map((u) => [u * (w + 6), tp(u) - lp * pf(u) - 2]), ...UM.slice().reverse().map((u) => [u * (w + 6) * v.mb, bt(u) + lp * 1.3 * pf(u) + 2])], p.lip, 4.4, 6); clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 0, 6)); loop([[-w * 0.7, bt(0) + 20], [-w * 0.4, bt(0) - o * 0.28], [w * 0.4, bt(0) - o * 0.28], [w * 0.7, bt(0) + 20]], p.tongue, 2.4); const ed = (u) => tp(u) + 12 + v.gr * o * 0.4; loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, ed(u)])], p.white, 2.2, 4); loop([[-5, tp(0) - 2], [5, tp(0) - 2], [4, ed(0) + 2], [-4, ed(0) + 2]], p.maw, 0, 2); if (v.gr > 0.3) { loop([...UM.map((u) => [u * w * 1.1, bt(u) - 10 - v.gr * o * 0.3]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], p.white, 2.2, 4); } unclip(); brush([[-w * 0.4, bt(-0.4) + lp], [-w * 0.1, bt(0) + lp * 1.1]], 5, p.lipH, 0.3, 0.3, 3); }
  else { loop([...UM.map((u) => [u * w, cy(u) - lp * pf(u) - 2]), ...UM.slice().reverse().map((u) => [u * w, cy(u) + lp * 1.4 * pf(u) + 2])], p.lip, 4.2, 6); brush(UM.map((u) => [u * w * 0.98, cy(u)]), 3.6, p.ink, 0.3, 0.3); brush([[-w * 0.4, cy(-0.4) + lp], [-w * 0.1, cy(0) + lp * 1.2]], 5, p.lipH, 0.3, 0.3, 3); }
  pop(); dot(-90 + v.turn * 10, 110 + v.jaw * 20, 4.6, 4.6, p.ink); // the beauty spot
}
export function moustache(s) {
  const { v, p, t, b1 } = s, up = clamp(v.mc, -1.4, 1.8), x0 = v.turn * 32 + 6, y0 = 72 + v.nod * 11 + v.jaw * 8, sw = b1.x * 0.08; push(x0, y0);
  for (const q of [-1, 1]) { loop([[0, -10], [q * 34, -16], [q * 70, -4 - up * 10], [q * 96, -14 - up * 18 + sw], [q * 104, -2 - up * 16 + sw, 1], [q * 84, 12 - up * 8], [q * 40, 16], [0, 8]], p.stache, 4.6, 5); brush([[q * 12, -6], [q * 48, -8], [q * 84, -10 - up * 12]], 6, p.stacheH, 0.2, 0.1, 4); }
  if (v.tear > 0.3) for (const q of [-1, 1]) { const u = (t * 0.9 + (q > 0 ? 0.5 : 0)) % 1; fade(1 - u, () => loop([[q * 96, 4 + u * 50 - 12, 1], [q * 96 + 7, 4 + u * 50], [q * 96, 4 + u * 50 + 8], [q * 96 - 7, 4 + u * 50]], p.tear, 3, 4)); } pop(); // leaking
}
export function nose(s) { const { v, p } = s, x = v.turn * 34 + 6, y = 42 + v.nod * 13; dot(x, y, 22, 17, p.skin, 4.4); dot(x + 6, y + 4, 14, 11, p.skinS); dot(x - 6, y - 6, 6, 4, p.skinH); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); moustache(s); nose(s); vein(s, 80, -60, s.p.spot); sweat(s, [[-124, -30], [128, -14], [116, 10]]); }
