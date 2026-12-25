// GLORBULON, HEAD TO TOE (MAX-159): Devourer of Moons, Lover of Brunch. A head that is a little galaxy (purple, starry, two golden eyes,
// one behind a monocle) under a beret, a tuxedo with a pink bow tie, a planet's rainbow ring around his middle, a fork with a tiny moon on it.
import { doll, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT, TAU } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#fffaf0', skinS: '#d8d4ea', iris: '#ffc233', brow: '#2b1030', blush: '#ff8ac0', lip: '#ff4f8a',
  head: '#5a2fc0', headD: '#2e1470', headH: '#b48cff', suit: '#24245e', suitS: '#12123a', shirt: '#fffaf0', pink: '#ff4f9a', gold: '#ffc233', beret: '#3a2a9a' };
const RING = ['#ff5a6e', '#ffc233', '#7ae05a', '#4fc8ff', '#b06bff'];
function ring(c, t, half) { c.save(); c.translate(0, -48); c.rotate(-0.12); for (let i = 0; i < RING.length; i++) { c.beginPath(); c.ellipse(0, 0, 40 - i * 2.4, 10 - i * 0.6, 0, half ? 0 : Math.PI, half ? Math.PI : TAU); c.lineWidth = i === 0 ? 9 : 2.4; c.strokeStyle = i === 0 ? OUT : RING[i]; c.stroke(); } c.restore(); }

figure('glorbulon', (c, o) => doll(c, o, {
  P, shadow: 30, left: 'hip',
  arms: { sleeve: P.suit, fore: P.suit, hand: '#fffaf0', cuff: P.shirt, w: 8 },
  behind: (c, P2, f) => ring(c, f.t, false),
  body: (c, P2, f) => {
    for (const d of [-1, 1]) { rr(c, d * 7 - 5, -28, 10, 22, 3, P.suit, 3); blob(c, d * 8.5, -5, 8, 4.4, '#141030', 3); shine(c, d * 8.5 - 3, -6.5, 2, 0.9, 0, 0.7); }
    const tr = [[-20, -72], [20, -72], [22, -48], [20, -26], [-20, -26], [-22, -48]]; path(c, tr); ink(c, P.suit, 4); shadeIn(c, 12, P.suitS, 0.5);
    path(c, [[-8, -72], [8, -72], [4, -40], [-4, -40]]); ink(c, P.shirt, 2.6); for (const y of [-60, -52, -45]) dot(c, 0, y, 1.4, P.gold);
    for (const d of [-1, 1]) poly(c, [[d * 8, -72], [d * 16, -70], [d * 5, -46]], '#3a3a8a', 2.2);
    c.save(); c.translate(0, -70); for (const d of [-1, 1]) soft(c, [[0, 0], [d * 8, -4], [d * 9, 4]], P.pink, 2.2); blob(c, 0, 0, 2.6, 2.6, P.pink, 2); c.restore();
    ring(c, f.t, true);
  },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; rr(c, -1.5, -4, 3, 16, 1, '#e0e4f0', 1.8); for (const x of [-3, 0, 3]) line(c, [x, -4, x, -12], '#e0e4f0', 1.6); line(c, [-3.5, -4, 3.5, -4], OUT, 1.2); blob(c, 0, -16, 5.5, 5.5, '#fff6d0', 2.2); for (const [a, b] of [[-2, -17], [1.5, -14.5], [1, -18.5]]) dot(c, a, b, 1, '#d8c88a'); },
  poses: { happy: (f) => [30, -78, 34, -92] },
  drawHead: (c, P2, f) => {
    blob(c, 0, -98, 27, 26, P.head, 4); c.save(); c.beginPath(); c.arc(0, -98, 25, 0, TAU); c.clip(); blob(c, 10, -88, 22, 20, P.headD, 0); c.globalAlpha = 0.7; blob(c, -8, -104, 14, 8, P.headH, 0); c.globalAlpha = 1;
    for (const [x, y, r] of [[-15, -86, 1.4], [12, -112, 1.2], [18, -96, 1.6], [-4, -116, 1], [-18, -104, 1], [6, -82, 1.2]]) dot(c, x, y, r, '#fff'); c.restore();
    const shut = f.eat > 0.05 || f.blink;
    for (const d of [-1, 1]) { const x = d * 10, y = -99; if (shut) { curve(c, x - 6, y + 1, x, y - 5, x + 6, y + 1, OUT, 2.8); continue; } blob(c, x, y, 6.5, 6.5, P.iris, 2.6); dot(c, x + (f.stage === 1 ? 1.6 : 0), y, f.stage === 2 ? 1.6 : 3, OUT); dot(c, x - 2, y - 2, 1.4, '#fff'); }
    c.beginPath(); c.arc(10, -99, 9, 0, TAU); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = P.gold; c.stroke(); curve(c, 18, -95, 22, -84, 19, -74, P.gold, 1.4); // the monocle
    if (f.stage === 2) soft(c, [[-9, -86], [9, -86], [6, -80], [-6, -80]], '#8e2338', 2.4); else { path(c, [[-9, -87], [9, -87], [6, -82], [-6, -82]]); ink(c, '#fff', 2.4); line(c, [-9, -87, 9, -87], OUT, 2.2); }
    for (const d of [-1, 1]) line(c, [d * 4, -110 - (f.stage === 2 ? -3 : 0), d * 15, -112 + (f.stage === 2 ? 3 : 0)], '#e0d0ff', 2.2);
    c.save(); c.translate(-2, -120); c.rotate(-0.2); blob(c, 0, 0, 20, 7, P.beret, 3.6); dot(c, 3, -7, 2.4, P.beret); shine(c, -9, -2, 5, 1.6, -0.1, 0.5); c.restore();
  },
}), { x: 0, y: -114, s: 0.18 });
