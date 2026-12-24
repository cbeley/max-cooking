// SAFFRON, PUT TOGETHER: a white judge's coat with gold buttons and epaulettes, a pink sash with a rosette, two enormous golden ringlets,
// a tiny chef's hat worn like a crown, and the golden tasting spoon. Everything about her is a little too much, on purpose.
import { loop, tube, brush, dot, push, pop, frame, unframe } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, starShape } from '../kit/parts.js';
import { faceShape, features } from './head.js';

const { sin, cos, min } = Math;
/** The long hair behind her, in head space: a curtain to below the shoulders. */
function back(s) {
  const { p, v, t, b1 } = s, w = sin(t * 1.3) * 4 + b1.x * 0.2, e = v.hair * 10;
  loop([[-118, -60], [-120, -150], [-60, -200], [0, -212], [60, -200], [120, -150], [118, -60], [140 + e, 80 + w], [150 + e, 220 + w], [96, 250], [0, 236], [-96, 250], [-150 - e, 220 + w], [-140 - e, 80 + w]], p.hair, 5.6, 6);
  for (const q of [-1, 1]) brush([[q * 100, -40], [q * 120, 80 + w], [q * 120, 210 + w]], 14, p.hairD, 0.2, 0.6);
}
/** A ringlet: a drill of curls that bounces. side -1 or 1; it hangs from (x, y) in head space. */
function drill(s, side) {
  const { p, v, t, b1, b2 } = s, sw = sin(t * 2.1 + side) * 0.08 + (b2.x * 0.004) * side + v.hair * 0.12 * side, n = 6;
  push(side * 128, 10, sw * side);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), r = 34 - k * 14, y = 24 + i * 40 + b1.y * 0.2 * k, x = side * (8 + k * 14); dot(x, y, r, r * 0.66, p.hair, 5); brush([[x - r * 0.8, y - 4], [x, y + r * 0.5], [x + r * 0.8, y - 6]], 6, p.hairD, 0.2, 0.2, 4); brush([[x - r * 0.5, y - r * 0.36], [x + r * 0.2, y - r * 0.5]], 5, p.hairH, 0.6, 0.6, 3); }
  dot(side * 22, 24 + n * 40 - 14, 9, 12, p.tip, 3.4); // the pink tip
  pop();
}
/** Bangs in sharp anime points, and two locks framing the face. */
function bangs(s) {
  const { p, v, t, b1 } = s, h = v.hair * 12, w = b1.x * 0.12;
  loop([[-112, -40], [-110, -120], [-60, -168], [0, -176], [60, -168], [110, -120], [112, -40], [96, -20 - h], [84, -66], [64, -30 - h], [44, -84], [20, -20 - h], [0, -76], [-26, -24 - h], [-46, -86], [-70, -30 - h], [-86, -70], [-100, -16 - h]].map(([x, y]) => [x + w, y]), p.hair, 5.4, 4);
  brush([[-60, -150], [-20, -164], [30, -160]], 10, p.hairH, 0.3, 0.6); brush([[-40, -110], [-30, -60]], 5, p.hairD, 0.3, 0.3, 2); brush([[40, -110], [30, -60]], 5, p.hairD, 0.3, 0.3, 2);
  for (const q of [-1, 1]) { const sw = sin(t * 1.8 + q) * 3; loop([[q * 104, -60], [q * 122, 10], [q * 118 + sw, 110], [q * 104 + sw, 140, 1], [q * 98, 60], [q * 92, -20]], p.hair, 4.6, 5); }
}
/** The crown: a chef's hat the size of a cupcake, pinned on at an angle, with a gold star. */
function toque(s) {
  const { p, t } = s; push(58, -170, 0.34, 0.9);
  loop([[-34, 10], [-36, -14], [34, -14], [34, 10]], p.trim, 4.6, 3); for (const [x, y, r] of [[-26, -30, 22], [0, -44, 26], [26, -30, 22]]) dot(x, y, r, r, p.trim, 4.6); dot(-6, -40, 26, 20, p.trim); brush([[-20, -48], [-4, -58]], 6, '#fff', 0.6, 0.6, 2);
  starShape(0, -2, 10, p.gold, 3, sin(t * 2) * 0.2); pop();
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.4) * 2; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq)); const nx = h.x - ch.x;
  tube([[0, -56, 28], [nx * 0.5, -92, 22], [nx, -112 + v.hy + v.lean * 80, 23]], p.skin, 5); brush([[12, -104], [16, -80]], 12, p.skinS, 0.6, 0.3);
  loop(mirror([[22, -86 - sh], [70, -76 - sh], [110, -52 - sh], [118, 0], [108, 70], [96, 130], [110, 200], [124, 260], [130, 360]]), p.cloth, 5.8); loop([[80, -66 - sh, 1], [108, -44 - sh], [114, 0], [104, 70], [92, 130], [106, 200], [126, 360, 1], [70, 360, 1], [64, 180], [58, 110], [74, 50], [84, 0]], p.clothS, 0);
  loop([[-22, -86 - sh], [0, -40 - sh], [22, -86 - sh], [10, -96 - sh], [0, -70 - sh], [-10, -96 - sh]], p.skin, 3.6, 3); // the collar opens
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 0 + i * 40 + br; dot(q * 34, y, 8, 8, p.gold, 3.6); dot(q * 34 - 2, y - 3, 2.6, 2.2, p.goldH); }
  for (const q of [-1, 1]) { push(q * 100, -64 - sh, q * 0.15); loop([[-36, -8], [36, -8], [40, 10], [-40, 10]], p.gold, 4.4, 3); for (let i = 0; i < 7; i++) brush([[-30 + i * 10, 10], [-31 + i * 10 + sin(t * 6 + i) * 2, 30]], 4.6, p.gold, 0.3, 0.6, 2); pop(); } // epaulettes, for drama
  loop([[-104, -40 - sh], [-80, -58 - sh], [100, 160], [90, 190]], p.sash, 4.6, 2); brush([[-90, -44 - sh], [90, 168]], 4, p.sashH, 0.6, 0.6, 2); // the sash
  push(-30, 50 + br); for (let i = 0; i < 10; i++) { push(0, 0, i * 0.628); loop([[0, 0], [-9, -30], [0, -36], [9, -30]], p.sash, 3, 3); pop(); } dot(0, 0, 18, 18, p.gold, 4); starShape(0, 0, 11, p.trim, 2.4, 0); loop([[-10, 14], [-20, 56], [-6, 46], [0, 60], [8, 14]], p.sash, 3.4, 2); pop(); // rosette: JUDGE
  tube([[-30, -80 - sh, 6], [0, -66 - sh, 7], [30, -80 - sh, 6]], p.sash, 3.6, 4); loop([[0, -70 - sh], [-26, -86 - sh], [-26, -56 - sh]], p.sash, 3.4, 2); loop([[0, -70 - sh], [26, -86 - sh], [26, -56 - sh]], p.sash, 3.4, 2); dot(0, -70 - sh, 7, 7, p.gold, 3); // a bow at the throat
  pop();
}
function arm(s, A, part) {
  const { p } = s, { at, off, z } = armLine(A), d = A.side;
  if (part !== 2) { tube([at(-0.06, 26), at(0.1, 30), at(0.35, 26), at(0.62, 22), at(0.86, 19)], p.cloth, 5.2); brush([off(0.1, 15 * -d), off(0.4, 14 * -d), off(0.8, 10 * -d)], 10, d > 0 ? p.clothS : p.trim, 0.1, 0.1); } else tube([at(0.5, 22), at(0.7, 21), at(0.86, 19)], p.cloth, 5.2);
  if (part !== 1) { tube([at(0.88, 12), at(1, 11)], p.skin, 4.4); tube([off(0.84, -20), off(0.86, 0), off(0.84, 20)].map((q) => [q[0], q[1], 7 * z]), p.gold, 4, 4); }
}
/** The golden tasting spoon, in her hand's own space: handle down to the wrist, bowl up. */
function spoon(p) { tube([[0, 40, 6], [0, -20, 6], [1, -110, 7]], p.gold, 4.6, 3); brush([[3, 30], [4, -100]], 3, p.goldH, 0.8, 0.8, 3); loop([[-10, -104], [-26, -134], [-22, -160], [1, -170], [24, -160], [28, -134], [12, -104]], p.gold, 5, 5); loop([[-14, -136], [-12, -154], [2, -160], [16, -152], [18, -136], [3, -120]], p.goldS, 0); dot(-10, -146, 4, 7, p.goldH); starShape(0, -30, 7, p.sash, 2, 0); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.sash, long: 0.9, fat: 0.9 }, held = v.prop > 0.5 ? () => spoon(p) : null;
  if (v.aura > 0.3) { push(headAt(s).x, headAt(s).y, s.t * 0.5); for (let i = 0; i < 12; i++) { push(0, 0, i * 0.5236); loop([[-18, -150], [0, -360 - (i % 2) * 80], [18, -150]], i % 2 ? '#fff6a8' : '#ffd0ea', 0, 2); pop(); } pop(); }
  frame(m, b); back(s); unframe(); torso(s);
  for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A, { ...H, held: A.L ? null : held }); } }
  frame(m, b); for (const q of [-1, 1]) drill(s, q); faceShape(s); features(s); bangs(s); toque(s); unframe();
  for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: A.L ? null : held }); }
}
