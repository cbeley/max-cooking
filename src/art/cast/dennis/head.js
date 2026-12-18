// DENNIS'S HEAD: a cream and sky blue monitor with round corners, a screen of deep teal, and a face made of light. An antenna with a bulb on top, dials for ears.
// The face is drawn the way a screen would: glowing shapes, no ink inside the glass. Eyes near y 0, screen from y -96 to y 120, half width 124.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade } from '../../encora/ink.js';
import { heart, starShape, small } from '../kit/parts.js';

const { sin, cos, abs, max, min, PI } = Math;
const box = (x0, y0, x1, y1, r) => [[x0 + r, y0], [x1 - r, y0], [x1, y0, 1], [x1, y0 + r], [x1, y1 - r], [x1, y1, 1], [x1 - r, y1], [x0 + r, y1], [x0, y1, 1], [x0, y1 - r], [x0, y0 + r], [x0, y0, 1]].map(([x, y, c]) => (c ? [lerp(x, x0 + x1 - x > 0 ? x : x, 1) + (x === x0 ? r * 0.3 : -r * 0.3), y + (y === y0 ? r * 0.3 : -r * 0.3)] : [x, y]));
/** The antenna, and its bulb: the colour of his mood, and it blinks when he talks. */
export function antenna(s) {
  const { v, p, t, b1 } = s, a = sin(t * 1.4) * 0.05 + b1.x * 0.004 + v.hair * 0.2, L = 90 + v.hair * 30; push(20, -136, a); tube([[0, 0, 5], [b1.x * 0.1, -L * 0.5, 4.5], [b1.x * 0.2, -L, 4]], p.metal, 3.4, 4);
  fade(0.35 + s.talk * 0.5, () => dot(b1.x * 0.2, -L - 14, 30, 30, p.glow)); dot(b1.x * 0.2, -L - 14, 17, 17, p.bulb, 4); dot(b1.x * 0.2 - 5, -L - 19, 5, 4, '#fff'); pop();
}
export function casing(s) {
  const { v, p, t } = s, T = v.turn; for (const q of [-1, 1]) { push(q * 156 + T * 10, 10); loop(box(-16, -40, 16, 40, 12), p.metalS, 4.4, 3); dot(q * 6, 0, 13, 13, p.dial, 3.4); brush([[q * 6, 0], [q * 6 + cos(t * (q > 0 ? 1 : -1) * v.fan * 3) * 10, sin(t * v.fan * 3) * 10]], 4, p.ink, 0.9, 0.9, 2); pop(); } // ear dials
  loop(box(-150, -132, 150, 150, 40).map(([x, y]) => [x + T * 10 * (y > 0 ? 1 : 0.6), y]), p.case, 6.2, 4); loop([[100, -128], [146, -100], [146, 120], [110, 146], [120, 40]], p.caseS, 0, 3); brush([[-134, 100], [-136, -60], [-110, -118]], 12, p.caseH, 0.2, 0.2, 4);
  if (!small()) for (let i = 0; i < 4; i++) brush([[-30 + i * 20, 136], [-24 + i * 20, 136]], 5, p.caseS, 0.9, 0.9, 2); // vents. The fan is behind them
}
export const screenBox = (v) => box(-122 + v.turn * 14, -100, 122 + v.turn * 14, 122, 30);
/** The screen: deep teal glass, scan lines, and a glare. v.glitch rolls the picture. */
export function screen(s, draw) {
  const { v, p, t } = s, g = clamp(v.glitch, 0, 2), roll = g > 0.05 ? ((t * 3) % 1) * 30 * g : 0; clip(loop(screenBox(v), p.screen, 5.4, 4));
  fade(0.5, () => dot(v.turn * 14, 10, 110, 100, p.screenH)); push(g > 0.05 ? sin(t * 40) * 6 * g : 0, -roll * 0.3); draw(); pop();
  if (!small()) fade(0.16, () => { for (let y = -96; y < 122; y += 12) brush([[-124, y + (roll % 12)], [124, y + (roll % 12)]], 3, p.ink, 1, 1, 2); });
  if (g > 0.3) fade(0.5 * min(1, g), () => loop([[-130, 20 + roll], [130, 20 + roll], [130, 34 + roll], [-130, 34 + roll]], p.glow, 0, 2));
  fade(0.35, () => loop([[-110, -90], [-30, -90], [-90, 10], [-110, 10]], '#fff', 0, 3)); unclip();
}
/** Eyes of light. Open is tall, shut is a line, happy is a ^, love is a heart. load = a spinning ring instead. */
export function eye(s, side) {
  const { v, p, t } = s, L = side < 0, e = L ? v.eoL : v.eoR, es = L ? v.esL : v.esR, X = side * 54 + v.turn * 24 + v.gx * 10 - v.cr * side * 10, Y = -6 + v.nod * 10 + v.gy * 8, r = 22 * es, c = p.glow;
  push(X, Y, 0, es, es); fade(0.3, () => dot(0, 0, 34, 40 * max(0.4, min(e, 1.2)), c));
  if (v.load > 0.4) { for (let i = 0; i < 8; i++) { const g = i / 8 * TAU + t * 6; fade((i + 1) / 8, () => dot(cos(g) * 18, sin(g) * 18, 5, 5, c)); } }
  else if (v.heart > 0.3) heart(0, 2, 2.2 + 0.2 * sin(t * 10), p.heart, 0);
  else if (v.star > 0.4) starShape(0, 0, 26, c, 0, sin(t * 6) * 0.3);
  else if (e < 0.12) { const up = v.low > 1.4; brush(up ? [[-20, 6], [0, -12], [20, 6]] : [[-20, 0], [20, 0]], 9, c, 0.8, 0.8, 3); }
  else { loop([[-16, -28 * min(e, 1.4)], [16, -28 * min(e, 1.4)], [20, 0], [16, 24 * min(e, 1.4) * (2 - min(v.low, 1.5)) / 1], [-16, 24 * min(e, 1.4) * (2 - min(v.low, 1.5))], [-20, 0]], c, 0, 4); dot(-6, -10 * e, 6, 7 * min(e, 1), '#fff'); }
  if (v.tear > 0.3) { const u = (t * 0.8) % 1; dot(side * 6, 34 + u * 60, 6, 9, p.tearG); } pop();
}
export function brow(s, side) { const { v, p } = s, L = side < 0, bh = L ? v.bhL : v.bhR, a = v.ba + (L ? v.baL : v.baR); push(side * 54 + v.turn * 24, -52 - bh * 14 + v.nod * 10, side * a * -0.4); brush([[-20, 0], [20, 0]], 8, p.glow, 0.9, 0.9, 2); pop(); }
/** The mouth: a line of light that curves, or opens as a glowing shape. When he talks it is a little waveform. */
export function mouth(s) {
  const { v, p, t } = s, w = 44 * v.mw, c = v.mc * 14, sk = v.ms * 10, o = v.mo * 30, q = []; push(v.turn * 24 + v.mx, 70 + v.nod * 8 + v.jaw * 10);
  for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; q.push([u * w, -c * u * u + c * 0.45 - sk * max(0, u) * abs(u) + v.wob * sin(u * 9 + t * 17) * 4 + (s.talk > 0.05 ? sin(u * 12 + t * 30) * 7 * s.talk : 0) + (v.gr > 0.3 ? (i % 2 ? 4 : -4) : 0)]); }
  if (o > 4) loop([...q.map(([x, y]) => [x, y - o * 0.2]), ...q.slice().reverse().map(([x, y]) => [x * 0.8, y + o])], p.glow, 0, 3); else brush(q, 8, p.glow, 0.8, 0.8, 3);
  if (v.bl > 0.5) fade(min(1, v.bl * 0.4), () => { for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) brush([[sd * 88 + i * 10 - 10, 34], [sd * 88 + i * 10 - 4, 26]], 5, p.blush, 0.9, 0.9, 2); }); pop(); // blush, as three little dashes. He read about it
}
export function features(s) { screen(s, () => { mouth(s); for (const q of [-1, 1]) { eye(s, q); brow(s, q); } }); }
