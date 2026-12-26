// AL DENTE (MAX-192): the God of Firm Boundaries, and the band's manager. Deep, dry, exact; says no the way other men say your name.
// A wine-red three-piece suit, black hair slicked back with the one curl that will not obey (firm to the bite), a pocket watch set to nine
// minutes past, and the bill. His portrait matches his full-body figure (src/art/figures/al.js). Original character.
// He moves like a metronome: no bounce, a small exact sway, slow blinks, and a glance at the watch whenever anybody takes too long.
import { character } from '../kit/index.js';
import { base, faces, tint, via, idles, bits, poked } from './faces.js';
import { figure } from './figure.js';

const colours = {
  base: { ink: '#2b1030', skin: '#e8b48a', skinS: '#c4865e', skinH: '#fbd8b8', fold: '#a8664a', stubble: '#c99a7a', hair: '#1f1620', hairS: '#0c080e', hairH: '#6a5a82', lid: '#d79f7c', lidS: '#b47a5c', white: '#fffaf0', iris: '#5a321c', irisH: '#c08a5a', lip: '#a35a4a', spot: '#e08a7a', heart: '#ff1f5e',
    cloth: '#7d2740', clothS: '#4e1426', clothH: '#b04a68', vest: '#5c1a30', vestS: '#3a0c1c', shirt: '#fffaf0', shirtS: '#d8d0e6', tie: '#1f1620', tieH: '#5a4a6a', gold: '#ffc233', goldH: '#fff3a8', goldS: '#d98a14',
    noodle: '#f5d070', noodleS: '#d9a640', paper: '#fffaf0', paperS: '#b8b0c8', bg: '#f0b84a', bg2: '#dc9a30' },
  sunny: { bg: '#ffd23f', bg2: '#ffb414' }, fire: { bg: '#8a1c2c', bg2: '#64101e' }, blue: { bg: '#4a5ec4', bg2: '#35479f' }, love: { bg: '#ff9cc0', bg2: '#ff7cab' }, pale: { bg: '#f3e6c9', bg2: '#e6d2a8' },
};
export const al = character({ who: 'al', base, faces, colours, tint, via, idles, bits, poked, figure, move: { bpm: 60, sway: 0.35, bounce: 0.1, lift: 1, k: 190, z: 0.7, wind: 0.18, over: 0.1, antic: 0.14, squash: 0.08, blink: [3, 6], blinkFor: 0.2, idle: [3.5, 7], gaze: 4, dart: 0.02, talk: 0.45 }, head: { y: -292, s: 1.16 }, arm: { x: 114, y: -30, z: 1.02 }, scale: 0.66, seed: 61 });
