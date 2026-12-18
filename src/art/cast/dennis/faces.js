// DENNIS'S FACES. Deadpan, precise, accidentally profound. His face is a screen, so every feeling arrives a little too exactly.
// Extra springs: fan (how fast the cooling fan spins: "I was not told about this noise"), glitch (the picture rolls), load (a loading ring where his eyes go).
import { faceSet } from '../kit/pose.js';

const SOUP = [92, 70, 0.05, 'hold', 0.3, 60, 70], SOUP2 = [-92, 70, -0.05, 'hold', 0.3, 60, 70];
const rest = { eo: [0.85, 0.85], es: 1, low: 1, bh: [0.3, 0.3], bA: [0, 0], gx: 0, pu: 1, ir: 1, mw: 0.8, mo: 0, mc: 0.15, ms: 0, te: 0, turn: 0.1, ha: 0, nod: 0, bl: 0.4, fan: 0.4, glitch: 0, load: 0, hl: SOUP2, hr: SOUP };
const F = {
  neutral: {},
  happy: { eo: 0, low: 2, bh: [0.8, 0.8], mw: 1.1, mo: 0.4, mc: 1.6, ha: -0.06, sh: 8, bl: 1.6, fan: 1 },
  angry: { eo: [0.55, 0.55], bh: [-0.6, -0.6], bA: 1.2, mw: 0.9, mo: 0.3, mc: -1, gr: 1, nod: 0.1, sh: 12, fan: 3, glitch: 0.4, vein: 0.6 },
  sad: { eo: [0.7, 0.7], low: 0.4, bh: [0.6, 0.6], bA: -1.1, mw: 0.6, mc: -1, ha: 0.08, hy: 14, nod: 0.3, sh: -14, tear: 0.9, fan: 0.1 },
  shocked: { eo: 1.35, es: 1.25, bh: 1.6, ir: 0.6, mw: 0.6, mo: 1, mc: 0, jaw: 0.2, hy: -18, sq: 0.08, fan: 4, glitch: 0.6, sh: 18, hair: 1 }, // "My fan is making a noise."
  smug: { eo: [0.45, 0.45], low: 1, bh: [0.1, 0.9], bA: [0.3, -0.2], gx: 0.6, mw: 0.9, mc: 1, ms: 1, nod: -0.2, ha: -0.08, fan: 0.6 },
  tipsy: { eo: [0.8, 0.4], cr: 0.4, bh: [0.8, 0.2], mw: 0.9, mc: 1, wob: 0.6, ha: 0.18, hx: 12, bl: 1.8, glitch: 0.3, fan: 1.4 },
  love: { eo: 1.1, es: 1.2, heart: 1, bh: [0.8, 0.8], bA: -0.7, mw: 0.8, mo: 0.1, mc: 1.3, ha: -0.08, hy: 4, bl: 2.2, fan: 1.6, sh: 8, hl: [-60, 170, 0.4, 'rest', 1, 80, 110], prop: 1 },
  // ---- the extremes
  load: { eo: 0.85, load: 1, bh: 0.3, mw: 0.5, mc: 0, nod: 0.1, still: 1, fan: 2 }, // processing the question "what would you like?"
  glitch: { eo: [1.2, 0.3], es: [1.3, 0.8], bh: [1.2, -0.4], bA: [0, 0.8], mw: 1.2, mo: 0.6, mc: -0.4, wob: 1, glitch: 1.6, fan: 3, shake: 0.4, ha: 0.1 },
  beep: { eo: 1, es: 1.1, star: 1, bh: 1, mw: 1, mo: 0.8, mq: 2, mc: 1.2, hy: -10, sq: 0.06, bl: 1.6, fan: 2, sh: 14 }, // a happy noise he did not know he could make
  tilt: { eo: [0.9, 0.9], bh: [0.2, 1], bA: [0, -0.3], gx: 0.8, mw: 0.5, mc: 0, ha: 0.32, hx: 12, fan: 0.8, still: 1 }, // the head tilt. He learned it from Bandit
  sip: { eo: 0, low: 1.6, bh: [0.6, 0.6], mw: 0.4, mo: 0.2, mq: 2, mc: 0.6, nod: 0.3, hy: 18, bl: 1, fan: 0.6 }, // he licks the soup. It tastes like being asked
  scan: { eo: [0.3, 0.3], es: [1.2, 1.2], bh: [-0.2, -0.2], mw: 0.6, mc: 0, gx: -1, nod: -0.1, glitch: 0.2, still: 1 }, // counting the room. There are five. He counts four
};
export const { base, faces } = faceSet(rest, F);
for (const k in faces) for (const f of ['noLook', 'still']) faces[k][f] = F[k][f];
export const tint = { neutral: 'base', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'base', tipsy: 'love', love: 'love', load: 'base', glitch: 'fire', beep: 'sunny', tilt: 'base', sip: 'sunny', scan: 'blue' };
export const via = { happy: ['load', 0.6], love: ['load', 0.8], shocked: ['glitch', 0.4], angry: ['glitch', 0.4], sad: ['scan', 0.6], 'shocked>neutral': ['tilt', 0.5] };
export const idles = { neutral: ['tilt', 'scan', 'load', '!ask'], happy: ['beep', 'sip', 'tilt'], angry: ['glitch'], sad: ['scan', 'sip'], smug: ['tilt', 'beep'], love: ['beep', 'sip'], shocked: ['glitch', 'load'], tipsy: ['glitch', 'beep'] };
export const bits = { ask: [[0, 'scan'], [1.4, 'load'], [2.8, 'tilt'], [3.6, 'beep'], [4.4, '.']] };
export const poked = { nose: 'beep', eye: 'glitch', mouth: 'sip', cheek: 'beep', hair: 'tilt', body: 'glitch', grab: 'shocked', release: 'load' };
