// ENCORA, PUT TOGETHER: one function draws the woman, her afterimage and every still, from a plain snapshot of numbers (rig.js).
import { clamp, lerp, backOut, begin, frame, unframe, push, pop, mat, mul, loop, shard, tube, brush, dot, clip, unclip, setInk, gather, layer, place, bent, density, pen } from './ink.js';
import { contour, faceShape, features, eye, mouth, seam } from './head.js';
import { LOCKS, lock, dome, fringe, scarf, boat, pour, goose } from './hair.js';
import { boa, torso, armOf, arm, hand, chip, gear, headAt } from './body.js';
import { ember } from './palette.js';

const { sin, cos, abs, hypot, exp, floor, min } = Math;

/** The head's own bend: melting, and twisting like taffy. */
function bender(s) {
  const { v, t } = s, ml = v.melt, tw = v.twist; if (ml < 0.02 && abs(tw) < 0.02) return null;
  return (x, y, o) => {
    if (tw) { const a = tw * exp(-(x * x + y * y) / 14000) * 1.6, C = cos(a), S = sin(a), X = x * C - y * S; y = x * S + y * C; x = X; }
    if (ml > 0) { const d = clamp((y + 90) / 200, 0, 1.4); y += ml * d * d * (30 + 30 * sin(x * 0.052 + 1.2 + t * 0.8)); x += ml * d * 8 * sin(y * 0.04 + t * 1.4); } o[0] = x; o[1] = y;
  };
}
/** Head placement, with squash and the smear along its own velocity. */
export function headMatrix(s) {
  const { v, t, hv } = s, h = headAt(v), sk = v.shake, x = h.x + (sk ? sin(t * 91) * sk * 5 : 0), y = h.y + (sk ? cos(t * 77) * sk * 4 : 0), sp = hypot(hv[0], hv[1]), k = clamp((sp - 260) / 5200, 0, 0.5), q = clamp(v.sq, -0.5, 0.9);
  let m = mat(x, y, h.a, h.s * (1 - q * 0.62), h.s * (1 + q));
  if (k > 0) { const a = Math.atan2(hv[1], hv[0]); m = mul(mul([1, 0, 0, 1, x, y], mul(mul(mat(0, 0, a, 1, 1), [1 + k, 0, 0, 1 - k * 0.45, 0, 0]), mat(0, 0, -a, 1, 1))), mul([1, 0, 0, 1, -x, -y], m)); } return m;
}
function earring(s, q) {
  const { v, p, t } = s, x = q * (110 * v.fw + v.glass * 20) - v.turn * 9, y = 30, e = s.ear[q < 0 ? 0 : 1]; loop([[x, y - 22], [x + q * 13, y - 28], [x + q * 19, y - 12], [x + q * 10, y + 8], [x - q * 2, y + 14]], p.skin, 4.6); if (p.ghost) return; brush([[x + q * 5, y - 16], [x + q * 12, y - 16], [x + q * 7, y - 2]], 4, p.skinS);
  push(x + q * 7, y + 12, e.a - v.ha * 0.8); tube([[0, 0, 2], [0, 24, 2]], p.gold, 3, 2); dot(0, 2, 5, 5, p.gold, 3); dot(0, 42, 19, 19, p.gold, 4.4); dot(0, 42, 13.5, 13.5, p.white); const a = t * 2.1 + (q > 0 ? 1 : 0); brush([[0, 42], [sin(a) * 11, 42 - cos(a) * 11]], 4, p.spot, 1, 0.6, 1); brush([[0, 42], [sin(a / 9) * 7, 42 - cos(a / 9) * 7]], 4.4, p.ink, 1, 0.6, 1); pop();
}

