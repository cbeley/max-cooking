// THE BIG TOWN (MAX-142): pop-up-book props. Flat cardboard cutouts that lie on the ground and spring up when Max comes near.
// Each is drawn once into a texture: thick plum outline, flat colours, one highlight, like the rest of the game.
import { KX } from '../overworld/walk.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, C } = K;
const ink = (g, fill, lw = 5) => { g.lineJoin = 'round'; g.lineCap = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); };

/** The sky behind the town: a sunset gradient with a big soft sun. */
export function SKY(g) {
  const s = g.createLinearGradient(0, 0, 0, 128); s.addColorStop(0, '#ff7fa8'); s.addColorStop(0.6, '#ffb36b'); s.addColorStop(1, '#ffe08a'); g.fillStyle = s; g.fillRect(0, 0, 256, 128);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(190, 80, 26, 0, TAU); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(190, 80, 18, 0, TAU); g.fill();
}

// Each kind: [width, height, draw(g)] in street units, drawn with its bottom middle at (w/2, h).
const KIND = {
  tree: [130, 190, (g) => { g.beginPath(); g.roundRect(56, 110, 18, 80, 6); ink(g, '#a0684a'); for (const [x, y, r] of [[65, 70, 52], [35, 95, 34], [97, 92, 34]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, '#5fc14a'); } g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(48, 50, 12, 0, TAU); g.fill(); }],
  lamp: [60, 200, (g) => { g.beginPath(); g.roundRect(26, 40, 8, 160, 4); ink(g, '#4a3a5a'); g.beginPath(); g.arc(30, 32, 20, 0, TAU); ink(g, '#fff3a0'); g.beginPath(); g.moveTo(8, 22); g.lineTo(52, 22); g.lineTo(42, 8); g.lineTo(18, 8); g.closePath(); ink(g, '#4a3a5a'); }],
  bush: [110, 70, (g) => { for (const [x, y, r] of [[30, 45, 24], [55, 34, 30], [82, 46, 24]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, '#4fb52f'); } for (const [x, y] of [[40, 30], [70, 40], [55, 52]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); ink(g, '#ff7fb0', 3); } }],
  bench: [140, 70, (g) => { g.beginPath(); g.roundRect(8, 10, 124, 18, 6); ink(g, '#ff8a1f'); g.beginPath(); g.roundRect(8, 34, 124, 14, 6); ink(g, '#ff8a1f'); for (const x of [20, 112]) { g.beginPath(); g.roundRect(x, 48, 10, 22, 3); ink(g, '#4a3a5a'); } }],
  hydrant: [50, 70, (g) => { g.beginPath(); g.roundRect(13, 16, 24, 50, 8); ink(g, '#ff3b3b'); g.beginPath(); g.arc(25, 16, 12, Math.PI, 0); ink(g, '#ff3b3b'); g.beginPath(); g.roundRect(4, 32, 42, 12, 5); ink(g, '#ff3b3b'); }],
  flowers: [80, 60, (g) => { g.beginPath(); g.moveTo(14, 30); g.lineTo(66, 30); g.lineTo(58, 60); g.lineTo(22, 60); g.closePath(); ink(g, '#c96a3a'); for (let i = 0; i < 4; i++) { const x = 20 + i * 13, y = 18 - (i % 2) * 8; g.beginPath(); g.arc(x, y, 9, 0, TAU); ink(g, ['#ffd42e', '#fff', '#ff7fb0', '#c9a0ff'][i], 3); } }],
  cactus: [70, 120, (g) => { g.beginPath(); g.roundRect(26, 10, 20, 110, 10); ink(g, '#4fb52f'); g.beginPath(); g.roundRect(6, 40, 14, 40, 7); ink(g, '#4fb52f'); g.beginPath(); g.roundRect(50, 26, 14, 40, 7); ink(g, '#4fb52f'); }],
  lantern: [60, 150, (g) => { g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 30); ink(g, null, 4); g.beginPath(); g.ellipse(30, 60, 26, 32, 0, 0, TAU); ink(g, '#ff3b3b'); g.fillStyle = C.yellow; g.fillRect(18, 26, 24, 6); g.fillRect(18, 88, 24, 6); g.beginPath(); g.moveTo(30, 94); g.lineTo(30, 150); ink(g, null, 4); }],
  vine: [70, 130, (g) => { g.beginPath(); g.roundRect(22, 60, 26, 70, 6); ink(g, '#c96a3a'); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(35 + Math.sin(i * 2) * 18, 54 - i * 10, 14, 9, i, 0, TAU); ink(g, '#6dd14c', 3); } for (const [x, y] of [[28, 30], [44, 18]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); ink(g, '#8a2a6a', 3); } }],
  antenna: [70, 160, (g) => { g.beginPath(); g.roundRect(30, 50, 10, 110, 4); ink(g, '#8d7b99'); g.beginPath(); g.arc(35, 46, 30, Math.PI * 0.1, Math.PI * 0.9); ink(g, '#f4f4ff'); g.beginPath(); g.arc(35, 14, 8, 0, TAU); ink(g, C.red); }],
  sign: [120, 120, (g) => { g.beginPath(); g.roundRect(54, 50, 12, 70, 4); ink(g, '#a0684a'); g.beginPath(); g.roundRect(6, 8, 108, 52, 10); ink(g, '#fff6e0'); }],
};
// what grows where: every district gets its own
const DISTRICT = [['flowers', 'hydrant', 'bush'], ['lantern', 'lamp', 'bush'], ['cactus', 'flowers', 'cactus'], ['vine', 'tree', 'flowers'], ['antenna', 'lamp', 'bush']];
export const PROPS = [];
{
  let id = 0; const add = (kind, x, y, s = 1) => { const k = KIND[kind]; PROPS.push({ id: 'pp' + id++, kind, x, y, w: k[0] * s, h: k[1] * s }); };
  for (let w = 0; w < 5; w++) { const x = KX[w], d = DISTRICT[w]; add('lamp', x - 152, 452); add(d[0], x + 150, 455); add(d[1], x - 70, 800, 1.1); add(d[2], x + 80, 820); add('tree', x - 140, 980, 1.2); add('tree', x + 120, 1080, 1.3); add('bench', x, 900); }
  for (let x = -700; x < 2400; x += 230) add(x % 460 ? 'tree' : 'bush', x, 1250, 1.4); // the far side of the park
  for (const x of [-500, -260, 1860, 2100]) add('tree', x, 600, 1.3); // the street goes on out of town
}
/** The texture of a prop. */
export function propArt(R, tex, q) { const k = KIND[q.kind]; return tex('prop/' + q.kind, k[0], k[1], k[2]); }
