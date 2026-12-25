// HANGRY, HEAD TO TOE (MAX-161): Goddess of the Hour Before Lunch, the starter. Two voices: a siege before a bite, your favourite auntie after.
// Golden hair in two buns skewered with chopsticks, a blue laced bodice, puffed sleeves, a pink lunchbox. Furious, she is very furious.
import { doll, skirt, bodice, soft, curve, line, blob, rr, poly, dot, shine, path, ink, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#f2c49a', skinS: '#d8946a', lip: '#c2506a', iris: '#5a3a1a', lid: '#e0a070', brow: '#7a4a1a', blush: '#ff8a7a',
  hair: '#f2c040', hairD: '#c08a1a', hairH: '#fff0a0', dress: '#2f6fe0', dressS: '#1a44a0', blouse: '#fffaf0', lace: '#ffc233', box: '#ff8ac0', boxS: '#d04a8a', spoon: '#e0a060' };

figure('hangry', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.blouse, fore: P.skin, hand: P.skin, w: 8 },
  hairBack: (c) => soft(c, [[-22, -118], [-27, -100], [-25, -84], [0, -80], [25, -84], [27, -100], [22, -118], [0, -124]], P.hair, 4.5),
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 5.5 - 3, -16, 6, 12, 2, P.skin, 2.6); blob(c, d * 7, -4, 6, 3.6, '#5a2a1a', 2.6); }
    skirt(c, -50, 14, -16, 22, P.dress, P.dressS, true);
    bodice(c, P, P.blouse, null, 'sweet'); path(c, [[-12, -50], [12, -50], [14, -66], [-14, -66]]); ink(c, P.dress, 3.2);
    for (let i = 0; i < 4; i++) { const y = -63 + i * 3.5; line(c, [-4, y, 4, y + 3.5], P.lace, 1.4); line(c, [4, y, -4, y + 3.5], P.lace, 1.4); }
    for (const d of [-1, 1]) blob(c, d * 19, -70, 7, 6, P.blouse, 3); // puffed sleeves
  },
  prop: (c) => { rr(c, -9, -6, 18, 13, 3, P.box, 2.6); c.beginPath(); c.arc(0, -6, 5, Math.PI, 0); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.boxS; c.stroke(); blob(c, 0, 0.5, 3.4, 3, '#fff', 1.6); for (const x of [-1.2, 1.2]) dot(c, x, 0, 0.6, OUT); },
  poses: { happy: (f) => [30, -78, 34, -96 + Math.sin(f.t * 9) * 3] },
  hairFront: (c) => {
    for (const d of [-1, 1]) { c.save(); c.translate(d * 20, -122); c.rotate(d * 1.25); rr(c, -1.6, -17, 3.2, 22, 1.6, P.spoon, 2); c.restore(); c.save(); c.translate(d * 20, -122); c.rotate(d * 0.85); rr(c, -1.6, -16, 3.2, 20, 1.6, '#c07a3a', 2); c.restore(); blob(c, d * 20, -122, 10, 9, P.hair, 3.8); curve(c, d * 15, -125, d * 19, -129, d * 25, -125, P.hairH, 1.8); }
    soft(c, [[-21, -110], [-8, -118], [8, -118], [21, -110], [24, -96], [14, -106], [0, -108], [-14, -106], [-24, -96]], P.hair, 3.6); curve(c, -14, -112, -4, -116, 6, -115, P.hairH, 2);
  },
}), { x: 0, y: -114, s: 0.17 });
