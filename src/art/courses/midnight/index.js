// MIDNIGHT, GODDESS OF THE FRIDGE LIGHT: cheese, harmonies and the lights. Lives in every fridge there is.
// She moves like 2 a.m.: slow, heavy-lidded, a sway you could fall asleep to, and two fingers that beckon on their own.
import { character } from '../../cast/kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#7c4a36', skinS: '#55301f', skinH: '#b07a5e', fold: '#45200f', blush: '#d0506e', hair: '#15132c', hairM: '#26295a', hairH: '#3f52a8', brow: '#15132c', lid: '#3a2a6a', lidH: '#8a86e0', white: '#fffaf0', iris: '#3d1d12', irisH: '#8f5d3a', glint: '#f2fdff', lip: '#5e1648', tongue: '#d04a72', heart: '#ffd24a',
    gown: '#1e2252', gownS: '#0f112c', gownH: '#4654a8', gownM: '#2e3a80', glove: '#1b1828', gloveS: '#0a0812', gloveH: '#7a76a8', rim: '#e4fbff', rimSkin: '#a99aa8', bulb: '#fff3b0', bulbS: '#c9a64a',
    frame: '#f4f2ee', door: '#d8f6ff', doorS: '#9fd2ec', cake: '#fff0d8', cakeS: '#f08aa8', milk: '#ffffff', banana: '#ffd23a', bananaS: '#d49a14', lobster: '#ff4a3a', lobsterS: '#b81e22', pizza: '#ffd25a', crust: '#e0902e', magnet1: '#ff4f9a', magnet2: '#3ad0ff', cheese: '#ffc83a', cheeseS: '#f09a14', bag: '#eef6ff', bagS: '#9fc4e8', bg: '#2b3470', bg2: '#1e2558' },
  sunny: { bulb: '#ffe27a', rim: '#f2fbff', bg: '#3a4890', bg2: '#2b3470' },
  dark: { rim: '#3a3266', rimSkin: '#7c4a36', door: '#1a1b36', doorS: '#11122a', frame: '#3a3850', cake: '#3a3450', cakeS: '#2a2440', milk: '#3a3a58', gownH: '#2a3270', skinH: '#7c4a36', bulb: '#fffbe0', bg: '#0e0f24', bg2: '#060714' },
  cold: { rim: '#e4fbff', rimSkin: '#6a5a78', door: '#d8f6ff', skinH: '#7c4a36', gownH: '#2a3270', iris: '#bfefff', irisH: '#ffffff', bg: '#0e0f24', bg2: '#060714' },
  blue: { rim: '#a8c4e0', rimSkin: '#8a7486', door: '#9ab8d8', doorS: '#6a8ab0', skinH: '#8a6a6a', bg: '#232a5a', bg2: '#161c44' },
  day: { rim: '#ffffff', rimSkin: '#c08a6e', door: '#fffbe6', skin: '#94583f', skinS: '#6e3c28', skinH: '#d8a080', gown: '#2c3478', gownS: '#1a2050', gownH: '#6a7ad0', hair: '#22204a', hairM: '#3a3e7a', hairH: '#6a7ed0', bg: '#fff4c8', bg2: '#ffe48a' },
  love: { rim: '#ffe07a', rimSkin: '#c08850', door: '#fff0b0', doorS: '#ffc94a', bulb: '#ffd24a', skinH: '#d89a5e', gownH: '#8a7ac0', hairH: '#8a74b8', lidH: '#ffb08a', bg: '#7a4a90', bg2: '#5a3478' },
};
/** A slow sway; the beckoning fingers curl on their own; asleep, the head bobs and catches itself. */
const tune = (k, T, m, S) => { const v = S.v; if (k === 'R2' || k === 'R5') return T + v.beck * (0.7 + 0.8 * sin(m.t * 7.5 + (k === 'R5' ? 0.5 : 0))); if (k === 'ra') return T + v.beck * 0.08 * sin(m.t * 7.5); if (k === 'nod') return T + v.zz * 0.12 * sin(m.t * 1.1); if (k === 'ca') return T + m.sway * 0.03 * m.A; return T; };
export const midnight = character({ who: 'midnight', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 50, sway: 1, bounce: 0.35, lift: 3, k: 180, z: 0.5, wind: 0.26, over: 0.2, antic: 0.15, squash: 0.12, blink: [2.6, 5.4], blinkFor: 0.18, idle: [3, 6], talk: 0.55 }, head: { y: -310, s: 1.0 }, arm: { x: 166, y: -22, z: 1.08 }, scale: 0.6, bust: 250, seed: 23 });
