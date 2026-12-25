// FLAMBE, HEAD TO TOE (MAX-161): Goddess of Showing Off, the dessert. Starts in CAPITALS, says sorry, then the true thing quietly. Hair that is
// a fire on purpose, freckles, a flame-striped corset, giant grey oven mitts she never takes off, and a sparkler for every entrance.
import { doll, skirt, bodice, mermaid, aura, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#fde3cc', skinS: '#efb090', lip: '#e2283c', iris: '#ffa21a', lid: '#ff6a1f', lidH: '#ffc06a', brow: '#d0400f', blush: '#ff8a6a',
  hair: '#ff6a1f', hairD: '#d0400f', hairH: '#ffd24a', corset: '#ff5a3a', corsetS: '#b8200f', skirt: '#ff9a1f', skirtS: '#c8600f', mitt: '#a8a8b8', mittS: '#6e6e80' };

figure('flambe', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hip',
  arms: { sleeve: P.skin, fore: P.mitt, hand: P.mitt, w: 10 },
  behind: (c, P2, f) => aura(c, f, '#ffd24a', '#ff5a1f'),
  hairBack: (c, P2, f) => { const w = Math.sin(f.t * 8) * 2; path(c, [[-24, -86], [-30, -108], [-26, -124], [-18, -116], [-14, -138 + w], [-4, -124], [4, -146 - w], [10, -124], [20, -138 + w], [22, -116], [30, -122], [30, -100], [24, -86]]); ink(c, P.hair, 4); curve(c, -10, -120, -6, -130, 0, -134, P.hairH, 2.4); curve(c, 14, -118, 18, -126, 18, -130, P.hairH, 2); },
  body: (c) => {
    mermaid(c, -52, 13, -26, 11, -4, 25, P.skirt, P.skirtS, true, P.skin); for (const d of [-1, 1]) poly(c, [[d * 6, -3], [d * 13, -3], [d * 12, 0], [d * 6, 0]], P.corsetS, 2);
    for (let i = 0; i < 5; i++) { const x = -18 + i * 9; poly(c, [[x - 4, -4], [x, -14 - (i % 2) * 4], [x + 4, -4]], '#ffd24a', 0); } // flames licking up the hem
    bodice(c, P, P.corset, P.corsetS, 'sweet'); for (const x of [-9, -3, 3, 9]) { c.beginPath(); c.moveTo(x, -52); c.quadraticCurveTo(x + 3, -60, x, -70); c.lineWidth = 2; c.strokeStyle = '#ffd24a'; c.stroke(); }
    rr(c, -13, -53, 26, 4, 1.5, '#ffd24a', 2);
  },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; line(c, [0, -2, 4, -22], '#5a5a6a', 1.8); for (let i = 0; i < 7; i++) { const a = i * 0.9 + f.t * 6, r = 5 + (i % 2) * 3; line(c, [4, -22, 4 + Math.cos(a) * r, -22 + Math.sin(a) * r], i % 2 ? '#fff6a8' : '#ffc233', 1.6); } },
  face: (c) => { for (const [x, y] of [[-14, -90], [-11, -87], [-16, -86], [14, -90], [11, -87], [16, -86]]) dot(c, x, y, 0.9, '#d0602a'); },
  hairFront: (c) => { path(c, [[-22, -108], [-14, -118], [0, -120], [14, -118], [22, -108], [24, -94], [16, -102], [12, -96], [6, -106], [0, -100], [-6, -106], [-12, -96], [-16, -102], [-24, -94]]); ink(c, P.hair, 3.6); curve(c, -14, -112, -4, -117, 6, -116, P.hairH, 2); },
}), { x: 0, y: -114, s: 0.17 });
