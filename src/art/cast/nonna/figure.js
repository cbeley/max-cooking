// NONNA MAGMA, PUT TOGETHER: a black dress, a shawl, an apron with a heart that has seen a thousand Sundays, a gold locket with forty-one photos in it, and the rolling pin.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, heart } from '../kit/parts.js';
import { bun, scarf, faceShape, features, brow } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.3) * 2.4; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[40, -96 - sh], [100, -86 - sh], [150, -64 - sh], [176, -20 - sh], [180, 40], [176, 120], [180, 220], [190, 360]]), p.cloth, 6.2); loop([[150, -64 - sh, 1], [174, -18 - sh], [178, 40], [172, 120], [176, 220], [186, 360, 1], [130, 360], [140, 120], [150, 20]], p.clothS, 0); brush([[-160, -20], [-164, 80], [-160, 180]], 12, p.clothH, 0.1, 0.1);
  loop([[-110, 6 + br], [0, 20 + br], [110, 6 + br], [130, 120], [140, 360], [-140, 360], [-130, 120]], p.apron, 5.4, 5); loop([[60, 16 + br], [110, 8 + br], [128, 120], [136, 360], [90, 360], [80, 120]], p.apronS, 0, 4); for (let x = -120; x <= 120; x += 30) brush([[x, 10 + br + abs(x) * -0.06], [x + 4, 16 + br]], 5, p.lace, 0.9, 0.9, 2);
  heart(-10, 100 + br, 2.4, p.scarf, 4.6); brush([[-40, 70 + br], [-26, 60 + br]], 5, p.scarfH, 0.4, 0.4, 2); for (const [x, y] of [[50, 150], [-70, 170], [30, 200]]) dot(x, y + br, 9, 6, p.sauce); // the apron: sauce, and love
  for (const q of [-1, 1]) loop([[q * 40, -98 - sh, 1], [q * 110, -90 - sh], [q * 170, -60 - sh], [q * 186, 10], [q * 160, 30, 1], [q * 120, -20], [q * 60, -50]], p.shawl, 5, 5); pop();
  const c = ch, nx = h.x - sin(h.a) * 120 * h.s, ny = h.y + 120 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 50 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 44], [nx, ny, 48 * h.s]], p.skin, 5.5); loop([[nx - 46 * h.s, ny - 8], [nx + 46 * h.s, ny - 8], [nx + 44 * h.s, ny + 60 * h.s], [nx - 44 * h.s, ny + 40 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); tube([[-44, -90, 4], [0, -40, 4], [44, -90, 4]], p.gold, 3, 4); dot(0, -30, 16, 18, p.gold, 4); dot(-4, -34, 5, 5, p.goldH); loop([[-40, -100], [40, -100], [30, -80], [-30, -80]], p.cloth, 4, 3); pop(); // the locket
}
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 46), at(0.2, 48), at(0.5, 42), at(0.82, 36)], p.cloth, 5.6); brush([off(0.1, 28 * sd), off(0.5, 26 * sd), off(0.8, 20 * sd)], 16, p.clothS); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 40), at(0.82, 36)], p.cloth, 5.6); tube([at(0.8, 30), at(0.92, 28), at(1, 24)], p.skin, 5.4);
}
/** The mattarello: a rolling pin older than the town, which she has never once used on a person. She has pointed it at several. */
function pin(s) { const { p } = s; push(0, -50, 0.1); tube([[0, 140, 13], [0, 96, 13]], p.wood, 4.4, 3); tube([[0, 92, 30], [0, -140, 30]], p.wood, 5.4, 3); tube([[0, -144, 13], [0, -190, 13]], p.wood, 4.4, 3); brush([[-14, 80], [-14, -130]], 8, p.woodH, 0.4, 0.4, 3); brush([[16, 80], [16, -130]], 10, p.woodS, 0.4, 0.4, 3); for (const y of [40, -40]) dot(4, y, 6, 4, p.flour); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.lip, long: 0.3, fat: 1.32 }, held = v.prop > 0.5 ? () => pin(s) : null;
  torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); bun(s); scarf(s); faceShape(s); features(s); brow(s, -1); brow(s, 1); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
