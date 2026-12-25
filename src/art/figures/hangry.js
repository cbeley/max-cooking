// HANGRY, HEAD TO TOE (MAX-161, glam MAX-162): Goddess of the Hour Before Lunch, the starter. Two voices: a siege before a bite, your
// favourite auntie after. A tumble of golden waves to the waist with a blue bow on top, off-shoulder puffed sleeves, a laced blue bodice, a
// blue gown with a slit, gold heels, a pink lunchbox, and a hungry orange aura that flickers.
import { doll, bodice, mermaid, aura, soft, curve, line, blob, rr, poly, dot, shine, path, ink, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#f2c49a', skinS: '#d8946a', lip: '#e2385a', iris: '#5a3a1a', lid: '#ff9a5a', lidH: '#ffd0a0', brow: '#9a5a1a', blush: '#ff8a7a',
  hair: '#f5c440', hairD: '#c88a1a', hairH: '#fff4b0', dress: '#2f6fe0', dressS: '#1a44a0', blouse: '#fffaf0', lace: '#ffc233', box: '#ff8ac0', boxS: '#d04a8a' };

figure('hangry', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.skin, fore: P.skin, hand: P.skin, nail: P.lip, w: 7.5 },
  behind: (c, P2, f) => aura(c, f, '#ffb04a', '#ff7a2a'),
  hairBack: (c, P2, f) => { const b = Math.sin(f.t * 3) * 1.5; soft(c, [[-24, -122], [-34, -100], [-36 + b, -74], [-32 + b, -54], [-22, -48], [-18, -70], [18, -70], [22, -48], [32 - b, -54], [36 - b, -74], [34, -100], [24, -122], [0, -128]], P.hair, 4.5);
    for (const d of [-1, 1]) for (const [y, r] of [[-96, 8], [-78, 8.5], [-60, 8]]) { blob(c, d * (30 - (y + 60) * -0.05), y, r, r * 0.9, P.hair, 3); curve(c, d * 25, y - 2, d * 30, y - 6, d * 35, y - 2, P.hairH, 1.8); } },
  body: (c) => {
    mermaid(c, -52, 13, -26, 11, -4, 24, P.dress, P.dressS, true, P.skin); for (const d of [-1, 1]) poly(c, [[d * 6, -3], [d * 13, -3], [d * 12, 0], [d * 6, 0]], P.lace, 2);
    bodice(c, P, P.dress, P.dressS, 'sweet'); for (let i = 0; i < 4; i++) { const y = -68 + i * 4; line(c, [-4, y, 4, y + 4], P.lace, 1.4); line(c, [4, y, -4, y + 4], P.lace, 1.4); }
    for (const d of [-1, 1]) { blob(c, d * 20, -68, 7, 5.5, P.blouse, 3); line(c, [d * 14, -71, d * 26, -66], '#e8e0f0', 1.2); } // off-shoulder puffs
  },
  prop: (c) => { rr(c, -9, -6, 18, 13, 3, P.box, 2.6); c.beginPath(); c.arc(0, -6, 5, Math.PI, 0); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.boxS; c.stroke(); blob(c, 0, 0.5, 3.4, 3, '#fff', 1.6); for (const x of [-1.2, 1.2]) dot(c, x, 0, 0.6, OUT); },
  poses: { happy: (f) => [30, -78, 34, -96 + Math.sin(f.t * 9) * 3], wait: (f) => [31, -62, 17, -55] },
  hairFront: (c) => {
    soft(c, [[-23, -110], [-10, -122], [10, -122], [23, -110], [26, -92], [16, -106], [4, -112], [-8, -108], [-18, -100], [-26, -90]], P.hair, 3.8); curve(c, -16, -114, -4, -120, 8, -118, P.hairH, 2.4); curve(c, 12, -116, 20, -110, 22, -100, P.hairD, 1.6);
    c.save(); c.translate(10, -124); c.rotate(0.25); for (const d of [-1, 1]) soft(c, [[0, 0], [d * 9, -5], [d * 10, 4]], P.dress, 2.4); blob(c, 0, 0, 2.8, 2.8, P.dress, 2); c.restore();
  },
}), { x: 0, y: -114, s: 0.17 });
