// ROSA'S FACES. She does with one eyebrow what other people need a whole speech for.
import { faceSet } from '../kit/pose.js';

const HIP = [-138, 150, 2.45, 'fist', 0, 92, 30], SPOON = [214, 60, 0.12, 'grip', 0.3, 34, 92], CROSSL = [70, 96, 1.5, 'flat', 0.3, -120, 96];
const rest = { eo: [0.56, 0.5], low: 0.9, bh: [0.1, 0.75], bA: [0.1, -0.05], bc: 1.2, pu: 1.1, mw: 1, mc: 0.75, ms: 0.55, turn: 0.28, ha: -0.07, gx: -0.15, bl: 0.35, hl: HIP, hr: SPOON };
const F = {
  neutral: {},
  happy: { eo: [0.5, 0.46], low: 1.5, bh: [0.75, 0.9], bA: -0.15, mw: 1.3, mo: 0.6, mc: 1.35, ms: 0.2, te: 1.1, ha: 0.08, turn: 0.2, bl: 0.75, sh: 6, hr: [226, 4, 0.22, 'grip', 0.3, 44, 96] },
  angry: { eo: [0.5, 0.46], low: 1.2, bh: [-0.7, -0.6], bA: [1.1, 1], bc: 0.5, pu: 0.7, ir: 0.9, mw: 1.02, mo: 0.3, mc: -0.85, gr: 1, te: 1, mq: 3, nod: 0.5, sh: 14, vein: 0.8, bl: 0.6, shake: 0.08, flex: 0.8, hl: [-150, 144, 2.4, 'fist', 0, 110, 20], hr: [196, -30, 0.5, 'grip', 0.3, 80, 110] },
  sad: { eo: [0.62, 0.58], low: 0.6, bh: [0.35, 0.35], bA: [-0.75, -0.8], bc: 0.5, pu: 1.3, gy: 0.5, gx: -0.4, mw: 0.78, mc: -0.75, ms: 0.1, tear: 0.5, ha: 0.14, hy: 14, turn: 0.15, sh: -10, nod: 0.35, bl: 0.4, hl: [46, 64, 1.05, 'flat', 0.3, -70, 130], hr: [206, 112, 0.3, 'grip', 0.3, 34, 60] },
  shocked: { eo: [1.16, 1.22], es: 1.06, low: 1, bh: [1.1, 1.3], bc: 1, ir: 0.78, pu: 0.6, mw: 0.62, mo: 1.1, mc: -0.1, ms: 0, te: 0.5, jaw: 0.45, sq: 0.08, hy: -10, sh: 20, turn: 0.08, bl: 0.2, hair: 0.2, hl: [-70, 70, 0.6, 'flat', 0.3, 90, 120] },
  smug: { eo: [0.34, 0.5], low: 1, bh: [-0.4, 1.5], bA: [0.35, -0.2], bc: 1.5, mw: 1.1, mc: 1.1, ms: 1.1, ha: -0.15, hy: -8, turn: 0.46, nod: -0.4, gx: -0.7, gy: 0.15, bl: 0.5, flex: 0.5 },
  tipsy: { eo: [0.42, 0.24], low: 1, bh: [0.9, 0.2], bA: -0.35, mw: 1.15, mo: 0.2, mc: 1, ms: 0.7, te: 0.8, wob: 0.3, ha: 0.2, hx: 12, hy: 8, turn: 0.1, pu: 1.3, cr: 0.12, bl: 1.2 },
  love: { eo: [0.84, 0.8], low: 1.15, bh: [0.7, 0.8], bA: -0.5, heart: 1, ir: 1.12, mw: 1.02, mo: 0.12, mc: 1.15, ms: 0.35, te: 0.6, lp: 1.1, ha: -0.16, hy: 6, turn: 0.2, bl: 1.15, sh: 12, hl: [20, 60, 0.9, 'flat', 0.3, -90, 130] },
  // ---- the extremes
  brow: { eo: [0.3, 0.86], low: 1, bh: [-1, 2.6], bA: [0.8, -0.35], bc: 1.7, mw: 0.72, mc: -0.2, ms: 0.7, lean: 0.28, turn: 0.1, ha: -0.1, pu: 0.8, flex: 0.4, still: 1 },
  smoulder: { lean: 0.5, eo: [0.36, 0.32], low: 1.1, bh: [0.1, 0.7], bA: [0.2, 0], bc: 1.3, pu: 1.45, ir: 1.08, mw: 0.8, mo: 0.1, mc: 0.4, ms: 0.5, lp: 1.35, te: 0, ha: 0.13, turn: 0.1, bl: 0.75, hl: [-92, 138, 0.45, 'fist', 1, 80] },
  wink: { eo: [0.6, 0], lowR: -1.4, bh: [1.1, -0.3], mw: 1.16, mo: 0.2, mc: 1.2, ms: 0.95, te: 1, ha: 0.14, turn: 0.2, bl: 0.7 },
  flexing: { eo: [0.44, 0.4], low: 1.2, bh: [0.4, 1.2], mw: 1.2, mo: 0.3, mc: 1.2, ms: 0.8, te: 1, flex: 2.1, ha: -0.12, turn: 0.4, gx: -0.9, noLook: 1, sh: 14, hl: [-268, -150, 0.12, 'fist', 0.3, 70, 96], prop: 1, hr: [226, 4, 0.2, 'grip', 0.3, 44, 96] },
  elbow: { lean: 0.6, eo: [1.2, 1.1], es: 1.08, low: 0.9, bh: [0.2, 0.4], bA: [0.95, 0.85], pu: 0.4, ir: 0.8, mw: 1.7, mo: 2.1, mc: 0.4, te: 1.3, mq: 2.8, to: 0.35, jaw: 1.05, ha: -0.12, sq: 0.1, turn: 0.05, flex: 1.6, sh: 26, hair: 0.8, shake: 0.5, vein: 1, hl: [-210, 30, -0.3, 'fist', 0.3, 120, 20], hr: [222, -60, -0.35, 'grip', 0.3, 70, 90] },
  roar: { eo: 0, low: -1, bh: [-0.5, -0.5], bA: 1.1, mw: 1.75, mo: 2.4, mc: 0.1, te: 1.4, gr: 0, mq: 3, to: 0.15, jaw: 1.15, sq: 0.14, hy: -20, nod: -0.5, turn: 0, flex: 1.8, hair: 0.7, shake: 0.8, vein: 1, sh: 24, hl: [-268, -130, -0.1, 'fist', 0.3, 70, 96] },
  nope: { eo: [0.26, 0.26], low: 1.1, bh: [-0.6, -0.5], bA: [0.35, 0.35], bc: 0, mw: 0.8, mc: -0.75, ms: -0.4, lp: 0.9, turn: 0, ha: 0, hy: 10, gy: 0.1, still: 1, noLook: 1, sh: 6, bl: 0.1 },
  laugh: { eo: 0, low: -1.1, bh: [0.9, 1.1], bA: -0.3, mw: 1.5, mo: 1.5, mc: 1.4, te: 1.2, jaw: 0.4, sq: 0.06, hy: -14, ha: 0.16, turn: 0.1, nod: -0.4, bl: 1, sh: 16, hl: [-20, 90, 1.1, 'flat', 0.3, -60, 130] },
  melted: { eo: [1.1, 1.1], es: 1.22, low: 1.1, ir: 1.22, pu: 1.7, bh: 0.9, bA: -1.1, mw: 0.66, mo: 0.08, mc: -0.5, ms: 0, wob: 0.6, tear: 0.35, melt: 0.35, ha: 0.16, hy: 14, bl: 1.2, nod: 0.2, turn: 0.1, hl: [30, 60, 0.9, 'flat', 0.3, -80, 130] },
  slap: { eo: [1.35, 0.9], es: [1.14, 1], low: 1, bh: [1.3, 0.8], bA: [-0.2, 0.4], pu: 0.42, ir: 0.8, mw: 1.5, mo: 0.9, gr: 1, te: 1, mq: 3, mc: 1.4, lean: 0.75, ha: -0.16, turn: 0, flex: 1, sh: 20, hair: 0.3, hl: [-218, 40, -0.3, 'claw', 0.3, 60, 80] },
  cryproud: { eo: [0.42, 0.36], low: 1.3, bh: [0.6, 0.5], bA: -1.1, mw: 1.35, mo: 0.5, mc: 0.9, gr: 1, te: 1, wob: 1, tear: 1, sh: 20, ha: 0.1, bl: 1.2, hy: 10, mq: 2.6, turn: 0.1, hl: [10, 60, 0.95, 'fist', 0.3, -70, 130] },
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', brow: 'base', smoulder: 'love', wink: 'love', flexing: 'sunny', elbow: 'fire', roar: 'fire', nope: 'pale', laugh: 'sunny', melted: 'love', slap: 'sunny', cryproud: 'blue' };
export const via = { angry: ['nope', 0.4], love: ['melted', 0.4], smug: ['nope', 0.24], sad: ['nope', 0.3], 'sad>happy': ['cryproud', 0.5], 'angry>happy': ['brow', 0.4] };
export const idles = { neutral: ['!curl', 'smoulder', 'brow', 'wink', '!slow', 'smug'], happy: ['laugh', 'wink', '!curl'], angry: ['elbow', 'brow', 'nope'], sad: ['cryproud', 'nope'], smug: ['!curl', 'smoulder', 'wink', 'brow'], love: ['smoulder', 'melted', 'wink'], shocked: ['brow', 'nope'], tipsy: ['laugh', 'smoulder'] };
export const bits = { curl: [[0, 'smug'], [0.5, 'flexing'], [1.1, (S) => (S.d.flex += 16)], [1.6, (S) => (S.d.flex += 16)], [2.1, 'wink'], [3, '.']], slow: [[0, 'nope'], [0.5, 'smoulder'], [2, '.']] };
export const poked = { nose: 'brow', eye: 'nope', mouth: 'nope', cheek: 'brow', hair: 'slap', body: 'flexing', grab: 'shocked', release: 'roar' };
