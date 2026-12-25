// ENCORA, HEAD TO TOE (MAX-072), about 128 tall with the hair: the goddess of One More Second as she stands in the kitchen and the town.
// Matches her portrait (src/art/encora): china skin, a towering auburn swirl with clock hands for hairpins, amber eyes under teal lids, red lips,
// a gown cut from a red checked tablecloth (with the gravy stain), red gloves with a gold watch on each wrist, a bent dinner plate for a halo.
// One sandal: the other foot is bare. She wobbles at rest, like a jelly that knows it is being looked at.
//   look ''      the gown, the golden gravy boat with the chipped spout in her left hand
//   look 'apron' world 5 and after: sleeves rolled, a striped scarf in her hair, an apron with a heart, no boat
import { OUT, TAU, blob, rr, poly, shine, ink, line, curve, limb, dot, soft, path, shadow, shadeIn, feel, steam, figure } from './kit.js';

const { sin, cos, abs } = Math;
const P = { skin: '#ffecda', skinS: '#ffc4a4', hair: '#6a2024', hairD: '#3a0f1c', hairM: '#a3401f', hairH: '#f59038', lip: '#ea2036', lipS: '#a3122a', gold: '#ffbe38', goldS: '#d6800f',
  cream: '#fff6e8', red: '#ff3d2e', redS: '#c41f2e', glove: '#ee2b33', gloveS: '#a8172a', iris: '#ffb320', lid: '#17897f', lidH: '#5fd6bf', gravy: '#9a5422', plate: '#fffaf0', face: '#128078', blush: '#ff8a8a', apron: '#fffaf0', heart: '#ff3d6e' };

