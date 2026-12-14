// ROSA'S HAIR: a storm of curls that she has never once lost to. The mass is many balls of curl on two lags; the falls are chains of springs.
import { TAU, loop, brush, dot, push, pop, gather } from '../../encora/ink.js';
import { curl, flip } from '../kit/parts.js';
import { lockSet } from '../kit/pose.js';

const { sin, cos } = Math;
const FALL = [[136, -40], [160, 6], [162, 58], [158, 108], [166, 152], [158, 190]], BACK = [[170, -60], [198, -4], [204, 54], [206, 106], [196, 150]], IN = [[100, -70], [124, -36], [128, 4], [124, 42], [134, 70]];
export const LOCKS = lockSet([{ pts: FALL, w: [34, 38, 38, 35, 29, 18] }, { pts: flip(FALL), w: [34, 38, 38, 35, 29, 18] }, { pts: BACK, w: [36, 40, 38, 33, 22] }, { pts: flip(BACK), w: [36, 40, 38, 33, 22] }, { pts: IN, w: [14, 17, 17, 15, 9], front: 1 }, { pts: flip(IN), w: [14, 17, 17, 15, 9], front: 1 }]);
/** Curls that hang: each knot of the chain is a ball of curl, and they melt into one mane. */
export function falls(s, list) {
  const { p } = s, k = s.hs, each = (f) => list.forEach((i) => { const N = s.locks[i], L = LOCKS[i]; for (let j = 0; j < N.length; j++) f(N[j].x + (j % 2 ? 5 : -5) * k, N[j].y, L.w[j] * k, i % 2 ? -1 : 1, j); });
  gather(p.hair, 1, () => each((x, y, r) => dot(x, y, r, r * 0.98, 0, 5.4))); for (const [col, k2, w, n] of [[p.hairM, 0.78, 0.27, 0.85], [p.hairH, 0.52, 0.13, 0.8]]) gather(col, 0, () => each((x, y, r, d, j) => { const a = j % 2 ? -0.5 : 3.4; curl(x, y, r * k2, d > 0 ? a : Math.PI - a, d * (j % 2 ? 1 : -1), r * w, null, n); }));
}
// [x, y, radius, lag]: the cloud behind her head, fuller on the far side
const CLOUD = [[-142, 22, 44, 1], [-166, -30, 46, 1], [-158, -88, 46, .9], [-122, -140, 48, .7], [-66, -172, 48, .6], [0, -184, 50, .5], [66, -178, 50, .6], [124, -150, 50, .7], [164, -100, 48, .9], [176, -42, 48, 1], [156, 18, 46, 1], [-70, -90, 80, .3], [60, -90, 90, .3], [0, 0, 120, .1], [-128, 64, 34, 1.1], [142, 62, 36, 1.1]];
export function cloud(s) {
  const { v, p, t, b1, b2 } = s, e = v.hair, each = (f) => CLOUD.forEach(([x, y, r, l], i) => { const h = 1 + e * (0.22 + 0.1 * sin(i * 5 + t * 13)), w = sin(t * 1.4 + i * 1.7) * 1.6; f(x * h + (b1.x * 0.35 + b2.x * 0.3) * l + w, (y + 40) * h - 40 + (b1.y * 0.35 + b2.y * 0.3) * l, r, i); });
  gather(p.hair, 1, () => each((x, y, r) => loop(Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU; return [x + cos(a) * r, y + sin(a) * r * 0.96]; }), 0, 6, 4)));
  const in2 = (i) => i > 9, ang = (x, y) => Math.atan2(y + 40, x), dir = (x) => (x < 0 ? -1 : 1); gather(p.hairM, 0, () => each((x, y, r, i) => { if (!in2(i)) curl(x, y, r * 0.78, ang(x, y) - dir(x) * 1.9, dir(x), 11); })); gather(p.hairH, 0, () => each((x, y, r, i) => { if (i > 0 && i < 8) curl(x + 2, y, r * 0.5, ang(x, y) - dir(x) * 2.1, dir(x), 5); }));
}
// Curls that fall over the forehead from a parting on the near side
const FRINGE = [[-92, -116, 34, -1], [-120, -76, 26, -1], [-50, -146, 36, -1], [2, -150, 40, 1], [56, -140, 42, 1], [100, -112, 36, 1], [124, -70, 26, 1]];
export function fringe(s) {
  const { v, p, t, b1 } = s, each = (f) => FRINGE.forEach(([x, y, r, d], i) => f(x * v.fw + b1.x * 0.1 - v.turn * 6 + sin(t * 1.6 + i) * 1, y + b1.y * 0.1 - v.hair * 14, r, d, i));
  gather(p.hair, 1, () => each((x, y, r) => dot(x, y, r, r * 0.92, 0, 4.8))); gather(p.hairM, 0, () => each((x, y, r, d) => curl(x, y, r * 0.76, -2.2 + (d < 0 ? 1.2 : 0), d, 10))); gather(p.hairH, 0, () => each((x, y, r, d) => curl(x, y, r * 0.5, -2 + (d < 0 ? 1.1 : 0), d, 4.6)));
}
/** The flower over her ear. It has been to more finals than most people. */
export function flower(s, x, y, k) {
  const { p, t, b1 } = s; push(x + b1.x * 0.12, y, sin(t * 1.3) * 0.04 - b1.x * 0.004, k); for (const q of [[-0.4, p.cloth], [2.4, p.cloth]]) { push(0, 0, q[0]); loop([[-26, -20, 1], [-64, -30], [-84, -6, 1], [-58, 10], [-24, 8, 1]], '#1c8a5a', 5, 5); brush([[-30, -6], [-54, -12], [-76, -7]], 4, '#0d5a40'); pop(); }
  for (let i = 0; i < 5; i++) { push(0, 0, i * TAU / 5 + 0.3); loop([[-5, -4], [-27, -32], [-18, -56], [0, -52, 1], [19, -55], [26, -31], [6, -4]], p.rose, 4.8, 5); loop([[6, -8], [24, -31], [17, -50], [8, -30]], p.lip, 0, 4); brush([[-3, -12], [-13, -32], [-11, -44]], 5, p.roseH, 0.1, 0.1, 3); pop(); } dot(0, 0, 13, 13, p.gold, 4.4); brush([[0, 0], [8, -14], [20, -24]], 6, p.gold, 0.8, 0.9, 3); dot(21, -25, 5, 5, p.gold, 3); dot(-4, -4, 4, 3, p.goldH); pop();
}
