// MINNIE MUM, founder of Just Enough: small, immaculate, beige, and as kind as a locked door.
// Everybody else here is never still. She is never anything else: no bounce, no sway, no breath. Her eyes go first, then her head, slowly, and the smile does not move at all.
// With `love` the colour arrives: cheeks first, then lips, eyes, cardigan, hair and the room. Then, for the first time, she breathes.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin } = Math;
const colours = {
  base: { ink: '#3b2a2e', skin: '#f5e4c8', skinS: '#dfc5a0', skinH: '#fdf5e6', fold: '#b59874', hair: '#cbab78', hairD: '#a88955', hairM: '#dcc294', hairH: '#f3e2bf', lip: '#b5856a', spot: '#e3c19c', white: '#fdf7ea', iris: '#a8946c', irisH: '#c4b18a', lid: '#e4cda8', cloth: '#cfb58d', clothS: '#ac9069', clothH: '#e6d3b2', trim: '#f4e8d0', trimS: '#d3bd98', gold: '#c9a96a', tin: '#dcc7a2', tinS: '#b79c74', bg: '#e6d3ae', bg2: '#d9c297' },
  cold: { bg: '#b9a580', bg2: '#9d8962', skin: '#ead8bb', skinS: '#c4a884' }, dark: { bg: '#4a3d38', bg2: '#352a28', skin: '#e0cba9', skinS: '#a88c6c', hair: '#a88b60', hairD: '#846a43' },
  love: { ink: '#2b1030', skin: '#ffe3d0', skinS: '#ffab8c', skinH: '#fff6ee', fold: '#d9705c', hair: '#b8431f', hairD: '#7e2418', hairM: '#e2702a', hairH: '#ffb65a', lip: '#ee2f55', spot: '#ff5f7c', white: '#fffaf0', iris: '#1f9be6', irisH: '#9df0ff', lid: '#ffc2bd', cloth: '#ff4f72', clothS: '#b81f56', clothH: '#ff9aa8', trim: '#fffaf0', trimS: '#e6b8d0', gold: '#ffc233', tin: '#2fc4b2', tinS: '#12857f', bg: '#ffb3c9', bg2: '#ff8fb2' },
};
const ORDER = { spot: 0, skin: 0.35, skinS: 0.35, lip: 0.6, iris: 1, irisH: 1, lid: 1.1, cloth: 1.5, clothS: 1.5, clothH: 1.5, trim: 1.5, trimS: 1.5, hair: 2, hairD: 2, hairM: 2, hairH: 2, tin: 2.3, tinS: 2.3, gold: 2.3, bg: 2.6, bg2: 2.6 };
const wash = (k, S) => (S.colour === 'love' ? [ORDER[k] ?? 1, 0.9] : null);
/** What the machine adds to everybody is taken away again. Only love gives it back. */
const tune = (k, T, m, S) => {
  const g = m.g[k], a = S.warm = k === 'x' ? S.warm + ((S.colour === 'love' ? 1 : 0) - S.warm) * Math.min(1, m.dt * 0.7) : S.warm; if (k === 'y') return g + (sin(m.t * 1.6) * 5 - 2) * a; if (k === 'sh') return g + sin(m.t * 1.6) * 4 * a; if (k === 'ha') return g + m.lx * 0.02 + sin(m.t * 0.8) * 0.03 * a; if (k === 'bhL' || k === 'bhR') return g + S.talk * 0.3 * a;
  if (k === 'mo' && S.talk > 0.02 && a > 0.3) return Math.max(g * 0.5, 0.1) + S.talk * 0.5 * a; return k === 'nod' ? g + m.ly * 0.3 : T;
};
export const minnie = character({ who: 'minnie', base, faces, colours, tint, via, idles, bits, poked, tune, wash, figure, move: { bpm: 60, sway: 0, bounce: 0, lift: 0, k: 70, z: 1.04, wind: 0, over: 0, blink: [6, 11], blinkFor: 0.2, dart: 0, idle: [5, 9], gaze: 1.6, talk: 0.2, blend: 0.05 }, head: { y: -236, s: 1.16 }, arm: { x: 78, y: -30, z: 0.94 }, scale: 0.69, seed: 2 });
