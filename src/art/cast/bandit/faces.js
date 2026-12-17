// BANDIT'S FACES. At rest: one eyelid down, one brow up, half a smile, and a coin. The ears give him away every time.
// Extra springs: ear (+1 pricked, -1 flat back), tail (above 0.4 it wags, below 0 it droops), poof (every hair on end).
import { faceSet } from '../kit/pose.js';

const COIN = [198, -6, 0.2, 'grip', 0.3, 40, 90], HIP = [-112, 148, 2.6, 'fist', 0, 90, 30];
const rest = { eo: [0.58, 0.72], es: [1, 1.04], low: 0.95, bh: [0.1, 0.9], bA: [0.2, -0.2], gx: -0.25, pu: 1, ir: 1, mw: 0.95, mo: 0, mc: 0.9, ms: 0.9, te: 1, turn: 0.3, ha: -0.07, nod: -0.1, bl: 0.25, ear: 0.25, tail: 0, poof: 0, hl: HIP, hr: COIN };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.2, mw: 1.15, mo: 0.75, mc: 1.5, ms: 0.15, ha: 0.08, sh: 10, ear: 1, tail: 1, bl: 0.9, hl: [-200, -40, -0.6, 'open', 0.3, 40, 90] },
  angry: { eo: [0.62, 0.58], low: 0.7, bh: [-0.7, -0.7], bA: [1.1, 1.1], pu: 0.55, gx: 0, mw: 1.1, mo: 0.62, mc: -0.9, ms: 0, gr: 1, te: 1, mq: 3, cheek: 0.5, nod: 0.4, hy: 6, ear: -1, poof: 0.5, tail: 0.2, vein: 0.8, shake: 0.2, sh: 18, hl: [-140, 120, 2.4, 'fist', 0, 90, 40] },
  sad: { eo: [0.82, 0.8], low: 0.45, bh: [0.6, 0.55], bA: [-1, -1], pu: 1.4, gy: 0.5, gx: -0.4, mw: 0.62, mo: 0, mc: -0.9, ms: 0, ha: 0.15, hy: 20, nod: 0.3, sh: -16, ear: -1, tail: -1, tear: 0.5, bl: 0.4, hl: [-124, 168, 2.9, 'limp', 0, 20, 10], hr: [168, 120, 0.5, 'grip', 0.3, 20, 60] },
  shocked: { eo: [1.34, 1.3], es: [1.16, 1.12], low: 1, bh: [1.6, 1.5], bA: 0, ir: 0.72, pu: 0.4, gx: 0, mw: 0.7, mo: 1.2, mc: -0.2, ms: 0, te: 1, jaw: 0.55, sq: 0.1, hy: -16, ear: 1.4, poof: 1, hat: 0.8, sh: 24, hl: [-196, -50, -0.4, 'open', 0.3, 30, 90] },
  smug: { eo: [0.32, 0.42], low: 1.05, bh: [1.4, -0.1], bA: [-0.1, 0.3], gx: -0.7, mw: 1, mc: 1.1, ms: 1.4, ha: -0.18, hy: -8, turn: 0.42, nod: -0.45, ear: 0.6, tail: 0.5, bl: 0.4, hl: [-60, 30, 0.8, 'rest', 0.3, 80, 110] },
  tipsy: { eo: [0.62, 0.3], low: 0.8, bh: [0.9, 0.3], bA: -0.4, cr: 0.25, mw: 1.1, mo: 0.3, mc: 1.1, ms: 0.5, wob: 0.4, ha: 0.22, hx: 12, ear: -0.3, tail: 0.6, bl: 1.4, pu: 1.3 },
  love: { eo: [1.04, 1], es: 1.1, low: 1.1, bh: [0.9, 0.9], bA: -0.7, heart: 1, ir: 1.18, gx: 0.2, mw: 0.8, mo: 0.15, mc: 1.2, ms: 0.1, ha: -0.14, hy: 8, bl: 1.7, ear: -0.5, tail: 1, sh: 14, hl: [-36, 96, 0.8, 'cup', 0.3, 80, 120] },
  // ---- the extremes
  allegedly: { lean: 0.45, eo: [0.5, 0.56], low: 0.9, bh: [1, 0.1], bA: [-0.2, 0.4], gx: 1, gy: -0.1, noLook: 1, mw: 0.7, mo: 0, mc: 0.6, ms: 0.9, ha: -0.12, turn: 0.1, ear: 0.9, tail: 0.3, bl: 0.4, hl: [46, 104, -0.15, 'point', 1, 60, 80] }, // "Allegedly."
  caught: { eo: [1.36, 1.36], es: 1.14, low: 0.9, bh: [1.5, 1.3], bA: -0.6, ir: 0.66, pu: 0.3, gx: 0, mw: 1.4, mo: 0.5, mc: 0.8, ms: 0, gr: 1, te: 1, mq: 3, sweat: 1, shake: 0.45, ear: -1, poof: 0.6, tail: -0.5, hy: -6, sh: 26, bl: 0.3, hl: [-210, -100, -0.15, 'open', 0.3, 40, 90], hr: [210, -100, 0.15, 'open', 0.3, 40, 90], prop: 0 }, // hands where you can see them
  scheme: { eo: [0.42, 0.44], low: 0.35, bh: [-0.4, -0.3], bA: [1, 0.9], pu: 0.6, gx: 0.3, gy: -0.6, mw: 1.5, mo: 0.45, mc: 1.6, ms: 0.3, gr: 1, te: 1, mq: 2.6, nod: 0.5, hy: 12, ear: 0.4, tail: 0.5, bl: 0.2, sh: 18, hl: [-30, 140, 0.3, 'claw', 1, 60, 70], hr: [30, 140, -0.3, 'claw', 1, 60, 70], prop: 0 },
  spook: { eo: 1.45, es: [1.3, 1.22], low: 1, spiral: 1, bh: 1.8, bA: -0.4, mw: 0.9, mo: 1.8, mc: -0.6, wob: 0.8, jaw: 1, te: 1, hy: -24, sq: 0.18, ear: 1.6, poof: 2, tail: 0, hat: 1.6, shake: 0.7, sweat: 1, sh: 30, hl: [-196, -40, -0.4, 'claw', 0.3, 30, 90], hr: [204, -60, 0.4, 'claw', 0.3, 30, 90], prop: 0 },
  puppy: { eo: 1.2, es: 1.3, low: 1.1, ir: 1.34, pu: 1.6, gy: -0.3, bh: 1, bA: -1.3, mw: 0.5, mo: 0, mc: -0.5, ms: 0, wob: 0.5, ha: 0.18, hy: 18, ear: -0.8, tail: 0.5, bl: 1.3, turn: 0.1, hl: [-34, 96, 0.75, 'cup', 0.3, 80, 110] }, // the plush
  yip: { eo: 0, low: -0.6, bh: [1.3, 1.4], bA: 0.3, mw: 1.1, mo: 2.3, mc: 0.2, jaw: 1.2, te: 1, to: 0.5, mq: 2.2, hy: -18, sq: 0.15, ear: 1.4, poof: 0.8, tail: 1, sh: 26, shake: 0.3, bl: 0.6, hl: [-206, -80, -0.3, 'open', 0.3, 40, 90] },
  melt: { eo: [0.24, 0.3], low: 1.6, bh: [0.9, 1], bA: -0.6, mw: 1, mo: 0.1, mc: 1.5, ms: 0.2, melt: 0.7, ha: 0.2, hy: 14, ear: -0.6, tail: 1.1, bl: 2.2, heart: 1, sh: -10, hl: [-34, 100, 0.8, 'cup', 0.3, 80, 120] }, // Rosa said "thank you"
  shifty: { eo: [0.46, 0.4], low: 1.2, bh: [0.7, -0.1], bA: [0.1, 0.5], gx: -1.2, ex: -6, sweat: 0.6, hx: 16, noLook: 1, mw: 0.6, mo: 0, mc: 0.1, ms: 0.6, turn: 0.5, ha: 0.06, ear: 0.9, tail: 0.2, still: 1 },
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', allegedly: 'night', caught: 'alarm', scheme: 'night', spook: 'pale', puppy: 'love', yip: 'sunny', melt: 'love', shifty: 'night' };
export const via = { angry: ['caught', 0.24], shocked: ['spook', 0.32], love: ['puppy', 0.36], smug: ['shifty', 0.4], sad: ['puppy', 0.3], 'love>happy': ['melt', 0.4], 'sad>happy': ['yip', 0.3], happy: ['yip', 0.24] };
export const idles = { neutral: ['shifty', '!heist', 'allegedly', 'smug', 'scheme'], happy: ['yip', 'scheme', '!heist'], angry: ['scheme', 'caught'], sad: ['puppy', 'shifty'], smug: ['allegedly', 'shifty', 'scheme'], love: ['melt', 'puppy'], shocked: ['caught', 'spook'], tipsy: ['melt', 'yip'] };
export const bits = { heist: [[0, 'shifty'], [0.8, 'scheme'], [1.8, 'allegedly'], [3, 'caught'], [3.7, 'smug'], [4.6, '.']] };
export const poked = { nose: 'yip', eye: 'caught', mouth: 'allegedly', cheek: 'puppy', hair: 'spook', body: 'caught', grab: 'spook', release: 'shifty' };
