// FIVE STOVE STREET (MAX-126): the pictures. The street, the five kitchens, the plates that are shifts, the boss's doormat and the signpost.
// Sticker style like everything else: thick plum outline, flat colours, one shade, one highlight. Static parts are drawn once into K.cached.
import { KX, DOOR_Y, PAD_Y, LANE } from './walk.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU, OUT, C, txt, rr, at, star, icon, cached, reduced } = K;
export const BASE = DOOR_Y - 8; // where the kitchens stand
const ink = (c, fill, lw = 5) => { c.lineJoin = 'round'; c.lineCap = 'round'; if (fill) { c.fillStyle = fill; c.fill(); } c.lineWidth = lw; c.strokeStyle = OUT; c.stroke(); };
const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const box = (c, x, y, w, h, r, fill, lw = 5) => rr(c, x, y, w, h, r, fill, lw);
const circle = (c, x, y, r, fill, lw = 5) => { c.beginPath(); c.arc(x, y, r, 0, TAU); ink(c, fill, lw); };

// ================= THE GROUND =================
/** Sky, hills, pavement, street and the park: one picture. */
export function ground(c) {
  cached(c, 'ow/ground', 1600, 900, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 470); sky.addColorStop(0, '#ff7fa8'); sky.addColorStop(0.55, '#ffb36b'); sky.addColorStop(1, '#ffe08a'); g.fillStyle = sky; g.fillRect(0, 0, 1600, 470);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(1290, 250, 120, 0, TAU); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(1290, 250, 84, 0, TAU); g.fill(); // the sun
    const hills = (col, y0, amp, f, ph) => { g.beginPath(); g.moveTo(0, 470); for (let x = 0; x <= 1600; x += 20) g.lineTo(x, y0 - Math.sin(x * f + ph) * amp - Math.sin(x * f * 2.3 + ph) * amp * 0.4); g.lineTo(1600, 470); g.closePath(); g.fillStyle = col; g.fill(); };
    hills('#f08fb0', 330, 40, 0.004, 1); hills('#d96a9b', 380, 30, 0.006, 3);
    // pavement
    g.fillStyle = '#f3dcc0'; g.fillRect(0, 446, 1600, 140); g.strokeStyle = 'rgba(160,110,90,.35)'; g.lineWidth = 3;
    for (let y = 446; y < 586; y += 35) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); for (let x = ((y / 35) % 2) * 35; x < 1600; x += 70) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 35); g.stroke(); } }
    g.fillStyle = '#c98f74'; g.fillRect(0, 580, 1600, 12); // the kerb
    // the street: warm cobbles
    g.fillStyle = '#9c6b7c'; g.fillRect(0, 592, 1600, 76);
    for (let y = 596, r = 0; y < 664; y += 17, r++) for (let x = (r % 2) * 14; x < 1600; x += 28) { g.fillStyle = (x * 7 + y * 3) % 5 ? '#ad7a8a' : '#b98796'; g.beginPath(); g.roundRect(x + 2, y, 24, 14, 6); g.fill(); }
    g.fillStyle = '#c98f74'; g.fillRect(0, 668, 1600, 10);
    // the park
    g.fillStyle = '#7fcf5a'; g.fillRect(0, 678, 1600, 222); g.fillStyle = '#6dbd4c';
    for (let i = 0; i < 90; i++) { const x = (i * 197) % 1600, y = 700 + ((i * 53) % 190); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 12); g.lineTo(x + 10, y); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = 30 + ((i * 331) % 1540), y = 706 + ((i * 89) % 50); g.fillStyle = ['#ffd42e', '#fff', '#ff7fb0', '#c9a0ff'][i % 4]; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos((p * TAU) / 5) * 6, y + Math.sin((p * TAU) / 5) * 6, 5, 0, TAU); g.fill(); } g.fillStyle = '#ff8a1f'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
  });
}
/** A few clouds that drift. */
export function clouds(c, t) {
  for (let i = 0; i < 4; i++) {
    const x = ((i * 430 + t * (10 + i * 3)) % 1900) - 150, y = 190 + (i % 2) * 70 + i * 6;
    at(c, x, y, 0, 0.8 + (i % 3) * 0.15, () => cached(c, 'ow/cloud', 200, 90, (g) => { g.translate(100, 60); g.beginPath(); g.arc(-40, 0, 30, 0, TAU); g.arc(0, -16, 40, 0, TAU); g.arc(44, 0, 28, 0, TAU); g.rect(-40, 0, 84, 28); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); }));
  }
}

