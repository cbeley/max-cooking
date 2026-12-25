// MINNIE MUM, HEAD TO TOE (MAX-072), about 104 tall: tiny, perfectly upright, a round beige bun, a cardigan buttoned to the top (the top
// button is a padlock), a handbag on her arm and a tin of biscuits held level in front of her. All one beige, so she looks unfinished next to
// everybody else (her portrait: src/art/cast/minnie). She never bounces or sways. The smile never moves: what changes is everything else.
//   look ''      beige
//   look 'love'  the finale: the colour arrives (cheeks, lips, eyes, cardigan, hair, tin)
import { OUT, TAU, blob, rr, poly, shine, ink, line, curve, limb, dot, soft, path, shadow, shadeIn, feel, figure } from './kit.js';

const { sin, abs } = Math;
const BEIGE = { ink: '#3b2a2e', skin: '#f5e4c8', skinS: '#dfc5a0', hair: '#cbab78', hairD: '#a88955', hairM: '#dcc294', hairH: '#f3e2bf', lip: '#b5856a', spot: '#e3c19c', iris: '#a8946c',
  cloth: '#cfb58d', clothS: '#ac9069', clothH: '#e6d3b2', trim: '#f4e8d0', gold: '#c9a96a', tin: '#dcc7a2', tinS: '#b79c74', skirt: '#bea27a', shoe: '#8a6e4a', bag: '#b3966c', bagS: '#8f7450' };
const LOVE = { ...BEIGE, skin: '#ffe3d0', skinS: '#ffb59a', hair: '#b8431f', hairD: '#7e2418', hairM: '#e2702a', hairH: '#ffb65a', lip: '#ee2f55', spot: '#ff5f7c', iris: '#1f9be6',
  cloth: '#ff4f72', clothS: '#b81f56', clothH: '#ff9aa8', trim: '#fffaf0', gold: '#ffc233', tin: '#2fc4b2', tinS: '#12857f', skirt: '#7436e0', shoe: '#3a2a5a', bag: '#ffc233', bagS: '#d68a10' };

