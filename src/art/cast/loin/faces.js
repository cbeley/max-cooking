// SIR LOIN'S FACES. Knight of the Gravy Quest: nine years seeking the Sacred Gravy Boat, which has been in the diner the whole time. Gallant, golden, a bit dim, entirely sincere.
// Extra springs: visor (0 up, 1 slammed down), flex (the arm he is proud of).
import { faceSet } from '../kit/pose.js';

const LADLE = [200, 20, 0.15, 'grip', 0.3, 40, 90], HIP = [-170, 120, 2.6, 'fist', 0, 70, 40];
const rest = { eo: [0.82, 0.82], es: 1, low: 0.9, bh: [0.5, 0.6], bA: [0.1, 0.1], gx: 0.3, pu: 1, ir: 1, mw: 1, mo: 0.05, mc: 1, ms: 0.3, te: 1, turn: 0.22, ha: -0.04, nod: -0.1, bl: 0.6, visor: 0, flex: 0, hl: HIP, hr: LADLE };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.3, mw: 1.3, mo: 0.7, mc: 1.8, ha: 0.06, nod: -0.25, sh: 12, bl: 1.2, hl: [-210, -80, -0.3, 'thumb', 0.3, 30, 80] },
  angry: { eo: [0.6, 0.6], bh: [-0.7, -0.6], bA: 1.2, pu: 0.55, gx: 0, mw: 1.2, mo: 0.5, mc: -1, gr: 1, jaw: 0.2, nod: 0.15, sh: 20, visor: 1, vein: 0.8, hr: [170, -120, 0.4, 'grip', 0.3, 40, 90] }, // visor down, ladle up: have at thee
  sad: { eo: [0.72, 0.68], low: 0.5, bh: [0.7, 0.6], bA: -1.1, pu: 1.4, gy: 0.5, mw: 0.8, mc: -1.2, wob: 0.6, ha: 0.12, hy: 18, nod: 0.4, sh: -20, tear: 1, hair: -0.8, hr: [170, 140, 0.9, 'grip', 0, 40, 60] },
  shocked: { eo: 1.3, es: 1.15, bh: 1.7, ir: 0.7, pu: 0.4, gx: 0, mw: 0.8, mo: 1.2, mc: -0.2, jaw: 0.5, sq: 0.1, hy: -20, hair: 1.4, sh: 24, visor: -0.3, hl: [-210, -90, -0.2, 'open', 0.3, 40, 90] },
  smug: { eo: [0.45, 0.55], low: 1, bh: [0.2, 1.3], bA: [0.3, -0.2], gx: 0.8, mw: 1.1, mc: 1.4, ms: 1, nod: -0.4, ha: -0.12, hy: -10, turn: 0.34, bl: 0.8, flex: 1, hl: [-200, -100, -0.6, 'fist', 0.3, 20, 140] }, // the arm. He is very proud of the arm
  tipsy: { eo: [0.7, 0.36], low: 0.8, bh: [1, 0.3], cr: 0.3, mw: 1, mo: 0.3, mc: 1.3, wob: 0.5, ha: 0.24, hx: 16, bl: 2, pu: 1.3, visor: 0.4 },
  love: { eo: 1.05, es: 1.14, low: 1.1, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.2, mw: 0.9, mo: 0.2, mc: 1.5, ha: -0.12, hy: 6, bl: 2.2, nod: -0.1, sh: 10, hl: [-60, 170, 0.4, 'rest', 1, 80, 110] },
  // ---- the extremes
  quest: { eo: 1.15, es: 1.15, star: 1, ir: 1.2, bh: [1.3, 1.3], bA: -0.2, mw: 1.3, mo: 0.9, mc: 1.6, te: 1, hy: -16, nod: -0.4, sh: 24, bl: 1, hair: 1, hr: [150, -260, 0.1, 'grip', 0.3, 30, 90], hl: [-200, -30, -0.4, 'fist', 0.3, 30, 80] }, // THE QUEST! (the boat is behind him)
  sniff: { eo: [0.2, 0.2], low: 1.4, bh: [1, 1], gx: -0.8, gy: -0.4, mw: 0.5, mo: 0.3, mq: 2, mc: 0.3, nod: -0.5, hy: -14, ha: -0.2, bl: 1.2, turn: 0.1 }, // gravy. Somewhere. Close
  charge: { lean: 0.35, eo: [0.9, 0.9], bh: [-0.5, -0.5], bA: 1, mw: 1.4, mo: 1.4, mc: 0.4, te: 1, jaw: 0.6, sh: 26, visor: 1, shake: 0.4, hair: 1.6, hr: [230, -40, 1.3, 'grip', 0.3, 30, 80] },
  bow: { lean: 0.45, eo: 0, low: 1.3, bh: [0.6, 0.6], mw: 0.9, mc: 1.2, nod: 0.9, hy: 30, sh: 6, bl: 0.8, hl: [-30, 160, 0.4, 'flat', 1, 80, 110] }, // m'lady
  dim: { eo: [0.9, 0.9], es: 1.05, bh: [1, 0.6], bA: -0.2, gx: 0, gy: -0.6, mw: 0.6, mo: 0.35, mq: 2, mc: 0.1, nod: -0.2, ha: 0.1, still: 1, sweat: 0.4 }, // thinking. It takes a moment
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', quest: 'sunny', sniff: 'base', charge: 'fire', bow: 'base', dim: 'pale' };
export const via = { angry: ['charge', 0.5], happy: ['quest', 0.6], shocked: ['dim', 0.5], love: ['bow', 0.6], sad: ['dim', 0.6], smug: ['quest', 0.5] };
export const idles = { neutral: ['sniff', 'dim', 'quest', '!flex'], happy: ['quest', 'bow'], angry: ['charge'], sad: ['dim', 'sniff'], smug: ['quest', 'sniff'], love: ['bow', 'dim'], shocked: ['dim', 'charge'], tipsy: ['sniff', 'quest'] };
export const bits = { flex: [[0, 'sniff'], [1.4, 'dim'], [2.8, 'smug'], [4.2, '.']] };
export const poked = { nose: 'sniff', eye: 'dim', mouth: 'quest', cheek: 'bow', hair: 'dim', body: 'charge', grab: 'charge', release: 'dim' };
