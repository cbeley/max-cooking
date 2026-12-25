// NONNA MAGMA, HEAD TO TOE (MAX-159): small, round, unstoppable. Lava-red hair in a bun, big round gold glasses, black dress, a white apron
// with a heart, a rolling pin in one hand. She says you look thin. Then she feeds you until the sun goes down.
import { doll, skirt, bodice, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#f2c29a', skinS: '#d89a74', lip: '#d23a4a', iris: '#7a4a2a', brow: '#8a8496', blush: '#ff8a7a',
  hair: '#e2382a', hairD: '#9a1f1a', hairH: '#ff8a5a', dress: '#2e2738', dressS: '#140f1c', apron: '#fffaf0', apronS: '#e2d6cc', gold: '#ffc233', pin: '#e8b06a', pinS: '#b8783a', heart: '#e8343a' };

figure('nonna', (c, o) => doll(c, o, {
  P, shadow: 30, left: 'hold',
  arms: { sleeve: P.dress, fore: P.skin, hand: P.skin, cuff: P.dressS, w: 8 },
  hairBack: (c) => soft(c, [[-22, -116], [-27, -100], [-25, -86], [0, -82], [25, -86], [27, -100], [22, -116], [0, -122]], P.hair, 4.5),
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 6 - 3, -12, 6, 8, 2, '#4a3a4a', 2.6); blob(c, d * 7.5, -4, 6.5, 3.8, '#1c1622', 2.8); }
    skirt(c, -54, 16, -10, 25, P.dress, P.dressS);
    path(c, [[-15, -54], [15, -54], [21, -16], [0, -12], [-21, -16]]); ink(c, P.apron, 3.2); shadeIn(c, 6, P.apronS, 0.6);
    for (let i = 0; i < 6; i++) blob(c, -18 + i * 7.2, -14.5, 3.6, 2.6, P.apron, 1.8);
    c.save(); c.translate(0, -34); path(c, [[0, 5], [-7, -1], [-6, -6], [-2, -7], [0, -4], [2, -7], [6, -6], [7, -1]]); ink(c, P.heart, 2.2); c.restore();
    bodice(c, P, P.dress, P.dressS, 'high'); rr(c, -16, -57, 32, 5, 2, P.apron, 2.4);
    dot(c, 0, -73, 2.6, P.gold); c.beginPath(); c.arc(0, -80, 7, 0.4, Math.PI - 0.4); c.lineWidth = 1.4; c.strokeStyle = P.gold; c.stroke();
  },
  prop: (c, P2, f) => { c.rotate(-1.2 + (f.stage === 2 ? Math.sin(f.t * 26) * 0.3 : 0)); rr(c, -4.5, -15, 9, 30, 4, P.pin, 2.6); shine(c, -1.6, -6, 1.4, 6, 0, 0.6); for (const y of [-21, 17]) rr(c, -2.2, y, 4.4, 5, 2, P.pinS, 2.2); },
  face: (c) => { for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 9, -95.5, 8.2, 0, Math.PI * 2); c.lineWidth = 5.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = P.gold; c.stroke(); } line(c, [-1, -96, 1, -96], P.gold, 2.4); dot(c, 13, -80, 1, '#8a5a4a'); },
  hairFront: (c) => {
    soft(c, [[-21, -112], [-10, -120], [10, -120], [21, -112], [24, -100], [14, -108], [0, -110], [-14, -108], [-24, -100]], P.hair, 3.8);
    for (const d of [-1, 1]) { blob(c, d * 22, -98, 5.5, 6, P.hair, 3); curve(c, d * 19, -100, d * 23, -104, d * 26, -98, P.hairH, 1.6); }
    blob(c, 0, -126, 11, 9, P.hair, 4); c.beginPath(); c.arc(0, -126, 5, 3.4, 8.6); c.lineWidth = 2; c.strokeStyle = P.hairD; c.stroke(); curve(c, -8, -127, -6, -133, 1, -134, P.hairH, 2);
    curve(c, -12, -116, -4, -119, 6, -118, P.hairH, 2);
  },
}), { x: 0, y: -108, s: 0.17 });
