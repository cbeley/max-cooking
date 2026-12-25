// FIVE STOVE SQUARE (MAX-178, step 2): the neighbourhood's pictures. The static town (ground, roads, crossings, the plaza and its fountain,
// the bandstand, the kitchens' buildings, houses and shops on every block) is one mesh, built once; shop signs, props and the little things
// that move (the fountain's water, the pigeons and Inspector Coo, the traffic, three hidden stickers) are paper cutouts drawn each frame.
// Where everything stands is hood.js.
import * as H from './hood.js';
import { KIND } from './props.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, C, txt } = K;
const HOUSE = ['#ff7fb0', '#ffd23f', '#3fc6c0', '#9b6dff', '#8ee53f', '#ff8a1f', '#e8343a'], ROOF = ['#2b1030', '#5a2bc4', '#e8343a', '#2a9d98'];
const PAVE = '#f3dcc0', KERB = '#c98f74', ROAD = '#a87686', LINE = '#fff3c4', TILE = '#e2c4a6';
const KBOX = { H: [150, 236, 150, 128, 0], COL: ['#e04a6a', '#45209a', '#c84c12', '#e8dcc8', '#c9c9e0'] };
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ================= THE BLOCKS' FRONTS =================
// Every street-facing side of a lot gets a row of houses and shops, set right on the pavement's edge. face: which way the row looks out.
// Shops get a sign (a cutout drawn each frame); everything else is a house with lit windows.
const SHOP_NAMES = ['WOK THIS WAY', 'LETTUCE INN', 'SOUP-ERSTORE', 'DONUT PANIC', 'BRIE-ZY CHEESE', 'SEW WHAT', 'CURL UP & DYE', 'PLANT-ASTIC', 'THE BREAD ZEPPELIN', 'PAPER CUTS (BARBER)', 'NAP SHOP', 'SOCK MARKET', 'OH CRUMBS BAKERY', 'TEA-REX'];
const ROWS = [ // face: which way the fronts look (0: south, PI: north, PI/2: east, -PI/2: west); d: how deep the buildings are
  { x0: 20, x1: 450, y: -470, face: 0, d: 220 }, // north of the plaza, beside the diner
  { x0: -1010, x1: -470, y: -210, face: 0, d: 220 }, // Noodle Alley's north side
  { x0: -1010, x1: -470, y: 110, face: Math.PI, d: 160 }, // Noodle Alley's south side
  { y0: -1440, y1: -440, x: -470, face: Math.PI / 2, d: 220 }, // the west side, north of the alley
  { x0: -1500, x1: -470, y: 450, face: 0, d: 160 }, // Main Street's north side, west of the plaza
  { x0: -1500, x1: -700, y: 958, face: Math.PI, d: 220 }, { x0: -340, x1: 450, y: 958, face: Math.PI, d: 220 }, // Main Street's south side, either side of the taqueria
  { x0: 958, x1: 1500, y: 450, face: 0, d: 220 }, // Main Street's north side, east of Market Lane
  { y0: -1250, y1: -330, x: 958, face: -Math.PI / 2, d: 220 }, { y0: 30, y1: 220, x: 958, face: -Math.PI / 2, d: 220 }, // Market Lane's east side, either side of Nonna's
  { y0: -1250, y1: -700, x: 450, face: Math.PI / 2, d: 220 }, // Market Lane's west side
  { y0: 1190, y1: 1440, x: 450, face: Math.PI / 2, d: 220 }, // Market Lane's west side, south of Main Street
];
/** The buildings along every row: { x, y, ry, w, d, h, col, shop } (x, y: the middle of its front). */
export const BUILDINGS = [];
{
  let i = 0, s = 0;
  for (const r of ROWS) {
    const alongX = r.x0 != null, a0 = alongX ? r.x0 : r.y0, a1 = alongX ? r.x1 : r.y1;
    for (let a = a0 + 10; a < a1 - 60; i++) {
      const w = Math.min(a1 - 10 - a, 150 + Math.floor(hash(i, 1) * 3) * 50), mid = a + w / 2, x = alongX ? mid : r.x, y = alongX ? r.y : mid;
      const shop = hash(i, 2) < 0.55 && s < SHOP_NAMES.length && w >= 150;
      BUILDINGS.push({ id: 'bd' + i, x, y, ry: r.face, w: w - 8, d: r.d, h: H.storeys(shop ? 1 + Math.floor(hash(i, 3) * 3) : 2 + Math.floor(hash(i, 3) * 2)), floors: shop ? 1 + Math.floor(hash(i, 3) * 3) : 2 + Math.floor(hash(i, 3) * 2), /* a shop 1 to 3 storeys, a house 2 or 3 (MAX-185) */ col: HOUSE[i % HOUSE.length], roof: ROOF[i % ROOF.length], shop: shop ? SHOP_NAMES[s++] : null });
      a += w;
    }
  }
}

