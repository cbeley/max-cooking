// GLORBULON, devourer of moons, lover of brunch: cosmic doom with perfect manners. Everyone he invites to dinner becomes dinner, and he is so sorry about it.
// He floats: no feet worth mentioning, a slow bob as if the room had no gravity, a ring that turns faster when he is excited, and a galaxy that flickers when he talks IN CAPITALS.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const { sin, abs } = Math;
const colours = {
  base: { ink: '#2b1030', skin: '#2a1a78', skinS: '#170c48', skinH: '#9a7aff', halo: '#b48aff', neb: '#8a3cf0', neb2: '#ff4fb0', core: '#fff2b0', star: '#fff6dc', nova: '#ff7a2a', spot: '#ff5fc0', white: '#fffaf0', iris: '#ffae1e', irisH: '#fff27a', heart: '#ff1f5e', rim: '#cdb8ff', brow: '#c8a8ff', browH: '#ffffff', stache: '#fffaf2', stacheS: '#cfc4ec', void: '#0e0522', tongue: '#ff6a9a', lip: '#ff6a9a', gold: '#ffc83a', goldS: '#c07a1a', hatC: '#4a2a9a', hatS: '#2e1870', hatH: '#8f72ea', band: '#ff4fa0', moon: '#fff0b8', moonS: '#e2bf6a', disk0: '#6a35d8', disk1: '#ff5fb0', disk2: '#ffb52e', disk3: '#fff3a0', disk4: '#7ff0ff', cloth: '#2c1f66', clothS: '#1a1244', clothH: '#6a5ad0', shirt: '#fffaf2', lapel: '#ff4fa0', lapelS: '#c8287a', lapelH: '#ffb0d8', napkin: '#ffffff', napkinS: '#d8d0ec', tie: '#f0374a', tieH: '#ff9aa2', glove: '#fffaf2', gloveS: '#d8d0e6', cuff: '#f0374a', cuffH: '#ff9aa2', silver: '#e4eaf6', bg: '#1fc2b6', bg2: '#119a90' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' }, nova: { bg: '#ff5a1e', bg2: '#d83a10', skin: '#5a1650', skinS: '#34082e', skinH: '#ffb060', halo: '#ffb060', neb: '#ffb020', neb2: '#ff3a3a', iris: '#ff4a2a', irisH: '#ffe07a', brow: '#ffb060' }, blue: { bg: '#3d4fc4', bg2: '#2c3c9c', halo: '#7a8ae0', neb: '#4a5ad0', neb2: '#6a7ae0' },
  love: { bg: '#ff9cc0', bg2: '#ff7cab', iris: '#ffe3ec', neb2: '#ff7ad0' }, pale: { bg: '#e6ecff', bg2: '#c8d4ff' }, void: { bg: '#170a36', bg2: '#0c0420', halo: '#ff9a3a', neb: '#ff6a2a', neb2: '#ffb52e' },
};
/** Floating: a slow bob with no floor under it, the head turning a little on its own, and the galaxy flickering on every word. */
const tune = (k, T, m, S) => { const a = m.amp; if (k === 'y') return T + sin(m.t * 1.1) * 10 * a; if (k === 'hy') return T + sin(m.t * 1.1 - 0.6) * 6 * a; if (k === 'ha') return T + sin(m.t * 0.7) * 0.05 * a; if (k === 'glow') return T + S.talk * 0.5 * abs(sin(m.t * 9)); if (k === 'ry') return T - S.talk * 10 * abs(sin(m.t * 4)); return T; };
export const glorbulon = character({ who: 'glorbulon', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 66, sway: 0.7, bounce: 0.2, lift: 3, k: 200, z: 0.44, wind: 0.34, over: 0.3, antic: 0.14, squash: 0.2, blink: [2.6, 5.5], blinkFor: 0.14, idle: [3, 6.5], gaze: 6, dart: 0.04, talk: 0.55 }, head: { y: -280, s: 1.2 }, arm: { x: 150, y: -40, z: 1.2 }, scale: 0.59, seed: 61 });
