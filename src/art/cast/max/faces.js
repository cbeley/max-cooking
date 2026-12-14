// MAX'S FACES. The resting one is already more than most people manage.
import { faceSet } from '../kit/pose.js';

const PAN = [200, 24, 0.16, 'grip', 0.3, 34, 92], HIPL = [-118, 146, 2.5, 'fist', 0, 96, 30];
const rest = { eo: [0.96, 0.9], es: [1.04, 0.97], low: 0.55, bh: [0.3, 0.75], bA: [0.1, -0.15], pu: 1, mw: 1.12, mo: 0.36, mc: 1.25, ms: 0.55, te: 1.2, turn: 0.2, ha: 0.07, bl: 0.5, hl: HIPL, hr: PAN };
const F = {
  neutral: {},
  happy: { eo: [0.9, 0.88], low: 1.3, bh: [0.95, 1.1], mw: 1.4, mo: 0.95, mc: 1.5, ms: 0.15, te: 1, ha: -0.1, sh: 12, bl: 0.9, hl: [-206, -70, 1.05, 'thumb', 0.3, 40, 90], hr: [216, -60, 0.3, 'grip', 0.3, 40, 100] },
  angry: { eo: [0.66, 0.62], low: 0.9, bh: [-0.8, -0.7], bA: [1.1, 1.1], pu: 0.7, mw: 1.05, mo: 0.42, mc: -1.1, ms: 0.1, gr: 1, te: 1, mq: 3.2, cheek: 0.6, sh: 20, vein: 0.8, bl: 1, shake: 0.25, nod: 0.4, hat: 0.3, hl: [-138, 140, 2.5, 'fist', 0, 90, 30], hr: [196, 0, 0.5, 'grip', 0.3, 70, 90] },
  sad: { eo: [0.78, 0.74], low: 0.5, bh: [0.55, 0.5], bA: [-1, -1], pu: 1.35, gy: 0.55, gx: -0.3, mw: 0.62, mo: 0, mc: -1, ms: 0.15, ha: 0.16, hy: 22, sh: -20, hat: -0.7, bl: 0.5, tear: 0.4, nod: 0.5, hl: [-128, 168, 2.9, 'limp', 0, 20, 10], hr: [172, 130, 0.5, 'grip', 0.3, 20, 60] },
  shocked: { eo: [1.36, 1.28], es: [1.2, 1.1], low: 1, bh: [1.6, 1.4], ir: 0.72, pu: 0.55, mw: 0.62, mo: 1.4, mc: -0.1, ms: 0, te: 0.8, jaw: 0.6, sq: 0.12, hy: -16, hat: 1.1, hair: 0.8, sh: 26, bl: 0.2, turn: 0.08, hl: [-200, -50, -0.4, 'open', 0.3, 30, 90], hr: [214, -30, 0.5, 'grip', 0.3, 40, 100] },
  smug: { eo: [0.5, 0.68], low: 0.95, bh: [-0.2, 1.4], bA: [0.2, -0.2], gx: -0.6, mw: 1.1, mo: 0.16, mc: 1.2, ms: 1.2, te: 1.4, ha: -0.17, hy: -8, turn: 0.4, nod: -0.4, bl: 0.6, hat: 0.2 },
  tipsy: { eo: [0.7, 0.4], low: 0.8, bh: [0.9, 0.3], bA: -0.4, mw: 1.2, mo: 0.3, mc: 1.2, ms: 0.5, wob: 0.4, ha: 0.24, hx: 12, cr: 0.2, bl: 1.3, pu: 1.3 },
  love: { eo: [1.04, 1], es: 1.12, low: 1.15, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.15, mw: 0.95, mo: 0.2, mc: 1.4, ms: 0.1, te: 1, ha: -0.16, hy: 8, bl: 1.5, sh: 20, hat: -0.2, hl: [-30, 40, 0.8, 'flat', 0.3, 80, 120] },
  // ---- the extremes
  second: { lean: 0.8, eo: [1.4, 1.16], es: [1.2, 1.06], low: 1.15, bh: [-0.3, -0.5], bA: [0.8, 0.9], flame: 1, ir: 1.14, pu: 0.4, mw: 1.75, mo: 0.8, mc: 1.5, ms: 0.2, gr: 1, te: 1, mq: 2.8, sweat: 1, ha: 0.1, turn: 0, sh: 24, shake: 0.35, hair: 0.5, hat: 0.5, hl: [-206, 70, -0.2, 'claw', 0.3, 60, 90] }, // "One more second."
  send: { lean: 0.35, eo: [1.2, 0.74], es: [1.2, 0.9], low: 0.9, bh: [1.3, -0.3], bA: [0, 0.6], mw: 1.5, mo: 1.1, mc: 1.6, ms: 0.4, te: 1.1, to: 0.9, ha: -0.2, hat: 0.5, turn: 0.1, bl: 1, hl: [-208, -80, -0.25, 'horns', 0.3, 40, 90] },
  starry: { eo: 1.36, es: 1.2, low: 1, star: 1, ir: 1.15, bh: 1.5, bA: -0.3, mw: 1.35, mo: 1.3, mc: 1.6, ms: 0, te: 1, mq: 2.2, sq: 0.1, hy: -14, bl: 1.1, jaw: 0.3, hat: 0.7, sh: 20, hl: [-60, 60, 0.6, 'fist', 0.3, 70, 120] },
  panic: { eo: [1.42, 1.42], es: [1.24, 1.16], low: 0.9, ir: 0.6, pu: 0.4, bh: 1.4, bA: -1.1, mw: 1.35, mo: 2.6, mc: -0.8, te: 0.9, wob: 0.8, jaw: 1.3, to: 0.4, mq: 2.4, sq: 0.18, shake: 0.9, sweat: 1, hair: 1, hat: 1.5, tear: 0.5, hy: -10, turn: 0, hl: [-150, 10, 0.3, 'flat', 1, 60, 60], hr: [222, -90, 0.6, 'grip', 0.3, 50, 100] },
  puppy: { eo: 1.2, es: 1.26, low: 1.1, ir: 1.3, pu: 1.5, bh: 0.9, bA: -1.3, mw: 0.46, mo: 0, mc: -0.7, ms: 0, wob: 0.4, ha: 0.18, hy: 20, gy: -0.3, hat: -0.6, bl: 1.2, turn: 0.05, sh: 10, hl: [-28, 70, 0.75, 'cup', 0.3, 80, 110] },
  cool: { eo: [0.36, 0.3], low: 0.9, bh: [0.3, 1.8], bA: [0.5, 0], gx: -0.4, mw: 0.42, mo: 0.06, mc: -0.3, ms: 0.9, lp: 3, te: 0, cheek: -0.5, ha: 0.16, turn: 0.4, nod: -0.4, bl: 0.6, sweat: 0.3, hl: [-76, 148, 0.55, 'up2', 1, 70] }, // he learned this from Rosa. It did not take
  cook: { lean: 0.65, eo: [1.3, 0.62], es: [1.2, 0.95], low: 1, bh: [1.5, -0.7], bA: [0, 1], pu: 0.45, mw: 2.1, mo: 1, mc: 1.7, ms: 0.5, gr: 1, te: 1, mq: 2.6, ha: -0.24, twist: 0.1, turn: 0, hat: 0.4, hair: 0.4, bl: 1, hl: [-214, 50, -0.3, 'claw', 0.3, 60, 80] },
  dead: { eo: 0.62, es: 0.9, low: 0.4, bh: -0.2, bA: -0.1, pu: 0.4, ir: 0.8, mw: 0.5, mo: 0, mc: 0, ms: 0, ha: 0, turn: 0, still: 1, noLook: 1, hat: -0.8, hair: -0.1, bl: 0, sh: -14, soot: 1, hl: [-128, 168, 2.9, 'limp', 0, 20, 10] },
  brag: { eo: 0, low: -1, bh: [1.1, 1.2], mw: 1.5, mo: 1.5, mc: 1.5, te: 1.1, jaw: 0.35, ha: 0.2, nod: -0.6, hy: -12, bl: 1, hat: 0.5, sh: 16, hl: [-206, -60, 1.05, 'thumb', 0.3, 40, 90] },
  gulp: { eo: [1.2, 1.1], es: 0.94, low: 0.7, gx: 1, noLook: 1, bh: [0.8, 0.5], bA: -0.7, ir: 0.75, pu: 0.6, mw: 0.7, mo: 0.12, mc: -0.3, gr: 1, te: 1, mq: 3, wob: 0.6, sweat: 1, ha: -0.12, hx: -14, sh: 26, turn: -0.3, hat: 0.1, bl: 0.3 },
  quiet: { eo: [0.74, 0.72], low: 0.7, bh: [0.3, 0.3], bA: -0.55, pu: 1.25, mw: 0.66, mo: 0, mc: 0.5, ms: 0.4, ha: 0.1, hy: 8, still: 1, turn: 0.3, bl: 0.6, hat: -0.2, sh: -6 },
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) { faces[k].soot = F[k].soot || 0; for (const f of ['noLook', 'still']) faces[k][f] = F[k][f]; } base.soot = 0;
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', second: 'max', send: 'sunny', starry: 'sunny', panic: 'max', puppy: 'love', cool: 'base', cook: 'max', dead: 'pale', brag: 'sunny', gulp: 'pale', quiet: 'blue' };
export const via = { angry: ['gulp', 0.26], love: ['shocked', 0.3], smug: ['cool', 0.34], sad: ['dead', 0.36], happy: ['starry', 0.3], 'sad>happy': ['puppy', 0.36], 'shocked>neutral': ['dead', 0.5] };
export const idles = { neutral: ['send', '!plan', 'cool', 'brag', 'starry', 'smug'], happy: ['send', 'brag', 'starry', '!plan'], angry: ['cook', 'gulp'], sad: ['quiet', 'puppy'], smug: ['cool', 'brag', 'send', '!plan'], love: ['puppy', 'starry'], shocked: ['panic', 'gulp'], tipsy: ['send', 'brag'] };
export const bits = { plan: [[0, 'smug'], [0.5, 'second'], [1.5, 'gulp'], [2.2, 'panic'], [2.9, 'dead'], [4, '.']] };
export const poked = { nose: 'gulp', eye: 'panic', mouth: 'send', cheek: 'shocked', hair: 'panic', body: 'brag', grab: 'panic', release: 'dead' };
