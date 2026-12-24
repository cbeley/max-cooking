// MISE'S FACES. She makes you feel underdressed, and then looked after. You are four minutes late.
// Extra springs: open (every drawer at once), peek (the one drawer that is always slightly open), gl (glasses: 0 on, 1 down her nose), bare (one glove coming off),
// pea (the pea is in the bowl), pen (behind her ear), label (FOREHEAD), glint.
import { faceSet } from '../../cast/kit/pose.js';

const CHEEK = [-104, 70, 0.25, 'up2', 1, 90, 260], PEA = [196, 30, -0.15, 'pinch', 0, 50, 90];
const rest = { eo: [0.5, 0.56], low: 1.1, bh: [-0.1, 1.05], bA: [0.25, -0.25], bc: 1, pu: 1, gx: 0.1, gy: 0, nod: -0.05, ha: 0.1, hx: -16, turn: 0.22, mw: 0.9, mc: 0.1, ms: 0.35, lp: 0.95, bl: 0.1, open: 0, peek: 1, gl: 0, bare: 0, pea: 1, pen: 0, label: 0, glint: 0, hl: CHEEK, hr: PEA };
const F = {
  neutral: {}, // assessing you
  happy: { eo: [0.42, 0.48], low: 1.4, bh: [0.3, 1.1], bA: [-0.1, -0.2], mc: 0.95, ms: 0.5, mo: 0.06, ha: 0, hx: 0, bl: 0.5, glint: 1, hl: [-96, -6, 0.3, 'pinch', 1, 70, 120] }, // straightens her glasses, which were already straight
  angry: { eo: [0.4, 0.4], low: 1.2, bh: [-0.6, 0.2], bA: [0.9, 0.4], pu: 0.6, mc: -0.4, ms: 0, lp: 0.85, ha: 0, hx: 0, nod: -0.1, bare: 1, pea: 0, still: 1, hl: [-60, 150, 0.5, 'pinch', 0, 90, 60], hr: [130, -60, -0.3, 'open', 0, 60, 120] }, // removes one glove, finger by finger
  sad: { eo: [0.4, 0.4], low: 0.8, bh: [0.3, 0.5], bA: [-0.6, -0.5], gx: -0.2, gy: 0.9, mc: -0.4, ms: 0, ha: 0.08, nod: 0.4, hy: 12, sh: -8, pea: 0, hl: [-60, 150, 0.5, 'hold', 0, 90, 60], hr: [100, 110, -0.6, 'pinch', 0, 70, 60] }, // turning an empty bowl round and round
  shocked: { eo: [1.12, 1.12], es: 1.06, low: 1, bh: [1.2, 1.4], bA: 0, pu: 0.5, mw: 0.7, mo: 0.7, mc: -0.2, ms: 0, jaw: 0.2, sq: 0.06, hy: -10, sh: 14, ha: 0, hx: 0, open: 1, gl: 0.3, hl: [-150, 40, 0.4, 'open', 0, 80, 80] }, // every drawer flies open at once
  smug: { eo: [0.3, 0.36], low: 1.3, bh: [-0.2, 1.3], mc: 0.8, ms: 0.9, pen: 1, ha: -0.06, turn: 0.3, hl: [-150, 40, 0.3, 'up2', 0, 80, 80], hr: [150, -40, -0.3, 'point', 0, 60, 110] }, // lists it on her fingers, pen behind the ear
  tipsy: { eo: [0.8, 0.6], es: 1.06, low: 1, bh: [0.9, 1.3], cr: 0.15, mw: 1, mo: 0.35, mc: 1.1, te: 1, hair: 1, label: 1, bl: 1.2, ha: -0.12, wob: 0.3, gl: 0.5 }, // overstimulated
  love: { eo: [0.7, 0.72], low: 1.2, bh: [0.5, 0.9], bA: -0.5, pu: 1.6, ir: 1.12, gx: 0, gy: 0, mc: 0.8, ms: 0.2, lp: 1.05, bl: 0.9, lean: 0.3, ha: 0, hx: 0, turn: 0.1, hr: [180, 110, -0.1, 'pinch', 1, 100, 60] }, // she gives us the pea
  // ---- the extremes
  stare: { lean: 0.5, gl: 1, eo: [0.62, 0.62], low: 1, bh: [0.2, 1.6], bA: [0.4, -0.3], pu: 0.7, gx: 0, gy: -0.3, mc: 0, ms: 0.2, nod: 0.35, ha: 0, hx: 0, turn: 0.06, still: 1, noLook: 1, hl: [-60, 150, 0.5, 'hold', 0, 90, 60] }, // over the glasses. Four minutes
  laugh: { eo: 0, low: -1, bh: [1, 1.2], bA: -0.3, mw: 1.3, mo: 1.4, mc: 1.5, te: 1.1, jaw: 0.4, ha: -0.24, hx: -20, hy: -20, nod: -0.5, bl: 1, sh: 16, peek: 2, hl: [-40, 120, 0.4, 'flat', 1, 60, 120] }, // it happens once a decade
  shove: { eo: [0.2, 0.3], low: 1.4, bh: [-0.4, 0.6], bA: [0.6, 0], mw: 0.8, mc: -0.3, gr: 0.6, te: 1, mo: 0.15, peek: 2.2, ha: -0.16, hx: -40, turn: 0.4, sh: 10, hl: [-220, 60, 1.4, 'flat', 0, 80, 40] }, // shoving the drawer shut. Something is in there
  glint: { eo: [0.3, 0.3], glint: 2, gx: 0, gy: 0, mc: 0.3, ms: 0.9, bh: [-0.3, 1.4], ha: -0.1, nod: 0.1, still: 1, hl: [-96, -6, 0.3, 'pinch', 1, 70, 120] },
  tally: { eo: [0.4, 0.5], low: 1.2, bh: [0, 1.2], gx: 0.6, gy: -0.4, mc: 0.4, ms: 0.6, mo: 0.15, pen: 1, nod: -0.1, hl: [-150, 40, 0.3, 'open', 0, 80, 80], hr: [150, -40, -0.3, 'up2', 0, 60, 110] },
  peaeye: { eo: [0.9, 0.9], es: 1.04, cr: 0.6, low: 1, bh: [0.6, 0.8], mc: -0.1, mw: 0.6, mo: 0.15, mq: 3, ha: 0.06, nod: 0.2, still: 1, noLook: 1, hr: [70, 60, -0.1, 'pinch', 1, 100, 60] }, // a very good pea
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'base', angry: 'cold', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', stare: 'base', laugh: 'sunny', shove: 'base', glint: 'base', tally: 'base', peaeye: 'base' };
export const via = { smug: ['tally', 0.6], angry: ['stare', 0.5], happy: ['glint', 0.4], 'shocked>neutral': ['shove', 0.9], love: ['peaeye', 0.6] };
export const idles = { neutral: ['stare', 'glint', 'tally', '!drawer', 'peaeye'], happy: ['glint', 'laugh'], angry: ['stare'], sad: ['peaeye'], smug: ['tally', 'glint'], love: ['peaeye', 'laugh'], shocked: ['shove'], tipsy: ['laugh', 'shove'] };
export const bits = { drawer: [[0, 'stare'], [1, 'shove'], [2.1, 'glint'], [3, '.']] }; // the drawer opens itself. She closes it. Nothing happened
export const poked = { nose: 'glint', eye: 'stare', mouth: 'laugh', cheek: 'stare', hair: 'shove', body: 'tally', grab: 'shocked', release: 'stare' };
