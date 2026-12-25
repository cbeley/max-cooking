// BIG RIG BRENDA, HEAD TO TOE (MAX-159): Empress of the All-Day Breakfast. A trucker queen built like a fridge with a heart: a ginger bob
// under a green trucker cap, a handlebar moustache she is proud of, red lipstick, a plaid shirt under a denim vest, jeans, boots, a mug of coffee.
import { doll, legs, soft, curve, line, blob, rr, poly, dot, shine, path, ink, shadeIn, OUT } from './doll.js';
import { figure } from './kit.js';

const P = { skin: '#f3ad72', skinS: '#d4804e', lip: '#e2283c', iris: '#2fae5a', lid: '#3fb8ff', lidH: '#a8e4ff', brow: '#8a3a14', blush: '#ff7a6a',
  hair: '#f08a2a', hairD: '#b8561a', hairH: '#ffc06a', cap: '#7ad83a', capS: '#3f9a1f', plaid: '#e8343a', plaidS: '#a3102c', vest: '#3f7ee0', vestS: '#1f4a9a', jeans: '#30509e', boot: '#6a3a1f', mug: '#fffaf0', tash: '#7a3414' };

figure('brenda', (c, o) => doll(c, o, {
  P, shadow: 32, left: 'hip',
  arms: { sleeve: P.plaid, fore: P.skin, hand: P.skin, cuff: P.plaidS, nail: P.lip, w: 8.5 },
  hairBack: (c) => soft(c, [[-26, -118], [-32, -100], [-31, -80], [-20, -76], [0, -80], [20, -76], [31, -80], [32, -100], [26, -118], [0, -124]], P.hair, 4.5),
  body: (c) => {
    for (const d of [-1, 1]) { rr(c, d * 8 - 6, -34, 12, 28, 4, P.jeans, 3); blob(c, d * 9.5, -5, 8.5, 5, P.boot, 3); shine(c, d * 9.5 - 3, -7, 2.4, 1, 0, 0.6); }
    soft(c, [[-21, -70], [-10, -80], [-5, -86], [5, -86], [10, -80], [21, -70], [0, -66]], P.skin, 3.5);
    const tum = [[-22, -72], [22, -72], [27, -50], [24, -30], [-24, -30], [-27, -50]]; path(c, tum); ink(c, P.plaid, 4);
    c.save(); path(c, tum); c.clip(); for (let x = -30; x < 30; x += 8) { line(c, [x, -76, x, -28], P.plaidS, 2.2); } for (let y = -70; y < -28; y += 8) line(c, [-30, y, 30, y], P.plaidS, 2.2); for (let x = -26; x < 30; x += 8) line(c, [x, -76, x, -28], '#ffd0b0', 0.8); c.restore();
    for (const d of [-1, 1]) { path(c, [[d * 22, -72], [d * 8, -72], [d * 9, -46], [d * 14, -30], [d * 24, -30], [d * 27, -50]]); ink(c, P.vest, 3.2); if (d > 0) shadeIn(c, 18, P.vestS, 0.5); }
    poly(c, [[-8, -73], [0, -64], [8, -73]], P.plaid, 2.4); blob(c, -15, -58, 3.6, 3.2, '#ff5a8a', 2); // a heart pin
    rr(c, -24, -33, 48, 6, 2, P.boot, 2.8); rr(c, -6, -34.5, 12, 9, 2, '#ffc233', 2.6); dot(c, 0, -30, 1.6, '#d68a10');
  },
  propR: (c, P2, f) => { if (f.eat > 0.05) return; rr(c, -6, -16, 12, 14, 3, P.mug, 2.6); c.beginPath(); c.arc(7, -9, 4, -1.3, 1.3); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.mug; c.stroke(); blob(c, 0, -10, 2.4, 2, '#ff3d6e', 0); for (const x of [-2, 2]) curve(c, x, -19, x + 3, -23, x, -27, 'rgba(255,255,255,.8)', 1.6); },
  poses: { happy: (f) => [30, -74, 32, -90 + Math.sin(f.t * 3) * 2], wait: (f) => [31, -62, 20, -56] },
  face: (c, P2, f) => { // the moustache: two proud curls
    for (const d of [-1, 1]) { path(c, [[0, -88], [d * 6, -90], [d * 12, -88], [d * 15, -91], [d * 14, -86], [d * 8, -85], [0, -86]]); ink(c, P.tash, 2.4); }
    dot(c, -11, -79, 1, OUT);
  },
  hairFront: (c) => {
    for (const d of [-1, 1]) soft(c, [[d * 10, -114], [d * 24, -112], [d * 29, -96], [d * 26, -84], [d * 20, -92], [d * 16, -106]], P.hair, 3.6);
    curve(c, -14, -110, -24, -106, -25, -92, P.hairH, 2);
    // the cap: a green crown, a white front panel with a little egg on it, a brim
    path(c, [[-25, -110], [-24, -124], [-12, -134], [12, -134], [24, -124], [25, -110]]); ink(c, P.cap, 4); shadeIn(c, 12, P.capS, 0.5);
    path(c, [[-12, -112], [-11, -128], [11, -128], [12, -112]]); ink(c, '#fffaf0', 2.6); blob(c, 0, -119, 5.5, 4, '#fff', 1.6); blob(c, 0, -119, 2.4, 2.2, '#ffc233', 0);
    path(c, [[-28, -112], [28, -112], [32, -106], [0, -103], [-32, -106]]); ink(c, P.capS, 3.4); dot(c, 0, -134, 2.6, P.capS);
  },
}), { x: 0, y: -112, s: 0.18 });