// ---------------------------------------------------------------- mended china: gold seams first, then whole pieces lift off and go on flirting by themselves
const CRACKS = [ // [points, sauce at which the gold starts to run]
  [[[-114, 22, 1], [-100, 26, 1], [-92, 42, 0.8], [-76, 46, 0.8], [-68, 62, 0.5], [-58, 64, 0.2]], -9], [[[-92, 42, 0.7], [-96, 58, 0.6], [-88, 70, 0.2]], -9],
  [[[58, 64, 0.2], [74, 70, 0.7], [80, 86, 0.8], [104, 84, 1]], 0.5], [[[80, 86, 0.7], [70, 102, 0.7], [76, 118, 0.2]], 1], [[[-58, 64, 0.5], [-40, 56, 0.5], [-28, 64, 0.2]], 1.4], [[[-34, 150, 1], [-28, 138, 0.8], [-38, 128, 0.2]], 1.8],
];
const PIECES = [ // a shape, where it floats to, the sauce at which it goes, and what is on it
  { poly: [[-106, -38], [-90, -62], [-54, -76], [-12, -50], [-18, -8], [-8, 24], [-46, 36], [-92, 34], [-110, 4]], out: [-176, -44, -0.22], at: 2.7, eye: -1 },
  { poly: [[-22, 72], [20, 62], [58, 76], [98, 64], [78, 112], [42, 142], [8, 148], [-26, 132], [-40, 98]], out: [226, -30, 0.2], at: 3.6, mouth: 1 },
];
const onGold = (s) => ({ ...s, p: ember });
/** What is inside her: molten gold, running gravy and the works of a clock. */
function works(s) {
  const { t } = s, p = ember; for (let i = 0; i < 5; i++) { const x = -100 + i * 50 + sin(t * 0.7 + i) * 8, y = -130 + ((i * 97 + t * 16) % 300); dot(x, y, 20, 34 + 10 * sin(t + i), '#ffbe4a'); }
  gear(70, -96, 38, 10, t, 1, p.skinS); gear(16, -124, 24, 8, t, -1, p.skinS); gear(-64, -104, 30, 9, t, 1, p.skinS); gear(86, 84, 32, 9, t, -1, p.skinS); gear(44, 134, 22, 8, t, 1, p.skinS); gear(-84, 84, 30, 9, t, 1, p.skinS);
}
function china(s) {
  const { v, p, sauce: sc, t } = s; faceShape(s); if (!p.ghost) for (const [pts, at] of CRACKS) seam(pts, (sc - at) / 0.8, p, 3.6); features(s); if (p.ghost || sc < 2.6) return;
  const old = setInk(ember.ink); for (const q of PIECES) { const k = clamp((sc - q.at) / 0.4); if (k <= 0) continue; const J = q.mouth ? v.jaw * 40 : 0, P = q.poly.map(([x, y]) => [x, y + (y > 100 ? J : 0)]); clip(loop(contour(v), null, 0, 8)); clip(shard(P, null, 0)); const g = onGold(s); faceShape(g, () => works(g)); if (q.eye) eye(g, -1); else mouth(g); unclip(); seam([...P, P[0]], 1, p, 6); unclip(); } setInk(old);
}
function loose(s, c) {
  const { v, p, sauce: sc, t } = s; PIECES.forEach((q, i) => {
    const k = backOut(clamp((sc - q.at) / 0.4)); if (k <= 0.01) return; const cx = q.eye ? -70 : 50, cy = q.eye ? -16 : 118, tick = floor(t) + min(1, (t % 1) * 5);
    push(cx + q.out[0] * k + sin(t * 1.3 + i) * 7, cy + q.out[1] * k + cos(t * 1.1 + i * 2) * 9, q.out[2] * k + sin(tick * 2.4 + i) * 0.07, 0.96); push(-cx, -cy); const flirt = { ...s, v: { ...v, jaw: 0, mo: 0.06, mw: 0.55, lp: 1.9, mc: 0.1, gr: 0, to: 0, drool: 0, te: 0, mq: 2, eoL: (t + i) % 2.4 < 0.5 ? 0 : 0.62, low: 0.8, tear: 0, spiral: 0, star: 0, turn: 0.1, melt: 0 } };
    const draw = () => { clip(loop(contour(flirt.v), null, 0, 8)); clip(shard(q.poly, null, 0)); faceShape(flirt); if (q.eye) eye(flirt, -1); else mouth(flirt); unclip(); seam([...q.poly, q.poly[0]], 1, p, 9); unclip(); };
    if (bent() || !s.keep || !layer(s.keep[i], c, q.eye ? [-124, -90, 120, 140] : [-54, 48, 166, 112], res(s, c), floor(t * 15) + '/' + s.cut, pen(), draw, place())) draw(); pop(); pop();
  });
}
/** Sharpness for a kept part of her head, in steps so that breathing does not redraw it. */
const res = (s, c) => Math.ceil(density(c) * s.hs * 5) / 5;
const SPLIT = [[14, -190], [26, -110], [-6, -76], [16, -34], [-4, 8], [10, 42], [-8, 84], [8, 118], [-4, 150], [6, 280]];
/** Sauce 5: she opens like a cuckoo clock. One half flirts, the other half tells the truth, and the geese announce it. */
function cuckoo(s, c, bend) {
  const { v, p, t, open: op } = s, old = setInk(ember.ink), pulse = 1 + 0.05 * sin(t * 6); const w = loop([[0, -150], [84 + op * 30, -90], [94 + op * 30, 20], [56, 120], [0, 150], [-56, 120], [-94 - op * 30, 20], [-84 - op * 30, -90]], '#7a160f', 5); clip(w);
  for (const q of [[124, '#f0560f'], [86, '#ffb01f'], [48, '#fff3c4']]) dot(0, -20, q[0] * pulse * 0.8, q[0] * pulse, q[1]); for (const q of [[-30, -92, 36, 11, 1], [34, -60, 32, 9, -1], [-20, -18, 26, 8, -1], [20, 20, 23, 8, 1], [-6, 62, 20, 7, -1]]) gear(q[0], q[1], q[2], q[3], t, q[4], '#c9741a', 2.6); unclip(); setInk(old);
  if (op > 0.02) for (const h of [-1, 1]) { const k = clamp(op * 1.1 - (h > 0 ? 0.1 : 0), 0, 1.15), q = sin(t * 5 + h) * 5; goose(p, [[h * 8, 40], [h * 14, -60 * k], [h * (22 + 50 * k), -70 - 60 * k], [h * (30 + 130 * k) + q, -80 - 100 * k], [h * (36 + 138 * k) + q, -90 - 158 * k]], h, clamp(sin(t * 13 + (h > 0 ? 2.6 : 0)) * 1.4), 1.05); }
  for (const h of [-1, 1]) {
    const g = h < 0 ? s : { ...s, p: ember, v: { ...s.truth, turn: v.turn, jaw: v.jaw, fw: v.fw, cran: v.cran, gx: v.gx, gy: v.gy, hair: v.hair, mo: Math.max(s.truth.mo, v.mo * 0.6) } }; push(h * (3 + 12 * op), 150, h * (0.02 + 0.17 * op)); push(0, -150);
    const draw = () => { const o2 = setInk(g.p.ink); clip(shard([...SPLIT, [h * 420, 280], [h * 420, -190]], null, 0)); faceShape(g, h > 0 ? () => works(g) : null); if (h < 0) for (const [pts, at] of CRACKS) seam(pts, (s.sauce - at) / 0.8, p, 3.6); features(g); unclip(); clip(loop(contour(g.v), null, 0, 8)); seam(SPLIT, 1, p, 5 + op * 4); unclip(); setInk(o2); fringe(s, h); };
    // The halves take turns: each is drawn afresh 24 times a second and kept in between. While she is being pulled they are drawn live, to bend.
    const K = s.keep && s.keep[h < 0 ? 2 : 3]; if (K) { K.n = floor(t * 24 + (h < 0 ? 0 : 0.5)); } if (!K || bent() || !layer(K, c, h < 0 ? [-260, -250, 420, 620] : [-160, -250, 420, 620], res(s, c), K.n + '/' + s.cut, pen(), () => { frame([1, 0, 0, 1, 0, 0], bend); draw(); unframe(); }, place())) draw(); pop(); pop();
  }
}
/** Her halo: a dinner plate, a clock and the mood she is in. The plate is kept between frames (store); only its hands move. */
export function halo(c, s, r = 292, store = null, lw = 1) {
  const { p, t } = s, tick = floor(t) + backOut((t % 1) * 4), x = s.v.x * 0.6, y = -322 + s.v.y * 0.5, TAU = Math.PI * 2, turn = Math.round((tick * 0.5 % 12) * 40) / 40;
  const plate = () => {
    dot(0, 0, r, r, p.gold, 6); dot(0, 0, r - 13, r - 13, p.cloth1, 4); dot(0, 0, r - 46, r - 46, p.bg, 4); gather(p.bg2, 0, () => { for (let i = 0; i < 12; i++) { const a = (i + turn) / 12 * TAU, R = r - 49; loop([[0, 0, 1], [sin(a) * R, -cos(a) * R, 1], [sin(a + 0.26) * R, -cos(a + 0.26) * R, 1]], p.bg2, 0, 1); } });
    gather(p.ink, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = sin(a), w = -cos(a); for (const k of [-4, 4]) tube([[u * (r - 38) + w * k, w * (r - 38) - u * k, 2.2], [u * (r - 21) + w * k, w * (r - 21) - u * k, 2.2]], p.ink, 0, 1); } });
  };
  push(x, y, 0.06); const d = r + 12; if (!store || !layer(store, c, [-d, -d, d * 2, d * 2], Math.round(density(c) * 20) / 20 || 0.05, [p.gold, p.cloth1, p.bg, p.bg2, p.ink, turn % 1, lw].join(), { ink: p.ink, lw, boilAmt: 0 }, plate, place())) plate();
  for (const [a, l, w] of [[tick / 60 * TAU, r - 8, 7], [tick / 60 * TAU - 0.21, r - 8, 7]]) brush([[0, 0], [sin(a) * l * 0.5, -cos(a) * l * 0.5], [sin(a) * l, -cos(a) * l]], w * 1.4, p.ink, 1, 0.7, 1); pop();
}

