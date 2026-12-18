// SIR LOIN'S FACE: a jaw you could serve dinner on, a dimple in the chin, golden hair spilling out of an open helmet, blue eyes with nothing behind them but good intentions.
// The helmet: a steel dome, cheek guards, a visor that slams down, and a red plume with its own opinions. Eyes near y 0, chin near y 170, half width near 100.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 90 ? 12 : 0); };
export function contour(v) { const J = v.jaw, k = v.cheek * 14 + max(0, v.mw - 1) * 8, R = [[70, -120], [96, -70], [102, -10], [104 + k, 50 + J * 10], [100 + k, 112 + J * 30], [80, 156 + J * 56], [42, 172 + J * 80]]; return [[0, -126], ...R.map(([x, y]) => [tw(v, x, y), y]), [v.turn * 14, 176 + J * 88], ...R.slice().reverse().map(([x, y]) => [tw(v, -x, y), y])]; }
/** The plume: five red feathers on springs, which droop when he is sad and stand up for the quest. */
export function plume(s) {
  const { v, p, t, b1, b2 } = s, e = v.hair; for (let i = 0; i < 4; i++) { const a0 = -0.5 + i * 0.22 + b1.x * 0.003 + sin(t * 2 + i) * 0.04, q = []; let x = 20 + i * 8, y = -200, a = a0; for (let j = 0; j < 6; j++) { q.push([x, y, 1]); a += 0.32 - e * 0.1 + b2.x * 0.001; x += sin(a) * 42; y -= cos(a) * 42 * (1 + e * 0.1); } brush(q, 46 - i * 4, p.ink, 0.7, 0.2, 4); brush(q, 36 - i * 4, i % 2 ? p.plumeS : p.plume, 0.7, 0.2, 4); }
}
export function helmBack(s) { const { v, p } = s; loop([[-132, 80], [-140, -60], [-100, -170], [0, -206], [100, -170], [140, -60], [132, 80]], p.steel, 6, 6); loop([[60, -180], [100, -170], [140, -60], [132, 80], [100, 80], [110, -60]], p.steelS, 0, 4); brush([[-110, -60], [-96, -140], [-40, -186]], 16, p.steelH, 0.3, 0.2, 4); }
export function hair(s) {
  const { v, p, t, b1 } = s, e = v.hair, X = b1.x * 0.15; loop([[-104, 40], [-110, -60], [-70, -124], [0, -138 - e * 10], [70, -124], [110, -60], [104, 40], [92, -30], [70, -90 + e * 4], [30, -80], [0, -98], [-30, -76], [-76, -90], [-94, -20]], p.hair, 5, 6);
  for (const [a, b] of [[[-90, -50], [-60, -110]], [[-20, -90], [10, -126]], [[40, -86], [70, -116]]]) brush([a, b], 8, p.hairH, 0.3, 0.1, 3); push(-30 + X, -86, 0.3 + sin(t * 1.5) * 0.1); loop([[0, 0], [-30, 30], [-14, 60, 1], [10, 24]], p.hair, 4, 4); pop(); // the forelock, which flops heroically
}
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]); loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [40 + T * 6, 160 + J * 76], [76, 110 + J * 36], [86, 50], [84, -20]], p.skinS, 0, 5);
  for (const q of [-1, 1]) fade(min(0.8, 0.2 + v.bl * 0.26), () => dot(q * 66 + T * 12, 62 + J * 12, 24 + v.bl * 5, 13 + v.bl * 4, p.spot)); brush([[T * 18, 150 + J * 76], [T * 18 + 2, 164 + J * 80]], 4, p.fold, 0.3, 0.3, 2); // the chin dimple
}
/** The helmet front: the rim round his face and two cheek guards with rivets. The visor sits on top, or comes down. */
export function helmFront(s) {
  const { v, p } = s; for (const q of [-1, 1]) { push(q * 112 + v.turn * 6, 50); loop([[-q * 10, -100], [q * 26, -110], [q * 34, 20], [q * 20, 110], [-q * 20, 120], [-q * 14, 20]], p.steel, 5, 4); for (const y of [-60, 0, 60]) dot(q * 12, y, 6, 6, p.gold, 2.4); pop(); }
  tube([[-128, -60, 14], [-90, -142, 14], [0, -160, 14], [90, -142, 14], [128, -60, 14]], p.steel, 5, 5); brush([[-96, -136], [-30, -158]], 6, p.steelH, 0.3, 0.3, 3);
}
export function visor(s) {
  const { v, p, t } = s, k = clamp(v.visor, -0.4, 1), y = lerp(-170, 30, max(0, k)) + min(0, k) * 40; push(v.turn * 16 * max(0, k), y, 0, 1, 1 - max(0, -k) * 0.3);
  if (k > 0.5) { loop([[-120, -150], [120, -150], [126, 40], [80, 150], [0, 176], [-80, 150], [-126, 40]], p.steel, 5.6, 5); loop([[60, -150], [120, -150], [126, 40], [80, 150], [40, 160], [80, 0]], p.steelS, 0, 4); loop([[-96, -44, 1], [96, -44, 1], [96, -22, 1], [-96, -22, 1]], p.ink, 0, 2); for (const q of [-1, 1]) { fade(0.6, () => dot(q * 46, -33, 26, 14, p.glare)); dot(q * 46, -33, 10, 6, '#fff'); } for (let i = 0; i < 5; i++) brush([[-60 + i * 30, 30], [-60 + i * 30, 70]], 6, p.ink, 0.9, 0.9, 2); brush([[-100, -130], [-104, 30]], 10, p.steelH, 0.3, 0.3, 3); }
  else { loop([[-110, -30], [110, -30], [104, 10], [-104, 10]], p.steel, 5, 4); brush([[-90, -16], [90, -16]], 6, p.steelS, 0.9, 0.9, 2); } pop();
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 32, X = side * (46 + max(0, es - 1) * 10) * v.fw + T * 22, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 12, ly = (u) => lerp(30, 6, clamp(low * 0.5, 0.25, 1)) * pr(u) + 5 - arc * pr(u), uy = (u, k) => lerp(ly(u), -40 * pr(u), min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 21 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 10 * side - v.cr * 10, clamp(v.gy, -1.1, 1.1) * 9 + clamp(1 - e) * 8, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 3, 0.6); } else if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.9, r * 0.95, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.46, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13 * (1 + 0.1 * sin(t * 12)), p.heart, 2); else { dot(0, 0, 9 * v.pu, 10 * v.pu, p.ink); dot(-r * 0.36, -r * 0.42, r * 0.36, r * 0.3, '#fff'); dot(r * 0.4, r * 0.38, r * 0.15, r * 0.15, '#fff'); dot(r * 0.1, -r * 0.55, r * 0.1, r * 0.1, '#fff'); } } pop();
    loop([...U.map((u) => [u * 38, uy(u, e) - 8]), ...U.slice().reverse().map((u) => [u * 38, uy(u, e) + 5])], 'rgba(43,16,48,.2)', 0); if (v.tear > 0.3) loop([[-28, 40], [-20, ly(-0.6) - 4], [0, ly(0) - 6 - 2 * sin(t * 5)], [20, ly(0.6) - 4], [28, 40]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1) - 1, 1], [W + 14, top(1) - 8, 0.3]], 9, p.ink, 0.5, 0.05);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 6, 1.1);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 48 * v.fw + v.turn * 22, v.ey - 62 - bh * 16 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.42), side, 1); loop([[-32, 8], [-26, -10], [6, -16], [36, -8], [44, 6, 1], [10, 2], [-14, 8]], p.brow, 4.2, 5); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** A big square heroic grin, all teeth. Even his sad face is sort of handsome. */
