// DJ SLURPQUAKE, the bass that ate downtown: told to turn it down, so he ate the stage. Off stage he is lower case and would like you to stay for the last song.
// He moves on the beat, always: a head nod he cannot stop, fins that pulse with the music, and a sway from the hips like a speaker stack in the wind.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#2fb8b4', skinS: '#1a8090', skinH: '#8ff0e0', belly: '#bff5e2', fin: '#4ff0ff', finS: '#1fb0d8', finH: '#d8ffff', white: '#fffaf0', iris: '#e0308e', irisH: '#ffa0e0', heart: '#ff1f5e', spot: '#ff5fc0', tongue: '#ff6a9a', lip: '#ff6a9a', cloth: '#33285c', clothS: '#1e1640', clothH: '#6a5aa6', string: '#ff3fa0', box: '#2a2448', boxS: '#14102a', boxH: '#6a6aa0', led: '#4ff0ff', led2: '#1a4060', visor: '#33285c', visorS: '#5a4a96', visorH: '#ffb0e0', phone: '#ff3fa0', phoneS: '#b01f70', phoneH: '#ffb8e0', cup: '#fffaf0', slush: '#3a8aff', slushH: '#9ad0ff', bg: '#7a3cff', bg2: '#5a1fd8' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, stage: { bg: '#ff2f9a', bg2: '#1a0a3a', fin: '#ff5fd0', finS: '#c01f8a', finH: '#ffd0f0', led: '#ff3fa0' }, blue: { bg: '#2f3c9c', bg2: '#22307c', fin: '#3aa0c8' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#d8f8f4', bg2: '#b0ece4' },
};
/** On the beat, always: the nod, a shoulder bounce, and a little bob of the hips. Louder when he is ON. */
const tune = (k, T, m, S) => { const a = m.amp * (0.5 + 0.5 * S.v.glow), q = sin(m.b * Math.PI * 2); if (k === 'nod') return T + abs(q) * 0.12 * a; if (k === 'hy') return T + abs(q) * 6 * a; if (k === 'sh') return T + abs(q) * 5 * a; if (k === 'ca') return T + sin(m.b * Math.PI) * 0.03 * a; if (k === 'ry') return T - S.talk * 12 * abs(sin(m.t * 4)); return T; };
export const dj = character({ who: 'dj', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 120, sway: 0.7, bounce: 0.5, lift: 4, k: 230, z: 0.42, wind: 0.34, over: 0.3, antic: 0.12, squash: 0.18, blink: [2.5, 5], blinkFor: 0.12, idle: [2.6, 5.4], gaze: 6, dart: 0.05, talk: 0.45 }, head: { y: -262, s: 1.22 }, arm: { x: 160, y: -36, z: 1.3 }, scale: 0.6, bust: 196, seed: 53 });
