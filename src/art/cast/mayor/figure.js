// MAYOR MITTENS, PUT TOGETHER: a navy three-piece suit cut for a cat, a red striped tie, the gold chain of office (he chased it for a week), white mittens on every paw,
// a tail that says what he really thinks, and a quill pen. He signs with it. Anything. If it comes with string.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small } from '../kit/parts.js';
import { ear, faceShape, features, brow } from './head.js';

const { sin, cos, abs, max, min } = Math;
function tail(s) {
  const { v, p, t, b2 } = s, ch = chestAt(s), k = clamp(v.tail, 0, 3), lash = sin(t * (2 + k * 3)) * (0.15 + k * 0.18), q = []; let x = ch.x + 120, y = ch.y + 200, a = -0.5 + lash * 0.3;
  for (let i = 0; i < 7; i++) { q.push([x, y, 30 - i * 1.5]); a += 0.16 + lash * 0.22 - b2.x * 0.001; x += sin(a) * 60; y -= cos(a) * 60; } tube(q, p.fur, 5.4, 4); for (let i = 1; i < 6; i += 2) { const [X, Y] = q[i]; brush([[X - 24, Y - 4], [X + 24, Y + 4]], 12, p.stripe, 0.6, 0.6, 2); } const [X, Y] = q[6]; dot(X, Y, 28, 28, p.muzzle, 5); // a white tip
  if (v.purr > 0.3) fade(min(1, v.purr * 0.6), () => { for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; brush([[ch.x - 170 - u * 40, ch.y - 40 + i * 30], [ch.x - 190 - u * 40, ch.y - 30 + i * 30 + sin(t * 30) * 3]], 6, '#fff', 0.8, 0.8, 2); } }); // the purr, drawn
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -96 - sh], [80, -90 - sh], [126, -72 - sh], [146, -34 - sh], [140, 20], [130, 110], [130, 220], [136, 360]]), p.cloth, 6); loop([[126, -72 - sh, 1], [144, -32 - sh], [136, 20], [126, 110], [124, 220], [130, 360, 1], [86, 360], [96, 110], [110, 10]], p.clothS, 0); brush([[-130, -30 - sh], [-126, 60], [-118, 150]], 12, p.clothH, 0.1, 0.1);
  loop([[-50, -90], [50, -90], [50, 40], [0, 120, 1], [-50, 40]], p.shirt, 4.4); loop([[-14, -80], [14, -80], [22, 100], [0, 130, 1], [-22, 100]], p.tie, 4); if (!small()) for (let i = 0; i < 4; i++) brush([[-16, -50 + i * 40], [16, -60 + i * 40]], 6, p.tieS, 0.9, 0.9, 2);
  for (const q of [-1, 1]) { loop([[q * 40, -94 - sh, 1], [q * 80, -84 - sh], [q * 70, 20], [q * 30, 200, 1], [q * 26, 110], [q * 38, -20]], q > 0 ? p.clothS : p.cloth, 4.6, 5); dot(q * 40, 150, 6, 6, p.gold, 2.4); }
  const chain = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; chain.push([u * 96, -84 + (1 - u * u) * 96 + sin(t * 1.4) * 2]); } for (const [x, y] of chain) dot(x, y, 8, 8, p.gold, 2.6); push(0, 30 + sin(t * 1.4) * 2, sin(t * 1.4) * 0.06); dot(0, 0, 34, 34, p.gold, 4.4); dot(0, 0, 24, 24, p.goldS); loop([[-12, -6], [-6, -16, 1], [0, -8], [6, -16, 1], [12, -6], [10, 10], [-10, 10]], p.goldH, 0, 3); pop(); // the medallion: a cat's head, his own
  pop(); const nx = h.x, ny = h.y + 120 * h.s; tube([[ch.x, ch.y - 80 - sh, 40], [nx, ny, 50 * h.s]], p.fur, 5.4); loop([[ch.x - 46, ch.y - 92 - sh], [ch.x + 46, ch.y - 92 - sh], [ch.x + 30, ch.y - 70 - sh], [ch.x, ch.y - 60 - sh], [ch.x - 30, ch.y - 70 - sh]], p.muzzle, 4, 4); // the chest fluff over the collar
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A), sd = A.side; if (part !== 2) { tube([at(0, 30), at(0.2, 28), at(0.5, 24), at(0.82, 22), at(0.86, 22)], p.cloth, 5.2); brush([off(0.1, 18 * sd), off(0.45, 16 * sd), off(0.8, 14 * sd)], 11, p.clothS); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 24), at(0.86, 22)], p.cloth, 5.2); tube([at(0.84, 23), at(0.88, 23), at(0.91, 22)], p.shirt, 4); tube([at(0.9, 18), at(0.97, 18)], p.muzzle, 4.4);
}
/** The quill: a long pink feather. He signs with it, and at the same time he would like to bat it. */
function quill(s) { const { p, t } = s; push(0, -40, -0.3 + sin(t * 3) * 0.05); loop([[0, 20], [-22, -60], [-14, -150], [0, -200, 1], [14, -150], [22, -60]], p.quill, 4.4, 4); for (let i = 0; i < 6; i++) brush([[0, -30 - i * 26], [(i % 2 ? 16 : -16), -50 - i * 26]], 3, p.quillS, 0.9, 0.2, 2); brush([[0, 40], [0, -190]], 3.4, p.quillS, 0.9, 0.3, 3); tube([[0, 20, 3], [0, 50, 2]], p.ink, 0, 2); pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.muzzle, shade: p.muzzleS, nail: null, fat: 1.25 }, held = v.prop > 0.5 ? () => quill(s) : null;
  tail(s); torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s); features(s); brow(s, -1); brow(s, 1); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
