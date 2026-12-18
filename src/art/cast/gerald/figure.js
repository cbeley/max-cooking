// GERALD, PUT TOGETHER: a ghost in his Sunday best. A sky blue cardigan over a shirt and a bow tie, Ethel's pink gingham napkin tucked in, and no legs, just a tail
// that curls like smoke. In one hand his pocket watch, stopped at the time he was meant to be home. It is a joke between them. Mostly.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small } from '../kit/parts.js';
import { hair, faceShape, features, brow } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  const tail = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = lerp(150, -150, u); tail.push([x + sin(t * 2 + u * 6) * 10, 300 + (i % 2 ? 40 : 0) + sin(t * 3 + u * 9) * 14]); } fade(0.3, () => loop([[-170, -40], [-60, -110], [60, -110], [170, -40], [180, 200], ...tail.map(([x, y]) => [x * 1.1, y + 30])], p.glow, 0, 4)); // the glow he gives off
  loop([[30, -94 - sh], [80, -88 - sh], [124, -70 - sh], [142, -30 - sh], [136, 40], [148, 180], ...tail, [-148, 180], [-136, 40], [-142, -30 - sh], [-124, -70 - sh], [-80, -88 - sh], [-30, -94 - sh]], p.cloth, 6, 5); loop([[124, -70 - sh, 1], [140, -28 - sh], [134, 40], [146, 180], [140, 300], [90, 300], [96, 110], [110, 10]], p.clothS, 0, 4); brush([[-128, -30 - sh], [-124, 60], [-130, 170]], 12, p.clothH, 0.1, 0.1);
  loop([[-56, -92], [56, -92], [54, 40], [0, 140, 1], [-54, 40]], p.shirt, 4.4); for (const q of [-1, 1]) { loop([[q * 44, -96 - sh, 1], [q * 84, -84 - sh], [q * 76, 20], [q * 30, 220, 1], [q * 26, 110], [q * 40, -20]], q > 0 ? p.clothS : p.cloth, 4.6, 5); for (const y of [40, 110, 180]) dot(q * 40 - q * y * 0.06, y, 7, 7, p.button, 2.6); }
  push(0, -78 - sh * 0.5); const fl = sin(t * 1.9) * 4; loop([[-64, -8], [64, -8], [44, 60 + fl, 1], [0, 112 + fl, 1], [-44, 60 - fl, 1]], p.check, 4.4, 4); if (!small()) for (let i = -2; i <= 2; i++) { brush([[i * 22, -6], [i * 14, 90 + fl]], 9, p.checkS, 0.6, 0.3, 2); brush([[-56 + abs(i) * 6, i * 22 + 40], [56 - abs(i) * 6, i * 22 + 40]], 8, p.checkS, 0.6, 0.6, 2); } pop(); // Ethel's napkin, so he does not spill. He cannot spill. She tucks it in anyway
  push(0, -88 - sh * 0.6, sin(t * 2) * 0.05); for (const q of [-1, 1]) loop([[q * 4, 0], [q * 40, -20], [q * 46, 2], [q * 40, 20], [q * 4, 6]], p.tie, 4); dot(0, 2, 10, 10, p.tie, 4); pop(); pop();
  const c = ch, nx = h.x - sin(h.a) * 140 * h.s, ny = h.y + 140 * h.s; tube([[c.x + sin(c.a) * 50, c.y - 70 * c.s - sh, 34 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 30], [nx, ny, 34 * h.s]], p.skin, 5.2); loop([[nx - 30 * h.s, ny - 8], [nx + 30 * h.s, ny - 8], [nx + 28 * h.s, ny + 50 * h.s], [nx - 28 * h.s, ny + 34 * h.s]], p.skinS, 0);
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 30), at(0.2, 28), at(0.5, 24), at(0.82, 22), at(0.86, 24)], p.cloth, 5.2); brush([off(0.1, 18 * sd), off(0.45, 16 * sd), off(0.8, 14 * sd)], 11, p.clothS); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 24), at(0.86, 24)], p.cloth, 5.2); tube([at(0.84, 25), at(0.88, 25), at(0.91, 24)], p.clothH, 4); tube([at(0.9, 16), at(0.97, 14)], p.skin, 4.2);
}
/** The pocket watch, on its chain. The hands are stopped; when he looks at it (v.watch) it opens and he sighs. */
function watch(s) {
  const { p, t, v } = s, k = clamp(v.watch); push(8, -50, -0.1 + k * 0.3); tube([[0, 20, 2], [-30, 80, 2], [-60, 120, 2]], p.gold, 2, 4); dot(0, 0, 36, 36, p.gold, 4.4); dot(0, 0, 28, 28, p.face, 2.6); for (let i = 0; i < 12; i++) { const g = i / 12 * Math.PI * 2; dot(sin(g) * 22, -cos(g) * 22, 2, 2, p.ink); }
  brush([[0, 0], [10, -14]], 4, p.ink, 1, 0.3, 2); brush([[0, 0], [0, -22]], 3, p.ink, 1, 0.3, 2); dot(0, -40, 8, 6, p.gold, 3); dot(-10, -10, 6, 4, '#fff'); if (k > 0.2) { push(0, -36, -1.6 * k); dot(0, 36, 36 * (1 - k * 0.4), 36, p.gold, 4); pop(); } pop();
}
export function figure(c, s, o) {
  s.D2.wav = clamp(s.v.wav, 0, 3) * 4; start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: null, fat: 1 }, held = v.prop > 0.5 ? () => watch(s) : null;
  torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); faceShape(s); features(s); brow(s, -1); brow(s, 1); hair(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