// ================= THE STATIC TOWN =================
/** Builds the whole neighbourhood into the builder b (gl.js): b.ground(x0, z0, x1, z1, col, h), b.box(...), b.cone(...). */
export function build(b, frontAt) {
  b.ground(-3400, -3400, 3400, 3400, '#7fcf5a', 0); // the grass everything stands on
  for (const l of H.LOTS) if (!l.kitchen && l.kitchen !== 0) b.ground(l.x0, l.y0, l.x1, l.y1, '#e9c9b0', 0.05); // back yards
  // the plaza: paving, rings round the fountain and the bandstand
  b.ground(-450, -450, 450, 450, PAVE, 0.2); for (let x = -450; x < 450; x += 75) b.ground(x, -450, x + 3, 450, TILE, 0.25); for (let y = -450; y < 450; y += 75) b.ground(-450, y, 450, y + 3, TILE, 0.25);
  b.cone(0, 0.3, 0, 190, 0.2, '#ffe0b8', 20, 0.01);
  // pavements
  b.ground(-3400, 450, 3400, 560, PAVE, 0.2); b.ground(-3400, 848, 3400, 958, PAVE, 0.2);
  b.ground(450, -1250, 560, 3400, PAVE, 0.21); b.ground(848, -1250, 958, 3400, PAVE, 0.21);
  for (let x = -3400; x < 3400; x += 70) { b.ground(x, 450, x + 3, 556, TILE, 0.26); b.ground(x, 852, x + 3, 958, TILE, 0.26); }
  // the roads, kerbs and markings (Main Street right across town, Market Lane from the bistro south and on out of town)
  b.ground(-3400, H.MAIN.y0, 3400, H.MAIN.y1, ROAD, 0.3); b.ground(H.LANE.x0, H.LANE.y0, H.LANE.x1, 3400, ROAD, 0.31);
  for (const [x0, x1] of [[-3400, H.LANE.x0], [H.LANE.x1, 3400]]) { b.box(x0, 0, H.MAIN.y0 - 4, x1, 5, H.MAIN.y0, KERB); b.box(x0, 0, H.MAIN.y1, x1, 5, H.MAIN.y1 + 4, KERB); }
  for (const [y0, y1] of [[H.LANE.y0, H.MAIN.y0], [H.MAIN.y1, 3400]]) { b.box(H.LANE.x0 - 4, 0, y0, H.LANE.x0, 5, y1, KERB); b.box(H.LANE.x1, 0, y0, H.LANE.x1 + 4, 5, y1, KERB); }
  const my = (H.MAIN.y0 + H.MAIN.y1) / 2, mx = (H.LANE.x0 + H.LANE.x1) / 2;
  for (let x = -3380; x < 3400; x += 120) if (x + 60 < H.LANE.x0 || x > H.LANE.x1) b.ground(x, my - 3, x + 60, my + 3, LINE, 0.5);
  for (let y = H.LANE.y0 + 20; y < 3400; y += 120) if (y + 60 < H.MAIN.y0 || y > H.MAIN.y1) b.ground(mx - 3, y, mx + 3, y + 60, LINE, 0.5);
  // zebra crossings: from the plaza over Main Street, by the taqueria, and over Market Lane to Nonna's
  const zebraY = (x0, x1) => { for (let y = H.MAIN.y0 + 14; y < H.MAIN.y1 - 14; y += 40) b.ground(x0, y, x1, y + 22, '#fff6e0', 0.55); };
  const zebraX = (y0, y1) => { for (let x = H.LANE.x0 + 14; x < H.LANE.x1 - 14; x += 40) b.ground(x, y0, x + 22, y1, '#fff6e0', 0.55); };
  zebraY(-90, 90); zebraY(-600, -440); zebraX(-230, -70); zebraX(380, 440);
  // Noodle Alley's cobbles and the pocket park
  b.ground(H.ALLEY.x0, H.ALLEY.y0, H.ALLEY.x1, H.ALLEY.y1, '#e9c9b0', 0.2); for (let i = 0; i < 60; i++) { const x = H.ALLEY.x0 + hash(i, 4) * (H.ALLEY.x1 - H.ALLEY.x0), y = H.ALLEY.y0 + 10 + hash(i, 5) * (H.ALLEY.y1 - H.ALLEY.y0 - 20); b.ground(x, y, x + 14, y + 8, '#d4a98a', 0.25); }
  b.ground(H.PARK.x0, H.PARK.y0, H.PARK.x1, H.PARK.y1, '#8fd66a', 0.15); b.ground(H.PARK.x0, 1180, H.PARK.x1, 1240, '#f0d6a8', 0.2); b.ground(1200, H.PARK.y0, 1260, H.PARK.y1, '#f0d6a8', 0.2);
  // the fountain: a round basin, water, a pillar and a bowl on top
  const BH = H.SIZE.basin * H.METRE; // the basin's rim, 0.8 m (MAX-185); the centrepiece's bowl about 2 m up
  b.cone(0, 0, 0, H.FOUNTAIN.r, BH, '#8fc8ef', 18, H.FOUNTAIN.r); b.cone(0, BH, 0, H.FOUNTAIN.r, 0.1, '#bfeaff', 18, 0.01); b.cone(0, 0, 0, H.FOUNTAIN.r - 12, BH - 4, '#5aa8e0', 18, H.FOUNTAIN.r - 12);
  b.cone(0, 0, 0, 16, 72, '#e8dcc8', 10, 12); b.cone(0, 72, 0, 44, 10, '#8fc8ef', 12, 44); b.cone(0, 82, 0, 44, 0.1, '#bfeaff', 12, 0.01);
  // the bandstand: a round stage, eight posts and a striped roof
  const B = H.BANDSTAND; b.cone(B.x, 0, B.y, B.r, 18, '#c98f74', 10, B.r); b.cone(B.x, 18, B.y, B.r, 0.1, '#f7d39a', 10, 0.01);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = B.x + Math.cos(a) * (B.r - 10), y = B.y + Math.sin(a) * (B.r - 10); b.box(x - 4, 18, y - 4, x + 4, 150, y + 4, '#fff6e0'); }
  b.cone(B.x, 150, B.y, B.r + 16, 56, '#e8343a', 8, 0); b.cone(B.x, 150, B.y, B.r + 16, 8, '#fff6e0', 8, B.r + 16);
  // the bus stop on Main Street: a little shelter
  b.box(330, 0, 935, 470, 6, 950, '#3a54cf'); const SH = H.SIZE.shelter * H.METRE; b.box(330, 0, 948, 336, SH, 954, '#3a54cf'); b.box(464, 0, 948, 470, SH, 954, '#3a54cf'); b.box(320, SH, 900, 480, SH + 8, 956, '#ffd23f'); b.box(340, 0, 952, 460, SH - 10, 955, '#bdf0ff');
  // the kitchens' buildings behind their paper fronts
  for (const k of H.KITCHENS) {
    const l = H.LOTS.find((q) => q.kitchen === k.w), n = H.normal(k.ry);
    if (k.w === 4) { const c = H.before(4, -110); b.cone(c.x, 0, c.y, 64, 260, '#dcdcf0', 10, 60); b.cone(c.x, 260, c.y, 62, 90, '#3a54cf', 10, 0); continue; } // the rocket
    const inset = 3; b.box(l.x0 + inset * (n.x < 0 ? 1 : 0), 0, l.y0 + inset * (n.y < 0 ? 1 : 0), l.x1 - inset * (n.x > 0 ? 1 : 0), KBOX.H[k.w], l.y1 - inset * (n.y > 0 ? 1 : 0), KBOX.COL[k.w]);
    if (k.w === 3) { const c = H.before(3, -520); b.cone(c.x, 0, c.y, 330, 420, '#8a3a4c', 12, 70); } // the volcano behind Nonna's house
    if (k.w === 1) { const c = H.before(1, -150); b.cone(c.x, 236, c.y, 150, 50, '#3b1a8c', 4); } // a roof
  }
  // the houses and shops along every street
  for (const q of BUILDINGS) {
    const n = H.normal(q.ry), t = H.along(q.ry), a = { x: q.x - t.x * q.w / 2, y: q.y - t.y * q.w / 2 }, c = { x: q.x + t.x * q.w / 2 - n.x * q.d, y: q.y + t.y * q.w / 2 - n.y * q.d };
    const x0 = Math.min(a.x, c.x), x1 = Math.max(a.x, c.x), y0 = Math.min(a.y, c.y), y1 = Math.max(a.y, c.y);
    b.box(x0, 0, y0, x1, q.h, y1, q.col); b.cone((x0 + x1) / 2, q.h, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) * 0.62, 40, q.roof, 4);
    // windows (and a shop window and door at street level) on the front
    const win = (s0, s1, h0, h1, col) => { const p0 = { x: q.x + t.x * s0 + n.x * 1.5, y: q.y + t.y * s0 + n.y * 1.5 }, p1 = { x: q.x + t.x * s1 + n.x * 3, y: q.y + t.y * s1 + n.y * 3 }; b.box(Math.min(p0.x, p1.x), h0, Math.min(p0.y, p1.y), Math.max(p0.x, p1.x), h1, Math.max(p0.y, p1.y), col); };
    const st = H.SIZE.storey * H.METRE, dh = H.SIZE.door * H.METRE; for (let f = 1; f < q.floors; f++) for (const s of [-0.3, 0.12]) win(q.w * s, q.w * s + 36, f * st + 32, f * st + 80, '#fff3c4'); // a row of windows on every upper storey
    if (q.shop) { win(-q.w * 0.4, q.w * 0.05, 16, dh, '#bdf0ff'); win(q.w * 0.15, q.w * 0.15 + 36, 0, dh, '#5a2bc4'); } else { win(-18, 18, 0, dh, ROOF[(q.id.length + q.w) % ROOF.length]); win(q.w * 0.18, q.w * 0.18 + 36, 36, 80, '#fff3c4'); }
  }
  // keep the far hills honest for the camera
  b.box(-3400, 0, -3400, -3390, 0.1, -3390, '#000');
  if (frontAt) frontAt(); return b;
}

