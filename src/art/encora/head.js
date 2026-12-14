// ENCORA'S FACE: china, clock eyes, brows, nose and a mouth that can be anything. Head space: eyes near y 0, chin near y 156, half width near 112.
import { TAU, clamp, lerp, loop, tube, brush, dot, push, pop, clip, unclip, fade, gather } from './ink.js';

const { sin, cos, abs, max, min, pow } = Math;

/** Outline of the face. Jaw drop, cheek puff, forehead and camera nearness all live here. */
export function contour(v) {
  const J = v.jaw, w = v.fw, k = v.cheek * 22, T = v.turn, C = v.cran, g = v.glass, far = T >= 0 ? 1 : -1, t = min(1, abs(T));
  const X = (x, y) => { const f = (x > 0 ? 1 : -1) === far; return x * w + (f ? far * t * (y < 20 ? -9 : y < 60 ? 1 : -7) : -far * t * (y < 60 ? -3 : 5)) + T * (y > 100 ? 7 : 0); };
  const R = [[72, -134 * C], [107 + g * 10, -66], [108 + g * 24, -14], [111 + k + g * 28, 24 + J * 8], [100 + k * 1.25 + g * 26, 66 + J * 26], [76 + k * 0.6 + g * 32, 108 + J * 56], [37 + g * 38, 143 + J * 80]];
  return [[0, -150 * C], ...R.map(([x, y]) => [X(x, y), y]), [T * 8, 157 + J * 88 - g * 14], ...R.slice().reverse().map(([x, y]) => [X(-x, y), y])];
}

export function faceShape(s, paintInside) {
  const { v, p } = s, J = v.jaw, g = v.glass, K = contour(v), f = loop(K, p.skin, 6.2, 8), far = v.turn >= -0.05 ? 1 : -1;
  if (paintInside) { clip(f); paintInside(); unclip(); } // clipping is slow, so it is kept for the works inside her
  // one hard poster shadow down the far side, one thrown by the hair. Both follow the outline, a hair's breadth inside it.
  const C = K.map(([x, y]) => [x * 0.985, y * 0.99 + 1]), side = far > 0 ? C.slice(2, 9) : [C[14], C[13], C[12], C[11], C[10], C[9], C[8]];
  loop([...side.map((q, i) => (i === 0 || i === 6 ? [q[0], q[1], 1] : q)), [far * 44 + v.turn * 5, 140 + J * 78], [far * 70, 104 + J * 50], [far * 82, 68 + J * 12], [far * 74, 46], [far * 91, 24], [far * 92, -16]], p.skinS, 0, 5);
  loop([[C[13][0], C[13][1], 1], C[14], C[15], C[0], C[1], C[2], [C[3][0], C[3][1], 1], [98, -38], [78, -72], [20, -104], [-50, -108], [-92, -66]], p.skinS, 0, 5);
  if (v.soot > 0.3) fade(v.soot * 0.6, () => { for (const q of [[-74, 38, 30, 17], [60, 76, 24, 13], [26, -84, 34, 12], [-30, 132, 22, 10]]) { dot(q[0], q[1], q[2], q[3], '#6b4a52'); dot(q[0] + 9, q[1] - 8, q[2] * 0.6, q[3] * 0.8, '#6b4a52'); } });
  if (v.bl > 0.05 && v.soot < 0.5) for (const q of [-1, 1]) {
    const b = v.bl, x = q * 72 + v.turn * 12, y = 50 + J * 14;
    fade(min(0.6, 0.2 + b * 0.22), () => { dot(x, y, 27 + b * 11, 14 + b * 8, p.blush, 0, q * -0.22); dot(x + q * 3, y - 1, 18 + b * 8, 8 + b * 6, p.blush, 0, q * -0.22); });
    if (b > 0.75) for (let i = -1; i < 2; i++) brush([[x + i * 11 + 4, y - 8], [x + i * 11 - 4, y + 7]], 3.6, p.spot, 0.6, 0.6, 2);
  }
  if (s.look === 'apron' && !p.ghost && v.soot < 0.3) { const x = v.turn * 12 + 58, y = 84 + J * 20; fade(0.85, () => { dot(x, y, 15, 6, '#fffdf8', 0, -0.5); dot(x + 13, y - 11, 9, 4, '#fffdf8', 0, -0.5); }); } // flour. She has not noticed
  if (g > 0.3) fade(g * 0.5, () => loop([[-96, 20], [-40, 4], [40, 4], [96, 20], [86, 80], [30, 124], [-30, 124], [-86, 80]], p.white));
}

