// MAX CHRISTMAS in PAPER TOWN (MAX-158): while MAX.season is on (src/core/season.js; ?xmas=1 forces it, ?xmas=0 stops it), Five Stove Street
// gets falling paper snowflakes, fairy lights strung across the street and along the kitchens, candy-cane poles and a little snow on the kerb;
// every dining room gets a paper Christmas tree with its own topper and its own joke; and every standee wears a Santa hat (src/ui/xmas/hat.js).
// With the season off nothing here draws, nothing is added to the rooms and no texture key changes: the town is exactly as before.
// Nothing here touches the simulation. Flakes are placed by the time alone (no Math.random, no per-frame allocation).
import * as G from './gl.js';
import { ST, Q, cutTex, cut, facing } from './core.js';
import { season } from '../../core/season.js';
import { santaHat } from '../xmas/hat.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, reduced } = K;
export const on = () => !!season.on;
/** A Santa hat on a chef drawn with feet at 0,0 (head top near -118, as everywhere in the game): Max's cutout in CHASE (from the 2D street's
 *  Christmas, MAX-164, which went with the 2D street in MAX-189). dir: which way he faces; t: seconds, for the flop. */
export function chefHat(c, dir, t = 0) {
  if (!season.on) return; const flip = dir === 'left' ? -1 : 1;
  c.save(); c.translate(flip * 2, -110); c.rotate(flip * 0.16); c.scale(0.2 * flip, 0.2); santaHat(c, reduced() ? 0 : Math.sin(t * 2.1)); c.restore();
}
const ink = (g, fill, lw = 5) => { g.lineJoin = 'round'; g.lineCap = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); } };
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ================= SANTA HATS ON THE STANDEES =================
/** A texture key, with the season in it, so a hatted standee never shares a texture with a bare one. Unchanged with the season off. */
export const key = (k) => (season.on ? k + (season.newyear ? '/ny' : '/xmas') : k); // MAX NEW YEAR: party hats are another texture
/**
 * A Santa hat on top of whatever was just drawn into this texture canvas (a guest, a stroller, a mystery friend): it finds the top of the
 * silhouette and the head's width just below it, and sits the hat there. Once per texture. g: the canvas's context, scaled by Q (core.canvas).
 */
export function hatTop(g, o = {}) {
  if (!season.on) return;
  const cv = g.canvas, W = cv.width, H = cv.height; let px; try { px = g.getImageData(0, 0, W, H).data; } catch (e) { return; }
  const solid = (x, y) => px[(y * W + x) * 4 + 3] > 140;
  let top = -1; for (let y = 0; y < H && top < 0; y++) for (let x = 0; x < W; x++) if (solid(x, y)) { top = y; break; }
  if (top < 0) return;
  // the widest row in the top band is the head (an antenna or a quiff on top stays under the hat's tip)
  const band = Math.round((o.band || 26) * Q); let bw = 0, bx = 0;
  for (let y = top; y < Math.min(H, top + band); y += 2) { let x0 = -1, x1 = -1; for (let x = 0; x < W; x++) if (solid(x, y)) { if (x0 < 0) x0 = x; x1 = x; } if (x1 - x0 > bw) { bw = x1 - x0; bx = (x0 + x1) / 2; } }
  const wu = bw / Q, s = Math.max(0.12, Math.min(0.3, (wu * 1.1) / 270));
  g.save(); g.setTransform(Q, 0, 0, Q, 0, 0); g.translate(bx / Q, top / Q + Math.min(16, wu * 0.28)); g.rotate(o.rot == null ? 0.14 : o.rot); g.scale(s, s); santaHat(g, 0); g.restore();
}
/** Does this friend's portrait draw its own hat (src/ui/xmas wraps every live portrait that knows where its head is)? */
export const ownHat = (who) => { const f = MAX.art && MAX.art.portrait && MAX.art.portrait[who]; return !!(f && f.plain && f.head); };

