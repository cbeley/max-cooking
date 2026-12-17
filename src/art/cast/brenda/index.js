// BIG RIG BRENDA, Empress of the All-Day Breakfast: has eaten at a table for one since she was nine. Now she drives everybody, everywhere, in Doris.
// She moves like a lorry with the radio on: a big, slow, happy rock on the beat, shoulders first, and everything she does is twice the size it needs to be.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#f7b383', skinS: '#d98058', skinH: '#ffe0c0', fold: '#b45a3c', bun: '#f2a447', bunS: '#c8711f', bunH: '#ffd08a', seed: '#fff4d8', leaf: '#7fd44a', leafS: '#3f9a2c', brow: '#7a3414', stache: '#8a4522', stacheH: '#c87a42', lid: '#4ac8ff', lidH: '#c8f4ff', white: '#fffaf0', iris: '#2a8a5a', irisH: '#9cf0a0', lip: '#ef1f4a', lipH: '#ff9ab0', tongue: '#ff6a8a', heart: '#ff1f5e', spot: '#ff4a4a', spotH: '#ff9a8a', cloth: '#e8343c', clothS: '#a81a32', clothH: '#ff8a7a', denim: '#3e78d6', denimS: '#284f9c', gold: '#ffc83a', white2: '#fff', mesh: '#2a4fa8', meshS: '#1a3070', yolk: '#ffb514', yolkW: '#fffdf4', coffee: '#6a3418', chinaS: '#d0d8ec', bg: '#ff9a2e', bg2: '#ff7a14' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#6a1fb4', bg2: '#4c118c' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#fdecc8', bg2: '#f5d8a0' },
};
/** A slow rock on the beat, as if the cab were going over cobbles, and a drummer's nod while she talks. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'ca') return T + sin(m.b * Math.PI) * 0.03 * a; if (k === 'sh') return T + abs(sin(m.b * Math.PI)) * 6 * a; if (k === 'nod') return T + S.talk * 0.2 * abs(sin(m.t * 5)); if (k === 'ry') return T - S.talk * 18 * abs(sin(m.t * 5)); return T; };
export const brenda = character({ who: 'brenda', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 92, sway: 0.9, bounce: 0.8, lift: 7, k: 220, z: 0.4, wind: 0.4, over: 0.36, antic: 0.13, squash: 0.2, blink: [2, 4.5], blinkFor: 0.1, idle: [2.6, 5.5], gaze: 8, talk: 0.8 }, head: { y: -262, s: 1.06 }, arm: { x: 160, y: -36, z: 1.3 }, scale: 0.62, bust: 196, seed: 41 });
