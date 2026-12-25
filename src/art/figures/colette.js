// COLETTE PAN, HEAD TO TOE (MAX-159): the critic. A glossy indigo bob with the fringe over one eye, porcelain skin, wine lips, a fitted
// midnight skirt suit with a red bow at the throat, red heels, a notebook in one hand and a pencil held up like a verdict in the other.
import { doll, skirt, bodice, legs, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#fdeef0', skinS: '#e9b9c4', lip: '#b3123a', iris: '#d63a8a', lid: '#7a52c8', lidH: '#b9a0ff', brow: '#1d1440', blush: '#ff9ab0',
  hair: '#2c2166', hairD: '#150e3a', hairM: '#4d3fa8', hairH: '#8f80ff', suit: '#2a2a6e', suitS: '#15154a', suitH: '#5050b0', red: '#e2283c', paper: '#fffaf0' };

figure('colette', (c, o) => doll(c, o, {
  P, shadow: 24, left: 'hold',
  arms: { sleeve: P.suit, fore: P.suit, hand: P.skin, cuff: '#fff', nail: P.red },
  hairBack: (c) => soft(c, [[-24, -120], [-31, -100], [-29, -78], [-20, -72], [0, -76], [20, -72], [29, -78], [31, -100], [24, -120], [0, -126]], P.hair, 4.5),
  body: (c) => {
    legs(c, P, 5.5, -20, '#3a2a5a', P.red, true);
    skirt(c, -52, 13, -18, 13.5, P.suit, P.suitS); line(c, [1, -30, 1, -19], P.suitS, 1.6); // the slit
    bodice(c, P, P.suit, P.suitS, 'v');
    for (const d of [-1, 1]) poly(c, [[d * 2, -62], [d * 9, -75], [d * 15, -71], [d * 6, -56]], P.suitH, 2.4); // lapels
    for (const y of [-57, -51]) dot(c, 0, y, 1.6, '#ffc233'); rr(c, -14, -54, 28, 4, 1.5, P.suitS, 0);
    // the bow at the throat
    c.save(); c.translate(0, -79); for (const d of [-1, 1]) soft(c, [[0, 0], [d * 7, -4], [d * 8, 3]], P.red, 2.2); blob(c, 0, 0, 2.4, 2.4, P.red, 2); c.restore();
  },
  prop: (c) => { c.rotate(0.25); rr(c, -7, -9, 14, 17, 2, P.paper, 2.4); for (const y of [-4, 0, 4]) line(c, [-4, y, 4, y], '#b9b0d0', 1.2); line(c, [-4, -6, 3, 5], P.red, 1.8); line(c, [3, -6, -4, 5], P.red, 1.8); rr(c, -7, -10, 14, 3, 1, P.red, 1.8); },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; c.rotate(0.35); rr(c, -1.6, -16, 3.2, 16, 1, '#ffc233', 1.8); poly(c, [[-1.6, -16], [1.6, -16], [0, -20]], '#f5d6a8', 1.4); dot(c, 0, -19.5, 0.8, OUT); rr(c, -1.6, -2, 3.2, 3, 0.5, '#ff8fb0', 1.4); },
  poses: { happy: (f) => [31, -70, 35, -84 + Math.sin(f.t * 2) * 1.5] },
  face: (c) => { dot(c, 13, -84, 1, OUT); }, // the beauty mark
  hairFront: (c) => {
    // the bob's crown, and the fringe swept down over her right eye (your left)
    soft(c, [[-23, -112], [-12, -122], [6, -123], [22, -116], [25, -104], [17, -108], [6, -112], [-4, -108]], P.hair, 3.8);
    path(c, [[6, -118], [-8, -117], [-20, -110], [-25, -98], [-24, -84], [-18, -80], [-14, -90], [-4, -98], [4, -108]]); ink(c, P.hair, 3.8);
    curve(c, 2, -116, -14, -112, -20, -96, P.hairH, 2.4); curve(c, -2, -110, -12, -104, -17, -90, P.hairM, 1.8); curve(c, 10, -119, 18, -116, 22, -108, P.hairM, 2);
    for (const d of [-1, 1]) { path(c, [[d * 24, -102], [d * 30, -86], [d * 27, -74], [d * 20, -78], [d * 22, -92]]); ink(c, P.hair, 3.2); }
    curve(c, 27, -90, 28, -82, 25, -76, P.hairH, 1.6);
  },
}), { x: 0, y: -104, s: 0.17 });
