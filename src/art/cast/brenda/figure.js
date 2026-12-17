// BRENDA, PUT TOGETHER: shoulders like a loading bay, red plaid with the sleeves rolled to the elbow, a denim vest, a trucker cap, a mug the size of a bucket, and DORIS on her arm.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, heart } from '../kit/parts.js';
import { bun, faceShape, features, brow } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.4) * 2.4; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  const B = [[36, -104 - sh], [96, -94 - sh], [152, -76 - sh], [180, -36 - sh], [172, 30], [150, 100], [146, 200], [156, 360]]; loop(mirror(B), p.cloth, 6.4);
  for (let x = -150; x <= 150; x += 44) brush([[x, -96], [x + 2, 120], [x, 360]], 12, p.clothS, 0.9, 0.9, 3); for (let y = -60; y < 360; y += 50) brush([[-170, y], [0, y + 4], [170, y]], 9, p.clothS, 0.9, 0.9, 3); for (let y = -40; y < 360; y += 50) brush([[-170, y], [0, y + 4], [170, y]], 3, p.clothH, 0.9, 0.9, 3); // plaid
  loop([[150, -76 - sh, 1], [178, -34 - sh], [170, 30], [148, 100], [144, 200], [152, 360, 1], [100, 360], [110, 120], [130, 0]], 'rgba(43,16,48,.28)', 0);
  for (const q of [-1, 1]) { loop([[q * 40, -100 - sh, 1], [q * 98, -92 - sh], [q * 128, -60], [q * 124, 40], [q * 136, 360, 1], [q * 66, 360, 1], [q * 56, 120], [q * 46, 0]], p.denim, 5.4, 5); brush([[q * 108, -70], [q * 108, 60], [q * 112, 200]], 3.4, p.gold, 0.9, 0.9, 3); dot(q * 72, 40, 8, 8, p.gold, 3); } loop([[96, -88 - sh], [128, -60], [124, 40], [136, 360], [100, 360], [104, 60]], p.denimS, 0, 4);
  push(-88, 80, -0.1); loop([[-26, -20], [26, -22], [28, 20], [-24, 22]], p.denimS, 3.6, 2); heart(0, 0, 0.9, p.spot, 3); pop(); pop();
  const c = ch, nx = h.x - sin(h.a) * 120 * h.s, ny = h.y + 120 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 58 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 50], [nx, ny, 52 * h.s]], p.skin, 5.5); loop([[nx - 50 * h.s, ny - 8], [nx + 50 * h.s, ny - 8], [nx + 48 * h.s, ny + 70 * h.s], [nx - 48 * h.s, ny + 50 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); loop([[-50, -100], [0, -30, 1], [50, -100], [62, -110], [0, -10, 1], [-62, -110]], p.cloth, 4.6, 4); brush([[0, -24], [0, 60]], 4, p.clothS, 0.6, 0.6, 2); for (const y of [0, 46]) dot(0, y, 6, 6, p.white, 3); pop();
}
function arm(s, A, part) {
  const { p } = s, { at, off, z, ang } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 48), at(0.2, 50), at(0.45, 42), at(0.6, 40)], p.cloth, 5.6); for (const u of [0.15, 0.35]) brush([off(u, -44), off(u + 0.02, 0), off(u, 44)], 9, p.clothS, 0.9, 0.9, 3); brush([off(0.05, 30 * sd), off(0.45, 26 * sd)], 14, 'rgba(43,16,48,.25)', 0.2, 0.2); }
  if (part === 1) { tube([at(0.5, 44), at(0.56, 46), at(0.62, 42)], p.cloth, 5, 3); brush([off(0.56, -40), off(0.56, 40)], 8, p.clothS, 0.9, 0.9, 2); return; } tube([at(0.6, 38), at(0.78, 34), at(1, 24)], p.skin, 5.6); brush([off(0.66, 22 * sd), off(0.9, 16 * sd)], 14, p.skinS, 0.2, 0.2); tube([at(0.52, 44), at(0.57, 46), at(0.62, 42)], p.cloth, 5, 3); brush([off(0.57, -40), off(0.57, 40)], 8, p.clothS, 0.9, 0.9, 2);
  if (!A.L) { const q = at(0.78, 1); push(q[0], q[1], ang(0.78) + Math.PI / 2, 0.8); heart(0, 0, 1.6, p.spot, 3.4); tube([[-30, 4, 5], [0, -4, 5], [30, 4, 5]], p.white, 2.6, 3); pop(); } // DORIS, in a heart
}
/** The mug. It says nothing, it holds a gallon. */
function mug(s) { const { p, t } = s; push(0, -76, 0.06); tube([[40, -40, 9], [70, -36, 9], [72, 6, 9], [40, 14, 9]], p.white, 4.4, 4); loop([[-44, -60, 1], [44, -60, 1], [40, 30], [30, 42, 1], [-30, 42, 1], [-40, 30]], p.white, 5, 4); loop([[20, -56], [42, -58], [38, 30], [28, 40], [16, 40]], p.chinaS, 0, 3); dot(0, -60, 44, 9, p.coffee, 3.4); heart(0, -6, 1.3, p.spot, 3); fade(0.7, () => { for (let i = 0; i < 2; i++) { const u = (t * 0.4 + i * 0.5) % 1; brush([[-10 + i * 20, -70 - u * 30], [i * 20 + sin(t * 3 + i) * 10, -100 - u * 40], [-10 + i * 20 + sin(t * 3 + i + 1) * 12, -130 - u * 50]], 9 * (1 - u), '#fff', 0.3, 0.1, 4); } }); pop(); }
function cap(s) {
  const { p, v, b1, b2 } = s, h = v.hat, Y = -max(0, h) * 50 - v.hair * 20; push(10 + b2.x * 0.1, -186 + Y + b1.y * 0.1, -0.08 + h * 0.08 - b2.x * 0.001);
  loop([[-110, 20], [-112, -30], [-80, -76], [0, -92], [80, -76], [114, -30], [110, 20]], p.mesh, 5.6, 5); for (let x = -90; x < 100; x += 20) brush([[x, 12], [x * 0.9, -60]], 2.6, p.meshS, 0.9, 0.9, 2);
  loop([[-70, 18], [-74, -40], [-40, -82], [40, -82], [74, -40], [70, 18]], p.white, 5, 5); dot(0, -24, 26, 22, p.yolkW, 3.6); dot(4, -22, 12, 11, p.yolk, 3); dot(0, -27, 4, 3, '#fff');
  loop([[-96, 14], [0, 6], [120, 14], [186, 30, 1], [140, 46], [0, 34], [-100, 34]], p.spot, 5.4, 5); brush([[-80, 26], [60, 22], [150, 30]], 5, p.spotH, 0.3, 0.2); dot(0, -92, 12, 6, p.spot, 4); pop();
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.lip, long: 0.5, fat: 1.4 }, held = v.prop > 0.5 ? () => mug(s) : null;
  frame(m, b); bun(s, 1); unframe(); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); faceShape(s); bun(s, 0); features(s); cap(s); brow(s, -1); brow(s, 1); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
