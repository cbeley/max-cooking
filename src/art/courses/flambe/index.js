// FLAMBE, GODDESS OF SHOWING OFF: dessert, and lead guitar. Lives inside a volcano, pretending to be an oven.
// She moves in two halves: hips and one arm are pure showgirl, bouncing on the beat; the rest of her is trying to take up less room.
import { character } from '../../cast/kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#ffe2cc', skinS: '#f0a890', skinH: '#fff6ee', fold: '#d8806a', blush: '#ff6a7a', freck: '#d8845a', brow: '#c0541a', lid: '#ff8a5a', lidH: '#ffd0a0', white: '#fffaf0', iris: '#e08a1a', irisH: '#ffd060', lip: '#ff3f4a', tongue: '#ff7a8a', heart: '#ff2a5a',
    f1: '#ff6a1f', f2: '#ffb21a', f3: '#fff1a0', ash: '#5a5060', smoke: '#b8b0c0', char: '#3a2a2a', coral: '#ff6f61', coralS: '#d0453c', coralH: '#ffb0a0', gold: '#ffc83a', shorts: '#ff8a1f', shortsS: '#c85a10',
    knit: '#a8a4b0', knitS: '#77727f', knitH: '#d4d0da', red: '#ff2a2a', redH: '#ff9a9a', bg: '#ff6a1f', bg2: '#e04a10' },
  hot: { f1: '#ffd23a', f2: '#fff6c0', f3: '#ffffff', bg: '#ff3a10', bg2: '#c81a08' },
  pilot: { f1: '#2a6aff', f2: '#7ab8ff', f3: '#e0f4ff', bg: '#3a4ab8', bg2: '#2a3490' },
  out: { bg: '#e8e0f0', bg2: '#cfc4dc' },
  stage: { f1: '#ff4a10', f2: '#ffc21a', f3: '#fff6c0', bg: '#ffb21a', bg2: '#ff8a10' },
  rose: { f1: '#ff7aa8', f2: '#ffb0c8', f3: '#ffe6ee', bg: '#ff9cc0', bg2: '#ff7cab' },
};
/** Showgirl hips on the beat; the thrown-up hand shimmies. */
const tune = (k, T, m) => (k === 'x' ? T + m.sway * 12 * m.A : k === 'ca' ? T - m.sway * 0.05 * m.A : k === 'ra' ? T + Math.sin(m.t * 9) * 0.08 * m.A : T);
export const flambe = character({ who: 'flambe', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 112, sway: 0.9, bounce: 0.9, lift: 6, k: 300, z: 0.36, wind: 0.42, over: 0.36, antic: 0.09, squash: 0.2, blink: [1.6, 3.8], blinkFor: 0.07, dbl: true, idle: [2.4, 4.6], talk: 0.75 }, head: { y: -280, s: 1.06 }, arm: { x: 132, y: -30, z: 0.96 }, scale: 0.6, bust: 230, seed: 61 });
