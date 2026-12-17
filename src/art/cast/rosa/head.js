// ROSA'S FACE: broad cheekbones, a jaw that has won arguments, heavy lids. Head space: eyes near y 0, chin near y 152, half width near 114.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart } from '../kit/parts.js';

const { sin, abs, max, min, pow, sqrt } = Math;
export function contour(v) {
  const J = v.jaw, k = v.cheek * 22, T = v.turn, w = v.fw, far = T >= 0 ? 1 : -1, t = min(1, abs(T)), X = (x, y) => x * w + ((x > 0 ? 1 : -1) === far ? far * t * (y < 20 ? -8 : -5) : -far * t * (y < 60 ? -2 : 4)) + T * (y > 100 ? 8 : 0);
  const R = [[78, -128], [110, -64], [113, -10], [114 + k, 26 + J * 6], [100 + k, 72 + J * 26], [72 + k * 0.5, 116 + J * 56], [38, 148 + J * 78]];
  return [[0, -146], ...R.map(([x, y]) => [X(x, y), y]), [T * 9, 156 + J * 84], ...R.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}
export function faceShape(s) {
  const { v, p } = s, J = v.jaw, K = contour(v); loop(K, p.skin, 6.2, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]), T = v.turn;
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [44 + T * 5, 130 + J * 78], [74, 100 + J * 50], [84, 64 + J * 12], [72, 42], [90, 22], [94, -20]], p.skinS, 0, 5);
  loop([[C[13][0], C[13][1], 1], C[14], C[15], C[0], C[1], C[2], [C[3][0], C[3][1], 1], [99, -34], [80, -66], [20, -92], [-50, -96], [-95, -58]], p.skinS, 0, 5);
  brush([[-82, 34], [-96, 44], [-88, 72]], 9, p.skinH, 0.1, 0.1, 4); // light along the cheekbone
  brush([[T * 12 - 9, 134 + J * 74], [T * 12 + 4, 138 + J * 75], [T * 12 + 15, 133 + J * 74]], 5, p.skinS, 0.2, 0.2, 3);
  if (v.bl > 0.05) for (const q of [-1, 1]) { const b = v.bl, x = q * 72 + T * 12, y = 46 + J * 14; fade(min(0.5, 0.12 + b * 0.2), () => { dot(x, y, 28 + b * 9, 13 + b * 7, p.rose, 0, q * -0.4); dot(x + q * 4, y - 2, 17 + b * 7, 7 + b * 5, p.rose, 0, q * -0.4); }); if (b > 0.7) for (let i = -1; i < 2; i++) brush([[x + i * 11 + 4, y - 7], [x + i * 11 - 4, y + 7]], 3.6, p.lip, 0.6, 0.6, 2); }
}
const U = [-1, -0.76, -0.42, 0, 0.42, 0.78, 1];
/** A heavy, long eye. The lid lies flat on the iris and the lashes sweep out and down, then up at the very tip. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = (L ? v.esL : v.esR) * 1.09, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 43, wide = clamp((e - 0.9) * 2.4), fs = (1 - 0.16 * T * side) * es, X = side * (58 + v.ex) * v.fw + T * 20, Y = v.ey + 2 + v.nod * 13;
  push(X, Y, side * (-0.1 - 0.2 * v.et), side * fs, es); const pr = (u, q) => pow(max(0, 1 - pow(abs(u), q)), 0.8), ly = (u) => low * 13 * pr(u, 2) + 5 - u * 4, uy = (u, k) => lerp(ly(u), -37 * pr(u * 0.96 + 0.02, 2.9 - wide * 0.6) - u * 2 + 2, k);
  const cr = max(0.92, e + 0.2), LT = (u) => uy(u, cr) - 6 - 6 * (u + 1) * (1 - wide * 0.6);
  loop([[-W - 4, 8, 1], ...U.slice(1, -1).map((u) => [u * (W + 4) + 2, LT(u)]), [W + 20 - wide * 10, -22, 1], [W + 4, 2], ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.lid, 0); brush([[-22, LT(-0.5) + 6], [4, LT(0.1) + 4], [32, LT(0.7) + 5], [W + 10, -17]], 7, p.lidH, 0.1, 0);
  if (e > 0.07) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; const w = loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 1.6, 6); clip(w); push(clamp(v.gx, -1.2, 1.2) * 18 * side - v.cr * 22 + 1, clamp(v.gy, -1.1, 1.1) * 11 - 5 + (1 - min(1, e)) * 11, 0, side, 1); const r = 25 * v.ir;
    dot(0, 0, r, r, p.ink); dot(0, 0, r * 0.88, r * 0.88, p.iris); dot(0, r * 0.4, r * 0.66, r * 0.42, p.irisH); if (v.heart > 0.3) { heart(0, 1, r / 17 * (1 + 0.1 * sin(t * 8)), p.rose); dot(-6, -6, 4, 3, '#fff'); } else { dot(0, 0, 12 * v.pu, 12.6 * v.pu, p.ink); dot(-r * 0.34, -r * 0.16, r * 0.25, r * 0.23, '#fff'); dot(r * 0.4, r * 0.42, r * 0.12, r * 0.12, '#fff'); } pop();
    loop([...U.map((u) => [u * 52, uy(u, e) - 12]), ...U.slice().reverse().map((u) => [u * 52, uy(u, e) + 7])], 'rgba(43,16,48,.34)', 0); if (v.tear > 0.3) loop([[-34, 30], [-26, ly(-0.6) - 2], [0, ly(0) - 6 - 2 * sin(t * 5)], [26, ly(0.6) - 3], [34, 30]], p.tear, 0); unclip();
  }
  brush([[-W - 4, uy(-1, e) + 4, 0.3], ...[-0.74, -0.36, 0.05, 0.45, 0.8].map((u, i) => [u * (W + 1), uy(u, e) - 2, 0.75 + i * 0.12]), [W + 9, uy(0.97, e) - 2, 1], [W + 27, uy(1, e) - 13 + wide * 4, 0.12]], 15, p.ink, 0.4, 0.1);
  for (const [u, dx, dy] of [[0.5, 12, -15], [0.82, 17, -12]]) brush([[u * W - 4, uy(u, e) - 3], [u * W + dx * 0.6, uy(u, e) + dy * 0.6], [u * W + dx * 1.2, uy(u, e) + dy * 1.4]], 8, p.ink, 0.95, 0, 3);
  if (e > 0.1) brush([[W + 4, uy(1, e) + 2], [W * 0.6, ly(0.6) + 2], [0, ly(0) + 2.5], [-W * 0.5, ly(-0.5) + 1]], 5, p.ink, 0.8, 0); if (low > 1.05 && e > 0.1) brush([[-20, ly(-0.4) + 9], [4, ly(0.1) + 11], [26, ly(0.6) + 8]], 3.6, p.skinS); pop();
  brow(s, side, X, Y, e); tears(s, side, X, Y);
}
/** Thick and expensive. The far one has a scar through it, from a ladder match. */
function brow(s, side, X, Y, e) {
  const { v, p } = s, bh = side < 0 ? v.bhL : v.bhR, a = v.ba + (side < 0 ? v.baL : v.baR), c = v.bc; push(X, Y - 52 - bh * 20 - max(0, e - 0.9) * 22, 0, side, 1);
  const P = [[-36, 4 + a * 24, 0.95], [-14, -3 + a * 10 - c * 2, 1.2], [14, -9 - c * 6 - a * 2, 1.1], [38, -7 - a * 6 - c * 6, 0.78], [62, 12 - a * 10 + c * 3, 0.22]]; brush(P, 16, p.hairD, 0.6, 0.02); if (side > 0) { brush([[20, 8], [26, -10], [34, -28]], 6, p.skin, 0.9, 0.9, 3); } pop();
}
const UM = [-1, -0.72, -0.4, -0.16, 0, 0.16, 0.4, 0.72, 1], TOP = [0, 0.62, 1.04, 1.2, 0.98, 1.2, 1.04, 0.62, 0];
export function mouth(s) {
  const { v, p, t } = s, w = 41 * v.mw, o = v.mo * 44, c = v.mc * 14, sk = v.ms * 15, lp = v.lp, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.35 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.32 * pf(u), bt = (u) => cy(u) + o * 0.8 * pf(u);
  push(v.mx + v.turn * 15, 101 + v.my + v.jaw * 22 + v.nod * 9, v.mr, 1); const ut = 13.5 * lp, lt = 20 * lp, bot = UM.slice(1, -1).reverse().map((u) => [u * w, bt(u) + lt * pow(1 - u * u, 0.5)]), top = UM.map((u, i) => [u * (w + 4), tp(u) - ut * TOP[i]]); top[0][2] = top[8][2] = top[4][2] = 1;
  loop([...top, ...bot], p.lip, 3.4, 5); loop([[-w, tp(-1) + 1, 1], ...UM.slice(1, -1).map((u, i) => [u * w, tp(u) - ut * TOP[i + 1] * 0.2]), [w, tp(1) + 1, 1], [w * 0.5, bt(0.5) + 3], [0, bt(0) + 3], [-w * 0.5, bt(-0.5) + 3]], p.lipS, 0, 4);
  if (o > 2.5) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[8][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 1.8, 5)); if (v.to < 1) { const y = bt(0) - o * 0.22 - v.to * 8; loop([[-w * 0.7, bt(0) + 20], [-w * 0.5, y + 4], [0, y - 4], [w * 0.5, y + 4], [w * 0.7, bt(0) + 20]], p.lipH, 2.6); }
    const th = v.te * 14 + v.gr * o * 0.62, ed = (u) => tp(u) + th * (0.5 + 0.5 * sqrt(1 - u * u * 0.98)); if (v.te > 0.05) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, ed(u)])], '#fffdf6', 1.8, 4);
    if (v.gr > 0.3) { loop([...UM.map((u) => [u * w * 1.1, ed(u) + 2]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], '#fffdf6', 1.8, 4); for (let i = -3; i < 5; i++) { const x = (i - 0.5) / 4 * w; brush([[x, tp(0) - 18], [x, lerp(tp(0), bt(0), 0.5)], [x, bt(0) + 14]], 2.8, p.ink, 0.9, 0.9, 3); } } unclip();
  } else brush([[-w - 5, tp(-1) - 2, 0.5], [-w * 0.5, tp(-0.5) + 1, 1], [-w * 0.14, cy(0) + 2, 0.9], [0, cy(0), 0.8], [w * 0.14, cy(0.14) + 2, 0.9], [w * 0.5, tp(0.5) + 1, 1], [w + 8, tp(1) - 4, 0.7]], 5, p.ink, 0.5, 0.4);
  if (v.ms > 0.3) brush([[w + 10, tp(1) - 16], [w + 17, tp(1) - 4], [w + 12, tp(1) + 8]], 5, p.fold, 0.1, 0.1, 3); // the dimple that closes the sale
  brush([[-w * 0.46, bt(-0.4) + lt * 0.5], [-w * 0.1, bt(0) + lt * 0.56]], 7, p.lipH, 0.7, 0.4, 3); dot(w * 0.14, bt(0) + lt * 0.54, 3, 2.6, p.lipH); dot(-w * 0.2, tp(-0.2) - ut * 0.66, 4, 2, p.lipH, 0, -0.3); brush([[-12, bt(0) + lt + 7], [2, bt(0) + lt + 10], [16, bt(0) + lt + 7]], 4, p.skinS, 0.2, 0.2, 3); pop();
}
function nose(s) {
  const { v, p } = s, x = v.turn * 26, y = 50 + v.nod * 14 + v.jaw * 4; loop([[x + 4, y - 34, 1], [x + 14, y - 8], [x + 21, y + 1], [x + 6, y + 9], [x - 6, y + 4], [x + 6, y - 5]], p.skinS, 0); brush([[x - 18, y], [x - 12, y + 7], [x - 4, y + 5]], 5, p.ink, 0.3, 0.1, 4); brush([[x, y + 9], [x + 9, y + 8], [x + 20, y + 5], [x + 20, y - 4]], 5.4, p.ink, 0.2, 0.1, 4); dot(x - 2, y - 7, 4.4, 5.4, p.skinH);
}
export function features(s) {
  const { v, p } = s, T = v.turn; nose(s); dot(T * 14 + 63, 74 + v.jaw * 16, 4, 4, p.ink); mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); vein(s, 74, -78, p.spot); sweat(s);
}
