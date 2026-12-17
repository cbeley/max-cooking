// SCORCHARD'S FACES. At rest: the promo face. Brows down, chin up, a fang showing, the mic ready. Underneath it, a sad poem.
// Extra spring: fire (breath: smoke from 0.2, real flame above 0.8).
import { faceSet } from '../kit/pose.js';

const MIC = [196, -30, 0.1, 'grip', 0.3, 40, 90], FIST = [-160, 110, 2.4, 'fist', 0, 100, 30];
const rest = { eo: [0.62, 0.66], es: 1, low: 0.8, bh: [-0.3, -0.1], bA: [0.6, 0.4], gx: -0.2, pu: 1, ir: 1, mw: 1, mo: 0.2, mc: 0.5, ms: 0.9, te: 1, turn: 0.22, ha: -0.06, nod: -0.25, bl: 0.2, fire: 0.25, flex: 0.3, hl: FIST, hr: MIC };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.8, bh: 0.9, bA: -0.2, mw: 1.3, mo: 0.9, mc: 1.5, ms: 0.2, ha: 0.06, sh: 14, bl: 0.7, fire: 0.5, hl: [-220, -80, -0.4, 'open', 0.3, 40, 90] },
  angry: { eo: [0.7, 0.66], low: 0.7, bh: -0.9, bA: 1.3, pu: 0.6, flame: 1, gx: 0, mw: 1.4, mo: 1.2, mc: -0.8, gr: 1, te: 1, jaw: 0.5, cheek: 0.6, nod: 0.3, sh: 26, vein: 1, shake: 0.3, fire: 1, flex: 1, hl: [-170, -40, -0.2, 'fist', 0.3, 100, -20] },
  sad: { eo: [0.7, 0.7], low: 0.5, bh: 0.6, bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.6, mo: 0, mc: -1, ms: 0, wob: 0.4, ha: 0.14, hy: 18, nod: 0.3, sh: -20, tear: 0.6, fire: 0, flex: 0, hl: [-130, 168, 2.9, 'limp', 0, 20, 10] }, // the sad poem
  shocked: { eo: 1.3, es: 1.14, low: 1, bh: 1.6, bA: 0, ir: 0.7, pu: 0.4, gx: 0, mw: 0.8, mo: 1.3, mc: -0.2, jaw: 0.6, sq: 0.1, hy: -16, hat: 1, hair: 1, sh: 24, fire: 0.5, nod: 0, hl: [-60, 70, 0.6, 'open', 0.3, 80, 110] },
  smug: { eo: [0.4, 0.5], low: 1, bh: [-0.2, 1.2], bA: [0.4, -0.2], gx: -0.7, mw: 1.1, mo: 0.1, mc: 1.1, ms: 1.3, ha: -0.18, nod: -0.5, turn: 0.36, fire: 0.4, flex: 0.6, hl: [-140, -80, -0.1, 'fist', 0.3, 100, -40] },
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [0.9, 0.3], cr: 0.2, mw: 1.1, mo: 0.4, mc: 1.1, wob: 0.4, ha: 0.24, hx: 14, bl: 1.6, pu: 1.3, fire: 0.4, nod: 0 },
  love: { eo: 1.06, es: 1.12, low: 1.1, bh: 0.9, bA: -0.8, heart: 1, ir: 1.15, mw: 0.8, mo: 0.15, mc: 1.3, ms: 0, ha: -0.14, hy: 8, bl: 1.6, fire: 0, nod: 0, sh: 14, hl: [-40, 100, 0.8, 'cup', 0.3, 80, 120] },
  // ---- the extremes
  dragon: { lean: 0.35, eo: [0.9, 0.86], flame: 1, bh: -1, bA: 1.4, mw: 1.6, mo: 2, mc: 0.2, gr: 1, te: 1, jaw: 1, mq: 2.6, hy: -10, sh: 30, fire: 1.2, flex: 1, shake: 0.4, hair: 0.8, hl: [-210, -80, -0.3, 'claw', 0.3, 40, 90] }, // I AM A DRAGON
  pepper: { eo: [1.2, 1.2], es: 1.1, ir: 0.8, pu: 0.6, bh: [1, 1.2], bA: -0.6, mw: 0.5, mo: 0.2, mc: -0.6, wob: 0.6, mq: 3, sweat: 1, hy: 4, sh: 10, fire: 0, flex: 0, nod: 0, bl: 1 }, // "You are a pepper."
  promo: { lean: 0.3, eo: [0.5, 0.7], bh: [-0.4, 1], bA: [0.8, 0], gx: 0.4, mw: 1.3, mo: 1, mc: 0.6, ms: 0.8, gr: 1, te: 1, ha: -0.12, sh: 20, fire: 0.6, flex: 0.8, hr: [80, 80, -0.4, 'grip', 1, 80, 100] }, // into the mic, at you
  flexed: { eo: [0.5, 0.56], low: 1, bh: [-0.4, 0.4], bA: 0.6, mw: 1.3, mo: 0.4, mc: 1.5, ms: 0.5, gr: 1, te: 1, ha: 0.1, sh: 26, flex: 1.6, fire: 0.6, bl: 0.6, hl: [-150, -110, 0.1, 'fist', 0.3, 110, -50], hr: [170, -110, -0.1, 'fist', 0.3, 110, -50], prop: 0 },
  poem: { eo: [0.3, 0.3], low: 0.8, bh: [0.9, 0.8], bA: -1, gy: -0.8, noLook: 1, mw: 0.5, mo: 0.2, mc: -0.3, ha: 0.2, hy: -6, nod: -0.6, tear: 0.4, fire: 0.2, flex: 0, sh: -10, hl: [-30, 60, 0.3, 'flat', 1, 80, 110], still: 1 }, // a single, perfect tear
  hot: { eo: 1.4, es: 1.2, spiral: 1, bh: 1.4, mw: 1.3, mo: 2, mc: -0.5, te: 1, to: 1, jaw: 1, wob: 1, mq: 2.2, shake: 0.9, sweat: 1, hy: -14, sh: 26, fire: 1.2, hair: 1.2, hat: 0.8, hl: [-200, -60, -0.3, 'open', 0.3, 40, 90] }, // he ate a mild salsa
  tag: { eo: [1.1, 1.1], es: 1.1, star: 1, bh: 1.3, mw: 1.3, mo: 1.2, mc: 1.6, te: 1, hy: -10, sh: 20, fire: 0.6, bl: 1.2, hl: [-150, -140, 0.2, 'open', 0.3, 40, 60] }, // TAG ME IN, ROSA
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', dragon: 'fire', pepper: 'pale', promo: 'base', flexed: 'sunny', poem: 'blue', hot: 'fire', tag: 'sunny' };
export const via = { angry: ['dragon', 0.36], sad: ['poem', 0.6], shocked: ['pepper', 0.4], happy: ['tag', 0.3], smug: ['flexed', 0.5], love: ['pepper', 0.4] };
export const idles = { neutral: ['promo', 'flexed', '!promo', 'dragon'], happy: ['tag', 'flexed'], angry: ['dragon', 'hot'], sad: ['poem'], smug: ['flexed', 'promo'], love: ['pepper', 'tag'], shocked: ['pepper', 'hot'], tipsy: ['poem', 'promo'] };
export const bits = { promo: [[0, 'promo'], [1.2, 'dragon'], [2.2, 'pepper'], [3, 'poem'], [4.2, 'flexed'], [5, '.']] };
export const poked = { nose: 'pepper', eye: 'hot', mouth: 'promo', cheek: 'pepper', hair: 'dragon', body: 'flexed', grab: 'hot', release: 'poem' };
