// DJ SLURPQUAKE, HEAD TO TOE (MAX-159): the bass that ate downtown, a shy axolotl in a hoodie. Teal, with frilly gill-ears, big pink eyes,
// two little fangs, pink headphones over a cap, a giant slushie. Stage voice enormous, real voice tiny.
import { doll, legs, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#3fc9b4', skinS: '#22917f', skinH: '#bff5e6', lip: '#ff5a8a', iris: '#ff3d9a', brow: '#1f6a5f', blush: '#ff8ac0',
  hood: '#2e2a5e', hoodS: '#191540', hoodH: '#5650a8', pants: '#24224a', shoe: '#fffaf0', pink: '#ff4fa8', pinkS: '#c21f78', cap: '#5a4ab8', cup: '#fffaf0', slush: '#4fd8ff' };

figure('dj', (c, o) => doll(c, o, {
  P, shadow: 28, left: 'down',
  arms: { sleeve: P.hood, fore: P.hood, hand: P.skin, cuff: P.hoodH, w: 8.5 },
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 7.5 - 5.5, -30, 11, 24, 4, P.pants, 3); blob(c, d * 9, -5, 8, 4.6, P.shoe, 3); line(c, [d * 9 - 5, -4, d * 9 + 5, -4], P.pink, 1.8); }
    const h = [[-21, -72], [21, -72], [24, -50], [22, -28], [-22, -28], [-24, -50]]; path(c, h); ink(c, P.hood, 4); shadeIn(c, 12, P.hoodS, 0.5);
    rr(c, -22, -32, 44, 6, 3, P.hoodH, 2.6); path(c, [[-11, -48], [11, -48], [13, -36], [-13, -36]]); ink(c, P.hoodS, 2.4); // the pocket
    for (const d of [-1, 1]) line(c, [d * 4, -72, d * 5, -58], '#fffaf0', 1.8); blob(c, 0, -60, 5.5, 5.5, '#191540', 2.2); for (let i = 0; i < 3; i++) dot(c, -2 + i * 2, -60, 0.9, P.slush); // a speaker badge
  },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; path(c, [[-6, -24], [6, -24], [5, 0], [-5, 0]]); ink(c, P.cup, 2.6); rr(c, -6, -14, 12, 7, 0, P.slush, 0); path(c, [[-6, -24], [6, -24], [5, 0], [-5, 0]]); ink(c, null, 2.6); blob(c, 0, -25, 7, 3, P.slush, 2.4); line(c, [2, -26, 4, -34], P.pink, 2.4); },
  poses: { happy: (f) => [32, -66, 38, -76 + Math.sin(f.t * 4) * 2] },
  drawHead: (c, P2, f) => {
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.45, x = d * 26, y = -100 + i * 5; c.save(); c.translate(x, y); c.rotate(d * a + (d < 0 ? Math.PI : 0)); poly(c, [[0, -3.5], [21 + Math.sin(f.t * 3 + i) * 1.5, 0], [0, 3]], i === 1 ? P.pink : '#7ff0e0', 2.4); c.restore(); } // gill frills
    blob(c, 0, -96, 27, 21, P.skin, 4); c.save(); c.beginPath(); c.ellipse(0, -96, 25, 19, 0, 0, Math.PI * 2); c.clip(); blob(c, 0, -84, 20, 9, P.skinH, 0); c.globalAlpha = 0.4; blob(c, 18, -92, 12, 18, P.skinS, 0); c.restore();
    const shut = f.eat > 0.05 || f.blink, big = f.stage === 2 ? 0.7 : 1;
    for (const d of [-1, 1]) { const x = d * 11; if (shut) { curve(c, x - 6, -97, x, -103, x + 6, -97, OUT, 2.8); continue; } blob(c, x, -98, 7.5, 8, '#fff', 3); dot(c, x + (f.stage === 1 ? 2 : 0), -97, 5 * big, P.iris); dot(c, x + (f.stage === 1 ? 2 : 0), -97, 2.6 * big, OUT); dot(c, x - 2, -100, 1.8, '#fff'); line(c, [x - 7 * d * -1, -106, x + 6 * d, -108 + (f.stage === 2 ? 4 * d * -d : 0)], OUT, 2.2); }
    c.globalAlpha = 0.55; for (const d of [-1, 1]) blob(c, d * 18, -89, 4, 2.6, P.blush, 0); c.globalAlpha = 1;
    if (f.stage === 2) { soft(c, [[-7, -88], [7, -88], [5, -81], [-5, -81]], '#8e2338', 2.2); } else curve(c, -7, -88, 0, -83 + (f.stage === 0 ? 0 : 3), 7, -88, OUT, 2.4);
    for (const d of [-1, 1]) poly(c, [[d * 3, -87.5], [d * 5.5, -87.5], [d * 4.2, -84]], '#fff', 1.4);
    // the cap and the headphones
    path(c, [[-24, -108], [-18, -122], [0, -126], [18, -122], [24, -108], [0, -112]]); ink(c, P.cap, 3.8); rr(c, -28, -112, 56, 5, 2.5, '#3a2e8a', 2.6);
    c.beginPath(); c.arc(0, -104, 28, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = P.pink; c.stroke();
    for (const d of [-1, 1]) { rr(c, d * 28 - 5, -104, 10, 16, 4, P.pink, 3); blob(c, d * 28, -96, 2.6, 4, P.pinkS, 0); }
  },
}), { x: 0, y: -112, s: 0.18 });
