// DJ SLURPQUAKE'S FACE: a big soft teal kaiju. Glowing fins for hair, a stage visor pushed up on his forehead, and under it the shyest eyes in the city.
// Eyes near y 0, chin near y 128, half width near 128. v.visor: 0 up on his forehead, 1 down over his eyes (he is ON). v.glow: how hard the fins shine.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 80 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 16 + max(0, v.mw - 1) * 10, R = [[70, -128], [116, -100], [130, -40], [134 + k, 20], [138 + k, 70 + J * 20], [120, 108 + J * 46], [70, 126 + J * 70]]; return [[0, -134], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 132 + J * 80], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
const FINS = [[-108, -100, -0.74, 1.15], [-56, -136, -0.34, 1.4], [0, -150, 0, 1.7], [58, -138, 0.32, 1.4], [110, -102, 0.7, 1.15]];
/** The fins: they glow with the music, and when he is ON they go pink. */
export function fins(s) {
  const { v, p, t, b1, b2 } = s, g = clamp(v.glow, 0, 2), beat = 0.5 + 0.5 * sin(s.beat * Math.PI * 2); FINS.forEach(([x, y, a, k], i) => {
    push(x + b1.x * 0.1, y, a + sin(t * 2 + i) * 0.04 + (b2.x * 0.002) * (i - 2) + v.hair * (i - 2) * 0.12, k * (1 + g * 0.08 * beat), k * (1 + v.hair * 0.3));
    if (g > 0.3) fade(0.25 * g, () => loop([[-44, 30], [-30, -40], [0, -110], [30, -40], [44, 30]], p.fin, 0, 4)); loop([[-30, 24], [-20, -30], [0, -86, 1], [20, -30], [30, 24]], p.fin, 5, 4); loop([[4, -70], [18, -28], [26, 20], [8, 20]], p.finS, 0, 3); brush([[-14, 10], [-10, -30], [-2, -64]], 6, p.finH, 0.2, 0.1, 3); pop();
  });
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6.2, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]); loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40, 118 + J * 70], [100, 90 + J * 30], [108, 20], [100, -60]], p.skinS, 0, 5);
  loop([[-110, 60 + J * 10], [-60, 70 + J * 20], [0, 74 + J * 30], [60, 70 + J * 20], [110, 60 + J * 10], [124, 100 + J * 40], [60, 124 + J * 70], [0, 128 + J * 78], [-60, 124 + J * 70], [-124, 100 + J * 40]].map(([x, y]) => [tw(v, x, y), y]), p.belly, 0, 5); // a pale muzzle
  for (const [x, y, r] of [[-90, -60, 8], [-70, -84, 5], [84, -70, 7], [100, -40, 5]]) dot(tw(v, x, y), y, r, r * 0.8, p.skinS);
  for (const q of [-1, 1]) fade(min(0.8, 0.25 + v.bl * 0.3), () => dot(q * 86 + T * 14, 50 + J * 10, 24 + v.bl * 6, 13 + v.bl * 5, p.spot));
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Huge, wet, magenta eyes with lashes. They look at the floor a lot. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 42, X = side * (60 + max(0, es - 1) * 12) * v.fw + T * 26, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 16, ly = (u) => lerp(40, 8, clamp(low * 0.5, 0.2, 1)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -50 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 30 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 14, clamp(v.gy, -1.1, 1.1) * 12 + clamp(1 - e) * 10, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 4, 0.9); } else if (v.star > 0.4) { dot(0, 0, r * 1.1, r * 1.1, p.iris); starShape(0, 1, r, p.irisH, 2.6, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.04, r * 1.08, p.ink); dot(0, 0, r * 0.9, r * 0.94, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.48, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13, p.heart, 2.4); else { dot(0, 0, 13 * v.pu, 14 * v.pu, p.ink); dot(-r * 0.34, -r * 0.4, r * 0.36, r * 0.3, '#fff'); dot(r * 0.38, r * 0.34, r * 0.16, r * 0.16, '#fff'); dot(r * 0.1, -r * 0.5, r * 0.1, r * 0.1, '#fff'); } } pop();
    loop([...U.map((u) => [u * 46, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 46, uy(u, e) + 6])], 'rgba(43,16,48,.2)', 0); if (v.tear > 0.3) loop([[-34, 46], [-24, ly(-0.6) - 4], [0, ly(0) - 8 - 2 * sin(t * 5)], [24, ly(0.6) - 4], [34, 46]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1), 0.9], [W + 14, top(1) - 6, 0.2]], 9, p.ink, 0.5, 0.05); for (const u of [0.5, 0.86]) brush([[u * W, top(u) - 2], [u * W + 10, top(u) - 14]], 5, p.ink, 0.9, 0.05, 2); if (e > 0.06) brush([[W * 0.9, ly(0.9)], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 8, 1.2);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 60 * v.fw + v.turn * 26, v.ey - 66 - bh * 16 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.42), side, 1); loop([[-26, 4], [-14, -8], [14, -10], [32, 0, 1], [10, 4]], p.skinS, 3.6, 4); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** A wide kaiju mouth that mostly mumbles. Two little fangs. When the bass drops, the whole jaw goes. */
