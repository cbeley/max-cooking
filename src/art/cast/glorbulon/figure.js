// GLORBULON, PUT TOGETHER: a midnight tailcoat with hot pink satin lapels, a napkin tucked in at the collar (he is always ready), a red bow tie,
// white gloves with red cuffs, and in one hand a silver fork with a very small, very worried moon on it.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror } from '../kit/parts.js';
import { faceShape, features, brow, monocle, hat, ring, bowtie } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), sh = v.sh, br = sin(t * 1.1) * 2; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[40, -104 - sh], [96, -96 - sh], [150, -80 - sh], [176, -40 - sh], [166, 20], [150, 110], [146, 220], [152, 360]]), p.cloth, 6.2); loop([[150, -80 - sh, 1], [174, -38 - sh], [164, 20], [146, 110], [142, 220], [148, 360, 1], [96, 360], [104, 120], [124, 10]], p.clothS, 0); brush([[-156, -40 - sh], [-150, 40], [-140, 130]], 14, p.clothH, 0.1, 0.1);
  for (const [x, y, r] of [[-130, 40, 4], [-100, 150, 3], [128, 70, 3], [110, 200, 4], [-140, 230, 3]]) dot(x, y, r, r, p.clothH); // a few stars in the cloth: it was cut from the same night as his head
  loop([[-60, -96], [60, -96], [56, 20], [0, 210, 1], [-56, 20]], p.shirt, 4.4); for (const y of [40, 90, 140]) dot(0, y + br, 6, 6, p.gold, 3); // the shirt front
  for (const q of [-1, 1]) { loop([[q * 44, -100 - sh, 1], [q * 96, -92 - sh], [q * 96, -20], [q * 60, 80], [q * 34, 230, 1], [q * 26, 130], [q * 34, 20], [q * 52, -50]], q > 0 ? p.lapelS : p.lapel, 5, 5); brush([[q * 84, -80 - sh], [q * 80, -20], [q * 54, 80]], 7, p.lapelH, 0.1, 0.1); } // satin lapels
  push(-118, -24, -0.1); loop([[-20, 0], [-8, -26], [4, -8], [16, -30], [24, 0]], p.lapel, 3.4, 3); pop(); // a pocket square, folded into two points
  push(0, -64 - sh * 0.5); const fl = sin(t * 1.7) * 4; loop([[-70, -10], [70, -10], [50, 60 + fl, 1], [0, 132 + fl * 1.4, 1], [-50, 60 - fl, 1]], p.napkin, 4.6, 4); loop([[20, -6], [66, -6], [46, 60 + fl], [6, 126 + fl * 1.4], [24, 40]], p.napkinS, 0, 3); brush([[-52, 4], [-30, 50], [-6, 110]], 6, '#fff', 0.2, 0.2, 3); dot(0, 40, 14, 14, p.gold, 2.6); dot(0, 40, 6, 6, p.goldS); pop(); // the napkin, embroidered with his crest, which is a plate
  pop();
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 36), at(0.2, 34), at(0.5, 28), at(0.8, 25), at(0.84, 25)], p.cloth, 5.4); brush([off(0.1, 22 * sd), off(0.45, 20 * sd), off(0.78, 16 * sd)], 13, p.clothS); brush([off(0.12, -20 * sd), off(0.4, -18 * sd)], 7, p.clothH, 0.2, 0.2); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 26), at(0.84, 25)], p.cloth, 5.4); tube([at(0.82, 27), at(0.88, 27), at(0.93, 25)], p.cuff, 4.6); brush([off(0.84, -14), off(0.9, -14)], 5, p.cuffH, 0.5, 0.5, 2);
}
/** The fork, and on it a small moon who has seen how this ends. It sweats. When he is being a black hole it is on its way in. */
function fork(s) {
  const { p, t, v } = s, k = clamp(v.vortex); push(6, -40, 0.06); tube([[0, 70, 7], [0, -60, 7], [0, -110, 9]], p.silver, 3.6, 3); brush([[-3, 60], [-3, -90]], 4, '#fff', 0.4, 0.4, 2);
  loop([[-30, -104], [30, -104], [30, -126], [-30, -126]], p.silver, 3.6, 2); for (const x of [-26, -9, 9, 26]) tube([[x, -118, 5], [x, -190, 4.5]], p.silver, 3.4, 2);
  push(0, -196 + sin(t * 6) * 2 * (1 - k), sin(t * 9) * 0.1 * k, 1 - k * 0.3); dot(0, 0, 34, 34, p.moon, 4.4); dot(8, 8, 30, 30, p.moonS); dot(-4, -4, 29, 29, p.moon); for (const [x, y, r] of [[14, -14, 7], [-16, 14, 5], [16, 16, 4]]) dot(x, y, r, r, p.moonS); brush([[-22, -16], [-14, -24]], 5, '#fff', 0.5, 0.5, 2);
  dot(-10, -2, 3.6, 4.6, p.ink); dot(6, -2, 3.6, 4.6, p.ink); dot(-2, 10, 4, 4 + k * 4, p.ink); loop([[24, -24, 1], [30, -14], [24, -10], [18, -14]], p.tear, 2.4, 3); pop(); pop(); // a face on the moon: o o, and a little o
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.glove, shade: p.gloveS, nail: null, fat: 1.12 }, held = v.prop > 0.5 ? () => fork(s) : null;
  frame(m, b); ring(s, true); unframe(); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); faceShape(s); features(s); brow(s, -1); brow(s, 1); monocle(s); hat(s); ring(s, false); bowtie(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
