// MAX, 19: all gas. Hair on fire in colour if not in fact, a grin wider than his plans, and a hat that arrives a moment after he does.
// He never stands still: double time, big overshoots, hands that join in with every sentence. He goes quiet only when it matters.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#ffd0a0', skinS: '#f59a68', skinH: '#ffe9cf', fold: '#c9603c', hair: '#ff7a1a', hairD: '#d9430f', hairM: '#ffa02e', hairH: '#ffe05a', brow: '#b8380c', lip: '#e8365a', gold: '#ffc82e', white: '#fffaf0', iris: '#12a86a', irisH: '#a6f05a', cloth: '#f0262e', clothS: '#a80f2c', clothH: '#ff7a68', trim: '#fffaf0', trimS: '#c9b6dc', spot: '#ff5a3c', steel: '#d3def0', steelS: '#8391b8', bg: '#18a8e0', bg2: '#0d86c4' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#6a1fb4', bg2: '#4c118c', spot: '#ff2e2e', skinS: '#f07a4a' }, blue: { bg: '#4a5ec4', bg2: '#35479f', hair: '#d96a3a', hairD: '#a03c2c', hairM: '#ec8f52', hairH: '#ffc98a', skinS: '#e69a86' }, love: { bg: '#ff9cc0', bg2: '#ff7cab' }, pale: { bg: '#c9f0dc', bg2: '#a0dfc2', skin: '#fff0da', skinS: '#f0bfa0' }, max: { bg: '#ff3d2e', bg2: '#ff6a1c', skinS: '#ff8a3c', hairH: '#fff08a', iris: '#ff8a1f', irisH: '#fff08a' },
};
/** Springs on springs: a hop on every beat, a shuffle between, and his hands talk when he does. */
const tune = (k, T, m, S) => {
  const a = m.amp; if (k === 'ha') return T + sin(m.b * Math.PI) * 0.035 * a + S.talk * 0.06 * sin(m.t * 13); if (k === 'x') return T + sin(m.b * Math.PI) * 5 * a; if (k === 'ry') return T - abs(sin(m.b * Math.PI)) * 12 * a - S.talk * 26 * abs(sin(m.t * 6)); if (k === 'ra') return T + sin(m.b * Math.PI) * 0.07 * a; if (k === 'ly') return T - S.talk * 20 * abs(sin(m.t * 6 + 1)); return T;
};
export const max = character({ who: 'max', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 126, sway: 1.15, bounce: 1.5, lift: 11, k: 330, z: 0.3, wind: 0.36, over: 0.42, antic: 0.08, squash: 0.2, blink: [0.9, 2.6], blinkFor: 0.07, dbl: true, dart: 0.16, idle: [1.6, 3.6], gaze: 13, talk: 0.8 }, head: { y: -286, s: 1.08 }, arm: { x: 104, y: -30, z: 1.16 }, scale: 0.68, seed: 19 });
