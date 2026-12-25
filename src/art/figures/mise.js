// MISE, HEAD TO TOE (MAX-161): Goddess of Having Everything Ready, the salad. Labels things. "Onions: diced. Nerves: also diced." Long silver
// hair, red reading glasses, a spotless double-breasted chef's jacket, a tape measure round her neck, a labelled jar in one hand.
import { doll, skirt, bodice, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#7a4a32', skinS: '#5a3220', lip: '#c8283c', iris: '#9ab0c8', lid: '#8bbf3a', lidH: '#c8f07a', brow: '#d8dce8', blush: '#c05a5a',
  hair: '#c4c8de', hairD: '#8a90ae', hairH: '#f4f6ff', coat: '#fffaf0', coatS: '#d8d4e4', tape: '#ffd24a', trouser: '#3a3a4a', jar: '#c8f0f4', label: '#8bbf3a', red: '#e2283c' };

figure('mise', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.coat, fore: P.coat, hand: P.skin, cuff: P.coatS, w: 8 },
  hairBack: (c) => { soft(c, [[-24, -120], [-31, -100], [-31, -64], [-24, -54], [-18, -64], [18, -64], [24, -54], [31, -64], [31, -100], [24, -120], [0, -126]], P.hair, 4.5); for (const d of [-1, 1]) curve(c, d * 27, -100, d * 28, -80, d * 25, -60, P.hairD, 1.8); },
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 6.5 - 4, -26, 8, 22, 3, P.trouser, 2.8); blob(c, d * 8, -4, 6.5, 3.6, '#1a1424', 2.6); }
    const j = [[-20, -72], [20, -72], [21, -48], [19, -24], [-19, -24], [-21, -48]]; path(c, j); ink(c, P.coat, 4); shadeIn(c, 12, P.coatS, 0.6);
    for (const d of [-1, 1]) for (const y of [-62, -52, -42]) dot(c, d * 7, y, 1.8, '#3a3a4a'); line(c, [0, -72, 0, -24], P.coatS, 1.4);
    soft(c, [[-21, -70], [-10, -80], [-5, -86], [5, -86], [10, -80], [21, -70], [0, -72]], P.skin, 3.5); rr(c, -9, -76, 18, 5, 2, P.coat, 2.4);
    for (const d of [-1, 1]) { line(c, [d * 7, -77, d * 9, -46], OUT, 5); line(c, [d * 7, -77, d * 9, -46], P.tape, 2.6); for (let y = -74; y < -48; y += 4) line(c, [d * 8 - 1, y, d * 8 + 1, y], OUT, 0.8); }
  },
  prop: (c) => { rr(c, -7, -9, 14, 16, 3, P.jar, 2.4); rr(c, -8, -11, 16, 4, 1.5, '#a8b0c4', 2); rr(c, -6, -3, 12, 5, 1, '#fff', 1.4); line(c, [-4, -0.5, 4, -0.5], P.label, 1.4); for (const [x, y] of [[-3, 4], [2, 3], [0, 5]]) dot(c, x, y, 1.3, '#4fae4a'); },
  poses: { happy: (f) => [30, -78, 30, -94] }, // two fingers up: ready
  propR: (c, P2, f) => { if (f.eat > 0.05 || f.stage) return; for (const a of [-0.3, 0.1]) { c.save(); c.rotate(a); rr(c, -1.6, -11, 3.2, 9, 1.6, P.skin, 1.8); c.restore(); } },
  face: (c, P2, f) => { for (const d of [-1, 1]) { rr(c, d * 8.5 - 7, -100, 14, 9, 3, null, 0); c.beginPath(); c.roundRect(d * 8.5 - 7, -100, 14, 9, 3); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.red; c.stroke(); } line(c, [-1.5, -96, 1.5, -96], P.red, 2); },
  hairFront: (c) => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); path(c, [[1, -120], [14, -118], [23, -110], [26, -94], [24, -80], [19, -92], [14, -104], [2, -108]]); ink(c, P.hair, 3.6); curve(c, 4, -116, 16, -114, 21, -98, P.hairD, 1.6); curve(c, 6, -118, 14, -117, 18, -110, P.hairH, 1.6); c.restore(); } line(c, [0, -120, 0, -108], OUT, 1.6); },
}), { x: 0, y: -114, s: 0.18 });
