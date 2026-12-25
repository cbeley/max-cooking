// THE FIVE COURSES' SHARED BRUSHWORK: the skeleton of a glamorous adult face, a long gloved or bare arm, and painted letters.
// Each goddess passes her own measurements and draws everything that makes her herself (hair, eyes' highlights, props) in her own folder.
// Head space as in the cast: eyes near y 0, chin near y 150. Everything takes s, the live state; o is the owner's options.
import { clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade, place, ctx, pen } from '../encora/ink.js';
import { tears, sweat, vein, heart, starShape, swirl, small } from '../cast/kit/parts.js';
import { armLine, headAt as headOf } from '../cast/kit/parts.js';

const { sin, cos, abs, max, min, pow, sqrt } = Math;
export const ROUND = [[78, -128], [108, -66], [112, -10], [114, 26], [104, 72], [76, 116], [40, 148]];

/** The outline of a face. R = seven [x, y] down the near side from the temple to the chin. */
export function contour(v, R) {
  const J = v.jaw, k = v.cheek * 22, T = v.turn, w = v.fw, far = T >= 0 ? 1 : -1, t = min(1, abs(T)), X = (x, y) => x * w + ((x > 0 ? 1 : -1) === far ? far * t * (y < 20 ? -8 : -5) : -far * t * (y < 60 ? -2 : 4)) + T * (y > 100 ? 8 : 0);
  const P = R.map(([x, y], i) => [x + (i >= 3 && i <= 5 ? k * (i === 5 ? 0.5 : 1) : 0), y + (i >= 3 ? J * [6, 26, 56, 78][i - 3] : 0)]);
  return [[0, R[0][1] - 18], ...P.map(([x, y]) => [X(x, y), y]), [T * 9, R[6][1] + 8 + J * 84], ...P.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}
/** Skin, the far side in shade, a light on the near cheekbone and blush. o.blush = colour key, o.R = contour. */
export function faceShape(s, o = {}) {
  const { v, p } = s, J = v.jaw, K = contour(v, o.R || ROUND); loop(K, p.skin, 6.2, 8); const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]), T = v.turn;
  loop([[C[2][0], C[2][1], 1], C[3], C[4], C[5], C[6], C[7], [C[8][0], C[8][1], 1], [44 + T * 5, 130 + J * 78], [74, 100 + J * 50], [84, 64 + J * 12], [72, 42], [90, 22], [94, -20]], p.skinS, 0, 5);
  brush([[-82, 30], [-96, 42], [-88, 70]], 9, p.skinH, 0.1, 0.1, 4);
  if (v.bl > 0.05) for (const q of [-1, 1]) { const b = v.bl, x = q * 70 + T * 12, y = 50 + J * 14, col = p[o.blush || 'blush']; fade(min(0.55, 0.14 + b * 0.2), () => { dot(x, y, 28 + b * 9, 13 + b * 7, col, 0, q * -0.4); dot(x + q * 4, y - 2, 17 + b * 7, 7 + b * 5, col, 0, q * -0.4); }); if (b > 0.9) for (let i = -1; i < 2; i++) brush([[x + i * 11 + 4, y - 7], [x + i * 11 - 4, y + 7]], 3.6, p.lip, 0.6, 0.6, 2); }
  return K;
}
const U = [-1, -0.76, -0.42, 0, 0.42, 0.78, 1];
/**
 * A long, heavy-lidded adult eye. o = { W half width, x from the middle, r iris, lash (weight), hl: 'round' | 'square' | 'star' | null, wing (how far the liner flicks), lid key, lidH key }.
 * Returns [X, Y] so that the owner can draw her brow and her own business around it.
 */
