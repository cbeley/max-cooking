// MIDNIGHT, PUT TOGETHER: an enormous soft cloud of hair with fridge magnets in it, a blue-black velvet gown off both shoulders, long black gloves,
// a choker with one tiny bulb, and a bag of shredded cheese held like a clutch. She is lit from one side by an open fridge. Nobody else gets that.
import { TAU, lerp, loop, tube, brush, dot, push, pop, frame, unframe, gather, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, hand, mirror, small } from '../../cast/kit/parts.js';
import { faceShape, eye, brow, mouth, nose, arm, letters, extras, mirrored } from '../kit.js';
import { SPELL } from './faces.js';

const { sin, cos, max, min, abs } = Math;
const FACE = [[84, -126], [114, -66], [120, -10], [122, 28], [112, 74], [84, 118], [44, 148]];
// The fridge is just out of the picture, on her right. Only its light gets in: the rim on her face, her shoulder, her hair and the gown.
const CLOUD = [[0, -70, 168, 0.2], [-150, -128, 102, 0.6], [150, -128, 102, 0.6], [-60, -206, 98, 0.5], [70, -202, 98, 0.5], [-214, -36, 94, 0.9], [214, -36, 94, 0.9], [-206, 64, 86, 1], [206, 64, 86, 1], [-164, 146, 66, 1.1], [168, 140, 66, 1.1], [-246, -130, 64, 0.9], [246, -130, 64, 0.9], [0, -252, 70, 0.5]];
const COILS = Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, r = 70 + (i * 53) % 190; return [cos(a) * r * 1.2, -70 + sin(a) * r * 0.9 - 20, 14 + (i * 7) % 12, i]; });
/** The cloud. It is wider than her shoulders and it is the softest thing in heaven. */
function cloud(s) {
  const { v, p, t, b1, b2 } = s, e = v.hair, each = (f) => CLOUD.forEach(([x, y, r, l], i) => { const h = 1 + e * 0.18, w = sin(t * 1.1 + i * 1.7) * 2; f(x * h + (b1.x * 0.35 + b2.x * 0.3) * l + w, (y + 40) * h - 40 + (b1.y * 0.35 + b2.y * 0.3) * l, r * (1 + 0.015 * sin(t * 1.3 + i)), i); });
  gather(p.hair, 1, () => each((x, y, r) => dot(x, y, r, r * 0.97, 0, 6)));
  if (small()) return; gather(p.hairM, 0, () => COILS.forEach(([x, y, r, i]) => { const q = [[x - r, y], [x - r * 0.3, y - r * 0.8], [x + r * 0.5, y - r * 0.2], [x, y + r * 0.4]]; brush(q, 7, null, 0.3, 0.3, 3); }));
  gather(p.hairH, 0, () => { for (const [x, y, r] of [[-150, -150, 70], [-60, -228, 64], [-224, -60, 60], [-246, -150, 40], [0, -270, 44]]) brush([[x - r * 0.7, y + r * 0.3], [x - r * 0.5, y - r * 0.4], [x, y - r * 0.7], [x + r * 0.45, y - r * 0.55]], 12, null, 0.1, 0.1, 4); });
  gather(p.rim, 0, () => { for (const [x, y, r] of [[214, -36, 94], [206, 64, 86], [168, 140, 66], [246, -130, 64]]) brush([[x + r * 0.35, y - r * 0.8], [x + r * 0.86, y - r * 0.3], [x + r * 0.9, y + r * 0.3], [x + r * 0.5, y + r * 0.8]], 9, null, 0.1, 0.1, 4); });
}
/** Where her hair meets her forehead: a soft dark edge of curls. */
function hairline(s) {
  const { p } = s; loop([[-128, -40], [-118, -112], [-60, -152], [10, -160], [80, -150], [126, -108], [130, -40, 1], [104, -96], [60, -122], [0, -126], [-60, -120], [-104, -92]], p.hair, 5, 6);
  if (!small()) for (const [x, y] of [[-96, -112], [-40, -136], [24, -140], [84, -122]]) brush([[x - 16, y + 4], [x - 4, y - 10], [x + 12, y - 4]], 6, p.hairH, 0.2, 0.2, 3);
}
function banana(p) { loop([[-44, -10, 1], [-20, 16], [20, 18], [46, -4, 1], [20, 4], [-20, 2]], p.banana, 4.4, 5); brush([[-30, 4], [0, 12], [30, 6]], 4, p.bananaS, 0.3, 0.3, 3); dot(-44, -10, 5, 5, p.ink); }
function lobster(p) { loop([[-10, -26], [10, -26], [16, 10], [0, 30], [-16, 10]], p.lobster, 4.4, 5); for (const q of [-1, 1]) { loop([[q * 10, -22], [q * 30, -44], [q * 40, -36, 1], [q * 26, -30], [q * 34, -22, 1], [q * 16, -14]], p.lobster, 4, 4); } for (const y of [-6, 6, 18]) brush([[-12, y], [12, y]], 3, p.lobsterS, 0.6, 0.6, 2); dot(-5, -18, 3, 3, p.ink); dot(5, -18, 3, 3, p.ink); }
function pizza(p) { loop([[-30, -24, 1], [30, -24, 1], [0, 36, 1]], p.pizza, 4.4, 2); tube([[-32, -24, 7], [32, -24, 7]], p.crust, 3.6, 2); for (const [x, y] of [[-10, -8], [10, -4], [0, 14]]) dot(x, y, 6, 6, p.lobster, 2.4); }
/** Magnets: a banana, a lobster, a tiny pizza and three letters. The letters spell how she feels. */
function magnets(s) {
  const { p, t, v, b1 } = s, slide = v.zz > 0.4 ? ((t * 22) % 90) : 0; push(-206 + b1.x * 0.3, -50 + b1.y * 0.3, -0.6); banana(p); pop(); push(196 + b1.x * 0.3, -150 + slide + b1.y * 0.3, 0.3 + slide * 0.004); lobster(p); pop(); push(-120 + b1.x * 0.2, -228, -0.25); pizza(p); pop();
  const w = SPELL[s.face] || SPELL[s.mood] || 'HM', C = [p.magnet1, p.magnet2, p.banana], back = mirrored(); for (let i = 0; i < w.length; i++) letters(w[back ? w.length - 1 - i : i], 26 + (i - (w.length - 1) / 2) * 50 + b1.x * 0.2, -262 + (i % 2) * 10 + b1.y * 0.2, 52, C[i % 3], (i % 2 ? 0.16 : -0.14) + sin(t * 1.4 + i) * 0.03);
}
/** The far side of her face goes dark; the side towards the fridge takes the light. */
function rim(s, K) { const { p } = s, R = K.slice(2, 8); loop([...R.map(([x, y]) => [x - 2, y]), ...R.slice().reverse().map(([x, y], i) => [x - 18 - 8 * Math.sin(i / 5 * Math.PI), y - 4])], p.rimSkin, 0, 4); brush(R.map(([x, y]) => [x - 5, y]), 7, p.rim, 0.1, 0.4, 4); }
export function features(s, K) {
  const { v, p } = s, T = v.turn; nose(s, { wide: 1.3, k: 1.04 }); mouth(s, { w: 40 }); if (v.smear > 0.5) brush([[40, 96], [58, 92], [74, 84]], 9, p.lip, 0.8, 0.1, 3);
  for (const q of T < 0 ? [1, -1] : [-1, 1]) { const [X, Y, e] = eye(s, q, { W: 46, r: 27, k: 1.1, hl: 'square', lash: 18, wing: 0.75, x: 60 }); brow(s, q, X, Y, e, { w: 14, arch: 1.15 }); if (v.glow > 0.5 && e > 0.3) fade(0.32, () => loop([[X - 20, Y - 14], [X + 20, Y - 14], [X + 300, Y - 70], [X + 300, Y + 70]], p.rim, 0, 2)); }
  dot(84 + T * 20, 40, 4.6, 4.6, p.ink); extras(s, [80, -70], p.lip); // the beauty mark, under her left eye
}
/** The bag of shredded cheese, held like a clutch. */
function bag(s) {
  const { p } = s; push(0, -30); loop([[-30, -4], [30, -4], [44, -60], [40, -128], [0, -138], [-40, -128], [-44, -60]], p.bag, 4.6, 5); if (!small()) for (let i = 0; i < 9; i++) { const x = -26 + (i * 17) % 52, y = -60 - (i * 23) % 64; brush([[x, y], [x + 8, y - 10], [x + 4, y - 20]], 6, i % 3 ? p.cheese : p.cheeseS, 0.6, 0.6, 2); }
  loop([[-22, -66, 1], [22, -66, 1], [22, -100, 1], [-22, -100, 1]], p.cheese, 3, 2); loop([[-12, -76, 1], [10, -90, 1], [12, -76, 1]], p.cheeseS, 0, 2); tube([[-32, -6, 7], [32, -6, 7]], p.bagS, 3.6, 2); brush([[-30, -30], [-34, -90]], 5, '#ffffff', 0.4, 0.4, 3); pop();
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.2) * 2.4; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[30, -112 - sh], [52, -98 - sh], [106, -90 - sh], [160, -72 - sh], [186, -36 - sh * 0.5], [182, 30], [164, 90]]), p.skin, 6.2); loop([[40, -96 - sh, 1], [106, -86 - sh], [158, -68 - sh], [180, -30], [170, 30], [120, 0], [70, -40 - sh]], p.skinS, 0); for (const q of [-1, 1]) brush([[q * 120, -66 - sh], [q * 70, -62 - sh], [q * 20, -50 - sh]], 6, q < 0 ? p.skinH : p.fold); brush([[0, -40 + br * 0.3], [0, -16 + br * 0.5]], 5, p.fold, 0.2, 0.6, 3);
  const N = [[0, -8 + br, 1], [34, -46 + br], [84, -60 + br], [132, -46 + br], [174, -20, 1], [190, 34], [176, 92], [146, 150], [150, 200], [178, 262], [192, 380]]; loop(mirror(N), p.gown, 6.4); // the velvet: sweetheart, boned, and off both shoulders
  loop([[0, -6 + br, 1], [34, -44 + br], [84, -58 + br], [132, -44 + br], [174, -18, 1], [188, 34], [174, 92], [144, 150], [148, 200], [176, 262], [190, 380, 1], [96, 380], [86, 200], [100, 120], [80, 40], [40, 10]], p.gownS, 0);
  for (const q of [-1, 1]) { brush([[q * 22, -30 + br], [q * 70, -50 + br], [q * 120, -44 + br]], 8, q < 0 ? p.gownH : p.gownM, 0.2, 0.2, 4); brush([[q * 30, 36], [q * 80, 52], [q * 130, 40]], 7, p.gownS, 0.2, 0.2, 4); for (const x of [40, 104]) brush([[q * x, 60], [q * (x + 4), 130], [q * x, 200]], 4, p.gownS, 0.5, 0.5, 3); }
  brush([[-160, 40], [-150, 120], [-140, 200]], 10, p.gownH, 0.1, 0.1); brush([[-170, -18], [-132, -44 + br], [-84, -58 + br], [-34, -44 + br], [0, -8 + br], [34, -44 + br], [84, -58 + br], [132, -44 + br], [170, -18]], 6, p.gownM, 0.4, 0.4, 5); for (const q of [-1, 1]) { brush([[q * 40, -20 + br], [q * 66, -36 + br], [q * 100, -34 + br]], 6, p.gownH, 0.1, 0.1, 3); brush([[q * 14, 14 + br], [q * 70, 28 + br], [q * 124, 10 + br]], 9, p.gownS, 0.1, 0.1, 4); } brush([[174, -18], [190, 34], [176, 92], [146, 150], [150, 200], [178, 262]], 7, p.rim, 0.2, 0.2); brush([[132, -44 + br], [174, -20]], 4, p.rim, 0.2, 0.6, 3);
  pop(); const nx = h.x - sin(h.a) * 100 * h.s, ny = h.y + 100 * h.s; tube([[ch.x + sin(ch.a) * 60, ch.y - 74 * ch.s - sh, 44 * ch.s], [lerp(ch.x, h.x, 0.5), (ch.y - 86 * ch.s + ny) / 2, 33], [nx, ny, 36 * h.s]], p.skin, 5.6); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -98 - sh, 36], [0, -70 - sh, 50]], p.skin, 0); pop();
  loop([[nx - 44 * h.s, ny - 6], [nx + 44 * h.s, ny - 6], [nx + 42 * h.s, ny + 70 * h.s], [nx, ny + 50 * h.s], [nx - 40 * h.s, ny + 40 * h.s]], p.skinS, 0); brush([[nx + 36 * h.s, ny], [nx + 40 * h.s, ny + 50]], 6, p.rim, 0.3, 0.3, 3);
  push(ch.x, ch.y - sh, ch.a, ch.s); tube([[-40, -100, 7], [0, -92, 8], [40, -100, 7]], p.glove, 4, 5); const lit = s.colour === 'dark' ? 1 : s.mood === 'sad' ? 0.4 + 0.6 * abs(sin(t * 19) * sin(t * 5)) : 0.5; // the choker and its bulb
  fade(lit * 0.4, () => dot(0, -60, 18 + lit * 12, 18 + lit * 12, p.bulb)); push(0, -64, sin(t * 2) * 0.12); tube([[0, -28, 5], [0, -18, 5]], p.frame, 3, 2); loop([[-10, -16], [10, -16], [14, 4], [0, 16], [-14, 4]], lit > 0.45 ? p.bulb : p.bulbS, 3.6, 5); brush([[-4, -6], [0, 4], [4, -6]], 2.4, p.bulbS, 0.6, 0.6, 2); dot(-5, -6, 2.6, 3, '#fff'); pop(); pop();
}
/** A finger's worth of cheese, when she has some. */
function pinch(s) { const { p, v } = s; if (s.face !== 'nom' && v.to < 1) return; for (let i = 0; i < 4; i++) brush([[-6 + i * 5, -66], [-2 + i * 6, -80], [-8 + i * 4, -92]], 6, i % 2 ? p.cheese : p.cheeseS, 0.6, 0.6, 2); }
/** The Zs: she is asleep, or nearly. */
function zz(s) { const { v, p, t } = s; if (v.zz < 0.4) return; const h = headAt(s); for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; fade(min(1, (1 - u) * 2.2) * min(1, v.zz), () => { push(h.x + 150 + u * 90 + i * 8, h.y - 170 - u * 200, 0.2); letters('Z', 0, 0, 40 + u * 34, p.rim, sin(t * 2 + i) * 0.2); pop(); }); } }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, G = { from: 0.4, col: p.glove, colS: p.gloveS, colH: p.gloveH }, A = { w: [46, 46, 36, 30, 18], glove: G, };
  const H = { col: p.glove, shade: p.gloveS, nail: null, fat: 1.1 }, held = (A2) => (A2.L ? () => bag(s) : () => pinch(s));
  frame(m, b); cloud(s); unframe(); torso(s);
  for (const Q of [AL, AR]) { if (Q.over) { if (v.lean < 0.8 || !Q.front) arm(s, Q, 1, A); } else { arm(s, Q, undefined, A); hand(s, Q, { ...H, held: held(Q) }); } }
  frame(m, b); const K = faceShape(s, { R: FACE }); rim(s, K); features(s, K); hairline(s); magnets(s); unframe();
  for (const Q of [AL, AR]) if (Q.over) { arm(s, Q, 2, A); hand(s, Q, { ...H, held: held(Q) }); } zz(s);
}