// ================= THE KITCHENS =================
// Each is drawn with its base centre at 0,0, about 280 wide and up to 280 tall. The door is at the bottom middle, where the boss waits.
function door(c, col, arch) {
  c.beginPath(); if (arch) { c.moveTo(-30, 0); c.lineTo(-30, -58); c.arc(0, -58, 30, Math.PI, 0); c.lineTo(30, 0); c.closePath(); } else c.rect(-30, -84, 60, 84); ink(c, col, 5);
  box(c, -20, arch ? -70 : -74, 40, 30, 6, '#bdf0ff', 3.5); circle(c, 20, -36, 4, C.yellow, 2.5);
}
const FRONT = [
  // 1. Max's Diner: pink and chrome, a striped awning and a big EAT sign
  (c) => {
    box(c, -128, -150, 256, 150, 20, '#ff5a7a'); box(c, -128, -64, 256, 18, 4, '#e8e8f4', 4);
    box(c, -110, -134, 70, 56, 10, '#9fe6ff'); box(c, 40, -134, 70, 56, 10, '#9fe6ff'); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-100, -128, 14, 40); c.fillRect(50, -128, 14, 40);
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-136 + i * 34, -150); c.lineTo(-102 + i * 34, -150); c.lineTo(-102 + i * 34, -176); c.lineTo(-136 + i * 34, -176); c.fillStyle = i % 2 ? '#fff' : '#ff2f5e'; c.fill(); }
    box(c, -138, -180, 276, 32, 10, null, 5);
    c.beginPath(); c.moveTo(-40, -180); c.lineTo(-40, -205); c.moveTo(40, -180); c.lineTo(40, -205); ink(c, null, 6);
    c.beginPath(); c.ellipse(0, -232, 92, 36, 0, 0, TAU); ink(c, '#2fd6ff', 6); txt(c, 'EAT', 0, -230, 46, { fill: C.yellow, lw: 9 });
    door(c, '#ff2f7e');
  },
  // 2. Neon Noodle Alley: a tall purple house, lanterns and a noodle bowl in neon
  (c) => {
    box(c, -112, -236, 224, 236, 14, '#5a2bc4'); poly(c, [[-132, -232], [0, -276], [132, -232]]); ink(c, '#3b1a8c', 5);
    for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) box(c, -88 + q * 64, -212 + r * 54, 48, 38, 8, (r + q) % 2 ? '#ffd42e' : '#ff8fd0', 4);
    c.beginPath(); c.moveTo(-118, -100); c.quadraticCurveTo(0, -82, 118, -100); ink(c, null, 4);
    for (let i = 0; i < 5; i++) { const x = -96 + i * 48, y = -92 + Math.abs(i - 2) * -3; c.beginPath(); c.ellipse(x, y + 14, 14, 18, 0, 0, TAU); ink(c, '#ff3b3b', 4); c.fillStyle = '#ffd42e'; c.fillRect(x - 6, y - 6, 12, 5); }
    door(c, '#2fd6ff');
  },
  // 3. Taqueria Inferno: orange adobe, papel picado, a cactus
  (c) => {
    c.beginPath(); c.moveTo(-132, 0); c.lineTo(-132, -130); c.quadraticCurveTo(-132, -150, -112, -150); c.lineTo(-60, -150); c.quadraticCurveTo(0, -190, 60, -150); c.lineTo(112, -150); c.quadraticCurveTo(132, -150, 132, -130); c.lineTo(132, 0); c.closePath(); ink(c, '#f2601a');
    for (const x of [-100, 64]) { c.beginPath(); c.moveTo(x, -84); c.lineTo(x, -112); c.arc(x + 18, -112, 18, Math.PI, 0); c.lineTo(x + 36, -84); c.closePath(); ink(c, '#4a1c5c', 4); }
    c.beginPath(); c.moveTo(-132, -148); c.quadraticCurveTo(0, -120, 132, -148); ink(c, null, 3);
    ['#ff2f7e', '#ffd42e', '#2fd6ff', '#8ee53f', '#c9a0ff', '#ff8a1f'].forEach((col, i) => { const x = -110 + i * 44, y = -142 + Math.sin((i / 5) * Math.PI) * 18; poly(c, [[x - 15, y], [x + 15, y], [x + 15, y + 22], [x, y + 16], [x - 15, y + 22]]); ink(c, col, 3); });
    c.save(); c.translate(150, 0); c.beginPath(); c.roundRect(-14, -96, 28, 96, 14); ink(c, '#4fb52f', 4); c.beginPath(); c.roundRect(-36, -70, 16, 40, 8); ink(c, '#4fb52f', 4); c.beginPath(); c.roundRect(20, -84, 16, 36, 8); ink(c, '#4fb52f', 4); c.restore();
    door(c, '#8a3a1a', true);
  },
  // 4. Nonna's Volcano: a white house with a red roof and vines, the volcano right behind it
  (c) => {
    poly(c, [[-160, 0], [-40, -262], [40, -262], [160, 0]]); ink(c, '#8a3a4c'); c.beginPath(); c.moveTo(-40, -262); c.quadraticCurveTo(-30, -230, -12, -246); c.quadraticCurveTo(0, -220, 14, -244); c.quadraticCurveTo(30, -226, 40, -262); c.closePath(); ink(c, '#ff6a2e', 4);
    box(c, -104, -128, 208, 128, 10, '#fff6e0'); poly(c, [[-124, -124], [0, -184], [124, -124]]); ink(c, '#d8434f');
    for (const x of [-78, 38]) { box(c, x, -106, 40, 40, 6, '#9fe6ff', 4); c.beginPath(); c.moveTo(x + 20, -106); c.lineTo(x + 20, -66); c.moveTo(x, -86); c.lineTo(x + 40, -86); ink(c, null, 3); }
    c.strokeStyle = '#4fb52f'; c.lineWidth = 6; c.beginPath(); c.moveTo(-104, -20); c.bezierCurveTo(-90, -60, -120, -90, -96, -126); c.stroke(); c.fillStyle = '#6dd14c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-102 + Math.sin(i) * 8, -24 - i * 18, 9, 6, i, 0, TAU); c.fill(); }
    door(c, '#4fb52f', true);
  },
  // 5. Orbital Bistro: a rocket on its pad, with a porthole and a door
  (c) => {
    box(c, -140, -26, 280, 26, 8, '#8d7b99');
    poly(c, [[-62, -40], [-110, -10], [-110, -26], [-62, -110]]); ink(c, '#ff3b3b'); poly(c, [[62, -40], [110, -10], [110, -26], [62, -110]]); ink(c, '#ff3b3b');
    c.beginPath(); c.moveTo(-64, -26); c.lineTo(-64, -190); c.quadraticCurveTo(-60, -258, 0, -296); c.quadraticCurveTo(60, -258, 64, -190); c.lineTo(64, -26); c.closePath(); ink(c, '#f4f4ff');
    c.save(); c.beginPath(); c.moveTo(-64, -190); c.quadraticCurveTo(-60, -258, 0, -296); c.quadraticCurveTo(60, -258, 64, -190); c.closePath(); c.fillStyle = '#3a54cf'; c.fill(); c.restore(); c.beginPath(); c.moveTo(-64, -190); c.lineTo(64, -190); ink(c, null, 5);
    circle(c, 0, -146, 30, '#9fe6ff', 6); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-9, -155, 9, 0, TAU); c.fill();
    c.translate(0, -26); door(c, '#3a54cf');
  },
];
const LIVE = [
  (c, t) => { if (Math.sin(t * 7) > -0.85) txt(c, 'EAT', 0, -230, 46, { fill: C.yellow, lw: 9 }); }, // the neon flickers
  (c, t) => { c.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.3)); c.beginPath(); c.arc(0, -150, 30, 0, Math.PI); c.lineWidth = 7; c.strokeStyle = '#2fd6ff'; c.stroke(); c.beginPath(); c.moveTo(-18, -196); c.lineTo(10, -150); c.moveTo(-4, -200); c.lineTo(18, -152); c.strokeStyle = '#ff8fd0'; c.stroke(); c.globalAlpha = 1; },
  (c, t) => { const f = 1 + Math.sin(t * 13) * 0.08; at(c, 0, -176, Math.sin(t * 9) * 0.06, f, () => { c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(24, -20, 26, 0, 0, 6); c.bezierCurveTo(-26, 0, -22, -24, 0, -46); ink(c, '#ff3b3b', 4); c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(12, -6, 10, 4, 0, 4); c.bezierCurveTo(-10, 4, -10, -6, 0, -20); c.fillStyle = C.yellow; c.fill(); }); },
  (c, t) => { for (let i = 0; i < 4; i++) { const q = (t * 0.35 + i / 4) % 1, r = 12 + q * 34; c.globalAlpha = 0.75 * (1 - q); c.beginPath(); c.arc(Math.sin(q * 5 + i) * 18, -270 - q * 150, r, 0, TAU); c.fillStyle = '#e9dcef'; c.fill(); } c.globalAlpha = 1; },
  (c, t) => { const on = Math.sin(t * 4) > 0; circle(c, -60, -36, 6, on ? C.lime : '#3a5a2a', 3); circle(c, 60, -36, 6, on ? '#3a5a2a' : C.red, 3); },
];
/** One kitchen. open: false draws it closed and boarded up. */
export function kitchen(c, w, open, t) {
  at(c, KX[w], BASE, 0, 1, () => {
    c.translate(-160, -310); cached(c, 'ow/k' + w + open, 320, 320, (g) => {
      g.translate(160, 310); FRONT[w](g);
      if (!open) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(80,60,96,.62)'; g.fillRect(-160, -310, 320, 320); g.globalCompositeOperation = 'source-over';
        for (const [y, r] of [[-70, 0.18], [-40, -0.14]]) { g.save(); g.translate(0, y); g.rotate(r); box(g, -44, -9, 88, 18, 4, '#c98f54', 4); g.restore(); } }
    }); c.translate(160, 310);
    if (open && !reduced()) LIVE[w](c, t);
    if (!open) icon(c, 'lock', 0, -120, 74);
    at(c, -128, -150, -0.08, 1, () => { circle(c, 0, 0, 24, open ? C.yellow : '#b9a9c4', 5); txt(c, w + 1, 0, 1, 30, { fill: OUT, lw: 0 }); });
  });
}

