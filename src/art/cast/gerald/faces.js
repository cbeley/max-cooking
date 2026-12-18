// GERALD'S FACES. The late Gerald: forty years married, eleven years dead, never once on time. He is really there; Ethel has the wrong glasses.
// Extra springs: wav (how much he wobbles like a ghost should), watch (0 the watch is put away, 1 he is looking at it).
import { faceSet } from '../kit/pose.js';

const WATCH = [190, 40, -0.1, 'hold', 0.3, 40, 90], LAPEL = [-150, 130, 2.6, 'rest', 0, 70, 40];
const rest = { eo: [0.8, 0.8], es: 1.05, low: 0.9, bh: [0.5, 0.6], bA: [-0.3, -0.3], gx: -0.3, pu: 1.05, ir: 1, mw: 0.9, mo: 0, mc: 0.9, ms: 0.35, te: 0.8, turn: 0.2, ha: -0.05, nod: 0.05, bl: 0.8, wav: 0.3, watch: 0, hl: LAPEL, hr: WATCH };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.3, mw: 1.2, mo: 0.6, mc: 1.7, ha: 0.08, nod: -0.15, sh: 10, bl: 1.4, te: 1, wav: 0.5, hl: [-210, -60, -0.4, 'open', 0.3, 30, 80] },
  angry: { eo: [0.62, 0.62], low: 0.7, bh: [-0.6, -0.5], bA: 1.1, pu: 0.6, gx: 0, mw: 0.9, mo: 0.4, mc: -1, gr: 1, te: 1, nod: 0.2, sh: 16, vein: 0.8, wav: 0.9, shake: 0.2, hl: [-200, -40, -0.2, 'fist', 0.3, 40, 90] },
  sad: { eo: [0.72, 0.68], low: 0.5, bh: [0.7, 0.6], bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.7, mc: -1.1, wob: 0.5, ha: 0.12, hy: 18, nod: 0.35, sh: -18, tear: 0.8, wav: 0.6, hair: -0.6 },
  shocked: { eo: 1.3, es: 1.2, low: 1, bh: 1.7, bA: 0, ir: 0.7, pu: 0.4, gx: 0, mw: 0.7, mo: 1.2, mc: -0.2, jaw: 0.5, sq: 0.1, hy: -24, hair: 1.4, wav: 1.4, sh: 24, hl: [-210, -100, -0.2, 'open', 0.3, 40, 90] }, // he jumps out of his skin. He has no skin. He jumps anyway
  smug: { eo: [0.42, 0.55], low: 1, bh: [0.2, 1.4], bA: [0.3, -0.2], gx: -0.8, mw: 1, mc: 1.3, ms: 1, nod: -0.3, ha: -0.14, hy: -8, turn: 0.34, bl: 0.9 },
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [1, 0.3], cr: 0.3, mw: 0.95, mo: 0.25, mc: 1.2, wob: 0.5, ha: 0.26, hx: 16, bl: 1.8, pu: 1.3, wav: 1.2 },
  love: { eo: 1.05, es: 1.14, low: 1.1, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.2, mw: 0.85, mo: 0.15, mc: 1.4, ha: -0.12, hy: 6, bl: 2.2, nod: -0.1, sh: 10, wav: 0.5, hl: [-60, 160, 0.4, 'rest', 1, 80, 110] }, // hand on his heart, which is see-through
  // ---- the extremes
  boo: { lean: 0.3, eo: 1.2, es: 1.2, bh: [1.4, 1.5], bA: -0.2, mw: 1.3, mo: 1.6, mq: 2.2, mc: 0.6, te: 1, jaw: 0.8, to: 0.5, hy: -14, sq: 0.1, sh: 30, wav: 1.6, hair: 1.2, hl: [-220, -140, -0.4, 'claw', 0.3, 30, 80], hr: [220, -140, 0.4, 'claw', 0.3, 30, 80], prop: 0 }, // BOO. Only ever for fun
  watch: { eo: [0.6, 0.6], low: 1, bh: [0.2, 0.9], bA: [0.4, -0.1], gx: 1, gy: 0.7, mw: 0.6, mc: 0.1, ms: 0.6, nod: 0.3, hy: 4, ha: 0.08, watch: 1, still: 1, hr: [120, 60, -0.4, 'hold', 0.3, 50, 90] }, // late. Again
  wink: { eo: [0, 0.95], low: 1.5, bh: [0.4, 1.2], mw: 0.95, mo: 0.1, mc: 1.5, ms: 0.9, gx: 0.8, nod: -0.15, ha: 0.12, bl: 1.6, mx: 6, hl: [-200, -40, -0.3, 'point', 0.3, 40, 80] },
  sheepish: { eo: [0.6, 0.6], low: 1.1, bh: [1, 1.1], bA: -0.7, gx: 0.6, gy: 0.5, mw: 0.7, mo: 0.1, mc: 0.9, ms: 0.4, nod: 0.3, hy: 10, ha: 0.14, bl: 2.2, sweat: 1, wav: 0.4, hl: [-40, -100, 0.2, 'flat', 1, 70, 60] }, // the back of his head; a sorry, darling
  fade: { eo: 0, low: 1.6, bh: [1, 1], mw: 0.7, mo: 0.3, mc: 1.4, ha: -0.2, hy: -10, nod: -0.3, bl: 1.6, wav: 2.4, sh: 6, hair: 0.8 }, // he goes all wavy round the edges. It means he is happy
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', boo: 'night', watch: 'base', wink: 'love', sheepish: 'love', fade: 'love' };
export const via = { shocked: ['boo', 0.3], happy: ['fade', 0.5], love: ['sheepish', 0.5], angry: ['watch', 0.6], sad: ['watch', 0.5], 'shocked>neutral': ['sheepish', 0.5] };
export const idles = { neutral: ['watch', 'wink', 'sheepish', '!late'], happy: ['fade', 'wink', 'boo'], angry: ['watch'], sad: ['watch', 'sheepish'], smug: ['wink', 'watch'], love: ['fade', 'sheepish', 'wink'], shocked: ['boo', 'sheepish'], tipsy: ['fade', 'boo'] };
export const bits = { late: [[0, 'watch'], [1.6, 'shocked'], [2.2, 'sheepish'], [3.4, 'wink'], [4.4, '.']] };
export const poked = { nose: 'boo', eye: 'sheepish', mouth: 'wink', cheek: 'sheepish', hair: 'fade', body: 'boo', grab: 'shocked', release: 'boo' };
