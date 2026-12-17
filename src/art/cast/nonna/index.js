// NONNA MAGMA: everybody's nonna. Forty chefs trained, none of them call. Minnie was her best pupil. Short commands; every insult is a blanket.
// She moves like a pot on a low simmer: a slow, warm rock, a hand that is always about to feed you, and a bun that smokes when she is thinking.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#f2bf96', skinS: '#d48a6a', skinH: '#ffe6d0', fold: '#b05a48', hair: '#cfd0dc', hairS: '#8c8ca8', hairH: '#ffffff', lava: '#ff7a1a', lavaS: '#c42a1a', smoke: '#dcd2de', scarf: '#e8263c', scarfS: '#a8132e', scarfH: '#ff9aa8', white: '#fffaf0', iris: '#6a3a1a', irisH: '#d89a5a', heart: '#ff1f5e', spot: '#ff6a6a', lip: '#d8264a', tongue: '#ff6a8a', mole: '#5a2a2a', gold: '#ffc83a', goldH: '#fff6b0', cloth: '#3a2a48', clothS: '#22182e', clothH: '#6a5a86', shawl: '#9c4a5e', apron: '#fffaf0', apronS: '#e0d4e6', lace: '#e0d4e6', sauce: '#e8402a', wood: '#e8b070', woodS: '#b07a40', woodH: '#ffe0b0', flour: '#ffffff', bg: '#2ec4a0', bg2: '#16a084' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#d3150f', bg2: '#4a0a10', lava: '#ffd23a' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#fff0d0', bg2: '#ffdca0' },
};
/** A simmer: slow rock side to side, a little bob while she talks, as if stirring. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'ca') return T + sin(m.b * Math.PI / 2) * 0.03 * a; if (k === 'ha') return T + sin(m.b * Math.PI / 2 + 1) * 0.03 * a + S.talk * 0.04 * sin(m.t * 6); if (k === 'ry') return T - S.talk * 16 * abs(sin(m.t * 3)); return T; };
export const nonna = character({ who: 'nonna', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 70, sway: 0.8, bounce: 0.35, lift: 3, k: 200, z: 0.5, wind: 0.3, over: 0.2, antic: 0.14, squash: 0.12, blink: [2.6, 5.5], blinkFor: 0.14, idle: [3, 6], gaze: 7, talk: 0.6 }, head: { y: -262, s: 1.12 }, arm: { x: 160, y: -36, z: 1.26 }, scale: 0.62, bust: 196, seed: 71 });
