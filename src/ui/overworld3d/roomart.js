// PAPER TOWN (MAX-153): the pictures of the dining rooms. One template (walls, floor, ceiling, the pass, counter, booths, tables, stools)
// dressed per kitchen: its colours, its floor, the view from its windows, its sign, and four props of its own. Everything is drawn once
// into a texture, in the game's sticker style: thick plum outline, flat pop-art colours, halftone dots.
import { KIND, POKE } from './props.js';
import { ROOM_PROPS } from './rooms.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, C, WORLDS } = K;
const ink = (g, fill, lw = 5) => { g.lineJoin = 'round'; g.lineCap = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); } };
const box = (g, x, y, w, h, fill, r = 8, lw = 5) => { g.beginPath(); g.roundRect(x, y, w, h, r); ink(g, fill, lw); };
const word = (g, s, x, y, size, fill, o = {}) => { g.font = '900 ' + size + 'px ' + (K.LOUD || 'sans-serif'); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.lw !== 0) { g.lineWidth = o.lw || size * 0.22; g.strokeStyle = o.stroke || OUT; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
/** Pop-art halftone: dots on a grid, bigger towards one side. */
export function halftone(g, x0, y0, w, h, col, step = 14, big = 0.42) { g.fillStyle = col; for (let y = y0; y < y0 + h; y += step) for (let x = x0 + ((y / step) % 2 ? step / 2 : 0); x < x0 + w; x += step) { const r = step * big * (0.35 + 0.65 * ((y - y0) / h)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }

// ================= THE FIVE ROOMS =================
// wall, wainscot, trim, floor (two tiles), ceiling, seats, sign, window view, props (rooms.js ROOM_PROPS): [back corner, front corner, counter end, by the door]
export const DRESS = [
  { wall: '#3fc6c0', low: '#ffd23f', trim: '#e8343a', floor: ['#fff6e0', '#2b1030'], ceil: '#2a9d98', seat: '#e8343a', sign: 'EAT!', view: 'sunset', props: ROOM_PROPS[0], art: 'EMPLOYEE OF THE MONTH', artBy: 'a spatula' },
  { wall: '#3b1a8c', low: '#ff2f7e', trim: '#2fd6ff', floor: ['#26124f', '#45309a'], ceil: '#1a0b3a', seat: '#ff2f7e', sign: 'NOODLES', view: 'rain', props: ROOM_PROPS[1], art: 'SLURP RESPONSIBLY', artBy: 'management' },
  { wall: '#ff9a4a', low: '#ffd23f', trim: '#c8341a', floor: ['#e0784a', '#b95a34'], ceil: '#ff7a3a', seat: '#2fa8a3', sign: 'TACOS', view: 'desert', props: ROOM_PROPS[2], art: 'HOT SAUCE WAIVER', artBy: 'sign here, brave one' },
  { wall: '#f3e6d0', low: '#8ccf5a', trim: '#c8341a', floor: ['#fff6e0', '#e8343a'], ceil: '#e8dcc8', seat: '#e8343a', sign: 'MANGIA!', view: 'volcano', props: ROOM_PROPS[3], art: 'NONNA IS WATCHING', artBy: 'always' },
  { wall: '#d6dcff', low: '#6f9cff', trim: '#3a54cf', floor: ['#8d93b8', '#6d7398'], ceil: '#1a1440', seat: '#6f9cff', sign: 'ZERO-G', view: 'stars', props: ROOM_PROPS[4], art: 'NO FLOATING SOUP', artBy: 'the captain' },
];

// ================= WALLS (drawn per kitchen, w x 340) =================
function view(g, kind, x, y, w, h) { // what you see through a window
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sky = { sunset: ['#ff7fa8', '#ffd27a'], rain: ['#1a0b3a', '#3b2a7a'], desert: ['#ffb36b', '#fff3a0'], volcano: ['#ff8a5a', '#ffd6a0'], stars: ['#0b0820', '#231a5a'] }[kind];
  const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, sky[0]); s.addColorStop(1, sky[1]); g.fillStyle = s; g.fillRect(x, y, w, h);
  if (kind === 'sunset') { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x + w * 0.7, y + h * 0.75, h * 0.28, 0, TAU); g.fill(); g.fillStyle = '#ff8fb0'; for (let i = 0; i < 4; i++) g.fillRect(x + i * w * 0.27, y + h * 0.62 - (i % 2) * 18, w * 0.2, h); }
  if (kind === 'rain') { g.strokeStyle = 'rgba(159,230,255,.7)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const px = x + ((i * 37) % w), py = y + ((i * 53) % h); g.beginPath(); g.moveTo(px, py); g.lineTo(px - 6, py + 18); g.stroke(); } g.fillStyle = '#ff2f7e'; g.fillRect(x + 10, y + h * 0.7, w * 0.3, h); g.fillStyle = '#2fd6ff'; g.fillRect(x + w * 0.55, y + h * 0.6, w * 0.3, h); }
  if (kind === 'desert') { g.fillStyle = '#e0784a'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.3, y + h * 0.55); g.lineTo(x + w * 0.55, y + h); g.fill(); g.fillStyle = '#4fb52f'; g.fillRect(x + w * 0.72, y + h * 0.5, 10, h * 0.5); g.fillRect(x + w * 0.72 - 12, y + h * 0.62, 12, 6); }
  if (kind === 'volcano') { g.fillStyle = '#8a3a4c'; g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.42, y + h * 0.35); g.lineTo(x + w * 0.58, y + h * 0.35); g.lineTo(x + w * 0.9, y + h); g.fill(); g.fillStyle = '#ff5a1f'; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.3, 16, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,60,70,.5)'; g.beginPath(); g.arc(x + w * 0.55, y + h * 0.12, 18, 0, TAU); g.fill(); }
  if (kind === 'stars') { g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(x + ((i * 71) % w), y + ((i * 43) % h), 1 + (i % 3), 0, TAU); g.fill(); } g.fillStyle = '#6f9cff'; g.beginPath(); g.arc(x + w * 0.25, y + h * 0.8, h * 0.3, 0, TAU); g.fill(); }
  g.restore(); g.beginPath(); g.rect(x, y, w, h); ink(g, null, 7); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); ink(g, null, 5);
}
/** MAX-167: the rooms are TOP taller than the walls were drawn. The old wall stands at the bottom as it was; above it, a band of wall
 * with a row of high windows onto the kitchen's own sky, so every room has sky up top and more air under the ceiling. */
