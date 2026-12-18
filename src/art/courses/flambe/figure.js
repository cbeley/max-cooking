// FLAMBE, PUT TOGETHER: hair of real fire in three flat tones, freckles everywhere, a hot coral satin corset with gold flame boning,
// high-waisted shorts, a tiny fire extinguisher on a chain, and over all of it an enormous grey cardigan that she keeps pulling shut.
// It is always falling off one shoulder, and one cuff is smoking. One arm is a showgirl; the other is holding the cardigan.
import { lerp, loop, tube, brush, dot, push, pop, frame, unframe, gather, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small, heart } from '../../cast/kit/parts.js';
import { faceShape, eye, brow, mouth, nose, arm, extras } from '../kit.js';

const { sin, cos, max, min, abs } = Math;
const FACE = [[86, -124], [110, -64], [112, -12], [108, 30], [92, 76], [62, 118], [26, 146]];
/** Tongues of flame across the top of her head. H = v.fire. */
function tongues(s, k, col, lw) {
  const { v, t } = s, H = v.fire < 1 ? v.fire : 1 + Math.tanh((v.fire - 1) * 0.8) * 0.75, W = v.wild, N = 7; gather(col, lw, () => {
    if (H > 0.05) loop([[-150 * k - 4, 40], [-152 * min(1, 0.5 + H) * k, -50], [-120 * k, -140], [0, -176 * k - 10], [120 * k, -140], [152 * min(1, 0.5 + H) * k, -50], [150 * k + 4, 40], [112, 110 * min(1, H * 1.4)], [80, 20], [-80, 20], [-112, 110 * min(1, H * 1.4)]], 0, lw ? 6 : 0, 5); // the bob
    if (v.heart > 0.5) { for (const [x, y, r] of [[-70, -170, 3.4], [10, -210, 4.2], [86, -170, 3.4]]) heart(x, y + sin(t * 4 + x) * 6, r * k * (0.8 + H * 0.4), 0, lw ? 6 : 0); return; }
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1) * 2 - 1, x = u * 118, y = -110 - (1 - u * u) * 50, h = (40 + 120 * H) * (1 - 0.3 * abs(u)) * (1 + 0.22 * W * sin(t * (7 + i) + i * 2.1)) * k, w = (26 + 6 * (1 - abs(u))) * (H > 1.5 ? 0.8 : 1) * (0.6 + k * 0.4), sw = (sin(t * 4.6 + i * 1.7) * 0.18 * W + u * 0.25 * (2 - min(2, H))) * h;
      loop([[x - w, y + 30], [x - w * 0.7 + sw * 0.3, y - h * 0.45], [x + sw, y - h, 1], [x + w * 0.6 + sw * 0.4, y - h * 0.5], [x + w, y + 30]], 0, lw ? 5.6 : 0, 4);
    }
  });
}
/** Out. A charred tuft and one curl of smoke. */
function ash(s) { const { p } = s; loop([[-118, -40], [-110, -126], [-50, -170], [20, -176], [90, -150], [124, -80], [120, -30], [90, -110], [0, -134], [-80, -116]], p.ash, 5, 5); for (const [x, y] of [[-60, -150], [10, -164], [70, -140]]) brush([[x, y], [x + 4, y - 26], [x - 6, y - 40]], 7, p.ash, 0.8, 0.2, 3); }
function fire(s) {
  const { p, v } = s; if (v.fire < 0.05) { ash(s); return; } tongues(s, 1, p.f1, 1); if (small()) return; tongues(s, 0.72, p.f2, 0); tongues(s, 0.42, p.f3, 0);
}
/** The fringe she peeks out from under. */
function fringe(s) {
  const { p, v, t } = s; if (v.fire < 0.05) return; const w = (i) => sin(t * 8 + i * 2) * 4 * v.wild;
  loop([[-128, -50], [-118, -132], [-40, -168], [50, -166], [118, -130], [130, -64], [100, -90 + w(1)], [76, -46 + w(2), 1], [52, -96], [18, -58 + w(3), 1], [-4, -104], [-40, -66 + w(4), 1], [-60, -108], [-96, -64 + w(5), 1], [-106, -100]], p.f1, 5, 4);
  if (!small()) { loop([[-90, -120], [-30, -150], [50, -148], [100, -120], [80, -108], [64, -76, 1], [44, -112], [12, -84, 1], [-10, -120], [-40, -90, 1], [-60, -122]], p.f2, 0, 4); loop([[-40, -146], [30, -146], [10, -126], [-10, -134]], p.f3, 0, 4); }
}
function smoke(s, x, y, k, n = 3) { const { p, t } = s; if (k < 0.1) return; for (let i = 0; i < n; i++) { const u = (t * 0.6 + i / n) % 1; fade(min(1, (1 - u) * 1.6) * min(1, k), () => dot(x + sin(t * 2 + i * 2 + u * 4) * 16 * u, y - u * 160 * k, (12 + u * 26) * min(1.4, k), (12 + u * 22) * min(1.4, k), p.smoke, 3)); } }
const FRECK = Array.from({ length: 26 }, (_, i) => [((i * 47) % 180) - 90, -30 + ((i * 29) % 90), 2.2 + (i % 3)]);
export function features(s) {
  const { v, p } = s, T = v.turn; if (!small()) for (const [x, y, r] of FRECK) if (abs(x) > 20 || y < 20) dot(x + T * 18, y + 40, r, r * 0.8, p.freck); nose(s, { k: 0.86 }); mouth(s, { w: 46, gap: 1 });
  for (const q of T < 0 ? [1, -1] : [-1, 1]) { const [X, Y, e] = eye(s, q, { W: 46, r: 28, k: 1.1, lash: 18, wing: 1.1, x: 58, lashes: [[0.3, 8, -16], [0.6, 13, -16], [0.86, 18, -12]] }); brow(s, q, X, Y, e, { w: 13, arch: 1.3 }); }
  extras(s, [74, -70], p.lip);
}
function extinguisher(s, br) { const { p } = s; brush([[-60, -96], [-20, -56], [14, -44 + br]], 2.6, p.gold, 0.9, 0.9, 3); brush([[60, -96], [40, -58], [14, -44 + br]], 2.6, p.gold, 0.9, 0.9, 3); push(14, -20 + br, 0.1); loop([[-9, -22, 1], [9, -22, 1], [10, 22, 1], [-10, 22, 1]], p.red, 3.4, 2); tube([[-2, -26, 4], [10, -32, 3]], p.ink, 0, 2); brush([[-6, -16], [-6, 16]], 3, p.redH, 0.6, 0.6, 2); pop(); }
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.8) * 2.4; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[26, -110 - sh], [44, -96 - sh], [90, -90 - sh], [128, -76 - sh], [142, -40 - sh * 0.5], [138, 20], [120, 70]]), p.skin, 6); loop([[40, -94 - sh, 1], [90, -86 - sh], [126, -72 - sh], [140, -36], [130, 20], [100, -10], [60, -50 - sh]], p.skinS, 0);
  if (!small()) for (const [x, y] of [[-100, -80], [-80, -70], [-60, -84], [70, -80], [96, -70], [110, -84], [-30, -60], [30, -66], [0, -74]]) dot(x, y - sh, 2.6, 2.2, p.freck);
  if (v.bl > 1.2) fade(min(0.5, (v.bl - 1.2) * 0.6), () => loop(mirror([[0, -40], [60, -60], [120, -76], [128, -40], [80, -20]]), p.blush, 0, 4)); // she blushes from the collarbone up
  const C = [[0, -10 + br, 1], [44, -46 + br], [96, -50 + br], [138, -24 + br, 1], [146, 30], [112, 100], [96, 150], [100, 160, 1]]; loop(mirror(C), p.coral, 6.2); loop([[96, -48 + br], [138, -22 + br, 1], [146, 30], [112, 100], [96, 150], [100, 160, 1], [60, 160], [70, 60], [90, 0]], p.coralS, 0);
  for (const q of [-1, 1]) { brush([[q * 24, -24 + br], [q * 66, -42 + br], [q * 110, -34 + br]], 8, p.coralH, 0.2, 0.2, 3); for (const x of [30, 74]) { const X = q * x; tube([[X, 0, 3], [X + q * 6, 40, 4], [X - q * 4, 80, 4], [X + q * 4, 120, 3], [X, 150, 2]], p.gold, 2.4, 3); } } // the boning is flames, of course
  loop(mirror([[0, 150, 1], [100, 150], [112, 200], [150, 260], [160, 380]]), p.shorts, 6); tube([[-104, 160, 10], [0, 164, 11], [104, 160, 10]], p.shortsS, 4, 4); for (const q of [-1, 1]) dot(q * 30, 176, 6, 6, p.gold, 3);
  extinguisher(s, br); pop();
  const nx = h.x - sin(h.a) * 100 * h.s, ny = h.y + 100 * h.s; tube([[ch.x + sin(ch.a) * 60, ch.y - 76 * ch.s - sh, 34 * ch.s], [lerp(ch.x, h.x, 0.5), (ch.y - 86 * ch.s + ny) / 2, 27], [nx, ny, 30 * h.s]], p.skin, 5.4); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -100 - sh, 28], [0, -76 - sh, 40]], p.skin, 0); pop();
  loop([[nx - 30 * h.s, ny - 6], [nx + 30 * h.s, ny - 6], [nx + 30 * h.s, ny + 70 * h.s], [nx, ny + 54 * h.s], [nx - 28 * h.s, ny + 36 * h.s]], p.skinS, 0);
}
/** The cardigan: grey, shapeless, enormous, and off one shoulder however often she hauls it back. */
function cardigan(s, AL) {
  const { v, p, t } = s, ch = chestAt(s), sl = v.slip, sh = v.sh, hold = AL.x - ch.x; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq)); const cx = min(-44, hold * 0.9 - 10);
  loop([[-40, -108 - sh], [-120, -98 - sh], [-176, -60], [-190, 60], [-196, 380, 1], [cx - 20, 380, 1], [cx - 4, 200], [cx, 60], [cx + 6, -10], [-24, -70]], p.knit, 6.2, 5); loop([[-176, -60], [-190, 60], [-196, 380, 1], [-150, 380], [-150, 60]], p.knitH, 0, 4); brush([[-24, -70], [cx + 6, -10], [cx, 60], [cx - 4, 200], [cx - 20, 380]], 18, p.knitS, 0.3, 0.3, 5);
  const y0 = lerp(-100, -20, clamp01(sl)); loop([[96, y0 - 10 - sh], [150, y0 + 10], [196, 80], [206, 380, 1], [96, 380, 1], [104, 220], [116, 100], [110, y0 + 30]], p.knit, 6.2, 5); loop([[150, y0 + 10], [196, 80], [206, 380, 1], [150, 380], [150, 100]], p.knitS, 0, 4); brush([[110, y0 + 30], [116, 100], [104, 220], [96, 380]], 18, p.knitH, 0.3, 0.3, 5);
  if (!small()) for (let i = 0; i < 6; i++) { const y = 0 + i * 60; brush([[-180, y], [-150, y + 6]], 4, p.knitS, 0.6, 0.6, 2); brush([[170, y + 20], [196, y + 26]], 4, p.ink, 0.6, 0.6, 2); } pop();
}
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
function sleeve(s, A, part) {
  const { p, v } = s, fallen = !A.L; arm(s, A, part, { w: [34, 32, 26, 22, 14], sleeve: { from: fallen ? 0.12 + 0.1 * clamp01(v.slip) : 0, to: 0.9, col: p.knit, colS: p.knitS, colH: p.knitH, w: 1.55 } }); if (part === 1) return;
  const { off } = armLine(A); tube([off(0.86, -38), off(0.88, 0), off(0.86, 38)].map((q) => [q[0], q[1], 13]), p.knitH, 4.4, 4); if (A.L) { const q = off(0.9, 0); dot(q[0], q[1] + 6, 9, 7, p.char, 2.4); smoke(s, q[0], q[1] - 10, 0.5 + v.smoke * 0.4, 2); } // the cuff that is smoking
}
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.skin, shade: p.skinS, nail: p.lip, long: 0.8, fat: 0.9 };
  frame(m, b); fire(s); unframe(); torso(s); cardigan(s, AL);
  for (const Q of [AL, AR]) { if (Q.over) { if (v.lean < 0.8 || !Q.front) sleeve(s, Q, 1); } else { sleeve(s, Q); hand(s, Q, H); } }
  frame(m, b); faceShape(s, { R: FACE }); features(s); fringe(s); unframe();
  for (const Q of [AL, AR]) if (Q.over) { sleeve(s, Q, 2); hand(s, Q, H); }
  if (v.fire < 0.05 || v.smoke > 1.2) { const h = headAt(s); smoke(s, h.x + 10, h.y - 180 * h.s, v.fire < 0.05 ? 1 : v.smoke * 0.7, v.fire < 0.05 ? 1 : 3); }
}
