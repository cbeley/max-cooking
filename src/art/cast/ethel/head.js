// ETHEL'S FACE: soft and round, rouged, a red mouth that has been blowing kisses since 1962, and a beauty spot she draws on fresh each morning.
// A cloud of lavender curls set every Friday, pearl drops, and the wrong glasses: thick round lenses that make her eyes the size of saucers.
// Eyes near y 0, chin near y 150, half width near 100.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade, gather } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, curl, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 90 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 14 + max(0, v.mw - 1) * 8, R = [[70, -110], [98, -70], [104, -10], [106 + k, 40 + J * 10], [98 + k, 92 + J * 30], [70, 132 + J * 56], [34, 150 + J * 78]]; return [[0, -118], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 156 + J * 86], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
/** The set: a cloud of curls, every one of them pinned. back = the part behind the face. */
const BACK = [[-118, -20, 46], [-130, 40, 40], [-112, 96, 34], [118, -20, 46], [130, 40, 40], [112, 96, 34], [-90, -90, 56], [90, -90, 56], [0, -130, 66], [-50, -146, 52], [50, -146, 52]];
const FRONT = [[-84, -100, 34], [-40, -120, 36], [6, -124, 36], [50, -116, 34], [88, -92, 32], [-104, -56, 28], [106, -50, 26]];
export function hair(s, back) {
  const { v, p, t, b1, b2 } = s, e = v.hair, L = back ? BACK : FRONT, each = (f) => L.forEach(([x, y, r], i) => { const k = (y + 150) / 250, X = x + (b1.x * 0.18 + b2.x * 0.12) * (1 - k) + (x > 0 ? 1 : -1) * e * 14 * (1 - k), Y = y - e * 26 * (1 - k) + b1.y * 0.15 * (1 - k); f(X, Y, r * (1 + e * 0.08), i); });
  gather(p.hair, 1, () => each((x, y, r) => dot(x, y, r, r * 0.96, 0, 5.2)));
  if (small()) return; gather(p.hairS, 0, () => each((x, y, r) => dot(x + r * 0.22, y + r * 0.3, r * 0.6, r * 0.5, 0, 0)));
  gather(p.hairH, 0, () => each((x, y, r, i) => curl(x - r * 0.1, y - r * 0.1, r * 0.62, -2.2 + i * 0.4, i % 2 ? 1 : -1, r * 0.2, null, 0.75)));
  if (!back) { push(70, -150 - e * 20, 0.5 + sin(t * 1.5) * 0.03); tube([[-50, 0, 5], [40, 0, 5]], p.pin, 3.4, 3); dot(46, 0, 10, 10, p.pin, 3.4); dot(43, -3, 3, 3, '#fff'); pop(); } // the hairpin, at a jaunty angle
}
export function ear(s, q) { const { v, p, t } = s, x = q * 102 * v.fw - v.turn * 12; push(x, 30, q * 0.1, q, 1); loop([[-6, -26, 1], [12, -34], [24, -20], [24, 10], [14, 32], [-4, 34, 1]], p.skin, 4.6); loop([[4, -16], [14, -22], [18, -8], [14, 12], [6, 20]], p.skinS, 0); pop(); push(x + q * 6, 66, sin(t * 2.4 + q) * 0.15); tube([[0, 0, 2], [0, 16, 2]], p.gold, 2, 2); dot(0, 26, 10, 12, p.pearl, 3.4); dot(-3, 22, 3, 3, '#fff'); pop(); }
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 140 + J * 76], [72, 100 + J * 36], [84, 50], [82, -20]], p.skinS, 0, 5);
  for (const q of [-1, 1]) { fade(min(0.8, 0.3 + v.bl * 0.24), () => dot(q * 66 + T * 12, 58 + J * 12, 26 + v.bl * 5, 15 + v.bl * 4, p.spot)); brush([[q * 54 + T * 12, 92 + J * 20], [q * 60 + T * 12, 110 + J * 30], [q * 52 + T * 12, 126 + J * 40]], 3.4, p.fold, 0.1, 0.1, 3); } // rouge, and laugh lines she has earned
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Eyes with lavender shadow and lashes for the back row. v.es is high at rest: that is the glasses. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 30, X = side * 46 * v.fw + T * 22, Y = v.ey + v.nod * 12 + clamp(v.specs, 0, 1) * 6; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 12, ly = (u) => lerp(28, 6, clamp(low * 0.5, 0.25, 1)) * pr(u) + 5 - arc * pr(u), uy = (u, k) => lerp(ly(u), -36 * pr(u), min(k, 1.15));
  loop([[-W - 4, 2], ...U.slice(1, -1).map((u) => [u * (W + 6), lerp(uy(u, e), -36 * pr(u), 0.5) - 13 * pr(u) - 2]), [W + 12, min(-12, uy(1, e) - 8), 1], ...U.slice(1, -1).reverse().map((u) => [u * W, uy(u, e) - 2])], p.lid, 0, 5);
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 19 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 10 * side - v.cr * 10, clamp(v.gy, -1.1, 1.1) * 9 + clamp(1 - e) * 8, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 3, 0.6); } else if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.46, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13 * (1 + 0.1 * sin(t * 12)), p.heart, 2); else { dot(0, 0, 9 * v.pu, 10 * v.pu, p.ink); dot(-r * 0.36, -r * 0.42, r * 0.36, r * 0.3, '#fff'); dot(r * 0.4, r * 0.38, r * 0.15, r * 0.15, '#fff'); } } pop();
    loop([...U.map((u) => [u * 36, uy(u, e) - 8]), ...U.slice().reverse().map((u) => [u * 36, uy(u, e) + 5])], 'rgba(43,16,48,.2)', 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1) - 2, 1], [W + 16, top(1) - 10, 0.3]], 8, p.ink, 0.5, 0.05); for (const u of [0.3, 0.62, 0.9]) brush([[u * W, top(u) - 2], [u * W + 6, top(u) - 13], [u * W + 14, top(u) - 16]], 4.6, p.ink, 0.9, 0.05, 3);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 6, 0.9);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 46 * v.fw + v.turn * 22, v.ey - 66 - bh * 16 - max(0, e - 1) * 12 + v.nod * 12 + min(0, v.specs) * 10, side * (-0.1 + a * -0.4), side, 1); brush([[-26, 6], [-8, -6], [16, -8], [32, 0]], 9, p.brow, 0.5, 0.3, 4); pop(); } // drawn on, in a hurry, beautifully
