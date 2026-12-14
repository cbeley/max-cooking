// PARTS the cast shares: where a head sits, arms, hands, tears and sweat. Heads, eyes, mouths and hair are not shared: every face is its owner's.
import { TAU, clamp, lerp, mat, mul, loop, tube, brush, dot, push, pop, begin, scale } from '../../encora/ink.js';
import { headAt, chestAt } from './rig.js';

const { sin, cos, abs, max, min, hypot, exp } = Math;
export { headAt, chestAt };
export const mirror = (P) => [...P, ...P.slice().reverse().map((q) => [-q[0], q[1], q[2]])];
export const flip = (P) => P.map((q) => [-q[0], q[1], q[2]]);
export function start(c, s, o) { begin(c, { ink: s.p.ink, lw: o.lw, deform: s.D2, boil: Math.floor(s.t * 9), boilAmt: s.m.sway ? 0.35 : 0.12 }); s.floor = o.floor == null ? 400 : o.floor; s.hs = headAt(s).s; }
/** Head placement, with squash and the smear along its own velocity. */
export function headMatrix(s) {
  const { v, t, hv } = s, h = headAt(s), sk = v.shake, x = h.x + sin(t * 91) * sk * 5, y = h.y + cos(t * 77) * sk * 4, sp = hypot(hv[0], hv[1]), k = clamp((sp - 260) / 5200, 0, 0.5), q = clamp(v.sq, -0.5, 0.9); let m = mat(x, y, h.a, h.s * (1 - q * 0.62), h.s * (1 + q));
  if (k > 0) { const a = Math.atan2(hv[1], hv[0]); m = mul(mul([1, 0, 0, 1, x, y], mul(mul(mat(0, 0, a, 1, 1), [1 + k, 0, 0, 1 - k * 0.45, 0, 0]), mat(0, 0, -a, 1, 1))), mul([1, 0, 0, 1, -x, -y], m)); } return m;
}
/** The head's own bend: melting, and twisting like taffy. */
export function bender({ v, t }) {
  const ml = v.melt, tw = v.twist; if (ml < 0.02 && abs(tw) < 0.02) return null;
  return (x, y, o) => { if (tw) { const a = tw * exp(-(x * x + y * y) / 14000) * 1.6, C = cos(a), S = sin(a), X = x * C - y * S; y = x * S + y * C; x = X; } if (ml > 0) { const d = clamp((y + 90) / 200, 0, 1.4); y += ml * d * d * (30 + 30 * sin(x * 0.052 + 1.2 + t * 0.8)); x += ml * d * 8 * sin(y * 0.04 + t * 1.4); } o[0] = x; o[1] = y; };
}
/** Where an arm goes. side -1 is the viewer's left. D.arm = { x, y } is the shoulder, z the size of the hand. */
export function armOf(s, side) {
  const { v, D } = s, ch = chestAt(s), L = side < 0, k = L ? 'l' : 'r', hd = headAt(s), front = v[k + 'f'] > 0.5, over = v[k + 'f'] > 0.2, a = v[k + 'a'], B = v[k + 'b'], AX = D.arm.x, AY = D.arm.y, sx = ch.x + (side * AX * cos(ch.a) - AY * sin(ch.a)) * ch.s, sy = ch.y + (side * AX * sin(ch.a) + AY * cos(ch.a)) * ch.s - v.sh; let x = v[k + 'x'], y = v[k + 'y'];
  if (front) { x = hd.x + x * hd.s; y = hd.y + y * hd.s; } else { x += v.x * 0.5; y += v.y * 0.3; y = min(y, s.floor + 20); } const z = (D.arm.z || 1) * (front ? lerp(1, hd.s, 0.7) : 1 + v.lean * 0.22);
  if (front && v.lean > 0.8) return { sx: x + side * 210, sy: y + 560, mx: x + side * 150, my: y + 250, x, y, a, s: hd.s * 0.86, wx: x - sin(a) * 12, wy: y + 12, side, L, front, over }; return { sx, sy, mx: (sx + x) / 2 + side * B, my: (sy + y) / 2 + v[k + 'd'], x, y, a, s: z, wx: x - sin(a) * 12 * z, wy: y + cos(a) * 12 * z, side, L, front, over };
}
/** The line of an arm: at(u, width) gives a point, ang(u) its direction, off(u, o) a point o units beside it. */
export function armLine(A) {
  const { sx, sy, mx, my, wx, wy, s: z } = A, X = lerp(mx, mx * 2 - (sx + wx) / 2, 0.75), Y = lerp(my, my * 2 - (sy + wy) / 2, 0.75), at = (u, w) => [(1 - u) * (1 - u) * sx + 2 * u * (1 - u) * X + u * u * wx, (1 - u) * (1 - u) * sy + 2 * u * (1 - u) * Y + u * u * wy, w * z], ang = (u) => { const a = at(u - 0.04, 1), b = at(u + 0.04, 1); return Math.atan2(b[1] - a[1], b[0] - a[0]); }; return { at, ang, off: (u, o, w = 1) => { const q = at(u, 1), g = ang(u); return [q[0] - sin(g) * o * z, q[1] + cos(g) * o * z, w]; }, z };
}
/** A hand. o = { col, shade, nail (colour or null), long (nail length), fat (finger width), held(), sleeve }. Its own space: wrist at 0,0, fingers up. */
export function hand(s, A, o) {
  const { v } = s, k = A.L ? 'L' : 'R', sk = o.col, m = A.L ? -1 : 1, fat = o.fat || 1, long = o.long == null ? 1 : o.long; push(A.x, A.y, A.a, A.s * -m, A.s);
  const F = (i, bx, by, w, lw) => { const a = v[k + i * 3], l = v[k + (i * 3 + 1)], c = v[k + (i * 3 + 2)], x1 = bx + sin(a) * l * 0.5, y1 = by - cos(a) * l * 0.5, b = a + c, x2 = x1 + sin(b) * l * 0.5, y2 = y1 - cos(b) * l * 0.5, q = a + c * 1.25; w *= fat; tube([[bx, by, w], [x1, y1, w * 0.9], [x2, y2, w * (o.nail ? 0.6 : 0.74)]], sk, lw == null ? 4.4 : lw, 5); if (o.nail && lw !== 0 && !(abs(c) > 1.9)) { push(x2, y2, q); loop([[-w * 0.5, 5], [-w * 0.44, -5], [0, -6 - 12 * long, long > 0.7 ? 1 : 0], [w * 0.44, -5], [w * 0.5, 5], [0, 8]], o.nail, 2.4, 4); pop(); } };
  if (o.held) o.held(); F(3, 16, -28, 7.4); F(2, 6, -34, 8.2); F(1, -5, -35, 8.4); F(0, -15, -30, 8.2); loop([[-19, -8], [-19, -34], [-4, -41], [15, -36], [20, -12], [11, 9], [-10, 9]], sk, 4.4); F(0, -15, -30, 7.6, 0); loop([[-17, -10], [-16, -31], [-4, -35], [13, -31], [17, -12], [9, 11], [-9, 11]], sk, 0); if (o.palm) o.palm(); F(4, -13, -6, 8.4); brush([[12, -2], [15, -16], [10, -28]], 5, o.shade); pop();
}
export function tears(s, side, X, Y, w = 1) { const { v, p, t } = s, b = min(1, v.tear); if (b < 0.05) return; tube([[X + side * 4, Y + 18, 5 * w], [X + side * 11, Y + 52, (8 * b + 1) * w], [X + side * 9 + sin(t * 6) * 3, Y + 50 + 58 * b, (11 * b + 1) * w]], p.tear, 3.2); dot(X + side * 6, Y + 46 + 58 * b, 2.6, 5 * b, '#fff'); }
export function sweat(s, at = [[-96, -46], [102, -26], [88, -6]]) { const { v, p, t } = s; if (v.sweat > 0.2) at.forEach(([x, y0], i) => { const u = (t * 0.9 + i * 0.37) % 1, y = y0 + u * 70; loop([[x, y - 15, 1], [x + 8, y], [x, y + 8], [x - 8, y]], p.tear, 3, 4); }); }
export function vein(s, x, y, col) { const { v, t } = s; if (v.vein < 0.3) return; push(x, y, 0.2 + sin(t * 20) * 0.05, 0.9 * v.vein); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; brush([[cos(a) * 8 - sin(a) * 20, sin(a) * 8 + cos(a) * 20], [cos(a) * 9, sin(a) * 9], [cos(a) * 24 + sin(a) * 6, sin(a) * 24 - cos(a) * 6]], 9, col, 0.5, 0.3); } pop(); }
export const heart = (x, y, h, col, lw = 0) => loop([[x, y + 13 * h, 1], [x - 13 * h, y], [x - 11 * h, y - 11 * h], [x - 4 * h, y - 11 * h], [x, y - 6 * h, 1], [x + 4 * h, y - 11 * h], [x + 11 * h, y - 11 * h], [x + 13 * h, y]], col, lw, 5);
export const starShape = (x, y, r, col, lw = 0, a0 = 0, inner = 0.45) => { const q = []; for (let i = 0; i < 10; i++) { const a = a0 - Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * inner : r; q.push([x + cos(a) * R, y + sin(a) * R, 1]); } return loop(q, col, lw, 2); };
export const swirl = (t, col, w = 8, k = 1) => { const q = []; for (let i = 0; i < 26; i++) { const a = i * 0.62 - t * 9, R = i * 1.35 * k; q.push([cos(a) * R, sin(a) * R]); } brush(q, w, col, 0.6, 0.9, 4); };
/** A curl: a fat comma that winds in on itself. */
export const curl = (x, y, r, a, dir, w, col, turns = 0.8) => { const q = []; for (let i = 0; i < 8; i++) { const u = i / 7, g = a + dir * u * turns * TAU, R = r * (1 - u * 0.78); q.push([x + cos(g) * R, y + sin(g) * R]); } brush(q, w, col, 0.2, 0.5, 3); };
/** Is this drawn small? Then leave out what nobody can see. */
export const small = () => scale() < 0.3;