export function eye(s, side, o = {}) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = (L ? v.esL : v.esR) * (o.k || 1), low = v.low + (L ? v.lowL : v.lowR), T = v.turn, W = o.W || 42, wide = clamp((e - 0.9) * 2.4), fs = (1 - 0.16 * T * side) * es, X = side * ((o.x || 58) + v.ex) * v.fw + T * 20, Y = v.ey + (o.y || 2) + v.nod * 13, wing = o.wing == null ? 1 : o.wing;
  push(X, Y, side * (-0.1 - 0.2 * v.et + (o.tilt || 0)), side * fs, es * (o.sq || 1)); const pr = (u, q) => pow(max(0, 1 - pow(abs(u), q)), 0.8), ly = (u) => low * 13 * pr(u, 2) + 5 - u * 4, uy = (u, k) => lerp(ly(u), -37 * pr(u * 0.96 + 0.02, 2.9 - wide * 0.6) - u * 2 + 2, k);
  const cr = max(0.92, e + 0.2), LT = (u) => uy(u, cr) - 6 - 6 * (u + 1) * (1 - wide * 0.6);
  loop([[-W - 4, 8, 1], ...U.slice(1, -1).map((u) => [u * (W + 4) + 2, LT(u)]), [W + 20 * wing - wide * 10, -22 * wing, 1], [W + 4, 2], ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p[o.lid || 'lid'], 0); brush([[-22, LT(-0.5) + 6], [4, LT(0.1) + 4], [32, LT(0.7) + 5], [W + 10, -17]], 7, p[o.lidH || 'lidH'], 0.1, 0);
  if (e > 0.07) {
    const a = U.map((u) => [u * W, uy(u, e)]); a[0][2] = a[6][2] = 1; clip(loop([...a, ...U.slice(1, -1).reverse().map((u) => [u * W, ly(u)])], p.white, 1.6, 6)); push(clamp(v.gx, -1.2, 1.2) * 18 * side - v.cr * 22 + 1, clamp(v.gy, -1.1, 1.1) * 11 - 5 + (1 - min(1, e)) * 11, 0, side, 1); const r = (o.r || 24) * v.ir;
    if (v.spiral > 0.4) { dot(0, 0, r, r, p.white); swirl(t, p.ink, 3.4, 0.7); } else if (v.star > 0.4) { dot(0, 0, r, r, p.iris); starShape(0, 1, r * 1.05, p.gold || '#ffd23a', 2.4, sin(t * 7) * 0.3); }
    else { dot(0, 0, r, r, p.ink); dot(0, 0, r * 0.88, r * 0.88, p.iris); dot(0, r * 0.4, r * 0.66, r * 0.42, p.irisH);
      if (v.heart > 0.3) { heart(0, 1, r / 17 * (1 + 0.1 * sin(t * 8)), p.heart || p.lip); dot(-6, -6, 4, 3, '#fff'); }
      else { dot(0, 0, 12 * v.pu, 12.6 * v.pu, p.ink); const H = o.hl || 'round';
        if (H === 'square') { loop([[-r * 0.62, -r * 0.52, 1], [-r * 0.1, -r * 0.52, 1], [-r * 0.1, r * 0.12, 1], [-r * 0.62, r * 0.12, 1]], p.glint || '#fff', 0, 2); brush([[-r * 0.36, -r * 0.5], [-r * 0.36, r * 0.1]], 2, p.iris, 0.9, 0.9, 2); }
        else { dot(-r * 0.34, -r * 0.16, r * 0.25, r * 0.23, '#fff'); dot(r * 0.4, r * 0.42, r * 0.12, r * 0.12, '#fff'); } } }
    pop(); loop([...U.map((u) => [u * 52, uy(u, e) - 12]), ...U.slice().reverse().map((u) => [u * 52, uy(u, e) + 7])], 'rgba(43,16,48,.34)', 0); if (v.tear > 0.3) loop([[-34, 30], [-26, ly(-0.6) - 2], [0, ly(0) - 6 - 2 * sin(t * 5)], [26, ly(0.6) - 3], [34, 30]], p.tear, 0); unclip();
  }
  const lw = o.lash || 15; brush([[-W - 4, uy(-1, e) + 4, 0.3], ...[-0.74, -0.36, 0.05, 0.45, 0.8].map((u, i) => [u * (W + 1), uy(u, e) - 2, 0.75 + i * 0.12]), [W + 9, uy(0.97, e) - 2, 1], [W + 9 + 18 * wing, uy(1, e) - 2 - 11 * wing + wide * 4, 0.12]], lw, p.ink, 0.4, 0.1);
  for (const [u, dx, dy] of o.lashes || [[0.5, 12, -15], [0.82, 17, -12]]) brush([[u * W - 4, uy(u, e) - 3], [u * W + dx * 0.6, uy(u, e) + dy * 0.6], [u * W + dx * 1.2, uy(u, e) + dy * 1.4]], lw * 0.55, p.ink, 0.95, 0, 3);
  if (e > 0.1) brush([[W + 4, uy(1, e) + 2], [W * 0.6, ly(0.6) + 2], [0, ly(0) + 2.5], [-W * 0.5, ly(-0.5) + 1]], 5, p.ink, 0.8, 0); if (o.bags !== false && low > 1.05 && e > 0.1) brush([[-20, ly(-0.4) + 9], [4, ly(0.1) + 11], [26, ly(0.6) + 8]], 3.6, p.skinS);
  if (o.crow) for (const k of [-1, 0, 1]) brush([[W + 14, 6 + k * 8], [W + 30, 4 + k * 14]], 3, p.skinS, 0.6, 0.1, 2); pop();
  tears(s, side, X, Y); return [X, Y, e];
}
/** A brow over that eye. o = { col key, w thickness, len, arch, scar }. */
export function brow(s, side, X, Y, e, o = {}) {
  const { v, p } = s, bh = side < 0 ? v.bhL : v.bhR, a = v.ba + (side < 0 ? v.baL : v.baR), c = v.bc * (o.arch || 1), w = o.w || 16, n = o.len || 1; push(X, Y - 52 - bh * 20 - max(0, e - 0.9) * 22, 0, side, 1);
  const P = [[-36 * n, 4 + a * 24, 0.95], [-14 * n, -3 + a * 10 - c * 2, 1.2], [14 * n, -9 - c * 6 - a * 2, 1.1], [38 * n, -7 - a * 6 - c * 6, 0.78], [60 * n, 12 - a * 10 + c * 3, 0.22]]; brush(P, w, p[o.col || 'brow'], 0.6, 0.02);
  if (o.scar && (side < 0) === (o.scar < 0)) brush([[2, 14], [8, -6], [16, -26]], 6, p.skin, 0.9, 0.9, 3); pop();
}
const UM = [-1, -0.72, -0.4, -0.16, 0, 0.16, 0.4, 0.72, 1], TOP = [0, 0.62, 1.04, 1.2, 0.98, 1.2, 1.04, 0.62, 0];
/** Full painted lips. o = { w, y, gap (a gap in the front teeth), matte, dimple }. */
export function mouth(s, o = {}) {
  const { v, p, t } = s, w = (o.w || 40) * v.mw, oo = v.mo * 44, c = v.mc * 14, sk = v.ms * 15, lp = v.lp, pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.35 - sk * max(0, u) * abs(u) + v.wob * sin(u * 8 + t * 17) * 5, tp = (u) => cy(u) - oo * 0.32 * pf(u), bt = (u) => cy(u) + oo * 0.8 * pf(u);
  push(v.mx + v.turn * 15, (o.y || 101) + v.my + v.jaw * 22 + v.nod * 9, v.mr, 1); const ut = 13.5 * lp, lt = 20 * lp, bot = UM.slice(1, -1).reverse().map((u) => [u * w, bt(u) + lt * pow(1 - u * u, 0.5)]), top = UM.map((u, i) => [u * (w + 4), tp(u) - ut * TOP[i]]); top[0][2] = top[8][2] = top[4][2] = 1;
  loop([...top, ...bot], p.lip, 3.4, 5); loop([[-w, tp(-1) + 1, 1], ...UM.slice(1, -1).map((u, i) => [u * w, tp(u) - ut * TOP[i + 1] * 0.2]), [w, tp(1) + 1, 1], [w * 0.5, bt(0.5) + 3], [0, bt(0) + 3], [-w * 0.5, bt(-0.5) + 3]], p.lipS, 0, 4);
  if (oo > 2.5) {
    const a = UM.map((u) => [u * w, tp(u)]); a[0][2] = a[8][2] = 1; clip(loop([...a, ...UM.slice(1, -1).reverse().map((u) => [u * w * v.mb, bt(u)])], p.maw, 1.8, 5)); if (v.to < 1) { const y = bt(0) - oo * 0.22 - v.to * 8; loop([[-w * 0.7, bt(0) + 20], [-w * 0.5, y + 4], [0, y - 4], [w * 0.5, y + 4], [w * 0.7, bt(0) + 20]], p.tongue || p.lipH, 2.6); }
    const th = v.te * 14 + v.gr * oo * 0.62, ed = (u) => tp(u) + th * (0.5 + 0.5 * sqrt(1 - u * u * 0.98)); if (v.te > 0.05) { loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, ed(u)])], '#fffdf6', 1.8, 4); if (o.gap) loop([[-3, tp(0) - 6], [3, tp(0) - 6], [2.4, ed(0) - 1], [-2.4, ed(0) - 1]], p.maw, 0, 2); }
    if (v.gr > 0.3) { loop([...UM.map((u) => [u * w * 1.1, ed(u) + 2]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], '#fffdf6', 1.8, 4); for (let i = -3; i < 5; i++) { const x = (i - 0.5) / 4 * w; brush([[x, tp(0) - 18], [x, lerp(tp(0), bt(0), 0.5)], [x, bt(0) + 14]], 2.8, p.ink, 0.9, 0.9, 3); } } unclip();
  } else brush([[-w - 5, tp(-1) - 2, 0.5], [-w * 0.5, tp(-0.5) + 1, 1], [-w * 0.14, cy(0) + 2, 0.9], [0, cy(0), 0.8], [w * 0.14, cy(0.14) + 2, 0.9], [w * 0.5, tp(0.5) + 1, 1], [w + 8, tp(1) - 4, 0.7]], 5, p.ink, 0.5, 0.4);
  if (v.to > 1 && oo <= 2.5) loop([[w * 0.1, cy(0.1) + 2], [w * 0.5, cy(0.5) + 4], [w * 0.62, cy(0.6) + 20 * min(1.5, v.to - 1) + 6], [w * 0.2, cy(0.2) + 18 * min(1.5, v.to - 1) + 6]], p.tongue || p.lipH, 2.6, 4); // a tongue tip, at the corner
  if (o.dimple || v.ms > 0.3) brush([[w + 10, tp(1) - 16], [w + 17, tp(1) - 4], [w + 12, tp(1) + 8]], 5, p.fold || p.skinS, 0.1, 0.1, 3);
  if (!o.matte) { brush([[-w * 0.46, bt(-0.4) + lt * 0.5], [-w * 0.1, bt(0) + lt * 0.56]], 7, p.lipH, 0.7, 0.4, 3); dot(w * 0.14, bt(0) + lt * 0.54, 3, 2.6, p.lipH); dot(-w * 0.2, tp(-0.2) - ut * 0.66, 4, 2, p.lipH, 0, -0.3); }
  brush([[-12, bt(0) + lt + 7], [2, bt(0) + lt + 10], [16, bt(0) + lt + 7]], 4, p.skinS, 0.2, 0.2, 3); pop();
}
/** A real nose. o.k = size, o.bump for a coin profile, o.wide for a soft wide nose. */
export function nose(s, o = {}) {
  const { v, p } = s, k = o.k || 1, x = v.turn * 26, y = 50 + v.nod * 14 + v.jaw * 4, wd = o.wide || 1; push(x, y, 0, k * wd, k);
  loop([[4, -34 - (o.bump ? 6 : 0), 1], [14 + (o.bump ? 4 : 0), -12], [21, 1], [6, 9], [-6, 4], [6, -5]], p.skinS, 0); if (o.bump) brush([[8, -40], [16, -24], [14, -10]], 4, p.skinS, 0.3, 0.3, 3);
  brush([[-18, 0], [-12, 7], [-4, 5]], 5, p.ink, 0.3, 0.1, 4); brush([[0, 9], [9, 8], [20, 5], [20, -4]], 5.4, p.ink, 0.2, 0.1, 4); dot(-2, -7, 4.4, 5.4, p.skinH); pop();
}
/**
 * A long arm. o = { skin, skinS, skinH, w: [shoulder, upper, elbow, fore, wrist], glove: { from, col, colS, colH, cuff }, sleeve: { to, col, colS, w } }.
 * part 1 = everything but the forearm (it goes behind the head), 2 = only the forearm, undefined = all.
 */
