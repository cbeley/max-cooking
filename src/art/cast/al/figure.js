// AL, PUT TOGETHER: a wine-red three-piece suit cut to the millimetre, a darker waistcoat with a gold watch chain, a white shirt and a thin black tie,
// a noodle-yellow pocket square folded into one firm point. The pocket watch lives in his hand; it says nine minutes past, which is when pasta is done.
import { lerp, loop, tube, brush, dot, push, pop, frame, unframe } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror } from '../kit/parts.js';
import { ear, hair, faceShape, features, brow } from './head.js';

const { sin, cos } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.1) * 1.5; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -98 - sh], [74, -92 - sh], [118, -78 - sh], [138, -48 - sh], [128, 10], [116, 90], [110, 200], [114, 360]]), p.cloth, 6); // square shoulders: tailored, not padded. He would like that noted
  loop([[112, -78 - sh, 1], [136, -46 - sh], [126, 10], [114, 90], [106, 200], [110, 360, 1], [70, 360], [78, 120], [96, 20]], p.clothS, 0); brush([[-120, -44 - sh], [-116, 30], [-108, 110]], 12, p.clothH, 0.1, 0.1); brush([[-72, -84 - sh], [-100, -64 - sh], [-116, -24]], 7, p.clothH, 0.1, 0.1);
  loop([[-46, -90], [46, -90], [52, 10], [44, 200, 1], [-44, 200, 1], [-52, 10]], p.vest, 4.4); loop([[10, -80], [46, -88], [50, 10], [42, 200], [14, 200]], p.vestS, 0); for (const y of [30, 74, 118, 160]) { dot(0, y + br, 5.5, 5.5, p.gold, 3); dot(-1.6, y - 1.6 + br, 1.8, 1.8, p.goldH); }
  push(0, 96 + br); tube([[4, -4, 2], [28, 10, 2.2], [56, 4, 2.2], [70, -10, 2]], p.gold, 2.4, 4); pop(); // the chain, to the watch in his hand: on duty
  loop([[-34, -92, 1], [34, -92, 1], [18, 10], [0, 28, 1], [-18, 10]], p.shirt, 4); loop([[-7, -86], [7, -86], [10, -20], [0, 0, 1], [-10, -20]], p.tie, 3.6, 4); brush([[-2, -78], [-2, -30]], 3, p.tieH, 0.4, 0.4, 2); loop([[-9, -92], [9, -92], [6, -80], [-6, -80]], p.tie, 3.6, 2); // a thin black tie, knotted small
  for (const q of [-1, 1]) { loop([[q * 34, -94 - sh, 1], [q * 74, -86 - sh], [q * 70, -34], [q * 48, 60], [q * 34, 200, 1], [q * 22, 120], [q * 28, 20], [q * 40, -50]], q > 0 ? p.clothS : p.cloth, 4.8, 5); brush([[q * 62, -78 - sh], [q * 60, -32], [q * 44, 60]], 6, q > 0 ? p.cloth : p.clothH, 0.1, 0.1); }
  push(-76, -46); loop([[-18, 10], [18, 10], [10, -10], [2, -26, 1], [-6, -12]], p.noodle, 3.4, 3); brush([[-2, -20], [8, -4]], 3, '#fff6d0', 0.4, 0.4, 2); loop([[-22, 8], [22, 8], [22, 18], [-22, 18]], p.cloth, 3.4, 2); pop(); // the pocket square: one point, firm
  pop();
  const c = ch, nx = h.x - sin(h.a) * 140 * h.s, ny = h.y + 140 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 60 * c.s - sh, 32 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 78 * c.s + ny) / 2, 28], [nx, ny, 34 * h.s]], p.skin, 5.5); loop([[nx - 30 * h.s, ny - 8], [nx + 30 * h.s, ny - 8], [nx + 28 * h.s, ny + 60 * h.s], [nx - 28 * h.s, ny + 40 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); for (const q of [-1, 1]) loop([[q * 4, -98], [q * 40, -104], [q * 46, -86, 1], [q * 26, -78, 1]], p.shirt, 4, 4); pop(); // the collar, starched
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 33), at(0.2, 33), at(0.5, 27), at(0.78, 24), at(0.86, 23)], p.cloth, 5.4); brush([off(0.1, 20 * sd), off(0.45, 18 * sd), off(0.8, 14 * sd)], 13, p.clothS); brush([off(0.12, -18 * sd), off(0.4, -16 * sd)], 7, p.clothH, 0.2, 0.2); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 25), at(0.86, 23)], p.cloth, 5.4); tube([at(0.82, 22), at(0.88, 22), at(0.92, 20)], p.shirt, 4.4); dot(...off(0.86, 0).slice(0, 2), 5, 5, p.gold, 2.6); // cufflinks
}
/** The pocket watch, open, in his palm's own space: nine minutes past. Always nine minutes past. */
function watch(s) {
  const { p, t } = s; push(4, -56, -0.1); tube([[-30, 30, 3], [-14, 14, 3], [-4, -6, 3]], p.gold, 2.4, 4);
  dot(0, -32, 34, 34, p.gold, 4.6); dot(0, -32, 27, 27, p.white, 3); dot(-6, -40, 14, 9, '#fff'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r1 = i % 3 ? 22 : 19; brush([[sin(a) * r1, -32 - cos(a) * r1], [sin(a) * 25, -32 - cos(a) * 25]], i % 3 ? 2 : 3.4, p.ink, 0.9, 0.9, 1); }
  const m = 9 / 60 * Math.PI * 2 + sin(t * 0.5) * 0.01, hh = Math.PI * 2 * (12 + 9 / 60) / 12; brush([[0, -32], [sin(hh) * 13, -32 - cos(hh) * 13]], 4, p.ink, 0.9, 0.6, 1); brush([[0, -32], [sin(m) * 21, -32 - cos(m) * 21]], 3, p.ink, 0.9, 0.5, 1); dot(0, -32, 3.6, 3.6, p.gold, 1.6);
  dot(0, -70, 8, 6, p.gold, 3.4); dot(0, -78, 5, 5, 0, 3); pop(); // the crown and the ring
}
/** The bill, folded once, itemised. He holds it out and does not blink. */
function bill(s) {
  const { p } = s; push(0, -74, 0.16, 1.3, 1.3); loop([[-30, -40], [30, -40], [30, 40], [22, 34], [14, 40], [6, 34], [-2, 40], [-10, 34], [-18, 40], [-30, 34]], p.paper, 4, 2);
  for (const y of [-26, -14, -2]) { brush([[-20, y], [6, y]], 3, p.paperS, 0.9, 0.9, 1); brush([[12, y], [20, y]], 3, p.paperS, 0.9, 0.9, 1); } brush([[-20, 16], [20, 16]], 4, p.ink, 0.9, 0.9, 1); dot(16, 26, 5, 5, p.gold, 2); pop();
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: null, fat: 1.05 };
  const heldR = v.prop > 0.5 ? () => watch(s) : null, heldL = v.bill > 0.5 ? () => bill(s) : null;
  torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? heldL : heldR }); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s); hair(s); features(s); brow(s, -1); brow(s, 1); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? heldL : heldR }); }
}