/** The checked tablecloth inside the current path: cream with red squares, the shade on the right. */
function checks(c, x0, y0, x1, y1, sz) {
  c.save(); c.clip(); c.fillStyle = P.cream; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = P.red;
  for (let y = y0, j = 0; y < y1; y += sz, j++) for (let x = x0 + (j % 2) * sz, i = 0; x < x1; x += sz * 2, i++) c.fillRect(x, y, sz, sz);
  c.globalAlpha = 0.28; c.fillStyle = OUT; c.beginPath(); c.ellipse(x1 + 4, (y0 + y1) / 2, (x1 - x0) * 0.42, (y1 - y0), 0, 0, TAU); c.fill(); c.restore();
}
/** The halo: a dinner plate with a clock painted on it, a little bent. */
function halo(c, t) {
  c.save(); c.translate(1, -116 + sin(t * 2) * 1.5); c.rotate(0.12 + sin(t * 1.3) * 0.03);
  soft(c, [[-41, -6], [-36, -30], [-10, -43], [20, -41], [38, -24], [43, 2], [34, 30], [8, 42], [-22, 38], [-40, 20]], P.gold, 4.5);
  soft(c, [[-35, -5], [-31, -25], [-9, -36], [17, -35], [32, -20], [36, 2], [29, 25], [7, 35], [-19, 32], [-34, 17]], P.plate, 0);
  blob(c, 1, 0, 27, 26, P.face, 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(c, [cos(a) * 29.5, sin(a) * 29, cos(a) * 33, sin(a) * 32.5], OUT, i % 3 ? 1.8 : 3); }
  shine(c, -24, -26, 9, 3.5, -0.7, 0.8); c.restore();
}
/** The gravy boat: gold, chipped at the spout, a little gravy at the lip. Its middle at 0,0, spout to the left. */
function boat(c, t) {
  c.save(); c.rotate(-0.12 + sin(t * 1.7) * 0.05);
  curve(c, 9, -5, 19, -8, 13, 5, OUT, 7); curve(c, 9, -5, 19, -8, 13, 5, P.gold, 3);
  path(c, [[-20, -9], [-6, -6], [12, -7], [11, 4], [3, 9], [-8, 8], [-14, 1]]); ink(c, P.gold, 3.5); shadeIn(c, 2, P.goldS, 0.6);
  soft(c, [[-14, -8], [0, -9.5], [11, -8], [0, -5]], P.gravy, 2.5); poly(c, [[-21, -10], [-17, -7], [-20, -4]], P.gravy, 0); poly(c, [[-18, -11], [-15, -9], [-17, -6.5]], '#fff', 0);
  shine(c, -4, -2, 6, 2, -0.2, 0.75); c.restore();
}
function watch(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); rr(c, -6, -3, 12, 6, 2.5, P.gold, 2.5); blob(c, 0, 0, 3.2, 3.2, '#fff', 2); line(c, [0, 0, 0, -2, 0, 0, 1.6, 0.6], OUT, 1); c.restore(); }
/** An arm from the shoulder (sx,sy) through the elbow to the hand. Gloves to above the elbow; rolled sleeves in the apron look. */
function arm(c, sx, sy, ex, ey, hx, hy, apron, d) {
  if (apron) { limb(c, sx, sy, (sx + ex) / 2, (sy + ey) / 2, ex, ey, 8, P.skin); limb(c, ex, ey, (ex + hx) / 2, (ey + hy) / 2, hx, hy, 7.5, P.skin); blob(c, ex, ey, 5.5, 4.5, P.cream, 2.5, 0.5); }
  else { limb(c, sx, sy, (sx + ex) / 2, (sy + ey) / 2, ex, ey, 7.5, P.skin); limb(c, ex, ey, (ex + hx) / 2, (ey + hy) / 2, hx, hy, 7.5, P.glove); blob(c, ex, ey, 5, 4, P.glove, 2.5, Math.atan2(ey - sy, ex - sx)); }
  const wx = hx + (ex - hx) * 0.3, wy = hy + (ey - hy) * 0.3; watch(c, wx, wy, Math.atan2(hy - ey, hx - ex) + Math.PI / 2);
  blob(c, hx, hy, 5.2, 5.2, apron ? P.skin : P.glove, 3); if (!apron) shine(c, hx - 1.5, hy - 2, 1.8, 1.2, 0, 0.7); else dot(c, hx + d * 2.5, hy - 1, 1.2, P.red);
}
/** A glam eye: almond white, amber iris, a winged lid with lashes, teal shadow above. s: -1 left, 1 right. */
function eye(c, x, y, f, s, lid) {
  const { stage, eat, blink, happy } = f;
  c.save(); c.translate(x, y); c.scale(s * 1.12, 1.12);
  if (eat > 0.05 || blink || (stage === 0 && happy > 0.85 && (f.t % 4) < 0.9)) { // shut: a happy crescent, lashes down
    curve(c, -5.5, 1.5, 0, -5, 5.5, 1, OUT, 2.8); line(c, [5, 1, 8.5, -1.5], OUT, 2.2); line(c, [3, -1.6, 5, -4.2], OUT, 1.6); c.restore(); return;
  }
  curve(c, -4.5, -4.5, 1, -10, 7, -3.5, P.lid, 3.4); curve(c, -2, -6.5, 1, -9, 4.5, -5.5, P.lidH, 1.4); // the teal shadow
  path(c, [[-6, 0], [-3, -4.5], [3, -4.8], [6.5, -1.2], [3, 3.6], [-3, 3.4]]); ink(c, '#fff', 0);
  const look = stage === 1 ? 1.4 : 0, ir = stage === 2 ? 2.3 : 3.4; c.save(); c.clip(); dot(c, look, 0, ir, P.iris); dot(c, look, 0.5, ir * 0.5, OUT); dot(c, look - 1.2, -1.2, 1.1, '#fff');
  if (lid > 0) { c.fillStyle = P.skin; c.fillRect(-8, -6, 16, 6 * lid); } c.restore();
  const ly = -4.6 + 5 * lid; curve(c, -6.5, 0, -2, ly - 1.5, 6.8, ly + 2 - lid, OUT, 2.8); line(c, [6.4, ly + 1.4 - lid, 9.5, ly - 2.5], OUT, 2.4); line(c, [3.6, ly, 5.6, ly - 3.2], OUT, 1.6); // the wing and a lash
  curve(c, -5, 3.6, 0, 5, 4.5, 3.2, OUT, 1.2); c.restore();
}
function brow(c, x, y, f, s) {
  const a = f.stage === 2 ? 3 + f.rage * 1.5 : f.stage === 1 ? (s > 0 ? -2 : 0.5) : -1.2 - f.happy;
  c.save(); c.translate(x, y); c.scale(s, 1); curve(c, -5, 1 + a, 0, -2.5 + a * 0.4, 6.5, 0.6, P.hairD, 2.2); c.restore();
}
/** Red lips. Happy: an open smile with a flash of teeth. Impatient: a pout to one side. Furious: open, shouting. Eating: chewing. */
function lips(c, f, x, y) {
  const { stage, eat, t } = f; c.save(); c.translate(x, y);
  if (eat > 0.05) { const j = abs(sin(t * 13)); soft(c, [[-5, 0], [0, -2.4 + j], [5, 0], [0, 3 - j]], P.lip, 2.2); c.restore(); return; }
  if (stage === 0) {
    const h = 3 + 2.5 * f.happy; path(c, [[-7.5, -1.6], [-3, -1.2], [0, -0.4], [3, -1.2], [7.5, -1.6], [3.5, h + 1], [-3.5, h + 1]]); ink(c, '#8e2338', 2.2);
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-7, -2, 14, 2.6); c.restore(); curve(c, -7.5, -1.4, 0, h * 2.2 + 1.5, 7.5, -1.4, P.lip, 2.6); curve(c, -6, -1.8, 0, -3.2, 6, -1.8, P.lip, 1.8);
  } else if (stage === 1) { soft(c, [[-4.5, 0.5], [0, -2.6], [5.5, -0.6], [1, 2.8]], P.lip, 2.2); dot(c, -1, -0.6, 0.8, '#fff'); }
  else { const j = sin(t * 30) * 0.6; soft(c, [[-6, -1], [0, -3.5], [6, -1], [5, 5 + j], [0, 7 + j], [-5, 5 + j]], '#8e2338', 2.4); c.beginPath(); c.ellipse(0, 4.4 + j, 3.5, 2, 0, 0, TAU); c.fillStyle = '#ff7288'; c.fill(); curve(c, -6, -1.2, 0, -3.8, 6, -1.2, P.lip, 2.4); }
  c.restore();
}
function hairBack(c) {
  soft(c, [[-22, -122], [-33, -108], [-34, -86], [-32, -70], [-18, -68], [0, -74], [18, -68], [32, -70], [34, -86], [33, -108], [22, -122], [0, -126]], P.hair, 4.5);
  for (const d of [-1, 1]) for (const [y, r] of [[-96, 8], [-79, 8.5]]) { // ringlets down to the shoulders
    blob(c, d * 30, y, r, r, P.hair, 4); c.beginPath(); c.arc(d * 30, y, r * 0.5, d > 0 ? 3.6 : -0.5, d > 0 ? 8.4 : 4.3); c.lineWidth = 2.2; c.strokeStyle = P.hairD; c.stroke(); curve(c, d * 25, y - 5, d * 30, y - 8.5, d * 35, y - 4, P.hairM, 2.2);
  }
}
/** One big curl: a glossy ball of hair with a spiral in it. */
function curl(c, x, y, r) { blob(c, x, y, r, r * 0.95, P.hair, 4); c.save(); c.beginPath(); c.arc(x, y, r - 2, 0, TAU); c.clip(); c.globalAlpha = 0.45; blob(c, x + r * 0.45, y + r * 0.5, r * 0.9, r * 0.8, P.hairD, 0); c.restore(); c.beginPath(); c.arc(x + 1, y + 1, r * 0.48, 3.4, 8.6); c.lineWidth = 2; c.strokeStyle = P.hairD; c.stroke(); curve(c, x - r * 0.7, y - r * 0.15, x - r * 0.55, y - r * 0.75, x + r * 0.1, y - r * 0.8, P.hairH, 2.4); }
/** One roll of the swirl: shade under, highlight over. */
function roll(c, x, y, rx, ry) { blob(c, x, y, rx, ry, P.hair, 4); c.save(); c.beginPath(); c.ellipse(x, y, rx - 2, ry - 2, 0, 0, TAU); c.clip(); c.globalAlpha = 0.6; blob(c, x + rx * 0.35, y + ry * 0.7, rx, ry * 0.7, P.hairD, 0); c.restore(); curve(c, x - rx * 0.75, y - ry * 0.1, x - rx * 0.3, y - ry * 0.9, x + rx * 0.3, y - ry * 0.75, P.hairH, 2.4); }
function hairFront(c, apron) {
  // the tower: a cloud of big glossy curls, piled high. Clock hands for hairpins, stuck in deep so only the hands show
  if (!apron) for (const [x, y, a, L] of [[8, -138, -0.75, 24], [-6, -139, -2.35, 19]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[0, -1.8], [L - 4, -1.4], [L - 4, -4.5], [L + 4, 0], [L - 4, 4.5], [L - 4, 1.4], [0, 1.8]], P.gold, 2.4); dot(c, L - 2, 0, 1.2, P.goldS); c.restore(); }
  for (const [x, y, r] of [[-2, -146, 11], [-13, -132, 12.5], [10, -133, 12.5], [-21, -117, 11], [0, -119, 12], [21, -117, 11]]) curl(c, x, y, r);
  // two swoops from the parting, curling out over the temples (the heart-shaped hairline of the portrait)
  soft(c, [[1, -114], [-12, -117], [-24, -109], [-26, -96], [-20, -88], [-19, -98], [-12, -106], [-1, -106]], P.hair, 3.6);
  soft(c, [[-1, -114], [12, -117], [24, -109], [26, -96], [20, -88], [19, -98], [12, -106], [1, -106]], P.hair, 3.6);
  curve(c, -5, -113, -18, -113, -22, -101, P.hairH, 2); curve(c, 7, -113, 18, -111, 21, -102, P.hairM, 1.8);
  if (apron) { // a red and white scarf tied round the swirl, the knot on her right
    const band = [[-26, -121], [-12, -126], [12, -126], [26, -121], [25, -114], [0, -118], [-25, -114]];
    c.save(); path(c, band); ink(c, P.cream, 0); c.clip(); for (let x = -30; x < 32; x += 7) poly(c, [[x, -130], [x + 3.5, -130], [x - 2.5, -110], [x - 6, -110]], P.red, 0); c.restore(); path(c, band); ink(c, null, 3);
    for (const d of [-1, 1]) soft(c, [[25, -120], [30 + d * 4, -129 + d * 2], [37 + d * 2, -125 + d * 6], [31, -115]], P.red, 2.6); blob(c, 27, -118, 3.5, 3.5, P.red, 2.5);
  }
}
figure('encora', (c, o) => {
  const f = feel(o), t = f.t, apron = o.look === 'apron', { stage } = f;
  shadow(c, 34);
  const wob = stage === 2 ? sin(t * 40) * 1.2 * f.rage : 0, bounce = stage === 0 ? abs(sin(t * 3.2)) * 3 * f.happy : 0;
  c.translate(wob, -bounce); c.rotate(stage === 1 ? 0.03 : sin(t * 1.7) * 0.022); c.scale(1 + sin(t * 3.4) * 0.014, 1 - sin(t * 3.4) * 0.014 + (stage === 2 ? 0.02 : 0)); // the wobble
  halo(c, t); hairBack(c);
  // feet: one gold sandal, one bare foot (with red toenails)
  blob(c, -12, -4, 8, 4.5, P.skin, 3); line(c, [-18, -5, -6, -5], P.gold, 2.6); line(c, [-12, -8, -12, -2], P.gold, 2.2); rr(c, -21, -2.5, 18, 3.5, 1.7, P.goldS, 2);
  blob(c, 12, -4, 8, 4.5, P.skin, 3); for (const x of [16, 18.5]) dot(c, x, -5.5, 1.1, P.red);
  // the gown, a bell of checked tablecloth to the floor, scalloped hem
  const hem = []; for (let i = 0; i <= 8; i++) { const x = 35 - i * 8.75; hem.push([x, -7 + (i % 2 ? 3 : 0)]); }
  path(c, [[-13, -56], [13, -56], [24, -34], [35, -10], ...hem, [-35, -10], [-24, -34]]); checks(c, -40, -60, 40, 0, 7); path(c, [[-13, -56], [13, -56], [24, -34], [35, -10], ...hem, [-35, -10], [-24, -34]]); ink(c, null, 4);
  if (!apron) { c.globalAlpha = 0.7; soft(c, [[7, -31], [12, -34], [18, -33], [21, -30], [17, -28], [18, -24], [15, -26], [11, -27]], P.gravy, 0); dot(c, 22, -35, 1.3, P.gravy); dot(c, 5, -28, 1.1, P.gravy); c.globalAlpha = 1; } // the gravy stain, soaked in
  shine(c, -22, -22, 3, 10, 0.35, 0.45);
  if (apron) { // the apron: a white skirt with a pink frill and a heart pocket
    path(c, [[-15, -54], [15, -54], [22, -16], [0, -12], [-22, -16]]); ink(c, P.apron, 3.2); shadeIn(c, 6, '#e3c9d6', 0.6);
    curve(c, -22, -16, 0, -9, 22, -16, '#ff9ab8', 3); c.save(); c.translate(0, -32); c.scale(1.15, 1.15); path(c, [[0, 4], [-6, -1], [-5, -5], [-2, -6], [0, -3.5], [2, -6], [5, -5], [6, -1]]); ink(c, P.heart, 2.2); c.restore();
  }
  // shoulders and neck: china, collarbones
  soft(c, [[-21, -70], [-10, -80], [-5, -86], [5, -86], [10, -80], [21, -70], [0, -66]], P.skin, 3.5); curve(c, -12, -74, -6, -73, -2, -71, P.skinS, 1.6); curve(c, 12, -74, 6, -73, 2, -71, P.skinS, 1.6);
  // the bodice, a sweetheart neckline in the same tablecloth (an apron bib in the second look)
  const bod = [[-13, -56], [-16, -67], [-15, -74], [-8, -76], [0, -71], [8, -76], [15, -74], [16, -67], [13, -56]];
  poly(c, bod, null, 0); checks(c, -18, -80, 18, -54, 5); poly(c, bod, null, 3.5);
  if (apron) { poly(c, [[-9, -56], [-10, -72], [10, -72], [9, -56]], P.apron, 2.6); line(c, [-10, -72, -16, -80], P.apron, 2); line(c, [10, -72, 16, -80], P.apron, 2); }
  rr(c, -14, -58.5, 28, 5, 2.5, P.gold, 2.5); dot(c, 0, -56, 2.2, P.red);
  // the necklace: a gold chain with little spoons
  curve(c, -12, -78, 0, -72, 12, -78, P.gold, 2.2); for (const x of [-8, -4, 0, 4, 8]) { const y = -75 + abs(x) * -0.25 + (x === 0 ? 1.5 : 0); line(c, [x, y, x, y + 3], P.goldS, 1.2); blob(c, x, y + 4, 1.5, 2, P.gold, 1.2); }
  // arms: the boat in her left hand (or a hand on the hip in the apron), the right one says how she feels
  if (apron) arm(c, -19, -70, -29, -60, -16, -55, true, -1); else { arm(c, -19, -70, -29, -58, -30, -46, false, -1); c.save(); c.translate(-32, -46); boat(c, t); c.restore(); }
  let rx, ry, hx, hy; const sw = sin(t * 9) * 8 * f.happy;
  if (f.eat > 0.05) { rx = 26; ry = -66; hx = 13 + abs(sin(t * 13)) * 2; hy = -80; }
  else if (stage === 0) { rx = 30; ry = -76; hx = 33 + sw * 0.4; hy = -96 + abs(sw) * 0.3; }
  else if (stage === 1) { rx = 31; ry = -60; hx = 17; hy = -55; }
  else { rx = 31; ry = -80; hx = 28 + sin(t * 26) * 3; hy = -98 + sin(t * 26 + 1) * 3; }
  arm(c, 19, -70, rx, ry, hx, hy, apron, 1);
  if (stage === 0 && f.eat <= 0.05) for (const d of [0, 1, 2]) { const a = -1.2 + d * 0.45 + sin(t * 9) * 0.1; line(c, [hx + cos(a) * 8, hy + sin(a) * 8, hx + cos(a) * 12, hy + sin(a) * 12], P.glove, 2.2); } // fingers spread: a wave
  // the head
  c.save(); c.translate(0, -98); c.rotate(stage === 1 ? -0.08 : sin(t * 1.9) * 0.03);
  c.translate(0, 98);
  blob(c, 0, -97, 22.5, 21.5, P.skin, 4); c.save(); c.beginPath(); c.ellipse(0, -97, 20.5, 19.5, 0, 0, TAU); c.clip(); c.globalAlpha = 0.5; blob(c, 14, -90, 14, 18, P.skinS, 0); c.restore();
  c.globalAlpha = 0.55; blob(c, -12, -88, 4.5, 2.8, P.blush, 0); blob(c, 12, -88, 4.5, 2.8, P.blush, 0); c.globalAlpha = 1;
  const lid = stage === 1 ? 0.45 : stage === 2 ? 0.25 : 0;
  eye(c, -8.5, -96, f, -1, lid); eye(c, 8.5, -96, f, 1, lid); brow(c, -9, -105, f, -1); brow(c, 9, -105, f, 1);
  dot(c, -11.5, -85.5, 1, OUT); // the beauty mark
  curve(c, 0, -93, 1.5, -89, -0.5, -88.5, '#e0927a', 1.6); lips(c, f, 0, -83);
  for (const d of [-1, 1]) { blob(c, d * 21, -88, 2.4, 2.4, P.gold, 1.8); blob(c, d * 21, -83, 2, 3, P.red, 1.6); } // ruby earrings
  hairFront(c, apron);
  c.restore();
  steam(c, f, -96, 24);
}, { x: 0, y: -106, s: 0.18 });
