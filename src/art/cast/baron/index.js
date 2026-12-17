// BARON: not a baron. A sleepy velvet butler with tea, a moustache and immaculate manners, who naps with one eye open and has blamed himself for thirty years.
// He moves like a grandfather clock: no bounce, a slow, dignified sway, long blinks, and a nod that drifts down toward sleep and catches itself.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, max } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#f6caa6', skinS: '#dc9a7e', skinH: '#fff0e0', fold: '#b86a5a', hair: '#e4e6f2', hairS: '#9ea2c4', hairH: '#ffffff', lid: '#e8ad92', lidS: '#c98a7a', white: '#fffaf0', iris: '#4a8ad8', irisH: '#b0e0ff', lip: '#d85a6a', heart: '#ff1f5e', spot: '#ff7a8a', cloth: '#2c2f86', clothS: '#191b56', clothH: '#6a74d8', vest: '#f0b430', vestS: '#c07a1a', shirt: '#fffaf2', shirtS: '#d8d0e6', tie: '#1d1236', tieH: '#5a4a86', glove: '#fffaf2', gloveS: '#d8d0e6', gold: '#ffc83a', goldH: '#fff6b0', flower: '#ff3d6a', china: '#ffffff', chinaS: '#cfd8ee', tea: '#b8642a', bg: '#d8344e', bg2: '#a81c3a' },
  sunny: { bg: '#ffcf3a', bg2: '#ffb414' }, fire: { bg: '#5a1a78', bg2: '#42105c', skinS: '#d4807a' }, blue: { bg: '#4a5ec4', bg2: '#35479f' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#f3e6c9', bg2: '#e6d2a8' }, night: { bg: '#20245e', bg2: '#151848', skin: '#e8bfa4', hairH: '#c8d0ff' },
};
/** Dozing: when nobody is speaking his head sinks a little at a time, then catches itself. When he talks he is entirely awake and very slightly offended. */
const tune = (k, T, m, S) => {
  const a = m.amp, q = S.talk > 0.05 ? 0 : 1, sink = ((m.t * 0.11) % 1); if (k === 'nod') return T + q * a * sink * sink * 0.5; if (k === 'hy') return T + q * a * sink * sink * 14; if (k === 'eoL' || k === 'eoR') return T * (1 - q * sink * sink * 0.5);
  if (k === 'ha') return T + m.sway * 0.02 * a; if (k === 'ry') return T - S.talk * 8 * Math.abs(sin(m.t * 4)); return T;
};
export const baron = character({ who: 'baron', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 44, sway: 0.6, bounce: 0.15, lift: 2, k: 150, z: 0.62, wind: 0.22, over: 0.12, antic: 0.2, squash: 0.1, blink: [3, 6.5], blinkFor: 0.26, idle: [3.5, 7], gaze: 5, dart: 0.03, talk: 0.5 }, head: { y: -290, s: 1.2 }, arm: { x: 112, y: -30, z: 1.04 }, scale: 0.66, seed: 31 });