const U7 = [-1, -0.74, -0.4, 0, 0.4, 0.76, 1];
/** One clock eye. side -1 is the viewer's left. o shifts and shrinks it, for spare eyes. */
export function eye(s, side, o) {
  const { v, p, t } = s, L = side < 0, e = max(0, L ? v.eoL : v.eoR), es = (1 + ((L ? v.esL : v.esR) - 1) * min(1, e + 0.25)) * (o ? o.s : 1), low = v.low + (L ? v.lowL : v.lowR), T = v.turn, fs = 1 - 0.17 * T * side, pop1 = v.pop, W = 41;
  // However wide they open, the two never touch: past a point they only grow taller and rounder.
  const want = W * es * 1.08 * fs * (1 + pop1 * 0.2), fit = o ? 1 : min(1, 53 * v.fw / want), wide = clamp((e - 1) * 2.4), X = side * max(o ? 0 : want * fit + 8, (57 + v.ex + pop1 * 9) * v.fw) + T * 20 + (o ? o.x : 0), Y = v.ey + v.nod * 13 - pop1 * 8 + (o ? o.y : 0);
  push(X, Y, side * -0.22 * v.et, side * want / W * fit, es * 1.08 * (1 + pop1 * 0.16));
  const prof = (u) => pow(max(0, 1 - pow(abs(u), 2.15 + wide * 0.5)), 0.86 - wide * 0.3), ly = (u) => low * 19 * prof(u * 0.98 - 0.04) + 4 - u * 5, uy = (u, k) => lerp(ly(u), -43 * prof(u * 0.95 + 0.06) - u * 6 + 3, k);
  const up = U7.map((u) => [u * W, uy(u, e)]), dn = U7.slice(1, -1).reverse().map((u) => [u * W, ly(u)]), crease = max(0.96, e + 0.1), LT = (u) => uy(u, min(crease, 1.25 + (crease - 1.25) * 0.8)) * lerp(0.66, e > 1 ? 1.04 : 1.12, clamp((u + 1) / 1.5)) - 5;
  if (!o && wide < 0.9) { // the lid: one flat poster shape that runs out into a wing
    loop([[-W - 3, 8, 1], ...U7.slice(1, -1).map((u) => [u * (W + 3) + 2, LT(u)]), [W + 27 - wide * 20, -33 + wide * 20, 1], [W + 9 - wide * 6, -3], ...dn], p.lid, 0);
    brush([[-26, LT(-0.64) + 5], [2, LT(0.02) + 3.5], [32, LT(0.68) + 3.5], [W + 14 - wide * 14, -26]], 6, p.lidH, 0.1, 0);
    brush([[-W + 8, LT(-0.8) + 6], ...[-0.5, -0.1, 0.35, 0.72].map((u) => [u * (W + 3), LT(u) + 9]), [W + 12 - wide * 12, -24]], 3, p.lidS, 0.2, 0.1);
  }
  if (e > 0.07) {
    const a = up.map((q) => q.slice()); if (wide < 0.5) a[0][2] = a[6][2] = 1; const w = loop([...a, ...dn], p.white, o ? 4 : 1.6, 6); clip(w);
    let gx = clamp(v.gx, -1.2, 1.2) * 19 * side - v.cr * 23 + 1, gy = clamp(v.gy, -1.1, 1.1) * 13 - 4 + (1 - min(1, e)) * 8; if (s.sauce > 2) { gx += sin(t * 1.1 + (L ? 0 : 2.4)) * (s.sauce - 2) * 1.6; gy += cos(t * 0.9 + (L ? 0 : 1.7)) * (s.sauce - 2) * 1.2; }
    push(gx, gy, 0, side, 1); iris(s, L, 25 * v.ir); pop();
    loop([...U7.map((u) => [u * 52, uy(u, e) - 12]), ...U7.slice().reverse().map((u) => [u * 52, uy(u, e) + 6.5])], 'rgba(43,16,48,.3)', 0);
    if (v.tear > 0.3) fade(0.8, () => loop([[-34, 30], [-26, ly(-0.6) - 2], [0, ly(0) - 7 - 2 * sin(t * 5)], [26, ly(0.6) - 3], [34, 30]], p.tear));
    unclip();
  }
  // lash line: one fat sweep into a wing, then two lashes, because everything of hers comes twice
  brush([[-W - 5, uy(-1, e) + 5, 0.3], ...[-0.74, -0.36, 0.05, 0.45, 0.8].map((u, i) => [u * (W + 1), uy(u, e) - 1.5, 0.62 + i * 0.17]), [W + 11, uy(0.96, e) - 9, 0.95], [W + 28 - wide * 14, uy(1, e) - 23 + wide * 8, 0.12]], o ? 8 : 13, p.ink, 0.45, 0.12);
  if (!o && !p.ghost) {
    const a = uy(0.36, e), b = uy(0.72, e); brush([[14, a - 1], [24, a - 11], [31, a - 24]], 7, p.ink, 0.95, 0); brush([[30, b - 2], [44, b - 12], [52, b - 29]], 8, p.ink, 0.95, 0);
    if (e > 0.1) brush([[W + 3, uy(1, e) + 1], [W * 0.66, ly(0.66) + 1.5], [W * 0.1, ly(0.1) + 2.5]], 3.6, p.ink, 0.7, 0);
    if (low > 0.2 && e > 0.1) for (const u of [0.5, 0.76]) brush([[u * W, ly(u) + 1], [u * W + 4, ly(u) + 7], [u * W + 10, ly(u) + 10]], 3.6, p.ink, 0.9, 0, 3);
  }
  pop();
  if (o || p.ghost === 2) return;
  if (v.soot > 0.5) { push(X, Y - 58, 0, side, 1); for (let i = 0; i < 3; i++) brush([[-14 + i * 16, 2 - i * 2], [-10 + i * 16 + sin(t * 3 + i) * 3, -9], [-14 + i * 16, -19 - sin(t * 2 + i) * 5]], 4.5, p.ink, 0.8, 0); pop(); } else brow(s, side, X, Y, e, es);
  if (v.tear > 0.05) tears(s, side, X, Y, es);
}
function brow(s, side, X, Y, e, es) {
  const { v, p } = s, bh = side < 0 ? v.bhL : v.bhR, a = v.ba + (side < 0 ? v.baL : v.baR);
  push(X, Y - 57 - bh * 24 - max(0, e - 1) * 26 - v.pop * 18, 0, side * lerp(1, es, 0.5), 1);
  brush([[-35, 0 + a * 28, 0.8], [-14, -5 + a * 13 - v.bc * 2, 1.12], [12, -10 - v.bc * 5, 1.05], [35, -7 - a * 7 - v.bc * 4, 0.75], [60, 11 - a * 12 + v.bc * 4, 0.28]], 10.5, p.hairD, 0.45, 0.03); pop();
}
function tears(s, side, X, Y, es) { // her mascara takes the scenic route
  const { v, p, t } = s, b = min(1, v.tear);
  for (const [k, w, l] of [[-0.3, 9, 74], [0.5, 8, 62]]) { const x = X + side * k * 44 * es, y = Y + 20 * es, y2 = y + l * b * (1 + 0.1 * sin(t * 4 + k * 9)); brush([[x, y, 1], [x + side * 4 + sin(t * 5 + k) * 2, lerp(y, y2, 0.5), 1], [x + side * 2, y2, 1.2]], w, p.ink, 0.8, 0.6); }
  tube([[X + side * 4, Y + 22 * es, 5], [X + side * 11, Y + 56, 8 * b + 1], [X + side * 9 + sin(t * 6) * 3, Y + 54 + 58 * b, 11 * b + 1]], p.tear, 3.2); dot(X + side * 6, Y + 50 + 58 * b, 2.6, 5 * b, '#fff');
}
/** Her iris is a clock: twelve marks and two hands. It shows the time for the food, or simply the time. */
function iris(s, L, r) {
  const { v, p, t } = s;
  if (v.spiral > 0.4) { const q = []; for (let i = 0; i < 26; i++) { const a = i * 0.62 - t * 9, R = i * 1.35; q.push([cos(a) * R, sin(a) * R]); } brush(q, 8, p.lip, 0.6, 0.9, 4); return; }
  if (v.star > 0.4) { dot(0, 0, r * 1.15, r * 1.15, p.iris, 3.4); const q = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + sin(t * 7) * 0.2, R = (i % 2 ? 10 : 22) * (1 + 0.12 * sin(t * 15)); q.push([cos(a) * R, sin(a) * R, 1]); } loop(q, p.spot, 2.6, 2); return; }
  dot(0, 0, r, r, p.ink); dot(0, 0, r * 0.89, r * 0.89, p.irisS); dot(0, r * 0.1, r * 0.8, r * 0.78, p.iris); dot(0, r * 0.36, r * 0.58, r * 0.42, p.irisH);
  if (v.heart > 0.3) { const h = r / 19 * v.heart * (1 + 0.1 * sin(t * 9)); loop([[0, 13 * h, 1], [-13 * h, 0], [-11 * h, -11 * h], [-4 * h, -11 * h], [0, -6 * h, 1], [4 * h, -11 * h], [11 * h, -11 * h], [13 * h, 0]], p.lip, 0); dot(-5 * h, -5 * h, 3 * h, 2.4 * h, '#fff'); return; }
  if (v.flame > 0.4) { const f = sin(t * 19) * 4; loop([[f, -24, 1], [8, -6], [15, 2], [9, 16], [-9, 16], [-15, 2], [-6, -4]], p.spot, 3); return; }
  const pu = max(0.06, v.pu + (L ? 0 : v.puR));
  if (!p.ghost) {
    gather(p.ink, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = i % 3 ? 0.68 : 0.58; brush([[sin(a) * r * b, -cos(a) * r * b], [sin(a) * r * 0.82, -cos(a) * r * 0.82]], i % 3 ? 2 : 3, p.ink, 0.9, 0.9, 1); } });
    const a = v.clk * TAU; brush([[0, 0], [sin(a) * r * 0.74, -cos(a) * r * 0.74]], 4.2 * clamp((pu - 0.2) * 1.5, 0.22, 1), p.ink, 1, 0.4, 1); const b = a / 12 + v.clk * 4; brush([[0, 0], [sin(b) * r * 0.5, -cos(b) * r * 0.5]], 5.4 * clamp((pu - 0.2) * 1.5, 0.22, 1), p.ink, 1, 0.6, 1);
  }
  dot(0, 0, 10.8 * pu, 11.4 * pu, p.ink); dot(-r * 0.34, -r * 0.4, r * 0.27, r * 0.25, '#fff'); dot(r * 0.36, r * 0.36, r * 0.11, r * 0.11, '#fff');
}

