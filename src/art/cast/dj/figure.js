// DJ SLURPQUAKE, PUT TOGETHER: a hoodie three sizes too big with a speaker on the chest that beats, big soft claws, and a slushie the size of a bin.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror } from '../kit/parts.js';
import { fins, faceShape, features, brow, visor, headphones } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, pump = 0.5 + 0.5 * sin(s.beat * Math.PI * 2); push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[40, -100 - sh], [100, -90 - sh], [160, -70 - sh], [186, -30 - sh], [180, 30], [164, 110], [160, 220], [166, 360]]), p.cloth, 6.4); loop([[160, -70 - sh, 1], [184, -28 - sh], [178, 30], [160, 110], [156, 220], [162, 360, 1], [110, 360], [120, 100], [140, 0]], p.clothS, 0); brush([[-164, -30], [-160, 60], [-150, 150]], 14, p.clothH, 0.1, 0.1);
  for (const q of [-1, 1]) { tube([[q * 40, -80, 5], [q * 46, -20, 5], [q * 42, 50, 6]], p.string, 3.4, 4); dot(q * 42, 58, 9, 11, p.string, 3.4); }
  push(0, 100); dot(0, 0, 66, 66, p.boxS, 5); dot(0, 0, 54, 54, p.box, 4); fade(0.4 + pump * 0.4, () => dot(0, 0, 40 + pump * 6, 40 + pump * 6, p.led)); dot(0, 0, 24 + pump * 5, 24 + pump * 5, p.ink, 3.6); dot(-8, -8, 7, 5, p.boxH); pop(); // the speaker in his chest. Off stage it is turned all the way down
  loop([[-120, -96 - sh, 1], [0, -40], [120, -96 - sh, 1], [140, -70 - sh], [0, 4], [-140, -70 - sh]], p.clothS, 5, 5); pop();
  const c = ch, nx = h.x - sin(h.a) * 100 * h.s, ny = h.y + 100 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 70 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 80 * c.s + ny) / 2, 64], [nx, ny, 70 * h.s]], p.skin, 5.5); loop([[nx - 60 * h.s, ny], [nx + 60 * h.s, ny], [nx + 58 * h.s, ny + 70 * h.s], [nx - 58 * h.s, ny + 50 * h.s]], p.belly, 0);
}
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 46), at(0.2, 48), at(0.5, 42), at(0.84, 40)], p.cloth, 5.6); brush([off(0.1, 28 * sd), off(0.5, 26 * sd), off(0.8, 24 * sd)], 16, p.clothS); for (const u of [0.86, 0.9]) brush([off(u, -34), off(u + 0.01, 0), off(u, 34)], 5, p.clothS, 0.9, 0.9, 3); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 42), at(0.86, 40)], p.cloth, 5.6); tube([at(0.84, 30), at(0.94, 28), at(1, 22)], p.skin, 5);
}
/** The slushie. Blue raspberry, of course, with a straw that has been chewed. */
function slush(s) { const { p, t } = s; push(0, -80, 0.08); tube([[20, -120, 5], [26, -180, 5], [50, -200, 5]], p.phone, 3.6, 3); dot(0, -86, 50, 20, p.slush, 4.6); loop([[-50, -80, 1], [50, -80, 1], [40, 60, 1], [-40, 60, 1]], p.cup, 5.2, 2); brush([[-36, -60], [-30, 40]], 8, '#fff', 0.5, 0.5, 2); loop([[-46, -20, 1], [46, -20, 1], [44, 10, 1], [-44, 10, 1]], p.led, 0, 2); for (let i = 0; i < 3; i++) dot(-20 + i * 20, -96 + sin(t * 3 + i) * 3, 8, 6, p.slushH); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.white, long: 0.7, fat: 1.5 }, held = v.prop > 0.5 ? () => slush(s) : null;
  frame(m, b); fins(s); unframe(); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); faceShape(s); features(s); brow(s, -1); brow(s, 1); visor(s); headphones(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
