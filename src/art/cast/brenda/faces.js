// BRENDA'S FACES. At rest: a grin wide enough to park in, one brow cocked, the mug up. She has no small expressions.
import { faceSet } from '../kit/pose.js';

const MUG = [214, 20, 0.1, 'hold', 0.3, 50, 90], HIP = [-150, 140, 2.6, 'fist', 0, 100, 30];
const rest = { eo: [0.92, 0.86], es: 1, low: 0.7, bh: [0.3, 0.8], bA: [0, -0.2], gx: -0.15, pu: 1, ir: 1, mw: 1.1, mo: 0.32, mc: 1.2, ms: 0.4, te: 1, turn: 0.22, ha: 0.05, bl: 0.5, hl: HIP, hr: MUG };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [1, 1.1], mw: 1.4, mo: 1, mc: 1.6, ms: 0.1, ha: -0.08, sh: 14, bl: 0.9, hl: [-230, -70, -0.6, 'open', 0.3, 40, 90] },
  angry: { eo: [0.62, 0.6], low: 0.8, bh: [-0.8, -0.7], bA: 1.1, pu: 0.6, gx: 0, mw: 1.1, mo: 0.5, mc: -1.2, gr: 1, mq: 3, cheek: 0.6, sh: 22, vein: 1, nod: 0.4, shake: 0.2, hl: [-170, 60, 2.2, 'fist', 0, 100, 40] },
  sad: { eo: [0.7, 0.7], low: 0.5, bh: [0.6, 0.5], bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.7, mo: 0.15, mc: -1.2, wob: 0.4, ha: 0.14, hy: 18, sh: -20, tear: 0.8, hl: [-140, 168, 2.9, 'limp', 0, 20, 10] }, // the moustache leaks
  shocked: { eo: [1.3, 1.3], es: 1.14, low: 1, bh: [1.6, 1.6], ir: 0.7, pu: 0.45, gx: 0, mw: 0.8, mo: 1.4, mc: -0.2, jaw: 0.6, sq: 0.1, hy: -16, hat: 1, hair: 0.8, sh: 26, hl: [-60, 70, 0.6, 'open', 0.3, 80, 110] },
  smug: { eo: [0.5, 0.6], low: 1, bh: [-0.2, 1.4], bA: [0.3, -0.2], gx: -0.6, mw: 1.1, mo: 0.1, mc: 1.3, ms: 1.2, ha: -0.16, nod: -0.4, hy: -8, turn: 0.36, hl: [-220, -60, -0.2, 'thumb', 0.3, 40, 90] },
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [0.9, 0.3], cr: 0.2, mw: 1.2, mo: 0.4, mc: 1.3, ms: 0.4, wob: 0.4, ha: 0.24, hx: 14, bl: 1.5, pu: 1.3 },
  love: { eo: 1.06, es: 1.12, low: 1.1, bh: 0.9, bA: -0.8, heart: 1, ir: 1.15, mw: 0.9, mo: 0.25, mc: 1.4, ha: -0.14, hy: 8, bl: 1.6, sh: 16, hl: [-40, 100, 0.8, 'cup', 0.3, 80, 120] },
  // ---- the extremes
  honk: { lean: 0.4, eo: 0, low: -0.6, bh: [1.4, 1.5], mw: 1.6, mo: 2.4, mc: 0.6, jaw: 1.2, to: 0.5, te: 1, mq: 2.2, sq: 0.12, hy: -20, hat: 0.8, hair: 1, sh: 30, shake: 0.4, hl: [-210, -110, -0.2, 'fist', 0.3, 40, 90], hr: [210, -110, 0.2, 'fist', 0.3, 40, 90], prop: 0 }, // HONK HONK
  wink: { eo: [0, 1], low: [1.5], bh: [0.2, 1.2], mw: 1.2, mo: 0.3, mc: 1.5, ms: 0.6, ha: -0.18, hy: -6, bl: 1.1, hl: [-60, 40, -1.2, 'point', 1, 80, 110] }, // finger gun, at you
  bawl: { eo: 0, low: 0.4, bh: [1.2, 1.2], bA: -1.4, mw: 1.3, mo: 1.8, mc: -1.5, wob: 1, mq: 2.6, jaw: 0.8, tear: 1.6, hy: 10, sh: -14, shake: 0.4, bl: 1.2, hl: [-140, 168, 2.9, 'limp', 0, 20, 10] }, // a table for one since she was nine
  chug: { eo: 0, low: 1.2, bh: [1, 1.2], mw: 0.6, mo: 0, mc: 0.6, ha: -0.3, nod: -0.7, hy: -14, sh: 10, hr: [60, 60, -0.9, 'hold', 1, 90, 120] },
  hungry: { eo: 1.3, es: 1.2, star: 1, ir: 1.15, bh: 1.5, bA: -0.3, mw: 1.4, mo: 1.2, mc: 1.4, te: 1, to: 0.9, drool: 1, jaw: 0.3, hy: -12, bl: 1.2, sh: 20, hl: [-200, -40, -0.3, 'claw', 0.3, 40, 90] },
  flex: { eo: [0.6, 0.7], low: 1, bh: [-0.2, 1.3], mw: 1.3, mo: 0.4, mc: 1.6, ms: 0.6, gr: 1, ha: 0.1, sh: 24, bl: 0.8, hl: [-160, -100, -0.1, 'fist', 0.3, 100, -40] },
  rage: { eo: 1.3, es: 1.2, spiral: 1, bh: [-1, -1], bA: 1.4, mw: 1.5, mo: 1.4, mc: -1, gr: 1, te: 1, mq: 3, vein: 1, shake: 1, sh: 30, hy: -6, hat: 1.4, hair: 1.4, sweat: 1, hl: [-200, -60, -0.3, 'fist', 0.3, 40, 90], hr: [210, -60, 0.3, 'fist', 0.3, 40, 90], prop: 0 }, // somebody cut her up on the ring road
};
F.wink.low = 1.5;
export const { base, faces } = faceSet(rest, F);
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', honk: 'sunny', wink: 'love', bawl: 'blue', chug: 'base', hungry: 'sunny', flex: 'base', rage: 'fire' };
export const via = { angry: ['rage', 0.3], happy: ['honk', 0.3], sad: ['bawl', 0.5], love: ['wink', 0.4], smug: ['chug', 0.6] };
export const idles = { neutral: ['chug', 'wink', 'flex', '!haul', 'honk'], happy: ['honk', 'flex', 'chug'], angry: ['rage'], sad: ['bawl', 'chug'], smug: ['wink', 'flex', 'chug'], love: ['wink', 'hungry'], shocked: ['honk'], tipsy: ['chug', 'honk'] };
export const bits = { haul: [[0, 'hungry'], [1, 'chug'], [2.2, 'honk'], [3, 'wink'], [4, '.']] };
export const poked = { nose: 'honk', eye: 'wink', mouth: 'hungry', cheek: 'flex', hair: 'rage', body: 'honk', grab: 'shocked', release: 'wink' };
