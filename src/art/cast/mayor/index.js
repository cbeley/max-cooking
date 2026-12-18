// MAYOR MITTENS, will sign anything: an orange tabby in a three-piece suit, the chain of office, and the attention span of a cat. Ends the story by reading a law first.
// He moves like a cat pretending to be a mayor: dignified and very still, ears and tail doing all the talking, and then suddenly not still at all.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', fur: '#ff9a3a', furS: '#e0661a', furH: '#ffd0a0', stripe: '#c8500f', ear: '#ffa6b8', muzzle: '#fff6ea', muzzleS: '#e8d2c8', nose: '#ff7f96', whisker: '#fff6ea', white: '#ffffff', iris: '#6ad04a', irisH: '#d8ff7a', heart: '#ff1f5e', spot: '#ff6a6a', tongue: '#ff7a9a', lip: '#ff7a9a', cloth: '#26306e', clothS: '#161c4c', clothH: '#5a68c0', shirt: '#fffaf2', tie: '#e8343c', tieS: '#ffd23e', gold: '#ffc83a', goldS: '#c07a1a', goldH: '#fff0a0', quill: '#ff7ab8', quillS: '#d84a8a', bg: '#43c96a', bg2: '#2aa850' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#6a1fb4', bg2: '#4c118c' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#e6fff0', bg2: '#c8f4d8' },
};
/** Very still, like a cat on a windowsill, except the ears, the tail and a slow blink of trust. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'ears') return T + S.talk * 0.2 + sin(m.t * 0.7) * 0.15 * a; if (k === 'nod') return T + S.talk * 0.12 * abs(sin(m.t * 5)); if (k === 'tail') return T + S.talk * 0.4; return T; };
export const mayor = character({ who: 'mayor', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 60, sway: 0.4, bounce: 0.2, lift: 2, k: 260, z: 0.36, wind: 0.4, over: 0.36, antic: 0.1, squash: 0.2, blink: [2.5, 6], blinkFor: 0.22, idle: [2.6, 5.5], gaze: 9, dart: 0.1, talk: 0.6 }, head: { y: -262, s: 1.08 }, arm: { x: 120, y: -30, z: 1.06 }, scale: 0.6, seed: 113 });
