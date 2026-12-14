// COLETTE PAN, critic: a razor bob, one visible eye, and a pencil held the way other people hold a match.
// She moves like a cat that has seen you: eyes first, then nothing, then all at once, without a bounce anywhere.
import { character } from '../kit/index.js';
import { lockSet } from '../kit/pose.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin } = Math;
const colours = {
  base: { ink: '#22102e', skin: '#ffe6e0', skinS: '#e9a9bd', skinH: '#fffaf6', fold: '#b5688c', hair: '#2a1650', hairD: '#170a30', hairM: '#4b2c94', hairH: '#9d7bff', lip: '#b30d45', spot: '#ff6f95', white: '#fffafc', iris: '#c21f6b', irisH: '#ff9fc8', lid: '#5b3bb0', lidH: '#b9a0ff', beret: '#e8163c', beretS: '#9c0a36', cloth: '#3b2273', clothS: '#22124a', clothH: '#6b4cc0', trim: '#fff6fa', trimS: '#cbbbe6', gold: '#ffc53a', bg: '#b69cff', bg2: '#9c7cf5' },
  sunny: { bg: '#ffd84a', bg2: '#ffc02a' }, fire: { bg: '#e3123a', bg2: '#b00a34', beret: '#ffb52a', beretS: '#e0781a', lid: '#2a0a26', lidH: '#ff4a5a' }, blue: { bg: '#3f5fd6', bg2: '#2f49b0', skinS: '#b9a4d8', lid: '#4a6ae0', lidH: '#b0c8ff' }, love: { bg: '#ff86ae', bg2: '#ff6796', lid: '#d8286e', lidH: '#ffb0cc', hairH: '#ff8fc8' }, pale: { bg: '#e6dcf6', bg2: '#cfc0ea' },
};
const tune = (k, T, m, S) => (k === 'y' ? m.g.y + sin(m.t * 1.3) * 2 : k === 'ca' ? T + m.sway * 0.02 * m.A : k === 'hx' ? T - m.sway * 6 * m.A : k === 'ra' ? T + sin(m.t * 2.2) * 0.07 * m.amp + S.talk * 0.1 * sin(m.t * 7) : T);
const R = [[122, -70], [134, -20], [134, 34], [124, 84], [100, 124]], L = [[-122, -70], [-134, -20], [-134, 34], [-122, 84], [-96, 122]];
export const colette = character({ who: 'colette', base, faces, colours, tint, via, idles, bits, poked, tune, figure, locks: lockSet([{ pts: R, w: [1, 1, 1, 1, 1] }, { pts: L, w: [1, 1, 1, 1, 1] }]), move: { bpm: 38, sway: 0.8, bounce: 0.1, lift: 2, k: 170, z: 0.72, wind: 0.12, over: 0.06, antic: 0.1, squash: 0.04, blink: [3, 6], blinkFor: 0.16, idle: [3.5, 6.5], dart: 0.03, gaze: 6 }, head: { y: -302, s: 1.02 }, arm: { x: 108, y: -32, z: 0.98 }, scale: 0.7, seed: 9 });
