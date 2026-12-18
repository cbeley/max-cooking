// DENNIS, a robot named Dennis: cannot eat, orders soup because somebody asked him what he would like. Notices who is missing. Deadpan, precise, accidentally profound.
// He moves in steps: little exact head turns, a perfectly even sway, a fan that gives his feelings away, and a face that is a screen.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs, round } = Math;
const colours = {
  base: { ink: '#2b1030', case: '#8fdcf2', caseS: '#4aa8cc', caseH: '#e4fbff', metal: '#d8dcec', metalS: '#8a90b4', dial: '#ffc83a', screen: '#123a4a', screenH: '#1f5a6a', glow: '#5affc8', bulb: '#ff5f8a', blush: '#ff7ab0', heart: '#ff5f9a', tearG: '#7ad8ff', soup: '#f0502a', soupS: '#b8301a', soupH: '#ffa070', bowl: '#fffaf0', bowlS: '#d0d8ec', lip: '#ff7ab0', bg: '#ffb52e', bg2: '#ff9a14' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414', glow: '#b8ff5a' }, fire: { bg: '#5a1a78', bg2: '#42105c', glow: '#ff4a4a', bulb: '#ff2a2a' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c', glow: '#6ab8ff', bulb: '#6ab8ff' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', glow: '#ffb0e0', bulb: '#ff3f8a' }, pale: { bg: '#e0fbff', bg2: '#c0f0fa', glow: '#ffffff' },
};
/** Robot timing: the sway is exact, the head turns in little steps, and he says every word on the beat. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'ha') return T + round(sin(m.t * 0.6) * 3) * 0.03 * a; if (k === 'hx') return T + round(sin(m.t * 0.6) * 3) * 4 * a; if (k === 'fan') return T + S.talk * 0.8; if (k === 'nod') return T + S.talk * 0.1 * (sin(m.t * 12) > 0 ? 1 : 0); return T; };
export const dennis = character({ who: 'dennis', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 60, sway: 0.4, bounce: 0.3, lift: 3, k: 300, z: 0.6, wind: 0.2, over: 0.15, antic: 0.1, squash: 0.1, shut: false, blink: [3, 6], blinkFor: 0.08, idle: [3, 6], gaze: 10, dart: 0, talk: 0.4 }, head: { y: -290, s: 1 }, arm: { x: 136, y: -60, z: 1.1 }, scale: 0.62, seed: 97 });
