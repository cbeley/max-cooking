// SCORCHARD'S FACE: "I am a dragon." He is a pepper. A tall red pod that curls to a point under his chin, a green stem for a crest, cardboard horns on a headband, and dragon eyes he practises in the mirror.
// Eyes near y 0, chin tip near y 190, half width near 110. v.fire: breath, from a puff of smoke to a real flame (it is mostly smoke).
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
const tw = (v, x, y) => { const T = v.turn, far = T >= 0 ? 1 : -1, t = min(1, abs(T)); return x * v.fw + ((x > 0 ? 1 : -1) === far ? far * t * (y < 40 ? -8 : -3) : -far * t * (y < 60 ? -2 : 6)) + T * (y > 100 ? 14 : 0); };
/** The pod. Wide at the shoulders of his head, then it narrows and hooks forward at the chin like a challenge. */
export function contour(v) {
  const J = v.jaw, k = v.cheek * 16 + max(0, v.mw - 1) * 8; return [[0, -120], [tw(v, 70, -118), -118], [tw(v, 108, -80), -80], [tw(v, 116, -10), -10], [tw(v, 112 + k, 60), 60 + J * 20], [tw(v, 90, 120), 124 + J * 50], [tw(v, 60, 160), 164 + J * 74], [tw(v, 44, 192) + 8, 196 + J * 84], [tw(v, 50, 210) + 14, 210 + J * 86, 1], [tw(v, 16, 196), 194 + J * 84], [tw(v, -40, 170), 170 + J * 76], [tw(v, -86, 124), 124 + J * 50], [tw(v, -112 - k, 60), 60 + J * 20], [tw(v, -116, -10), -10], [tw(v, -108, -80), -80], [tw(v, -70, -118), -118]];
}
export function stem(s) { const { v, p, t, b1, b2 } = s, e = v.hair; push(4 + b1.x * 0.1, -116, b2.x * 0.002); for (const [a, l] of [[-1.1, 60], [-0.5, 54], [0.5, 54], [1.1, 60], [0, 40]]) { push(0, 0, a); loop([[-16, 4], [-12, -l * 0.6], [0, -l, 1], [12, -l * 0.6], [16, 4]], p.leaf, 4.6, 4); pop(); } tube([[0, -10, 12], [6, -60 - e * 20, 11], [30 + sin(t * 2) * 4, -100 - e * 30, 10], [56 + sin(t * 2) * 8, -96 - e * 30, 9]], p.leaf, 4.6, 5); brush([[-4, -20], [0, -60], [20, -92]], 5, p.leafH, 0.2, 0.2, 3); pop(); }
/** Cardboard horns on an elastic band. He made them himself. They are excellent. */
export function horns(s) { const { v, p } = s, h = v.hat; push(0, -86 - max(0, h) * 40, h * 0.1); tube([[-112, 10, 6], [0, -8, 7], [112, 10, 6]], p.band, 3.6, 5); for (const q of [-1, 1]) { push(q * 70, -4, q * 0.3); loop([[-20, 4], [-24, -40], [-10 * q - 6, -96, 1], [10, -50], [22, 4]], p.horn, 4.6, 4); for (const y of [-14, -36, -58]) brush([[-18, y], [12, y - 6]], 3, p.hornS, 0.4, 0.4, 2); brush([[-14, -10], [-14, -60]], 5, p.hornH, 0.2, 0.1, 3); pop(); } pop(); }
export function faceShape(s) {
  const { v, p } = s, K = contour(v), T = v.turn, J = v.jaw; loop(K, p.skin, 6.2, 7); loop([[tw(v, 100, -70), -70, 1], [tw(v, 112, -10), -10], [tw(v, 106, 60), 60 + J * 20], [tw(v, 84, 124), 124 + J * 50], [tw(v, 56, 164), 164 + J * 74], [tw(v, 60, 120), 110 + J * 40], [tw(v, 86, 40), 40]], p.skinS, 0, 5);
  brush([[tw(v, -80, -90), -90], [tw(v, -96, -20), -20], [tw(v, -86, 60), 60]], 14, p.skinH, 0.2, 0.2, 5); dot(tw(v, -60, -80), -80, 14, 8, '#fff', 0, -0.6); for (const q of [-1, 1]) fade(min(0.6, 0.15 + v.bl * 0.25), () => dot(q * 70 + T * 14, 60 + J * 14, 22 + v.bl * 6, 12 + v.bl * 5, p.spot));
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Dragon eyes: amber, a slit pupil, heavy brows that come right down over them. Practised. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = 36, X = side * (50 + max(0, es - 1) * 12) * v.fw + T * 24, Y = v.ey + v.nod * 12; push(X, Y, side * (0.12 + v.et * -0.2), side * (1 - 0.15 * T * side) * es, es);
  const pr = (u) => pow(max(0, 1 - u * u), 0.7), arc = max(0, low - 1) * 14, ly = (u) => lerp(26, 4, clamp(low * 0.5, 0.2, 1)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -36 * pr(u) + u * 6, min(k, 1.15));
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 22 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 14, clamp(v.gy, -1.1, 1.1) * 10 + clamp(1 - e) * 8, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 4, 0.8); } else if (v.star > 0.4) { dot(0, 0, r * 1.1, r * 1.1, p.iris); starShape(0, 1, r, p.irisH, 2.6, sin(t * 7) * 0.2); } else { dot(0, 0, r * 1.04, r * 1.08, p.ink); dot(0, 0, r * 0.9, r * 0.94, p.iris); dot(0, r * 0.36, r * 0.66, r * 0.48, p.irisH); if (v.heart > 0.3) heart(0, 2, r / 13, p.heart, 2.4); else { const k = v.pu; loop([[0, -17 * k, 1], [6 * k, 0], [0, 17 * k, 1], [-6 * k, 0]], p.ink, 0, 4); if (v.flame > 0.4) { const f = sin(t * 19) * 3; loop([[f, -16, 1], [6, -4], [9, 4], [0, 12], [-9, 4], [-6, -4]], p.fire, 2.2); } dot(-r * 0.36, -r * 0.42, r * 0.3, r * 0.26, '#fff'); } } pop();
    loop([...U.map((u) => [u * 40, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 40, uy(u, e) + 6])], 'rgba(43,16,48,.22)', 0); if (v.tear > 0.3) loop([[-30, 40], [-22, ly(-0.6) - 4], [0, ly(0) - 6 - 2 * sin(t * 5)], [22, ly(0.6) - 4], [30, 40]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 4, top(1), 0.9]], 9, p.ink, 0.5, 0.4); if (e > 0.06) brush([[W * 0.9, ly(0.9)], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3.4, p.ink, 0.3, 0.3); pop(); tears(s, side, X, Y + 6);
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 50 * v.fw + v.turn * 24, v.ey - 44 - bh * 18 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.3 + a * -0.42), side, 1); loop([[-34, 8], [-30, -10], [0, -18], [34, -14], [50, -4, 1], [30, 6], [0, 8]], p.brow, 4.4, 5); brush([[-24, -4], [20, -8]], 4, p.browH, 0.2, 0.2, 3); pop(); }
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** A wrestler's mouth: built for promos. Fangs he grew out on purpose. */
export function mouth(s) {
  const { v, p, t } = s, w = 44 * v.mw, o = v.mo * 46, c = v.mc * 16, sk = v.ms * 14, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u);
  push(v.mx + v.turn * 22 + 4, 88 + v.my + v.jaw * 24 + v.nod * 9, v.mr);
  if (o > 3) { const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 4.6, 6)); if (v.fire < 0.4) loop([[-w * 0.7, bt(0) + 20], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 20]], p.tongue, 2.4); else { fade(0.9, () => dot(0, bt(0) - o * 0.4, w * 0.7, o * 0.4, p.fire)); dot(0, bt(0) - o * 0.4, w * 0.4, o * 0.24, p.fireH); } loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, tp(u) + 10 + v.gr * o * 0.4])], p.white, 2.2, 4); if (v.gr > 0.3) loop([...UM.map((u) => [u * w * 1.1, bt(u) - 10 - v.gr * o * 0.3]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], p.white, 2.2, 4); unclip(); }
  else brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.7 : 1]), 7, p.ink, 0.5, 0.5);
  for (const q of [-0.5, 0.5]) { const x = q * w, y = o > 3 ? tp(q) : cy(q); loop([[x - 7, y - 3], [x + 7, y - 3], [x + (q > 0 ? 2 : -2), y + 16, 1]], p.white, 2.8, 3); } pop();
}
/** Breath. Smoke when he is thinking about fire, fire when he forgets he cannot. */
export function breath(s) {
  const { v, p, t } = s, k = v.fire; if (k < 0.2) return; const x = v.turn * 22 + 30, y = 100 + v.jaw * 30; for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1, X = x + 30 + u * 180, Y = y - u * 40 + sin(u * 6 + i) * 10, r = 10 + u * 34; if (k > 0.8) { if (u < 0.62) fade(min(1, (1 - u) * 1.6), () => { loop([[X - r, Y], [X, Y - r * 1.2], [X + r * 1.3, Y - r * 0.2, 1], [X, Y + r * 0.8]], p.fire, 0, 4); dot(X, Y - r * 0.1, r * 0.5, r * 0.4, p.fireH); }); } else fade((1 - u) * 0.75 * k, () => dot(X, Y, r, r * 0.8, p.smoke, 3)); }
}
export function nose(s) { const { v, p } = s, x = v.turn * 32 + 8, y = 44 + v.nod * 13; for (const q of [-1, 1]) dot(x + q * 11, y, 5, 4, p.ink, 0, q * 0.4); brush([[x - 22, y - 12], [x, y - 20], [x + 22, y - 10]], 5, p.skinS, 0.3, 0.3, 3); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); nose(s); vein(s, 78, -60, s.p.fireH); sweat(s, [[-124, -30], [126, -10], [116, 14]]); }
