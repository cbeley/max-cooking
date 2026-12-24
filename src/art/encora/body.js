// ENCORA FROM THE NECK DOWN: china shoulders, a gown cut from a checked tablecloth, spoons for a necklace, gloves, and a watch on each wrist, one second apart.
import { TAU, clamp, lerp, backOut, loop, shard, tube, brush, dot, push, pop, clip, unclip, gather } from './ink.js';
import { seam } from './head.js';

const { sin, cos, abs, max, min } = Math;
/** Where the head and the chest are, from the pose. The chest is the origin of her space. */
export const headAt = (v) => ({ x: v.x * 1.25 + v.hx, y: -284 + v.y * 1.25 + v.hy + v.lean * 168, s: (1.14 + v.lean * 0.64) * (1 + v.glass * 0.12), a: v.ha });
export const chestAt = (v) => ({ x: v.x, y: v.y - v.bsq * 34 + v.lean * 66, s: 1 + v.lean * 0.3, a: v.ca });

const mirror = (P) => [...P, ...P.slice().reverse().map((q) => [-q[0], q[1], q[2]])];
const GOWN_TOP = [[0, 26, 1], [16, 8], [48, -16], [84, -18], [116, 2], [127, 18, 1]];
export function torso(s) {
  const { v, p, t } = s, ch = chestAt(v), bs = v.bsq, sh = v.sh, br = sin(t * 1.9) * 1.6 + v.puff * 5, h = headAt(v);
  push(ch.x, ch.y, ch.a, ch.s * (1 - bs * 0.6), ch.s * (1 + bs));
  loop(mirror([[27, -108 - sh], [34, -84 - sh], [74, -70 - sh], [122, -56 - sh], [146, -26 - sh * 0.5], [140, 24], [120, 70]]), p.skin, 6);
  if (!p.ghost) { // collarbones, and the line that says she is wearing the gown and not the other way round
    for (const q of [-1, 1]) brush([[q * 100, -54 - sh], [q * 60, -50 - sh], [q * 20, -38 - sh]], 5, p.skinS); brush([[0, -2], [-2, 14], [0, 30]], 5, p.fold, 0.2, 0.6);
    loop([[121, -53 - sh, 1], [142, -27 - sh * 0.5], [137, 24], [104, 30], [118, -8], [112, -40 - sh]], p.skinS, 0);
  }
  gown(s, br); pop();
  // neck, long
  const c = ch, nx = h.x - sin(h.a) * 96 * h.s, ny = h.y + 96 * h.s; tube([[c.x + sin(c.a) * 60, c.y - 66 * c.s - sh, 34 * c.s], [lerp(c.x, h.x, 0.5), (c.y - 78 * c.s + ny) / 2, 26 * lerp(c.s, h.s, 0.5)], [nx, ny, 29 * h.s]], p.skin, 5.5);
  push(ch.x, ch.y, ch.a, ch.s); tube([[0, -88 - sh, 27], [0, -60 - sh, 41]], p.skin, 0); pop(); if (!p.ghost) loop([[nx - 31 * h.s, ny - 10], [nx + 31 * h.s, ny - 10], [nx + 30 * h.s, ny + 100 * h.s], [nx + 16 * h.s, ny + 106 * h.s, 1], [nx + 2 * h.s, ny + 78 * h.s], [nx - 30 * h.s, ny + 68 * h.s]], p.skinS, 0);
  if (s.look !== 'apron') collar(s, ch, sh); else { push(ch.x, ch.y, ch.a, ch.s); dot(0, -44 - sh, 8, 8, p.gold, 4); brush([[-40, -72 - sh], [-20, -54 - sh], [0, -46 - sh], [20, -54 - sh], [40, -72 - sh]], 4, p.gold, 0.8, 0.8); pop(); }
}
/** The stage look: a cream feather boa behind her shoulders. It lags a little, as feathers do. */
export function boa(s) {
  const { v, p, t, b2 } = s, ch = chestAt(v), sh = v.sh; push(ch.x - b2.x * 0.25, ch.y, ch.a, ch.s); const each = (f) => { for (const q of [-1, 1]) for (let i = 0; i < 11; i++) { const u = i / 10, a = u * 1.75; f(q * (52 + 176 * sin(Math.min(a, 1.5))), -98 - sh + 250 * u * u + 26 * u + sin(t * 1.6 + i + q) * 4, 33 + 6 * sin(i * 2.4) - u * 5, i, q); } };
  gather('#fff6ea', 1, () => each((x, y, r, i, q) => loop(Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU + i + sin(t * 1.3 + i) * 0.1, k = j % 2 ? 0.72 : 1.18; return [x + cos(a) * r * k, y + sin(a) * r * k]; }), 0, 5.5, 4))); if (!p.ghost) gather('#ffb7cf', 0, () => each((x, y, r, i) => { for (const a of [0.5, 1.5, 2.6]) brush([[x, y], [x + cos(a + i) * r * 0.5, y + sin(a + i) * r * 0.5], [x + cos(a + i + 0.3) * r * 0.95, y + sin(a + i + 0.3) * r * 0.95]], 8, null, 0.2, 0.1, 3); })); pop();
}
/** The chip on her shoulder. You can see the works. */
export function chip(s) {
  const { v, p, t } = s, ch = chestAt(v), sh = v.sh; if (p.ghost) return;
  push(ch.x, ch.y, ch.a, ch.s); const k = clamp(s.sauce / 2), x = -112, y = -30 - sh;
  shard([[x - 24, y - 8], [x - 4, y - 19], [x + 17, y - 10], [x + 20, y + 10], [x + 1, y + 20], [x - 22, y + 10]], p.ink, 0); shard([[x - 26, y - 9], [x - 4, y - 22], [x + 20, y - 11], [x + 23, y + 11], [x + 1, y + 23], [x - 25, y + 11]], p.gold, 3); shard([[x - 22, y - 7], [x - 4, y - 17], [x + 15, y - 9], [x + 18, y + 9], [x + 1, y + 18], [x - 20, y + 9]], '#5a1512', 0);
  gear(x - 6, y + 1, 13, 8, t, 1, '#ff9a26'); gear(x + 11, y - 5, 8, 6, t, -1, '#ffd06a');
  seam([[x + 20, y - 8, 1], [x + 40, y - 2, 0.7], [x + 54, y - 12, 0.6], [x + 74, y - 6, 0.3]], 0.5 + k, p, 4); seam([[x + 4, y + 21, 1], [x + 14, y + 40, 0.7], [x + 8, y + 56, 0.4]], 1, p, 4); seam([[112, -50 - sh, 1], [92, -30, 1], [100, -12, 1], [78, 2, 0.5]], s.sauce - 1.2, p, 4); pop();
}
/** A gear that moves once a second, and settles. */
export function gear(x, y, r, n, t, dir, fill, lw) {
  const a = dir * (Math.floor(t) + backOut((t % 1) * 4)) * TAU / n, P = []; for (let i = 0; i < n; i++) for (const [u, k] of [[0, 1], [0.42, 1], [0.52, 0.78], [0.92, 0.78]]) { const g = a + (i + u) / n * TAU; P.push([x + cos(g) * r * k, y + sin(g) * r * k]); } shard(P, fill, lw || 0); dot(x, y, r * 0.36, r * 0.36, '#5a1512'); dot(x, y, r * 0.16, r * 0.16, fill);
}
function gown(s, br) {
  const { v, p, t } = s, R = [...GOWN_TOP.map((q) => [q[0] * (1 + br * 0.004), q[1] + (q[0] ? br : 0), q[2]]), [141 + br, 48], [124, 90], [76, 140], [80, 164], [138, 212], [172, 276], [186, 360]];
  loop(mirror(R), p.cloth1, 6); // no clipping below, it is slow: everything on the cloth is cut to its edge by hand
  if (s.look === 'stage') { if (!p.ghost) gather('rgba(255,120,220,.5)', 0, () => { for (const [a, w] of [[-84, 26], [-30, 10], [40, 16]]) { const P = [], Q = []; for (const y of [30, 60, 90, 120, 150, 190, 240, 360]) { const e = edge(y) / 141; P.push([a * e, y + 7]); Q.unshift([(a + w) * e, y + 7]); } loop([...P, ...Q], 0, 0, 3); } }); // satin
    gather(p.cloth2, 0, () => { for (let i = 0; i < 46; i++) { const b = 30 + (i * 47 % 230), a = sin(i * 12.9) * (edge(b) - 12); if (b < neck(a) + 12) continue; const k = 0.5 + 0.5 * sin(t * 4 + i * 2.1); i % 3 ? dot(a, b, 1.6 + k * 1.4, 1.6 + k * 1.4) : star(a, b, 5 + k * 8, p.cloth2); } }); } else if (!p.ghost) checks(s); // the afterimage gown stays plain: its checks read as a pale checkered block (MAX-138)
  if (!p.ghost) {
    loop([[118, 4], [126, 20, 1], [138, 50], [122, 90], [76, 138], [80, 164], [134, 212], [168, 276], [182, 360, 1], [84, 360, 1], [80, 220], [54, 160], [68, 112], [106, 68], [114, 30]], 'rgba(43,16,48,.26)', 0); // the far side in shade, and the folds
    brush([[-112, 64], [-70, 84], [-18, 62], [-2, 34]], 8, 'rgba(43,16,48,.3)', 0.1, 0.1); brush([[112, 64], [70, 84], [18, 62], [2, 34]], 8, 'rgba(43,16,48,.3)', 0.1, 0.1); for (const q of [-1, 1]) brush([[q * 70, 146], [q * 34, 168], [q * 4, 164]], 6, 'rgba(43,16,48,.24)');
  }
  const T = GOWN_TOP.slice().reverse().map((q) => [-q[0] * (1 + br * 0.004), q[1] + (q[0] ? br : 0)]); const hem = (P) => tube(P.map((q, i) => [q[0], q[1], 4 + 2.6 * sin(i / (P.length - 1) * 3.1)]), p.gold, 4); hem(T); hem(GOWN_TOP.map((q) => [q[0] * (1 + br * 0.004), q[1] + (q[0] ? br : 0)])); if (!p.ghost) { brush(T.map((q) => [q[0], q[1] - 2]), 3, p.goldH); dot(0, 28, 8, 8, p.lip, 4); dot(-2, 26, 2.6, 2.6, '#fff'); }
  if (s.look === 'apron') apron(s, br);
}
/** The tablecloth. Every second square is a clock face that has stopped at two. */
const along = (P, u) => { for (let i = 1; i < P.length; i++) if (u <= P[i][0]) return lerp(P[i - 1][1], P[i][1], 0.5 - 0.5 * cos(Math.PI * clamp((u - P[i - 1][0]) / (P[i][0] - P[i - 1][0])))); return P[P.length - 1][1]; };
const SIDE = [[0, 112], [18, 127], [50, 141], [90, 124], [140, 76], [164, 80], [212, 138], [276, 172], [360, 186]], NECK = [[0, 26], [16, 8], [48, -16], [84, -18], [116, 2], [127, 18]];
const edge = (y) => along(SIDE, y), neck = (x) => along(NECK, abs(x));
function checks(s) {
  const { p } = s, n = 33, cell = (x, y) => { const e = edge(y); x = clamp(x, -e, e); return [x, max(y, neck(x)), 1]; };
  gather(p.cloth2, 0, () => { for (let j = 0; j < (s.floor > 240 ? 11 : 7); j++) for (let i = -5; i < 5; i++) { if ((i + j) & 1) continue; const y = -26 + j * n, w = (yy) => 1 - 0.24 * Math.exp(-((yy - 142) ** 2) / 2600) + max(0, yy - 170) * 0.0022, a = w(y), b = w(y + n), bow = (x) => 7 * cos(x * 0.012), L = i * n, R = L + n, A = cell(L * a, y + bow(L)), B = cell(R * a, y + bow(R)), C = cell(R * b, y + n + bow(R)), D = cell(L * b, y + n + bow(L)); if (C[1] - B[1] > 2 || D[1] - A[1] > 2) shard([A, B, cell((R * a + R * b) / 2, y + n / 2 + bow(R)), C, D, cell((L * a + L * b) / 2, y + n / 2 + bow(L))]); } });
}
function apron(s, br) {
  const { p } = s; loop([[-58, 22 + br, 1], [0, 30 + br], [58, 22 + br, 1], [66, 100], [92, 150], [150, 220], [160, 380], [-160, 380], [-150, 220], [-92, 150], [-66, 100]], '#fffaf0', 5.4);
  gather('#fffaf0', 1, () => { for (const q of [-1, 1]) for (const [x, y] of [[66, 40], [69, 62], [73, 84], [80, 106], [90, 127], [112, 176], [131, 198], [148, 222]]) dot(q * x, y + br, 12, 12, null, 4.4); }); loop([[-56, 26 + br, 1], [0, 34 + br], [56, 26 + br, 1], [66, 100], [90, 150], [148, 220], [158, 380], [-158, 380], [-148, 220], [-90, 150], [-66, 100]], '#fffaf0', 0); // a frill, ironed by a goose
  loop([[60, 60], [52, 150], [96, 380], [156, 380], [146, 220], [90, 150], [68, 100]], 'rgba(43,16,48,.12)', 0);
  tube([[-60, 24 + br, 6], [-74, -20, 6], [-66, -66, 6]], '#fffaf0', 4.4); tube([[60, 24 + br, 6], [74, -20, 6], [66, -66, 6]], '#fffaf0', 4.4); tube([[-92, 148, 7], [0, 158, 8], [92, 148, 7]], p.cloth2, 4.4);
  loop([[0, 104, 1], [-24, 80], [-14, 60], [0, 72, 1], [14, 60], [24, 80]], p.cloth2, 4); // a heart, off centre, sewn on by herself
}
function star(x, y, r, col) { loop([[x, y - r, 1], [x + r * 0.22, y - r * 0.22], [x + r, y, 1], [x + r * 0.22, y + r * 0.22], [x, y + r, 1], [x - r * 0.22, y + r * 0.22], [x - r, y, 1], [x - r * 0.22, y - r * 0.22]], col, 0, 2); }
/** A collar of spoons that tick round one at a time. */
function collar(s, ch, sh) {
  const { p, t } = s; push(ch.x, ch.y - sh * 0.9, ch.a, ch.s); const N = p.ghost ? 0 : 9, on = Math.floor(t * 2) % N;
  const each = (f) => { for (let i = 0; i < N; i++) { const u = (i / (N - 1) - 0.5) * 2, a = u * 1.15, hit = i === on ? backOut((t * 2 % 1) * 2) : 0; push(sin(a) * 72, -80 + cos(a) * 42, -a * 0.8); f(15 + 11 * (1 - u * u) + hit * 4); pop(); } };
  if (N) { gather(p.gold, 1, () => each((L) => { tube([[0, -2, 2], [0, L, 2]], p.gold, 3, 1); dot(0, L + 7, 6.4, 9.4, p.gold, 3.2); })); gather(p.goldS, 0, () => each((L) => dot(-0.8, L + 6, 3.4, 5.8, p.goldS))); }
  tube([[-70, -70, 4], [-40, -48, 6], [0, -40, 7.5], [40, -48, 6], [70, -70, 4]], p.gold, 4); if (!p.ghost) { brush([[-58, -62], [-30, -47], [0, -43]], 3.4, p.goldH); dot(0, -38, 11, 11, p.spot, 4); dot(-3, -41, 3.4, 3.4, '#fff'); } pop();
}