export function mouth(s) {
  const { v, p, t } = s, w = 44 * v.mw, o = v.mo * 44, c = v.mc * 14, sk = v.ms * 12, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 4, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u);
  push(v.mx + v.turn * 24 + 4, 108 + v.my + v.jaw * 24 + v.nod * 9, v.mr);
  if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4.4, 6)); loop([[-w * 0.7, bt(0) + 18], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 18]], p.tongue, 2.2); if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 10 + v.gr * o * 0.4])], p.white, 2, 4); if (v.gr > 0.3) loop([...UM.map((u) => [u * w * 1.1, bt(u) - 8 - v.gr * o * 0.3]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], p.white, 2, 4); unclip(); }
  else { if (v.mc > 0.6 && v.te > 0.5) { loop([...UM.map((u) => [u * w, cy(u) - 2]), ...UM.slice().reverse().map((u) => [u * w * 0.9, cy(u) + 10 * pf(u)])], p.white, 3.6, 5); } else brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.7 : 1]), 6, p.ink, 0.5, 0.5); }
  pop();
}
export function nose(s) { const { v, p } = s, x = v.turn * 34 + 4, y = 44 + v.nod * 13; loop([[x - 6, y - 40], [x + 4, y - 40], [x + 16, y - 4], [x + 22, y + 16], [x + 10, y + 24], [x - 12, y + 24], [x - 20, y + 14], [x - 8, y - 4]], p.skin, 4.2, 5); loop([[x + 10, y - 4], [x + 20, y + 14], [x + 10, y + 22]], p.skinS, 0, 3); brush([[x - 2, y - 30], [x + 6, y - 8]], 4, p.skinH, 0.2, 0.2, 3); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 72, -64, s.p.spot); sweat(s, [[-112, -30], [116, -14], [104, 10]]); }
