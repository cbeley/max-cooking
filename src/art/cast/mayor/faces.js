// MAYOR MITTENS'S FACES. A cat, and the mayor. He will sign anything that comes with string. By the end he reads a law first; it takes him all day.
// Extra springs: ears (1 up and proud, -1 flat back), tail (how hard it lashes), purr (a rumble you can see).
import { faceSet } from '../kit/pose.js';

const QUILL = [196, 20, 0.2, 'pinch', 0.3, 40, 90], CHAIN = [-170, 120, 2.6, 'rest', 0, 70, 40];
const rest = { eo: [0.85, 0.85], es: 1.05, low: 0.9, bh: [0.5, 0.5], bA: [-0.1, -0.1], gx: 0.3, pu: 0.45, ir: 1, mw: 0.9, mo: 0, mc: 0.6, ms: 0.4, te: 0.5, turn: 0.2, ha: -0.04, nod: -0.05, bl: 0.6, ears: 0.6, tail: 0.3, purr: 0, hl: CHAIN, hr: QUILL };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.3, mw: 1.1, mo: 0.6, mc: 1.6, ha: 0.08, nod: -0.15, sh: 10, bl: 1.4, ears: 1, tail: 1, purr: 1, hl: [-210, -70, -0.4, 'open', 0.3, 30, 80] },
  angry: { eo: [0.62, 0.62], low: 0.7, bh: [-0.7, -0.6], bA: 1.2, pu: 0.15, gx: 0, mw: 1.2, mo: 0.9, mc: -0.8, gr: 1, te: 1, jaw: 0.3, nod: 0.15, sh: 22, ears: -1, tail: 3, hair: 1.4, vein: 0.8, hl: [-210, -60, -0.2, 'claw', 0.3, 40, 90] }, // HISS
  sad: { eo: [0.75, 0.72], low: 0.5, bh: [0.7, 0.6], bA: -1.1, pu: 1.3, gy: 0.5, mw: 0.7, mc: -1, wob: 0.5, ha: 0.12, hy: 18, nod: 0.35, sh: -18, tear: 0.8, ears: -0.6, tail: 0 },
  shocked: { eo: 1.3, es: 1.2, bh: 1.7, ir: 0.8, pu: 0.25, gx: 0, mw: 0.8, mo: 1.1, mc: -0.2, jaw: 0.5, sq: 0.1, hy: -26, hair: 1.8, sh: 26, ears: 1.3, tail: 2, hl: [-210, -110, -0.2, 'claw', 0.3, 40, 90] }, // every hair on end
  smug: { eo: [0.38, 0.45], low: 1, bh: [0.2, 1.2], bA: [0.3, -0.2], gx: 0.8, mw: 1, mc: 1.3, ms: 1, nod: -0.35, ha: -0.14, hy: -8, turn: 0.34, bl: 0.8, ears: 0.8, tail: 0.6, purr: 0.5 },
  tipsy: { eo: [0.6, 0.3], low: 0.8, bh: [1, 0.3], cr: 0.3, pu: 0.9, mw: 1, mo: 0.3, mc: 1.2, wob: 0.5, ha: 0.26, hx: 16, bl: 1.8, ears: 0.2, tail: 1.2, purr: 0.6 }, // catnip, strictly
  love: { eo: 1.05, es: 1.18, heart: 1, ir: 1.2, pu: 1, bh: [0.9, 0.9], bA: -0.8, mw: 0.85, mo: 0.15, mc: 1.4, ha: -0.12, hy: 6, bl: 2.2, nod: -0.1, sh: 10, ears: 1, tail: 0.8, purr: 1, hl: [-60, 160, 0.4, 'rest', 1, 80, 110] },
  // ---- the extremes
  string: { lean: 0.3, eo: 1.3, es: 1.3, pu: 2.2, ir: 1.25, bh: [1.2, 1.2], gx: 1, gy: -0.6, mw: 0.6, mo: 0.4, mq: 2, mc: 0.4, hy: -18, nod: -0.4, sh: 24, ears: 1.4, tail: 2.6, hl: [-100, -200, 0.3, 'claw', 1, 40, 70], hr: [200, -90, 0.3, 'claw', 0.3, 40, 90], prop: 0 }, // STRING
  sign: { eo: [0.5, 0.5], low: 1, bh: [0.6, 0.8], gx: 0.6, gy: 0.9, noLook: 1, mw: 0.7, mc: 0.8, ms: 0.5, nod: 0.4, hy: 10, ears: 0.7, tail: 0.5, hr: [130, 120, 0.9, 'pinch', 0.3, 50, 90] }, // signed. What was it?
  purr: { eo: 0, low: 1.7, bh: [0.9, 0.9], mw: 0.9, mo: 0.1, mc: 1.4, ms: 0.2, nod: 0.15, ha: 0.12, hy: 6, bl: 1.8, ears: 0.7, tail: 0.4, purr: 1.4, still: 1 },
  yawn: { eo: 0, low: 1.4, bh: [1.2, 1.2], mw: 0.8, mo: 2, mq: 2.4, mc: 0.2, te: 1, to: 0.4, jaw: 1, nod: -0.4, hy: -6, ears: 0.2, tail: 0.2, sh: 10 }, // council meetings
  blep: { eo: [0.8, 0.8], es: 1.1, pu: 0.8, bh: [0.6, 0.6], mw: 0.6, mo: 0.18, mc: 0.2, to: 0.6, nod: 0, gx: 0, ears: 0.8, tail: 0.3, still: 1 }, // the tongue is out. He does not know
  pounce: { lean: 0.5, eo: [0.9, 0.9], es: 1.2, pu: 1.8, bh: [-0.2, -0.2], bA: 0.5, mw: 0.9, mo: 0.6, mc: 0.6, te: 1, hy: -10, sq: 0.15, sh: 30, ears: -0.4, tail: 3, shake: 0.3, hl: [-200, -40, -0.3, 'claw', 0.3, 30, 80], hr: [200, -40, 0.3, 'claw', 0.3, 30, 80], prop: 0 },
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', string: 'sunny', sign: 'base', purr: 'love', yawn: 'base', blep: 'base', pounce: 'sunny' };
export const via = { angry: ['pounce', 0.4], happy: ['purr', 0.6], shocked: ['string', 0.3], love: ['purr', 0.6], sad: ['yawn', 0.6], smug: ['sign', 0.6], 'shocked>neutral': ['blep', 0.6] };
export const idles = { neutral: ['sign', 'yawn', 'blep', '!string'], happy: ['purr', 'string'], angry: ['pounce'], sad: ['yawn', 'blep'], smug: ['sign', 'purr'], love: ['purr', 'blep'], shocked: ['string', 'pounce'], tipsy: ['purr', 'yawn'] };
export const bits = { string: [[0, 'blep'], [1.2, 'string'], [2.2, 'pounce'], [3, 'sign'], [4.2, '.']] }; // somebody waves a string at the planning committee
export const poked = { nose: 'blep', eye: 'string', mouth: 'yawn', cheek: 'purr', hair: 'pounce', body: 'string', grab: 'angry', release: 'pounce' };
