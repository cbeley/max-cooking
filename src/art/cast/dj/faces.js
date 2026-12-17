// DJ SLURPQUAKE'S FACES. Off stage he is lower case: eyes on the floor, a small smile, fins turned down low. The visor comes down and he is ENORMOUS.
// Extra springs: visor (0 up, 1 down), glow (how hard the fins shine).
import { faceSet } from '../kit/pose.js';

const CUP = [212, 30, 0.1, 'hold', 0.3, 50, 90], SHY = [-40, 150, 0.6, 'neat', 0, 70, 50];
const rest = { eo: [0.82, 0.82], es: 1, low: 0.8, bh: [0.5, 0.6], bA: [-0.5, -0.5], gx: -0.3, gy: 0.45, pu: 1.1, ir: 1, mw: 0.62, mo: 0, mc: 0.6, ms: 0.2, te: 1, turn: 0.18, ha: 0.08, nod: 0.25, bl: 0.9, visor: 0, glow: 0.4, hl: SHY, hr: CUP };
const F = {
  neutral: {},
  happy: { eo: 0, low: 1.9, bh: 0.9, bA: -0.3, gy: 0, mw: 1.1, mo: 0.7, mc: 1.5, ha: -0.06, nod: 0, sh: 12, bl: 1.1, glow: 1, hl: [-220, -60, -0.4, 'open', 0.3, 40, 90] },
  angry: { eo: [0.7, 0.7], low: 0.8, bh: -0.7, bA: 1.1, gy: 0, mw: 1.4, mo: 1.2, mc: -1, gr: 1, te: 1, jaw: 0.6, nod: -0.1, sh: 26, visor: 1, glow: 2, shake: 0.3, vein: 0.8, hl: [-200, -80, -0.3, 'fist', 0.3, 40, 90] },
  sad: { eo: [0.86, 0.86], low: 0.5, bh: 0.6, bA: -1.2, pu: 1.4, gy: 0.6, mw: 0.5, mc: -1, wob: 0.5, ha: 0.14, hy: 20, nod: 0.4, sh: -20, tear: 0.7, glow: 0.1, hair: -1, hl: [-120, 168, 2.9, 'limp', 0, 20, 10] },
  shocked: { eo: 1.3, es: 1.14, low: 1, bh: 1.6, bA: 0, ir: 0.7, pu: 0.4, gx: 0, gy: 0, mw: 0.7, mo: 1.2, mc: -0.2, jaw: 0.6, sq: 0.1, hy: -18, hair: 1, glow: 1.4, sh: 24, visor: 0, hl: [-60, 70, 0.6, 'open', 0.3, 80, 110] },
  smug: { eo: [0.5, 0.6], low: 1, bh: [0.2, 1.2], bA: [0.2, -0.2], gx: -0.6, gy: 0, mw: 1, mc: 1.2, ms: 1, nod: -0.3, ha: -0.12, visor: 0.45, glow: 1, bl: 0.4 },
  tipsy: { eo: [0.7, 0.4], low: 0.8, bh: [0.9, 0.3], cr: 0.2, gy: 0, mw: 0.9, mo: 0.3, mc: 1.1, wob: 0.4, ha: 0.24, hx: 14, bl: 1.6, pu: 1.3, glow: 0.8, visor: 0.25 },
  love: { eo: 1.06, es: 1.14, low: 1.1, bh: 0.9, bA: -0.8, heart: 1, ir: 1.15, gy: 0, mw: 0.7, mo: 0.15, mc: 1.3, ha: -0.12, hy: 8, bl: 1.8, glow: 1.2, sh: 12 },
  // ---- the extremes
  drop: { lean: 0.4, eo: 0.8, bh: -0.4, bA: 0.8, gy: 0, mw: 1.7, mo: 2.4, mc: 0.4, gr: 1, te: 1, jaw: 1.3, to: 0.4, mq: 2.4, hy: -16, sq: 0.12, sh: 30, shake: 0.5, visor: 1, glow: 2, hair: 1.2, hl: [-210, -120, -0.2, 'horns', 0.3, 40, 90], hr: [210, -120, 0.2, 'horns', 0.3, 40, 90], prop: 0 }, // DROP. THE. BASS.
  shy: { eo: [0.5, 0.9], low: 1, bh: [0.9, 0.9], bA: -0.9, gx: 0.6, gy: 0.4, mw: 0.4, mc: 0.6, bl: 2.4, nod: 0.4, hy: 12, glow: 0.6, hl: [-30, 20, 0.2, 'open', 1, 80, 110], hr: [70, 40, -0.3, 'open', 1, 80, 110], prop: 0 }, // peeking through the claws
  mumble: { eo: [0.6, 0.6], low: 0.9, bh: 0.5, bA: -0.7, gx: -0.8, gy: 0.9, noLook: 1, mw: 0.3, mo: 0.08, mc: 0.1, wob: 0.6, nod: 0.6, hy: 18, ha: 0.16, bl: 1.4, glow: 0.2, sh: -10, still: 1 }, // "thank you for coming"
  slurp: { eo: 0, low: 1.4, bh: [0.8, 1], mw: 0.3, mo: 0.4, mq: 2, mc: 0, cheek: -0.6, nod: -0.1, ha: -0.1, bl: 1, glow: 0.8, hr: [100, 120, -0.6, 'hold', 1, 90, 120] },
  bass: { eo: 1.2, es: 1.1, spiral: 1, bh: 1.2, mw: 1.2, mo: 1.2, mc: 0.6, te: 1, jaw: 0.6, wob: 1, shake: 1.2, sh: 20, glow: 2, visor: 0.6, hair: 0.8, sweat: 1 },
  hype: { eo: 1.2, es: 1.2, star: 1, ir: 1.15, bh: 1.4, gy: 0, mw: 1.4, mo: 1.4, mc: 1.6, te: 1, jaw: 0.4, hy: -14, sh: 24, glow: 1.8, visor: 0, bl: 1.2, hl: [-210, -110, -0.2, 'open', 0.3, 40, 90] },
  wave: { eo: [0.8, 0.8], low: 1.1, bh: 0.7, bA: -0.4, gy: 0.2, mw: 0.5, mo: 0.1, mc: 0.9, bl: 1.6, nod: 0.3, glow: 0.6, hl: [-150, 60, -0.1, 'open', 0.3, 60, 60] }, // a very small wave
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'stage', sad: 'blue', shocked: 'pale', smug: 'stage', tipsy: 'love', love: 'love', drop: 'stage', shy: 'love', mumble: 'base', slurp: 'base', bass: 'stage', hype: 'sunny', wave: 'base' };
export const via = { angry: ['bass', 0.3], happy: ['hype', 0.3], love: ['shy', 0.6], smug: ['drop', 0.5], sad: ['mumble', 0.5], 'angry>neutral': ['shy', 0.5] };
export const idles = { neutral: ['mumble', 'slurp', 'wave', '!set', 'shy'], happy: ['hype', 'slurp', 'wave'], angry: ['drop', 'bass'], sad: ['mumble', 'slurp'], smug: ['drop', 'hype'], love: ['shy', 'wave'], shocked: ['bass', 'shy'], tipsy: ['slurp', 'hype'] };
export const bits = { set: [[0, 'mumble'], [1.2, 'drop'], [2.2, 'bass'], [3, 'shy'], [4, '.']] };
export const poked = { nose: 'shy', eye: 'shy', mouth: 'slurp', cheek: 'shy', hair: 'bass', body: 'shy', grab: 'drop', release: 'mumble' };
