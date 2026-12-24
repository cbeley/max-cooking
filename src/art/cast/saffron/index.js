// SAFFRON SPARKLE, the Tasteburst Judge (MAX-044): a glamorous anime food judge who drops in, tastes one MAX!!! dish with a golden spoon
// and has the most dramatic reaction in the history of soup. Her coat cannot take it; she always brings a spare. Original character.
// She moves like a heroine on a poster: a big sway, a light bounce, and a hair flip she has practised.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#ffe2cf', skinS: '#f0b49c', skinH: '#fff4ea', fold: '#d98a78', hair: '#ffb72e', hairD: '#e07a14', hairH: '#fff08a', tip: '#ff5fa8', lip: '#ff4f86', spot: '#ff8aa8', white: '#ffffff', iris: '#c44dff', irisD: '#5a1aa0', irisH: '#ffb0f4', cloth: '#fffaf2', clothS: '#e3d6ea', trim: '#ffffff', gold: '#ffc233', goldH: '#fff3a8', goldS: '#d98a14', sash: '#ff3d9e', sashH: '#ffb0d8', bg: '#ffd0ea', bg2: '#ffa8d4' },
  cool: { bg: '#b8c4ff', bg2: '#94a2f0', iris: '#6a6aff' },
  love: { bg: '#ff9ccb', bg2: '#ff7ab6', spot: '#ff5f8a' },
  burst: { bg: '#fff2a0', bg2: '#ffd23f', hairH: '#ffffff', iris: '#ff3db0', irisD: '#8a1070', spot: '#ff5f8a' },
};
export const saffron = character({ who: 'saffron', base, faces, colours, tint, via, idles, bits, poked, figure, move: { bpm: 84, sway: 0.9, bounce: 0.8, lift: 6, k: 260, z: 0.42, wind: 0.35, over: 0.3, antic: 0.1, squash: 0.16, blink: [2, 4.5], blinkFor: 0.1, idle: [3, 6] }, head: { y: -250, s: 1.08 }, arm: { x: 104, y: -40, z: 0.92 }, scale: 0.7, bust: 190, seed: 44 });
