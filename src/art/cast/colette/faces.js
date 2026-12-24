// COLETTE'S FACES. Most of them are one word long. The others are what happens when the food is good.
import { faceSet, HANDS } from '../kit/pose.js';

const HIP = [-104, 150, 2.5, 'flat', 0, 92, 40], PENCIL = [196, 6, 0.16, 'smoke', 0.3, 26, 96];
HANDS.smoke = [-.16, 54, .12, .04, 56, .1, .34, 40, 1.2, .56, 32, 1.4, -.86, 40, .6];
const rest = { eo: [0.5, 0.48], low: 0.75, et: 0.5, bh: [0.2, 0.7], bA: [0.1, 0], pu: 1, mw: 0.8, mc: 0.35, ms: 0.5, lp: 1, turn: 0.3, ha: -0.1, nod: -0.15, gx: -0.3, bl: 0.2, hl: HIP, hr: PENCIL };
const F = {
  neutral: {},
  happy: { eo: [0.56, 0.52], low: 1.2, bh: [0.7, 0.8], mw: 1.1, mo: 0.28, mc: 1.15, ms: 0.5, te: 1, ha: 0.08, bl: 0.6 },
  angry: { eo: [0.42, 0.4], low: 1, et: 0.9, bh: [-0.6, -0.5], bA: [1, 0.95], pu: 0.6, mw: 0.9, mo: 0.2, mc: -0.8, gr: 1, te: 1, mq: 3, nod: 0.4, ha: 0.04, sh: 12, bl: 0.5, hr: [150, -10, -0.5, 'fist', 0.3, 70, 100], snap: 1 },
  sad: { eo: [0.62, 0.58], low: 0.5, et: -0.3, bh: [0.4, 0.4], bA: -0.9, pu: 1.3, gy: 0.5, mw: 0.62, mc: -0.6, tear: 0.6, ha: 0.16, hy: 12, sh: -10, nod: 0.3, turn: 0.15, hr: [170, 110, 0.5, 'limp', 0.3, 20, 60] },
  shocked: { eo: [1.2, 1.15], low: 0.9, et: 0.2, bh: [1.3, 1.3], ir: 0.72, pu: 0.55, mw: 0.52, mo: 1.05, mc: -0.1, ms: 0, te: 0.4, jaw: 0.5, hy: -14, sq: 0.06, ha: 0, turn: 0.1, hat: 1, sh: 16, hl: [-64, 40, 0.6, 'flat', 0.3, 70, 110] },
  smug: { eo: [0.34, 0.3], low: 1, bh: [0.1, 1.4], mw: 0.96, mc: 0.9, ms: 1.1, ha: -0.18, turn: 0.48, nod: -0.5, gx: -0.8, bl: 0.35 },
  tipsy: { eo: [0.4, 0.26], bh: [0.8, 0.2], mw: 1, mo: 0.18, mc: 1, ms: 0.7, ha: 0.22, hx: 10, bl: 1.2, pu: 1.3 },
  love: { eo: [0.74, 0.7], low: 1.1, et: 0.2, bh: [0.8, 0.8], bA: -0.6, heart: 1, ir: 1.15, mw: 0.86, mo: 0.14, mc: 0.95, te: 0.6, ha: 0.14, hy: 8, bl: 1.3, sh: 12, hl: [-20, 40, 0.75, 'flat', 0.3, 66, 120] },
  // ---- the extremes
  ok: { eo: [0.3, 0.3], low: 0.5, et: 0, bh: [-0.2, -0.2], bc: 0, mw: 0.6, mc: -0.12, ms: 0, lp: 0.8, ha: 0, turn: 0, gx: 0, nod: 0, still: 1, noLook: 1, bl: 0, hold: 2 }, // the whole review
  look: { lean: 0.35, eo: [0.36, 0.9], low: 0.8, et: 0.6, bh: [-0.4, 2], bA: [0.5, -0.2], mw: 0.66, mc: -0.1, ms: 0.8, ha: -0.2, turn: 0.4, hl: [-116, 128, 0.4, 'smoke', 1, 70] },
  blow: { lean: 0.4, eo: [0.34, 0], lowR: -1.4, bh: [0.5, 0.2], mw: 0.52, mo: 0.08, mc: 0, ms: 0, lp: 1.7, te: 0, ha: 0.14, bl: 0.9, hr: [112, 126, -0.5, 'open', 1, 80] },
  foodgasp: { eo: [1.36, 1.3], es: [1.2, 1.14], low: 1, et: 0, star: 1, ir: 1.2, bh: 1.4, bA: -0.4, mw: 1.1, mo: 1.7, mc: 0.9, te: 0.9, jaw: 0.8, drool: 0.9, sq: 0.1, hy: -12, hat: 1.4, bl: 1.4, reveal: 1, hl: [-146, 60, 0.2, 'claw', 1, 60] },
  devour: { lean: 0.75, eo: [1.2, 1.05], es: [1.1, 1], et: 0.7, low: 0.9, bh: [0.2, 0.5], bA: 0.8, pu: 0.4, mw: 1.9, mo: 2.4, mc: 0.8, te: 1.5, mq: 2.7, to: 0.5, jaw: 1.2, ha: -0.12, turn: 0, reveal: 1, hat: 0.8, hair: 0.3, drool: 0.8, hl: [-206, 40, -0.3, 'claw', 0.3, 50, 80], hr: [206, 40, 0.3, 'claw', 0.3, 50, 80], prop: 0 },
  snapped: { eo: [1.3, 0.66], es: [1.2, 0.94], et: 0.3, low: 1, bh: [1.2, -0.6], bA: [0, 1], pu: 0.3, ir: 0.8, mw: 1.5, mo: 0.6, gr: 1, te: 1, mq: 3, mc: 1.3, shake: 0.4, ha: 0.2, turn: 0, reveal: 1, hair: 0.2, lean: 0.4, hr: [150, 10, -0.4, 'fist', 0.3, 70, 100], snap: 1 },
  mascara: { eo: [0.7, 0.66], et: -0.7, low: 0.7, bh: 0.7, bA: -1.2, pu: 1.5, mw: 1.1, mo: 0.7, mc: -1.4, te: 0, wob: 0.8, tear: 1.4, ha: 0.16, hy: 18, sh: -14, bl: 1, jaw: 0.2, reveal: 1, hl: [-120, 70, 0.5, 'cup', 1, 60] },
  sniff: { eo: 0, low: -0.5, bh: [0.8, 1], mw: 0.5, mc: -0.5, ms: -0.4, ha: -0.16, nod: -1.1, hy: -16, turn: 0.55, bl: 0.1, hold: 1.6 },
  yawn: { eo: 0, low: -0.2, bh: [1, 1], bA: -0.5, mw: 0.66, mo: 1.5, te: 0.3, mc: 0, ms: 0, jaw: 0.7, ha: 0.2, nod: -0.5, tear: 0.12, hl: [-70, 148, 0.5, 'flat', 1, 70], hold: 1.6 },
};
const X = { snap: 0, reveal: 0 }; export const { base, faces } = faceSet({ ...X, ...rest }, F);
for (const k in F) for (const f of ['noLook', 'still', 'hold', 'speed']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', ok: 'pale', look: 'base', blow: 'love', foodgasp: 'sunny', devour: 'fire', snapped: 'fire', mascara: 'blue', sniff: 'base', yawn: 'pale' };
export const via = { happy: ['sniff', 0.34], love: ['foodgasp', 0.6], angry: ['ok', 0.5], sad: ['ok', 0.4], smug: ['ok', 0.24] };
export const idles = { neutral: ['ok', 'look', 'sniff', '!note', 'blow', 'yawn'], happy: ['blow', 'look', 'foodgasp'], angry: ['snapped', 'ok', 'look'], sad: ['mascara', 'ok'], smug: ['ok', 'look', 'yawn', '!note', 'blow'], love: ['foodgasp', 'devour', 'blow'], shocked: ['ok', 'sniff'], tipsy: ['blow', 'yawn'] };
export const bits = { note: [[0, 'sniff'], [0.8, 'foodgasp'], [1.7, 'ok'], [3.2, '.']] }; // it was delicious. Nobody saw that
export const poked = { nose: 'sniff', eye: 'snapped', mouth: 'devour', cheek: 'look', hair: 'snapped', body: 'look', grab: 'shocked', release: 'ok' };
