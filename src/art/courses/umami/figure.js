// UMAMI, PUT TOGETHER: one flat heavy sheet of kelp green hair that moves half a second after she does, a copper satin column dress with one shoulder bare,
// a long green coat worn off the shoulders (never on), small dark glasses low on her nose, a sticky badge with no name on it, and broth that steams in punctuation.
import { TAU, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, flip, small, heart } from '../../cast/kit/parts.js';
import { lockSet } from '../../cast/kit/pose.js';
import { faceShape, eye, brow, mouth, nose, arm, letters, extras, hp, edge } from '../kit.js';
import { STEAM } from './faces.js';

const { sin, cos, max, min, abs } = Math;
const FACE = [[72, -136], [100, -72], [104, -14], [104, 28], [94, 80], [68, 128], [32, 160]];
const SHEET = [[116, -40], [150, 70], [166, 190], [170, 310], [164, 420], [176, 500]], SW = [34, 44, 50, 52, 48, 30];
const FRONT = [[-112, 70], [-132, 170], [-142, 270], [-138, 370], [-150, 450]], FW = [20, 26, 28, 26, 18];
export const LOCKS = lockSet([{ pts: SHEET, w: SW }, { pts: flip(SHEET), w: SW }, { pts: FRONT, w: FW, front: 1 }]);
/** The sheet, behind her: from the crown down both sides, joined into one. */
function sheet(s) {
  const { p, v } = s, R = edge(s, 0, -1, SW), L = edge(s, 1, 1, SW), crown = [[-132, -40], [-128, -112], [-80, -172], [0, -190], [80, -172], [128, -112], [132, -40]].map(([x, y]) => hp(s, x, y));
  loop([...L.slice().reverse(), ...crown, ...R], p.hair, 6.2, 5);
  for (const [E, d] of [[R, 1], [L, -1]]) { const z = E[E.length - 1]; brush([[z[0] - d * 30, z[1] - 10], [z[0] + d * 10, z[1] + 12], [z[0] + d * 34, z[1] - 4], [z[0] + d * 28, z[1] - 28]], 22, p.hair, 0.8, 0.3, 4); }
  if (small()) return; for (const [i, d] of [[0, 1], [1, -1]]) { const N = s.locks[i]; brush(N.map((n, j) => [n.x - d * 6, n.y]), 18, p.hairM, 0.4, 0.2, 5); brush(N.map((n, j) => [n.x - d * 14, n.y]), 6, p.hairH, 0.1, 0.1, 5); }
}
/** The near lock that falls in front of her shoulder. */
function lock(s) {
  const { p } = s, N = s.locks[2], P = N.map((n, j) => [n.x, n.y, FW[j] * s.hs]); tube(P, p.hair, 5.4, 6); const z = N[N.length - 1]; brush([[z.x + 10, z.y - 14], [z.x - 14, z.y + 10], [z.x - 30, z.y - 6]], 16, p.hair, 0.8, 0.2, 3);
  if (!small()) { brush(N.map((n) => [n.x - 6, n.y]), 7, p.hairH, 0.1, 0.1, 5); brush(N.map((n) => [n.x + 8, n.y]), 8, p.hairD, 0.1, 0.1, 5); }
}
/** The parting and the two curtains either side of her face. */
function cap(s) {
  const { p, v } = s, e = v.hair * 10; for (const q of [-1, 1]) { const far = q > 0; loop([[q * 4, -190, 1], [q * 70, -178], [q * 124, -130], [q * (146 + e), -40], [q * (152 + e), 60], [q * (150 + e), 170], [q * 118, 190, 1], [q * (far ? 96 : 110), 100], [q * (far ? 96 : 108), 0], [q * 96, -76], [q * 58, -128], [q * 6, -150, 1]], p.hair, 5.4, 5); }
  brush([[-60, -170], [-110, -120], [-130, -40], [-134, 60]], 12, p.hairM, 0.1, 0.1, 4); brush([[-40, -176], [-96, -136], [-118, -60]], 5, p.hairH, 0.1, 0.1, 4); brush([[60, -170], [112, -110], [128, 0], [132, 120]], 10, p.hairD, 0.1, 0.1, 4); brush([[0, -186], [0, -158]], 4, p.skinS, 0.6, 0.6, 2); // the parting, exactly in the middle
}
function ear(s) { const { v, p } = s, x = -102 * v.fw - v.turn * 10; push(x, 34, -0.1, -1, 1); loop([[-6, -26, 1], [12, -34], [24, -20], [24, 10], [14, 32], [-4, 34, 1]], p.skin, 4.6, 5); fade(min(1, v.ears), () => loop([[-2, -22, 1], [12, -28], [20, -18], [20, 8], [12, 26], [-2, 28, 1]], p.blush, 0, 5)); loop([[4, -16], [14, -22], [18, -8], [14, 12], [6, 20]], p.skinS, 0); pop(); dot(x - 4, 72, 6, 6, p.gold, 3); }
/** The dark glasses. Low on the nose, so that she can look over them at you. */
function glasses(s) {
  const { v, p, t } = s; if (v.off > 0.5) return; const y = 54 - v.gl * 56, T = v.turn, d = v.drop; push(96 + T * 20, y, d * 1.1, 1, 1); push(-96 - T * 20, 0);
  for (const q of [-1, 1]) { const x = q * 54 * v.fw + T * 20; loop([[x - 28, -13], [x + 28, -13], [x + 26, 5], [x + 12, 14], [x - 12, 14], [x - 26, 5]], v.fog > 0.5 ? p.fog : p.lens, 4.4, 4); if (v.fog <= 0.5) brush([[x - 18, -8], [x - 6, -12]], 5, p.lensH, 0.6, 0.6, 2); }
  tube([[-24 + T * 20, -8, 4], [T * 20, -14, 4], [24 + T * 20, -8, 4]], p.lens, 3, 3); tube([[84 * v.fw + T * 20, -10, 3.4], [112, -14 - y * 0.4, 3]], p.lens, 3, 2); pop(); pop();
}
export function features(s) {
  const { v, p } = s, T = v.turn; nose(s, { bump: 1, k: 1.08 }); mouth(s, { w: 46, y: 104 }); dot(60 + T * 15, 120 + v.jaw * 20, 4.2, 4.2, p.ink); // the beauty mark at the corner of her mouth
  for (const q of T < 0 ? [1, -1] : [-1, 1]) { const [X, Y, e] = eye(s, q, { W: 42, r: 23, lash: 13, wing: 1.2, x: 56, tilt: 0.06 }); brow(s, q, X, Y, e, { w: 18, arch: 0.6, len: 1.05 }); } extras(s, [70, -80], p.lip);
}
/** HELLO MY NAME IS, and nothing. Five people tried to write on it later. */
function badge(s, br) { const { p } = s; push(-58, 54 + br, -0.14); loop([[-40, -30, 1], [40, -30, 1], [40, 30, 1], [-40, 30, 1]], p.badge, 3.6, 2); loop([[-40, -30, 1], [40, -30, 1], [40, -6, 1], [-40, -6, 1]], p.badgeR, 0, 2); if (!small()) { letters('HELLO', 0, -20, 14, p.badge, 0, '900 ', { thin: 1 }); } brush([[-28, 18], [28, 18]], 2.4, p.badgeS, 0.8, 0.8, 2); pop(); }
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.2) * 1.6; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[24, -118 - sh], [40, -104 - sh], [84, -96 - sh], [124, -82 - sh], [140, -48 - sh * 0.5], [132, 10], [112, 60]]), p.skin, 6); loop([[40, -100 - sh, 1], [84, -92 - sh], [122, -78 - sh], [138, -44], [128, 10], [96, -10], [60, -50 - sh]], p.skinS, 0);
  for (const q of [-1, 1]) brush([[q * 104, -74 - sh], [q * 60, -70 - sh], [q * 18, -58 - sh]], 6, q < 0 ? p.skinH : p.fold, 0.2, 0.2); brush([[40, -54], [64, -30], [74, -4]], 5, p.fold, 0.2, 0.2, 3); // sharp collarbones, and her shoulder blade on the bare side
  const D = [[-138, -54 - sh * 0.5, 1], [-104, -104 - sh, 1], [-74, -102 - sh, 1], [-40, -56 + br], [6, -26 + br], [60, -16 + br], [122, -16, 1], [132, 20], [110, 80], [100, 140], [122, 220], [134, 380, 1], [-134, 380, 1], [-122, 220], [-100, 140], [-110, 80], [-134, 20]]; loop(D, p.dress, 6.2);
  loop([[122, -16, 1], [132, 20], [110, 80], [100, 140], [122, 220], [134, 380, 1], [60, 380], [56, 200], [70, 100], [92, 20]], p.dressS, 0); for (const [a, b] of [[[-110, -30], [40, 120]], [[-80, -70], [80, 40]], [[-120, 60], [20, 220]], [[20, 6], [110, 100]]]) brush([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6], b], 9, p.dressH, 0.1, 0.1, 4); // bias-cut satin: the light runs across it
  brush([[-74, -100 - sh], [-40, -56 + br], [6, -26 + br], [60, -16 + br], [118, -16]], 5, p.dressH, 0.4, 0.4, 4); badge(s, br); pop();
  const nx = h.x - sin(h.a) * 110 * h.s, ny = h.y + 110 * h.s; tube([[ch.x + sin(ch.a) * 60, ch.y - 80 * ch.s - sh, 34 * ch.s], [lerp(ch.x, h.x, 0.5), (ch.y - 90 * ch.s + ny) / 2, 26], [nx, ny, 30 * h.s]], p.skin, 5.4); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -108 - sh, 28], [0, -84 - sh, 38]], p.skin, 0); pop();
  loop([[nx - 30 * h.s, ny - 6], [nx + 30 * h.s, ny - 6], [nx + 30 * h.s, ny + 80 * h.s], [nx, ny + 60 * h.s], [nx - 28 * h.s, ny + 36 * h.s]], p.skinS, 0); brush([[nx - 14, ny + 70], [nx - 6, ny + 120]], 4, p.fold, 0.2, 0.2, 2);
}
/** The coat has slipped to her elbows and hangs there, all the way to the floor. */
function coat(s, AL, AR) {
  const { p } = s; for (const A of [AL, AR]) { const { at } = armLine(A), d = A.side, e = at(0.42, 1), f = at(0.7, 1); loop([[e[0] - d * 24, e[1] - 6], [e[0] + d * 36, e[1]], [f[0] + d * 70, f[1] + 80], [f[0] + d * 110, s.floor + 40, 1], [e[0] - d * 10, s.floor + 40, 1], [e[0] - d * 26, e[1] + 120]], p.coat, 6, 4); brush([[e[0] + d * 20, e[1] + 40], [f[0] + d * 50, f[1] + 110], [f[0] + d * 80, s.floor]], 16, d > 0 ? p.coatS : p.coatH, 0.2, 0.2, 3); brush([[e[0] + d * 0, e[1] + 60], [e[0] + d * 10, s.floor]], 5, p.coatS, 0.2, 0.2, 3); }
}
/** The bowl, black lacquer and red, always steaming. The steam says what her face will not. */
function bowl(s, A) {
  const { p, v, t } = s, boil = STEAM[s.face] === 'boil', j = boil ? sin(t * 60) * 3 : 0, up = v.upside; push(A.x - 6 + j, A.y - 46, up * Math.PI + (boil ? sin(t * 47) * 0.04 : 0));
  loop([[-54, -6, 1], [54, -6, 1], [44, 24], [0, 40], [-44, 24]], p.bowl, 5, 5); brush([[-40, 10], [-20, 26]], 6, p.bowlH, 0.6, 0.6, 2); loop([[-14, 38], [14, 38], [12, 48, 1], [-12, 48, 1]], p.bowl, 3.6, 2); dot(0, -6, 54, 11, p.lacquer, 4.2); dot(0, -4, 46, 8, p.broth);
  if (boil) for (let i = 0; i < 4; i++) { const u = (t * 3 + i * 0.27) % 1; dot(-30 + i * 20, -6 - u * 8, 5 + u * 3, 4 + u * 3, p.brothH, 2); } if (up > 0.5 && !small()) for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; dot(-20 + i * 20, -10 - u * 90 * -1 + 40 * u, 5, 7, p.broth, 2.4); } pop();
  if (up > 0.5) return; steam(s, A.x - 6 + j, A.y - 64);
}
function steam(s, x, y) {
  const { p, t } = s, k = STEAM[s.face] || '?', w = (u) => sin(t * 2.6 + u * 4) * 4, S = (P, r = 7) => tube(P.map(([a, b], i) => [x + a + w(i), y + b, r]), p.steam, 3, 6);
  fade(0.92, () => {
    if (k === '?') { S([[-22, -64], [-24, -104], [0, -124], [26, -108], [22, -82], [2, -66], [0, -44]]); dot(x + w(0), y - 18, 8, 8, p.steam, 3); }
    else if (k === 'tick') S([[-34, -66], [-12, -36], [40, -120]], 9);
    else if (k === '!') { S([[0, -130], [0, -54]], 9); dot(x, y - 26, 9, 9, p.steam, 3); }
    else if (k === 'away') S([[0, -20], [-30, -60], [-20, -100], [-70, -140], [-130, -160]], 6);
    else if (k === 'heart') { push(x + w(1), y - 70 - sin(t * 3) * 6); heart(0, 0, 2.6 + sin(t * 6) * 0.2, p.steam, 3); pop(); }
    else if (k === 'boil') for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; S([[-30 + i * 30, -10 - u * 80], [-40 + i * 30 + sin(t * 20 + i) * 14, -40 - u * 80], [-26 + i * 30, -70 - u * 80]], 8); }
    else if (k === '...') for (let i = 0; i < 3; i++) dot(x - 30 + i * 30, y - 50 - sin(t * 4 + i) * 6, 9, 9, p.steam, 3);
    else S([[-20, -20], [10, -50], [-14, -84], [12, -118]], 7);
  });
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, A = { w: [34, 32, 25, 22, 14], sleeve: { from: 0.3, to: 0.72, col: p.coat, colS: p.coatS, colH: p.coatH, w: 1.18 } }, H = { col: p.skin, shade: p.skinS, nail: p.lip, long: 1, fat: 0.88 };
  sheet(s); coat(s, AL, AR); torso(s); lock(s);
  for (const Q of [AL, AR]) { if (Q.over) { if (v.lean < 0.8 || !Q.front) arm(s, Q, 1, A); } else { arm(s, Q, undefined, A); hand(s, Q, H); if (!Q.L) bowl(s, Q); } }
  frame(m, b); ear(s); faceShape(s, { R: FACE }); features(s); glasses(s); cap(s); unframe();
  for (const Q of [AL, AR]) if (Q.over) { arm(s, Q, 2, A); hand(s, Q, H); if (!Q.L) bowl(s, Q); }
}
