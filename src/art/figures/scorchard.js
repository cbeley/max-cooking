// SCORCHARD, HEAD TO TOE (MAX-159): dragon, critic, very dry mouth. A red dragon in a wrestler's stance: little horns, gold eyes, a toothy
// grin, green wings, a tail with a flame on the end, the championship belt he won from a hot sauce, and a microphone for the promo.
import { doll, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#ec4424', skinS: '#b0220f', skinH: '#ffb08a', belly: '#ffd9a0', lip: '#8e2338', iris: '#ffc233', brow: '#5a0a0a', blush: '#ff8a5a',
  wing: '#3fbf5a', wingS: '#1f7f3a', horn: '#fff0c8', gold: '#ffc233', goldS: '#d6800f', shorts: '#7436e0', boot: '#2b1030', mic: '#c8ccd8' };

figure('scorchard', (c, o) => doll(c, o, {
  P, shadow: 32, left: 'hip',
  arms: { sleeve: P.skin, fore: P.skin, hand: P.skin, w: 9 },
  behind: (c, P2, f) => {
    const flap = Math.sin(f.t * (f.stage === 2 ? 14 : 2.4)) * 0.12;
    for (const d of [-1, 1]) { c.save(); c.translate(d * 14, -66); c.rotate(d * (0.2 + flap)); c.scale(d, 1); path(c, [[0, 0], [16, -22], [34, -26], [30, -14], [38, -8], [28, 0], [32, 8], [14, 6]]); ink(c, P.wing, 3.6); for (const [x, y] of [[16, -22], [28, 0]]) line(c, [2, 0, x, y], P.wingS, 2); c.restore(); }
    c.save(); c.translate(14, -16); curve(c, 0, 0, 20, 4, 26, -14, OUT, 13); curve(c, 0, 0, 20, 4, 26, -14, P.skin, 7); const fl = Math.sin(f.t * 12) * 2; soft(c, [[26, -14], [22, -24 + fl], [28, -34], [30, -24], [35, -28 + fl], [32, -14]], '#ffc233', 2.4); c.restore();
  },
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 8 - 5.5, -24, 11, 20, 4, P.skin, 3); blob(c, d * 9.5, -5, 8.5, 5, P.boot, 3); for (const x of [-3, 0, 3]) dot(c, d * 9.5 + x, -2, 1.2, P.horn); }
    path(c, [[-18, -32], [18, -32], [20, -18], [-20, -18]]); ink(c, P.shorts, 3.4); line(c, [0, -32, 0, -22], '#4a1f9a', 1.8);
    const tr = [[-22, -72], [22, -72], [24, -50], [18, -30], [-18, -30], [-24, -50]]; path(c, tr); ink(c, P.skin, 4); shadeIn(c, 12, P.skinS, 0.45);
    path(c, [[-11, -70], [11, -70], [12, -42], [-12, -42]]); ink(c, P.belly, 0); for (let y = -66; y < -42; y += 6) line(c, [-10, y, 10, y], '#e8a868', 1.4);
    rr(c, -23, -42, 46, 9, 3, P.gold, 3); soft(c, [[-9, -44], [9, -44], [12, -37], [9, -30], [-9, -30], [-12, -37]], P.gold, 3); shadeIn(c, 4, P.goldS, 0.5); A_star(c, 0, -37);
  },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; c.rotate(0.3); rr(c, -1.8, -2, 3.6, 12, 1.5, OUT, 0); blob(c, 0, -5, 5, 6, P.mic, 2.6); for (const y of [-7, -4]) line(c, [-4, y, 4, y], '#8a8ea0', 1); },
  poses: { happy: (f) => [30, -78, 26, -92], wait: (f) => [32, -62, 22, -50] },
  drawHead: (c, P2, f) => {
    for (const d of [-1, 1]) { c.save(); c.translate(d * 14, -114); c.rotate(d * 0.5); poly(c, [[-4, 2], [0, -14], [4, 2]], P.horn, 2.6); c.restore(); }
    soft(c, [[-20, -116], [20, -116], [25, -98], [22, -84], [12, -76], [-12, -76], [-22, -84], [-25, -98]], P.skin, 4); c.save(); path(c, [[-20, -116], [20, -116], [25, -98], [22, -84], [12, -76], [-12, -76], [-22, -84], [-25, -98]]); c.clip(); c.globalAlpha = 0.4; blob(c, 18, -94, 12, 20, P.skinS, 0); c.restore();
    blob(c, 0, -84, 13, 7, P.skinH, 0); for (const d of [-1, 1]) dot(c, d * 4, -88, 1.4, P.skinS);
    const shut = f.eat > 0.05 || f.blink;
    for (const d of [-1, 1]) { const x = d * 10; if (shut) { curve(c, x - 5, -98, x, -102, x + 5, -98, OUT, 2.8); continue; } path(c, [[x - 6, -98], [x, -103], [x + 6, -99], [x, -94]]); ink(c, P.iris, 2.6); line(c, [x, -101.5, x, -95.5], OUT, 2); line(c, [x - 7 * d * -1, -106 + (f.stage ? 2 : 0), x + 6 * d * -1 * -1, -104 - (f.stage === 2 ? -4 : 2)], P.brow, 3); }
    if (f.stage === 2 || f.eat > 0.05) soft(c, [[-8, -82], [8, -82], [6, -76], [-6, -76]], '#8e2338', 2.4); else curve(c, -9, -82, 0, -77, 9, -82, OUT, 2.6);
    for (const x of [-6, 5]) poly(c, [[x, -81.5], [x + 3, -81.5], [x + 1.5, -77.5]], '#fff', 1.4);
    if (f.stage === 2) for (let i = 0; i < 3; i++) { const q = (f.t * 2 + i / 3) % 1; c.globalAlpha = 1 - q; blob(c, -14 - q * 10, -80 - q * 16, 3 + q * 4, 3 + q * 4, '#ff8a1f', 0); c.globalAlpha = 1; } // a little smoke
  },
}), { x: 0, y: -112, s: 0.17 });
function A_star(c, x, y) { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 2 : 4.6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#e8343a'; c.fill(); c.restore(); }
