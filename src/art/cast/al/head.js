// AL'S FACE: long and square, a jaw you could sign a contract on, lids at half mast, brows like two straight lines in a ledger.
// Black hair combed back flat, and one curl over the brow that will not lie down: a single noodle, cooked exactly right.
// Eyes near y 0, chin near y 176, half width near 94.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart } from '../kit/parts.js';

const { sin, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 110 ? 12 : 0); };
export function contour(v) {
  const J = v.jaw, k = v.cheek * 14, R = [[64, -150], [90, -110], [96, -50], [96, 10], [98 + k, 70 + J * 10], [92 + k, 122 + J * 34], [66, 160 + J * 64], [30, 176 + J * 86]];
  return [[0, -162], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 16, 180 + J * 92], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])];
}
export function ear(s, q) { const { v, p } = s, x = q * 94 * v.fw - v.turn * 12; push(x, 14, q * 0.1, q, 1); loop([[-6, -28, 1], [12, -38], [26, -24], [28, 8], [16, 36], [-4, 40, 1]], p.skin, 5); loop([[4, -18], [14, -26], [20, -10], [16, 12], [8, 22]], p.skinS, 0); pop(); }
/** Slicked back: a dark helmet of hair with comb lines and one cold shine, and the noodle curl springing out of the parting. */
export function hair(s) {
  const { v, p, t, b1 } = s, e = v.hair;
  loop([[-100, 0], [-108, -84], [-76, -150], [-10, -176 - e * 10], [64, -168 - e * 8], [104, -116], [100, -10], [92, -40], [86, -106], [40, -128], [-30, -126], [-82, -96], [-92, -6]], p.hair, 5.6, 6);
  loop([[40, -128], [86, -106], [92, -40], [100, -10], [104, -116], [64, -166]], p.hairS, 0, 5);
  for (const [a, b, c2] of [[[-84, -50], [-70, -130], [-10, -162]], [[-56, -112], [-20, -150], [40, -156]], [[-10, -128], [40, -148], [90, -110]]]) brush([a, b, c2], 4, p.hairH, 0.3, 0.2, 5); // comb lines
  brush([[-60, -150], [-20, -166], [20, -166]], 8, p.hairH, 0.4, 0.6, 4); // the shine
  for (const q of [-1, 1]) brush([[q * 92, -30], [q * 96, 14], [q * 90, 40]], 9, p.hair, 0.1, 0.6, 3); // sideburns, trimmed to the millimetre
  // The curl: one noodle, firm to the bite. It springs when he is surprised and it is never, ever combed down.
  const sw = sin(t * 1.6) * 0.08 + b1.x * 0.002, up = 1 + e * 0.45; push(6 + b1.x * 0.15, -158 + b1.y * 0.15, sw + e * 0.35, up, up);
  const N = [[-14, 6], [-6, -18], [14, -30], [36, -22], [40, 0], [26, 14], [8, 8], [8, -6], [22, -8]]; // out of the parting, up, over and round once: a noodle, not a letter
  brush(N, 20, p.ink, 0.7, 0.55, 5); brush(N, 12.5, p.noodle, 0.7, 0.55, 5); brush(N.slice(1, 4).map(([x, y]) => [x, y + 3]), 3.4, p.noodleS, 0.5, 0.5, 3); brush(N.slice(1, 4).map(([x, y]) => [x - 1, y - 3]), 3.4, '#fff6d0', 0.5, 0.5, 3); pop();
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 164 + J * 80], [62, 124 + J * 40], [72, 70], [74, 20], [80, -40]], p.skinS, 0, 5);
  fade(0.4, () => loop([[-80 + T * 10, 96 + J * 20], [-60, 150 + J * 60], [-24, 172 + J * 84], [24 + T * 20, 172 + J * 84], [62 + T * 10, 150 + J * 60], [82 + T * 10, 96 + J * 20], [52, 128 + J * 40], [0, 140 + J * 50], [-52, 128 + J * 40]], p.stubble, 0, 6)); // five o'clock, exactly
  for (const q of [-1, 1]) { brush([[q * 70 + T * 14, 30], [q * 74 + T * 14, 70]], 3.4, p.fold, 0.2, 0.2, 3); if (v.bl > 0.1) fade(min(0.5, 0.1 + v.bl * 0.24), () => dot(q * 64 + T * 12, 62 + J * 10, 22 + v.bl * 5, 11 + v.bl * 4, p.spot)); } // cheekbones
  brush([[-14 + T * 30, 166 + J * 84], [0 + T * 30, 172 + J * 86], [14 + T * 30, 166 + J * 84]], 3, p.fold, 0.2, 0.2, 3); // the cleft
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Narrow, level eyes under heavy lids: he has seen your offer and he has seen better. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 31, X = side * (44 + max(0, es - 1) * 10) * v.fw + T * 22, Y = v.ey + v.nod * 12;
  push(X, Y, side * -0.04, side * (1 - 0.15 * T * side) * es, es); const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 10, ly = (u) => lerp(26, 6, clamp(low * 0.5)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -32 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 15 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 12, clamp(v.gy, -1.1, 1.1) * 9 + clamp(1 - e) * 8, 0, side, 1);
    dot(0, 0, r * 1.06, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.6, r * 0.45, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 12, p.heart, 2); else { dot(0, 0, 7.5 * v.pu, 8 * v.pu, p.ink); dot(-r * 0.38, -r * 0.4, r * 0.32, r * 0.28, '#fff'); } pop();
    loop([...U.map((u) => [u * 40, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 40, uy(u, e) + 5])], 'rgba(43,16,48,.2)', 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; loop([[-W - 6, top(-1) + 2], ...[-0.8, -0.4, 0, 0.4, 0.8].map((u) => [u * (W + 2), top(u) - 6 - 3 * pr(u)]), [W + 6, top(1) + 2], ...[0.8, 0.4, 0, -0.4, -0.8].map((u) => [u * W, top(u)])], p.lidS, 0, 4);
  brush([[-W - 4, top(-1) + 3, 0.6], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 8, top(1) + 1, 0.8]], 7.5, p.ink, 0.4, 0.3); brush([[W * 0.8, ly(0.8) + 2], [0, ly(0) + 3], [-W * 0.8, ly(-0.8) + 2]], 3, p.fold, 0.3, 0.3); pop(); tears(s, side, X, Y);
}
/** Thick, black and straight, like the line under a total. */
export function brow(s, side) {
  const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 46 * v.fw + v.turn * 22, v.ey - 46 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (a * -0.4), side, 1);
  loop([[-32, 6], [-30, -8], [-4, -14], [26, -12], [42, -4, 1], [40, 6, 1], [16, 4], [-10, 8]], p.hair, 4, 5); brush([[-22, -6], [24, -8]], 3, p.hairH, 0.3, 0.3, 2); pop();
}
const UM = [-1, -0.7, -0.36, -0.12, 0.12, 0.36, 0.7, 1];
/** A thin, firm mouth. The smirk lives in the left corner and only comes out for a good deal. */
export function mouth(s) {
  const { v, p, t } = s, w = 28 * v.mw, o = v.mo * 38, c = v.mc * 9, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.4 - v.ms * 7 * u + v.wob * sin(u * 8 + t * 17) * 3, tp = (u) => cy(u) - 2, bt = (u) => cy(u) + o * pf(u);
  push(v.turn * 30 + 6 + v.mx, 112 + v.my + v.jaw * 26 + v.nod * 10, v.mr);
  if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4, 6)); loop([[-w * 0.7, bt(0) + 16], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 16]], p.lip, 2.4); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 8 + v.gr * o * 0.4])], p.white, 2.2, 4); unclip(); }
  else { brush(UM.map((u) => [u * w, cy(u)]), 4.6, p.ink, 0.5, 0.5, 4); if (v.gr > 0.5) loop([...UM.map((u) => [u * w * 0.8, cy(u) - 3]), ...UM.slice().reverse().map((u) => [u * w * 0.8, cy(u) + 5])], p.white, 2.4, 4); }
  brush([[-w * 0.5, cy(0) + 12], [w * 0.4, cy(0) + 12]], 5, p.lip, 0.5, 0.5, 3); pop(); // the lower lip, just
}
export function nose(s) {
  const { v, p } = s, x = v.turn * 36 + 4, y = 46 + v.nod * 13; loop([[x - 8, y - 48], [x + 2, y - 50], [x + 12, y - 12], [x + 22, y + 14], [x + 20, y + 24, 1], [x + 8, y + 28], [x - 4, y + 22], [x - 16, y + 24], [x - 18, y + 14], [x - 8, y + 2]], p.skin, 4.4, 5);
  loop([[x + 10, y - 10], [x + 20, y + 14], [x + 18, y + 22], [x + 8, y + 24]], p.skinS, 0, 4); brush([[x - 14, y + 10], [x - 6, y + 18], [x + 2, y + 18]], 3.6, p.fold, 0.2, 0.3, 3); brush([[x - 2, y - 40], [x + 6, y - 8]], 5, p.skinH, 0.2, 0.2, 3);
}
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 66, -84, s.p.spot); sweat(s, [[-104, -40], [106, -20], [98, 4]]); }