/** A shop's sign: its name on a board. */
export const signArt = (name, col) => (g) => {
  g.lineJoin = 'round'; g.beginPath(); g.roundRect(6, 6, 228, 58, 14); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.roundRect(14, 14, 212, 42, 9); g.fillStyle = '#fff6e0'; g.fill(); txt(g, name, 120, 36, 24, { fill: OUT, lw: 0, max: 200 });
};

// ================= PROPS (pop-up cutouts) =================
/** Trees, lamps, benches, flowers, hydrants and the rest, round the plaza, along the streets and in the park. Same shape as props.js PROPS. */
export const PROPS3 = [];
{
  let id = 0; const m = H.METRE, Z = H.SIZE, KS = { bench: (Z.bench * m) / KIND.bench[1], hydrant: (Z.hydrant * m) / KIND.hydrant[1], flowers: (Z.planter * m) / KIND.flowers[1], bush: (Z.bush * m) / KIND.bush[1], lamp: (Z.lamp * m) / KIND.lamp[1], cactus: 0.8, sign: 0.7 }; // real sizes (MAX-185)
  const add = (kind, x, y, s = 1) => { const k = KIND[kind], z = s * (KS[kind] || 1); PROPS3.push({ id: 'hp' + id++, kind, x, y, w: k[0] * z, h: k[1] * z }); };
  for (let x = -1400; x <= 1400; x += 350) { if (Math.abs(x - 704) > 200) { add('lamp', x, 470); add('lamp', x + 175, 940); } }
  for (let y = -1100; y <= 1250; y += 350) if (y < 440 || y > 970) { add('lamp', 470, y); add('lamp', 940, y + 175); }
  for (const [x, y] of [[-400, -400], [400, 400], [-400, 400]]) add('tree', x, y, 1.1);
  for (const [x, y] of [[-260, 400], [260, 420], [-410, 60], [410, -200]]) add('bench', x, y);
  for (const [x, y] of [[-150, 150], [150, -150], [-150, -150], [150, 150]]) add('flowers', x, y);
  for (const [x, y] of [[-480, 520], [1000, 520], [520, -600], [-640, 500]]) add('hydrant', x, y);
  for (let i = 0; i < 9; i++) add(i % 3 ? 'tree' : 'bush', 1000 + (i % 3) * 200 + hash(i, 7) * 60, 1010 + Math.floor(i / 3) * 150 + hash(i, 8) * 40, 1.1 + hash(i, 9) * 0.3);
  add('bench', 1230, 1320); add('flowers', 1080, 1300);
  add('lantern', -700, -195); add('lantern', -850, 95); add('cactus', -390, 930); add('vine', 935, 40); add('antenna', 500, -1220);
  for (const x of [-2200, -1800, 1800, 2200]) add('tree', x, 1000, 1.3); // the town goes on past the edge
}
/** What the new things say when poked (the fork). */
export const LINES = {
  fountain: ['Make a wish! It wished back. It wants a sandwich.', 'The fountain only does one trick. It is a good trick.', 'Coins in the fountain: 3. Fries in the fountain: 40.'],
  bandstand: ['The band is on a break. The break has a break.', 'A sign: "NO SOLOS AFTER 9". There was an incident.'],
  busstop: ['BUS? MAYBE. Next bus: eventually.', 'The timetable is a drawing of a bus and a question mark.'],
  shop: ['CLOSED FOR LUNCH. Which they are having at your place.', 'A note in the window: "Back in 5 minutes. Or 50."', 'It smells amazing. It is a sock shop.'],
  pigeon: ['COO. (Inspector Coo is on duty. Inspector Coo is always on duty.)', 'The pigeons have written you up for loitering.', 'COO COO. That is two violations.'],
};