// Finger poses: four fingers, then the thumb; each [angle, length, curl].
export const HANDS = {
  open: [-.42, 56, .1, -.12, 64, .05, .16, 60, -.05, .46, 46, -.15, -1.15, 42, .3], flat: [-.55, 46, -.2, -.18, 54, -.1, .16, 52, .1, .5, 42, .25, -1.25, 36, .3],
  rest: [-.16, 52, .25, 0, 58, .3, .16, 55, .34, .36, 45, .4, -.8, 36, .35], point: [-.04, 68, .02, -.02, 24, 2.2, .2, 22, 2.2, .42, 18, 2.2, -.5, 32, 1.4],
  up2: [-.2, 68, 0, .18, 68, 0, .25, 20, 2.2, .45, 18, 2.2, -.5, 32, 1.5], fist: [-.25, 24, 2, -.05, 26, 2, .15, 24, 2, .4, 20, 2, -.5, 34, 1.4],
  claw: [-.6, 56, 1.1, -.2, 62, 1, .2, 60, -1, .65, 48, -1.2, -1.2, 42, .9], hold: [-.35, 40, 1.3, -.1, 42, 1.3, .15, 40, 1.3, .38, 34, 1.3, -.8, 40, .9],
  pinch: [-.35, 46, -1, .05, 58, .2, .3, 54, .1, .6, 44, -.1, -.75, 44, 1], limp: [-.2, 50, .7, -.05, 56, .8, .1, 52, .8, .3, 40, .9, -.7, 34, .5], cup: [-.5, 46, .5, -.18, 52, .4, .16, 50, -.3, .5, 40, -.5, -1, 38, .6],
};
export function armOf(s, side) {
  const { v } = s, ch = chestAt(v), L = side < 0, k = L ? 'l' : 'r', hd = headAt(v), front = v[k + 'f'] > 0.5, over = v[k + 'f'] > 0.2, a = v[k + 'a'], B = v[k + 'b'];
  const sx = ch.x + (side * 126 * cos(ch.a) + 34 * sin(ch.a)) * ch.s, sy = ch.y + (side * 126 * sin(ch.a) - 34 * cos(ch.a)) * ch.s - v.sh; let x = v[k + 'x'], y = v[k + 'y'];
  if (front) { x = hd.x + x * hd.s; y = hd.y + y * hd.s; } else { x += v.x * 0.5; y += v.y * 0.3; if (y > s.floor) y = s.floor; }
  const z = front ? lerp(1, hd.s, 0.7) * 0.98 : 1 + v.lean * 0.22; if (front && v.lean > 0.8) return { sx: x + side * 210, sy: y + 560, mx: x + side * 150, my: y + 250, x, y, a, s: hd.s * 0.86, wx: x - sin(a) * 12, wy: y + 12, side, L, front, over };
  return { sx, sy, mx: (sx + x) / 2 + side * B, my: (sy + y) / 2 + v[k + 'd'], x, y, a, s: z, wx: x - sin(a) * 12 * z, wy: y + cos(a) * 12 * z, side, L, front, over };
}
/** part 1 = only the upper arm, 2 = only the glove, for hands that come up in front of the face. */
export function arm(s, A, part) {
  const { p, t } = s, { sx, sy, mx, my, wx, wy, s: z, side } = A, cx = mx * 2 - (sx + wx) / 2, cy = my * 2 - (sy + wy) / 2, X = lerp(mx, cx, 0.75), Y = lerp(my, cy, 0.75);
  const at = (u, w) => [(1 - u) * (1 - u) * sx + 2 * u * (1 - u) * X + u * u * wx, (1 - u) * (1 - u) * sy + 2 * u * (1 - u) * Y + u * u * wy, w * z], bare = s.look === 'apron';
  const ang = (u) => { const a = at(u - 0.04, 1), b = at(u + 0.04, 1); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  if (part !== 2) { tube([at(0, 33), at(0.14, 33), at(0.3, 29), at(0.5, 25), ...(bare ? [at(0.75, 19), at(1, 13)] : [])], p.skin, 5.6); tube([[sx - side * 22 * z, sy - 2 * z, 24 * z], [sx - side * 8 * z, sy + 2 * z, 28 * z], [at(0.1, 1)[0], at(0.1, 1)[1], 30 * z]], p.skin, 0, 4); if (!p.ghost) brush([0.06, 0.22, 0.4].map((u) => { const q = at(u, 1), g = ang(u + 0.05), o = (side > 0 ? -1 : 1) * 17 * z; return [q[0] + sin(g) * o * -1, q[1] + cos(g) * o]; }), 9 * z, p.skinS); }
  if (part !== 2 && bare) { const q = (u, w) => at(u, w); tube([q(-0.03, 30), q(0.07, 43), q(0.18, 44), q(0.27, 36)], p.cloth2, 5.6, 6); if (!p.ghost) for (const o of [-18, 2, 20]) brush([0.02, 0.12, 0.24].map((u) => { const a = at(u, 1), g = ang(u + 0.05); return [a[0] - sin(g) * o * z, a[1] + cos(g) * o * z]; }), 8 * z, p.clothS, 0.1, 0.5); const e = at(0.28, 1), g = ang(0.3), c2 = (o) => [e[0] - sin(g) * o * z + cos(g) * (o ? 0 : 6), e[1] + cos(g) * o * z + sin(g) * (o ? 0 : 6), 7.5 * z]; tube([c2(-35), c2(0), c2(35)], p.cloth1, 4.8, 5); } // a puffed sleeve, rolled up twice
  if (part === 1) return;
  if (!bare) {
    tube([at(0.36, 33), at(0.46, 28), at(0.62, 25), at(0.82, 18), at(1, 13)], p.glove, 5.4); if (!p.ghost) { const off = (u, o) => { const q = at(u, 1), g = ang(min(u, 0.95)); return [q[0] - sin(g) * o * z, q[1] + cos(g) * o * z]; }, d = cos(ang(0.7)) > 0 ? 1 : -1; brush([off(0.42, 13 * d), off(0.65, 11 * d), off(0.92, 7 * d)], 9 * z, p.gloveS); brush([off(0.46, -13 * d), off(0.62, -12 * d), off(0.8, -9 * d)], 5 * z, p.gloveH); }
    const e = at(0.37, 1), g = ang(0.4), q = (o) => [e[0] - sin(g) * o * z, e[1] + cos(g) * o * z, 6.5 * z]; tube([q(-33), [q(0)[0] + cos(g) * 5, q(0)[1] + sin(g) * 5, 7 * z], q(33)], p.gold, 4.6, 4);
  }
  const w = at(0.9, 1), g = ang(0.9); push(w[0], w[1], g, z); tube([[1, -16, 4], [4, 0, 4.6], [1, 16, 4]], p.gold, 4); dot(3, 0, 12.5, 12.5, p.gold, 4); dot(3, 0, 8.6, 8.6, p.white); if (!p.ghost) { const a = (Math.floor(t) + (A.L ? 0 : 1)) / 12 * TAU; brush([[3, 0], [3 + sin(a) * 7, -cos(a) * 7]], 3, p.ink, 1, 0.7, 1); } pop();
}
export function hand(s, A) {
  const { v, p } = s, k = A.L ? 'L' : 'R', bare = s.look === 'apron', sk = bare ? p.skin : p.glove, nail = bare ? p.lip : p.gold, m = A.L ? -1 : 1; push(A.x, A.y, A.a, A.s * -m, A.s);
  const mic = s.look === 'stage' && !A.L && !p.ghost && v.rx > 100, Q = (j) => (mic ? HANDS.hold[j] : v[k + j]), F = (i, bx, by, w, lw) => { const a = Q(i * 3), l = Q(i * 3 + 1), c = Q(i * 3 + 2), x1 = bx + sin(a) * l * 0.5, y1 = by - cos(a) * l * 0.5, b = a + c, x2 = x1 + sin(b) * l * 0.5, y2 = y1 - cos(b) * l * 0.5, q = a + c * 1.25; tube([[bx, by, w], [x1, y1, w * 0.86], [x2, y2, w * 0.55]], sk, lw == null ? 4.4 : lw, 5); if (lw !== 0 && !(abs(c) > 1.9)) { push(x2, y2, q); loop([[-w * 0.5, 5], [-w * 0.42, -6], [0, -19, 1], [w * 0.42, -6], [w * 0.5, 5], [0, 8]], nail, 2.4, 4); pop(); } };
  if (mic) ladle(p);
  F(3, 16, -28, 7.4); F(2, 6, -34, 8.2); F(1, -5, -35, 8.4); F(0, -15, -30, 8.2);
  loop([[-19, -8], [-19, -34], [-4, -41], [15, -36], [20, -12], [11, 9], [-10, 9]], sk, 4.4); F(0, -15, -30, 7.6, 0); loop([[-17, -10], [-16, -31], [-4, -35], [13, -31], [17, -12], [9, 11], [-9, 11]], sk, 0); F(4, -13, -6, 8.4);
  if (!bare && !p.ghost) brush([[12, -2], [15, -16], [10, -28]], 5, p.gloveS); pop();
}
/** On stage the microphone is a ladle. */
function ladle(p) { tube([[-4, 62, 5], [-2, -20, 5], [0, -92, 5]], p.gold, 4.4, 3); loop([[-30, -116], [30, -116], [24, -88], [0, -76], [-24, -88]], p.gold, 5); dot(0, -117, 30, 9, p.goldS, 4); brush([[-20, -108], [-15, -94], [-4, -85]], 5, p.goldH); }
