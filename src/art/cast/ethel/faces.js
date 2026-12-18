// ETHEL'S FACES. She orders for two and flirts with the empty chair, because it is not empty. Her glasses are the wrong pair: they make her eyes enormous.
// Extra springs: specs (0 on her nose, 1 slid down it, -1 pushed up to peer under), flut (how fast the fan goes).
import { faceSet } from '../kit/pose.js';

const FAN = [212, 50, -0.2, 'hold', 0.3, 40, 90], LOCKET = [-46, 76, 0.7, 'rest', 0.3, 80, 60];
const rest = { eo: [0.78, 0.78], es: 1.38, low: 0.9, bh: [0.5, 0.6], bA: [-0.2, -0.2], gx: 0.2, pu: 1.05, ir: 1, mw: 0.85, mo: 0, mc: 0.9, ms: 0.25, te: 0.7, turn: 0.2, ha: 0.05, nod: 0.05, bl: 0.9, specs: 0, flut: 0.3, hl: LOCKET, hr: FAN };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.3, mw: 1.1, mo: 0.6, mc: 1.7, ha: -0.08, nod: -0.1, sh: 10, bl: 1.6, flut: 1, te: 1, hl: [-200, -60, -0.4, 'open', 0.3, 30, 80] },
  angry: { eo: [0.62, 0.62], low: 0.7, bh: [-0.5, -0.4], bA: 1.1, pu: 0.6, gx: 0, mw: 0.7, mo: 0.2, mc: -0.9, lp: 1.3, gr: 0.6, nod: 0.25, sh: 14, vein: 0.8, specs: 0.4, flut: 0, hl: [-60, 60, 0.4, 'point', 0.3, 80, 110] }, // the finger. Every grandchild knows the finger
  sad: { eo: [0.72, 0.7], low: 0.5, bh: [0.7, 0.6], bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.7, mc: -1.1, wob: 0.5, ha: 0.12, hy: 16, nod: 0.35, sh: -14, tear: 0.9, flut: 0, hl: [-56, 150, 0.4, 'rest', 1, 80, 110] },
  shocked: { eo: 1.25, es: 1.55, low: 1, bh: 1.6, bA: 0, ir: 0.7, pu: 0.4, gx: 0, mw: 0.7, mo: 1.1, mc: -0.2, jaw: 0.5, sq: 0.08, hy: -18, hair: 1, specs: 1, sh: 22, flut: 0, hl: [-70, 190, 0.3, 'open', 1, 80, 110] }, // hand to the pearls; the glasses slide
  smug: { eo: [0.42, 0.55], low: 1, bh: [0.2, 1.3], bA: [0.3, -0.2], gx: 0.8, mw: 0.9, mc: 1.2, ms: 1, nod: -0.3, ha: -0.12, hy: -6, turn: 0.32, bl: 1.2, flut: 0.6 },
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [0.9, 0.3], cr: 0.3, mw: 0.95, mo: 0.25, mc: 1.2, wob: 0.5, ha: 0.24, hx: 14, bl: 2, pu: 1.3, specs: 0.6, flut: 1.4 },
  love: { eo: 1.05, es: 1.5, low: 1.1, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.2, mw: 0.8, mo: 0.15, mc: 1.4, lp: 1.3, ha: -0.12, hy: 6, bl: 2.2, nod: -0.1, sh: 10, flut: 2 },
  // ---- the extremes
  peer: { eo: [0.3, 0.3], es: 0.8, low: 0.5, bh: [-0.3, 0.8], bA: [0.5, -0.3], gx: 1, gy: -0.1, mw: 0.6, mc: 0, ms: 0.6, lp: 1.2, nod: -0.25, ha: -0.1, hy: -10, turn: 0.4, specs: -1, flut: 0, still: 1, hl: [-60, -120, 0.3, 'pinch', 1, 70, 60] }, // glasses up, squinting at the empty chair. Is that... Gerald?
  wink: { eo: [0, 0.95], es: [1.4, 1.5], low: 1.5, bh: [0.4, 1.2], mw: 0.8, mo: 0.15, mc: 1.5, ms: 0.8, lp: 1.4, gx: 1, nod: -0.15, ha: 0.12, bl: 2, flut: 1.6, mx: 6 }, // at the chair
  giggle: { eo: 0, low: 1.8, bh: [1, 1.1], mw: 0.8, mo: 0.55, mq: 2, mc: 1.6, nod: 0.3, hy: 8, ha: 0.14, bl: 2.4, sh: 14, flut: 2.4, shake: 0.15, hl: [-30, 110, 0.3, 'flat', 1, 80, 110] }, // behind the hand
  swoon: { eo: [0.3, 0.3], low: 1.4, bh: [1.2, 1.2], bA: -0.7, heart: 1, mw: 0.7, mo: 0.4, mc: 1.4, ha: -0.3, hx: -18, hy: 6, nod: -0.4, bl: 2.6, flut: 3, hl: [-30, -60, 0.5, 'limp', 1, 60, 60] },
  tut: { eo: [0.5, 0.5], low: 0.8, bh: [-0.2, 1], bA: [0.4, -0.2], mw: 0.5, mc: -0.5, ms: 0.6, lp: 1.2, nod: -0.3, ha: -0.16, turn: 0.38, specs: 0.5, flut: 0, still: 1 },
  sob: { eo: 0, low: 0.4, bh: [1, 0.9], bA: -1.3, mw: 0.9, mo: 0.6, mc: -1.4, wob: 0.9, mq: 2.6, tear: 1.3, ha: 0.08, hy: 12, sh: -10, bl: 1.4, shake: 0.25, specs: 0.7, flut: 0, hl: [-46, 150, 0.5, 'limp', 1, 80, 110] }, // into the hanky
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', peer: 'base', wink: 'love', giggle: 'love', swoon: 'love', tut: 'base', sob: 'blue' };
export const via = { angry: ['tut', 0.4], happy: ['giggle', 0.5], shocked: ['peer', 0.3], love: ['wink', 0.5], sad: ['sob', 0.6], smug: ['tut', 0.4], 'shocked>neutral': ['peer', 0.6] };
export const idles = { neutral: ['peer', 'wink', 'tut', '!chair'], happy: ['giggle', 'wink'], angry: ['tut'], sad: ['sob', 'peer'], smug: ['wink', 'tut'], love: ['swoon', 'giggle', 'wink'], shocked: ['peer'], tipsy: ['giggle', 'swoon'] };
export const bits = { chair: [[0, 'peer'], [1.4, 'tut'], [2.2, 'wink'], [3.2, 'giggle'], [4.2, '.']] }; // she checks on Gerald. He is there. Of course he is there
export const poked = { nose: 'peer', eye: 'tut', mouth: 'giggle', cheek: 'wink', hair: 'tut', body: 'giggle', grab: 'shocked', release: 'tut' };