// ================= STOPS =================
/** A plate on the pavement (shifts 1 and 2) or the doormat (the boss). o: { open, next, on, stars, crown, t } */
export function stop(c, p, o) {
  const boss = p.s === 2, bob = o.next && !reduced() ? Math.sin(o.t * 5) * 0.06 : 0;
  at(c, p.x, p.y, 0, 1 + bob + (o.on ? 0.1 : 0), () => {
    if (o.next) { c.beginPath(); c.ellipse(0, 0, 58, 26, 0, 0, TAU); c.fillStyle = 'rgba(255,212,46,.55)'; c.fill(); }
    if (boss) { c.beginPath(); c.roundRect(-46, -12, 92, 26, 10); ink(c, o.open ? (o.on ? C.yellow : '#d8434f') : '#8d7b99', 4); if (o.open) icon(c, 'skull', 0, 1, 30); }
    else {
      c.beginPath(); c.ellipse(0, 4, 44, 20, 0, 0, TAU); c.fillStyle = 'rgba(43,16,48,.3)'; c.fill();
      c.beginPath(); c.ellipse(0, 0, 42, 19, 0, 0, TAU); ink(c, o.open ? (o.on ? C.yellow : '#fff') : '#b9a9c4', 4); c.beginPath(); c.ellipse(0, 0, 27, 11, 0, 0, TAU); c.lineWidth = 2.5; c.strokeStyle = 'rgba(43,16,48,.35)'; c.stroke();
      if (o.open) txt(c, p.s + 1, 0, -1, 24, { fill: o.on ? OUT : C.pink, lw: 0 });
    }
    if (o.open) for (let q = 0; q < 3; q++) star(c, (q - 1) * 19 + (boss ? 0 : 0), boss ? 30 : 32, 8, q < o.stars ? C.yellow : 'rgba(43,16,48,.4)', 3);
    if (o.crown) icon(c, 'crown', 34, -18, 30);
  });
}

