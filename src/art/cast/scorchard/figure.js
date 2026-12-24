// SCORCHARD, PUT TOGETHER: a pepper built like a heavyweight. Purple cape with flame trim, felt dragon wings stitched to the back of it, the tag-team title over one shoulder, wrist tape, and a microphone for promos.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, starShape } from '../kit/parts.js';
import { stem, horns, faceShape, features, brow, breath } from './head.js';

const { sin, cos, abs, max, min } = Math;
function wings(s) {
  const { v, p, t, b2 } = s, ch = chestAt(s), f = sin(t * 2.4) * 0.06 + v.flex * 0.2; for (const q of [-1, 1]) { push(ch.x + q * 110, ch.y - 70 - v.sh, q * (0.3 + f) + b2.x * 0.001, q, 1); loop([[0, 30], [40, -80], [120, -170, 1], [130, -100], [180, -110, 1], [160, -40], [210, -30, 1], [150, 30], [60, 60]], p.wing, 5.6, 5); for (const [a, b] of [[[40, -70], [120, -160]], [[60, -20], [170, -100]], [[80, 20], [200, -26]]]) brush([[20, 30], a, b], 6, p.wingS, 0.6, 0.1, 4); for (let i = 0; i < 6; i++) dot(30 + i * 22, 40 - i * 8, 2.6, 2.6, p.wingH); pop(); } // felt, with visible stitches
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, fx = v.flex; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[36, -100 - sh], [104, -92 - sh], [160, -72 - sh], [176, -30 - sh], [160, 40], [130, 110], [118, 220], [124, 360]]), p.skin, 6.2); loop([[150, -70 - sh, 1], [174, -28 - sh], [158, 40], [128, 110], [114, 220], [120, 360, 1], [80, 360], [90, 120], [120, 20]], p.skinS, 0);
  for (const q of [-1, 1]) { brush([[q * 6, -40], [q * 50 + q * fx * 6, 16], [q * 110, -6]], 7, p.skinS, 0.2, 0.2, 4); brush([[q * 40, -60], [q * 90, -50]], 8, p.skinH, 0.2, 0.2, 3); } brush([[0, -50], [0, 80]], 5, p.skinS, 0.3, 0.3, 3); for (const y of [60, 100]) for (const q of [-1, 1]) brush([[q * 10, y], [q * 40, y + 4]], 5, p.skinS, 0.3, 0.3, 2); // a six-pack, technically a pepper
  for (const q of [-1, 1]) { loop([[q * 50, -104 - sh, 1], [q * 120, -96 - sh], [q * 188, -60 - sh], [q * 196, 20], [q * 190, 360, 1], [q * 150, 360], [q * 160, 40], [q * 150, -40], [q * 100, -70]], p.cape, 5.4, 5); for (let i = 0; i < 4; i++) loop([[q * 152, 90 + i * 66], [q * (176 + (i % 2) * 6), 70 + i * 66, 1], [q * 194, 96 + i * 66]], p.fire, 0, 3); }
  pop(); const c = ch, nx = h.x - sin(h.a) * 140 * h.s, ny = h.y + 140 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 50 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 40], [nx, ny, 36 * h.s]], p.skin, 5.5);
  push(ch.x, ch.y - sh, ch.a, ch.s); for (const q of [-1, 1]) { dot(q * 52, -96, 22, 18, p.gold, 4.4); dot(q * 52, -96, 9, 8, p.fire, 0); } tube([[-52, -96, 5], [0, -86, 5], [52, -96, 5]], p.gold, 3.6, 4); // the cape clasps
  tube([[-150, -84, 30], [-60, 20, 32], [60, 130, 30], [110, 200, 30]], p.belt, 5.4, 5); push(-50, 30, 0.9); loop([[-60, -50], [60, -50], [72, 0], [60, 50], [-60, 50], [-72, 0]], p.gold, 5.4, 4); loop([[-40, -32], [40, -32], [48, 0], [40, 32], [-40, 32], [-48, 0]], p.goldS, 3.6, 4); starShape(0, 0, 28, p.gold, 3.6); dot(0, 0, 10, 10, p.fire, 3); brush([[-50, -40], [-10, -44]], 6, p.goldH, 0.3, 0.3, 2); pop(); pop(); // the belt: half of it is Rosa's
}
function arm(s, A, part) {
  const { p, v } = s, { at, off, z } = armLine(A), sd = A.side, f = v.flex; if (part !== 2) { tube([at(0, 48), at(0.14, 50), at(0.3, 46 + f * 8), at(0.46, 40), at(0.6, 36)], p.skin, 5.8); brush([off(0.06, 30 * sd), off(0.3, 30 * sd), off(0.5, 24 * sd)], 18, p.skinS, 0.2, 0.2); brush([off(0.1, -24 * sd), off(0.3, -26 * sd)], 9, p.skinH, 0.2, 0.2); }
  if (part === 1) return; tube([at(0.55, 38), at(0.78, 34), at(1, 24)], p.skin, 5.8); brush([off(0.64, 20 * sd), off(0.92, 14 * sd)], 12, p.skinS, 0.2, 0.2); tube([at(0.84, 28), at(0.9, 27), at(0.98, 24)], p.tape, 4.4, 3); brush([off(0.86, -22), off(0.95, 20)], 3, p.tapeS, 0.6, 0.6, 2);
}
/** The microphone, for promos. He cuts one every time anybody stops talking. */
function mic(s) { const { p } = s; push(0, -60, -0.1); tube([[0, 60, 9], [0, -10, 12]], p.ink, 3, 3); brush([[-3, 50], [-4, 0]], 4, '#6a5a8a', 0.5, 0.5, 2); dot(0, -32, 24, 26, p.mic, 4.4); for (const y of [-44, -32, -20]) brush([[-18, y], [18, y]], 2.6, p.ink, 0.9, 0.9, 2); dot(-8, -42, 6, 5, '#fff'); tube([[-20, -6, 4], [20, -6, 4]], p.gold, 3, 2); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: null, fat: 1.36 }, held = v.prop > 0.5 ? () => mic(s) : null;
  wings(s); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); stem(s); faceShape(s); features(s); horns(s); brow(s, -1); brow(s, 1); breath(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
