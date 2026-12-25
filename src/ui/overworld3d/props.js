// THE BIG TOWN (MAX-142): pop-up-book props. Flat cardboard cutouts that lie on the ground and spring up when Max comes near.
// Each is drawn once into a texture: thick plum outline, flat colours, one highlight, like the rest of the game.
import { KX } from '../overworld/walk.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, C } = K;
const ink = (g, fill, lw = 5) => { g.lineJoin = 'round'; g.lineCap = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); };

/** The sky behind the town (MAX-153 pop-art pass): a ketchup-to-mustard sunset, a sunburst, a big sun and halftone dots. 512 x 256. */
export function SKY(g) {
  const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#ff5a8a'); s.addColorStop(0.55, '#ff9a5a'); s.addColorStop(1, '#ffd23f'); g.fillStyle = s; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,243,196,.22)'; for (let i = 0; i < 18; i += 2) { const a0 = (i / 18) * Math.PI, a1 = ((i + 1) / 18) * Math.PI; g.beginPath(); g.moveTo(380, 170); g.arc(380, 170, 600, Math.PI + a0, Math.PI + a1); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = 8; y < 256; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < 512; x += 10) { const r = 0.4 + 2.6 * (y / 256) * (y / 256); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(380, 170, 44, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = '#2b1030'; g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(380, 170, 30, 0, TAU); g.fill();
}
/** The view out of town (MAX-167): sky, a far-off paper town and rolling paper hills, with the road running off into them. Stands at both
 * ends of the street and beyond the park, so wherever you look the town opens out. The horizon (eye height) is near y 212. */
export function VISTA(g) {
  const s = g.createLinearGradient(0, 0, 0, 220); s.addColorStop(0, '#ff6f9a'); s.addColorStop(0.6, '#ffae6a'); s.addColorStop(1, '#ffe08a'); g.fillStyle = s; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,255,255,.16)'; for (let y = 8; y < 200; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < 512; x += 10) { g.beginPath(); g.arc(x, y, 0.4 + 2.2 * (y / 200) * (y / 200), 0, TAU); g.fill(); }
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(150, 176, 20, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = '#2b1030'; g.stroke();
  for (const [x, y, k] of [[60, 150, 0.6], [340, 136, 0.7], [440, 166, 0.5]]) { g.fillStyle = '#fff8ec'; g.beginPath(); for (const [dx, dy, r] of [[0, 0, 12], [14, -6, 15], [30, 0, 11]]) g.arc(x + dx * k, y + dy * k, r * k, 0, TAU); g.fill(); } // paper clouds
  g.fillStyle = '#b07ad0'; for (let x = 196; x < 330; x += 13) { const h = 8 + ((x * 7) % 13); g.fillRect(x, 206 - h, 10, h + 8); } // the next town, far off
  const hill = (y0, amp, f, ph, col) => { g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * f + ph))); g.lineTo(512, 256); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#2b1030'; g.stroke(); };
  hill(214, 14, 0.021, 1, '#c98ad8'); hill(222, 12, 0.034, 3, '#ff9fb8'); hill(232, 9, 0.05, 0.5, '#8fd16a');
  g.fillStyle = '#a87686'; g.beginPath(); g.moveTo(236, 256); g.lineTo(254, 214); g.lineTo(258, 214); g.lineTo(276, 256); g.fill(); // the road out of town
}

// Each kind: [width, height, draw(g)] in street units, drawn with its bottom middle at (w/2, h).
export const KIND = {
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
  // MAX-178: sized against people 70 tall (a bench to the knee, a lamp three people high); the far side stands on the far pavement, across the road
  const KS = { bench: 0.6, hydrant: 0.55, flowers: 0.6, bush: 0.75, cactus: 0.8, sign: 0.7 };
  let id = 0; const add = (kind, x, y, s = 1) => { const k = KIND[kind], z = s * (KS[kind] || 1); PROPS.push({ id: 'pp' + id++, kind, x, y, w: k[0] * z, h: k[1] * z }); };
  for (let w = 0; w < 5; w++) { const x = KX[w], d = DISTRICT[w]; add('lamp', x - 152, 452); add(d[0], x + 152, 446); add('lamp', x + 150, 896); add(d[1], x - 70, 922, 1.1); add(d[2], x + 60, 930); add('tree', x - 140, 1010, 1.2); add('tree', x + 120, 1090, 1.3); add('bench', x - 10, 985); }
  for (let x = -700; x < 2400; x += 230) add(x % 460 ? 'tree' : 'bush', x, 1250, 1.4); // the far side of the park
  for (const x of [-500, -260, 1860, 2100]) add('tree', x, 930, 1.3); // the street goes on out of town
}
/** The texture of a prop. */
export function propArt(R, tex, q) { const k = KIND[q.kind]; return tex('prop/' + q.kind, k[0], k[1], k[2]); }

