// AL'S FACES. At rest he is reading the room the way he reads a contract: lids low, brows level, mouth shut. One corner of it is amused.
// Extra springs: watch (0 in the pocket hand, 1 held up to the face), bill (the bill in the other hand).
import { faceSet } from '../kit/pose.js';

const WATCH = [196, 40, 0.05, 'hold', 0.3, 40, 86], HIP = [-140, 150, 2.5, 'fist', 0, 96, 34], LOOK = [100, 290, -0.2, 'hold', 1, 80, 120], BILL = [-210, 10, -0.5, 'hold', 0.3, 70, 70];
const rest = { eo: 0.5, low: 1, bh: 0, bA: 0.25, bc: 0.4, gx: -0.2, pu: 1, ir: 1, mw: 0.95, mo: 0, mc: 0.1, ms: 0.5, te: 0.6, turn: 0.24, ha: -0.03, nod: -0.05, bl: 0.1, watch: 0, bill: 0, hl: HIP, hr: WATCH };
const F = {
  neutral: {},
  happy: { eo: 0.1, low: 1.6, bh: 0.6, bA: -0.1, mw: 1.1, mo: 0.25, mc: 1.3, ms: 0.3, te: 1, ha: 0.06, nod: -0.15, sh: 6, bl: 0.5 }, // a real smile. Rare. Witnesses are not believed
  angry: { eo: 0.42, low: 0.9, bh: -0.5, bA: 1.2, pu: 0.6, gx: 0, mw: 0.8, mo: 0, mc: -1, gr: 1, cheek: 0.2, nod: 0.25, vein: 0.7, sh: 12, hl: [-60, 60, 0.4, 'point', 0.3, 80, 110] }, // no. And then the finger
  sad: { eo: 0.45, low: 0.6, bh: 0.5, bA: -0.9, pu: 1.2, gy: 0.6, mw: 0.7, mc: -0.9, ms: 0, ha: 0.1, hy: 14, nod: 0.35, sh: -14, tear: 0.3 },
  shocked: { eo: 1.15, es: 1.12, low: 1, bh: 1.5, bA: -0.2, ir: 0.75, pu: 0.5, gx: 0, mw: 0.7, mo: 0.9, mc: 0.1, ms: 0, te: 0.8, jaw: 0.4, sq: 0.06, hy: -12, hair: 1, sh: 18, hl: [-60, 70, 0.5, 'open', 0.3, 80, 110] },
  smug: { eo: [0.3, 0.42], low: 1.2, bh: [0.1, 0.9], bA: [0.3, -0.1], gx: -0.8, mw: 0.9, mc: 0.9, ms: 1.1, ha: -0.12, nod: -0.4, hy: -8, turn: 0.36 },
  tipsy: { eo: [0.42, 0.28], low: 0.8, bh: [0.8, 0.2], cr: 0.2, mw: 1, mo: 0.2, mc: 1, ms: 0.6, wob: 0.3, ha: 0.2, hx: 12, bl: 1.4, pu: 1.3 },
  love: { eo: 0.9, es: 1.08, low: 1.1, bh: 0.8, bA: -0.6, heart: 1, ir: 1.2, mw: 0.8, mc: 1.2, ms: 0.2, ha: -0.1, hy: 6, bl: 1.3, sh: 8 },
  // ---- the business
  check: { eo: 0.55, low: 0.8, bh: [0.1, 0.4], bA: 0.2, gx: 0.6, gy: 0.9, mw: 0.7, mc: 0, ms: 0.6, nod: 0.25, ha: 0.06, watch: 1, hr: LOOK, still: 1 }, // nine minutes. Not ten
  bill: { eo: 0.5, low: 1, bh: [0, 0.7], bA: [0.3, 0], gx: -1, mw: 0.8, mc: 0.4, ms: 1, nod: -0.2, ha: -0.08, turn: 0.32, bill: 1, hl: BILL }, // the bill. It is itemised
  firm: { eo: 0.4, low: 1.1, bh: -0.3, bA: 0.8, gx: 0, mw: 0.7, mc: -0.2, ms: 0, nod: 0.1, hl: [-110, 20, 0.2, 'point', 0.3, 70, 90], still: 1 }, // "No."
  dry: { eo: [0.2, 0.5], low: 1.2, bh: [0.2, 1.1], bA: [0.2, -0.2], gx: -0.4, mw: 0.7, mc: 0.3, ms: 1.2, nod: -0.1, turn: 0.3 },
};
const X = { watch: 0, bill: 0 };
export const { base, faces } = faceSet({ ...X, ...rest }, F);
for (const k in faces) for (const f of ['still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', check: 'base', bill: 'base', firm: 'fire', dry: 'base' };
export const via = { angry: ['firm', 0.4], happy: ['dry', 0.35], 'shocked>neutral': ['check', 0.5] };
export const idles = { neutral: ['check', 'dry', 'bill'], happy: ['dry'], angry: ['firm', 'check'], sad: ['check'], smug: ['bill', 'dry'], love: ['dry'], shocked: ['check'], tipsy: ['dry'] };
export const bits = { invoice: [[0, 'check'], [1.4, 'bill'], [2.8, 'dry'], [3.6, '.']] };
export const poked = { nose: 'dry', eye: 'firm', mouth: 'firm', cheek: 'dry', hair: 'shocked', body: 'bill', grab: 'shocked', release: 'check' };
