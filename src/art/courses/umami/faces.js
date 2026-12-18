// UMAMI'S FACES. She makes you feel that you were about to say something clever. Her face hardly moves; her broth says everything.
// Extra springs: gl (the dark glasses: 0 low on her nose, 1 pushed up over her eyes), off (the glasses are gone: 1), drop (fallen off one ear), fog, ears (pink).
import { faceSet } from '../../cast/kit/pose.js';

const BOWL = [196, 40, -0.1, 'hold', 0, 40, 96], GLASSES = [-30, 58, 0.5, 'point', 1, -60, 150], HIP = [-120, 170, 2.6, 'rest', 0, 70, 30];
const rest = { eo: [0.36, 0.36], low: 1.1, bh: [-0.05, 0.05], bA: [0.1, 0.05], bc: 0.8, pu: 1.1, gx: 0.15, gy: 0.05, mw: 1, mc: 0.05, ms: 0.15, lp: 1.05, turn: 0.34, ha: -0.1, hx: -10, nod: 0.12, ca: 0.05, bl: 0.15, gl: 0, off: 0, drop: 0, fog: 0, ears: 0, upside: 0, hl: HIP, hr: BOWL };
const F = {
  neutral: {},
  happy: { ms: 0.6, mc: 0.3, eo: [0.32, 0.4], bh: [0, 0.3], bl: 0.4, hair: 0.25, ha: -0.04, hl: HIP }, // one corner of the mouth, one millimetre. The steam does the rest
  angry: { eo: [0.34, 0.34], bA: [0.25, 0.2], mc: -0.05, ms: 0, still: 1, hl: HIP }, // identical to neutral, except the broth is boiling
  sad: { gl: 1, eo: [0.3, 0.3], mc: -0.4, ms: 0, ha: 0.12, nod: 0.3, hy: 10, gx: -0.4, gy: 0.4, bh: [0.3, 0.3], bA: [-0.5, -0.5], hl: [-10, -16, 0.2, 'point', 1, -60, 150] },
  shocked: { drop: 1, eo: [1.05, 1.1], es: 1.04, low: 0.9, bh: [1.1, 1.25], pu: 0.6, ir: 0.85, mw: 0.7, mo: 0.75, mc: -0.2, ms: 0, jaw: 0.25, hair: 0.9, sh: 14, hy: -10, sq: 0.06, turn: 0.16, hl: [-120, 60, 0.4, 'open', 0, 90, 100] },
  smug: { hl: GLASSES, eo: [0.3, 0.42], low: 1.3, bh: [-0.3, 1.3], bA: [0.3, -0.3], gx: 0.4, gy: -0.3, ms: 1, mc: 0.6, gl: -0.15, nod: 0.3, ha: -0.16, turn: 0.4, hr: [214, -150, -0.25, 'hold', 0, 60, 120] }, // over the top of the glasses, bowl raised in a toast
  tipsy: { ears: 1, bl: 1.4, eo: [0.5, 0.5], low: 1.4, mc: 0.6, ms: 0.6, mo: 0.08, ha: 0.16, hx: 10, wob: 0.2, upside: 1, hl: [-40, 110, 0.6, 'rest', 1, -40, 140] }, // flattered: pink ears, and the bowl is upside down. She has not noticed
  love: { off: 1, eo: [1.02, 1.02], es: 1.06, low: 1, pu: 1.7, ir: 1.16, bh: [0.6, 0.7], bA: -0.4, mw: 0.85, mo: 0.3, mc: 0.25, ms: 0, bl: 1.3, gx: 0, gy: 0, turn: 0.18, ha: -0.02, hl: HIP }, // glasses off, eyes wide open, lost for words
  // ---- the extremes
  sip: { eo: [0, 0], low: 1.4, mc: 0.4, ms: 0.2, nod: 0.1, ha: 0.05, bl: 0.4, hr: [74, 136, -0.6, 'hold', 1, 120, 60], hl: HIP },
  peek: { lean: 0.55, gl: -0.35, eo: [0.95, 0.95], es: 1.08, low: 0.9, bh: [0.1, 1.9], bA: [0.4, -0.5], pu: 0.5, gx: 0, gy: -0.2, mc: 0.2, ms: 0.5, nod: 0.45, ha: -0.18, turn: 0.1, still: 1, hl: [-30, 80, 0.45, 'point', 1, -60, 150] },
  name: { eo: [0.3, 0.3], gx: 0, gy: 0, mc: 0, ms: 0, turn: 0.2, ha: 0, still: 1, noLook: 1, hl: [-20, 76, -1.1, 'point', 0, -40, 80] }, // she points at the badge. The badge is blank
  fluster: { fog: 1, bl: 2.2, ears: 1, eo: [0.5, 0.5], mc: 0.4, mo: 0.2, wob: 0.6, shake: 0.18, sh: 10, ha: 0.08, hair: 0.3, hl: [-60, 90, 0.5, 'flat', 1, -40, 140] },
  flip: { eo: [0, 0], low: 1.2, mc: 0.5, ms: 0.8, ha: -0.3, hx: -24, hy: -10, nod: -0.4, hair: 1, turn: 0.5, sh: 8, hl: [-150, -150, 0.2, 'open', 0.3, 60, 90] },
  deadpan: { lean: 0.35, eo: [0.5, 0.5], low: 1, bh: [0, 0], bA: 0, pu: 0.9, gx: 0, gy: 0, mw: 0.9, mc: 0, ms: 0, turn: 0, ha: 0, nod: 0, still: 1, noLook: 1, hl: HIP },
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'base', angry: 'boil', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', sip: 'base', peek: 'base', name: 'base', fluster: 'love', flip: 'base', deadpan: 'base' };
export const via = { love: ['fluster', 0.7], shocked: ['deadpan', 0.25], happy: ['sip', 0.5], tipsy: ['flip', 0.6] };
export const idles = { neutral: ['sip', 'peek', '!badge', 'flip', 'deadpan'], happy: ['sip', 'flip'], angry: ['deadpan'], sad: ['sip'], smug: ['peek', 'flip'], love: ['fluster'], shocked: ['deadpan'], tipsy: ['fluster', 'flip'] };
export const bits = { badge: [[0, 'deadpan'], [1, 'name'], [2.2, 'peek'], [3.2, '.']] }; // she is about to tell you her name
export const poked = { nose: 'peek', eye: 'deadpan', mouth: 'sip', cheek: 'fluster', hair: 'flip', body: 'name', grab: 'shocked', release: 'deadpan' };
/** What the steam from her broth says. */
export const STEAM = { neutral: '?', happy: 'tick', angry: 'boil', sad: 'away', shocked: '!', smug: 'tick', tipsy: 'heart', love: 'heart', sip: '~', peek: '?', name: '?', fluster: 'heart', flip: 'tick', deadpan: '...' };
