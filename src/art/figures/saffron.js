// SAFFRON SPARKLE, HEAD TO TOE (MAX-161): the Tasteburst Judge. Golden drill curls, violet eyes, a white judge's coat with a pink sash and a
// rosette, a tasting spoon. Every great dish blows her coat clean off (into croissants), so there is always a croissant somewhere about her.
import { doll, skirt, bodice, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#fde6d4', skinS: '#efb49a', lip: '#ff3d7e', iris: '#a05ae0', lid: '#ff8ac0', lidH: '#ffd0e4', brow: '#c8901a', blush: '#ff9ab8',
  hair: '#ffd24a', hairD: '#d89a1a', hairH: '#fff4b0', coat: '#fffaf0', coatS: '#e0d8ec', sash: '#ff4fa8', gold: '#ffc233', spoon: '#d8dce8', crois: '#f0b050', croisS: '#c07a20' };
function croissant(c) { for (const [x, r] of [[-6, 3.5], [-2.5, 4.5], [2.5, 4.5], [6, 3.5]]) blob(c, x, Math.abs(x) * 0.4, r, r * 0.9, P.crois, 1.8); line(c, [-2.5, -3, -2.5, 3], P.croisS, 1); line(c, [2.5, -3, 2.5, 3], P.croisS, 1); }

figure('saffron', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.coat, fore: P.coat, hand: P.skin, cuff: P.sash, w: 8 },
  hairBack: (c) => { soft(c, [[-23, -120], [-28, -100], [0, -94], [28, -100], [23, -120], [0, -126]], P.hair, 4.5); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const y = -96 + i * 9, r = 6.5 - i * 0.5; blob(c, d * 28, y, r, 5.5, P.hair, 3); curve(c, d * 24, y - 1, d * 28, y - 4, d * 32, y - 1, P.hairH, 1.4); } }, // drill curls
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 5.5 - 3, -16, 6, 12, 2, P.skin, 2.6); blob(c, d * 7, -4, 6, 3.6, P.sash, 2.6); line(c, [d * 4, -3, d * 3, 0], OUT, 2.2); }
    skirt(c, -50, 14, -14, 22, P.coat, P.coatS, true); line(c, [0, -50, 0, -16], P.coatS, 1.6);
    bodice(c, P, P.coat, P.coatS, 'high'); for (const y of [-64, -56]) for (const d of [-1, 1]) dot(c, d * 5, y, 1.5, P.gold);
    path(c, [[-16, -72], [-10, -74], [16, -50], [12, -46]]); ink(c, P.sash, 2.4); // the sash
    c.save(); c.translate(-9, -62); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; blob(c, Math.cos(a) * 4, Math.sin(a) * 4, 2.4, 2.4, P.sash, 1.4); } blob(c, 0, 0, 3.4, 3.4, P.gold, 1.6); poly(c, [[-2, 3], [-4, 10], [0, 7]], P.sash, 1.4); poly(c, [[2, 3], [4, 10], [0, 7]], P.sash, 1.4); c.restore();
  },
  prop: (c) => { c.rotate(-0.3); croissant(c); },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; c.rotate(0.4); rr(c, -1.2, -16, 2.4, 14, 1, P.spoon, 1.6); blob(c, 0, -18, 3.4, 4.4, P.spoon, 1.8); shine(c, -1, -19, 1, 1.6, 0, 0.8); },
  poses: { happy: (f) => [31, -76, 32, -92 + Math.sin(f.t * 5) * 2] },
  hairFront: (c) => { soft(c, [[-22, -110], [-8, -120], [8, -120], [22, -110], [24, -96], [16, -104], [10, -100], [4, -106], [-2, -100], [-8, -106], [-14, -100], [-24, -96]], P.hair, 3.6); curve(c, -14, -113, -4, -118, 8, -117, P.hairH, 2.2);
    c.save(); c.translate(16, -118); c.rotate(0.3); for (const d of [-1, 1]) soft(c, [[0, 0], [d * 7, -4], [d * 8, 3]], P.sash, 2); blob(c, 0, 0, 2.2, 2.2, P.sash, 1.6); c.restore(); },
}), { x: 0, y: -114, s: 0.17 });