export const TOP = 80;
function high(d, W, art) {
  return (g) => {
    g.fillStyle = d.wall; g.fillRect(0, 0, W, TOP + 4); halftone(g, 0, 0, W, TOP, 'rgba(255,255,255,.16)', 18, 0.32);
    const n = Math.round(W / 170), gap = W / n; for (let i = 0; i < n; i++) view(g, d.view, i * gap + 22, 12, gap - 44, TOP - 22);
    g.lineWidth = 5; g.strokeStyle = OUT; g.strokeRect(2.5, 2.5, W - 5, TOP + 6);
    g.save(); g.translate(0, TOP); art(g); g.restore();
  };
}
function wallBase(g, d, w) {
  g.fillStyle = d.wall; g.fillRect(0, 0, w, 340); halftone(g, 0, 0, w, 220, 'rgba(255,255,255,.16)', 18, 0.32);
  g.fillStyle = d.low; g.fillRect(0, 230, w, 110); for (let x = 0; x < w; x += 40) { g.fillStyle = 'rgba(43,16,48,.12)'; g.fillRect(x, 236, 4, 104); }
  g.fillStyle = d.trim; g.fillRect(0, 218, w, 16); g.lineWidth = 5; g.strokeStyle = OUT; g.strokeRect(-3, 218, w + 6, 16); g.strokeRect(2.5, 2.5, w - 5, 335);
}
/** The back wall: the kitchen pass, a big hatch into the kitchen with its sign above. */
export function backWall(w) {
  const d = DRESS[w], W = 1000;
  return high(d, W, (g) => {
    wallBase(g, d, W);
    box(g, 110, 110, 780, 150, '#2b1030', 10, 7); // the hatch
    g.fillStyle = '#ffd27a'; g.globalAlpha = 0.35; g.fillRect(118, 118, 764, 40); g.globalAlpha = 1; // heat lamps
    for (const x of [220, 500, 780]) { g.beginPath(); g.moveTo(x - 40, 112); g.lineTo(x + 40, 112); g.lineTo(x + 24, 138); g.lineTo(x - 24, 138); g.closePath(); ink(g, '#c9c9e0', 4); g.fillStyle = '#ffd27a'; g.fillRect(x - 20, 138, 40, 6); }
    box(g, 440, 150, 120, 112, '#c9c9e0', 6, 5); g.beginPath(); g.arc(500, 186, 20, 0, TAU); ink(g, '#9fe6ff', 4); word(g, 'KITCHEN', 500, 236, 18, '#fff', { lw: 4 }); // the swing door behind the pass
    box(g, 160, 170, 220, 14, '#8d7b99', 4, 3); box(g, 620, 170, 220, 14, '#8d7b99', 4, 3); // shelves with pots
    for (const x of [180, 250, 320, 650, 730, 800]) { g.beginPath(); g.roundRect(x, 150, 40, 22, 6); ink(g, ['#e8343a', '#ffd23f', '#3fc6c0'][x % 3], 3); }
    box(g, 300, 22, 400, 72, d.trim, 18, 7); word(g, d.sign, 500, 60, 54, d.low === '#ffd23f' ? '#ffd23f' : '#fff', { lw: 12 }); // the sign
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(320 + i * 60, 24, 7, 0, TAU); ink(g, i % 2 ? '#fff3a0' : '#ff7fb0', 3); }
    if (w === 2) { papel(g, 0, 280); papel(g, 720, 1000); }
  });
}
function papel(g, X0, X1) { const W = X1 - X0; for (let r = 0; r < 2; r++) { g.beginPath(); g.moveTo(X0, 8 + r * 70); g.quadraticCurveTo(X0 + W / 2, 40 + r * 70, X1, 8 + r * 70); ink(g, null, 3); for (let i = 0; i < Math.floor(W / 70); i++) { const x = X0 + 30 + i * 70, y = 14 + r * 70 + Math.sin(((x - X0) / W) * Math.PI) * 16; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y); g.lineTo(x + 22, y + 34); g.lineTo(x, y + 44); g.lineTo(x - 22, y + 34); g.closePath(); ink(g, ['#ff2f7e', '#2fd6ff', '#8ee53f', '#ffd42e', '#c9a0ff'][(i + r) % 5], 3); } } }
/** The left wall: windows onto the kitchen's own view, and a framed joke. */
export function leftWall(w) {
  const d = DRESS[w], W = 840;
  return high(d, W, (g) => {
    wallBase(g, d, W); view(g, d.view, 70, 50, 220, 150); view(g, d.view, 550, 50, 220, 150);
    box(g, 340, 46, 160, 150, '#fff6e0', 6, 6); box(g, 354, 60, 132, 96, d.trim, 4, 4); word(g, '★', 420, 108, 60, '#ffd42e', { lw: 6 });
    g.font = '900 13px ' + (K.LOUD || 'sans-serif'); g.textAlign = 'center'; g.fillStyle = OUT; g.fillText(d.art, 420, 170); g.font = 'bold 12px ' + (K.BODY || 'sans-serif'); g.fillText(d.artBy, 420, 186);
    if (w === 2) papel(g, 0, W);
  });
}
/** The right wall: the menu board over the counter (this kitchen's real dishes) and the shelf. */
export function rightWall(w) {
  const d = DRESS[w], W = 840, rs = Object.values(MAX.RECIPES || {}).filter((r) => r.world === WORLDS[w].id).slice(0, 5);
  return high(d, W, (g) => {
    // the menu hangs at the back end of the wall (texture x 0 is the pass), where you see it whole from the door (MAX-155)
    wallBase(g, d, W); box(g, 18, 30, 300, 176, '#2b1030', 12, 7); word(g, 'MENU', 168, 58, 30, '#ffd42e', { lw: 7 });
    g.textBaseline = 'middle'; rs.forEach((r, i) => { g.font = 'bold 16px ' + (K.BODY || 'sans-serif'); g.textAlign = 'left'; g.fillStyle = '#fff6e0'; let s = r.name; while (s.length > 6 && g.measureText(s).width > 214) s = s.slice(0, -1); if (s !== r.name) s = s.trimEnd() + '.'; g.fillText(s, 34, 92 + i * 23); g.textAlign = 'right'; g.fillStyle = '#ffd42e'; g.fillText('$' + (r.price || 9), 302, 92 + i * 23); });
    box(g, 420, 120, 110, 12, '#a0684a', 3, 3); for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(430 + i * 34, 90, 24, 30, 5); ink(g, ['#e8343a', '#ffd23f', '#8ee53f'][i], 3); }
    box(g, 640, 120, 110, 12, '#a0684a', 3, 3); g.beginPath(); g.arc(695, 98, 20, 0, TAU); ink(g, '#fff6e0', 4); g.beginPath(); g.moveTo(695, 98); g.lineTo(695, 84); g.moveTo(695, 98); g.lineTo(706, 102); ink(g, null, 3);
    if (w === 2) papel(g, 335, W); // not over the menu
  });
}
/** The front wall: the street door (glass, OPEN sign) and two windows. */
export function frontWall(w) {
  const d = DRESS[w], W = 1000;
  return high(d, W, (g) => {
    wallBase(g, d, W); view(g, 'sunset', 90, 50, 260, 150); view(g, 'sunset', 650, 50, 260, 150);
    box(g, 425, 60, 150, 280, d.trim, 6, 7); box(g, 445, 80, 110, 150, '#bdf0ff', 4, 5); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(455, 90, 12, 120);
    box(g, 455, 150, 90, 34, '#fff6e0', 8, 4); word(g, 'OPEN', 500, 168, 22, '#e8343a', { lw: 0 }); g.beginPath(); g.arc(545, 260, 8, 0, TAU); ink(g, '#ffd42e', 3);
    word(g, 'EXIT', 500, 34, 30, '#8ee53f', { lw: 7 });
  });
}
/** The floor: a big tile pattern in two colours. */
export function floorArt(w) {
  const d = DRESS[w];
  return (g) => {
    const s = 50; for (let y = 0; y < 420; y += s) for (let x = 0; x < 500; x += s) { g.fillStyle = ((x + y) / s) % 2 ? d.floor[1] : d.floor[0]; g.fillRect(x, y, s, s); }
    if (w === 4) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; for (let x = 0; x < 500; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 420); g.stroke(); } }
    halftone(g, 0, 0, 500, 420, 'rgba(43,16,48,.07)', 16, 0.3);
  };
}
export function ceilArt(w) { const d = DRESS[w]; return (g) => { g.fillStyle = d.ceil; g.fillRect(0, 0, 500, 420); halftone(g, 0, 0, 500, 420, 'rgba(255,255,255,.12)', 22, 0.4); for (const [x, y] of [[150, 140], [350, 140], [250, 300]]) { g.beginPath(); g.arc(x, y, 30, 0, TAU); ink(g, '#fff3a0', 4); } }; }