// ================= PAPER SNOWFLAKES =================
// Die-cut paper flakes drifting down around you: a box of them follows the camera, so there is always snow near and far.
const FLAKES = 48, SPAN = 1100, TOP = 470;
const flakeTex = (v) => cutTex('xflake' + v, 48, 48, (g) => {
  g.translate(24, 24); g.lineCap = 'round'; const arms = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + v * 0.3, ex = Math.cos(a) * 19, ey = Math.sin(a) * 19; g.moveTo(0, 0); g.lineTo(ex, ey); for (const f of [0.45, 0.72]) { const bx = Math.cos(a) * 19 * f, by = Math.sin(a) * 19 * f, l = (v === 2 ? 8 : 6) * (1.1 - f); for (const s of [-1, 1]) { const b = a + s * 0.8; g.moveTo(bx, by); g.lineTo(bx + Math.cos(b) * l, by + Math.sin(b) * l); } } } g.stroke(); };
  arms(6.5, OUT); arms(3.4, '#fff'); g.beginPath(); g.arc(0, 0, v === 1 ? 5 : 3.5, 0, TAU); ink(g, '#dff1ff', 2.5);
});
// MAX NEW YEAR (MAX-174): from 31 December the flakes are paper confetti, and paper fireworks burst high over the kitchens.
const CONF = ['#ff3d9e', '#ffd23f', '#3fa8ff', '#3fd96b', '#ff8a1f', '#b07cff'];
const confTex = (v) => cutTex('xconf' + v, 32, 32, (g) => { g.translate(16, 16); g.rotate(v * 0.7); g.beginPath(); if (v % 3 === 2) { for (let k = 0; k < 10; k++) { const q = (k / 10) * TAU - Math.PI / 2, r = k % 2 ? 6 : 13; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.closePath(); } else g.rect(-12, -6, 24, 12); ink(g, CONF[v], 3); });
const burstTex = (v) => cutTex('xburst' + v, 128, 128, (g) => {
  g.translate(64, 64); g.lineCap = 'round';
  for (const [w, col] of [[11, OUT], [6, CONF[v]]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); for (let k = 0; k < 14; k++) { const q = (k / 14) * TAU; g.moveTo(Math.cos(q) * 24, Math.sin(q) * 24); g.lineTo(Math.cos(q) * 56, Math.sin(q) * 56); } g.stroke(); }
  g.fillStyle = '#fff'; for (let k = 0; k < 14; k++) { const q = (k / 14) * TAU; g.beginPath(); g.arc(Math.cos(q) * 56, Math.sin(q) * 56, 4, 0, TAU); g.fill(); }
});
const BURSTS = 4, CYCLE = 2.4;
function fireworks(t, cx) {
  const tt = reduced() ? 0.9 : t;
  for (let i = 0; i < BURSTS; i++) {
    const u = tt + i * (CYCLE / BURSTS), n = Math.floor(u / CYCLE), f = (u % CYCLE) / CYCLE; if (f > 0.8) continue; // a short dark gap between bursts
    const k = f / 0.8, s = 120 + 260 * Math.sqrt(k), x = cx - 900 + hash(n * 4 + i, 1) * 1800, z = -260 - hash(n * 4 + i, 2) * 300, lift = 560 + hash(n * 4 + i, 3) * 260 - k * 40;
    cut(burstTex((n + i) % CONF.length), x, z, s * (1 - k * 0.15), s * (1 - k * 0.15), { lift, rz: n + i, cut: 0.3 });
  }
}
/** The snow, in a box centred on (cx, cz) (a little ahead of the camera, so that no flake is wasted behind it). lite: half as many. */
function snow(t, cx, cz, lite) {
  const n = lite ? FLAKES / 2 : FLAKES, tt = reduced() ? 0 : t;
  for (let i = 0; i < n; i++) {
    const v = i % 3, sp = 34 + hash(i, 1) * 30, ph = hash(i, 2) * TAU, sz = 20 + hash(i, 3) * 16;
    const y = TOP - ((hash(i, 4) * TOP + tt * sp) % TOP), dx = hash(i, 5) * SPAN + Math.sin(tt * (0.5 + hash(i, 6)) + ph) * 30 + tt * 8, dz = hash(i, 7) * SPAN;
    const x = cx + ((((dx - cx) % SPAN) + SPAN) % SPAN) - SPAN / 2, z = cz + ((((dz - cz) % SPAN) + SPAN) % SPAN) - SPAN / 2;
    if (season.newyear) { cut(confTex(i % CONF.length), x, z, sz * 0.7, sz * 0.7, { lift: y, sx: reduced() ? 1 : Math.cos(tt * (2.4 + hash(i, 8) * 2) + ph), rz: tt * (hash(i, 9) - 0.5) * 4 + ph, cut: 0.3 }); continue; }
    cut(flakeTex(v), x, z, sz, sz, { lift: y, sx: reduced() ? 1 : Math.cos(tt * (1.2 + hash(i, 8) * 1.6) + ph), rz: tt * (hash(i, 9) - 0.5) * 2 + ph, cut: 0.3 });
  }
}

// ================= FAIRY LIGHTS =================
// Strung across Five Stove Street between candy-cane poles (one beside every lamp post, one on the park side), and along the kitchens from
// pole to pole. High enough that the bulbs right over your head stay small.
// One mesh for the wires and poles, one for the snow on the ground, two for the bulbs (every other bulb), so they twinkle in turn: four draw calls.
const LAMP_Y = 458, PARK_Y = 950, HI = 236, SAG = 30; // across Main Street, pavement to pavement (MAX-178: FIVE STOVE SQUARE, hood.js)
const BULB = ['#ff3b5c', '#ffd23f', '#3fd96b', '#3fa8ff', '#ff7fd0'];
const posts = () => [-1350, -1000, -650, -300, 100, 400, 1050, 1400]; // along Main Street, either side of Market Lane (its road stays clear)
function lights() {
  const wire = G.builder(), bulbs = [G.builder(), G.builder()]; let nb = 0;
  /** A string from a to b (x, y on the ground, h up), sagging in the middle, bulbs every `gap`. */
  const string = (a, b, gap = 24) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(len / gap)), P = (k) => { const f = k / n; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, h: a.h + (b.h - a.h) * f - SAG * 4 * f * (1 - f) }; };
    const ux = (b.y - a.y) / len, uz = -(b.x - a.x) / len; // sideways, for the ribbon's width
    for (let k = 0; k < n; k++) {
      const p = P(k), q = P(k + 1), w = 1.4;
      wire.quad([p.x, p.h - w, p.y], [q.x, q.h - w, q.y], [q.x, q.h + w, q.y], [p.x, p.h + w, p.y], '#3a2440'); // seen from the side
      wire.quad([p.x - ux * w, p.h, p.y - uz * w], [q.x - ux * w, q.h, q.y - uz * w], [q.x + ux * w, q.h, q.y + uz * w], [p.x + ux * w, p.h, p.y + uz * w], '#3a2440'); // and from below
      if (k === 0) continue; const col = BULB[(nb + k) % BULB.length];
      wire.box(p.x - 2.5, p.h - 6, p.y - 2.5, p.x + 2.5, p.h, p.y + 2.5, '#2b1030');
      bulbs[k % 2].cone(p.x, p.h - 8, p.y, 4.2, 3, col, 6); bulbs[k % 2].cone(p.x, p.h - 8, p.y, 4.2, -8, col, 6); // a little teardrop
    }
    nb += n;
  };
  const ps = posts();
  /** A candy-cane pole: red and white stripes, a hook at the top (s: which way it hooks). */
  const cane = (x, y, s) => { for (let k = 0; k < 12; k++) wire.box(x - 5, k * 20, y - 5, x + 5, (k + 1) * 20, y + 5, k % 2 ? '#ffffff' : '#e8283c'); wire.box(x - 5 * s, 236, y - 5, x + 24 * s, 246, y + 5, '#e8283c'); wire.box(x + 16 * s, 222, y - 5, x + 26 * s, 244, y + 5, '#ffffff'); };
  for (const x of ps) { cane(x, LAMP_Y, 1); cane(x, PARK_Y, -1); string({ x, y: LAMP_Y, h: HI }, { x, y: PARK_Y, h: HI }); }
  for (let i = 0; i + 1 < ps.length; i++) string({ x: ps[i], y: LAMP_Y, h: HI - 6 }, { x: ps[i + 1], y: LAMP_Y, h: HI - 6 }, 26);
  // a little snow: lumps along the park's edge and on the kerb's far side
  // soft mounds of snow along the park's edge: a white top and pale blue sides, drawn unlit so they stay snow and never look like stones
  const drift = G.builder();
  for (let x = -1460; x < 1460; x += 70) {
    if ((x > 520 && x < 880) || (x > 300 && x < 500) || (x > -110 && x < 110) || (x > -620 && x < -420)) continue; // not on Market Lane, the bus stop or the crossings
    const cx = x + hash(x, 2) * 30, cz = 930 + hash(x, 3) * 10, r = 26 + hash(x, 1) * 22, h = 7 + hash(x, 4) * 7, n = 12, P = (i, rr, y) => { const a = (i / n) * TAU; return [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr * 0.7]; };
    for (let i = 0; i < n; i++) { drift.quad(P(i + 1, r, 0), P(i, r, 0), P(i, r * 0.6, h), P(i + 1, r * 0.6, h), '#d8e6fa'); drift.quad(P(i, r * 0.6, h), P(i + 1, r * 0.6, h), [cx, h + 2, cz], [cx, h + 2, cz], '#ffffff'); }
  }
  const g = ST.R.g; return { wire: G.mesh(g, wire), drift: G.mesh(g, drift), a: G.mesh(g, bulbs[0]), b: G.mesh(g, bulbs[1]) };
}
const IDENT = G.place(0, 0, 0, 1, 1);
const TW_A = [1, 1, 1, 1], TW_B = [1, 1, 1, 1];
/** The street's Christmas: lights, poles, snow on the ground and snow in the air. Called once a frame from the street renderer.
 *  (cx, cz): where the snow falls thickest, a little ahead of the camera. */
