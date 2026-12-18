// SIR LOIN, PUT TOGETHER: shining plate on the shoulders, a red and gold tabard with a gravy boat on it, gauntlets, and a ladle carried like a sword,
// because the Sacred Gravy Boat must be served properly when he finds it. It is on the shelf behind him.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small } from '../kit/parts.js';
import { plume, helmBack, hair, faceShape, helmFront, visor, features, brow } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[40, -100 - sh], [110, -94 - sh], [160, -70 - sh], [176, -20 - sh], [160, 60], [150, 200], [154, 360]]), p.steel, 6.2); loop([[150, -70 - sh, 1], [174, -18 - sh], [158, 60], [148, 200], [150, 360, 1], [110, 360], [118, 120], [130, 0]], p.steelS, 0); brush([[-160, -30 - sh], [-150, 60], [-140, 160]], 14, p.steelH, 0.1, 0.1);
  loop([[-96, -90, 1], [96, -90, 1], [104, 360, 1], [-104, 360, 1]], p.tab, 5); loop([[0, -90], [96, -90], [104, 360], [0, 360]], p.tab2, 0); loop([[40, -90], [96, -90], [104, 360], [60, 360]], p.tabS, 0, 2); brush([[-80, -80], [80, -80]], 10, p.gold, 0.9, 0.9, 2); // quartered, red and gold
  push(0, 60, -0.1); dot(0, 0, 54, 54, p.gold, 4.6); dot(0, 0, 44, 44, p.tab, 0); loop([[-34, 6], [26, 6], [44, -12, 1], [30, 22], [-26, 22], [-38, 10]], p.gold, 3.6, 3); tube([[-34, 4, 3], [-44, -10, 3], [-34, -14, 3]], p.gold, 3, 3); pop(); // the crest: a gravy boat. Not that one; he is still looking for that one
  pop(); for (const q of [-1, 1]) { push(ch.x + q * 132, ch.y - 70 - sh, q * 0.2); for (let i = 0; i < 3; i++) loop([[-60, i * 26 - 30], [0, i * 26 - 50], [60, i * 26 - 30], [62, i * 26 + 4], [-62, i * 26 + 4]], i % 2 ? p.steelS : p.steel, 4.6, 4); brush([[-40, -34], [20, -44]], 6, p.steelH, 0.3, 0.3, 3); pop(); } // pauldrons
  const c = ch, nx = h.x - sin(h.a) * 140 * h.s, ny = h.y + 140 * h.s; tube([[c.x, c.y - 80 - sh, 44], [nx, ny, 40 * h.s]], p.mail, 5.4); if (!small()) for (let i = 0; i < 4; i++) brush([[lerp(c.x, nx, i / 4) - 36, lerp(c.y - 80 - sh, ny, i / 4)], [lerp(c.x, nx, i / 4) + 36, lerp(c.y - 80 - sh, ny, i / 4)]], 4, p.mailS, 0.9, 0.9, 2); // a chain mail neck
}
function arm(s, A, part) {
  const { p, v } = s, { at, off } = armLine(A), sd = A.side, fx = A.L ? clamp(v.flex) : 0; if (part !== 2) { tube([at(0, 34), at(0.25, 32 + fx * 16), at(0.5, 28), at(0.84, 26)], p.steel, 5.4); brush([off(0.1, 22 * sd), off(0.45, 18 * sd), off(0.8, 16 * sd)], 12, p.steelS); brush([off(0.12, -20 * sd), off(0.4, -18 * sd)], 8, p.steelH, 0.2, 0.2); dot(...at(0.5, 1).slice(0, 2), 26, 22, p.steel, 4.6); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 28), at(0.84, 26)], p.steel, 5.4); tube([at(0.82, 34), at(0.9, 32)], p.steelS, 4.6);
  if (fx > 0.3) fade(fx, () => { const q = at(0.3, 1); for (let i = 0; i < 3; i++) brush([[q[0] - 50 - i * 10, q[1] - 40 + i * 20], [q[0] - 70 - i * 14, q[1] - 46 + i * 20]], 5, '#fff', 0.9, 0.9, 2); }); // the flex. There are lines to show you
}
/** The ladle: long, silver, carried like a blade. A drop of gravy forms on it and never quite falls. */
function ladle(s) { const { p, t } = s; push(4, -40, 0); tube([[0, 80, 8], [0, -40, 8]], p.tab, 3.6, 2); tube([[-40, -40, 8], [40, -40, 8]], p.gold, 3.4, 2); tube([[0, -40, 6], [4, -200, 6], [0, -230, 6]], p.silver, 3.6, 3); push(0, -260); dot(0, 0, 36, 30, p.silver, 4.6); dot(0, -6, 28, 18, p.gravy); dot(-8, -10, 8, 4, p.gravyH); brush([[-24, 10], [-10, 22]], 5, '#fff', 0.5, 0.5, 2); pop(); const u = (t * 0.5) % 1; dot(30, -250 + u * 30, 5 + u * 3, 6 + u * 5, p.gravy, 2.4); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.steel, shade: p.steelS, nail: null, fat: 1.25 }, held = v.prop > 0.5 ? () => ladle(s) : null;
  frame(m, b); plume(s); helmBack(s); unframe(); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); faceShape(s); hair(s); features(s); brow(s, -1); brow(s, 1); helmFront(s); visor(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
