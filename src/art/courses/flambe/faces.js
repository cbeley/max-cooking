// FLAMBE'S FACES. Her hair is fire, and it is the best mood gauge in the game: a blaze on stage, a soft bob when she is comfortable,
// a tiny blue pilot light when she is embarrassed, and out, with one curl of smoke, when she is shocked. She makes the room warmer and is mortified about it.
// Extra springs: fire (how tall the flames), wild (how much they thrash), smoke, shut (how hard she holds the cardigan), slip (how far it has fallen off her shoulder).
import { faceSet } from '../../cast/kit/pose.js';

const SHUT = [-40, 10, 1.4, 'hold', 0, 110, 70], UP = [196, -400, -0.15, 'open', 0, 70, 40];
const rest = { eo: [0.62, 0.62], es: 1, low: 0.95, bh: [0.45, 0.55], bA: [-0.3, -0.3], bc: 1.2, pu: 1.2, ir: 1.05, gx: -0.1, gy: -0.35, nod: 0.25, ha: 0.06, turn: 0.2, mw: 1, mo: 0.12, mc: 0.7, ms: 0.15, te: 0.9, lp: 1.15, bl: 0.7, fire: 0.65, wild: 0.4, smoke: 0.3, slip: 1, hl: SHUT, hr: UP };
const F = {
  neutral: {},
  happy: { eo: [0.2, 0.2], low: 1.8, bh: [0.9, 1], bA: -0.3, mw: 1.35, mo: 0.9, mc: 1.6, te: 1.1, jaw: 0.15, nod: -0.05, gy: 0, bl: 1.2, fire: 1.2, wild: 1, sh: 14, hy: -8, sq: 0.04 }, // big gap-toothed grin, sparks
  angry: { eo: [0.88, 0.88], es: 1.04, low: 1.1, bh: [-0.6, -0.6], bA: [1, 1], bc: 0.6, pu: 0.45, mw: 1.2, mo: 0.6, mc: -0.6, gr: 1, te: 1, nod: 0, gy: 0, sh: 16, bl: 1.5, fire: 1.9, wild: 1.6, smoke: 1.4, shake: 0.12, vein: 0.9, hr: [210, -300, -0.4, 'fist', 0, 60, 60] }, // white hot, straight up, cardigan on fire. Immediately sorry
  sad: { eo: [0.42, 0.4], low: 0.7, bh: [0.6, 0.6], bA: [-0.9, -0.9], gx: -0.3, gy: 0.8, mw: 0.7, mo: 0, mc: -0.5, ms: 0, nod: 0.55, hy: 22, ha: 0.1, sh: -12, bl: 0.9, fire: 0.12, wild: 0.1, smoke: 0, tear: 0.4, hl: [-30, 40, 1.4, 'fist', 0, 100, 60], hr: [40, 30, -1.3, 'fist', 0, 100, 60] }, // the pilot light. Chin in the cardigan
  shocked: { eo: [1.15, 1.15], es: 1.08, low: 1, bh: [1.2, 1.3], bA: 0, pu: 0.4, ir: 0.85, mw: 0.75, mo: 0.9, mc: -0.2, ms: 0, jaw: 0.3, sq: 0.08, hy: -12, sh: 22, fire: 0, wild: 0, smoke: 1, bl: 0.3, hr: [170, -60, -0.4, 'open', 0, 90, 80] }, // the hair goes out
  smug: { eo: [0.6, 0], lowR: -1.2, bh: [0.3, 1], bA: [0, -0.3], mw: 1.25, mo: 0.35, mc: 1.4, ms: 0.9, te: 1, ha: -0.16, turn: 0.32, nod: -0.1, gx: 0.3, gy: 0, sh: 18, ca: -0.08, bl: 0.9, fire: 2.2, wild: 1.2, slip: 1.4, hr: [230, -80, -1.5, 'point', 0, 60, 120] }, // on stage: wink, finger gun, full blaze. Show-stopping
  tipsy: { eo: [0.3, 0.2], low: 1.5, bh: [0.9, 0.7], cr: 0.2, mw: 1.15, mo: 0.3, mc: 1.4, wob: 0.3, ha: 0.2, hx: 12, bl: 1.6, fire: 1, wild: 0.6, heart: 1, hr: [200, -300, -0.6, 'limp', 0, 60, 40] }, // applause: dizzy, and the flames go heart-shaped
  love: { eo: [0.7, 0.7], low: 1.25, bh: [0.7, 0.8], bA: -0.6, pu: 1.7, ir: 1.14, gx: 0, gy: 0, nod: 0.05, mw: 0.7, mo: 0.18, mq: 2.6, mc: 0.6, lp: 1.3, bl: 1.6, fire: 0.6, wild: 0.15, smoke: 0, hl: [-30, 10, 1.3, 'fist', 0, 120, 70], hr: [60, 120, -0.6, 'flat', 1, 100, 100] }, // hair goes soft rose and quiet. She whispers
  // ---- the extremes
  eek: { eo: [0.9, 0.9], es: 1.1, bh: [1.1, 1.2], bA: -0.5, pu: 0.5, mw: 0.8, mo: 0.5, mc: -0.3, bl: 2.2, fire: 0.18, wild: 0.2, sh: 20, sq: -0.04, nod: 0.2, hl: [-60, 30, 0.2, 'open', 1, -60, 140], hr: [64, 30, -0.2, 'open', 1, 60, 140] }, // hands over her face, peeking through the fingers
  tada: { eo: [0.9, 0.9], es: 1.06, low: 1, bh: [1, 1.1], mw: 1.45, mo: 1.3, mc: 1.6, te: 1.1, jaw: 0.25, fire: 2.6, wild: 1.8, sh: 24, hy: -18, sq: 0.06, nod: -0.2, bl: 1, slip: 1.5, hl: [-210, -400, 0.25, 'open', 0, 70, 40], hr: [210, -400, -0.25, 'open', 0, 70, 40] },
  whoosh: { eo: [0, 0], low: -1, bh: [1.3, 1.4], mw: 1.3, mo: 1.6, mq: 2.8, jaw: 0.6, te: 0.8, fire: 3, wild: 2.6, smoke: 2, shake: 0.4, sq: 0.14, hy: -20, nod: -0.4, sh: 24, bl: 1.2 }, // a sneeze. Everybody step back
  sorry: { eo: [0.5, 0.5], low: 1.1, bh: [0.8, 0.9], bA: [-1, -1], gx: 0.3, gy: 0.2, mw: 0.9, mo: 0.2, mc: 0.6, mq: 3, te: 1, gr: 0.3, ha: 0.16, hy: 18, sh: -6, bl: 1.6, fire: 0.3, wild: 0.2, sq: -0.06, hl: [-20, -20, 1.3, 'fist', 0, 120, 70], hr: [30, -10, -1.3, 'fist', 0, 120, 70] },
  giggle: { eo: [0, 0], low: 1.9, bh: [0.9, 1], mw: 1, mo: 0.4, mc: 1.4, bl: 1.6, fire: 1, wild: 0.8, sh: 12, nod: 0.2, hr: [70, 120, -0.5, 'flat', 1, 100, 100] }, // the grin, and then one hand over it
  guns: { lean: 0.4, eo: [0.62, 0], lowR: -1.2, bh: [0.3, 1.1], mw: 1.3, mo: 0.3, mc: 1.5, ms: 1, te: 1, ha: -0.12, turn: 0.1, gx: 0, gy: 0, fire: 2, wild: 1, bl: 1, slip: 1.5, hl: [-150, 120, -1.6, 'point', 1, 80, 80], hr: [170, 120, -1.5, 'point', 1, 80, 80] },
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'base', angry: 'hot', sad: 'pilot', shocked: 'out', smug: 'stage', tipsy: 'base', love: 'rose', eek: 'pilot', tada: 'stage', whoosh: 'hot', sorry: 'pilot', giggle: 'base', guns: 'stage' };
export const via = { angry: ['whoosh', 0.5], sad: ['eek', 0.6], smug: ['tada', 0.5], 'angry>neutral': ['sorry', 0.9], 'happy>neutral': ['giggle', 0.8] };
export const idles = { neutral: ['giggle', 'sorry', '!show', 'eek'], happy: ['giggle', 'tada'], angry: ['sorry', 'whoosh'], sad: ['eek', 'sorry'], smug: ['guns', 'tada'], love: ['eek', 'giggle'], shocked: ['sorry'], tipsy: ['tada', 'giggle', 'guns'] };
export const bits = { show: [[0, 'tada'], [1.3, 'eek'], [2.3, 'sorry'], [3.4, '.']] }; // HELLO! Sorry. Hello.
export const poked = { nose: 'giggle', eye: 'eek', mouth: 'whoosh', cheek: 'eek', hair: 'whoosh', body: 'sorry', grab: 'shocked', release: 'whoosh' };