// ================= FURNITURE (cardboard flats, w x h) =================
export function furnArt(kind, w) {
  const d = DRESS[w];
  if (kind === 'pass') return (g) => { box(g, 4, 10, 892, 86, '#c9c9e0', 8, 6); box(g, 0, 4, 900, 16, '#f4f4ff', 6, 5); for (let x = 40; x < 900; x += 120) { g.beginPath(); g.arc(x, 56, 5, 0, TAU); ink(g, '#8d7b99', 2); } halftone(g, 10, 24, 880, 66, 'rgba(43,16,48,.08)', 12, 0.35); };
  if (kind === 'counter') return (g) => { box(g, 4, 18, 462, 84, d.trim, 8, 6); box(g, 0, 4, 470, 20, '#f4f4ff', 6, 5); for (let x = 30; x < 460; x += 60) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, 30, 22, 66); } };
  if (kind === 'booth') return (g) => { box(g, 6, 6, 158, 110, d.seat, 26, 6); for (let x = 36; x < 150; x += 44) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 104); ink(g, null, 3); } box(g, 0, 104, 170, 30, d.seat, 10, 6); box(g, 12, 132, 14, 18, '#4a3a5a', 3, 3); box(g, 144, 132, 14, 18, '#4a3a5a', 3, 3); };
  if (kind === 'btable') return (g) => { box(g, 2, 14, 106, 14, '#fff6e0', 6, 5); box(g, 48, 26, 14, 50, '#8d7b99', 3, 4); box(g, 14, 0, 14, 18, C.red, 4, 3); box(g, 32, 2, 12, 16, '#ffd23f', 4, 3); box(g, 72, 4, 24, 14, '#fff', 3, 3); };
  if (kind === 'stool') return (g) => { g.beginPath(); g.ellipse(23, 10, 20, 9, 0, 0, TAU); ink(g, d.seat, 4); box(g, 19, 16, 8, 40, '#c9c9e0', 3, 3); g.beginPath(); g.ellipse(23, 58, 16, 5, 0, 0, TAU); ink(g, '#c9c9e0', 3); };
  if (kind === 'table') return (g) => { g.beginPath(); g.ellipse(75, 18, 72, 16, 0, 0, TAU); ink(g, '#fff6e0', 5); g.save(); g.clip(); for (let x = 0; x < 150; x += 16) { g.fillStyle = (x / 16) % 2 ? d.trim : '#fff6e0'; g.fillRect(x, 0, 8, 36); } g.restore(); g.beginPath(); g.ellipse(75, 18, 72, 16, 0, 0, TAU); ink(g, null, 5); box(g, 68, 32, 14, 40, '#8d7b99', 3, 4); box(g, 44, 70, 62, 8, '#8d7b99', 3, 3); g.beginPath(); g.ellipse(75, 10, 16, 6, 0, 0, TAU); ink(g, '#fff', 3); };
  return null;
}

