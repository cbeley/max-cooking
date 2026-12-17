// BARON, PUT TOGETHER: a midnight velvet tailcoat, a gold waistcoat, a wing collar starched to the point of law, white gloves, a napkin on the arm and tea in the hand.
// Not a baron. Baron Dobbs, waiter. He dresses like this so that nobody asks.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror } from '../kit/parts.js';
import { ear, hair, faceShape, features, brow, monocle } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.2) * 2; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -98 - sh], [70, -90 - sh], [112, -74 - sh], [132, -44 - sh], [124, 10], [112, 90], [108, 200], [114, 360]]), p.cloth, 6); loop([[108, -74 - sh, 1], [130, -42 - sh], [122, 10], [110, 90], [104, 200], [110, 360, 1], [66, 360], [74, 120], [92, 20]], p.clothS, 0); brush([[-116, -40 - sh], [-112, 30], [-104, 110]], 12, p.clothH, 0.1, 0.1); brush([[-70, -80 - sh], [-96, -60 - sh], [-112, -20]], 7, p.clothH, 0.1, 0.1);
  loop([[-44, -90], [44, -90], [50, 10], [42, 200, 1], [-42, 200, 1], [-50, 10]], p.vest, 4.4); loop([[10, -80], [44, -88], [48, 10], [40, 200], [14, 200]], p.vestS, 0); for (const y of [40, 84, 128]) { dot(0, y + br, 6, 6, p.gold, 3.2); dot(-2, y - 2 + br, 2, 2, p.goldH); } push(0, 100 + br); tube([[4, -6, 2], [30, 6, 2.2], [52, -4, 2]], p.gold, 2.4, 4); pop(); // a watch chain: he is never late, only asleep
  loop([[-34, -92, 1], [34, -92, 1], [20, 10], [0, 30, 1], [-20, 10]], p.shirt, 4); brush([[0, -40], [0, 20]], 3, p.shirtS, 0.4, 0.8, 3); for (const y of [-20, 4]) dot(0, y, 3.6, 3.6, p.shirtS);
  for (const q of [-1, 1]) { loop([[q * 34, -92 - sh, 1], [q * 70, -84 - sh], [q * 66, -30], [q * 44, 60], [q * 30, 200, 1], [q * 20, 120], [q * 26, 20], [q * 38, -50]], q > 0 ? p.clothS : p.cloth, 4.8, 5); brush([[q * 60, -76 - sh], [q * 58, -30], [q * 40, 60]], 6, q > 0 ? p.cloth : p.clothH, 0.1, 0.1); }
  dot(-56, -36, 10, 10, p.flower, 3.4); dot(-56, -36, 4, 4, p.gold); pop(); // a carnation, every day, from his own pocket money
  const c = ch, nx = h.x - sin(h.a) * 140 * h.s, ny = h.y + 140 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 30 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 78 * c.s + ny) / 2, 26], [nx, ny, 32 * h.s]], p.skin, 5.5); loop([[nx - 30 * h.s, ny - 8], [nx + 30 * h.s, ny - 8], [nx + 28 * h.s, ny + 60 * h.s], [nx - 28 * h.s, ny + 40 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); tube([[-44, -92, 11], [0, -86, 12], [44, -92, 11]], p.shirt, 4.6); for (const q of [-1, 1]) loop([[q * 6, -96], [q * 36, -108], [q * 44, -90, 1], [q * 28, -74, 1]], p.shirt, 4, 4); // the wing collar
  loop([[-4, -86], [-38, -104], [-46, -84], [-40, -66], [-4, -80]], p.tie, 4); loop([[4, -86], [38, -104], [46, -84], [40, -66], [4, -80]], p.tie, 4); dot(0, -84, 10, 9, p.tie, 4); brush([[-34, -94], [-20, -90]], 3, p.tieH, 0.5, 0.5, 2); pop();
}
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 32), at(0.2, 32), at(0.5, 26), at(0.78, 23), at(0.86, 22)], p.cloth, 5.4); brush([off(0.1, 20 * sd), off(0.45, 18 * sd), off(0.8, 14 * sd)], 13, p.clothS); brush([off(0.12, -18 * sd), off(0.4, -16 * sd)], 7, p.clothH, 0.2, 0.2); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 24), at(0.86, 22)], p.cloth, 5.4); tube([at(0.82, 22), at(0.88, 22), at(0.92, 20)], p.shirt, 4.4); dot(...off(0.86, 0).slice(0, 2), 5, 5, p.gold, 2.6);
  if (A.L && !A.front) { const q = at(0.5, 1); push(q[0], q[1], -0.2 * sd); loop([[-34, -14], [34, -18], [40, 40], [26, 110, 1], [6, 70], [-12, 104, 1], [-30, 60]], p.shirt, 4.6, 5); brush([[10, -10], [16, 50], [22, 96]], 6, p.shirtS, 0.2, 0.2); brush([[-26, -6], [-26, 40]], 5, '#fff', 0.2, 0.2); pop(); } // the napkin
}
/** Tea, with the cup a little away from the saucer, as is correct. The steam knows when he is asleep. */
function tea(s) {
  const { p, t, v } = s; push(10, -60, 0.1); dot(0, 10, 54, 12, p.china, 4); dot(0, 6, 34, 6, p.chinaS); loop([[-30, -40], [30, -40], [24, -4], [12, 4], [-12, 4], [-24, -4]], p.china, 4.4, 5); tube([[28, -34, 4], [46, -32, 4], [46, -16, 4], [26, -12, 4]], p.china, 3.4, 4); dot(0, -40, 30, 6, p.tea); brush([[-22, -28], [-14, -6]], 5, '#fff', 0.4, 0.4, 3); brush([[-30, -20], [30, -20]], 4, p.flower, 0.8, 0.8, 3);
  fade(0.7, () => { for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i * 0.5) % 1; brush([[-6 + i * 12, -50 - u * 30], [6 + i * 12 + sin(t * 3 + i) * 8, -70 - u * 40], [-4 + i * 12 + sin(t * 3 + i + 1) * 10, -96 - u * 50]], 7 * (1 - u), '#fff', 0.3, 0.1, 4); } }); pop();
}
const Z = (x, y, k) => { brush([[x - 12 * k, y - 12 * k], [x + 12 * k, y - 12 * k], [x - 12 * k, y + 12 * k], [x + 12 * k, y + 12 * k]], 7 * k, '#fff', 0.9, 0.9, 1); };
function zzz(s) { const { v, t, p } = s, h = headAt(s); if (v.snore < 0.3) return; for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; fade(min(1, (1 - u) * 2) * min(1, v.snore), () => { push(h.x + 110 + u * 90 + sin(u * 6 + i) * 12, h.y - 150 - u * 160, -0.2, 0.7 + u * 0.8); brush([[-12, -12], [12, -12], [-12, 12], [12, 12]], 13, p.ink, 0.9, 0.9, 1); Z(0, 0, 1); pop(); }); } }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.glove, shade: p.gloveS, nail: null, fat: 1 }, held = v.prop > 0.5 ? () => tea(s) : null;
  torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s); hair(s); features(s); brow(s, -1); brow(s, 1); monocle(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); } zzz(s);
}