/** The signpost: it always points at the next shift. */
export function signpost(c, x, y, label, right, t, lit) {
  at(c, x, y, 0, 1, () => {
    box(c, -6, -96, 12, 96, 4, '#a0684a', 4);
    at(c, 0, -76 + (reduced() ? 0 : Math.sin(t * 3) * 2), right ? 0.04 : -0.04, lit ? 1.08 : 1, () => {
      const w = 150, d = right ? 1 : -1; poly(c, [[-w / 2 * d, -24], [w / 2 * d, -24], [(w / 2 + 24) * d, 0], [w / 2 * d, 24], [-w / 2 * d, 24]]); ink(c, lit ? C.yellow : '#f7d39a', 5);
      txt(c, label, 6 * d, 1, 26, { fill: OUT, lw: 0, max: 136 });
    });
  });
}

/** A bubble with a tail pointing down at (x, y). Returns nothing; size in px. */
export function bubble(c, s, x, y, size, o = {}) {
  const w = Math.min(o.max || 420, K.measure(c, s, 'bold ' + size + 'px ' + K.BODY) + 34), h = size + 22;
  at(c, x, y - h / 2 - 16, 0, o.k == null ? 1 : Math.max(0.01, o.k), () => {
    c.beginPath(); c.moveTo(-10, h / 2 - 2); c.lineTo(0, h / 2 + 14); c.lineTo(10, h / 2 - 2); ink(c, o.fill || '#fff', 5);
    box(c, -w / 2, -h / 2, w, h, h / 2, o.fill || '#fff', 5); c.beginPath(); c.moveTo(-9, h / 2 - 3); c.lineTo(0, h / 2 + 10); c.lineTo(9, h / 2 - 3); c.fillStyle = o.fill || '#fff'; c.fill();
    txt(c, s, 0, 1, size, { body: true, fill: o.ink || OUT, max: w - 24 });
  });
}

/** The big bouncing help arrow over a spot. */
export function helpArrow(c, x, y, t, label) {
  const b = reduced() ? 0 : Math.abs(Math.sin(t * 4)) * -16;
  at(c, x, y + b, 0, 1, () => {
    poly(c, [[-18, -56], [18, -56], [18, -26], [34, -26], [0, 6], [-34, -26], [-18, -26]]); ink(c, C.yellow, 5);
    if (label) txt(c, label, 0, -80, 26, { fill: '#fff', lw: 7 });
  });
}

export { LANE, PAD_Y };
