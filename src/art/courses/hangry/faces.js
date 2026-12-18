// HANGRY'S FACES. Two states, and the joke is the swap: before the bite, every angle hard, blue sparks, the plait bristling;
// after it, everything soft, dimples, crumbs, pink cheeks. Six foot five either way.
// Extra springs: pins (rolling pins crossed behind her neck), spark, sand (1 a sandwich, 2 bitten), box (the empty lunchbox), crumb, icing, undone, twitch, flex, flexL.
import { faceSet } from '../../cast/kit/pose.js';

const UPL = [-150, -400, 0.7, 'fist', 0, 130, -40], UPR = [150, -400, -0.7, 'fist', 0, 130, -40], SAND = [120, 150, -0.2, 'hold', 1, 120, 60];
const rest = { eo: [0.62, 0.62], low: 0.9, bh: [-0.1, -0.1], bA: [0.2, 0.2], bc: 0.35, pu: 1, gx: 0, gy: -0.15, mw: 1, mc: 0.35, ms: 0.5, lp: 1, turn: 0.18, ha: -0.04, hy: -6, nod: -0.12, bl: 0.2, pins: 1, spark: 0, sand: 0, box: 0, crumb: 0, icing: 0, undone: 0, twitch: 0, flex: 0, flexL: 0, hl: UPL, hr: UPR };
const F = {
  neutral: {}, // looking at a clock that is behind us
  happy: { eo: [0, 0], low: 1.9, bh: [0.6, 0.7], bA: -0.4, bc: 0.8, mw: 1.15, mo: 0.15, mc: 1.5, ms: 0.2, cheek: 0.5, bl: 1.3, crumb: 1, pins: 0, sand: 2, ha: 0.1, nod: 0.1, sh: 10, hl: [-170, 160, 2.6, 'fist', 0, 100, 30], hr: SAND }, // after the bite
  angry: { eo: [0.7, 0.7], low: 1.25, bh: [-0.9, -0.9], bA: [1.2, 1.2], bc: 0.2, pu: 0.55, mw: 1.12, mo: 0.48, mc: -0.5, gr: 1, te: 1, jaw: 0.22, nod: -0.2, spark: 1, vein: 1, hair: 1, sh: 14, shake: 0.06, flex: 0.6, flexL: 0.6 }, // before the bite. Attractive and alarming
  sad: { eo: [0.5, 0.5], low: 0.6, bh: [0.4, 0.4], bA: [-0.8, -0.8], bc: 0.6, gy: 0.9, gx: -0.1, mw: 0.8, mc: -0.7, ms: 0, ha: 0.1, nod: 0.45, hy: 14, sh: -16, pins: 0, box: 1, tear: 0.4, hl: [-46, 120, 0.4, 'hold', 0, 110, 60], hr: [56, 120, -0.4, 'hold', 0, 110, 60] }, // very large person, very small box
  shocked: { eo: [1.15, 1.15], es: 1.06, bh: [1, 1.1], bA: 0, pu: 0.5, mw: 0.85, mo: 0, mc: -0.1, ms: 0, cheek: 1, crumb: 1, sand: 2, pins: 0, sq: 0.06, hy: -12, sh: 12, hl: [-170, 160, 2.6, 'fist', 0, 100, 30], hr: [140, 120, -0.2, 'hold', 1, 120, 60] }, // mid-chew, stopped
  smug: { eo: [0.42, 0.56], low: 1.2, bh: [-0.4, 1.4], bA: [0.4, -0.3], bc: 0.8, mc: 0.9, ms: 1.1, turn: 0.3, ha: -0.12, gx: -0.6, flex: 2, hr: [230, -200, -0.4, 'fist', 0, 50, 130] }, // one brow, one biceps
  tipsy: { eo: [1.05, 1.05], es: 1.06, star: 1, low: 1, bh: [0.9, 1], mw: 1.25, mo: 0.5, mc: 1.4, te: 1, icing: 1, undone: 1, ha: 0.12, hx: 10, bl: 1, shake: 0.1, sh: 8 }, // sugar rush
  love: { eo: [0.7, 0.7], low: 1.3, bh: [0.6, 0.6], bA: -0.6, mw: 1, mo: 0.1, mc: 1.1, ms: 0.2, bl: 1.4, lean: 0.25, gx: 0, gy: 0, turn: 0.1, pins: 0, sand: 2, hl: [-170, 160, 2.6, 'fist', 0, 100, 30], hr: [190, 60, -0.1, 'hold', 0, 80, 40] }, // she offers us half the sandwich. The bigger half
  // ---- the extremes
  chomp: { eo: [0, 0], low: 1.6, bh: [0.4, 0.4], mw: 1.4, mo: 2.2, mq: 2.6, jaw: 0.7, te: 1.2, mc: 0.4, sq: 0.08, hy: -10, nod: -0.3, pins: 0, sand: 1, sh: 14, hl: [-170, 160, 2.6, 'fist', 0, 100, 30], hr: [30, 160, -0.1, 'hold', 1, 130, 60] },
  roar: { eo: [0.9, 0.9], es: 1.1, low: 0.6, bh: [-0.6, -0.6], bA: 1.1, pu: 0.3, mw: 1.6, mo: 2.4, mq: 3, jaw: 1.05, te: 1.3, to: 0.2, spark: 1.6, vein: 1, hair: 1.6, shake: 0.5, sq: 0.12, hy: -18, nod: -0.5, flex: 1.4, flexL: 1.4, sh: 26 },
  flex: { eo: [0.5, 0.5], low: 1.3, bh: [0.5, 0.8], mw: 1.25, mo: 0.4, mc: 1.4, te: 1.1, flex: 2.2, flexL: 2.2, pins: 0, turn: 0.1, ha: -0.06, sh: 20, hl: [-250, -210, 0.4, 'fist', 0, 60, 130], hr: [250, -210, -0.4, 'fist', 0, 60, 130] },
  tick: { eo: [0.5, 0.86], es: [1, 1.08], low: 1.1, bh: [-0.5, 0.6], bA: [0.8, -0.2], pu: 0.4, gx: 0.2, gy: -0.6, mw: 0.8, mc: -0.5, gr: 1, te: 1, mo: 0.18, twitch: 1, vein: 0.7, still: 1, noLook: 1 }, // 11:52
  crumbs: { eo: [0, 0], low: 2, bh: [0.9, 1], bA: -0.6, mw: 1.1, mo: 0.05, mc: 1.6, cheek: 0.4, bl: 1.8, crumb: 1, heart: 1, pins: 0, ha: -0.2, hy: -14, nod: -0.5, sh: 8, hl: [-60, 150, 0.6, 'flat', 0, 90, 60], hr: [60, 150, -0.6, 'flat', 0, 90, 60] },
  drum: { eo: [0.3, 0.3], low: 1.4, bh: [-0.4, -0.4], bA: 0.6, mw: 1.2, mo: 0.6, mc: 0.9, te: 1, gr: 0.5, pins: 2, sh: 10, shake: 0.08, hl: [-200, 60, 0.6, 'fist', 0, 120, 30], hr: [200, 60, -0.6, 'fist', 0, 120, 30] },
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'soft', angry: 'hard', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'sugar', love: 'soft', chomp: 'soft', roar: 'hard', flex: 'base', tick: 'hard', crumbs: 'soft', drum: 'base' };
export const via = { happy: ['chomp', 0.7], angry: ['tick', 0.5], love: ['crumbs', 0.5], 'angry>happy': ['chomp', 0.9], smug: ['flex', 0.6] };
export const idles = { neutral: ['tick', 'drum', 'flex', '!lunch'], happy: ['crumbs', 'chomp'], angry: ['roar', 'tick'], sad: ['tick'], smug: ['flex', 'drum'], love: ['crumbs'], shocked: ['chomp'], tipsy: ['drum', 'roar', 'flex'] };
export const bits = { lunch: [[0, 'tick'], [1.2, 'roar'], [2, 'chomp'], [2.8, 'crumbs'], [4, '.']] }; // the hour before lunch, in four seconds
export const poked = { nose: 'tick', eye: 'roar', mouth: 'chomp', cheek: 'crumbs', hair: 'roar', body: 'flex', grab: 'shocked', release: 'roar' };
