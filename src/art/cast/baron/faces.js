// BARON'S FACES. At rest he is asleep in one eye and on duty in the other. The moustache smiles, the face is too well brought up to.
// Extra springs: snore (bubble and Z), mono (0 the monocle is in, 1 it has left).
import { faceSet } from '../kit/pose.js';

const TEA = [188, 30, 0.05, 'hold', 0.3, 40, 80], NAP = [-150, 120, 2.6, 'rest', 0, 70, 40];
const rest = { eo: [0.1, 0.5], es: [1, 1.06], low: 0.7, bh: [0.1, 0.7], bA: [0, -0.1], gx: -0.3, pu: 1, ir: 1, mw: 0.8, mo: 0, mc: 0.5, ms: 0.15, te: 0.6, turn: 0.22, ha: -0.04, nod: 0.15, bl: 0.25, snore: 0, mono: 0, hl: NAP, hr: TEA };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.7, bh: [0.8, 0.9], bA: -0.2, mw: 1, mo: 0.35, mc: 1.6, ha: 0.08, nod: -0.2, sh: 8, bl: 0.8, te: 1 },
  angry: { eo: [0.5, 0.56], low: 0.6, bh: [-0.6, -0.5], bA: 1.1, pu: 0.6, gx: 0, mw: 0.8, mo: 0, mc: -1.2, gr: 1, cheek: 0.4, nod: 0.3, vein: 0.8, sh: 14, bl: 0.6, hl: [-60, 60, 0.4, 'point', 0.3, 80, 110] }, // as angry as a butler gets: a finger
  sad: { eo: [0.5, 0.48], low: 0.5, bh: [0.6, 0.5], bA: -1, pu: 1.3, gy: 0.5, mw: 0.7, mc: -1.3, ha: 0.12, hy: 16, nod: 0.4, sh: -18, tear: 0.4, bl: 0.3 },
  shocked: { eo: [1.2, 1.3], es: [1.1, 1.2], low: 1, bh: [1.6, 1.8], ir: 0.7, pu: 0.45, gx: 0, mw: 0.7, mo: 1, mc: 0.2, te: 0.8, jaw: 0.5, sq: 0.08, hy: -14, hair: 1, mono: 1, sh: 20, hl: [-60, 70, 0.5, 'open', 0.3, 80, 110] },
  smug: { eo: [0.2, 0.36], low: 1, bh: [0.2, 1.5], bA: [0.2, -0.2], gx: -0.8, mw: 0.9, mc: 1.2, ms: 0.9, ha: -0.16, nod: -0.5, hy: -10, turn: 0.36 },
  tipsy: { eo: [0.5, 0.2], low: 0.8, bh: [0.9, 0.3], cr: 0.3, mw: 0.9, mo: 0.2, mc: 1.1, wob: 0.4, ha: 0.24, hx: 14, bl: 1.6, pu: 1.3, mono: 0.35 },
  love: { eo: [0.9, 0.9], es: 1.1, low: 1.1, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.2, mw: 0.8, mc: 1.4, ha: -0.12, hy: 6, bl: 1.6, nod: -0.1, sh: 10 },
  // ---- the extremes
  nap: { eo: 0, low: 0.6, bh: [0.2, 0.2], mw: 0.7, mo: 0.3, mc: 0.2, mq: 2, nod: 0.7, ha: 0.12, hy: 18, snore: 1, sh: -8, still: 1, noLook: 1 },
  oneeye: { eo: [0, 0.95], es: [1, 1.14], low: 0.6, bh: [0.1, 1.3], bA: [0, 0.4], gx: 1, pu: 0.6, mw: 0.7, mo: 0.25, mc: 0.2, nod: 0.6, hy: 14, ha: 0.1, snore: 1, still: 1 }, // he is watching. He is always watching
  sip: { eo: 0, low: 1.4, bh: [0.9, 1.1], bA: -0.3, mw: 0.6, mo: 0, mc: 0.9, nod: -0.3, ha: -0.16, hy: -6, bl: 0.7, hr: [80, 70, -0.6, 'hold', 1, 90, 120] }, // pinkie, naturally
  aghast: { eo: [1.4, 1.5], es: [1.2, 1.3], low: 1, bh: [2, 2.2], ir: 0.6, pu: 0.3, mw: 1, mo: 2, mc: -0.4, te: 1, jaw: 1.2, sq: 0.16, hy: -24, hair: 1.6, mono: 1, shake: 0.4, sh: 28, sweat: 1, hl: [-200, -40, -0.4, 'open', 0.3, 30, 90] },
  bow: { lean: 0.5, eo: 0, low: 1.2, bh: [0.6, 0.6], mw: 0.8, mc: 1, nod: 0.9, ha: 0.08, hy: 30, sh: 6, bl: 0.5, hl: [-40, 150, 0.4, 'flat', 0, 90, 70] }, // "Very good, madam."
  tsk: { eo: [0.3, 0.8], low: 0.6, bh: [-0.3, 2], bA: [0.4, -0.3], gx: -0.5, mw: 0.5, mc: -0.5, ms: 0.6, lp: 1, nod: -0.4, ha: -0.18, turn: 0.4, still: 1 },
  startle: { eo: [1.3, 1.2], es: 1.2, ir: 0.7, pu: 0.4, bh: [1.4, 1.6], mw: 0.8, mo: 0.8, mc: 0.1, jaw: 0.4, hy: -30, sq: 0.2, hair: 1.4, mono: 0.6, shake: 0.6, sh: 30, hl: [-190, -20, -0.3, 'claw', 0.3, 40, 90] }, // awake! entirely awake! was never asleep
  weep: { eo: 0, low: 0.4, bh: [0.9, 0.8], bA: -1.3, mw: 0.9, mo: 0.6, mc: -1.4, wob: 0.8, mq: 2.6, tear: 1.2, ha: 0.08, hy: 12, sh: -10, bl: 1, shake: 0.2, hl: [-30, 40, 0.5, 'limp', 1, 80, 110] }, // a handkerchief is coming. It is ironed
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', nap: 'night', oneeye: 'night', sip: 'base', aghast: 'pale', bow: 'base', tsk: 'base', startle: 'sunny', weep: 'blue' };
export const via = { shocked: ['startle', 0.3], angry: ['tsk', 0.4], happy: ['sip', 0.4], sad: ['bow', 0.4], love: ['startle', 0.24], 'shocked>neutral': ['tsk', 0.4] };
export const idles = { neutral: ['!doze', 'sip', 'tsk', 'oneeye'], happy: ['sip', 'bow'], angry: ['tsk'], sad: ['weep', 'sip'], smug: ['sip', 'tsk', '!doze'], love: ['bow', 'sip'], shocked: ['aghast', 'startle'], tipsy: ['nap', 'sip'] };
export const bits = { doze: [[0, 'nap'], [2.2, 'oneeye'], [3.2, 'nap'], [4.2, 'startle'], [4.9, 'tsk'], [5.8, '.']] };
export const poked = { nose: 'startle', eye: 'aghast', mouth: 'tsk', cheek: 'startle', hair: 'aghast', body: 'bow', grab: 'aghast', release: 'tsk' };