export function mouth(s) {
  const { v, p, t } = s, w = 50 * v.mw, o = v.mo * 50, c = v.mc * 16, sk = v.ms * 14, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u);
  push(v.mx + v.turn * 22, 86 + v.my + v.jaw * 24 + v.nod * 9, v.mr);
  if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4.6, 6)); loop([[-w * 0.7, bt(0) + 20], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 20]], p.tongue, 2.4); if (v.gr > 0.3) { for (let i = -4; i <= 4; i++) { const x = i / 4.5 * w; loop([[x - 8, tp(i / 4.5) - 4], [x + 8, tp(i / 4.5) - 4], [x, tp(i / 4.5) + 14, 1]], p.white, 2.2, 3); loop([[x - 8, bt(i / 4.5) + 4], [x + 8, bt(i / 4.5) + 4], [x, bt(i / 4.5) - 14, 1]], p.white, 2.2, 3); } } unclip(); }
  else brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.7 : 1]), 6.4, p.ink, 0.5, 0.5);
  for (const q of [-0.46, 0.46]) { const x = q * w, y = o > 3 ? tp(q) : cy(q); loop([[x - 7, y - 2], [x + 7, y - 2], [x, y + 14 + v.te * 4, 1]], p.white, 2.8, 3); }
  if (v.to > 0.15 && v.to < 1.2 && o > 4) { const l = v.to; tube([[0, bt(0) - 10, 16], [4 + sin(t * 8) * 2, bt(0) + 14, 19], [8 + sin(t * 8 - 0.6) * 6, bt(0) + 10 + l * 40, 15]], p.tongue, 4); } pop();
}
/** The stage visor: up, it is a hairband; down, it is a light show and he is somebody else. */
export function visor(s) {
  const { v, p, t } = s, k = clamp(v.visor), y = lerp(-96, -2, k) + v.nod * 12 * k, x = v.turn * 24 * k, beat = s.beat; push(x, y, -0.03, 1 + k * 0.08, 1 + k * 0.3);
  loop([[-140, 6], [-124, -30], [0, -42], [124, -30], [144, 6], [122, 34], [0, 30], [-122, 34]], p.visor, 5.4, 5); loop([[-114, -8], [-100, -24], [0, -32], [100, -24], [118, -8], [100, 18], [0, 16], [-100, 18]], k > 0.5 ? p.ink : p.visorS, 0, 5);
  if (k > 0.3) for (let i = 0; i < 12; i++) { const X = -96 + i * 17.5, on = (sin(i * 0.9 - beat * Math.PI * 2) > 0) === (i % 2 === 0); dot(X, -6, 6, 9, on ? p.led : p.led2); } else brush([[-100, -14], [-30, -22], [40, -20]], 6, p.visorH, 0.3, 0.3, 4); pop();
}
export function headphones(s) {
  const { v, p } = s; tube([[-138, -20, 10], [-120, -130, 12], [0, -178 - v.hair * 20, 13], [120, -130, 12], [138, -20, 10]], p.phone, 5, 6); brush([[-110, -120], [-40, -168], [20, -172]], 5, p.phoneH, 0.2, 0.2, 4);
  for (const q of [-1, 1]) { push(q * 136 * v.fw + v.turn * 8 * q, 8, q * 0.05); loop([[-26, -46], [26, -46], [32, 40], [-32, 40]], p.phone, 5.4, 4); loop([[q * 4, -40], [q * 24, -40], [q * 28, 34], [q * 6, 34]], p.phoneS, 0, 3); dot(-q * 4, -2, 9, 14, p.led, 3); pop(); }
}
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); for (const q of [-1, 1]) dot(q * 12 + T * 30, 44 + s.v.nod * 12, 4, 6, s.p.ink); vein(s, 80, -70, s.p.spot); sweat(s, [[-140, -30], [146, -10], [132, 16]]); }
