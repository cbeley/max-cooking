// SCORCHARD: dragon, critic, very dry mouth. A chilli pepper with a wrestler's heart, Rosa's old tag partner, hungry for any flavour at all. "I am a dragon." "You are a pepper."
// He moves like a heavyweight on the ring apron: bouncing on his toes, shoulders rolling, a wind-up before everything, and he holds a pose for the cameras.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#f5402a', skinS: '#b81e2a', skinH: '#ff9a7a', leaf: '#4fc23a', leafH: '#b8f07a', horn: '#ffe0a0', hornS: '#d8a860', hornH: '#fff6d8', band: '#2b1030', brow: '#2b1030', browH: '#6a2a3a', white: '#fffaf0', iris: '#ffb514', irisH: '#fff07a', heart: '#ff1f5e', spot: '#ff8a3c', lip: '#ff6a8a', tongue: '#ff7a9a', fire: '#ff8a1e', fireH: '#ffe95a', smoke: '#e6dce8', cape: '#7436c8', capeS: '#4a1f8c', wing: '#3fbf7a', wingS: '#1f8a54', wingH: '#d8ffd0', belt: '#2b1030', gold: '#ffc83a', goldS: '#e08a14', goldH: '#fff6b0', tape: '#fff2c0', tapeS: '#d8c890', mic: '#c8d0e0', bg: '#ffb52e', bg2: '#ff8a14' },
  sunny: { bg: '#ffe03a', bg2: '#ffc414' }, fire: { bg: '#5a1a78', bg2: '#ff3a1a' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c', skin: '#d8464a', skinS: '#9a2a40' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec' }, pale: { bg: '#fff0d0', bg2: '#ffdca0' },
};
/** On his toes: a quick bounce, the shoulders rolling, as if somebody might ring a bell at any moment. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'sh') return T + abs(sin(m.b * Math.PI)) * 7 * a; if (k === 'ca') return T + sin(m.b * Math.PI / 2) * 0.04 * a; if (k === 'ha') return T - sin(m.b * Math.PI / 2) * 0.03 * a; if (k === 'ry') return T - S.talk * 22 * abs(sin(m.t * 5)); return T; };
export const scorchard = character({ who: 'scorchard', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 104, sway: 0.8, bounce: 1, lift: 8, k: 280, z: 0.36, wind: 0.46, over: 0.34, antic: 0.15, squash: 0.18, blink: [2.4, 5], blinkFor: 0.08, idle: [2.4, 5], gaze: 10, talk: 0.75 }, head: { y: -276, s: 1.08 }, arm: { x: 160, y: -36, z: 1.3 }, scale: 0.6, bust: 196, seed: 61 });
