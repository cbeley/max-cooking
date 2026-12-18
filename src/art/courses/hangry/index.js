// HANGRY, GODDESS OF THE HOUR BEFORE LUNCH: the starter, and drums. Sells sandwiches in Inferno.
// She moves like a drummer between songs: weight on the beat, shoulders that roll, and a jaw that goes forward at 11:52.
import { character } from '../../cast/kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#f2c592', skinS: '#c88a58', skinH: '#fff0d2', fold: '#a8663a', blush: '#ff7a8a', hair: '#f2c45e', hairS: '#c88a2a', hairH: '#fff2a8', roots: '#5a3a1a', crust: '#b8661e', seed: '#fff8e6', brow: '#3a2416', lid: '#d89a6a', white: '#fffaf0', iris: '#3a2416', irisH: '#9a6a3a', lip: '#d07a68', lipH: '#ffd86a', tongue: '#e0606a', heart: '#ff4a6a',
    shirt: '#fffaf0', shirtS: '#d8cce0', cobalt: '#1f6fd6', cobaltS: '#12428a', cobaltH: '#6aaaff', gold: '#ffc83a', goldH: '#fff0a0', steel: '#d4dde8', steelS: '#7a8aa0', steelH: '#ffffff', wood: '#e8a860', woodH: '#ffd8a0', lunch: '#ff8ac0', lunchS: '#d05a90',
    spark: '#4ac0ff', icing: '#ffffff', bread: '#f0c070', breadH: '#fff0c0', lettuce: '#6ad04a', tomato: '#ff4a3a', bg: '#1f6fd6', bg2: '#1554aa' },
  hard: { skinS: '#a86a3e', fold: '#7a4220', hairH: '#ffe07a', bg: '#0e2a6a', bg2: '#081a48', cobaltH: '#4a8ae8' },
  soft: { skinS: '#e0a878', blush: '#ff6a8a', bg: '#ffb0c8', bg2: '#ff90b0' },
  sugar: { bg: '#ff70d0', bg2: '#ff40b8', iris: '#ff3a9a' },
  blue: { bg: '#3a4ab8', bg2: '#2a3490' },
  pale: { bg: '#f0e8ff', bg2: '#dcd0ff' },
};
/** On the beat, and the eye that twitches at 11:52. */
const tune = (k, T, m, S) => { const v = S.v; if (k === 'eoR') return T + v.twitch * 0.25 * (sin(m.t * 31) > 0.6 ? -1 : 0); if (k === 'sh') return T + (1 - m.bounce) * 4 * m.B; if (k === 'ha') return T - m.sway * 0.02 * m.A; return T; };
export const hangry = character({ who: 'hangry', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 92, sway: 0.7, bounce: 0.8, lift: 5, k: 280, z: 0.4, wind: 0.4, over: 0.32, antic: 0.1, squash: 0.18, blink: [2, 4.5], blinkFor: 0.08, idle: [2.6, 5], talk: 0.7 }, head: { y: -340, s: 0.98 }, arm: { x: 200, y: -40, z: 1.14 }, scale: 0.55, bust: 270, seed: 53 });
