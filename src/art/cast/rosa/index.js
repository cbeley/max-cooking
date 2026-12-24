// ROSA: Max's aunt, once La Cuchara, masked wrestler. Arms like bread ovens, eyes like a closing argument, and a wooden spoon.
// She moves like a heavyweight: slow weight from side to side, a big wind-up, and then she lands and stays landed.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { LOCKS } from './hair.js';
import { figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#c9773f', skinS: '#9c4a2c', skinH: '#eda864', fold: '#7c3424', hair: '#33123f', hairD: '#1f0a2b', hairM: '#63246f', hairH: '#d4488f', lip: '#d4163f', gold: '#ffc233', rose: '#ff3d7f', white: '#fff6e8', iris: '#6b2a14', irisH: '#ff9a3c', lid: '#8a1f6a', lidH: '#ff6fa0', cloth: '#0fa08f', clothS: '#08685f', clothH: '#4fdcc0', trim: '#fff3df', spot: '#ff3d2e', wood: '#e0a05a', woodS: '#a8642f', bg: '#ff7a2b', bg2: '#e85a16' },
  sunny: { bg: '#ffc21f', bg2: '#ffa114' }, fire: { bg: '#d3150f', bg2: '#a00a0c', lid: '#4a0a1c', lidH: '#ff5a2a', skinS: '#a03a1c', hairH: '#ff6a2a', irisH: '#ff5a1a' }, blue: { bg: '#3a3fb8', bg2: '#2a2d92', hairH: '#8f8cff', hairM: '#3d2f86', hair: '#221450', lid: '#5a58c8', lidH: '#aab0ff' }, love: { bg: '#ff7fb0', bg2: '#ff5c98', hairH: '#ff86ab' }, pale: { bg: '#f6dcb4', bg2: '#e8c48e' }, night: { bg: '#5a1a78', bg2: '#42105c', hairH: '#ff5fa8' },
};
/** Weight: her chest and shoulders carry the sway, her head stays level above it, as a fighter's does. */
const tune = (k, T, m) => (k === 'sh' ? T + (1 - m.bounce) * 5 * m.B : k === 'ca' ? T + m.sway * 0.022 * m.A : k === 'ha' ? T - m.sway * 0.02 * m.A : k === 'hx' ? T - m.sway * 5 * m.A : T);
export const rosa = character({ who: 'rosa', base, faces, colours, tint, via, idles, bits, poked, tune, figure, locks: LOCKS, looks: { evening: { cloth: '#e01245', clothS: '#8f0a3a', clothH: '#ff6a86' } }, move: { bpm: 46, sway: 1, bounce: 0.5, lift: 4, k: 210, z: 0.56, wind: 0.42, over: 0.14, antic: 0.16, squash: 0.12, blink: [2.6, 5.5], blinkFor: 0.12, idle: [3, 6] }, head: { y: -268, s: 1.04 }, arm: { x: 152, y: -18, z: 1.06 }, scale: 0.74, bust: 208, seed: 11 });
