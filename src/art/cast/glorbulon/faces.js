// GLORBULON'S FACES. At rest he is the perfect dinner guest: a courteous half smile, the fork held just so, the other hand inviting you to sit.
// Under the manners is a black hole. When he is hungry, delighted or cross, the manners slip and the universe shows.
// Extra springs: glow (how bright the galaxy in his head burns; 2 is a supernova), vortex (0 a mouth, 1 a black hole), mono (0 the monocle is in, 1 it has left), spin (how fast his ring turns).
import { faceSet } from '../kit/pose.js';

const FORK = [286, 110, 0.15, 'hold', 0.3, 40, 90], HOST = [-226, 40, -0.6, 'open', 0, 40, 70];
const rest = { eo: [0.72, 0.72], es: 1, low: 0.85, bh: [0.45, 0.55], bA: [-0.2, -0.2], gx: -0.25, pu: 1, ir: 1, mw: 0.9, mo: 0.05, mc: 0.8, ms: 0.25, te: 0.8, turn: 0.18, ha: -0.04, nod: 0.05, bl: 0.6, glow: 0.7, vortex: 0, mono: 0, spin: 1, hl: HOST, hr: FORK };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: [0.9, 1], bA: -0.3, mw: 1.25, mo: 0.75, mc: 1.7, ha: 0.06, nod: -0.15, sh: 10, bl: 1.3, glow: 1.3, spin: 2, te: 1, hl: [-230, -70, -0.4, 'open', 0.3, 30, 80] },
  angry: { eo: [0.66, 0.66], low: 0.7, bh: [-0.7, -0.6], bA: 1.15, pu: 0.55, gx: 0, mw: 1.2, mo: 0.6, mc: -1.1, gr: 1, te: 1, jaw: 0.3, nod: 0.15, sh: 20, glow: 1.7, spin: 4, vein: 0.9, shake: 0.15, hl: [-210, -50, -0.2, 'fist', 0.3, 40, 90] },
  sad: { eo: [0.7, 0.66], low: 0.5, bh: [0.7, 0.6], bA: -1.1, pu: 1.35, gy: 0.5, mw: 0.7, mc: -1.2, wob: 0.4, ha: 0.12, hy: 18, nod: 0.35, sh: -16, tear: 0.8, glow: 0.2, spin: 0.3, hat: -0.25, hl: [-140, 150, 2.6, 'limp', 0, 20, 20] },
  shocked: { eo: 1.3, es: 1.16, low: 1, bh: 1.7, bA: 0, ir: 0.7, pu: 0.35, gx: 0, mw: 0.8, mo: 1.3, mc: -0.2, jaw: 0.6, sq: 0.1, hy: -20, hair: 1, hat: 1, mono: 1, glow: 1.4, spin: 3, sh: 22, hl: [-70, 80, 0.6, 'open', 0.3, 80, 110] },
  smug: { eo: [0.38, 0.5], low: 1, bh: [0.1, 1.5], bA: [0.3, -0.2], gx: -0.7, mw: 1, mc: 1.3, ms: 1, nod: -0.3, ha: -0.14, hy: -8, turn: 0.32, glow: 1, bl: 0.8, hl: [-196, 30, -0.3, 'ok', 0.3, 40, 80] }, // he twirls the moustache. Of course he does
  tipsy: { eo: [0.7, 0.35], low: 0.8, bh: [1, 0.3], cr: 0.3, mw: 0.95, mo: 0.25, mc: 1.2, wob: 0.5, ha: 0.24, hx: 16, bl: 1.8, pu: 1.3, glow: 1.1, spin: 1.6, hat: 0.3, mono: 0.35 },
  love: { eo: 1.05, es: 1.14, low: 1.1, bh: [0.9, 0.9], bA: -0.8, heart: 1, ir: 1.2, mw: 0.85, mo: 0.15, mc: 1.4, ha: -0.12, hy: 6, bl: 2, nod: -0.1, sh: 10, glow: 1.4, spin: 1.8, hl: [-90, 100, 0.6, 'rest', 0.3, 70, 80] },
  // ---- the extremes
  devour: { lean: 0.25, eo: 1.2, es: 1.15, spiral: 1, bh: [1.2, 1.4], bA: 0.4, mw: 1.6, mo: 2.6, mc: 0.2, te: 0, jaw: 1.4, mq: 2.2, vortex: 1, sq: 0.12, hy: -10, glow: 2, spin: 6, sh: 24, shake: 0.35, hat: 0.6, mono: 0.6, hair: 1.4, hl: [-240, -120, -0.4, 'claw', 0.3, 30, 80], hr: [250, -60, -0.3, 'hold', 0.3, 60, 90] }, // EVERYONE I INVITE TO DINNER BECOMES DINNER
  oops: { eo: [1.1, 1.1], es: 1.1, low: 1, bh: [1.4, 1.2], bA: -0.6, gx: 0.8, gy: -0.3, mw: 0.5, mo: 0.35, mq: 2, mc: -0.3, cheek: 0.6, bl: 2.2, sweat: 1, glow: 0.9, sh: 12, hl: [-6, 140, 0.3, 'open', 1, 80, 110] }, // a hand over the mouth: he nearly ate the guest
  chew: { eo: 0, low: 1.6, bh: [0.8, 0.9], mw: 0.5, mo: 0, mc: 0.9, cheek: 1.6, nod: -0.1, ha: 0.08, bl: 1.4, glow: 1.2, spin: 1.5, wob: 0.3 }, // mm. Moon
  doff: { eo: [0, 0], low: 1.5, bh: [0.8, 0.9], mw: 1, mo: 0.2, mc: 1.4, nod: 0.5, hy: 16, ha: 0.1, hat: 0.85, bl: 0.9, glow: 1, sh: 4, hl: [-34, -236, 0.3, 'pinch', 1, 70, 50] }, // tips the hat. He has a hat to tip; he insists
  nova: { eo: 1.25, es: 1.2, star: 1, ir: 1.2, bh: -0.9, bA: 1.5, mw: 1.5, mo: 1.6, mc: -0.6, gr: 1, te: 1, jaw: 0.8, hy: -14, sq: 0.14, sh: 30, glow: 2.4, spin: 9, shake: 0.6, hat: 0.5, vein: 1, hair: 1.6, hl: [-240, -150, -0.3, 'claw', 0.3, 30, 80] }, // SUPERNOVA, and then an apology
  swoon: { eo: 0, low: 1.7, bh: [1.1, 1.1], bA: -0.8, mw: 0.8, mo: 0.4, mc: 1.6, ha: -0.28, hx: -16, hy: 10, nod: -0.4, heart: 1, bl: 2.4, glow: 1.6, spin: 2.5, hat: 0.4, hl: [-30, -60, 0.5, 'limp', 1, 60, 60] }, // the back of the hand to the brow
  polite: { eo: [0.55, 0.55], low: 1.1, bh: [0.6, 0.7], mw: 0.8, mo: 0, mc: 1, ms: 0.1, nod: 0.3, hy: 8, bl: 0.7, glow: 0.5, still: 1 }, // listening very hard, with excellent posture
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'nova', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', devour: 'void', oops: 'love', chew: 'sunny', doff: 'base', nova: 'nova', swoon: 'love', polite: 'base' };
export const via = { angry: ['nova', 0.45], happy: ['chew', 0.4], shocked: ['oops', 0.3], love: ['swoon', 0.6], sad: ['polite', 0.4], 'angry>neutral': ['oops', 0.5], smug: ['doff', 0.6] };
export const idles = { neutral: ['polite', 'doff', '!snack', 'chew'], happy: ['chew', 'doff', 'swoon'], angry: ['nova', 'devour'], sad: ['polite', 'chew'], smug: ['doff', 'chew'], love: ['swoon', 'doff'], shocked: ['oops', 'devour'], tipsy: ['chew', 'swoon'] };
export const bits = { snack: [[0, 'polite'], [1, 'devour'], [2.1, 'oops'], [3.1, 'chew'], [4.1, '.']] }; // he cannot help it, and he is so sorry
export const poked = { nose: 'oops', eye: 'nova', mouth: 'devour', cheek: 'swoon', hair: 'doff', body: 'oops', grab: 'devour', release: 'oops' };