figure('minnie', (c, o) => {
  const f = feel(o), t = f.t, P = o.look === 'love' ? LOVE : BEIGE, { stage } = f, love = o.look === 'love';
  shadow(c, 22);
  if (love) c.translate(0, -abs(sin(t * 1.6)) * 2); // for the first time, she breathes
  // shoes and stockings, heels together
  for (const d of [-1, 1]) { rr(c, d * 5.5 - 2.5, -14, 5, 10, 2, P.skinS, 2.6); blob(c, d * 6.5, -3.5, 5.5, 3.4, P.shoe, 2.6); shine(c, d * 6.5 - 1.5, -4.6, 1.8, 0.8, 0, 0.6); }
  c.save(); c.translate(0, 3);
  // the skirt: pleats drawn with a ruler
  path(c, [[-12, -42], [12, -42], [16, -15], [-16, -15]]); ink(c, P.skirt, 3.4); shadeIn(c, 4, P.clothS, 0.55); for (const x of [-8, -3, 2, 7]) line(c, [x * 0.8, -40, x * 1.15, -16], P.clothS, 1.4);
  // the handbag on her right arm (our left): boxy, a clasp, a short handle
  c.beginPath(); c.arc(-21, -38, 6, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 5.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = P.bagS; c.stroke();
  path(c, [[-28, -36], [-14, -36], [-13, -22], [-29, -22]]); ink(c, P.bag, 3); shadeIn(c, -20, P.bagS, 0.5); line(c, [-28, -32, -14, -32], P.bagS, 1.6); dot(c, -21, -32, 1.6, P.gold);
  // the cardigan, buttoned to the very top
  path(c, [[-14, -63], [-8, -66], [8, -66], [14, -63], [16, -46], [14, -38], [-14, -38], [-16, -46]]); ink(c, P.cloth, 3.6); shadeIn(c, 5, P.clothS, 0.55);
  rr(c, -15, -42, 30, 5, 2, P.clothH, 2.4); line(c, [0, -64, 0, -38], P.clothS, 1.6);
  for (let i = 0; i < 3; i++) dot(c, 0, -51 + i * 5, 1.5, P.gold);
  // the collar, round and white, and the padlock on the top button
  for (const d of [-1, 1]) soft(c, [[0, -62], [d * 6, -64], [d * 10.5, -61], [d * 8, -56], [d * 2, -57]], P.trim, 2.2);
  rr(c, -2.6, -58, 5.2, 4.4, 1, P.gold, 1.6); c.beginPath(); c.arc(0, -58, 1.8, Math.PI, 0); c.lineWidth = 1.4; c.strokeStyle = OUT; c.stroke();
  // arms: sleeves down to the hands, which hold the tin level. Always level.
  for (const d of [-1, 1]) { limb(c, d * 13, -61, d * 18, -52, d * 14, -43, 5.5, P.cloth); rr(c, d * 14 - 3.5, -44.5, 7, 3.5, 1.5, P.clothH, 2); }
  // the tin, held level: a lid, a ribbon round it, one biscuit on the label, life size
  c.save(); c.translate(0, -40);
  rr(c, -13, -6, 26, 17, 3, P.tin, 3); c.save(); c.beginPath(); c.roundRect(-13, -6, 26, 17, 3); shadeIn(c, 4, P.tinS, 0.6); c.restore();
  rr(c, -13, 2, 26, 3.6, 0, P.trim, 0); line(c, [-13, 2, 13, 2], OUT, 1.2); line(c, [-13, 5.6, 13, 5.6], OUT, 1.2);
  rr(c, -5.5, 0, 11, 7, 2, P.hairM, 1.6); for (const x of [-2.5, 0, 2.5]) dot(c, x, 3.5, 0.6, OUT);
  c.beginPath(); c.ellipse(0, -6, 14, 3.4, 0, 0, TAU); ink(c, P.clothH, 2.6); c.beginPath(); c.ellipse(0, -6.4, 10.5, 1.9, 0, 0, TAU); c.fillStyle = P.tin; c.fill(); shine(c, -7, -6, 3, 1, -0.1, 0.8);
  if (stage === 2) { const r = sin(t * 30) * 0.7; line(c, [-16, -9 + r, -12, -11 - r], OUT, 1.4); line(c, [16, -9 - r, 12, -11 + r], OUT, 1.4); } // the lid rattles. Only the lid.
  c.restore();
  for (const d of [-1, 1]) blob(c, d * 14, -40, 3.6, 3.6, P.skin, 2.4);
  c.restore();
  // the head, on a short straight neck
    const ly = stage === 2 ? -6 : 0; // furious: a single hair springs out of the bun
  c.save(); c.translate(0, -78); c.scale(1.2, 1.2);
  blob(c, 0, -22, 10.5, 9.5, P.hair, 3.4); for (const r of [7, 4]) { c.beginPath(); c.arc(0, -22, r, 2.4, 6.6); c.lineWidth = 1.4; c.strokeStyle = P.hairD; c.stroke(); } shine(c, -4, -26, 3, 1.6, -0.4, 0.5);
  if (stage === 2) curve(c, 3, -31, 9, -39 + ly * 0.2 + sin(t * 20), 14, -36, OUT, 1.8);
  for (const d of [-1, 1]) { blob(c, d * 16.5, 1, 2.6, 3.2, P.skin, 1.8); dot(c, d * 16.5, 5, 1.5, '#fffaf0'); c.beginPath(); c.arc(d * 16.5, 5, 1.5, 0, TAU); c.lineWidth = 1; c.strokeStyle = OUT; c.stroke(); } // ears and pearl earrings
  blob(c, 0, 0, 17, 16.5, P.skin, 3.6); c.save(); c.beginPath(); c.ellipse(0, 0, 15.5, 15, 0, 0, TAU); c.clip(); c.globalAlpha = 0.45; blob(c, 12, 6, 11, 16, P.skinS, 0); c.restore();
  // hair: two wings from a parting drawn with a ruler, every line the same distance from the next
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1); path(c, [[0, -17.5], [9, -17], [16, -11], [18.5, -2], [17, 4], [14, -3], [9, -8], [0, -9]]); ink(c, P.hair, 3); c.restore();
    for (let i = 0; i < 3; i++) { const k = i * 2.6; c.beginPath(); c.moveTo(d * 1.5, -16 + k); c.quadraticCurveTo(d * (12 - i), -15 + k, d * (16.5 - i), -4 + k * 0.6); c.lineWidth = 1.2; c.strokeStyle = i === 0 ? P.hairH : P.hairD; c.stroke(); }
  }
  line(c, [0, -17.5, 0, -9.5], OUT, 1.6);
  // the face. The eyes do all the work.
  const shut = f.eat > 0.05 || f.blink || (stage === 0 && f.happy > 0.9 && (t % 5) < 1.2), look = stage === 1 ? 1.4 * Math.sign(sin(t * 0.5) || 1) : 0;
  for (const d of [-1, 1]) {
    const x = d * 6.5, y = 1;
    if (shut) { curve(c, x - 3.5, y, x, y + 2.6, x + 3.5, y, OUT, 1.8); continue; }
    const w = stage === 2 ? 4.3 : 3.6, h = stage === 2 ? 4.6 : 3.6; blob(c, x, y, w, h, '#fffaf0', 1.6);
    dot(c, x + look, y + 0.3, stage === 2 ? 1.5 : 2.4, P.iris); dot(c, x + look, y + 0.3, stage === 2 ? 0.8 : 1.2, OUT); dot(c, x + look - 0.8, y - 0.8, 0.7, '#fff');
    if (stage < 2) { c.save(); c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.clip(); c.fillStyle = P.skinS; c.fillRect(x - 5, y - 5, 10, 3.2); c.restore(); line(c, [x - 3.8, y - 1.6, x + 3.8, y - 1.6], OUT, 1.6); } // heavy lids
    line(c, [x - 3, y - 6.5 + (stage === 1 && d > 0 ? -1 : 0), x + 3, y - 6.5], P.hairD, 1.4);
  }
  c.globalAlpha = love ? 0.75 : 0.5; blob(c, -10, 7, 3.4, 2.2, P.spot, 0); blob(c, 10, 7, 3.4, 2.2, P.spot, 0); c.globalAlpha = 1;
  dot(c, 0, 5, 1, P.skinS);
  if (f.eat > 0.05) { const j = abs(sin(t * 9)); blob(c, 0, 10, 2 + j * 0.6, 0.8 + j * 1.2, P.lip, 1.2); } // dainty bites
  else { curve(c, -4.5, 9, 0, 12, 4.5, 9, P.lip, 1.8); curve(c, -4.5, 9, -5.3, 8.6, -5.6, 7.8, P.lip, 1.2); curve(c, 4.5, 9, 5.3, 8.6, 5.6, 7.8, P.lip, 1.2); } // the smile. The same smile.
  if (stage === 2) { c.globalAlpha = 0.18; c.beginPath(); c.ellipse(0, -2, 16, 10, 0, Math.PI, TAU); c.fillStyle = OUT; c.fill(); c.globalAlpha = 1; } // a shadow falls across the eyes
  c.restore();
}, { x: 0, y: -76, s: 0.15 });
