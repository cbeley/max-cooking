// MISE, GODDESS OF HAVING EVERYTHING READY: the salad (do not bring it up), keys, and telling people where to stand. Lives on the pantry deck of the Orbital Bistro.
// She moves like a conductor before the downbeat: very little, very exactly, and when she does move, the room moves first.
import { character } from '../../cast/kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#a86a48', skinS: '#7a4630', skinH: '#d89a74', fold: '#5a2c1a', blush: '#d0506a', hair: '#bcc4d6', hairS: '#7e88a0', hairH: '#f4f6ff', brow: '#c8ccd8', lid: '#6a5a6a', lidH: '#b8a0b0', white: '#fffaf0', iris: '#6a8a72', irisH: '#bcdcc4', lip: '#cc1a2a', tongue: '#e05a6a', heart: '#cc1a2a',
    dress: '#fbfaf6', dressS: '#d4d0dc', celery: '#8bbf3a', celeryS: '#5a8a20', steel: '#bcc6d2', steelS: '#6a7a8a', glove: '#ffffff', gloveS: '#d0ccd8', gloveH: '#ffffff', frame: '#e0202a', lens: '#d8f0ff', glass: '#e8f6ff', tape: '#ffd23a',
    chair: '#fff3dc', chairS: '#e6cfa8', chairH: '#ffffff', drawer: '#fffaf0', drawerS: '#c8b090', label: '#8bbf3a', paper: '#fffdf4', pea: '#6ad04a', peaH: '#c8ff9a', chicken: '#ffd23a', beak: '#ff8a1a', red: '#ff3a3a', bulbA: '#ff5a9a', bulbB: '#5ad0ff', bg: '#8bbf3a', bg2: '#6a9a24' },
  cold: { bg: '#3a4a5a', bg2: '#26323e', chairS: '#a8a4b4' },
  blue: { bg: '#3a4ab8', bg2: '#2a3490' },
  pale: { bg: '#f0f6e6', bg2: '#dcecc8' },
  love: { bg: '#ffb0c8', bg2: '#ff90b0', frame: '#ff3a6a' },
  sunny: { bg: '#ffd02a', bg2: '#ffb414' },
};
/** Upright. The only thing that sways is the pea. */
const tune = (k, T, m) => (k === 'ry' ? T + Math.sin(m.t * 2.2) * 3 * m.A : T);
export const mise = character({ who: 'mise', base, faces, colours, tint, via, idles, bits, poked, tune, figure, move: { bpm: 60, sway: 0.35, bounce: 0.2, lift: 2, k: 320, z: 0.55, wind: 0.2, over: 0.14, antic: 0.08, squash: 0.08, blink: [3, 6.5], blinkFor: 0.09, idle: [3.5, 7], talk: 0.5 }, head: { y: -300, s: 1 }, arm: { x: 140, y: -34, z: 0.98 }, scale: 0.6, bust: 230, seed: 79 });