/** s: a snapshot. Her own space: chest at 0,0, eyes about 290 above it. part: undefined, or 'back' / 'front' of a counter. */
export function figure(c, s, o) {
  const { p, v } = s, tied = s.look === 'apron'; begin(c, { ink: p.ink, lw: o.lw, coarse: o.coarse, deform: o.deform, boil: floor(s.t * 9), boilAmt: o.coarse ? 0 : 0.35 }); s.hs = headAt(v).s; s.floor = o.floor == null ? 400 : o.floor; if (o.halo) halo(c, s);
  const m = headMatrix(s), bend = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), split = s.sauce > 4.6 && !p.ghost, drink = v.drink > 0.5 && !tied, up = s.open || 0;
  if (o.part !== 'front') {
    if (s.guest > 0 && !p.ghost) { // somebody is out of the boat
      const g = s.guest, k = clamp(g < 1.6 ? backOut(g * 2.2) : g < 2.9 ? 1 - (g - 1.6) * 5 : g < 4 ? backOut((g - 2.9) * 3) * 0.75 : 0.75 - (g - 4) * 5, 0, 1.15), q = sin(s.t * 2.6) * 6, x = 246 + v.x;
      if (k > 0.02) goose(p, [[x - 130, 20], [x - 60, 40 - 70 * k], [x + 10 + 30 * k, 50 - 130 * k], [x + 40 + 50 * k + q * 0.5, 40 - 220 * k], [x + 40 + 54 * k + q, 20 - 280 * k]], -1, g > 0.9 && g < 1.5 ? clamp(sin(g * 26) * 2) : 0, 1.75);
    }
    frame(m, bend); dome(s); unframe(); if (!tied) { lock(s, 2); lock(s, 3); } for (let i = LOCKS.length - 1; i > 3; i--) if (!tied || i < 6) lock(s, i);
    if (s.look === 'stage') boa(s); torso(s); for (const A of [AL, AR]) if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else { arm(s, A); hand(s, A); } chip(s); if (o.part) return;
  }
  frame(m, bend); if (!split || up < 0.2) { earring(s, -1); if (v.turn < 0.1 || tied) earring(s, 1); } if (split) cuckoo(s, c, bend); else if (!o.veiled) { china(s); fringe(s); } if (tied) scarf(s); else if (!drink) boat(s, up); unframe();
  if (!tied) { frame(m, bend); const P = v.hair > 0.5 || drink || up > 0.1 ? null : pour(s); unframe(); lock(s, 0, P); } lock(s, 1);
  if (s.sauce > 2.6 && !p.ghost) { frame(m, null); loose(s, c); unframe(); }
  if (drink) { frame(m, bend); push(70 + v.turn * 15, 168, 0.42 + 0.05 * sin(s.t * 9), -0.74, 0.74); push(-2, 168, -0.13 - v.boatA); boat(s, 0.001); pop(); pop(); unframe(); }
  for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A); }
}
