// MINNIE'S FACES. The smile is the same smile. That is what is wrong with it. She changes one thing at a time.
import { faceSet } from '../kit/pose.js';

const FOLD = { hl: [-34, 82, 1.42, 'neat', 0.3, 46, 66], hr: [34, 68, -1.26, 'neat', 0.3, 46, 66] };
const rest = { eo: 0.8, low: 0.5, bh: 0.4, bA: -0.2, bc: 1, pu: 0.8, ir: 1, mw: 0.7, mc: 0.85, ms: 0, te: 1, turn: 0, bl: 0.3, spark: 0, ...FOLD };
const F = {
  neutral: {},
  happy: { eo: 0.02, low: -0.9, bh: 0.6, mw: 0.86, mc: 1.15, ha: 0.1, bl: 0.6 },
  angry: { eo: 0.62, low: 0.75, bh: 0.1, bA: 0.12, pu: 0.45, mw: 0.74, mc: 0.75, nod: 0.5, hy: 6, shade: 1, bl: 0.1 },
  sad: { eo: 0.7, low: 0.4, bh: 0.4, bA: -0.6, gy: 0.5, pu: 1.1, mw: 0.56, mc: 0.1, tear: 0.5, hy: 10, ha: -0.06, hair: 0.4, bl: 0.2 },
  shocked: { eo: 1.06, low: 0.3, bh: 0.85, pu: 0.4, mw: 0.4, mc: 0.2, mo: 0.12, te: 0, hy: -8, hair: 0.7, bl: 0.1 },
  smug: { eo: [0.56, 0.64], low: 0.7, bh: [0.3, 0.8], ha: -0.14, turn: 0.3, gx: -0.5, mw: 0.78, mc: 1.15, ms: 0.35 },
  tipsy: { eo: [0.5, 0.36], bh: [0.7, 0.3], ha: 0.14, mw: 0.8, mc: 1.1, ms: 0.5, bl: 0.9, hair: 1, pu: 1.2 },
  love: { eo: 0.98, es: 1.08, low: 0.95, bh: 0.95, bA: -0.75, ir: 1.22, pu: 1.35, spark: 1, mw: 1.06, mo: 0.42, mc: 1.35, te: 1, ha: 0.12, turn: 0.14, bl: 1.6, hair: 1, hy: 2, hl: [-30, 40, 0.7, 'flat', 0.3, 34, 104], hr: [30, 34, -0.7, 'flat', 0.3, 34, 104], prop: 0, speed: 0.7 },
  // ---- the extremes
  stare: { lean: 1.05, eo: 1.1, low: 0.25, bh: 0.4, pu: 0.28, ir: 0.92, still: 1, stare: 1, speed: 0.12, hold: 4.5, hy: -34 }, // walks up to the glass
  wider: { mw: 2.15, mo: 0.6, mc: 1.75, gr: 1, te: 1, mq: 3, eo: 0.86, lean: 0.35, stare: 1, speed: 0.14, hold: 4.5, shade: 0.5 },
  tilt: { ha: 1.05, hx: 46, hy: 34, eo: 0.96, pu: 0.5, stare: 1, speed: 0.2, hold: 3.4 },
  owl: { ha: Math.PI, hy: 26, eo: 1.02, pu: 0.5, mw: 0.8, mc: 1, stare: 1, speed: 0.22, hold: 3.6 }, // the body has not been told
  hush: { eo: 0.9, low: 0.6, pu: 0.5, lean: 0.3, mw: 0.42, mc: 0.5, hr: [4, 136, -0.04, 'point', 1, 80, 60], hl: [-30, 84, 1.42, 'neat', 0.3, 46, 66], stare: 1, speed: 0.5, hold: 2.4 },
  crack: { eo: [0.8, 1.5], es: [1, 1.5], pu: 0.3, ir: 0.85, bh: [0.4, 1.4], mw: 0.95, mo: 0.3, mc: 1.1, gr: 1, mq: 3, lean: 0.3, shake: 0.18, hair: 1, hold: 2 },
  lights: { glow: 1, shade: 1.6, eo: 1, mw: 1.5, mo: 0.34, mc: 1.5, gr: 1, mq: 3, lean: 0.5, nod: 0.6, stare: 1, speed: 0.2, hold: 3.6 },
  scream: { eo: 0.8, mw: 0.8, mo: 2.7, mc: 0, te: 0.6, jaw: 1.6, mq: 2.4, stare: 1, speed: 0.3, hold: 2.6 }, // without a sound, and without it reaching the eyes
  taste: { eo: 1, low: 0.4, gx: 0.9, gy: -0.6, bh: [0.9, 0.5], mw: 0.42, mc: -0.3, ms: 0.5, cheek: 0.9, bl: 1, pu: 1.2, hair: 0.5, hold: 2, hr: [56, 128, -0.5, 'pinch', 1, 60, 80] },
  seconds: { eo: 1.3, es: 1.2, low: 1, star: 1, ir: 1.5, spark: 1, bh: 1.3, bA: -0.5, mw: 1.35, mo: 1.4, mc: 1.5, te: 1, mq: 2.2, jaw: 0.4, drool: 1, bl: 1.6, hair: 2, hy: -12, sh: 16, prop: 0, hl: [-112, 60, 0.2, 'fist', 0.3, 40, 70], hr: [112, 60, -0.2, 'fist', 0.3, 40, 70] }, // thirty years of appetite
  real: { eo: 0.02, low: -1, bh: 1, bA: -0.4, mw: 1.35, mo: 1.2, mc: 1.5, te: 1, jaw: 0.3, bl: 1.6, hair: 1.4, ha: 0.16, nod: -0.4, hy: -8, prop: 0, hl: [-34, 46, 0.8, 'flat', 0.3, 34, 104] },
};
const X = { shade: 0, glow: 0, spark: 0 }; export const { base, faces } = faceSet({ ...X, ...rest }, F);
for (const k in F) for (const f of ['still', 'stare', 'speed', 'hold']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'base', angry: 'cold', sad: 'base', shocked: 'base', smug: 'base', tipsy: 'base', love: 'love', stare: 'base', wider: 'cold', tilt: 'base', owl: 'base', hush: 'base', crack: 'cold', lights: 'dark', scream: 'dark', taste: 'base', seconds: 'love', real: 'love' };
export const via = {};
export const idles = { neutral: ['tilt', 'stare', 'wider', 'hush', 'owl', 'happy'], happy: ['wider', 'tilt', 'stare'], angry: ['lights', 'crack', 'stare'], sad: ['shocked', 'taste'], shocked: ['crack', 'taste'], smug: ['stare', 'tilt', 'owl'], love: ['real', 'seconds'], tipsy: ['real', 'tilt'] };
export const bits = { boo: [[0, 'stare'], [2.6, 'wider'], [5, 'neutral'], [6, '.']] };
export const poked = { nose: 'stare', eye: 'crack', mouth: 'wider', cheek: 'tilt', hair: 'crack', body: 'stare', grab: 'shocked', release: 'owl' };