export function street(t, cx, cz, lite) {
  if (!season.on) return; const R = ST.R; if (!R) return;
  if (!R.xmas) R.xmas = lights(); const L = R.xmas;
  G.draw(R.g, L.wire, IDENT, { lit: 1 }); G.draw(R.g, L.drift, IDENT, { lit: 0 });
  const k = reduced() ? 0 : Math.sin(t * 3.1), a = 0.78 + 0.22 * k, b = 0.78 - 0.22 * k; TW_A[0] = TW_A[1] = TW_A[2] = a; TW_B[0] = TW_B[1] = TW_B[2] = b;
  G.draw(R.g, L.a, IDENT, { lit: 0, tint: TW_A }); G.draw(R.g, L.b, IDENT, { lit: 0, tint: TW_B });
  snow(t, cx, cz, lite);
  if (season.newyear) fireworks(t, cx);
}

// ================= A PAPER TREE IN EVERY DINING ROOM =================
// It stands on the pass, between the back corner's prop and the first ticket: nothing you poke is ever behind it, so it hides no culprit and no
// ticket, and from the door it sits in the gap between them. Drawn 124 x 190 from a 150 x 230 picture (ART).
export const TREE = { x: -356, y: -386, lift: 100, w: 124, h: 190 };
const ART = { w: 150, h: 230 };
/** Per room: the joke you get first, then the others in turn; the SFX words; the topper and what hangs on the branches. */
export const TREES = [
  { lines: ['The star on top is a ketchup bottle. Do not squeeze the star.', 'A pickle hides in the branches. Find it: free fries.'], words: ['SQUIRT!', 'JINGLE!'] },
  { lines: ['The fortune cookie on top says: YOU WILL POKE A TREE.', 'The tinsel is noodles. Somebody keeps slurping it.'], words: ['SLURP!', 'JINGLE!'] },
  { lines: ['The star on top is a jalapeño. Hottest tree in town.', 'One present, shaped exactly like a taco. A mystery.'], words: ['OLÉ!', 'JINGLE!'] },
  { lines: ['Nonna hung meatballs on it. "In case Santa looks thin."', 'The garland is spaghetti. Al dente. Nonna checks.'], words: ['MAMMA MIA!', 'JINGLE!'] },
  { lines: ['No chimneys in space. Santa uses the airlock. Wipe your boots!', 'The baubles are tiny planets. Pluto is back. Merry Pluto!'], words: ['BLEEP!', 'JINGLE!'] },
];
const GREEN = '#2fae5a', GREEN_S = '#1f8a45';
function tier(g, cx, y0, y1, half) { // one paper layer: a triangle with a zigzag cut along its bottom
  g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx + half, y1); const n = 6; for (let i = 1; i <= n; i++) { const x = cx + half - (2 * half * i) / n; g.lineTo(x + half / n, y1 + 8); g.lineTo(x, y1); } g.closePath();
}
function star(g, x, y, r, fill) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); ink(g, fill, 4); }
const ball = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, fill, 3); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); g.fill(); };
/** The tree of room w, in its 150 x 230 picture (bottom middle at 75, 230). */
export function treeArt(w) {
  return (g) => {
    const cx = 75, T = ART.h;
    // the trunk and the presents under it
    g.beginPath(); g.roundRect(cx - 11, T - 44, 22, 34, 4); ink(g, '#a0684a', 4);
    const gift = (x, y, ww, hh, fill, rib) => { g.beginPath(); g.roundRect(x, y, ww, hh, 4); ink(g, fill, 4); g.fillStyle = rib; g.fillRect(x + ww / 2 - 4, y + 2, 8, hh - 4); g.beginPath(); g.moveTo(x + ww / 2, y); g.quadraticCurveTo(x + ww / 2 - 14, y - 14, x + ww / 2 - 2, y - 2); g.moveTo(x + ww / 2, y); g.quadraticCurveTo(x + ww / 2 + 14, y - 14, x + ww / 2 + 2, y - 2); ink(g, null, 3); };
    if (w === 2) { g.beginPath(); g.moveTo(cx + 18, T - 4); g.quadraticCurveTo(cx + 46, T - 50, cx + 74, T - 4); g.closePath(); ink(g, '#ffd23f', 4); g.beginPath(); g.moveTo(cx + 26, T - 14); g.quadraticCurveTo(cx + 46, T - 40, cx + 66, T - 14); ink(g, '#8ee53f', 3); } // the taco-shaped present
    else gift(cx + 18, T - 34, 46, 30, '#3fa8ff', '#ffd23f');
    gift(cx - 66, T - 40, 50, 36, '#e8283c', '#fff');
    // three paper layers, light on the left, folded dark on the right
    const layers = [[16, 92, 40], [62, 150, 58], [112, 196, 72]];
    for (let i = layers.length - 1; i >= 0; i--) {
      const [y0, y1, half] = layers[i]; tier(g, cx, y0, y1, half); ink(g, GREEN, 5);
      g.save(); tier(g, cx, y0, y1, half); g.clip(); g.fillStyle = GREEN_S; g.beginPath(); g.moveTo(cx + 2, y0); g.lineTo(cx + half + 10, y1 + 10); g.lineTo(cx + 2, y1 + 10); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = y0 + 14; y < y1; y += 9) for (let x = cx - half; x < cx; x += 9) { g.beginPath(); g.arc(x, y, 1.6 * ((y - y0) / (y1 - y0)), 0, TAU); g.fill(); } g.restore();
      tier(g, cx, y0, y1, half); ink(g, null, 5);
    }
    // the garland
    const swag = (col, lw) => { for (const [y, h] of [[78, 30], [130, 46], [180, 60]]) { g.beginPath(); g.moveTo(cx - h, y - 4); g.quadraticCurveTo(cx, y + 16, cx + h, y - 10); g.lineWidth = lw + 4; g.strokeStyle = OUT; g.stroke(); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); } };
    const DECO = [
      () => { swag('#ffd23f', 4); for (const [x, y] of [[-20, 104], [24, 118], [-36, 160], [8, 168], [44, 150], [-50, 186]]) { g.beginPath(); g.arc(cx + x, y, 7, Math.PI, 0); ink(g, '#d99a5b', 3); g.fillStyle = '#7a3a1a'; g.fillRect(cx + x - 7, y, 14, 3); g.beginPath(); g.roundRect(cx + x - 7, y + 2, 14, 5, 2); ink(g, '#e8a84a', 2.5); } g.beginPath(); g.ellipse(cx + 30, 176, 5, 9, 0.4, 0, TAU); ink(g, '#6fbf3a', 2.5); }, // tiny burgers, and the pickle
      () => { swag('#fff3c4', 3); for (const [x, y] of [[-18, 100], [22, 114], [-34, 158], [12, 168], [46, 146], [-52, 184]]) { g.beginPath(); g.moveTo(cx + x - 8, y + 4); g.quadraticCurveTo(cx + x, y - 10, cx + x + 8, y + 4); g.closePath(); ink(g, '#fff6e0', 2.5); } }, // dumplings and noodle tinsel
      () => { swag('#ff2f7e', 4); for (const [x, y, c] of [[-18, 100, '#e8283c'], [22, 114, '#3fd96b'], [-34, 158, '#e8283c'], [12, 168, '#ffd23f'], [46, 146, '#e8283c'], [-52, 184, '#3fd96b']]) { g.beginPath(); g.ellipse(cx + x, y, 4, 9, 0.5, 0, TAU); ink(g, c, 2.5); } }, // chilies
      () => { swag('#ffe9a0', 3); for (const [x, y] of [[-18, 100], [22, 114], [-34, 158], [12, 168], [46, 146], [-52, 184]]) ball(g, cx + x, y, 7, '#a0482a'); }, // spaghetti, meatballs
      () => { swag('#9fe6ff', 3); for (const [x, y, c] of [[-18, 100, '#ff8a1f'], [22, 114, '#6f9cff'], [-34, 158, '#c9a0ff'], [12, 168, '#8ee53f'], [46, 146, '#ffd23f'], [-52, 184, '#ff7fd0']]) { ball(g, cx + x, y, 7, c); if (c === '#ffd23f') { g.beginPath(); g.ellipse(cx + x, y, 12, 3, -0.3, 0, TAU); ink(g, null, 2); } } }, // planets
    ];
    DECO[w]();
    // the topper
    if (w === 0) { star(g, cx, 14, 16, '#e8283c'); g.beginPath(); g.roundRect(cx - 4, -6, 8, 10, 2); ink(g, '#fff', 3); txt(g, 'K', cx, 15, 12); } // a ketchup-bottle star
    else if (w === 1) { g.beginPath(); g.moveTo(cx - 17, 16); g.quadraticCurveTo(cx, -12, cx + 17, 16); g.quadraticCurveTo(cx, 6, cx - 17, 16); ink(g, '#f0b04a', 4); g.fillStyle = '#fff'; g.fillRect(cx + 6, 10, 14, 5); } // a fortune cookie, with its paper
    else if (w === 2) { g.beginPath(); g.ellipse(cx, 10, 8, 16, 0.25, 0, TAU); ink(g, '#3fae4a', 4); g.beginPath(); g.moveTo(cx - 3, -5); g.quadraticCurveTo(cx - 2, -12, cx + 5, -12); ink(g, null, 4); } // a jalapeño
    else if (w === 3) { ball(g, cx, 10, 13, '#a0482a'); g.beginPath(); g.moveTo(cx + 6, 2); g.lineTo(cx + 18, -14); ink(g, null, 3); } // a meatball on a fork
    else { star(g, cx, 12, 17, '#ffd23f'); g.beginPath(); g.ellipse(cx, 12, 22, 5, -0.3, 0, TAU); ink(g, null, 2.5); } // a real star, with a ring
  };
}
function txt(g, s, x, y, size) { g.font = '900 ' + size + 'px ' + (K.LOUD || 'sans-serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, x, y); }
/** The texture of room w's tree. */
export const treeTex = (w) => cutTex('xtree' + w, ART.w, ART.h, treeArt(w));
/** The tree in room w at strength a (pops up with the room). hot: under the fork; wob: the poke's shake. Orbital's floats. */
export function drawTree(w, t, a, hot, wob) {
  const k = a * (hot ? 1.06 : 1), bob = w === 4 && !reduced() ? 8 + Math.sin(t * 1.6) * 6 : 0;
  cut(treeTex(w), TREE.x, TREE.y, TREE.w * k, TREE.h * k, { lift: TREE.lift + bob, board: true, rz: wob + (hot && !reduced() ? Math.sin(t * 16) * 0.03 : 0), ry: facing(TREE.x, TREE.y) * 0.6 });
}
