// GERALD'S FACE: a long, kind, see-through face with a quiff that has survived death, a pencil moustache, and the eyebrows of a man who still sings in the bath.
// Eyes near y 0, chin near y 160, half width near 96. There are no ears: he says they were the first thing to go.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, curl, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 90 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 14 + max(0, v.mw - 1) * 8, R = [[66, -118], [94, -80], [102, -24], [104 + k, 30 + J * 10], [96 + k, 82 + J * 30], [72, 120 + J * 56], [36, 138 + J * 80]]; return [[0, -124], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 144 + J * 88], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
export function faceShape(s) {
  const { v, p, t } = s, K = contour(v), T = v.turn, J = v.jaw; fade(0.35, () => dot(0, 10, 150 + sin(t * 2) * 6, 180, p.glow)); loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 146 + J * 76], [70, 100 + J * 36], [78, 40], [76, -40]], p.skinS, 0, 5); brush([[-80, -60], [-84, 0], [-76, 60]], 12, p.skinH, 0.2, 0.2, 4);
  for (const q of [-1, 1]) fade(min(0.8, 0.25 + v.bl * 0.26), () => dot(q * 62 + T * 12, 60 + J * 12, 24 + v.bl * 5, 13 + v.bl * 4, p.spot));
}
/** The quiff: a wave of silver-blue that stands up when he is startled and droops when he is sad, and one curl that will not behave. */
export function hair(s) {
  const { v, p, t, b1, b2 } = s, e = v.hair, X = b1.x * 0.2 + b2.x * 0.15, Y = -e * 34 + b1.y * 0.2;
  loop([[-96, -40], [-100, -110], [-60, -150], [10 + X * 0.5, -164 + Y * 0.5], [70 + X, -196 + Y], [130 + X, -190 + Y * 1.1], [120 + X, -150 + Y * 0.8], [96, -120], [100, -60], [86, -96], [40, -124], [-30, -126], [-80, -96], [-86, -40]], p.hair, 5.4, 6);
  loop([[60 + X, -180 + Y], [124 + X, -186 + Y], [114 + X, -150 + Y * 0.8], [90, -112], [70, -150 + Y * 0.5]], p.hairS, 0, 4); for (const [a, b, c2] of [[[-80, -80], [-50, -140], [20, -158]], [[-30, -126], [30, -150 + Y * 0.4], [90 + X, -186 + Y]], [[20, -128], [70, -140], [110 + X, -170 + Y]]]) brush([a, b, c2], 7, p.hairH, 0.3, 0.1, 5);
  curl(-10 + X * 0.4, -110 - e * 6, 22, 0.6 + sin(t * 1.6) * 0.15, -1, 8, p.hair, 0.9); // the curl over his forehead
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 32, X = side * (46 + max(0, es - 1) * 10) * v.fw + T * 22, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 12, ly = (u) => lerp(30, 6, clamp(low * 0.5, 0.25, 1)) * pr(u) + 5 - arc * pr(u), uy = (u, k) => lerp(ly(u), -40 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 20 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 10 * side - v.cr * 10, clamp(v.gy, -1.1, 1.1) * 9 + clamp(1 - e) * 8, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 3, 0.6); } else if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.46, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13 * (1 + 0.1 * sin(t * 12)), p.heart, 2); else { dot(0, 0, 9 * v.pu, 10 * v.pu, p.ink); dot(-r * 0.36, -r * 0.42, r * 0.36, r * 0.3, '#fff'); dot(r * 0.4, r * 0.38, r * 0.15, r * 0.15, '#fff'); } } pop();
    loop([...U.map((u) => [u * 38, uy(u, e) - 8]), ...U.slice().reverse().map((u) => [u * 38, uy(u, e) + 5])], 'rgba(43,16,48,.2)', 0); if (v.tear > 0.3) loop([[-28, 40], [-20, ly(-0.6) - 4], [0, ly(0) - 6 - 2 * sin(t * 5)], [20, ly(0.6) - 4], [28, 40]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1) - 1, 1], [W + 12, top(1) - 6, 0.3]], 8, p.ink, 0.5, 0.05);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3, p.ink, 0.3, 0.3); brush([[-W * 0.6, ly(-0.6) + 14], [W * 0.4, ly(0.4) + 14]], 3, p.fold, 0.2, 0.2, 3); pop(); tears(s, side, X, Y + 6, 0.9);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 48 * v.fw + v.turn * 22, v.ey - 64 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.4), side, 1); loop([[-32, 8], [-26, -8], [0, -16], [30, -10], [42, 4, 1], [20, 0], [-8, 4]], p.hair, 4, 5); brush([[-20, -2], [10, -9], [30, -5]], 4, p.hairH, 0.2, 0.2, 3); pop(); }
/** A pencil moustache: two strokes, a matinee idol's. It goes up at the ends when he smiles. */
export function moustache(s) { const { v, p } = s, up = clamp(v.mc, -1.4, 2); push(v.turn * 30 + 6, 70 + v.nod * 11 + v.jaw * 6, v.ms * 0.08); for (const q of [-1, 1]) { loop([[q * 4, -4], [q * 28, -9], [q * 50, -6 - up * 6], [q * 64, -14 - up * 11, 1], [q * 50, 4 - up * 4], [q * 26, 6], [q * 4, 6]], p.stache, 3.6, 4); brush([[q * 10, -4], [q * 44, -6 - up * 5]], 3, p.hairH, 0.3, 0.3, 3); } pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
export function mouth(s) {
  const { v, p, t } = s, w = 38 * v.mw, o = v.mo * 40, c = v.mc * 13, sk = v.ms * 11, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 4, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u);
  push(v.mx + v.turn * 24 + 6, 94 + v.my + v.jaw * 24 + v.nod * 9, v.mr);
  if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4.2, 6)); loop([[-w * 0.7, bt(0) + 18], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 18]], p.tongue, 2.2); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 8 + v.gr * o * 0.4])], p.white, 2, 4); if (v.gr > 0.3) loop([...UM.map((u) => [u * w * 1.1, bt(u) - 8 - v.gr * o * 0.3]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], p.white, 2, 4); unclip(); if (v.to > 0.15 && o > 4) tube([[0, bt(0) - 10, 13], [4 + sin(t * 8) * 2, bt(0) + 12, 15], [8 + sin(t * 8 - 0.6) * 6, bt(0) + 10 + v.to * 40, 12]], p.tongue, 3.4); }
  else brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.7 : 1]), 5.4, p.ink, 0.5, 0.5);
  pop(); brush([[-18 + v.turn * 20, 128 + v.jaw * 70], [18 + v.turn * 20, 128 + v.jaw * 70]], 4, p.skinS, 0.2, 0.2, 3); // a dimple in the chin, the kind they put on posters
}
export function nose(s) { const { v, p } = s, x = v.turn * 34 + 4, y = 40 + v.nod * 13; loop([[x - 8, y - 40], [x + 2, y - 40], [x + 14, y - 6], [x + 20, y + 14], [x + 10, y + 22], [x - 10, y + 22], [x - 18, y + 12], [x - 8, y - 4]], p.skin, 4, 5); loop([[x + 8, y - 6], [x + 18, y + 12], [x + 10, y + 20]], p.skinS, 0, 3); brush([[x - 4, y - 30], [x + 4, y - 8]], 4, p.skinH, 0.2, 0.2, 3); }
export function features(s) { const T = s.v.turn; mouth(s); moustache(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 70, -70, s.p.spot); sweat(s, [[-108, -30], [112, -14], [100, 10]]); }
