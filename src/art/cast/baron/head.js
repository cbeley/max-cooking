// BARON'S FACE: long, kind and tired. Lids like velvet curtains, a nose built for looking down, and a silver moustache that does all his smiling for him.
// Eyes near y 0, chin near y 176, half width near 92. The monocle lives on his right eye and leaves when he is surprised.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 110 ? 12 : 0); };
export function contour(v) {
  const J = v.jaw, k = v.cheek * 14, R = [[60, -150], [88, -112], [96, -50], [94, 10], [96 + k, 62 + J * 10], [88 + k, 110 + J * 30], [70, 150 + J * 60], [36, 174 + J * 84]];
  return [[0, -160], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 16, 182 + J * 92], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])];
}
export function ear(s, q) { const { v, p } = s, x = q * 92 * v.fw - v.turn * 12; push(x, 20, q * 0.1, q, 1); loop([[-6, -30, 1], [12, -40], [28, -26], [30, 10], [18, 40], [-4, 44, 1]], p.skin, 5); loop([[4, -20], [16, -28], [22, -12], [18, 14], [8, 24]], p.skinS, 0); pop(); }
/** Silver, combed flat with something close to love, and one curl that will not lie down however often he tells it. */
export function hair(s) {
  const { v, p, t, b1 } = s, e = v.hair; loop([[-100, 10], [-110, -80], [-80, -150], [-10, -180 - e * 20], [70, -170 - e * 14], [108, -110], [102, -20], [92, -50], [80, -112], [30, -120], [-40, -112], [-84, -70], [-92, 0]], p.hair, 5.6, 6);
  loop([[30, -122], [84, -116], [96, -60], [102, -20], [108, -110], [70, -166]], p.hairS, 0, 5); for (const [a, b, c2] of [[[-84, -60], [-60, -140], [0, -168]], [[-40, -110], [0, -150], [60, -158]], [[10, -122], [60, -140], [96, -100]]]) brush([a, b, c2], 6, p.hairH, 0.3, 0.1, 5);
  brush([[-30, -118], [-6, -124], [10, -150 - e * 30]], 6, p.hairS, 0.1, 0.1, 4); push(-26 + b1.x * 0.2, -176 - e * 26 + b1.y * 0.2, 0.4 + sin(t * 1.4) * 0.12 + e * 0.6); brush([[0, 0], [10, -20], [28, -24], [34, -10], [22, -4]], 9, p.hair, 0.8, 0.3, 4); pop(); // the curl
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]);
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 160 + J * 80], [60, 116 + J * 40], [70, 70], [74, 20], [80, -40]], p.skinS, 0, 5);
  for (const q of [-1, 1]) { brush([[q * 58 + T * 14, 104 + J * 30], [q * 66 + T * 14, 130 + J * 50], [q * 56 + T * 14, 150 + J * 64]], 4, p.fold, 0.1, 0.1, 3); if (v.bl > 0.1) fade(min(0.55, 0.14 + v.bl * 0.24), () => dot(q * 64 + T * 12, 58 + J * 10, 22 + v.bl * 5, 12 + v.bl * 4, p.spot)); } // jowls of distinction
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Round eyes under heavy lids. One of them is always a little open. Nobody but Bandit has noticed. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 32, X = side * (44 + max(0, es - 1) * 10) * v.fw + T * 22, Y = v.ey + v.nod * 12;
  push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es); const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 12, ly = (u) => lerp(30, 6, clamp(low * 0.5)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -36 * pr(u), min(k, 1.15));
  loop([...U.map((u) => [u * (W + 4), -42 * pr(u) - 2]), ...U.slice(1, -1).reverse().map((u) => [u * (W + 4), ly(u) + 2])], p.lid, 0, 5); // the velvet curtain
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 16 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 12, clamp(v.gy, -1.1, 1.1) * 10 + clamp(1 - e) * 9, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r * 1.3, r * 1.3, p.white); swirl(t, p.ink, 3.6, 0.6); } else if (v.star > 0.4) { dot(0, 0, r * 1.2, r * 1.2, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2.4); } else { dot(0, 0, r * 1.06, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.6, r * 0.45, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 12, p.heart, 2); else { dot(0, 0, 8 * v.pu, 8.5 * v.pu, p.ink); dot(-r * 0.38, -r * 0.4, r * 0.32, r * 0.28, '#fff'); } } pop();
    loop([...U.map((u) => [u * 40, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 40, uy(u, e) + 6])], 'rgba(43,16,48,.22)', 0); if (v.tear > 0.3) loop([[-30, 40], [-22, ly(-0.6) - 4], [0, ly(0) - 6 - 2 * sin(t * 5)], [22, ly(0.6) - 4], [30, 40]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; loop([[-W - 8, top(-1) + 2], ...[-0.8, -0.4, 0, 0.4, 0.8].map((u) => [u * (W + 2), top(u) - 7 - 4 * pr(u)]), [W + 8, top(1) + 2], ...[0.8, 0.4, 0, -0.4, -0.8].map((u) => [u * W, top(u)])], p.lidS, 0, 4); // the curtain's fold
  brush([[-W - 4, top(-1) + 3, 0.6], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1) + 3, 0.6]], 7.5, p.ink, 0.4, 0.4); brush([[W * 0.8, ly(0.8) + 2], [0, ly(0) + 3], [-W * 0.8, ly(-0.8) + 2]], 3, p.fold, 0.3, 0.3); brush([[-W * 0.6, ly(-0.6) + 12], [W * 0.5, ly(0.5) + 12]], 3, p.fold, 0.2, 0.2, 3); pop(); tears(s, side, X, Y);
}
/** The monocle. When he is surprised it leaves first and he follows. */
export function monocle(s) {
  const { v, p, t } = s, k = clamp(v.mono), X = 44 * v.fw + v.turn * 22 + k * 70, Y = v.ey + v.nod * 12 - k * 150 + k * k * 60, a = k * 5 + sin(t * 3) * 0.04 * k, r = 40 * max(v.esR, 0.9);
  tube([[80 + v.turn * 10, 80, 2], [X + 34, Y + 70, 2.4], [X + 30 * cos(a), Y + 34, 2]], p.gold, 2.2, 4); push(X, Y + 2, a, 1, 1 - k * 0.5); fade(0.25, () => dot(0, 0, r, r, '#e8f6ff')); dot(0, 0, r, r, 0, 0); tube(Array.from({ length: 17 }, (_, i) => { const g = i / 16 * Math.PI * 2; return [cos(g) * r, sin(g) * r, 4.4]; }), p.gold, 3.6, 3); brush([[-r * 0.6, -r * 0.5], [-r * 0.2, -r * 0.8]], 5, '#fff', 0.6, 0.6, 3); pop();
}
export function brow(s, side) {
  const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 46 * v.fw + v.turn * 22, v.ey - 62 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.06 + a * -0.4), side, 1);
  loop([[-30, 6], [-26, -8], [-6, -16], [20, -16], [40, -6, 1], [52, 6, 1], [30, 2], [0, 6]], p.hair, 4.2, 5); for (const x of [-16, 2, 20, 36]) brush([[x, 2], [x + 8, -10]], 3, p.hairS, 0.2, 0.2, 2); pop();
}
/** The moustache: silver, waxed, curled. It smiles, droops and bristles so that his face does not have to. */
export function moustache(s) {
  const { v, p, t, b1 } = s, x0 = v.turn * 30 + 6, y0 = 84 + v.nod * 12 + v.jaw * 6, up = clamp(v.mc, -1.5, 2), br = v.gr * 0.6 + v.shake * 0.4, w = 1 + max(0, v.mw - 1) * 0.3;
  push(x0, y0, v.ms * 0.12, 1.25, 1.2); for (const q of [-1, 1]) { const end = [q * 92 * w, -10 - up * 26 + (q > 0 ? -v.ms * 20 : 0)], sw = sin(t * 2 + q) * 2 + b1.x * 0.05; loop([[0, -14], [q * 30, -18], [q * 64 * w, -10 - up * 8], [end[0] + q * 8, end[1] - 4 + sw], [end[0] - q * 4, end[1] - 22 - up * 4 + sw, 1], [end[0] - q * 16, end[1] - 6 + sw], [q * 60 * w, 8 - up * 6], [q * 28, 16 + br * 6], [0, 10]], p.hair, 4.6, 6);
    brush([[q * 10, -8], [q * 40, -8], [q * 70 * w, -8 - up * 10]], 6, p.hairH, 0.2, 0.1, 4); brush([[q * 20, 10], [q * 50, 4 - up * 4]], 6, p.hairS, 0.2, 0.2, 3); if (br > 0.2) for (let i = 0; i < 4; i++) brush([[q * (20 + i * 14), 10], [q * (22 + i * 14), 18 + br * 10]], 3, p.hair, 0.8, 0.1, 2); } pop();
}
const UM = [-1, -0.7, -0.36, -0.12, 0.12, 0.36, 0.7, 1];
export function mouth(s) {
  const { v, p, t } = s, w = 30 * v.mw, o = v.mo * 40, c = v.mc * 10, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.4 + v.wob * sin(u * 8 + t * 17) * 4, tp = (u) => cy(u) - 2, bt = (u) => cy(u) + o * pf(u);
  push(v.turn * 30 + 6 + v.mx, 104 + v.my + v.jaw * 26 + v.nod * 10, v.mr); if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4, 6)); loop([[-w * 0.7, bt(0) + 16], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 16]], p.lip, 2.4); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 8 + v.gr * o * 0.4])], p.white, 2.2, 4); unclip(); } else brush([[-w * 0.6, cy(-0.6) + 2], [0, cy(0) + 4], [w * 0.6, cy(0.6) + 2]], 4, p.fold, 0.3, 0.3, 3);
  brush([[-w * 0.4, max(bt(0), 6) + 22], [w * 0.4, max(bt(0), 6) + 22]], 4, p.skinS, 0.2, 0.2, 3); pop(); // the chin under the dignity
}
export function nose(s) {
  const { v, p } = s, x = v.turn * 36 + 4, y = 40 + v.nod * 13; loop([[x - 12, y - 50], [x - 2, y - 52], [x + 12, y - 16], [x + 28, y + 14], [x + 26, y + 28, 1], [x + 10, y + 32], [x - 4, y + 26], [x - 18, y + 28], [x - 22, y + 16], [x - 10, y + 4]], p.skin, 4.4, 5);
  loop([[x + 12, y - 12], [x + 26, y + 14], [x + 24, y + 26], [x + 10, y + 28]], p.skinS, 0, 4); brush([[x - 16, y + 12], [x - 8, y + 22], [x + 2, y + 22]], 3.6, p.fold, 0.2, 0.3, 3); brush([[x - 2, y - 40], [x + 8, y - 8]], 5, p.skinH, 0.2, 0.2, 3); if (v.bl > 0.9) fade(0.5, () => dot(x + 12, y + 16, 14, 10, p.spot));
}
/** Asleep: a bubble from the nose that breathes with him, and the letter Z, three times, rising. */
export function snore(s) {
  const { v, p, t } = s, k = v.snore; if (k < 0.3) return; const x = v.turn * 36 + 30, y = 70, r = (17 + 13 * (0.5 + 0.5 * sin(t * 1.8))) * min(1, k); const x2 = x + r * 0.8, y2 = y + 20 + r * 0.3; fade(0.75, () => dot(x2, y2, r * 1.3, r * 1.3, '#d6f2ff', 3.4)); dot(x2 - r * 0.4, y2 - r * 0.5, r * 0.3, r * 0.24, '#fff');
}
export function features(s) { const T = s.v.turn; mouth(s); moustache(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); snore(s); vein(s, 66, -84, s.p.spot); sweat(s, [[-104, -40], [106, -20], [98, 4]]); }
