// UMAMI, HEAD TO TOE (MAX-161): Goddess of the Fifth Taste, the soup. Cool, slow, amused: hair like long green kelp to her knees, dark
// glasses she looks over, a burnt-orange slip dress, long green gloves, a HELLO name tag nobody can read, a bowl of broth held level.
import { doll, skirt, bodice, mermaid, aura, soft, curve, line, blob, rr, poly, dot, shine, path, ink, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#c98a5a', skinS: '#a0623a', lip: '#a3463a', iris: '#3fc9a0', lid: '#2f7a4b', lidH: '#7fe0a8', brow: '#1f3a24', blush: '#e07a5a',
  hair: '#1f5a34', hairD: '#103a20', hairH: '#4fae6a', dress: '#d0652a', dressS: '#94400f', glove: '#2f8a4a', bowl: '#e8343a', broth: '#e8a040' };

figure('umami', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.skin, fore: P.glove, hand: P.glove, w: 7 },
  behind: (c, P2, f) => aura(c, f, '#7fe0c0', '#2f9a6a'),
  hairBack: (c) => { soft(c, [[-24, -122], [-32, -100], [-34, -60], [-32, -24], [-22, -18], [-20, -60], [20, -60], [22, -18], [32, -24], [34, -60], [32, -100], [24, -122], [0, -128]], P.hair, 4.5); for (const d of [-1, 1]) for (const x of [26, 30]) curve(c, d * x, -96, d * (x + 1), -60, d * (x - 2), -26, P.hairD, 1.8); for (const d of [-1, 1]) curve(c, d * 28, -110, d * 33, -80, d * 30, -40, P.hairH, 2.2); },
  body: (c) => {
    mermaid(c, -52, 13, -26, 11, -4, 22, P.dress, P.dressS, true, P.skin); for (const d of [-1, 1]) poly(c, [[d * 6, -3], [d * 13, -3], [d * 12, 0], [d * 6, 0]], P.glove, 2);
    bodice(c, P, P.dress, P.dressS, 'v'); for (const d of [-1, 1]) line(c, [d * 10, -73, d * 13, -84], P.dressS, 1.4);
    rr(c, -15, -66, 11, 7, 1.5, '#fff', 2); rr(c, -15, -66, 11, 2.6, 1, '#e8343a', 0); line(c, [-13, -61, -7, -61], OUT, 1);
  },
  prop: (c) => { blob(c, 0, -2, 10, 3, P.broth, 2.4); path(c, [[-10, -2], [10, -2], [7, 6], [-7, 6]]); ink(c, P.bowl, 2.6); for (const x of [-3, 3]) curve(c, x, -6, x + 2, -10, x, -15, 'rgba(255,255,255,.8)', 1.4); },
  poses: { happy: (f) => [30, -70, 22, -78], wait: (f) => [31, -62, 18, -55] },
  face: (c, P2, f) => { if (f.eat > 0.05 || f.blink) return; for (const d of [-1, 1]) { path(c, [[d * 2, -96], [d * 16, -97], [d * 15, -91], [d * 4, -91]]); ink(c, '#1a1424', 2.2); } line(c, [-2, -95, 2, -95], OUT, 2); shine(c, -11, -95, 2.4, 1, -0.2, 0.6); }, // over the glasses
  hairFront: (c) => { soft(c, [[-23, -112], [-8, -121], [8, -121], [23, -112], [26, -94], [16, -106], [2, -110], [-12, -106], [-26, -94]], P.hair, 3.8); curve(c, -16, -114, -4, -119, 8, -117, P.hairH, 2.2); },
}), { x: 0, y: -114, s: 0.18 });
