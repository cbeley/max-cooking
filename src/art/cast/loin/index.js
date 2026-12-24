// SIR LOIN, knight of the Gravy Quest: has sought the Sacred Gravy Boat for nine years. It has been in the diner the whole time. Encora drinks from it in front of him.
// He stands like a statue of himself: chest out, chin up, a slow heroic sway, and a plume that does all his worrying for him.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#ffcfa4', skinS: '#e89a74', skinH: '#ffeedd', fold: '#c0684a', hair: '#ffcc2e', hairH: '#fff0a0', brow: '#d89a1a', white: '#fffaf0', iris: '#2f86e0', irisH: '#a5ecff', heart: '#ff1f5e', spot: '#ff7a6a', tongue: '#ff6a8a', lip: '#e8506a', steel: '#c8d2ea', steelS: '#8290bc', steelH: '#ffffff', mail: '#9aa4c4', mailS: '#6a74a0', plume: '#ff3a4a', plumeS: '#c81f3a', tab: '#e8343c', tab2: '#ffbf2e', tabS: '#a81a32', gold: '#ffc83a', glare: '#ffe07a', silver: '#eef2fa', gravy: '#a8561e', gravyH: '#e8984a', bg: '#3aa0ff', bg2: '#2a80e0' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#b01f2a', bg2: '#801020', glare: '#ff4a2a' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#e6f0ff', bg2: '#c8dcff' },
};
/** Heroic: chest out on every breath, chin up, and a nod on every word as if it were a vow. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'sh') return T + abs(sin(m.t * 1.2)) * 8 * a; if (k === 'nod') return T + S.talk * 0.18 * abs(sin(m.t * 4)); if (k === 'ry') return T - S.talk * 12 * abs(sin(m.t * 4)); if (k === 'ca') return T + sin(m.t * 0.8) * 0.03 * a; return T; };
export const loin = character({ who: 'loin', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 70, sway: 0.6, bounce: 0.4, lift: 4, k: 230, z: 0.42, wind: 0.36, over: 0.32, antic: 0.13, squash: 0.16, blink: [2.4, 5], blinkFor: 0.1, idle: [3, 6], gaze: 7, talk: 0.75 }, head: { y: -262, s: 1.06 }, arm: { x: 150, y: -40, z: 1.2 }, scale: 0.6, seed: 103 });
