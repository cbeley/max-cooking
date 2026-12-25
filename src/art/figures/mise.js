// MISE, HEAD TO TOE (MAX-161, glam MAX-162): Goddess of Having Everything Ready, the salad. Labels things. "Onions: diced. Nerves: also
// diced." A sleek silver ponytail swinging high (her face is open: no veil, no hood), red cat-eye glasses, a white double-breasted jacket
// cut as a bodice, a sage gown with a slit, a gold tape measure worn like a stole, green heels, a labelled jar, and a crisp green aura.
import { doll, bodice, mermaid, aura, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#7a4a32', skinS: '#5a3220', lip: '#d8283c', iris: '#9ab0c8', lid: '#8bbf3a', lidH: '#d8ff8a', brow: '#e8ecf4', blush: '#c05a5a',
  hair: '#d4d8ea', hairD: '#8a90ae', hairH: '#ffffff', coat: '#fffaf0', coatS: '#d8d4e4', gown: '#7fae4a', gownS: '#4a7a2a', tape: '#ffd24a', jar: '#c8f0f4', label: '#8bbf3a', red: '#e2283c' };

figure('mise', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.coat, fore: P.skin, hand: P.skin, cuff: P.coat, nail: P.red, w: 7.5 },
  behind: (c, P2, f) => aura(c, f, '#b8f05a', '#8bbf3a'),
  hairBack: (c, P2, f) => { const sw = Math.sin(f.t * 2.2) * 3; path(c, [[4, -126], [18, -130], [30, -118], [36 + sw, -96], [38 + sw, -70], [30 + sw, -56], [32 + sw * 0.6, -72], [26, -96], [16, -114]]); ink(c, P.hair, 4); curve(c, 22, -120, 32 + sw, -100, 34 + sw, -70, P.hairH, 2.2); curve(c, 18, -116, 27, -96, 28 + sw * 0.6, -74, P.hairD, 1.4); blob(c, 14, -124, 4, 4, P.tape, 2.2); },
  body: (c) => {
    mermaid(c, -52, 13, -26, 11, -4, 22, P.gown, P.gownS, true, P.skin); for (const d of [-1, 1]) poly(c, [[d * 6, -3], [d * 13, -3], [d * 12, 0], [d * 6, 0]], P.label, 2); // green heels under the hem
    bodice(c, P, P.coat, P.coatS, 'v'); for (const d of [-1, 1]) for (const y of [-64, -57]) dot(c, d * 6, y, 1.7, '#ffc233'); rr(c, -14, -54, 28, 4.5, 2, P.gownS, 2.2);
    for (const d of [-1, 1]) { curve(c, d * 9, -78, d * 21, -70, d * 22, -50, OUT, 6.5); curve(c, d * 9, -78, d * 21, -70, d * 22, -50, P.tape, 3.4); } // the tape measure, worn like a stole
  },
  prop: (c) => { rr(c, -7, -9, 14, 16, 3, P.jar, 2.4); rr(c, -8, -11, 16, 4, 1.5, '#a8b0c4', 2); rr(c, -6, -3, 12, 5, 1, '#fff', 1.4); line(c, [-4, -0.5, 4, -0.5], P.label, 1.4); for (const [x, y] of [[-3, 4], [2, 3], [0, 5]]) dot(c, x, y, 1.3, '#4fae4a'); },
  poses: { happy: (f) => [30, -78, 30, -94] }, // two fingers up: ready
  propR: (c, P2, f) => { if (f.eat > 0.05 || f.stage) return; for (const a of [-0.3, 0.1]) { c.save(); c.rotate(a); rr(c, -1.6, -11, 3.2, 9, 1.6, P.skin, 1.8); c.restore(); } },
  face: (c) => { for (const d of [-1, 1]) { c.save(); c.translate(d * 8.5, -96); c.scale(d, 1); path(c, [[-7, -3], [6, -5], [9, -8], [7, 3], [-6, 3]]); c.lineWidth = 4.5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.red; c.stroke(); c.restore(); } line(c, [-1.5, -96, 1.5, -96], P.red, 2); },
  hairFront: (c) => { // sleek to the crown, a side-swept fringe, the forehead and both cheeks clear
    path(c, [[-22, -100], [-22, -114], [-10, -122], [6, -123], [20, -117], [23, -104], [14, -112], [0, -113], [-10, -110], [-17, -102]]); ink(c, P.hair, 3.8);
    curve(c, -14, -116, -2, -121, 12, -118, P.hairH, 2.2); curve(c, -18, -108, -8, -113, 4, -114, P.hairD, 1.4);
  },
}), { x: 0, y: -114, s: 0.18 });
