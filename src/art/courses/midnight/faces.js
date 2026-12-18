// MIDNIGHT'S FACES. She makes you feel that it is late, that she is glad it is you, and that there is cake.
// Extra springs: beck (two fingers that say come here), zz (asleep), smear (lipstick, slightly wrong), glow (the fridge light in her eyes).
import { faceSet } from '../../cast/kit/pose.js';

const BAG = [-150, 150, 2.55, 'hold', 0, 96, 30], BECKON = [206, -40, -0.25, 'up2', 0, 70, 100];
const rest = { eo: [0.42, 0.4], low: 1.05, bh: [0.15, 0.35], bA: [-0.1, -0.15], bc: 1.1, pu: 1.25, ir: 1.04, gy: -0.45, gx: -0.1, nod: 0.3, ha: -0.08, turn: 0.22, mw: 0.95, mc: 0.55, ms: 0.25, lp: 1.25, bl: 0.4, ca: -0.04, beck: 0.35, zz: 0, smear: 0, glow: 0, hl: BAG, hr: BECKON };
const F = {
  neutral: {},
  happy: { eo: [0.06, 0.06], low: 1.9, bh: [0.7, 0.8], bA: -0.3, mw: 1.15, mo: 0.4, mc: 1.5, ms: 0.1, te: 0.9, ha: 0.06, nod: 0, gy: 0, bl: 1.1, sh: 8, beck: 0, cheek: 0.25 },
  angry: { eo: [1.04, 1.04], es: 1.02, low: 0.9, bh: [0, 0], bA: 0, bc: 0.8, pu: 0.42, ir: 0.9, gx: 0, gy: 0, mw: 0.9, mc: 0.12, ms: 0, nod: 0.1, ha: 0, turn: 0.12, lean: 0.22, bl: 0, beck: 0, still: 1, noLook: 1 }, // no frown at all. That is the frightening part
  sad: { eo: [0.38, 0.36], low: 0.8, bh: [0.4, 0.45], bA: [-0.7, -0.7], gx: -0.9, gy: 0.9, mw: 0.8, mc: -0.4, ms: 0, ha: 0.12, hy: 12, nod: 0.5, turn: 0.05, sh: -8, bl: 0.2, beck: 0, hr: [120, 150, -0.9, 'rest', 0, 40, 60] },
  shocked: { eo: [0.16, 0.24], low: 1.6, bh: [0.9, 1.1], bA: [-0.2, 0.3], pu: 0.6, mw: 0.75, mo: 0.55, mc: -0.3, ms: -0.3, te: 0.8, jaw: 0.15, sq: 0.06, hy: -8, ha: -0.1, nod: -0.1, gy: 0, sh: 16, smear: 1, beck: 0, hr: [94, -78, -1.35, 'flat', 1, 90, 130] }, // full daylight. Somebody turned the big light on
  smug: { eo: [0.3, 0.5], low: 1.1, bh: [-0.2, 1.3], bA: [0.3, -0.2], bc: 1.4, mw: 0.9, mc: 0.9, ms: 0.9, mo: 0.1, to: 1.6, ha: -0.12, turn: 0.32, gx: 0.5, gy: -0.2, bl: 0.6, beck: 0, hr: [82, 150, -0.12, 'point', 1, 130, 40] }, // licking a bit of cheese off a glove
  tipsy: { eo: [0.14, 0.1], low: 1.2, bh: [0.5, 0.3], bA: -0.3, mw: 0.9, mo: 0.12, mc: 0.9, ms: 0.3, ha: 0.46, hx: 40, hy: 34, turn: 0.3, nod: 0.2, bl: 0.9, zz: 1, beck: 0, sh: 10, hr: [176, 60, -0.4, 'limp', 0, 60, 80] }, // cheek on her own shoulder
  love: { eo: [0.8, 0.78], low: 1.05, bh: [0.5, 0.55], bA: -0.6, pu: 1.6, ir: 1.14, gx: 0, gy: 0, nod: 0, ha: -0.04, turn: 0.12, mw: 0.9, mo: 0.08, mc: 1, lp: 1.35, bl: 1.3, beck: 0, hr: [150, 40, -0.3, 'rest', 0, 60, 100] },
  // ---- the extremes
  beckon: { lean: 0.42, eo: [0.3, 0.28], low: 1.15, gy: -0.7, nod: 0.36, ha: -0.14, mc: 0.75, ms: 0.7, lp: 1.45, bl: 0.9, beck: 1, hr: [146, 120, -0.2, 'up2', 1, 70, 100] },
  nom: { eo: 0, low: 2, bh: [0.8, 0.9], bA: -0.4, mw: 0.7, mo: 0, mc: 1.1, cheek: 0.9, ha: 0.1, nod: 0.05, gy: 0, bl: 1.2, beck: 0, sh: 6, hr: [64, 156, -0.1, 'pinch', 1, 130, 40] },
  yawn: { eo: 0, low: -1, bh: [1, 1.1], bA: -0.2, mw: 1.15, mo: 2.1, mq: 2.4, jaw: 0.75, te: 0.4, hy: -16, nod: -0.45, ha: -0.18, sq: 0.1, gy: 0, sh: 14, beck: 0, hr: [168, 150, -0.6, 'flat', 1, 90, 120] },
  glare: { eo: [1.22, 1.22], es: 1.1, low: 0.9, bh: [-0.2, -0.2], bA: 0.2, pu: 0.2, ir: 0.8, glow: 1, gx: 0, gy: 0, mw: 0.9, mc: 0, lean: 0.62, nod: 0, ha: 0, turn: 0.04, bl: 0, beck: 0, shake: 0.06, still: 1, noLook: 1 },
  drowse: { eo: 0, low: 1.2, bh: [0.4, 0.4], mw: 0.8, mo: 0.2, mc: 0.6, ha: 0.24, hy: 30, nod: 0.6, gy: 0.6, zz: 1, bl: 0.6, beck: 0, sh: -6, still: 1 },
  wink: { eo: [0.5, 0], lowR: -1.2, bh: [0.7, -0.2], mc: 1.1, ms: 0.8, mo: 0.06, ha: -0.1, turn: 0.28, bl: 0.8, beck: 1 },
};
export const { base, faces } = faceSet(rest, F);
for (const k in F) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'dark', sad: 'blue', shocked: 'day', smug: 'base', tipsy: 'base', love: 'love', beckon: 'base', nom: 'sunny', yawn: 'base', glare: 'cold', drowse: 'blue', wink: 'base' };
export const via = { angry: ['glare', 0.5], happy: ['nom', 0.6], love: ['beckon', 0.6], tipsy: ['yawn', 0.9], 'shocked>neutral': ['yawn', 0.7] };
export const idles = { neutral: ['beckon', '!snack', 'wink', 'yawn', '!doze'], happy: ['nom', 'wink'], angry: ['glare'], sad: ['drowse'], smug: ['!snack', 'wink'], love: ['beckon', 'wink'], tipsy: ['drowse', 'yawn'] };
export const bits = { snack: [[0, 'nom'], [1.3, 'smug'], [2.6, '.']], doze: [[0, 'drowse'], [1.8, (S) => { S.d.hy -= 400; S.d.y -= 200; }], [1.85, 'shocked'], [2.4, 'beckon'], [3.4, '.']] }; // she nods off, jerks awake, and pretends she was beckoning all along
export const poked = { nose: 'wink', eye: 'glare', mouth: 'nom', cheek: 'beckon', hair: 'smug', body: 'yawn', grab: 'shocked', release: 'glare' };
/** The letters on the magnets in her hair. She has no idea. */
export const SPELL = { neutral: 'HM', happy: 'YAY', angry: 'NO', sad: 'OH', shocked: 'EEK', smug: 'HA', tipsy: 'ZZZ', love: 'U', beckon: 'HI', nom: 'NOM', yawn: 'ZZZ', glare: 'NO', drowse: 'ZZZ', wink: 'HI' };
