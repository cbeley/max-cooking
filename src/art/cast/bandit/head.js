// BANDIT'S FACE: a fox, never anything else. Wide cheeks with cream ruffs, a long snout that points where he is going, ears that tell the truth when he will not.
// No mask, no rings, no stripes: orange above, cream below, a black nose and black ear tips. Eyes near y 0, snout tip near x 100, chin near y 130.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -10 : -4) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 90 ? 14 : 0); };
/** The skull and the cheek ruffs. poof makes every point of fur stand up. */
export function contour(v) {
  const J = v.jaw, f = v.poof * 16, k = v.cheek * 12, R = [[56, -112], [94, -86], [110, -40], [112, 6], [118 + k, 40], [150 + f + k, 56, 1], [122 + k, 74], [144 + f + k, 100, 1], [104 + k * 0.6, 108 + J * 30], [96 + f * 0.5, 128 + J * 50, 1], [48, 126 + J * 70]];
  return [[0, -122 - f * 0.4], ...R.map(([x, y, c]) => [tw(v, x, y), y, c]), [v.turn * 16, 134 + J * 78], ...R.slice().reverse().map(([x, y, c]) => [tw(v, -x, y), y, c])];
}
/** Ears: the honest part of him. v.ear is +1 pricked, 0 easy, -1 flat back. They swing on their own springs too. */
export function ear(s, q) {
  const { v, p, t, ear: E } = s, e = v.ear, x = q * 64 * v.fw + v.turn * 10, a = q * (0.36 - e * (e < 0 ? 0.86 : 0.3)) + E[q < 0 ? 0 : 1].a * 0.5 + q * max(0, sin(t * 1.9) * sin(t * 0.43) - 0.75) * 0.9, l = 1 + max(0, e) * 0.1 + v.poof * 0.08;
  push(x, -88, a, q, l); loop([[-40, 14], [-38, -56], [-10, -142, 1], [22, -74], [40, 12]], p.fur, 5.6, 6); loop([[2, -110], [-10, -142, 1], [-24, -100], [-12, -96]], p.tip, 0, 4); loop([[8, -92], [16, -64], [26, 4], [8, 4]], p.furS, 0, 4);
  loop([[-26, 6], [-24, -46], [-10, -104], [10, -56], [22, 6]], p.cream, 0, 5); for (const [a2, b] of [[-16, -60], [-4, -48], [-20, -30]]) brush([[a2, 4], [a2 + 4, b], [a2 + 10, b - 18]], 6, p.creamH, 0.3, 0, 3); brush([[-34, 0], [-32, -52], [-14, -118]], 5, p.furH, 0.4, 0.1, 4); pop();
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw, r = loop(K, p.fur, 6.2, 7); clip(r); const g = (x, y) => [tw(v, x, y), y];
  loop([[-170, 240], [-170, 40], g(-120, 30), g(-86, 50), g(-56, 30), g(-24, 30), g(0, 44), g(24, 26), g(56, 24), g(86, 46), g(120, 28), [170, 40], [170, 240]], p.cream, 0, 4); // white cheeks
  loop([g(84, -60), g(112, -40), g(118, 30), g(90, 24), g(96, -20)], p.furS, 0, 5); loop([g(60, 120 + J * 60), g(110, 96 + J * 30), g(130, 120), g(40, 150 + J * 70)], p.creamS, 0, 5); brush([g(-90, -76), g(-50, -100), g(-4, -108)], 9, p.furH, 0.2, 0.1); unclip();
  if (v.bl > 0.1) for (const q of [-1, 1]) fade(min(0.7, 0.2 + v.bl * 0.3), () => dot(q * 74 + T * 16, 66 + J * 16, 22 + v.bl * 5, 11 + v.bl * 4, p.spot));
}
/** The snout: an orange bridge, a cream jaw, a black nose that knows where the money is. */
export function snout(s) {
  const { v, p, t } = s, T = v.turn, J = v.jaw, N = nosePt(v); loop([[-22, 24], [24, 18], [N[0] - 22, N[1] - 16], [N[0] - 2, N[1] - 12], [N[0] - 30, N[1] + 2], [10, 40]], p.fur, 0, 5); brush([[-4, 26], [30, 22], [N[0] - 22, N[1] - 14]], 5, p.furH, 0.2, 0.2, 4);
  brush([[34, 14], [N[0] - 34, N[1] - 20], [N[0] - 8, N[1] - 14]], 5, p.ink, 0.1, 0.8, 4); brush([[N[0] - 10, N[1] + 26 + J * 10], [N[0] - 44, 96 + J * 24], [N[0] - 80, 104 + J * 26]], 8, p.creamS, 0.2, 0.1, 4); // the ridge, and the shade under the jaw
  for (const [a, b] of [[-46, 6], [-34, 14], [-50, 18]]) dot(N[0] + a, N[1] + b, 2.6, 2.4, p.creamS); // whisker spots
  push(N[0], N[1], -0.1 + T * 0.1); loop([[-19, -10], [0, -15], [17, -10], [18, 1], [4, 13, 1], [-12, 5]], p.nose, 4.4, 5); dot(-6, -7, 6, 3.6, p.noseH); dot(5, -9, 2.4, 2, '#fff'); pop();
}
export const nosePt = (v) => [90 + v.turn * 50, 50 + v.nod * 12 + v.jaw * 4];
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Almond eyes that tip up at the outside corner. They do most of his lying, and all of his apologising. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 38, X = side * (50 + max(0, es - 1) * 10) * v.fw + T * 26, Y = v.ey - 4 + v.nod * 12;
  push(X, Y, side * (-0.2 + v.et * -0.3), side * (1 - 0.18 * T * side) * es, es); const pr = (u) => pow(max(0, 1 - u * u), 0.8), arc = max(0, low - 1) * 16, ly = (u) => lerp(26, 3, clamp(low * 0.55)) * pr(u) + 5 - arc * pr(u), uy = (u, k) => lerp(ly(u), -40 * pr(u * 0.96 + 0.04) - u * 4, min(k, 1.15));
  loop([...U.map((u) => [u * (W + 4), -44 * pr(u) - 4]), ...U.slice(1, -1).reverse().map((u) => [u * (W + 4), ly(u) + 2])], p.fur, 0, 5);
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 23 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 16 * side - v.cr * 16 - 2, clamp(v.gy, -1.1, 1.1) * 12 - 2 + clamp(1 - e) * 10, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 4.4, 0.8); } else if (v.star > 0.4) { dot(0, 0, r * 1.1, r * 1.1, p.iris); starShape(0, 1, r, p.irisH, 2.6, sin(t * 7) * 0.2); } else {
      dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.48, p.irisH); if (v.heart > 0.3) { heart(0, 2, r / 13 * (1 + 0.12 * sin(t * 12)), p.heart, 2.4); dot(-5, -5, 3.4, 3, '#fff'); } else { const k = v.pu; loop([[0, -17 * k, 1], [7.5 * k, 0], [0, 17 * k, 1], [-7.5 * k, 0]], p.ink, 0, 4); dot(-r * 0.38, -r * 0.42, r * 0.3, r * 0.26, '#fff'); dot(r * 0.4, r * 0.38, r * 0.13, r * 0.13, '#fff'); } } pop();
    loop([...U.map((u) => [u * 44, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 44, uy(u, e) + 6])], 'rgba(43,16,48,.22)', 0); if (v.tear > 0.3) loop([[-34, 40], [-24, ly(-0.6) - 4], [0, ly(0) - 7 - 2 * sin(t * 5)], [24, ly(0.6) - 4], [34, 40]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 4, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1) - 1, 1], [W + 20, top(1) - 12, 0.3]], 9, p.ink, 0.5, 0.05); // the flick at the corner: the whole personality
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 2], [W * 0.4, ly(0.4) + 1], [-W * 0.3, ly(-0.3) + 1]], 3.6, p.ink, 0.5, 0.05); if (low > 1.15) brush([[-20, ly(-0.5) + 10], [4, ly(0) + 11], [24, ly(0.6) + 9]], 3.4, p.creamS); pop(); tears(s, side, X, Y + 6);
}
/** Brows are two tufts of cream fur. They are very expressive for something he insists does not exist. */
export function brow(s, side) {
  const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 50 * v.fw + v.turn * 24, v.ey - 54 - bh * 17 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.12 + a * -0.42), side, 1);
  loop([[-26, 4], [-14, -9], [10, -12], [30, -6, 1], [42, -16, 1], [36, 4], [12, 6]], p.cream, 4, 5); brush([[-16, -2], [8, -6], [28, -3]], 3, p.creamS, 0.2, 0.1, 3); pop();
}
const UM = [-1, -0.7, -0.36, -0.12, 0.12, 0.36, 0.7, 1];
/** The mouth sits under the snout: it starts at the nose and goes two ways, like his stories. Fangs come out for honesty and panic. */
export function mouth(s) {
  const { v, p, t } = s, w = 40 * v.mw, o = v.mo * 40, c = v.mc * 15, sk = v.ms * 13, N = nosePt(v), xs = (u) => (u < 0 ? u * w * 1.25 : u * w * 0.75), pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.4 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 4 - 6 * max(0, 1 - abs(u) / 0.26), tp = (u) => cy(u) - o * 0.12 * pf(u), bt = (u) => cy(u) + o * pf(u);
  const mx = N[0] - 38 + v.mx, my = 84 + v.my + v.jaw * 22 + v.nod * 9; brush([[N[0] - 2, N[1] + 12], [mx + 2, my - 12], [mx, my - 6]], 4.4, p.ink, 0.6, 0.6, 3); push(mx, my, v.mr - 0.06, 1);
  if (o > 2.5) {
    const a = UM.map((u) => [xs(u), tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [xs(u) * v.mb, bt(u)])], p.maw, 4.4, 6)); if (v.to < 1.2) { const y = bt(0) - o * 0.3; loop([[-w * 0.8, bt(0) + 20], [-w * 0.5, y + 6], [-w * 0.1, y - 2], [w * 0.1, y + 3], [w * 0.5, y + 4], [w * 0.7, bt(0) + 20]], p.lip, 2.6); }
    const th = v.te * 9 + v.gr * o * 0.45; if (v.gr > 0.3) { loop([...UM.map((u) => [xs(u) * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [xs(u) * 1.06, tp(u) + th])], p.white, 2.2, 4); loop([...UM.map((u) => [xs(u) * 1.1, bt(u) - th * 0.8]), ...UM.slice().reverse().map((u) => [xs(u) * 1.1, bt(u) + 8])], p.white, 2.2, 4); for (let i = -3; i < 4; i++) if (i) brush([[xs(i / 3.4), tp(0) - 12], [xs(i / 3.4), bt(0) + 10]], 2.6, p.ink, 0.9, 0.9, 2); }
    for (const u of [-0.5, 0.46]) { const x = xs(u), y = tp(u); loop([[x - 7, y - 4], [x + 7, y - 4], [x + 1, y + 12 + v.te * 6, 1]], p.white, 2.6, 3); } unclip(); // fangs
  } else { brush(UM.map((u, i) => [xs(u), cy(u), i === 0 || i === 7 ? 0.7 : 1]), 6.4, p.ink, 0.5, 0.5); if (v.te > 0.9 && v.mc > 0.3) { const x = xs(0.42), y = cy(0.42); loop([[x - 5, y - 1], [x + 5, y - 1], [x + 1, y + 10, 1]], p.white, 2.6, 3); } }
  for (const q of [-1, 1]) if (v.mc > 0.5) { const u = q, d = 4 + 4 * min(1.6, v.mc); brush([[xs(u) - q * 3, cy(u) - d], [xs(u) + q * 5, cy(u) - 1], [xs(u), cy(u) + d]], 5, p.ink, 0.1, 0.1, 4); }
  if (v.to > 0.15 && v.to < 1.2 && o > 4) { const l = v.to, x = xs(0.2); tube([[x, bt(0.2) - 10, 12], [x + 3 + sin(t * 8) * 2, bt(0.2) + 12, 14 * min(1, l + 0.3)], [x + 8 + sin(t * 8 - 0.6) * 5, bt(0.2) + 8 + l * 34, 11]], p.lip, 4); brush([[x, bt(0.2)], [x + 6, bt(0.2) + l * 30]], 4, p.lipS); } pop();
}
export function features(s) { const T = s.v.turn; snout(s); mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); vein(s, 70, -70, s.p.spot); sweat(s, [[-112, -30], [116, -14], [104, 10]]); }