// ================= PROPS (each: w, h, draw, a joke per poke, the SFX word) =================
const fromKind = (k) => ({ w: KIND[k][0], h: KIND[k][1], draw: KIND[k][2] });
const fromPoke = (k) => { const q = POKE.find((p) => p.kind === k); return { w: q.w * 0.8, h: q.h * 0.8, draw: (g) => { g.scale(0.8, 0.8); q.draw(g); } }; };
export const PROP = {
  jukebox: { w: 120, h: 180, words: ['BOOP-BOOP!', 'DOO-WOP!'], lines: ['The jukebox plays one song. It is about fries. It has 40 verses.', 'You press B7. It plays B7 louder.', 'The jukebox winks. Jukeboxes cannot wink. This one learned.'],
    draw: (g) => { g.beginPath(); g.moveTo(10, 180); g.lineTo(10, 60); g.arc(60, 60, 50, Math.PI, 0); g.lineTo(110, 180); g.closePath(); ink(g, '#e8343a', 6); g.beginPath(); g.arc(60, 64, 34, Math.PI, 0); g.lineTo(94, 100); g.lineTo(26, 100); g.closePath(); ink(g, '#ffd23f', 4); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(34 + i * 17, 100); g.lineTo(34 + i * 17, 60 - Math.sin((i + 0.5) / 4 * Math.PI) * 18); ink(g, null, 3); } box(g, 24, 112, 72, 30, '#3fc6c0', 6, 4); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(34 + i * 10.5, 156, 4, 0, TAU); ink(g, i % 2 ? '#fff' : '#ff7fb0', 2); } } },
  plant: { w: 90, h: 150, words: ['RUSTLE!', 'FWISH!'], lines: ['The plant is plastic. It is also the happiest one here.', 'A note in the pot: "water me with gravy".'],
    draw: (g) => { for (const [a, l] of [[-0.6, 90], [-0.2, 110], [0.25, 100], [0.65, 80]]) { g.save(); g.translate(45, 110); g.rotate(a); g.beginPath(); g.ellipse(0, -l / 2, 14, l / 2, 0, 0, TAU); ink(g, '#4fb52f', 4); g.restore(); } g.beginPath(); g.moveTo(18, 104); g.lineTo(72, 104); g.lineTo(64, 150); g.lineTo(26, 150); g.closePath(); ink(g, '#ff8a1f', 5); } },
  pie: { w: 110, h: 120, words: ['GLEAM!', 'OOOH!'], lines: ['The pie case. The cherry pie stares back. You blink first.', 'A sign says "DO NOT TAP THE GLASS". You tap the glass. A pie gasps.'],
    draw: (g) => { box(g, 6, 10, 98, 104, 'rgba(189,240,255,.85)', 12, 6); for (const y of [44, 82]) { box(g, 10, y, 90, 6, '#c9c9e0', 2, 3); } for (const [x, y, c] of [[32, 40, '#e8343a'], [76, 40, '#ffd23f'], [54, 78, '#a0684a']]) { g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.lineTo(x, y - 20); g.closePath(); ink(g, c, 3); } g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(16, 16, 8, 80); } },
  casefile: { w: 120, h: 150, words: ['CASE!', 'HMMM!'], lines: [],
    draw: (g) => { box(g, 54, 70, 12, 80, '#a0684a', 3, 4); box(g, 4, 4, 112, 80, '#ffd23f', 8, 6); word(g, 'MISSING', 60, 26, 20, '#e8343a', { lw: 5 }); word(g, 'SPICE', 60, 52, 26, '#fff', { lw: 7 }); g.beginPath(); g.arc(98, 72, 14, 0, TAU); ink(g, '#fff', 4); g.beginPath(); g.moveTo(108, 82); g.lineTo(118, 94); ink(g, null, 5); } },
  luckycat: { ...fromPoke('cat'), words: ['MEOW!', 'WAVE!'], lines: ['The lucky cat waves. You wave back. Neither of you can stop now.', 'It is battery powered. The battery died in 1998. It still waves.'] },
  lantern: { ...fromKind('lantern'), words: ['GLOW!', 'SWING!'], lines: ['The lantern swings. There is no wind. Spooky. Delicious.', 'Somebody wrote "MORE NOODLES" on it. Fair.'] },
  ramen: { w: 120, h: 110, words: ['SLURP!', 'STEAM!'], lines: ['A bowl the size of a bathtub. Somebody is still eating it. From the inside.', 'The broth has been going for 6 days. It has opinions.'],
    draw: (g) => { for (const x of [36, 60, 84]) { g.beginPath(); g.moveTo(x, 50); g.bezierCurveTo(x - 12, 34, x + 12, 22, x, 4); ink(g, null, 4); } g.beginPath(); g.moveTo(6, 58); g.lineTo(114, 58); g.quadraticCurveTo(110, 108, 60, 108); g.quadraticCurveTo(10, 108, 6, 58); ink(g, '#e8343a', 6); g.beginPath(); g.ellipse(60, 58, 54, 10, 0, 0, TAU); ink(g, '#ffd27a', 4); box(g, 64, 20, 6, 44, '#a0684a', 2, 3); box(g, 74, 18, 6, 46, '#a0684a', 2, 3); } },
  umbrella: { w: 100, h: 150, words: ['FWUMP!', 'DRIP!'], lines: ['A wet umbrella. It is not raining in here. Yet.', 'Lost and found: one umbrella, two dumplings, a sense of wonder.'],
    draw: (g) => { g.beginPath(); g.arc(50, 50, 46, Math.PI, 0); g.lineTo(4, 50); ink(g, '#2fd6ff', 5); for (const x of [27, 50, 73]) { g.beginPath(); g.moveTo(x, 50); g.quadraticCurveTo(x, 20, 50, 4); ink(g, null, 3); } box(g, 47, 50, 6, 90, '#4a3a5a', 3, 3); g.beginPath(); g.arc(40, 140, 10, 0, Math.PI); ink(g, null, 5); } },
  cactus: { ...fromKind('cactus'), words: ['OUCH!', 'POKE!'], lines: ['You poked a cactus. The cactus poked back. Fair trade.', 'It is wearing a tiny sombrero. Of course it is.'] },
  pinata: { ...fromPoke('pinata'), words: ['BONK!', 'CANDY!'], lines: ['BONK! It rained candy. And one spoon.', 'Inside the piñata: a smaller piñata. It is piñatas all the way down.'] },
  chili: { w: 70, h: 170, words: ['HOT!', 'SSSS!'], lines: ['A string of chilies. One of them is a red sock. Nobody knows which.', 'Do not lick. That is the whole joke. Do not.'],
    draw: (g) => { g.beginPath(); g.moveTo(35, 0); g.lineTo(35, 160); ink(g, null, 3); for (let i = 0; i < 6; i++) { const y = 18 + i * 24, s = i % 2 ? 1 : -1; g.beginPath(); g.ellipse(35 + s * 12, y, 10, 22, s * 0.5, 0, TAU); ink(g, i === 3 ? '#ff7fb0' : '#e8343a', 3); } } },
  guitar: { w: 80, h: 180, words: ['STRUM!', 'TWANG!'], lines: ['The guitar plays itself. Only one chord. The chord is "olé".', 'A note: "for serenading the salsa".'],
    draw: (g) => { box(g, 34, 0, 12, 90, '#a0684a', 3, 4); g.beginPath(); g.ellipse(40, 120, 34, 26, 0, 0, TAU); ink(g, '#ffb36b', 5); g.beginPath(); g.ellipse(40, 154, 38, 24, 0, 0, TAU); ink(g, '#ffb36b', 5); g.beginPath(); g.arc(40, 128, 10, 0, TAU); ink(g, OUT, 3); } },
  vine: { ...fromKind('vine'), words: ['RUSTLE!', 'GRAPE!'], lines: ['Grapes. Nonna says they are for "sauce". Everything is for sauce.', 'The vine has grown through the wall twice. Nobody is stopping it.'] },
  saucepot: { ...fromPoke('pot'), words: ['BLORP!', 'BLUB!'], lines: ['BLORP. The sauce said your name. And your middle name.', 'Do not lift the lid. The lid lifts YOU.'] },
  nonna: { w: 110, h: 140, words: ['GASP!', 'MAMMA!'], lines: ['A portrait of Nonna. The eyes follow you. So does the wooden spoon.', 'Signed: "eat something, you look thin".'],
    draw: (g) => { box(g, 4, 4, 102, 132, '#ffd23f', 8, 7); box(g, 16, 16, 78, 108, '#ffe9d6', 4, 4); g.beginPath(); g.arc(55, 60, 24, 0, TAU); ink(g, '#f3c6a5', 4); g.beginPath(); g.arc(55, 42, 22, Math.PI, 0); ink(g, '#c9c9e0', 4); for (const x of [46, 64]) { g.beginPath(); g.arc(x, 60, 3, 0, TAU); g.fillStyle = OUT; g.fill(); } g.beginPath(); g.arc(55, 68, 7, 0.2, Math.PI - 0.2); ink(g, null, 3); box(g, 30, 90, 50, 34, '#8a2a6a', 10, 4); box(g, 82, 64, 6, 44, '#a0684a', 2, 3); } },
  cheese: { w: 120, h: 90, words: ['SQUISH!', 'CHEESE!'], lines: ['A wheel of cheese older than the street. It is negotiating rent.', 'You poke the cheese. The cheese is now aged 1 second more.'],
    draw: (g) => { g.beginPath(); g.ellipse(60, 30, 54, 18, 0, 0, TAU); ink(g, '#ffd42e', 5); box(g, 6, 30, 108, 52, '#ffd42e', 10, 5); g.beginPath(); g.ellipse(60, 30, 54, 18, 0, 0, TAU); ink(g, '#ffe680', 5); for (const [x, y] of [[30, 52], [70, 62], [92, 46]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); ink(g, '#e0b400', 3); } } },
  antenna: { ...fromKind('antenna'), words: ['BEEP!', 'BZZT!'], lines: ['It picks up one channel: a cooking show, from the year 3000.', 'BEEP BOOP. That means "more salt" in space.'] },
  tinyrocket: { ...fromPoke('rocket'), words: ['WHOOSH!', 'LIFTOFF!'], lines: ['3... 2... lunch!', 'The tiny rocket went to space and came back with a sandwich.'] },
  spaceplant: { w: 90, h: 140, words: ['BLOOP!', 'GLOW!'], lines: ['A space plant. It photosynthesises fries.', 'It waves a leaf. It is not a wave. It is a demand for snacks.'],
    draw: (g) => { box(g, 20, 100, 50, 40, '#c9c9e0', 8, 5); g.beginPath(); g.arc(45, 100, 36, Math.PI, 0); ink(g, 'rgba(189,240,255,.7)', 4); for (const [a, l] of [[-0.5, 50], [0, 64], [0.5, 50]]) { g.save(); g.translate(45, 100); g.rotate(a); g.beginPath(); g.ellipse(0, -l / 2, 8, l / 2, 0, 0, TAU); ink(g, '#8ee53f', 3); g.beginPath(); g.arc(0, -l, 7, 0, TAU); ink(g, '#ff7fd0', 3); g.restore(); } } },
  helmet: { w: 100, h: 110, words: ['CLONK!', 'HELLO?'], lines: ['A spare helmet. Inside: a note that says "breathe".', 'Somebody left their helmet. They were last seen floating to dessert.'],
    draw: (g) => { g.beginPath(); g.arc(50, 56, 44, 0, TAU); ink(g, '#f4f4ff', 6); g.beginPath(); g.ellipse(50, 56, 30, 24, 0, 0, TAU); ink(g, '#2b1030', 4); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(40, 48, 8, 12, -0.5, 0, TAU); g.fill(); box(g, 20, 96, 60, 14, '#6f9cff', 4, 4); } },
};
/** One order ticket on the pass. */
export function ticketArt(label, o) {
  return (g) => {
    g.save(); g.translate(55, 50); g.rotate(o.s === 1 ? 0.02 : o.s ? 0.05 : -0.05); g.translate(-55, -50);
    g.beginPath(); g.moveTo(8, 6); g.lineTo(102, 6); g.lineTo(102, 86); for (let x = 102; x > 8; x -= 11.75) { g.lineTo(x - 6, 94); g.lineTo(x - 11.75, 86); } g.closePath(); ink(g, !o.open ? '#c9bfd6' : o.next ? '#fff3a0' : '#fff', 5);
    box(g, 44, 0, 22, 12, '#c9c9e0', 3, 3); word(g, o.s === 2 ? 'BOSS' : 'SHIFT', 55, 28, 15, OUT, { lw: 0 });
    if (o.s === 2) { g.save(); g.translate(55, 56); MAX.drawIcon(g, 'skull', 34); g.restore(); } else word(g, label, 55, 56, 30, !o.open ? '#8d7b99' : OUT, { lw: 0 });
    for (let q = 0; q < 3; q++) { g.save(); g.translate(31 + q * 24, 78); MAX.fx.starPath(g, 9, 5, 0.52); ink(g, q < o.stars ? '#ffd42e' : 'rgba(43,16,48,.2)', 2.5); g.restore(); }
    if (!o.open) { g.beginPath(); g.arc(88, 18, 12, 0, TAU); ink(g, '#8d7b99', 3); }
    g.restore();
  };
}
