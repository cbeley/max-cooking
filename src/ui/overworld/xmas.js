// MAX CHRISTMAS on the 2D street (MAX-164): while MAX.season is on (src/core/season.js; ?xmas=1 forces it, ?xmas=0 stops it), Five Stove
// Street gets the town's Christmas tree peeking up behind the kitchens, candy-cane poles between them with fairy lights draped across the
// fronts, snow along the park's edge, soft snow falling, and a Santa hat on the chefs (also used by the 3D chase camera's chef cutout).
// Out of season every function here returns at once and draws nothing. Nothing touches the simulation; nothing random is drawn.
import { KX, BOX } from './walk.js';
import { season } from '../../core/season.js';
import { santaHat } from '../xmas/hat.js';
import { back } from '../xmas/snow.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, reduced } = K;
export const on = () => !!season.on;
const ink = (c, fill, lw = 5) => { c.lineJoin = 'round'; c.lineCap = 'round'; if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OUT; c.stroke(); } };

// ================= A SANTA HAT ON THE CHEFS =================
/** On a chef drawn with feet at 0,0 (head top near -118, as everywhere in the game). dir: which way he faces; t: seconds, for the flop. */
export function chefHat(c, dir, t = 0) {
  if (!season.on) return; const flip = dir === 'left' ? -1 : 1;
  c.save(); c.translate(flip * 2, -110); c.rotate(flip * 0.16); c.scale(0.2 * flip, 0.2); santaHat(c, reduced() ? 0 : Math.sin(t * 2.1)); c.restore();
}

// ================= THE TOWN TREE, BEHIND THE KITCHENS =================
// It stands in the plaza behind the street, in the gap of sky between the Taqueria's flame and Nonna's volcano: drawn before the kitchens,
// so their roofs cover its foot. Base at (TREE.x, TREE.y), TREE.h tall.
export const TREE = { x: (KX[2] + KX[3]) / 2 - 8, y: 440, h: 236 };
function tier(c, x, y0, y1, half) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x + half, y1); const n = 7; for (let i = 1; i <= n; i++) { const xx = x + half - (2 * half * i) / n; c.lineTo(xx + half / n, y1 + 10); c.lineTo(xx, y1); } c.closePath(); }
const LAYERS = [[0, 0.34, 0.2], [0.2, 0.62, 0.3], [0.46, 0.9, 0.38]]; // top, bottom (share of h), half width (share of h)
const BALLS = ['#e8283c', '#ffd23f', '#3fa8ff', '#ff7fd0', '#fff'];
export function tree(c, t) {
  if (!season.on) return; const { x, y, h } = TREE, top = y - h, tt = reduced() ? 0 : t;
  c.save();
  c.beginPath(); c.roundRect(x - 13, y - h * 0.12, 26, h * 0.12, 4); ink(c, '#a0684a', 5);
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const [a, b, w] = LAYERS[i], y0 = top + a * h, y1 = top + b * h, half = w * h;
    tier(c, x, y0, y1, half); ink(c, '#2fae5a', 6);
    c.save(); tier(c, x, y0, y1, half); c.clip(); c.fillStyle = '#1f8a45'; c.beginPath(); c.moveTo(x + 2, y0); c.lineTo(x + half + 12, y1 + 12); c.lineTo(x + 2, y1 + 12); c.closePath(); c.fill(); c.restore();
    tier(c, x, y0, y1, half); ink(c, null, 6);
    // a garland and the baubles on this layer
    c.beginPath(); c.moveTo(x - half * 0.7, y1 - (y1 - y0) * 0.3); c.quadraticCurveTo(x, y1 - (y1 - y0) * 0.05, x + half * 0.7, y1 - (y1 - y0) * 0.38); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#ffd23f'; c.stroke();
    for (let k = 0; k < 3 + i; k++) { const f = (k + 0.5) / (3 + i) - 0.5, bx = x + f * half * 1.5, by = y1 - (y1 - y0) * (0.12 + ((k * 37) % 10) / 40), on = Math.sin(tt * 3 + k * 2 + i) > -0.3; c.beginPath(); c.arc(bx, by, 6.5, 0, TAU); ink(c, on ? BALLS[(k + i) % BALLS.length] : '#8d7b99', 3); }
  }
  // the star on top, turning a little
  c.save(); c.translate(x, top - 4); c.rotate(Math.sin(tt * 1.5) * 0.12); c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 9 : 21; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); ink(c, '#ffd23f', 5); c.restore();
  c.restore();
}

// ================= FAIRY LIGHTS ACROSS THE FRONTS =================
// Candy-cane poles stand between the kitchens (and at both ends); the lights hang from pole to pole across the kitchens' fronts.
const POLE_Y = 470, TOPY = 262, SAG = 40;
const POLES = [KX[0] - 160, (KX[0] + KX[1]) / 2, (KX[1] + KX[2]) / 2, (KX[2] + KX[3]) / 2, (KX[3] + KX[4]) / 2, KX[4] + 160];
const BULB = ['#ff3b5c', '#ffd23f', '#3fd96b', '#3fa8ff', '#ff7fd0'];
function cane(c, x) {
  c.save(); c.beginPath(); c.moveTo(x, POLE_Y); c.lineTo(x, TOPY); c.arc(x + 11, TOPY, 11, Math.PI, 0); c.lineWidth = 14; c.lineCap = 'round'; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
  c.setLineDash([9, 9]); c.strokeStyle = '#e8283c'; c.stroke(); c.setLineDash([]); c.restore();
}
export function lights(c, t) {
  if (!season.on) return; const tt = reduced() ? 0 : t;
  for (const x of POLES) cane(c, x);
  let n = 0;
  for (let i = 0; i + 1 < POLES.length; i++) {
    const a = POLES[i], b = POLES[i + 1], at = (f) => [a + (b - a) * f, TOPY + 4 + SAG * 4 * f * (1 - f)];
    c.beginPath(); for (let k = 0; k <= 20; k++) { const [x, y] = at(k / 20); if (k) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    const m = Math.round((b - a) / 26);
    for (let k = 1; k < m; k++, n++) {
      const [x, y] = at(k / m), lit = reduced() || Math.sin(tt * 3.1 + (n % 2) * Math.PI) > -0.4;
      c.fillStyle = OUT; c.fillRect(x - 3, y, 6, 5);
      c.beginPath(); c.ellipse(x, y + 11, 5, 7.5, 0, 0, TAU); ink(c, lit ? BULB[n % BULB.length] : '#6d5a7c', 2.5);
      if (lit && !reduced()) { c.beginPath(); c.arc(x - 1.5, y + 9, 1.8, 0, TAU); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
    }
  }
}

// ================= SNOW =================
/** Soft lumps of snow along the park's edge, under everybody. */
export function ground(c) {
  if (!season.on) return; const y = BOX.y1 - 62;
  c.save(); for (let x = -20; x < 1640; x += 58) { const r = 30 + ((x * 7) % 13), yy = y + ((x * 3) % 7); c.beginPath(); c.ellipse(x, yy, r, 9, 0, Math.PI, 0); c.closePath(); ink(c, '#f4f8ff', 4); c.beginPath(); c.ellipse(x + r * 0.2, yy - 2, r * 0.45, 3, 0, Math.PI, 0); c.fillStyle = '#d6e2f5'; c.fill(); } c.restore();
}
/** Snow falling over the street (behind the HUD). */
export function falling(c, t) { if (season.on) back(c, reduced() ? 0 : t, 0.85); }
