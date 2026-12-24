// NONNA MAGMA'S FACES. At rest: warm, appraising, already sure you have not eaten. Every insult is a blanket; every blanket is an order.
// Extra spring: erupt (the bun smokes, glows, goes off).
import { faceSet } from '../kit/pose.js';

const PIN = [200, 10, 0.1, 'hold', 0.3, 50, 90], HIP = [-150, 140, 2.6, 'fist', 0, 100, 30];
const rest = { eo: [0.84, 0.8], es: 1, low: 0.9, bh: [0.3, 0.6], bA: [-0.1, -0.2], gx: -0.2, pu: 1, ir: 1, mw: 0.9, mo: 0, mc: 0.8, ms: 0.3, te: 0.6, turn: 0.2, ha: 0.06, nod: 0.1, bl: 0.6, erupt: 0.2, hl: HIP, hr: PIN };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: 0.9, mw: 1.2, mo: 0.8, mc: 1.6, te: 1, ha: -0.06, sh: 12, bl: 1.1, erupt: 0.3, hl: [-220, -60, -0.4, 'open', 0.3, 40, 90] },
  angry: { eo: [0.56, 0.52], low: 0.7, bh: -0.8, bA: 1.2, pu: 0.6, gx: 0, mw: 1, mo: 0.9, mc: -0.8, gr: 1, te: 1, cheek: 0.5, nod: 0.3, sh: 22, vein: 1, erupt: 1.2, shake: 0.3, hr: [170, -40, -0.3, 'hold', 0.3, 40, 90] },
  sad: { eo: [0.7, 0.7], low: 0.5, bh: 0.6, bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.7, mo: 0, mc: -1, wob: 0.4, ha: 0.14, hy: 18, sh: -18, tear: 0.6, erupt: 0, hl: [-30, 40, 0.5, 'flat', 1, 80, 110] }, // forty chefs and nobody calls
  shocked: { eo: 1.3, es: 1.14, low: 1, bh: 1.6, ir: 0.7, pu: 0.45, gx: 0, mw: 0.7, mo: 1.2, mc: -0.2, jaw: 0.5, sq: 0.1, hy: -16, hat: 0.8, hair: 0.6, erupt: 0.7, sh: 24, hl: [-60, 70, 0.6, 'open', 0.3, 80, 110] },
  smug: { eo: [0.4, 0.5], low: 1, bh: [-0.2, 1.3], bA: [0.3, -0.2], gx: -0.6, mw: 1, mc: 1.2, ms: 1, ha: -0.16, nod: -0.4, turn: 0.34, erupt: 0.3 },
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [0.9, 0.3], cr: 0.2, mw: 1.1, mo: 0.4, mc: 1.2, wob: 0.4, ha: 0.24, hx: 14, bl: 1.7, pu: 1.3, erupt: 0.5 },
  love: { eo: 1.06, es: 1.12, low: 1.1, bh: 0.9, bA: -0.8, heart: 1, ir: 1.15, mw: 0.8, mo: 0.15, mc: 1.4, ha: -0.14, hy: 8, bl: 1.9, sh: 14, erupt: 0.4, hl: [-40, 100, 0.8, 'cup', 0.3, 80, 120] },
  // ---- the extremes
  mangia: { lean: 0.45, eo: [1.1, 1.1], es: 1.1, bh: [1.2, 0.8], bA: 0.4, mw: 1.3, mo: 1.4, mc: 0.6, te: 1, jaw: 0.4, sh: 26, erupt: 0.6, hl: [40, 70, -0.6, 'pinch', 1, 80, 110] }, // MANGIA
  thin: { eo: [0.4, 0.9], es: [1, 1.2], low: 0.8, bh: [-0.4, 1.6], bA: [0.6, -0.3], gx: 0.2, gy: 0.5, mw: 0.6, mo: 0.2, mc: -0.6, ms: -0.4, ha: 0.16, nod: 0.3, turn: 0.3, erupt: 0.3, still: 1 }, // "You look thin."
  boom: { eo: 1.4, es: 1.2, spiral: 1, bh: -1, bA: 1.4, mw: 1.5, mo: 2, mc: -0.8, gr: 1, te: 1, jaw: 1, mq: 2.6, shake: 1, sweat: 1, sh: 30, hy: -12, erupt: 1.6, hair: 1, vein: 1, hl: [-200, -80, -0.3, 'fist', 0.3, 40, 90], hr: [210, -80, 0.3, 'hold', 0.3, 40, 90] }, // the pasta was from a packet
  kiss: { eo: 0, low: 1.6, bh: 1, bA: -0.4, mw: 0.5, mo: 0, mc: 0.4, lp: 2.4, ha: -0.12, hy: -6, bl: 1.4, erupt: 0.5, hl: [40, 100, -0.5, 'pinch', 1, 80, 110] }, // chef's kiss
  phone: { eo: [0.7, 0.7], low: 0.6, bh: 0.6, bA: -1, gx: 0.8, gy: 0.4, noLook: 1, mw: 0.6, mc: -0.5, ha: 0.12, hy: 10, nod: 0.3, erupt: 0, sh: -10, still: 1, hl: [-120, 80, 0.6, 'cup', 0.3, 60, 60] }, // waiting for one phone call
  pinch: { lean: 0.5, eo: 0, low: 1.8, bh: 1.1, mw: 1.2, mo: 0.7, mc: 1.6, te: 1, sh: 20, bl: 1.4, erupt: 0.4, hl: [-30, 140, -0.2, 'pinch', 1, 70, 100], hr: [110, 140, 0.2, 'pinch', 1, 70, 100], prop: 0 }, // your cheeks, now
  cross: { eo: [0.5, 0.5], low: 0.9, bh: [0.2, 0.4], bA: 0.5, gx: -0.4, mw: 0.7, mc: -0.3, lp: 1.2, nod: -0.3, ha: -0.08, erupt: 0.6, hl: [80, 140, -1.4, 'flat', 0, 30, 60], hr: [-80, 120, 1.4, 'flat', 0, 30, 60], prop: 0 },
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', mangia: 'sunny', thin: 'base', boom: 'fire', kiss: 'love', phone: 'blue', pinch: 'love', cross: 'base' };
export const via = { angry: ['cross', 0.4], happy: ['kiss', 0.4], sad: ['phone', 0.6], shocked: ['boom', 0.3], love: ['pinch', 0.5], smug: ['thin', 0.5] };
export const idles = { neutral: ['thin', 'mangia', 'kiss', '!feed', 'cross'], happy: ['mangia', 'kiss', 'pinch'], angry: ['boom', 'cross'], sad: ['phone'], smug: ['thin', 'cross'], love: ['pinch', 'kiss'], shocked: ['boom', 'thin'], tipsy: ['kiss', 'mangia'] };
export const bits = { feed: [[0, 'thin'], [1.2, 'mangia'], [2.2, 'pinch'], [3.2, 'kiss'], [4.2, '.']] };
export const poked = { nose: 'thin', eye: 'cross', mouth: 'mangia', cheek: 'pinch', hair: 'boom', body: 'mangia', grab: 'boom', release: 'kiss' };
