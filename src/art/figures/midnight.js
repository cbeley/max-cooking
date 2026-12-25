// MIDNIGHT, HEAD TO TOE (MAX-161): Goddess of the Fridge Light, the band's cheese course. A cloud of night-black curls with a crescent moon
// in it, sleepy violet lids, a midnight satin gown, long black gloves, a gold choker, and a wedge of cheese held like a secret.
import { doll, skirt, bodice, soft, curve, line, blob, rr, poly, dot, shine, path, ink, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#6e4130', skinS: '#4e2a1f', lip: '#7a1f5a', iris: '#ffc233', lid: '#8a6bff', lidH: '#c9b8ff', brow: '#1a0f22', blush: '#c2506a',
  hair: '#1d1430', hairH: '#4a3f8a', gown: '#24306e', gownS: '#121a44', glove: '#1a1424', gold: '#ffc233', cheese: '#ffd24a', cheeseS: '#e09a1a' };

figure('midnight', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.skin, fore: P.glove, hand: P.glove, w: 7 },
  hairBack: (c, P2, f) => { for (const [x, y, r] of [[-30, -118, 14], [30, -118, 14], [-36, -96, 13], [36, -96, 13], [-32, -76, 12], [32, -76, 12], [0, -128, 16], [-18, -132, 13], [18, -132, 13]]) blob(c, x, y, r, r, P.hair, 4); for (const [x, y] of [[-30, -118], [36, -96], [-32, -76], [18, -132]]) curve(c, x - 6, y - 3, x - 2, y - 9, x + 6, y - 6, P.hairH, 2); },
  body: (c) => {
    skirt(c, -52, 13, -6, 30, P.gown, P.gownS); for (const x of [-12, 4, 16]) curve(c, x * 0.4, -48, x, -30, x * 1.2, -8, P.gownS, 1.6);
    poly(c, [[18, -6], [26, -6], [22, -20]], '#e8e4ff', 0); // a slit of starlight
    bodice(c, P, P.gown, P.gownS, 'sweet'); rr(c, -6, -82, 12, 4, 2, P.glove, 2); dot(c, 0, -77, 2.4, P.gold);
  },
  prop: (c) => { c.rotate(-0.2); poly(c, [[-9, 4], [9, 4], [9, -2], [-9, -8]], P.cheese, 2.6); poly(c, [[-9, -8], [9, -2], [-2, -7]], '#ffe58a', 2); for (const [x, y, r] of [[-3, 0, 1.6], [4, 1, 1.2], [-6, -2, 1]]) dot(c, x, y, r, P.cheeseS); },
  poses: { happy: (f) => [30, -74, 26, -88], wait: (f) => [30, -64, 18, -58] }, // a slow, small wave. Somebody is asleep next door.
  face: (c, P2, f) => { if (f.stage === 0) { c.fillStyle = P.skin; c.fillRect(-16, -101, 32, 3); } }, // always a little sleepy
  hairFront: (c) => { soft(c, [[-22, -110], [-8, -119], [8, -119], [22, -110], [24, -98], [12, -108], [0, -110], [-12, -108], [-24, -98]], P.hair, 3.6); curve(c, -14, -114, -4, -118, 6, -117, P.hairH, 2);
    c.save(); c.translate(-24, -128); c.rotate(-0.4); c.beginPath(); c.arc(0, 0, 6, 0.6, 5.7); c.arc(3, -1, 5, 5.3, 1.0, true); c.closePath(); ink(c, P.gold, 2.2); c.restore(); for (const [x, y] of [[26, -138], [34, -112]]) dot(c, x, y, 1.6, '#fff'); },
}), { x: 0, y: -116, s: 0.18 });
