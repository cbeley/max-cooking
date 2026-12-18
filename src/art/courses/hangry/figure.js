// HANGRY, PUT TOGETHER: shoulders like a doorframe, a cobalt leather corset laced in gold over a white shirt with the sleeves torn off,
// a steel cloche worn as a shoulder plate, a plait wound round her head like a loaf (the sesame seeds are real), gold hearing aids,
// two rolling pins crossed behind her neck, and on her hip, a cute lunchbox with a kitten on it.
import { lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small, starShape } from '../../cast/kit/parts.js';
import { faceShape, eye, brow, mouth, nose, arm, extras } from '../kit.js';

const { sin, cos, max, min, abs, atan2, hypot } = Math;
const FACE = [[82, -122], [112, -64], [116, -10], [118, 30], [116, 82], [100, 124], [60, 150]];
/** Sparks: blue, and they mean it. */
function sparks(s, n) {
  const { p, t, v } = s; if (v.spark < 0.3) return; const h = headAt(s), k = min(1.6, v.spark); for (let i = 0; i < n; i++) { const a = -2.6 + i * 0.75 + sin(t * 3 + i) * 0.1, r = 250 + ((t * 7 + i * 0.37) % 1) * 40 * k, x = h.x + cos(a) * r, y = h.y - 60 + sin(a) * r * 0.9, g = a + 1.57;
    if (((t * 9 + i * 1.7) | 0) % 3 === 0) continue; tube([[x - cos(a) * 30, y - sin(a) * 30, 6], [x + cos(g) * 12, y + sin(g) * 12, 6], [x - cos(g) * 12, y - sin(g) * 12, 6], [x + cos(a) * 34, y + sin(a) * 34, 3]].map((q) => [q[0], q[1], q[2] * k]), p.spark, 3, 2); }
}
/** The plait: a loaf of honey blonde wound round her head, with dark roots and real sesame seeds. */
function crown(s) {
  const { p, t, v } = s, N = 11, e = v.hair; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = Math.PI * (1.08 + u * 0.84), x = cos(a) * 134, y = -40 + sin(a) * 150, tilt = a + (i % 2 ? 0.7 : -0.7), bump = e * 6 * sin(t * 30 + i);
    push(x, y + bump, tilt); loop([[-44, 0], [-30, -24], [0, -30], [30, -24], [44, 0], [30, 22], [0, 28], [-30, 22]], p.hair, 5.4, 4); brush([[-30, -14], [0, -24], [26, -16]], 9, p.hairH, 0.2, 0.2, 3); brush([[-30, 16], [0, 22], [30, 14]], 8, p.crust, 0.2, 0.2, 3);
    if (!small() && i > 1 && i < N - 2) for (const [sx, sy] of [[-14, -8], [8, -14], [18, 2]]) dot(sx, sy, 4, 2.4, p.seed, 1.6, 0.4); pop(); }
  if (e > 0.3) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1), x = cos(a) * 170, y = -40 + sin(a) * 186; brush([[x, y], [x + cos(a) * 26 * e, y + sin(a) * 26 * e]], 5, p.hairS, 0.9, 0.1, 2); } // bristling
}
function cap(s) { const { p } = s; loop([[-126, -30], [-120, -110], [-70, -156], [0, -168], [70, -156], [120, -110], [126, -30], [104, -76], [60, -116], [0, -124], [-60, -116], [-104, -76]], p.hair, 5, 6); brush([[-104, -78], [-60, -114], [0, -122], [60, -114], [104, -78]], 12, p.roots, 0.3, 0.3, 5); }
function undone(s) { const { p, t, v } = s; if (v.undone < 0.5) return; const P = []; for (let i = 0; i < 7; i++) P.push([150 + sin(t * 3 + i * 0.6) * 8 + i * 6, -40 + i * 46, 26 - i * 1.5]); tube(P, p.hair, 5, 5); for (let i = 1; i < 7; i++) brush([[P[i][0] - 20, P[i][1] - 10], [P[i][0] + 20, P[i][1] + 6]], 5, p.crust, 0.3, 0.3, 2); dot(P[6][0], P[6][1] + 24, 12, 10, p.lunch, 3.4); }
/** Gold hearing aids, worn like jewellery. Two thousand years next to a drum kit. */
function ear(s, q) { const { v, p } = s, x = q * 114 * v.fw - v.turn * 10; push(x, 32, q * 0.1, q, 1); loop([[-6, -26, 1], [12, -34], [24, -20], [24, 10], [14, 32], [-4, 34, 1]], p.skin, 4.6, 5); loop([[4, -16], [14, -22], [18, -8], [14, 12], [6, 20]], p.skinS, 0); tube([[4, -30, 6], [18, -38, 7], [30, -24, 7], [28, 0, 6]], p.gold, 3.6, 4); dot(10, -6, 7, 7, p.gold, 3); brush([[14, -36], [26, -28]], 4, p.goldH, 0.5, 0.5, 2); pop(); }
export function features(s) {
  const { v, p } = s, T = v.turn, soft = s.colour === 'soft' || s.colour === 'sugar'; nose(s, { wide: 1.15 + (s.colour === 'hard' ? 0.25 : 0), k: 1 }); mouth(s, { w: 42, dimple: soft });
  for (const q of T < 0 ? [1, -1] : [-1, 1]) { const [X, Y, e] = eye(s, q, { W: 40, r: 21, lash: 10, wing: 0.35, x: 58, tilt: -0.04, lidH: 'lid', bags: false, sq: 0.8 }); brow(s, q, X, Y, e, { w: 22, arch: 0.35, len: 1.08, scar: 1 }); }
  if (soft) for (const q of [-1, 1]) brush([[q * 76 + T * 12, 96], [q * 82 + T * 12, 108]], 5, p.skinS, 0.3, 0.3, 2); // the dimples: only after food
  if (v.crumb > 0.4) for (const [x, y] of [[30, 150], [-26, 160], [64, 136], [-50, 128], [8, 172], [90, 60]]) dot(x + T * 14, y, 5, 4, p.crust, 2);
  if (v.icing > 0.4) { const x = T * 26 + 8; loop([[x - 16, 40], [x + 16, 40], [x + 20, 56], [x + 6, 60], [x + 4, 76], [x - 4, 60], [x - 18, 56]], p.icing, 3.6, 4); }
  extras(s, [76, -72], p.spark);
}
/** The cloche: a silver dinner lid worn as a pauldron. It still smells of soup. */
function cloche(s) { const { p, v } = s, ch = chestAt(s); push(ch.x - 196 * ch.s, ch.y - 92 * ch.s - v.sh, -0.5, 1.04); loop([[-74, 26, 1], [-66, -20], [-34, -56], [0, -66], [34, -56], [66, -20], [74, 26, 1]], p.steel, 5.4, 5); brush([[-50, -20], [-30, -44], [0, -54]], 12, p.steelH, 0.2, 0.2, 4); brush([[40, -40], [62, -6], [66, 20]], 12, p.steelS, 0.2, 0.2, 4); tube([[-80, 28, 9], [80, 28, 9]], p.steel, 4.4, 3); dot(0, -72, 12, 10, p.steel, 4); dot(-3, -75, 4, 3, '#fff'); pop(); }
/** The kitten lunchbox. When it is empty, it is the saddest object in heaven. */
function lunchbox(s, x, y, k, a) {
  const { p } = s; push(x, y, a, k); tube([[-22, -40, 4], [-22, -56, 4], [22, -56, 4], [22, -40, 4]], p.lunchS, 3.4, 3); loop([[-46, -40, 1], [46, -40, 1], [46, 30, 1], [-46, 30, 1]], p.lunch, 5, 3); loop([[-46, 14, 1], [46, 14, 1], [46, 30, 1], [-46, 30, 1]], p.lunchS, 0, 2);
  for (const q of [-1, 1]) loop([[q * 26, -22, 1], [q * 18, -34, 1], [q * 10, -22, 1]], p.white, 2.6, 2); dot(0, -6, 22, 18, p.white, 2.6); dot(-8, -8, 3, 4, p.ink); dot(8, -8, 3, 4, p.ink); loop([[-3, -1], [3, -1], [0, 3]], p.lunchS, 0, 2); for (const q of [-1, 1]) brush([[q * 12, 0], [q * 30, -2]], 2, p.ink, 0.6, 0.6, 2); pop();
}
function sandwich(s, x, y, a, bitten) {
  const { p } = s; push(x, y, a); const B = bitten ? [[-50, -14, 1], [6, -14], [14, -4], [24, -12], [34, -2], [50, -14, 1], [52, 30, 1], [-52, 30, 1]] : [[-52, -14, 1], [52, -14, 1], [52, 30, 1], [-52, 30, 1]];
  loop([[-58, 8], [-40, -2], [-20, 10], [0, -2], [20, 10], [40, -2], [58, 8], [40, 18], [-40, 18]], p.lettuce, 3.6, 3); loop(B.map(([a2, b, c]) => [a2, b - 22, c]), p.bread, 4.4, 3); loop([[-50, 16, 1], [50, 16, 1], [50, 34, 1], [-50, 34, 1]], p.bread, 4.4, 2); dot(-20, 8, 16, 6, p.tomato, 2.4); dot(22, 8, 16, 6, p.tomato, 2.4); brush([[-40, -32], [20, -34]], 6, p.breadH, 0.5, 0.5, 2); pop();
}
function pins(s, AL, AR, front) {
  const { p, v, t } = s; if (v.pins < 0.5) return; const h = headAt(s), nx = h.x, ny = h.y + 150 * h.s, dr = v.pins > 1.5; if (dr !== !!front) return;
  for (const A of [AR, AL]) { if (!dr && A.y > -240) continue; let dx = nx - A.x, dy = ny - A.y; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; if (dr) { const a = A.side * 0.5 + sin(t * 30 + A.side * 2) * 0.6; push(A.x, A.y - 20, a); tube([[0, 40, 14], [0, -170, 18], [0, -200, 12]], p.wood, 4.6, 3); brush([[-6, 20], [-6, -160]], 5, p.woodH, 0.4, 0.4, 2); pop(); continue; }
    const a = [A.x - dx * 80, A.y - dy * 80], b = [nx + dx * 140, ny + dy * 140]; tube([[a[0] - dx * 30, a[1] - dy * 30, 10], [a[0], a[1], 18], [b[0], b[1], 18], [b[0] + dx * 30, b[1] + dy * 30, 10]], p.wood, 5, 3); brush([[a[0] - dy * 8, a[1] + dx * 8], [b[0] - dy * 8, b[1] + dx * 8]], 6, p.woodH, 0.4, 0.4, 2); }
}
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.6) * 2; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[34, -124 - sh], [60, -110 - sh], [126, -102 - sh], [190, -84 - sh], [214, -46 - sh * 0.5], [202, 20], [168, 80]]), p.skin, 6.4); loop([[44, -108 - sh, 1], [126, -98 - sh], [188, -80 - sh], [210, -42], [196, 20], [150, -20], [90, -60 - sh]], p.skinS, 0);
  const T = [[0, -54 + br, 1], [30, -100 - sh], [74, -112 - sh, 1], [150, -96 - sh], [184, -76 - sh, 1], [176, -60, 1], [190, -50, 1], [178, -36, 1], [190, 20], [162, 84], [152, 380, 1]]; loop(mirror(T), p.shirt, 6); // the shirt, sleeves torn off
  brush([[150, -60], [160, 20], [140, 80]], 14, p.shirtS, 0.2, 0.2); for (const q of [-1, 1]) brush([[q * 20, -60 + br], [q * 40, -96]], 4, p.shirtS, 0.6, 0.2, 2);
  const C = [[0, 0 + br, 1], [40, -24 + br], [100, -30 + br], [150, -12 + br, 1], [162, 60], [146, 140], [156, 210], [160, 380, 1]]; loop(mirror(C), p.cobalt, 6.4); // the corset, cobalt leather, laced gold
  loop([[100, -28 + br], [150, -10 + br, 1], [162, 60], [146, 140], [156, 210], [160, 380, 1], [96, 380], [90, 200], [110, 60]], p.cobaltS, 0); for (const q of [-1, 1]) { brush([[q * 20, -10 + br], [q * 70, -28 + br], [q * 120, -22 + br]], 7, q < 0 ? p.cobaltH : p.cobaltS, 0.2, 0.2, 3); brush([[q * 62, 10], [q * 70, 100], [q * 64, 200]], 4, p.cobaltS, 0.5, 0.5, 3); }
  brush([[-150, -10], [-100, -30], [-40, -24], [0, 0], [40, -24], [100, -30], [150, -10]], 6, p.gold, 0.6, 0.6, 5); for (let i = 0; i < 6; i++) { const y = 20 + i * 30; brush([[-16, y], [16, y + 22]], 4, p.gold, 0.9, 0.9, 2); brush([[16, y], [-16, y + 22]], 4, p.gold, 0.9, 0.9, 2); dot(-18, y, 3.4, 3.4, p.gold, 2); dot(18, y, 3.4, 3.4, p.gold, 2); }
  tube([[-156, 214, 13], [0, 222, 14], [156, 214, 13]], p.cobaltS, 4.6, 4); for (let i = -4; i <= 4; i++) tube([[i * 36, 230, 15], [i * 40, 290, 18]], i % 2 ? p.cobalt : p.cobaltH, 4, 2); // the pleated armour skirt
  lunchbox(s, 170, 214 + br, 0.92, -0.12); pop();
  const nx = h.x - sin(h.a) * 100 * h.s, ny = h.y + 100 * h.s; tube([[ch.x + sin(ch.a) * 60, ch.y - 80 * ch.s - sh, 54 * ch.s], [lerp(ch.x, h.x, 0.5), (ch.y - 90 * ch.s + ny) / 2, 44], [nx, ny, 46 * h.s]], p.skin, 5.8); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -112 - sh, 46], [0, -80 - sh, 60]], p.skin, 0); pop();
  loop([[nx - 46 * h.s, ny - 6], [nx + 46 * h.s, ny - 6], [nx + 46 * h.s, ny + 70 * h.s], [nx, ny + 54 * h.s], [nx - 44 * h.s, ny + 40 * h.s]], p.skinS, 0); for (const q of [-1, 1]) brush([[nx + q * 30, ny + 30], [nx + q * 22, ny + 90]], 5, p.fold, 0.2, 0.2, 2); // neck muscles
  push(ch.x, ch.y - sh, ch.a, ch.s); for (const q of [-1, 1]) brush([[q * 120, -82], [q * 76, -76], [q * 30, -70]], 7, q < 0 ? p.skinH : p.fold, 0.2, 0.2); pop();
}
/** Arms drawn with love: shoulder caps, biceps that answer when called, forearms like rolling pins. */
function bigArm(s, A, part) {
  const { p, v } = s, f = A.L ? v.flexL : v.flex; arm(s, A, part, { w: [56, 56, 40, 38, 23] }); if (part === 2) return; const { at, off, ang } = armLine(A);
  const mx = (A.sx + A.wx) / 2, my = (A.sy + A.wy) / 2, e1 = off(0.3, 10), e2 = off(0.3, -10), inn = hypot(e1[0] - mx, e1[1] - my) < hypot(e2[0] - mx, e2[1] - my) ? 1 : -1, big = max(0, f - 0.9);
  if (big > 0.05 && (A.y > -240 || f > 1.8)) { const a = off(0.3, inn * (30 + big * 14)), r = (30 + big * 10) * A.s; dot(a[0], a[1], r, r, p.skin, 5.6); brush([[a[0] - r * 0.5, a[1] - r * 0.3], [a[0] - r * 0.1, a[1] - r * 0.6], [a[0] + r * 0.3, a[1] - r * 0.5]], 7, p.skinH, 0.2, 0.2, 3); if (big > 1) for (let i = 0; i < 3; i++) { const g = ang(0.3) + inn * (1.1 + i * 0.5), R = r + 14 + sin(s.t * 12) * 2; brush([[a[0] + cos(g) * R, a[1] + sin(g) * R], [a[0] + cos(g) * (R + 18), a[1] + sin(g) * (R + 18)]], 7, p.ink, 0.9, 0.3, 2); } }
  brush([off(0.03, -40), off(0.03, 0), off(0.03, 40)], 8, p.shirt, 0.1, 0.1, 3);
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: null, fat: 1.2 };
  undone(s); pins(s, AL, AR); torso(s); cloche(s);
  for (const Q of [AL, AR]) { if (Q.over) { if (v.lean < 0.8 || !Q.front) bigArm(s, Q, 1); } else { bigArm(s, Q); hand(s, Q, H); } }
  frame(m, b); ear(s, -1); ear(s, 1); faceShape(s, { R: FACE }); features(s); cap(s); crown(s); unframe();
  for (const Q of [AL, AR]) if (Q.over) { bigArm(s, Q, 2); hand(s, Q, H); } pins(s, AL, AR, true);
  const hs = (v.sand > 0.5) && AR; if (hs) sandwich(s, AR.x + 6, AR.y - 52, -0.1 + (s.face === 'chomp' ? 0.2 : 0), v.sand > 1.5); if (v.box > 0.5) lunchbox(s, (AL.x + AR.x) / 2, (AL.y + AR.y) / 2 - 40, 0.62, sin(s.t * 1.3) * 0.05);
  sparks(s, 8);
}
