// AL DENTE, HEAD TO TOE (MAX-161): God of Firm Boundaries, the bill. Deep, dry, exact; says no the way other men say your name. Tall in a
// wine-red three-piece suit, black hair slicked back with one curl that will not obey (al dente), a pocket watch set to nine minutes, the bill.
import { doll, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { plain: true, skin: '#e8b48a', skinS: '#c4865e', lip: '#a35a4a', iris: '#4a2a1a', brow: '#1a1018', blush: '#e08a7a',
  hair: '#1f1620', hairH: '#5a4a6a', suit: '#7d2740', suitS: '#4e1426', suitH: '#b04a68', shirt: '#fffaf0', tie: '#1f1620', gold: '#ffc233', noodle: '#f5d070' };

figure('al', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'hold',
  arms: { sleeve: P.suit, fore: P.suit, hand: P.skin, cuff: P.shirt, w: 8.5 },
  hairBack: (c) => soft(c, [[-22, -116], [-25, -98], [-22, -88], [0, -92], [22, -88], [25, -98], [22, -116], [0, -122]], P.hair, 4.5),
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 7 - 5, -36, 10, 32, 3, P.suit, 3); blob(c, d * 8.5, -4, 7.5, 3.8, '#141018', 2.8); shine(c, d * 8.5 - 3, -5.5, 2, 0.8, 0, 0.7); }
    const j = [[-21, -72], [21, -72], [22, -48], [20, -32], [-20, -32], [-22, -48]]; path(c, j); ink(c, P.suit, 4); shadeIn(c, 12, P.suitS, 0.5);
    soft(c, [[-21, -70], [-10, -80], [-5, -86], [5, -86], [10, -80], [21, -70], [0, -72]], P.skin, 3.5);
    path(c, [[-8, -78], [8, -78], [4, -50], [-4, -50]]); ink(c, P.shirt, 2.4); path(c, [[-2, -76], [2, -76], [3, -56], [0, -52], [-3, -56]]); ink(c, P.tie, 1.8);
    for (const d of [-1, 1]) poly(c, [[d * 8, -78], [d * 16, -72], [d * 7, -48]], P.suitH, 2.2);
    curve(c, 6, -48, 12, -44, 16, -48, P.gold, 1.6); blob(c, 16, -46, 3, 3, P.gold, 1.6); line(c, [16, -46, 16, -48.5], OUT, 0.9); line(c, [16, -46, 17.6, -45], OUT, 0.9); // nine minutes past
  },
  prop: (c) => { c.rotate(0.15); path(c, [[-7, -11], [7, -11], [7, 9], [4, 7], [1, 9], [-2, 7], [-5, 9], [-7, 7]]); ink(c, '#fffaf0', 2.2); for (const y of [-7, -4, -1]) line(c, [-4, y, 4, y], '#b8b0c8', 1); line(c, [-4, 3, 4, 3], OUT, 1.6); },
  poses: { happy: (f) => [30, -66, 24, -56], wait: (f) => [30, -66, 24, -56] }, // he does not wave. He holds eye contact.
  face: (c, P2, f) => { if (f.stage === 0) for (const d of [-1, 1]) line(c, [d * 3, -102.5, d * 15, -103.5], P.brow, 3); },
  hairFront: (c) => { soft(c, [[-22, -108], [-14, -119], [4, -122], [20, -116], [24, -102], [14, -110], [0, -112], [-14, -110], [-24, -100]], P.hair, 3.8); curve(c, -16, -112, -2, -118, 14, -114, P.hairH, 1.8);
    c.beginPath(); c.moveTo(2, -118); c.bezierCurveTo(10, -132, 18, -122, 10, -120); c.bezierCurveTo(4, -119, 6, -126, 11, -126); c.lineWidth = 5; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = P.noodle; c.stroke(); }, // the one curl. Firm to the bite.
}), { x: 0, y: -112, s: 0.17 });
