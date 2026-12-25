// MAX CHRISTMAS (MAX-141): snow for the title and the splash. Pure drawing, no state: where a flake is depends only on the time,
// so nothing is allocated per frame and nothing random is drawn (Math.random belongs to the game).
// back(): many small soft flakes behind everything. bank(): a snowdrift along the bottom for the chefs to stand in. front(): a few big sticker flakes.

import { season } from '../../core/season.js';
import { confetti, bigConfetti, fireworks } from './party.js';
// MAX NEW YEAR (MAX-174): from 31 December back() and front() throw a party instead (fireworks and confetti, src/ui/xmas/party.js); the drift stays.

const W = 1600, H = 900, OUT = '#2b1030', TAU = Math.PI * 2;
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const BACK = 110, FRONT = 12;

function flakeAt(i, k, t, speed) {
  const x0 = hash(i, k) * (W + 200) - 100, y0 = hash(i, k + 1) * (H + 80), v = speed * (0.7 + hash(i, k + 2) * 0.6), ph = hash(i, k + 3) * TAU;
  const y = ((y0 + t * v) % (H + 80)) - 40, x = x0 + Math.sin(t * (0.6 + hash(i, k + 4)) + ph) * 26 + t * 9 * (k === 7 ? 1.4 : 1);
  return [((x % (W + 200)) + W + 200) % (W + 200) - 100, y];
}
/** Small soft flakes. a: strength 0..1. */
export function back(c, t, a = 1) {
  if (season.newyear) { fireworks(c, t, a); confetti(c, t, a); return; }
  c.save(); c.globalAlpha = 0.78 * a; c.fillStyle = '#fff';
  for (let i = 0; i < BACK; i++) { const [x, y] = flakeAt(i, 1, t, 46), r = 2.5 + hash(i, 6) * 4.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}
/** A six-armed sticker flake. */
function star(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round';
  for (const [w, col] of [[r * 0.5, OUT], [r * 0.26, '#fff']]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, ex = Math.cos(a) * r, ey = Math.sin(a) * r; c.moveTo(0, 0); c.lineTo(ex, ey); const bx = Math.cos(a) * r * 0.55, by = Math.sin(a) * r * 0.55; for (const s of [-1, 1]) { const b = a + s * 0.7; c.moveTo(bx, by); c.lineTo(bx + Math.cos(b) * r * 0.34, by + Math.sin(b) * r * 0.34); } }
    c.stroke();
  }
  c.restore();
}
/** A few big flakes in front, slow, so the menu stays readable. */
export function front(c, t, a = 1) {
  if (season.newyear) { bigConfetti(c, t, a); return; }
  c.save(); c.globalAlpha = 0.92 * a;
  for (let i = 0; i < FRONT; i++) { const [x, y] = flakeAt(i, 7, t, 34), r = 13 + hash(i, 8) * 9; star(c, x, y, r, t * (hash(i, 9) - 0.5) * 1.6 + i); }
  c.restore();
}
/** A snowdrift along the bottom of the screen, from x0 to x1, top at about y (lumpy). */
export function bank(c, x0 = 0, x1 = W, y = 862) {
  const lump = (x) => y - 16 * Math.sin(x * 0.013 + 1) - 10 * Math.sin(x * 0.031 + 2) - 6 * Math.sin(x * 0.071);
  const path = () => { c.beginPath(); c.moveTo(x0 - 20, H + 20); for (let x = x0 - 20; x <= x1 + 20; x += 20) c.lineTo(x, lump(x)); c.lineTo(x1 + 20, H + 20); c.closePath(); };
  c.save(); c.lineJoin = 'round'; path(); c.lineWidth = 12; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#f4f8ff'; c.fill();
  c.clip(); c.fillStyle = '#d6e2f5'; for (let x = x0; x <= x1; x += 140) { c.beginPath(); c.ellipse(x + 60, lump(x) + 40, 80, 14, 0, 0, TAU); c.fill(); }
  c.restore();
}
