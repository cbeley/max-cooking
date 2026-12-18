// MAYOR MITTENS'S FACE: an orange tabby with a wide fluffy face, white muzzle, pink nose, green eyes whose pupils go from slits to saucers (v.pu), whiskers and big expressive ears.
// Eyes near y 0, chin near y 140, half width near 130 with the fluff.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => x * v.fw + v.turn * (y > 60 ? 14 : 22) * (1 - abs(x) / 220);
export function contour(v) { const J = v.jaw, f = v.hair * 8, k = v.cheek * 14, R = [[70, -110], [104, -76], [116, -20], [130 + k + f, 30], [114 + f, 52], [136 + k + f, 76], [104, 100 + J * 26], [60, 132 + J * 50], [24, 142 + J * 70]]; return [[0, -116], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 146 + J * 76], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
/** The ears: tall, pink inside, a tuft. Up when he is proud, flat when he is cross, with their own wobble. */
export function ear(s, q) {
  const { v, p, ear: E } = s, k = clamp(v.ears, -1, 1.5), a = q * (0.15 - (k < 0 ? -k * 1.1 : 0) + (E[q > 0 ? 1 : 0].a * 0.4)), L = 1 + max(0, k - 0.6) * 0.2; push(q * 70 + v.turn * 14, -86, a, q, L);
  loop([[-34, 20], [-8, -110, 1], [44, 10]], p.fur, 5.4, 4); loop([[-20, 6], [-4, -80, 1], [28, 4]], p.ear, 0, 4); brush([[-4, -10], [2, -50]], 8, p.furH, 0.3, 0.2, 3); pop();
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.fur, 6, 7); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], C[8], [C[9][0], C[9][1], 1], [40, 130 + J * 60], [90, 80], [94, 20], [90, -50]], p.furS, 0, 5);
  if (!small()) { for (const [x, y, a] of [[0, -90, 0], [-24, -84, -0.2], [24, -84, 0.2]]) brush([[tw(v, x, y), y], [tw(v, x * 1.3, y + 34), y + 34]], 10, p.stripe, 0.8, 0.1, 3); for (const q of [-1, 1]) for (const y of [-20, 10]) brush([[q * 112 + T * 10, y], [q * 82 + T * 14, y + 8]], 8, p.stripe, 0.7, 0.1, 3); }
  loop([[-70, 60], [-60, 34], [-20, 30], [0, 44], [20, 30], [60, 34], [70, 60], [60, 110 + J * 50], [0, 136 + J * 70], [-60, 110 + J * 50]].map(([x, y]) => [tw(v, x, y), y]), p.muzzle, 0, 5); // the white muzzle
  for (const q of [-1, 1]) fade(min(0.8, 0.25 + v.bl * 0.26), () => dot(q * 86 + T * 12, 48 + J * 10, 22 + v.bl * 5, 12 + v.bl * 4, p.spot));
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), W = 36, X = side * (52 + max(0, es - 1) * 10) * v.fw + v.turn * 22, Y = v.ey + v.nod * 12; push(X, Y, side * (v.et * -0.2 - 0.12), side * (1 - 0.15 * v.turn * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 14, ly = (u) => lerp(34, 7, clamp(low * 0.5, 0.25, 1)) * pr(u) + 5 - arc * pr(u), uy = (u, k) => lerp(ly(u), -44 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.iris, 0, 6)); const r = 30 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 8 * side - v.cr * 10, clamp(v.gy, -1.1, 1.1) * 8, 0, side, 1);
    dot(0, 10, r * 0.9, r * 0.6, p.irisH); if (v.spiral > 0.4) swirl(t, p.ink, 3.4, 0.7); else if (v.star > 0.4) starShape(0, 0, r * 0.8, p.irisH, 2); else if (v.heart > 0.3) heart(0, 2, r / 14 * (1 + 0.1 * sin(t * 12)), p.heart, 2); else { const pw = clamp(v.pu, 0.1, 2.4); dot(0, 0, 5 + pw * 9, 24 - max(0, pw - 1) * 4, p.ink); dot(-8 - pw * 3, -12, 7, 6, '#fff'); dot(8, 12, 3, 3, '#fff'); } pop();
    loop([...U.map((u) => [u * 40, uy(u, e) - 8]), ...U.slice().reverse().map((u) => [u * 40, uy(u, e) + 6])], 'rgba(43,16,48,.2)', 0); if (v.tear > 0.3) loop([[-30, 44], [-22, ly(-0.6) - 4], [0, ly(0) - 6 - 2 * sin(t * 5)], [22, ly(0.6) - 4], [30, 44]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 4, top(-1) + 4, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 6, top(1) - 2, 1], [W + 18, top(1) - 10, 0.3]], 9, p.ink, 0.5, 0.05);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3.4, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 6, 1);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 54 * v.fw + v.turn * 22, v.ey - 60 - bh * 14 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.4), side, 1); brush([[-20, 4], [0, -6], [22, -2]], 9, p.stripe, 0.6, 0.4, 3); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** A cat mouth: the little w under the nose, two fangs, and a mouth that opens very wide indeed for a hiss or a yawn. */
export function mouth(s) {
  const { v, p, t } = s, w = 34 * v.mw, o = v.mo * 40, c = v.mc * 10, x0 = tw(v, 0, 70) + 2 + v.mx, y0 = 74 + v.nod * 9 + v.jaw * 10; push(x0, y0, v.mr);
  if (o > 3) { const pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), tp = (u) => 4 - c * u * u * 0.4, bt = (u) => 4 + o * pf(u) - c * u * u * 0.3; const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w, bt(u)])], p.maw, 4.2, 6)); loop([[-w * 0.7, bt(0) + 16], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 16]], p.tongue, 2.2); unclip(); for (const q of [-1, 1]) loop([[q * w * 0.5 - 6, tp(q * 0.5)], [q * w * 0.5 + 6, tp(q * 0.5)], [q * w * 0.5, tp(q * 0.5) + 16 + v.te * 4, 1]], p.white, 2.4, 3); }
  else { for (const q of [-1, 1]) brush([[0, -2], [q * w * 0.3, 8 - c * 0.3], [q * w * 0.8, 2 - c - v.ms * (q > 0 ? 8 : 0)]], 5.4, p.ink, 0.6, 0.4, 4); for (const q of [-1, 1]) loop([[q * w * 0.35 - 5, 6], [q * w * 0.35 + 5, 6], [q * w * 0.35, 18, 1]], p.white, 2.2, 3); }
  if (v.to > 0.15) tube([[0, (o > 3 ? o * 0.6 : 6), 10], [2 + sin(t * 6) * 2, (o > 3 ? o * 0.6 : 6) + 10 + v.to * 16, 12]], p.tongue, 3.4, 3); // blep
  pop(); push(x0, y0 - 22); loop([[-14, -8], [14, -8], [0, 8, 1]], p.nose, 3.6, 4); dot(-4, -4, 4, 2, '#fff'); pop();
}
/** Whiskers: three a side, and they quiver with the purr. */
export function whiskers(s) { const { v, p, t } = s, q2 = v.purr > 0.2 ? sin(t * 40) * 1.6 * v.purr : 0; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const x = tw(v, q * 56, 60), y = 60 + i * 12 + v.nod * 10; brush([[x, y], [x + q * 60, y - 8 + i * 6 + q2], [x + q * 116, y - 16 + i * 14 + q2 - v.mc * 4]], 3.4, p.whisker, 0.8, 0.1, 3); } }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); whiskers(s); vein(s, 80, -56, s.p.spot); sweat(s, [[-130, -20], [134, -4], [122, 20]]); }
