// GERALD, the late Gerald: Ethel's husband, a ghost, and a gentleman. "You are late." "I am the late Gerald." He is really there; she has the wrong glasses.
// He floats and wobbles at the edges like heat over a road, more when he is happy, and he is nearly always happy, because she ordered for two.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#eef4ff', skinS: '#b4c4f0', skinH: '#ffffff', fold: '#8fa0d8', glow: '#d8f0ff', stache: '#4a5ab8', hair: '#9aaef0', hairS: '#6a7ed0', hairH: '#e4ecff', white: '#ffffff', iris: '#3f6ae0', irisH: '#a8d8ff', heart: '#ff1f5e', spot: '#ffa0c8', tongue: '#ff8ab0', lip: '#ff8ab0', maw: '#4a3a7a', cloth: '#7cc8ff', clothS: '#4a94e0', clothH: '#d0f0ff', shirt: '#ffffff', button: '#ffffff', check: '#ffffff', checkS: '#ffa6c4', tie: '#3a56d8', gold: '#ffc83a', face: '#fffaf0', bg: '#9a6ae8', bg2: '#7a4ad0' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#d8344e', bg2: '#a81c3a', skinS: '#c8a0d8' }, blue: { bg: '#2f3c8c', bg2: '#22307c', skin: '#dce6ff', glow: '#a8c8ff' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#e6f4ff', bg2: '#c8e4ff' }, night: { bg: '#1a1446', bg2: '#100a30', glow: '#9af0ff', iris: '#4ff0c8' },
};
/** He floats: a slow bob with nothing under it, a lean into every word, and the wobble of a man who is mostly memory. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'y') return T + sin(m.t * 1.4) * 12 * a; if (k === 'hy') return T + sin(m.t * 1.4 - 0.7) * 6 * a; if (k === 'ha') return T + sin(m.t * 0.9) * 0.05 * a; if (k === 'nod') return T + S.talk * 0.16 * abs(sin(m.t * 5)); if (k === 'wav') return T + S.talk * 0.3; return T; };
export const gerald = character({ who: 'gerald', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 72, sway: 0.8, bounce: 0.2, lift: 3, k: 210, z: 0.42, wind: 0.32, over: 0.3, antic: 0.12, squash: 0.16, blink: [2.2, 5], blinkFor: 0.12, idle: [3, 6], gaze: 7, talk: 0.65 }, head: { y: -272, s: 1.12 }, arm: { x: 124, y: -30, z: 1.06 }, scale: 0.6, seed: 83 });
