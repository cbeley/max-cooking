// Everything in the duel that is not Encora: the poster behind her, the kitchen clock that is her halo, the counter, the pan and the fire.
import { TAU, clamp, lerp, begin, loop, shard, tube, brush, dot, push, pop, gather, fade } from '../../art/encora/ink.js';

const { sin, cos, abs, sqrt, floor, min } = Math;
export const W = 1600, H = 900;
export const start = (c, g, lw = 1) => begin(c, { ink: g.her.S.p.ink, lw, boil: floor(g.t * 9), boilAmt: 0.6 });

/** Two colours, and they change with her mood. At high sauce the rays bend. */
export function poster(c, g) {
  const { p } = g.her.S, s = g.sauceV, cx = 800, cy = 320, n = 16, tw = s < 1.5 ? 0 : (s - 1.5) * 0.16, t = g.t * (0.05 + s * 0.05), r = 1150, pulse = 0.04 * abs(sin(g.beat * Math.PI)); c.fillStyle = p.bg; c.fillRect(-80, -80, W + 160, H + 160); c.fillStyle = p.bg2; c.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * TAU + t, b = a + TAU / n * (0.5 + pulse), q = (u, v) => [cx + cos(u) * r * v, cy + sin(u) * r * v]; c.moveTo(cx, cy); c.quadraticCurveTo(...q(a - tw, 0.5), ...q(a, 1)); c.lineTo(...q(b, 1)); c.quadraticCurveTo(...q(b - tw, 0.5), cx, cy); } c.fill();
  // gold hairline frame, with a 2 in two of the corners
  c.strokeStyle = p.gold; c.lineWidth = 4; c.strokeRect(22, 22, W - 44, H); c.lineWidth = 2; c.strokeRect(32, 32, W - 64, H);
}
/** The halo is the kitchen clock, and the kitchen clock is the danger gauge. */
export function clock(g) {
  const { p, v } = g.her.S, h = g.heat, x = 800 + v.x * 0.4, y = 318 + v.y * 0.4, R = 322 * (1 + 0.012 * abs(sin(g.beat * Math.PI))), hot = h > 0.75; dot(x, y, R, R, p.gold, 7); dot(x, y, R - 12, R - 12, '#fff6e2', 4); push(x, y);
  const arc = (a, b, col) => { const P = [], Q = []; for (let i = 0; i <= 10; i++) { const u = lerp(a, b, i / 10) * TAU; P.push([sin(u) * (R - 16), -cos(u) * (R - 16)]); Q.unshift([sin(u) * (R - 48), -cos(u) * (R - 48)]); } shard([...P, ...Q], col, 0); };
  arc(0.3, 0.55, '#5fd6bf'); arc(0.55, 0.75, '#ffbe38'); arc(0.75, 1, hot && floor(g.t * 6) % 2 ? '#ffffff' : '#ff3d2e'); dot(0, 0, R - 50, R - 50, hot ? '#ffd9b0' : p.bg, 4);
  gather(p.ink, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = sin(a), w = -cos(a); for (const k of [-5, 5]) tube([[u * (R - 43) + w * k, w * (R - 43) - u * k, 2.6], [u * (R - 20) + w * k, w * (R - 20) - u * k, 2.6]], 0, 0, 1); } });
  const A = clamp(h, 0, 1.02) * TAU + (hot ? sin(g.t * 60) * 0.012 : 0); for (const [d, w, col] of [[-0.075, 15, p.spot], [0, 20, p.ink]]) brush([[0, 0], [sin(A + d) * R * 0.5, -cos(A + d) * R * 0.5], [sin(A + d) * (R + 2), -cos(A + d) * (R + 2)]], w, col, 1, 0.35, 3); pop();
}
export function counter(g) {
  const { p } = g.her.S; loop([[-80, 806, 1], [W + 80, 806, 1], [W + 80, 990, 1], [-80, 990, 1]], '#fff3e2', 7, 2); gather(p.cloth2, 0, () => { for (let i = 0; i < 18; i++) if (i % 2) shard([[i * 94 - 40, 812], [i * 94 + 54, 812], [i * 104 - 30, 960], [i * 104 - 134, 960]]); }); brush([[-40, 812], [800, 815], [W + 40, 812]], 8, p.gold, 0.9, 0.9);
}
export function pan(g) {
  const { p } = g.her.S, { t, heat: h } = g, hot = clamp((h - 0.55) * 2.2), x = 800 + sin(t * 63) * hot * 3.5, y = 836 + cos(t * 71) * hot * 2 - g.panJ;
  gather(hot > 0.5 ? '#ff3d2e' : '#2fb9d6', 1, () => { for (let i = 0; i < 13; i++) { const a = i / 12 * 2 - 1, f = (16 + hot * 26) * (1 + 0.4 * sin(t * 17 + i * 2.3)) * sqrt(1.1 - a * a); loop([[800 + a * 190 - 13, 898], [800 + a * 205, 884 - f, 1], [800 + a * 190 + 13, 898], [800 + a * 190, 908]], 0, 3.5, 4); } });
  tube([[x + 186, y + 26, 19], [x + 290, y + 48, 17], [x + 430, y + 84, 24]], '#4a2a52', 5); brush([[x + 210, y + 22], [x + 300, y + 40], [x + 420, y + 72]], 7, '#8c5a94');
  dot(x, y + 16, 214, 60, '#2b1030', 5); dot(x, y, 214, 56, '#5a3564', 5); dot(x, y + 5, 192, 45, h > 0.75 ? '#6b1433' : '#34183c'); brush([[x - 196, y - 6], [x - 140, y - 37], [x - 40, y - 50]], 8, '#b98ac0');
  const ey = y + 2 - g.eggDrop, sq = g.eggSq, wb = (i) => 1 + 0.05 * sin(t * (6 + hot * 20) + i * 1.9) * (1 + hot * 2);
  if (!g.burnt) {
    const P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; P.push([x + cos(a) * 168 * wb(i) * (1 - sq * 0.4), ey + sin(a) * 36 * wb(i + 3) * (1 + sq)]); } loop(P, h > 0.75 ? '#ffe9bd' : '#fffaf0', 5);
    if (h > 0.4) fade(clamp((h - 0.4) * 1.6), () => brush([P[2], P[3], P[4], P[5], P[6]].map((q) => [q[0], q[1] - 4]), 10, h > 0.75 ? '#9a3c10' : '#f08a1f', 0.4, 0.4)); g.yolk.forEach((k, i) => { if (k.in) yolk(g, x + (i ? 68 : -68), ey - 10, i, 1 + sq); });
  } else loop([[x - 150, y + 6], [x - 90, y - 18], [x, y - 8], [x + 80, y - 22], [x + 150, y + 4], [x + 60, y + 26], [x - 70, y + 24]], '#3a1a1a', 4);
  gather(h > 0.75 ? p.gold : '#fffaf0', 1, () => { for (let i = 0; i < 9; i++) { const u = (t * (1.6 + hot * 2) + i * 0.37) % 1, a = i * 2.4, r = 150 + 40 * u; dot(x + cos(a) * r, y + sin(a) * 34 - sin(u * Math.PI) * (26 + hot * 60), 4.5 * (1 - u) + 1, null, 0, 2.5); } });
  if (h > 0.1) for (let i = 0; i < 2 + hot * 4; i++) { const u = (t * 0.42 + i * 0.5) % 1, sx = x + (i % 2 ? 1 : -1) * (170 + i * 9); fade((1 - u) * (0.35 + hot * 0.4), () => brush([[sx, y - 30 - u * 90], [sx + sin(t * 2 + i) * 24, y - 80 - u * 130], [sx - sin(t * 2.3 + i) * 26, y - 130 - u * 170]], 18 * (1 + hot), '#fffaf0')); } // steam, always in pairs
  if (g.fire > 0) flames(x, y, g.fire * 0.36, t);
}
const label = (s, x, y, size, col) => { label.todo.push([s, x, y, size, col]); }; label.todo = [];
/** Small words that belong on things; drawn by words.js when the ink is dry. */
export const labels = () => label.todo.splice(0);
function yolk(g, x, y, mine, s) {
  const { p } = g.her.S, hot = clamp((g.heat - 0.7) * 3), b = 1 + 0.05 * sin(g.t * 8 + mine * 2) + hot * 0.16 * (1 + sin(g.t * 34 + mine)), r = 33 * b, w = sin(g.t * 7) * 4; dot(x, y - 4, r * (2 - s * 0.9), r * 0.84 * s, mine ? '#ffbe38' : '#ff4b3a', 4.5); dot(x - 11, y - 15, 9, 5, '#ffffff'); if (hot > 0) fade(hot * (0.4 + 0.4 * sin(g.t * 30)), () => dot(x, y - 4, r * 0.7, r * 0.55, '#ffffff'));
  brush([[x + 8, y - 20], [x + 13, y - 78]], 6, p.ink, 0.9, 0.9, 2); loop([[x + 12, y - 80, 1], [x + 60, y - 74 + w, 1], [x + 56, y - 50 + w, 1], [x + 9, y - 52, 1]], mine ? '#17897f' : '#fff3e2', 3.5, 3); label(mine ? 'YOU' : 'ME', x + 34, y - 64 + w / 2, 19, mine ? '#ffffff' : '#b3122a');
}
/** The tall fire stands behind her, so it never hides her face. Only small flames lick up in front, from the pan. */
export function blaze(g) { if (g.fire > 0) for (const q of [-1, 0, 1]) flames(800 + q * 330, 850, g.fire * (q ? 1.45 : 1.75), g.t + q); }
function flames(x, y, f, t) { for (const [n, w, hh, col] of [[7, 60, 430, '#ff3d2e'], [6, 46, 300, '#ffbe38'], [5, 30, 180, '#fffaf0']]) for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * 2 - 1, X = x + a * 160, h = hh * f * (1 - a * a * 0.5) * (0.8 + 0.3 * sin(t * 13 + i * 2.6)), s = sin(t * 11 + i * 1.7) * 26; loop([[X - w, y + 8], [X - w * 0.7 + s * 0.3, y - h * 0.45], [X + s, y - h, 1], [X + w * 0.6 + s * 0.4, y - h * 0.4], [X + w, y + 8], [X, y + 26]], col, hh === 430 ? 7 : 0, 5); } }
/** Yolks in the air, the gravy she adds, her breath on the fire, smoke from her hair, and gravy on your side of the glass. */
export function loose(c, g, mouthAt) {
  const { p, v } = g.her.S, t = g.t; if (g.pour > 0) { tube([[930, 560, 8], [880, 640, 13], [850, 810, 11]], p.hairM, 5); dot(850, 816, 50 * g.pour, 14, p.hairM, 4); } if (g.puff > 0) for (let i = 0; i < 3; i++) brush([[760 + i * 40, 600 + (1 - g.puff) * 130], [770 + i * 30, 660 + (1 - g.puff) * 130], [750 + i * 50, 720 + (1 - g.puff) * 120]], 20 * g.puff, '#fffaf0');
  for (const f of g.fly) { const u = clamp(f.t / 0.55); let x = lerp(f.x0, f.x1, u), y = lerp(f.y0, f.y1, u) - sin(u * Math.PI) * 330, s = 1; if (f.eat != null) { const k = clamp((f.eat - f.d) / 0.28); const T = f.to ? g.spot(f.to, f.who) : mouthAt; x = lerp(f.sx, T.x, k); y = lerp(f.sy, T.y, k) - sin(k * Math.PI) * 160; s = 1 - k * 0.25; } else dot(f.x1, 792, 62, 16, '#fffaf0', 5); push(x, y, f.t < 0.55 ? f.t * 13 : 0, s); dot(0, 0, 62, 34, '#fffaf0', 5); dot(0, -6, 30, 22, f.who ? '#ffbe38' : '#ff4b3a', 4.5); dot(-10, -14, 8, 4, '#ffffff'); pop(); }
  if (g.specs > 0) for (const i of [0, 1]) { // egg on her face
    const q = g.spot('eyes', i), u = 2.1 - g.specs, k = 1 + 0.5 * Math.exp(-u * 7) * cos(u * 30), d = min(40, u * 13), P = []; for (let j = 0; j < 12; j++) { const a = j / 12 * TAU; P.push([q.x + cos(a) * 60 * k * (1 + 0.12 * sin(j * 4 + i)), q.y + sin(a) * 50 * k * (1 + 0.14 * sin(j * 3 + i)) + (sin(a) > 0.8 ? d : 0)]); } loop(P, '#fffaf0', 5.5); dot(q.x, q.y + d * 0.15, 29 * k, 27 * k, i ? '#ffbe38' : '#ff4b3a', 4.5); dot(q.x - 10, q.y - 9, 8, 5, '#ffffff');
  }
  if (v.soot > 0.4) for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1; fade((1 - u) * 0.8 * v.soot, () => dot(mouthAt.x + ((i % 3) - 1) * 70 + sin(t * 2 + i) * 20, mouthAt.y - 330 - u * 160, 14 + u * 34, 12 + u * 28, '#5d4a63')); }
}
export function splats(g) {
  const { p } = g.her.S; for (const s of g.splat) { const k = clamp(s.age * 9), P = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = s.r * k * (i % 2 ? 0.62 : 1 + 0.3 * sin(i * 5 + s.s)); P.push([s.x + cos(a) * r, s.y + sin(a) * r + (cos(a - 1.57) > 0.8 ? s.age * 50 : 0)]); } fade(clamp(4 - s.age), () => { loop(P, p.hairM, 5); tube([[s.x, s.y, s.r * 0.3], [s.x + 4, s.y + s.r + s.age * 60, s.r * 0.13], [s.x + 4, s.y + s.r + s.age * 85, s.r * 0.2]], p.hairM, 0); brush([[s.x - s.r * 0.4, s.y - s.r * 0.1], [s.x - s.r * 0.1, s.y - s.r * 0.4]], s.r * 0.16, p.hairH); }); }
}
export function edges(c, g) { // the room closes in as the fire comes: one flat ring of flame licking in from the frame, in her own ink and colours
  const d = g.danger; if (d < 0.02) return; const n = floor(g.t * 9), ring = (deep, col) => {
    c.fillStyle = col; c.beginPath(); c.rect(-80, -80, W + 160, H + 160); const P = [], side = (x0, y0, x1, y1, nx, ny, k) => { for (let i = 0; i < k * 2; i++) { const u = i / (k * 2), h = i % 2 ? deep * (0.55 + 0.45 * sin(i * 12.9 + n * 1.7 + deep)) : 4; P.push([x0 + (x1 - x0) * u + nx * h, y0 + (y1 - y0) * u + ny * h]); } };
    side(0, 0, 0, H, 1, 0, 9); side(0, H, W, H, 0, -1, 14); side(W, H, W, 0, -1, 0, 9); side(W, 0, 0, 0, 0, 1, 14); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill('evenodd');
  }; ring(30 + d * 110, g.her.S.p.ink); ring(14 + d * 88, '#ff3d2e'); if (d > 0.4) ring(d * 46, '#ffbe38');
}
