// BANDIT: a fox. A fox, never the other one: no mask, no ringed tail, ever. Heist-movie whisperer who breaks in every night to put money INTO the till.
// He moves like smoke: slinky weight from side to side, no bounce, eyes that check the exits twice a second, and a tail that wags before he admits to anything.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, max } = Math;
const colours = {
  base: { ink: '#2b1030', fur: '#ff7a1c', furS: '#d4440e', furH: '#ffb25a', cream: '#fff4e0', creamS: '#f0c79e', creamH: '#ffffff', tip: '#4a1a2c', nose: '#2b1030', noseH: '#6a4a78', skin: '#ffe0bf', white: '#fffaf0', iris: '#ffb81a', irisH: '#fff07a', lip: '#ff5c7a', heart: '#ff1f5e', spot: '#ff6a5a', cloth: '#2f6ef0', clothS: '#1c3fa6', clothH: '#7ab4ff', shirt: '#fff4e0', stripe: '#24307a', scarf: '#ef2a3c', scarfS: '#a8132e', scarfH: '#ffd0c0', hat: '#3348b0', hatS: '#1f2a78', hatH: '#7f95ff', patch: '#ffc53a', patchH: '#fff09a', glove: '#33285c', gloveS: '#1a1236', gloveH: '#6a5aa6', gold: '#ffc83a', goldS: '#e08a14', goldH: '#fff6b0', bg: '#36d399', bg2: '#1faa78' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, fire: { bg: '#d3150f', bg2: '#a00a0c', furS: '#b8300c', spot: '#ff2e2e' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c', fur: '#e67a44', furS: '#a84a32', furH: '#ffb07a', cloth: '#3b62c8' }, love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec', irisH: '#ffffff' }, pale: { bg: '#d6f3e6', bg2: '#aee3cc' },
  night: { bg: '#24307a', bg2: '#18205c', furH: '#ffc07a', clothH: '#9ad0ff' }, alarm: { bg: '#ff3a46', bg2: '#2a42d8', spot: '#ff2e2e' },
};
/** Slink: the head drifts against the shoulders like a cat burglar on a ledge; the ears flick now and then to listen for footsteps. */
const tune = (k, T, m, S) => {
  const a = m.amp; if (k === 'hx') return T - m.sway * 9 * a; if (k === 'ha') return T + m.sway2 * 0.03 * a + S.talk * 0.04 * sin(m.t * 9); if (k === 'ca') return T + m.sway * 0.03 * a; if (k === 'ear') return T + S.talk * 0.25 * max(0, sin(m.t * 5)); if (k === 'ry') return T - S.talk * 14 * Math.abs(sin(m.t * 5)); return T;
};
export const bandit = character({ who: 'bandit', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 80, sway: 1.15, bounce: 0.3, lift: 3, k: 260, z: 0.44, wind: 0.3, over: 0.3, antic: 0.1, squash: 0.14, blink: [1.8, 4.5], blinkFor: 0.075, dbl: true, dart: 0.24, idle: [2.4, 5], gaze: 15, talk: 0.62 }, head: { y: -262, s: 1.2 }, arm: { x: 102, y: -32, z: 1.06 }, scale: 0.68, seed: 23 });
