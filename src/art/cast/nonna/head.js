// NONNA MAGMA'S FACE: round as a loaf, cheeks you could warm your hands on, eyes made enormous by her glasses, and on top a silver bun that is, plainly, a volcano.
// Eyes near y 0, chin near y 150, half width near 118. v.erupt: the bun smokes from 0.2, glows from 0.5, and goes off at 1.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 100 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 18 + max(0, v.mw - 1) * 10, R = [[76, -112], [108, -66], [116, -4], [124 + k, 50 + J * 10], [116 + k, 100 + J * 34], [84, 136 + J * 60], [40, 152 + J * 80]]; return [[0, -118], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 158 + J * 88], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
/** The volcano: a cone of silver hair, a crater that glows, and what comes out of it when she is told the pasta is from a packet. */
export function bun(s) {
  const { v, p, t, b1, b2 } = s, e = clamp(v.erupt, 0, 1.6), X = b1.x * 0.15 + b2.x * 0.2, Y = b1.y * 0.2; push(8 + X, -150 + Y - v.hair * 20);
  loop([[-124, 50], [-112, -4], [-76, -60], [-46, -96], [46, -96], [76, -60], [112, -4], [124, 50]], p.hair, 6, 6); loop([[40, -94], [72, -58], [108, -2], [120, 46], [60, 50], [56, -40]], p.hairS, 0, 4); for (const [a, b, c2] of [[[-96, 30], [-80, -20], [-44, -80]], [[-40, 40], [-30, -20], [-14, -86]], [[30, 40], [30, -20], [22, -86]], [[90, 30], [70, -20], [44, -80]]]) brush([a, b, c2], 7, p.hairH, 0.2, 0.2, 4);
  dot(0, -100, 42, 12, p.lavaS, 4.6); fade(0.5 + min(0.5, e), () => dot(0, -102, 34, 8, p.lava)); if (e > 0.4) { for (const [x, l] of [[-24, 40], [10, 66], [30, 30]]) tube([[x, -98, 8], [x * 1.2, -98 + l * min(1, e) * 0.6, 7], [x * 1.3, -98 + l * min(1, e), 5]], p.lava, 3.6, 4); }
  for (let i = 0; i < 3; i++) { const u = (t * (0.4 + e * 0.6) + i / 3) % 1, r = 12 + u * 30; if (e > 0.15) fade((1 - u) * min(1, e * 2), () => dot(sin(i * 2 + t) * 12 + u * 30, -120 - u * 120, r, r * 0.8, e > 0.9 && u < 0.3 ? p.lava : p.smoke, 3.4)); }
  if (e > 0.9) for (let i = 0; i < 5; i++) { const u = (t * 1.2 + i / 5) % 1, a = -1.6 + (i - 2) * 0.35; dot(cos(a) * u * 220, -110 + sin(a) * u * 200 + u * u * 160, 10 * (1 - u * 0.5), 10 * (1 - u * 0.5), p.lava, 3); } pop();
}
/** The headscarf, red with white spots, knotted under the bun. */
export function scarf(s) { const { v, p, t } = s; loop([[-130, 30], [-128, -60], [-90, -120], [0, -140], [90, -120], [128, -60], [130, 30], [112, 40], [104, -40], [60, -96], [0, -110], [-60, -96], [-104, -40], [-112, 40]], p.scarf, 5.6, 6); loop([[60, -110], [100, -100], [126, -50], [128, 30], [112, 36], [104, -40]], p.scarfS, 0, 4); for (const [x, y] of [[-100, -60], [-60, -106], [0, -124], [60, -108], [104, -64], [-118, 0], [118, 0]]) dot(x, y, 7, 6, p.white); }
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]); loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 140 + J * 78], [80, 100 + J * 36], [92, 40], [88, -30]], p.skinS, 0, 5);
  for (const q of [-1, 1]) { const x = q * 78 + T * 14, y = 64 + J * 14; fade(min(0.85, 0.4 + v.bl * 0.25), () => dot(x, y, 30 + v.bl * 6, 18 + v.bl * 5, p.spot)); dot(x - 8, y - 6, 8, 5, p.skinH); brush([[q * 60 + T * 14, 96 + J * 30], [q * 74 + T * 14, 120 + J * 50]], 4, p.fold, 0.2, 0.2, 3); }
  for (const q of [-1, 1]) brush([[q * 96 + T * 10, -20], [q * 108 + T * 10, -8]], 3.4, p.fold, 0.2, 0.2, 2); dot(tw(v, 72, 110), 110 + J * 40, 6, 6, p.mole); // the mole she calls a beauty spot and you will too
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Eyes behind thick round lenses: huge, warm, and they miss nothing on your plate. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = (L ? v.esL : v.esR) * 1.08, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 38, X = side * (54 + max(0, es - 1) * 10) * v.fw + T * 24, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 16, ly = (u) => lerp(34, 6, clamp(low * 0.5, 0.25, 1)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -44 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 24 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 14, clamp(v.gy, -1.1, 1.1) * 12 + clamp(1 - e) * 10, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 4, 0.8); } else if (v.star > 0.4) { dot(0, 0, r * 1.1, r * 1.1, p.iris); starShape(0, 1, r, p.irisH, 2.6, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.04, r * 1.08, p.ink); dot(0, 0, r * 0.9, r * 0.94, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.48, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13, p.heart, 2.4); else { dot(0, 0, 11 * v.pu, 12 * v.pu, p.ink); dot(-r * 0.36, -r * 0.42, r * 0.32, r * 0.28, '#fff'); } } pop(); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1), 0.9], [W + 12, top(1) - 6, 0.3]], 8, p.ink, 0.5, 0.1); for (const u of [0.4, 0.75]) brush([[u * W, top(u) - 2], [u * W + 6, top(u) - 12]], 4, p.ink, 0.9, 0.05, 2); brush([[W * 0.8, ly(0.8) + 10], [0, ly(0) + 12], [-W * 0.7, ly(-0.7) + 10]], 3, p.fold, 0.3, 0.3); pop(); tears(s, side, X, Y + 10);
}
/** The glasses: round, gold, thick. She pushes them up her nose to make a point. */
export function glasses(s) { const { v, p } = s, T = v.turn, y = v.ey + v.nod * 12 + 4 - v.hat * 30; for (const q of [-1, 1]) { const x = q * 56 * v.fw + T * 24, r = 50 * (q < 0 ? v.esL : v.esR) * 1.04; fade(0.18, () => dot(x, y, r, r, '#e8f6ff')); tube(Array.from({ length: 17 }, (_, i) => { const g = i / 16 * Math.PI * 2; return [x + cos(g) * r, y + sin(g) * r, 4.6]; }), p.gold, 3.6, 3); brush([[x - r * 0.6, y - r * 0.4], [x - r * 0.3, y - r * 0.7]], 6, '#fff', 0.5, 0.5, 2); } brush([[-8 + T * 24, y - 6], [T * 24 + 2, y - 12], [10 + T * 24, y - 6]], 5, p.gold, 0.8, 0.8, 3); }
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 56 * v.fw + v.turn * 24, v.ey - 70 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.06 + a * -0.42), side, 1); loop([[-30, 6], [-18, -10], [12, -14], [38, -4, 1], [12, -2], [-16, 8]], p.hairS, 4, 5); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
export function mouth(s) {
  const { v, p, t } = s, w = 38 * v.mw, o = v.mo * 42, c = v.mc * 14, sk = v.ms * 12, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u), lp = 5 * v.lp;
  push(v.mx + v.turn * 22 + 4, 104 + v.my + v.jaw * 22 + v.nod * 9, v.mr);
  if (o > 2.5) { loop([...UM.map((u) => [u * (w + 5), tp(u) - lp * pf(u) - 2]), ...UM.slice().reverse().map((u) => [u * (w + 5) * v.mb, bt(u) + lp * 1.2 * pf(u) + 2])], p.lip, 4.2, 6); const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 0, 6)); loop([[-w * 0.7, bt(0) + 20], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 20]], p.tongue, 2.4); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 9 + v.gr * o * 0.4])], p.white, 2.2, 4); unclip(); }
  else if (v.lp > 1.6) { const k = v.lp / 2; loop([[-18, -2, 1], [-12, -14 * k], [0, -10 * k], [12, -14 * k], [20, -2, 1], [12, 14 * k], [-12, 14 * k]], p.lip, 4); brush([[-14, 0], [16, 0]], 3, p.ink, 0.6, 0.6, 2); } // the kiss
  else { loop([...UM.map((u) => [u * w, cy(u) - lp * pf(u) - 2]), ...UM.slice().reverse().map((u) => [u * w, cy(u) + lp * 1.3 * pf(u) + 2])], p.lip, 4, 6); brush(UM.map((u) => [u * w * 0.98, cy(u)]), 3.4, p.ink, 0.3, 0.3); }
  brush([[-14, 46 + max(0, bt(0))], [14, 46 + max(0, bt(0))]], 4, p.skinS, 0.2, 0.2, 2); pop();
}
export function nose(s) { const { v, p } = s, x = v.turn * 32 + 6, y = 50 + v.nod * 13; loop([[x - 20, y + 6], [x - 14, y - 14], [x, y - 26], [x + 16, y - 12], [x + 22, y + 8], [x + 6, y + 18], [x - 10, y + 18]], p.skin, 4.4, 5); loop([[x + 10, y - 10], [x + 20, y + 8], [x + 6, y + 16], [x + 4, y + 2]], p.skinS, 0, 4); dot(x - 6, y - 8, 5, 4, p.skinH); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); glasses(s); vein(s, 80, -70, s.p.lava); sweat(s, [[-126, -30], [130, -10], [118, 14]]); }
