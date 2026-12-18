// GLORBULON'S HEAD: a planet's worth of night sky, round as a dinner plate, with a galaxy turning slowly inside it.
// On it, the face of a gentleman: glowing gold eyes with lashes, a white moustache waxed into two commas, a monocle, a top hat with a moon for a hatband jewel.
// Round it, his ring: the rainbow of everything he has ever eaten, still going round. Eyes near y 0, the middle of the sphere at y 18, radius 150.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt, PI } = Math;
export const R = 150, CY = 18;
const STARS = []; { let g = 77; const rn = () => (g = (g * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { const a = rn() * TAU, r = sqrt(rn()) * 138; STARS.push([cos(a) * r, CY + sin(a) * r, 1.8 + rn() * 3.2, rn() * 6, rn() < 0.22]); } }
const tw = (v, x, y) => x * v.fw + v.turn * (y > 60 ? 14 : 22) * (1 - abs(x) / 200);
export function contour(v) {
  const J = v.jaw, k = v.cheek * 16 + max(0, v.mw - 1) * 6, q = [];
  for (let i = 0; i < 18; i++) { const a = -PI / 2 + i / 18 * TAU, x = cos(a), y = sin(a), lo = max(0, y), side = abs(x) * max(0, 0.6 - abs(y - 0.25)); q.push([x * (R + k * side * 1.6) * v.fw, CY + y * R + lo * lo * J * 60]); }
  return q;
}
/** The night inside him: two nebulae, a spiral arm, and stars that twinkle. Brighter with v.glow; a supernova when it passes 1.8. */
export function faceShape(s) {
  const { v, p, t } = s, K = contour(v), g = clamp(v.glow, 0, 2.4), J = v.jaw;
  fade(0.22 + g * 0.1, () => dot(0, CY, R + 26 + sin(t * 2.3) * 4 + g * 8, R + 24 + sin(t * 1.9) * 4 + g * 8, p.halo)); // the event horizon, humming
  clip(loop(K, p.skin, 6.4, 6));
  dot(46, CY + 54 + J * 30, R * 1.02, R * 1.04, p.skinS); dot(-12, CY - 14, R * 0.98, R * 0.98, p.skin);
  if (!small()) {
    fade(0.35 + g * 0.22, () => { dot(-70, -50, 96, 44, p.neb, 0, -0.55); dot(80, 96, 80, 34, p.neb2, 0, -0.45); dot(-30, 120, 60, 22, p.neb2, 0, 0.2); });
    push(18, CY + 20, -t * 0.18); const A = []; for (let i = 0; i < 14; i++) { const u = i / 13, a = u * 4.2, r = 8 + u * 118; A.push([cos(a) * r, sin(a) * r * 0.62, 0.3 + u]); } fade(0.3 + g * 0.18, () => { brush(A, 22, p.neb, 0.6, 0.1, 4); brush(A.map(([x, y, w]) => [-x, -y, w]), 22, p.neb2, 0.6, 0.1, 4); }); dot(0, 0, 16, 11, p.core); pop();
    for (const [x, y, r, ph, big] of STARS) { const a = 0.35 + 0.65 * abs(sin(t * 1.6 + ph)); if (big) starShape(x, y, r * 2.2 * a, p.star, 0, ph, 0.32); else dot(x, y, r * a, r * a, p.star); }
  }
  if (g > 1.6) fade(min(0.55, (g - 1.6) * 0.8), () => dot(0, CY, R, R, p.nova)); // supernova: the whole sky goes hot
  brush([[-128, CY - 40], [-108, CY - 96], [-62, CY - 132], [-10, CY - 144]], 16, p.skinH, 0.1, 0.4, 5); brush([[-96, CY - 70], [-84, CY - 90]], 10, '#fff', 0.5, 0.5, 2); // the rim light, and a glint
  unclip();
  for (const q of [-1, 1]) fade(min(0.85, 0.2 + v.bl * 0.3), () => dot(q * 92 + v.turn * 14, 52 + J * 10, 30 + v.bl * 5, 16 + v.bl * 4, p.spot)); // nebula blush
}
const U = [-1, -0.8, -0.44, 0, 0.44, 0.8, 1];
/** Gold eyes that glow out of the dark, with lashes a lounge singer would envy. A light rim under the lashes keeps them on the night. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, low = v.low + (L ? v.lowL : v.lowR), W = 47, X = side * (64 + max(0, es - 1) * 12) * v.fw + v.turn * 24, Y = v.ey + v.nod * 12; push(X, Y, side * v.et * -0.2, side * (1 - 0.15 * v.turn * side) * es, es);
  const pr = (u) => sqrt(max(0, 1 - u * u)), arc = max(0, low - 1) * 16, ly = (u) => lerp(44, 9, clamp(low * 0.5, 0.2, 1)) * pr(u) + 6 - arc * pr(u), uy = (u, k) => lerp(ly(u), -56 * pr(u), min(k, 1.15));
  fade(0.3 + clamp(v.glow, 0, 2) * 0.12, () => dot(0, 0, 68, 60, p.halo)); // they glow
  if (e > 0.06) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 0, 6)); const r = 31 * v.ir; push(clamp(v.gx, -1.2, 1.2) * 12 * side - v.cr * 14, clamp(v.gy, -1.1, 1.1) * 12 + clamp(1 - e) * 10, 0, side, 1);
    if (v.spiral > 0.4) { dot(0, 0, r * 1.1, r * 1.1, p.white); swirl(t, p.ink, 4, 0.9); } else if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris); starShape(0, 1, r * 1.1, p.irisH, 2.6, sin(t * 7) * 0.2); } else {
      dot(0, 0, r * 1.05, r * 1.1, p.ink); dot(0, 0, r * 0.92, r * 0.96, p.iris); dot(0, r * 0.34, r * 0.7, r * 0.5, p.irisH);
      if (v.heart > 0.3) heart(0, 2, r / 13 * (1 + 0.1 * sin(t * 12)), p.heart, 2.4); else { dot(0, 0, 11 * v.pu, 12 * v.pu, p.ink); push(0, 0, -0.35); tube([[-20 * v.pu, 0, 2.2], [0, 3 * v.pu, 2.6], [20 * v.pu, 0, 2.2]], p.irisH, 0, 4); pop(); dot(-r * 0.36, -r * 0.42, r * 0.34, r * 0.3, '#fff'); dot(r * 0.4, r * 0.36, r * 0.14, r * 0.14, '#fff'); } // pupils with a little ring: he is a planet too
    } pop();
    loop([...U.map((u) => [u * 46, uy(u, e) - 10]), ...U.slice().reverse().map((u) => [u * 46, uy(u, e) + 6])], 'rgba(43,16,48,.22)', 0); if (v.tear > 0.3) loop([[-34, 46], [-24, ly(-0.6) - 4], [0, ly(0) - 8 - 2 * sin(t * 5)], [24, ly(0.6) - 4], [34, 46]], p.tear, 0); unclip();
  }
  const top = (u) => uy(u, e) - 1; brush([[-W - 4, top(-1) - 4], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u) - 6]), [W + 10, top(1) - 8]], 6, p.rim, 0.3, 0.3);
  brush([[-W - 2, top(-1) + 3, 0.5], ...[-0.8, -0.4, 0.05, 0.5, 0.84].map((u) => [u * W, top(u), 1]), [W + 6, top(1) - 2, 1], [W + 22, top(1) - 12, 0.3]], 10, p.ink, 0.5, 0.05); for (const u of [0.35, 0.68, 0.95]) brush([[u * W, top(u) - 2], [u * W + 8, top(u) - 16], [u * W + 18, top(u) - 20]], 5.5, p.ink, 0.9, 0.05, 3);
  if (e > 0.06) brush([[W * 0.9, ly(0.9) - 1], [0, ly(0) + 2], [-W * 0.8, ly(-0.8)]], 3.4, p.ink, 0.3, 0.3); else brush([[-W, ly(-1) + 4], [0, ly(0) + 6], [W, ly(1) + 4]], 4, p.rim, 0.3, 0.3); pop(); tears(s, side, X, Y + 8, 1.1);
}
/** Brows: two wisps of nebula, which is to say, very expressive. */
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR), e = L ? v.eoL : v.eoR; push(side * 62 * v.fw + v.turn * 24, v.ey - 80 - bh * 16 - max(0, e - 1) * 12 + v.nod * 12, side * (-0.1 + a * -0.42), side, 1); loop([[-34, 8], [-24, -8], [4, -16], [34, -10], [48, 2, 1], [20, -2], [-10, 4]], p.brow, 4, 5); brush([[-20, -2], [10, -9], [32, -6]], 4, p.browH, 0.2, 0.2, 3); pop(); }
/** The moustache: white, waxed, curled up at both ends like a pair of commas. It smiles before he does. */
export function moustache(s) {
  const { v, p, t, b1 } = s, x0 = tw(v, 0, 60) + 4, y0 = 58 + v.nod * 12 + v.jaw * 6, up = clamp(v.mc, -1.5, 2), br = v.gr * 0.6 + v.shake * 0.4, w = 1 + max(0, v.mw - 1) * 0.3;
  push(x0, y0, v.ms * 0.1, 1, 1); for (const q of [-1, 1]) {
    const tw2 = q > 0 ? v.ms * 22 : 0, sw = sin(t * 2.2 + q) * 2 + b1.x * 0.05, ex = q * 88 * w, ey = -14 - up * 22 - tw2 + sw;
    loop([[0, -12], [q * 30, -18], [q * 62 * w, -8 - up * 8], [ex, ey + 6], [ex + q * 14, ey - 10], [ex + q * 2, ey - 26, 1], [ex - q * 10, ey - 12], [ex - q * 2, ey + 2], [q * 58 * w, 12 - up * 6], [q * 26, 16 + br * 6], [0, 10]], p.stache, 4.6, 6);
    brush([[q * 10, -6], [q * 40, -8], [q * 70 * w, -6 - up * 10]], 6, '#fff', 0.2, 0.1, 4); brush([[q * 22, 9], [q * 52, 5 - up * 4]], 6, p.stacheS, 0.2, 0.2, 3);
  } pop();
}
const UM = [-1, -0.72, -0.4, -0.14, 0.14, 0.4, 0.72, 1];
/** The mouth is the door to the void. Normally it is a very polite mouth. With v.vortex it is a black hole with the light going round. */
export function mouth(s) {
  const { v, p, t } = s, w = 50 * v.mw, o = v.mo * 50, c = v.mc * 14, sk = v.ms * 12, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 4, tp = (u) => cy(u) - o * 0.15 * pf(u), bt = (u) => cy(u) + o * pf(u);
  push(tw(v, 0, 96) + 4 + v.mx, 92 + v.my + v.jaw * 26 + v.nod * 9, v.mr);
  if (o > 3) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[7][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.void, 4.4, 6)); const k = clamp(v.vortex);
    if (k > 0.05) { push(0, o * 0.45, -t * 4); fade(0.6 * k, () => dot(0, 0, w * 0.9, o * 0.6, p.disk0)); for (let i = 0; i < 5; i++) { const q = []; for (let j = 0; j < 10; j++) { const u = j / 9, g = i * TAU / 5 + u * 5, r = 6 + u * (w + o) * 0.6; q.push([cos(g) * r, sin(g) * r * 0.75]); } brush(q, 16 * k, [p.disk1, p.disk2, p.disk3, p.disk4, p.disk1][i], 0.1, 0.9, 4); } dot(0, 0, 16, 12, p.void); pop(); } // the void, with the light going round and in
    else { loop([[-w * 0.7, bt(0) + 18], [-w * 0.4, bt(0) - o * 0.3], [w * 0.4, bt(0) - o * 0.3], [w * 0.7, bt(0) + 18]], p.tongue, 2.4); }
    if (v.te > 0.5) loop([...UM.map((u) => [u * w * 1.1, tp(u) - 6]), ...UM.slice().reverse().map((u) => [u * w, tp(u) + 8 + v.gr * o * 0.4])], p.white, 2.2, 4);
    if (v.gr > 0.3) loop([...UM.map((u) => [u * w * 1.1, bt(u) - 8 - v.gr * o * 0.3]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], p.white, 2.2, 4); unclip();
  } else brush(UM.map((u, i) => [u * w, cy(u), i === 0 || i === 7 ? 0.7 : 1]), 6, p.ink, 0.5, 0.5);
  pop();
}
/** The monocle, on his right eye. Surprise sends it off first, on its chain. */
export function monocle(s) {
  const { v, p, t } = s, k = clamp(v.mono), X = 64 * v.fw + v.turn * 24 + k * 80, Y = v.ey + v.nod * 12 - k * 150 + k * k * 60, a = k * 5 + sin(t * 3) * 0.04 * k, r = 54 * max(v.esR, 0.9);
  tube([[96 + v.turn * 10, 100, 2], [X + 40, Y + 70, 2.4], [X + 34 * cos(a), Y + 38, 2]], p.gold, 2.2, 4); push(X, Y + 2, a, 1, 1 - k * 0.5); fade(0.18, () => dot(0, 0, r, r, '#e8f6ff')); tube(Array.from({ length: 17 }, (_, i) => { const g = i / 16 * TAU; return [cos(g) * r, sin(g) * r, 5]; }), p.gold, 3.6, 3); brush([[-r * 0.6, -r * 0.5], [-r * 0.2, -r * 0.8]], 5, '#fff', 0.6, 0.6, 3); pop();
}
/** A tall top hat, tipped, with a pink band and a small moon pinned to it. v.hat lifts it off his head. */
export function hat(s) {
  const { v, p, t, b1 } = s, k = v.hat, x = -34 + b1.x * 0.15 + k * 30, y = -112 - k * 120 + b1.y * 0.2 - abs(v.hair) * 10, a = -0.18 + k * 0.35 + sin(t * 1.3) * 0.02;
  push(x, y, a); loop([[-70, -6], [-74, -150, 1], [-50, -166], [50, -166], [74, -150, 1], [70, -6]], p.hatC, 5.4, 4); loop([[28, -158], [64, -150], [66, -8], [30, -4]], p.hatS, 0, 3);
  loop([[-72, -50], [72, -50], [72, -10], [-72, -10]], p.band, 0, 2); brush([[-48, -140], [-52, -70]], 10, p.hatH, 0.4, 0.4, 3);
  dot(-30, -30, 15, 15, p.moon, 3.4); dot(-24, -26, 4, 4, p.moonS); dot(-36, -36, 3, 3, p.moonS); // the moon on the band. It is a small one. He is saving it
  loop([[-120, 6], [-100, -12], [0, -18], [100, -12], [120, 6], [96, 22], [0, 26], [-96, 22]], p.hatC, 5.2, 5); brush([[-96, 2], [-30, -6], [40, -6]], 6, p.hatH, 0.3, 0.3, 3); pop();
}
const RING = { x: 0, y: 150, rx: 280, ry: 66, a: -0.08 }, BANDS = ['disk1', 'disk2', 'disk3', 'disk4'];
const ringAt = (g, d = 0) => { const C = cos(RING.a), S = sin(RING.a), x = cos(g) * (RING.rx + d), y = sin(g) * (RING.ry + d * 0.2); return [RING.x + x * C - y * S, RING.y + x * S + y * C]; };
/** His ring: everything he ever ate, going round. back = the half behind his head. Bits of moon ride on it, faster when he is excited. */
export function ring(s, back) {
  const { v, p, t } = s, a0 = back ? PI : 0, ph = t * 0.35 * v.spin;
  const arc = (d, w) => Array.from({ length: 13 }, (_, i) => { const q = ringAt(a0 + i / 12 * PI, d); return [q[0], q[1], w * (back ? 0.75 : 1) * (0.7 + 0.3 * sin(a0 + i / 12 * PI) * (back ? -1 : 1))]; });
  tube(arc(0, 30), p.disk0, 4.6, 5); BANDS.forEach((b, i) => tube(arc(-18 + i * 12, 6.5), p[b], 0, 5)); brush(arc(-20, 3).map(([x, y]) => [x, y - 6]), 4, '#fff', 0.2, 0.2, 4);
  for (let i = 0; i < 7; i++) { const g = (ph + i * TAU / 7) % TAU, on = g < PI; if (on === back) continue; const [x, y] = ringAt(g, (i % 3 - 1) * 12), r = 5 + (i % 3) * 3; if (i % 2) starShape(x, y, r * 1.5, '#fff', 0, t * 3 + i, 0.35); else dot(x, y, r, r, p.moon, 2.6); }
}
/** The bow tie, under the chin, where a planet keeps one. It flaps when he talks. */
export function bowtie(s) { const { v, p, t } = s; push(v.turn * 10, CY + R + 6 + v.jaw * 50, sin(t * 2) * 0.05 + v.ha * 0.3, 1.1); for (const q of [-1, 1]) loop([[q * 4, 0], [q * 50, -26 - s.talk * 6], [q * 58, 2], [q * 50, 26 + s.talk * 6], [q * 4, 6]], p.tie, 4.4); dot(0, 2, 13, 12, p.tie, 4.4); brush([[-44, -12], [-24, -6]], 4, p.tieH, 0.5, 0.5, 2); brush([[26, -6], [42, -12]], 4, p.tieH, 0.5, 0.5, 2); pop(); }
export function features(s) { const T = s.v.turn; mouth(s); for (const q of T < 0 ? [1, -1] : [-1, 1]) eye(s, q); moustache(s); vein(s, 92, -70, s.p.spot); sweat(s, [[-150, -20], [156, 0], [142, 24]]); }