export function arm(s, A, part, o) {
  const { at, off } = armLine(A), d = A.side, W = o.w || [40, 40, 32, 28, 17], skin = o.skin || s.p.skin, skS = o.skinS || s.p.skinS, skH = o.skinH || s.p.skinH, G = o.glove, SL = o.sleeve, u0 = part === 2 ? 0.52 : -0.02, u1 = part === 1 ? 0.62 : 1;
  const seg = (a, b, col, k = 1) => { const P = []; for (let i = 0; i <= 6; i++) { const u = lerp(a, b, i / 6), w = u < 0.25 ? lerp(W[0], W[1], u / 0.25) : u < 0.5 ? lerp(W[1], W[2], (u - 0.25) / 0.25) : u < 0.8 ? lerp(W[2], W[3], (u - 0.5) / 0.3) : lerp(W[3], W[4], (u - 0.8) / 0.2); P.push(at(u, w * k)); } tube(P, col, 5.6); };
  seg(u0, u1, skin); brush([off(max(u0, 0.04), 24 * d), off((u0 + min(u1, 0.9)) / 2, 22 * d), off(min(u1, 0.9), 14 * d)], 14, skS, 0.2, 0.1); brush([off(max(u0, 0.06), -24 * d), off((u0 + min(u1, 0.6)) / 2, -22 * d)], 8, skH, 0.1, 0.1);
  if (G && u1 > G.from) { const a = max(u0, G.from); seg(a, 1.01, G.col, 1.04); brush([off(a + 0.04, 18 * d), off((a + 1) / 2, 18 * d), off(0.96, 12 * d)], 12, G.colS, 0.2, 0.1); brush([off(a + 0.06, -18 * d), off(min(1, a + 0.2), -18 * d)], 6, G.colH, 0.2, 0.1); if (a === G.from && G.cuff !== false) tube([off(a, -W[2] * 1.05), off(a + 0.01, 0), off(a, W[2] * 1.05)].map((q) => [q[0], q[1], 6]), G.cuff || G.colH, 3.8, 4); }
  if (SL && u0 < SL.to) { const a = max(u0, SL.from || 0), b = min(u1, SL.to); seg(a, b, SL.col, SL.w || 1.25); brush([off(a + 0.02, 26 * d), off(b - 0.02, 22 * d)], 14, SL.colS, 0.2, 0.1); if (SL.colH) brush([off(a + 0.02, -24 * d), off(b - 0.02, -22 * d)], 7, SL.colH, 0.2, 0.2); }
}
/** Painted letters on a part: fill, fat plum outline. a = rotation. */
/** True while the canvas is drawn mirrored (a portrait on the right of the stage faces left). Words must still read left to right. */
export function mirrored() { const c = ctx(), m = place(); if (!c || !c.getTransform) return false; const t = c.getTransform(), d = (t.a * t.d - t.b * t.c) * (m[0] * m[3] - m[1] * m[2]); return d < 0; }
export function letters(str, x, y, size, fill, a = 0, font = '900 ', o = {}) {
  const c = ctx(), m = place(), P = pen(), back = mirrored(); c.save(); c.transform(m[0], m[1], m[2], m[3], m[4], m[5]); c.translate(x, y); c.rotate(a); if (back) c.scale(-1, 1); c.font = font + size + 'px "Archivo Black", "Arial Black", Impact, sans-serif'; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = size * 0.3 * (P.lw || 1); c.strokeStyle = P.ink; c.strokeText(str, 0, 0); c.fillStyle = fill; c.fillText(str, 0, 0); c.restore();
}
/** The usual extras: tears, sweat, the vein. */
export function extras(s, veinAt, col) { vein(s, veinAt[0], veinAt[1], col); sweat(s); }
export { small, heart, starShape };
/** Shade a body silhouette on its far side: a broad soft dark. */
export const shadeSide = (P) => loop(P, 'rgba(43,16,48,.26)', 0);
export { sin, cos };
/** A point of head space, in body space (no squash): for hair that hangs from the head but is drawn outside it. */
export function hp(s, x, y) { const h = headOf(s), c = cos(h.a), n = sin(h.a); return [h.x + (x * s.v.fw * c - y * n) * h.s, h.y + (x * s.v.fw * n + y * c) * h.s]; }
/** A hanging lock as one smooth sheet: its knots, pushed out to one side by w (side -1 or 1). */
export function edge(s, i, side, W, k = 1) { const N = s.locks[i], z = s.hs; return N.map((n, j) => { const a = N[Math.max(0, j - 1)], b = N[Math.min(N.length - 1, j + 1)], g = Math.atan2(b.y - a.y, b.x - a.x); return [n.x - sin(g) * W[j] * z * side * k, n.y + cos(g) * W[j] * z * side * k]; }); }
