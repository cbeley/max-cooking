// SAFFRON'S FACES. She judges with her eyelids: half shut is "go on", shut is "I am tasting", and wide open is the end of the world.
import { faceSet } from '../kit/pose.js';

const HIP = [-138, 150, 2.45, 'fist', 0, 92, 30], SPOON = [196, 46, 0.1, 'grip', 0.3, 40, 92], TASTE = [74, 236, -0.5, 'grip', 1, 70, 86];
const rest = { eo: 0.62, low: 0.5, bh: 0.5, bA: -0.1, bc: 1.2, pu: 0.9, ir: 1.1, mw: 0.8, mc: 0.7, ms: 0.35, te: 0.6, turn: 0.22, ha: -0.06, bl: 0.5, spark: 1, hl: HIP, hr: SPOON };
const F = {
  neutral: {},
  happy: { eo: 0.02, low: -1, bh: 0.9, bA: -0.3, mw: 1.1, mo: 0.7, mc: 1.4, ms: 0, te: 1, ha: 0.1, bl: 1, sh: 8 },
  angry: { eo: 0.5, low: 0.9, bh: -0.3, bA: 0.9, pu: 0.6, mw: 0.8, mo: 0.2, mc: -0.6, gr: 1, te: 1, nod: 0.4, vein: 0.6, shake: 0.05, hr: [210, -10, 0.3, 'grip', 0.3, 70, 100] },
  sad: { eo: 0.8, low: 0.4, bh: 0.6, bA: -0.9, pu: 1.3, mw: 0.6, mc: -0.5, ms: 0, tear: 0.7, hy: 10, ha: 0.12, bl: 0.6 },
  shocked: { eo: 1.15, es: 1.08, low: 0.9, bh: 1.3, pu: 0.5, ir: 0.85, mw: 0.6, mo: 1.1, mc: 0, ms: 0, te: 0.4, jaw: 0.3, hy: -8, sh: 16, hair: 0.6, hl: [-60, 74, 0.6, 'flat', 0.3, 90, 120] },
  smug: { eo: [0.3, 0.42], low: 1, bh: [0.2, 1.2], bA: [0.3, -0.2], mw: 0.9, mc: 1, ms: 0.9, ha: -0.16, hy: -10, turn: 0.4, nod: -0.4, gx: -0.6, bl: 0.6 },
  tipsy: { eo: [0.42, 0.25], bh: [0.9, 0.3], mw: 1, mo: 0.2, mc: 1, ms: 0.6, ha: 0.18, bl: 1.3, pu: 1.2 },
  love: { eo: 0.95, es: 1.1, low: 0.95, bh: 0.9, bA: -0.6, heart: 1, ir: 1.2, mw: 0.9, mo: 0.3, mc: 1.2, te: 0.6, ha: 0.1, bl: 1.5, hair: 0.6 },
  // ---- the judging
  taste: { eo: 0.02, low: -0.6, bh: 0.9, bA: -0.4, mw: 0.5, mo: 0.4, mc: 0.3, ms: 0, cheek: 0.4, bl: 1, ha: 0.12, hy: 4, turn: 0.1, hr: TASTE, speed: 1.4 },
  hmm: { eo: 0.3, low: 0.9, bh: [1.2, 0.2], bA: [-0.2, 0.5], gx: 0.7, gy: -0.5, mw: 0.5, mc: 0.1, ms: 0.6, cheek: 0.6, ha: -0.1, hr: TASTE },
  burst: { eo: 1.3, es: 1.22, low: 1, star: 1, ir: 1.3, bh: 1.5, bA: -0.6, mw: 1.35, mo: 1.7, mc: 1.4, te: 1, jaw: 0.5, bl: 1.8, hair: 2.2, hy: -16, sh: 22, sq: 0.06, shake: 0.12, aura: 1, hl: [-250, -150, -0.4, 'open', 0.3, 80, 60], hr: [250, -150, 0.4, 'open', 0.3, 80, 60], prop: 0 },
  verdict: { eo: 0.7, low: 0.7, bh: 0.7, bA: 0.2, mw: 1, mo: 0.5, mc: 1.2, ms: 0.3, te: 1, ha: -0.1, turn: 0.3, bl: 0.9, hl: [-230, 20, -0.9, 'point', 0.3, 80, 40] },
  wink: { eo: [0.7, 0], lowR: -1.4, bh: [1, -0.2], mw: 1, mo: 0.2, mc: 1.2, ms: 0.8, te: 1, ha: 0.14, bl: 1 },
};
const X = { spark: 0 };
export const { base, faces } = faceSet({ ...X, ...rest }, F);
for (const k in F) for (const f of ['speed']) if (F[k][f]) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'base', angry: 'base', sad: 'cool', shocked: 'base', smug: 'base', tipsy: 'love', love: 'love', taste: 'base', hmm: 'base', burst: 'burst', verdict: 'base', wink: 'love' };
export const via = { burst: ['taste', 0.5] };
export const idles = { neutral: ['smug', 'wink', 'hmm'], happy: ['wink', 'verdict'], smug: ['wink', 'hmm'], love: ['wink'], angry: ['hmm'], sad: ['hmm'], shocked: ['hmm'], tipsy: ['wink'] };
export const bits = { judge: [[0, 'taste'], [0.9, 'hmm'], [1.4, 'burst'], [3, '.']] };
export const poked = { nose: 'smug', eye: 'wink', mouth: 'taste', cheek: 'happy', hair: 'shocked', body: 'verdict', grab: 'shocked', release: 'smug' };