/** The wrong glasses: big round and thick. On, they magnify. Slid down (specs 1) they sit on the end of her nose. Up (specs -1) she peers under them. */
export function specs(s) {
  const { v, p, t } = s, k = v.specs, y = v.ey + v.nod * 12 + (k > 0 ? k * 40 : k * 96), T = v.turn; for (const q of [-1, 1]) { const x = q * 48 * v.fw + T * 22; push(x, y, q * k * 0.05); fade(0.22, () => dot(0, 0, 46, 44, p.lens)); tube(Array.from({ length: 19 }, (_, i) => { const g = i / 18 * TAU; return [cos(g) * 46, sin(g) * 44, 6]; }), p.frame, 3.6, 3); brush([[-30, -18], [-16, -32]], 6, '#fff', 0.6, 0.6, 3); brush([[18, 24], [28, 12]], 4, '#fff', 0.6, 0.6, 2); pop(); }
  tube([[-6 + T * 22, y - 4, 5], [T * 22, y - 10, 5], [6 + T * 22, y - 4, 5]], p.frame, 3, 3); for (const q of [-1, 1]) tube([[q * 94 * v.fw + T * 22, y - 6, 5], [q * 104 * v.fw, y - 10, 4.5]], p.frame, 3, 2);
  for (const q of [-1, 1]) { const x = q * 90 * v.fw + T * 22; tube([[x, y + 10, 1.6], [q * 108, y + 80, 1.8], [q * 100, y + 150, 1.6]], p.gold, 1.6, 4); } // the chain: they are on a chain because she loses them. These are not even hers
}
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** Red lips, a perfect bow on top. She does a little kiss shape when she flirts (v.mq low and narrow). */
export function mouth(s) {
  const { v, p, t } = s, w = 32 * v.mw, o = v.mo * 36, c = v.mc * 12, sk = v.ms * 10, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 3, tp = (u) => cy(u) - o * 0.2 * pf(u), bt = (u) => cy(u) + o * 0.9 * pf(u), lp = 7 * v.lp;
  push(v.mx + v.turn * 22 + 4, 100 + v.my + v.jaw * 22 + v.nod * 9, v.mr);
  const bow = (u) => -lp * pf(u) - 2 - (abs(u) < 0.3 ? -3 * (1 - abs(u) / 0.3) : 0) * v.lp;
  if (o > 2.5) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; loop([...UM.map((u) => [u * (w + 5), tp(u) + bow(u)]), ...UM.slice().reverse().map((u) => [u * (w + 5) * v.mb, bt(u) + lp * 1.3 * pf(u) + 2])], p.lip, 4, 6); clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 0, 6)); loop([[-w * 0.7, bt(0) + 18], [-w * 0.4, bt(0) - o * 0.28], [w * 0.4, bt(0) - o * 0.28], [w * 0.7, bt(0) + 18]], p.tongue, 2.2); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.04, tp(u) + 9 + v.gr * o * 0.4])], p.white, 2, 4); unclip(); brush([[-w * 0.4, bt(-0.4) + lp], [-w * 0.1, bt(0) + lp * 1.1]], 4, p.lipH, 0.3, 0.3, 3); }
  else { loop([...UM.map((u) => [u * w, cy(u) + bow(u)]), ...UM.slice().reverse().map((u) => [u * w, cy(u) + lp * 1.4 * pf(u) + 2])], p.lip, 4, 6); brush(UM.map((u) => [u * w * 0.98, cy(u)]), 3.2, p.ink, 0.3, 0.3); brush([[-w * 0.4, cy(-0.4) + lp], [-w * 0.1, cy(0) + lp * 1.2]], 4, p.lipH, 0.3, 0.3, 3); }
  pop(); dot(58 + v.turn * 16, 96 + v.jaw * 18, 4.2, 4.2, p.ink); // the beauty spot
}
export function nose(s) { const { v, p } = s, x = v.turn * 32 + 6, y = 46 + v.nod * 13; dot(x, y, 15, 12, p.skin, 3.8); dot(x + 4, y + 3, 9, 7, p.skinS); dot(x - 5, y - 4, 4, 3, p.skinH); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 74, -60, s.p.spot); sweat(s, [[-112, -30], [116, -14], [104, 10]]); }