// ================= PIGEONS =================
/** A few pigeons peck round the fountain; one wears a cap. Walk near and they flap up and away, and come back a few seconds later. */
export const PIGEONS = [{ x: -150, y: 230, coo: true }, { x: -90, y: 260 }, { x: -200, y: 190 }, { x: 60, y: 250 }, { x: 200, y: 120 }];
/** Inspector Coo (src/render/happenings.js: cap and clipboard), or a plain pigeon. On a 120 x 100 canvas, feet at the bottom. */
const coo = (g, cap) => {
  const D = MAX.drawHappenings; if (cap && D && D.pigeon) { g.translate(60, 92 - 242); D.pigeon(g, { x: 0, dir: 1, nod: 0 }, 0); return; }
  g.translate(60, 92); g.scale(1.6, 1.6); g.lineWidth = 3.5; g.strokeStyle = OUT; g.lineJoin = 'round';
  g.lineWidth = 3; g.strokeStyle = '#e8792b'; g.beginPath(); g.moveTo(-5, -2); g.lineTo(-5, 6); g.moveTo(5, -2); g.lineTo(5, 6); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = OUT;
  g.beginPath(); g.moveTo(-24, -14); g.lineTo(-34, -20); g.lineTo(-30, -8); g.closePath(); g.fillStyle = '#6f7aa8'; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -14, 24, 15, 0, 0, TAU); g.fillStyle = '#a9b3d8'; g.fill(); g.stroke();
  g.beginPath(); g.arc(14, -30, 11, 0, TAU); g.fillStyle = '#7ac4a0'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(23, -32); g.lineTo(31, -29); g.lineTo(23, -26); g.closePath(); g.fillStyle = '#ffb02e'; g.fill(); g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.arc(18, -33, 3, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(19, -33, 1.6, 0, TAU); g.fillStyle = OUT; g.fill();
};
/** A sticker: a round badge with a peeling corner. */
export const stickerArt = (col, glyph) => (g) => {
  g.translate(32, 32); g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fillStyle = '#fff6e0'; g.fill(); txt(g, glyph, 0, 1, 22, { fill: OUT, lw: 0 });
  g.beginPath(); g.moveTo(12, 24); g.lineTo(24, 12); g.lineTo(26, 26); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.stroke();
};
export const pigeonArt = (cap) => (g) => coo(g, cap);