const UM = [-1, -0.74, -0.42, -0.18, 0, 0.18, 0.42, 0.74, 1], LIP = [0, 0.4, 0.92, 1.18, 0.82, 1.18, 0.92, 0.4, 0];
export function mouth(s) {
  const { v, p, t } = s, T = v.turn, w = 37 * v.mw, o = v.mo * 46, c = v.mc * 17, sk = v.ms * 11, lp = v.lp, X = v.mx + T * 15, Y = 101 + v.my + v.jaw * 22 + v.nod * 9;
  const pf = (u) => pow(max(0, 1 - pow(abs(u), v.mq)), 1 / min(v.mq, 2.4)), cy = (u) => -c * u * u + c * 0.35 - sk * u + v.wob * sin(u * 8 + t * 17) * 6, tp = (u) => cy(u) - o * 0.34 * pf(u), bt = (u) => cy(u) + o * 0.78 * pf(u), bx = (u) => u * w * lerp(1, v.mb, 0.9);
  push(X, Y, v.mr, 1);
  const ut = 11.5 * lp, lt = 17 * lp;
  if (s.sauce > 2.6 && !p.ghost) fade(0.5, () => brush([[w * 0.8, tp(0.8) - 4], [w * 1.25, tp(1) - 12 * v.ms - 10], [w * 1.25 + 14 + s.sauce * 3, tp(1) - 18]], 14, p.lip, 0.8, 0.1)); // the lipstick has left the lips
  const top = UM.map((u, i) => [u * (w + 5), tp(u) - ut * LIP[i]]), bot = UM.slice(1, -1).reverse().map((u) => [bx(u) * 1.02, bt(u) + lt * pow(1 - u * u, 0.62)]); top[0][2] = top[8][2] = 1; top[4][2] = lp < 2 ? 1 : 0;
  loop([...top, ...bot], p.lip, 3.2, 5);
  loop([[-w, tp(-1) + 1, 1], ...UM.slice(1, -1).map((u, i) => [u * w, tp(u) - ut * LIP[i + 1] * 0.28]), [w, tp(1) + 1, 1], [w * 0.5, bt(0.5) + 3], [0, bt(0) + 3], [-w * 0.5, bt(-0.5) + 3]], p.lipS, 0, 4);
  if (o > 2.5) {
    const a = UM.map((u) => [u * w, tp(u)]); if (v.mq < 4) a[0][2] = a[8][2] = 1; const m = loop([...a, ...UM.slice(1, -1).reverse().map((u) => [bx(u), bt(u)])], p.maw, 1.8, 5); clip(m);
    if (v.to < 1) { const y = bt(0) - o * 0.2 - v.to * 8; loop([[-w * 0.7, bt(0) + 20], [-w * 0.55, y + 4], [0, y - 6], [w * 0.55, y + 4], [w * 0.7, bt(0) + 20]], p.tongue, 2.6); }
    const th = max(0, v.te) * 15 + v.gr * o * 0.62;
    if (v.te > 0.05 || v.gr > 0.1) {
      const ed = (u) => tp(u) + th * (0.5 + 0.5 * Math.sqrt(1 - u * u * 0.98)); loop([...UM.map((u) => [u * w * 1.1, tp(u) - 8]), ...UM.slice().reverse().map((u) => [u * w * 1.06, ed(u)])], '#fffdf6', 1.8, 4);
      if (v.gr > 0.3) { loop([...UM.map((u) => [u * w * 1.1, ed(u) + 2]), ...UM.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], '#fffdf6', 1.8, 4); for (let i = -4; i < 5; i++) { const x = (i + 0.5) / 4.6 * w; brush([[x * 1.02, tp(0) - 18], [x, lerp(tp(0), bt(0), 0.5)], [x * 0.98, bt(0) + 14]], 2.8, p.ink, 0.9, 0.9, 3); } } else if (o > 40 && !p.ghost) { const g = w * 0.42; loop([[g, tp(0.4) - 5], [g + 11, tp(0.6) - 5], [g + 10, ed(0.6)], [g + 1, ed(0.45)]], p.gold, 0, 2); }
    }
    unclip();
  } else brush([[-w - 8, tp(-1) - 3, 0.5], [-w * 0.5, tp(-0.5) + 1, 1], [-w * 0.14, cy(0) + 2, 0.9], [0, cy(0) - 0.5, 0.8], [w * 0.14, cy(0) + 2, 0.9], [w * 0.5, tp(0.5) + 1, 1], [w + 10, tp(1) - 4, 0.7]], 4.6, p.ink, 0.5, 0.4);
  brush([[-w * 0.42, bt(-0.4) + lt * 0.5], [-w * 0.12, bt(0) + lt * 0.5]], 6 * min(lp, 1.8), p.lipH, 0.7, 0.4, 3); dot(w * 0.14, bt(0) + lt * 0.5, 2.6, 2.4, p.lipH); if (!p.ghost) dot(-w * 0.2, tp(-0.2) - ut * 0.72, 3.4, 1.8, p.lipH, 0, -0.3);
  if (v.to > 0.15) { const l = v.to; tube([[0, bt(0) - 10, 14 + l * 3], [3 + sin(t * 4) * 3, bt(0) + 14 + l * 14, 17 + l * 3], [8 + sin(t * 4 - 0.6) * 9, bt(0) + 12 + l * 50, 14 + l * 3]], p.tongue, 3.4); brush([[0, bt(0)], [6, bt(0) + l * 44]], 4, p.lipS); }
  if (v.drool > 0.1) { const d = v.drool * (46 + 16 * sin(t * 2.2)); tube([[w * 0.6, bt(0.6) - 2, 6], [w * 0.62, bt(0.6) + 8, 3.2], [w * 0.6 + sin(t * 5) * 4, bt(0.6) + d * 0.6, 2.4], [w * 0.6 + sin(t * 5 - 0.8) * 8, bt(0.6) + d, 8]], p.tear, 2.6); }
  if (lp > 1.7 && v.mw < 0.6) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) brush([[q * (w + 17 + i * 5), -14 + i * 14], [q * (w + 27 + i * 4), -20 + i * 22]], 4, p.ink);
  pop();
}
export function nose(s) {
  const { v, p } = s, x = v.turn * 27, y = 50 + v.nod * 14 + v.jaw * 4, n = v.nose, d = v.turn >= -0.05 ? 1 : -1;
  if (v.glass > 0.4) { loop([[x - 22, y - 4], [x - 10, y - 20], [x + 10, y - 20], [x + 22, y - 4], [x + 10, y + 8], [x - 10, y + 8]], p.skinS, 3.6); for (const q of [-1, 1]) dot(x + q * 8, y - 4, 4, 5, p.ink); return; }
  loop([[x + d * 3, y - 32, 1], [x + d * 11, y - 8], [x + d * (14 + n * 8), y + 2], [x + d * 2, y + 8], [x - d * 5, y + 3], [x + d * 5, y - 5]], p.skinS, 0);
  brush([[x - d * (10 + n * 8), y + 1], [x - d * 5, y + 6]], 4, p.ink, 0.4, 0.3, 3); brush([[x + d * 1, y + 8 + n * 5], [x + d * 8, y + 6 + n * 4], [x + d * (14 + n * 8), y - 1]], 4.6, p.ink, 0.3, 0.1, 4);
  if (!p.ghost) dot(x - d * 2, y - 5, 3, 4, p.skinH);
}
/** Everything on the face, over the shape. */
export function features(s) {
  const { v, p, t } = s, T = v.turn;
  nose(s); mouth(s);
  dot(T * 12 - 52, 80 + v.jaw * 14, 3.8, 3.8, p.ink); dot(T * 12 - 62, 88 + v.jaw * 14, 2.6, 2.6, p.ink); // a beauty mark, and its second
  const order = T < 0 ? [1, -1] : [-1, 1];
  if (s.sauce > 4.3 && !p.ghost && s.spare) { const k = clamp((s.sauce - 4.3) * 2); for (const q of order) eye(s, q, { x: q * 22, y: 24 + 30 * k, s: 0.45 * k + 0.05 }); }
  for (const q of order) eye(s, q);
  if (v.vein > 0.3) { push(70, -92, 0.2 + sin(t * 20) * 0.05, 0.9 * v.vein); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; brush([[cos(a) * 8 - sin(a) * 20, sin(a) * 8 + cos(a) * 20], [cos(a) * 9, sin(a) * 9], [cos(a) * 24 + sin(a) * 6, sin(a) * 24 - cos(a) * 6]], 9, p.spot, 0.5, 0.3); } pop(); }
  if (v.sweat > 0.2) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i * 0.37) % 1, x = [-92, 98, 84][i], y = -46 + i * 20 + u * 70; loop([[x, y - 15, 1], [x + 8, y], [x, y + 8], [x - 8, y]], p.tear, 3, 4); }
}
/** Gold mending: a fine crack, filled. k 0..1 is how much of it shows. */
export function seam(pts, k, p, w = 5) {
  if (k <= 0) return; const n = max(2, Math.ceil(pts.length * min(1, k))), q = pts.slice(0, n).map((a) => [a[0], a[1], w * (0.5 + 0.5 * (a[2] || 1))]);
  for (const [grow, col] of [[0.9, p.goldS], [0, p.gold]]) for (let i = 1; i < q.length; i++) tube([[q[i - 1][0], q[i - 1][1], q[i - 1][2] * 0.5 + grow], [q[i][0], q[i][1], q[i][2] * 0.5 * (i === q.length - 1 ? 0.4 : 1) + grow]], col, 0, 1);
}