// ================= THINGS TO POKE (one per district) =================
// Walk into one and it does something daft and says so. They stand on the pavement between the kitchens, out of everybody's way.
export const POKE = [
  { kind: 'shake', w: 120, h: 190, lines: ['SLUUURP. The milkshake is drinking YOU now.', 'It has three straws. One is for emergencies.', 'Brain freeze level: whole continent.'],
    draw: (g) => { g.beginPath(); g.moveTo(22, 70); g.lineTo(98, 70); g.lineTo(84, 186); g.lineTo(36, 186); g.closePath(); ink(g, '#ff8fd0'); for (const [x, y, r] of [[40, 66, 22], [60, 52, 28], [82, 66, 22]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, '#fff6e0'); } g.beginPath(); g.arc(60, 24, 10, 0, TAU); ink(g, C.red); g.beginPath(); g.roundRect(70, 0, 10, 60, 4); ink(g, '#2fd6ff'); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(34, 90, 8, 70); } },
  { kind: 'cat', w: 120, h: 150, lines: ['The noodle cat waves. It has always been waving. It will never stop.', 'Noodle cat says: tip your chef.', 'Meow-dle.'],
    draw: (g) => { g.beginPath(); g.roundRect(20, 70, 80, 78, 20); ink(g, '#fff6e0'); g.beginPath(); g.arc(60, 56, 38, 0, TAU); ink(g, '#fff6e0'); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(60 + s * 34, 40); g.lineTo(60 + s * 30, 6); g.lineTo(60 + s * 12, 24); g.closePath(); ink(g, '#fff6e0'); } for (const s of [-1, 1]) { g.beginPath(); g.arc(60 + s * 14, 52, 5, 0, TAU); g.fillStyle = OUT; g.fill(); } g.beginPath(); g.arc(60, 66, 6, 0, Math.PI); ink(g, null, 3); g.beginPath(); g.roundRect(84, 30, 22, 46, 10); ink(g, '#fff6e0'); g.beginPath(); g.arc(60, 112, 14, 0, TAU); ink(g, C.yellow); } },
  { kind: 'pinata', w: 130, h: 200, lines: ['BONK! It rained candy. And one spoon.', 'The piñata respects you now.', 'Inside the piñata: a smaller piñata.'],
    draw: (g) => { g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 60); ink(g, null, 4); const pts = 5; g.beginPath(); for (let i = 0; i < pts * 2; i++) { const a = (i / (pts * 2)) * TAU - Math.PI / 2, r = i % 2 ? 26 : 56; g.lineTo(65 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.closePath(); ink(g, '#ff2f7e'); g.beginPath(); g.arc(65, 120, 20, 0, TAU); ink(g, C.yellow); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 2; g.beginPath(); g.moveTo(65 + Math.cos(a) * 40, 120 + Math.sin(a) * 40); g.lineTo(65 + Math.cos(a) * 46, 132 + Math.sin(a) * 52); ink(g, ['#2fd6ff', '#8ee53f', '#ffd42e', '#c9a0ff', '#ff8a1f'][i], 6); } } },
  { kind: 'pot', w: 140, h: 140, lines: ['Nonna\'s sauce. It has been simmering since before you were born.', 'BLORP. The sauce said your name.', 'Do not lift the lid. The lid lifts YOU.'],
    draw: (g) => { g.beginPath(); g.roundRect(14, 52, 112, 84, 18); ink(g, '#8d7b99'); g.beginPath(); g.ellipse(70, 52, 58, 16, 0, 0, TAU); ink(g, '#d8434f'); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(70 + s * 62 - 8, 66, 16, 12, 5); ink(g, '#6d5a7c'); } for (const [x, y] of [[50, 30], [80, 20], [96, 36]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); ink(g, '#ff6a5a', 3); } } },
  { kind: 'rocket', w: 90, h: 180, lines: ['3... 2... lunch!', 'The tiny rocket went to space and came back with a sandwich.', 'Houston, we have a snack.'],
    draw: (g) => { g.beginPath(); g.moveTo(45, 6); g.quadraticCurveTo(78, 40, 72, 140); g.lineTo(18, 140); g.quadraticCurveTo(12, 40, 45, 6); g.closePath(); ink(g, '#f4f4ff'); g.beginPath(); g.arc(45, 70, 14, 0, TAU); ink(g, '#9fe6ff'); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(45 + s * 26, 112); g.lineTo(45 + s * 44, 150); g.lineTo(45 + s * 26, 140); g.closePath(); ink(g, C.red); } g.beginPath(); g.moveTo(30, 140); g.lineTo(45, 178); g.lineTo(60, 140); g.closePath(); ink(g, C.yellow); } },
];
POKE.forEach((p, w) => { p.x = KX[w] + 150; p.y = 520; });
