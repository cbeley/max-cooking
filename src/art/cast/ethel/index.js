// ETHEL, table for two: a glamorous grandmother who orders for herself and for Gerald, who is late. The late Gerald. She has the wrong glasses on.
// She moves like a dance hall at the end of the night: a little sway from the hips, a fan that keeps time, and flirting with an empty chair she is entirely right about.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#ffd9c4', skinS: '#eaa492', skinH: '#fff0e6', fold: '#c87a6a', hair: '#ece4ff', hairS: '#bcaee0', hairH: '#ffffff', pin: '#ff4f9a', brow: '#a08ac8', lid: '#c79aff', white: '#fffaf0', iris: '#7a4fd0', irisH: '#d8b8ff', lip: '#e82a5a', lipH: '#ff9ab8', tongue: '#ff6a8a', heart: '#ff1f5e', spot: '#ff6a8a', nail: '#e82a5a', pearl: '#fff8f0', gold: '#ffc83a', goldH: '#fff0a0', frame: '#ff8a1e', lens: '#e6f6ff', cloth: '#b06ae6', clothS: '#7a3cb4', clothH: '#dcb0ff', dress: '#ff7ab8', dressS: '#e0508e', dot: '#fff4fa', fan: '#ff5fa2', fanS: '#d03a7a', fanH: '#ffb0d4', lace: '#fff4fa', bg: '#58b8ff', bg2: '#3a94e8' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#7a1fb4', bg2: '#5a118c' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#f0e6ff', bg2: '#dccaff' },
};
/** A slow sway from the hips, a fan that keeps time, and a nod that agrees with Gerald. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'x') return T + sin(m.t * 1.3) * 8 * a; if (k === 'ca') return T + sin(m.t * 1.3) * 0.04 * a; if (k === 'ha') return T - sin(m.t * 1.3 - 0.5) * 0.05 * a; if (k === 'nod') return T + S.talk * 0.14 * abs(sin(m.t * 5)); if (k === 'flut') return T + S.talk * 0.6; return T; };
export const ethel = character({ who: 'ethel', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 76, sway: 0.8, bounce: 0.4, lift: 4, k: 210, z: 0.44, wind: 0.32, over: 0.28, antic: 0.12, squash: 0.15, blink: [2, 4.5], blinkFor: 0.12, dbl: true, idle: [3, 6], gaze: 7, talk: 0.7 }, head: { y: -262, s: 1.18 }, arm: { x: 116, y: -30, z: 1.04 }, scale: 0.6, seed: 71 });
