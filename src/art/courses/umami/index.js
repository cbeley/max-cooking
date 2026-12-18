// UMAMI, GODDESS OF THE FIFTH TASTE: soup, and bass. Lives in the back booth in Neon. Nobody noticed.
// She moves like kelp in a current: a slow S from the hips to the head, and hair that arrives half a second after she does.
import { character } from '../../cast/kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { LOCKS, figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#d99a6a', skinS: '#a8643e', skinH: '#f6c79a', fold: '#8a4a2a', blush: '#e0607a', hair: '#173f2c', hairM: '#24603f', hairH: '#6cc08e', hairD: '#0b2418', brow: '#1a2a1e', lid: '#5a3a2a', lidH: '#d08a4a', white: '#fffaf0', iris: '#1f9a82', irisH: '#8fe8cc', lip: '#a8343a', tongue: '#e0606a', heart: '#ff5a7a',
    dress: '#c8662e', dressS: '#8a3a18', dressH: '#ffb27a', coat: '#2f7a4b', coatS: '#1b4a2e', coatH: '#6ab884', lens: '#1c2626', lensH: '#7a9a9a', fog: '#e8f4f4', gold: '#ffc23a', badge: '#ffffff', badgeR: '#e0302a', badgeS: '#c8c0c8',
    bowl: '#c41e2a', bowlH: '#ff7a6a', lacquer: '#1d0d12', broth: '#d0903a', brothH: '#ffd08a', steam: '#ffffff', bg: '#2f7a4b', bg2: '#1f5a36' },
  boil: { broth: '#e0702a', bg: '#7a2a1a', bg2: '#5a1a10' },
  blue: { bg: '#2a4a6a', bg2: '#1a3450', hairH: '#5aa0a8' },
  pale: { bg: '#e8f6ee', bg2: '#c8e8d4' },
  love: { bg: '#ff8aa8', bg2: '#ff6a90', hairH: '#9ae0b0', dressH: '#ffc8a0' },
};
/** The S: her hips go one way while her head goes the other, slowly. */
const tune = (k, T, m) => (k === 'ca' ? T + m.sway * 0.05 * m.A : k === 'ha' ? T - m.sway * 0.06 * m.A : k === 'hx' ? T - m.sway * 10 * m.A : k === 'x' ? T + m.sway * 8 * m.A : T);
export const umami = character({ who: 'umami', base, faces, colours, tint, via, idles, bits, poked, tune, figure, locks: LOCKS, move: { bpm: 54, sway: 1.1, bounce: 0.25, lift: 3, k: 160, z: 0.42, wind: 0.35, over: 0.3, antic: 0.14, squash: 0.08, blink: [3, 6], blinkFor: 0.14, idle: [3.5, 7], talk: 0.45 }, head: { y: -330, s: 0.98 }, arm: { x: 128, y: -30, z: 0.98 }, scale: 0.6, bust: 250, seed: 37 });
