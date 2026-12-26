// PAPER TOWN (MAX-153): the loud bits over the 3D picture. Screen-filling transition text when you change area or start a shift, and
// Encora heckling from a pop-up cut-in with speed lines. Nothing here blocks a key: both play over the game and get out of the way.
import { bust } from '../overworld/street.js';
import { halftone } from './roomart.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, txt, at, clamp, backOut, reduced } = K;

// ================= TRANSITION TEXT =================
let ban = null; // { s, sub, col, t }
/** Slam a big word across the screen: an area's name, GO!, CASE CLOSED. col: the band's colour. */
export function banner(s, sub = '', col = C.pink) { ban = { s, sub, col, t: 0 }; }
const BAN = 0.95;
function drawBanner(c, dt) {
  if (!ban) return; ban.t += dt; if (ban.t > BAN) { ban = null; return; }
  const t = ban.t, still = reduced(), inK = still ? 1 : backOut(clamp(t / 0.22, 0, 1)), out = clamp((t - (BAN - 0.2)) / 0.2, 0, 1), slide = still ? 0 : out * out * 1900;
  c.save(); c.globalAlpha = still ? 1 - out : 1;
  at(c, 800 + slide, 430, -0.09, 1, () => {
    const h = 230 * Math.min(1, inK); c.fillStyle = 'rgba(43,16,48,.92)'; c.fillRect(-1300, -h / 2 - 14, 2600, h + 28);
    c.fillStyle = ban.col; c.fillRect(-1300, -h / 2, 2600, h); c.save(); c.beginPath(); c.rect(-1300, -h / 2, 2600, h); c.clip(); halftoneBand(c, h); c.restore();
    at(c, 0, ban.sub ? -18 : 0, 0, still ? 1 : 2.4 - 1.4 * inK, () => txt(c, ban.s, 0, 0, 150, { fill: '#fff', lw: 26, max: 1500 }));
    if (ban.sub) txt(c, ban.sub, 0, 80, 40, { fill: C.yellow, lw: 10, max: 1200 });
  });
  c.restore();
}
let dots = null;
function halftoneBand(c, h) { if (!dots) { dots = document.createElement('canvas'); dots.width = 400; dots.height = 240; halftone(dots.getContext('2d'), 0, 0, 400, 240, 'rgba(255,255,255,.22)', 16, 0.45); } for (let x = -1300; x < 1300; x += 400) c.drawImage(dots, x, -h / 2, 400, h); }

// ================= ENCORA, THE HECKLER =================
// Short cut-ins, never longer than about 2 s, never more than one every few seconds, never when the bots play or barks are off.
const LINES = {
  hello: ['Welcome to PAPER TOWN, darling. Everything is cardboard. Even the drama.', 'Poke things, chef. It is what the fork is for.', 'M for the map and you cook. Or wander. I am not your mother. Nonna is.'],
  room: ['Ooh, the dining room. Wipe your feet. They are made of paper.', 'Look at all these tables. Imagine them FULL.', 'Smell that? That is opportunity. Also onions.'],
  idle: ['Hello? M is the map. The map has kitchens on it. Kitchens have FOOD.', 'Are we sightseeing or SAUTEEING?', 'Tick tock, chef. The fries are not getting any younger.', 'I have seen statues with more hustle. Lovely statues.'],
  poke: ['Stop poking the furniture. ...Okay, one more.', 'Fork etiquette, darling. Fork etiquette.', 'Everything you poke, I bill to Max.', 'Poke-a-holic. I love it.'],
  casehint: ['See that case file by the door? An unsolved mystery. Poke it. Twice. I dare you.'],
  case: ['MISSING SPICE! Somebody swiped the house paprika. Find it, detective!'],
  solved: ['CASE CLOSED! I knew it was the jukebox. I did not. But I am thrilled.'],
  cold: ['Cold case. The paprika lives a free life now. Next time, darling.'],
  door: ['Locked! That kitchen is for chefs with more stars. Shine first.'],
};
let cut = null, last = -99, idleT = 0;
const quiet = () => !!(MAX.headless || K.bot() || ui.demo || K.wiping() || (MAX.vn && MAX.vn.active) || MAX.save.get('settings').barks === false);
/** Encora pops in. kind: a key of LINES (or a line of your own with o.line). Returns true when she spoke. o.force: even inside the gap. */
export function heckle(kind, o = {}) {
  if (quiet()) return false; const now = ui.t; if (!o.force && now - last < 9) return false;
  const pool = LINES[kind] || [o.line]; const line = o.line || pool[Math.floor(Math.random() * pool.length)];
  cut = { line, mood: o.mood || (kind === 'solved' || kind === 'hello' ? 'happy' : kind === 'cold' ? 'sad' : kind === 'idle' ? 'smug' : kind === 'door' ? 'shocked' : 'smug'), t: 0 }; last = now; idleT = 0; K.sfx('whoosh'); return true;
}
/** The camera's dramatic zoom while she is on: 0..1. */
export const zoom = () => (cut && !reduced() ? Math.sin(clamp(cut.t / 0.35, 0, 1) * Math.PI) * (cut.t < 0.35 ? 1 : 0) : 0);
/** Count idle seconds; after a while she says something. Any input resets it. */
export function idle(dt, active) { if (active) { idleT = 0; return; } idleT += dt; if (idleT > 10) idleT = heckle('idle') ? -25 : 0; } // after a nag she leaves you be for a while
export const touch = () => { idleT = 0; };
const CUT = 2.1;
function drawCut(c, dt) {
  if (!cut) return; cut.t += dt; if (cut.t > CUT) { cut = null; return; }
  const t = cut.t, still = reduced(), k = still ? 1 : backOut(clamp(t / 0.25, 0, 1)), out = clamp((t - (CUT - 0.25)) / 0.25, 0, 1), x = 1600 - 540 * k + out * 700, y = 350; // y: below the stars and LIST (MAX-155)
  c.save();
  if (!still && t < 0.5) { c.globalAlpha = 1 - t / 0.5; c.strokeStyle = '#fff'; c.lineWidth = 6; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + t, r0 = 380 + (i % 3) * 40; c.beginPath(); c.moveTo(1180 + Math.cos(a) * r0, 430 + Math.sin(a) * r0 * 0.6); c.lineTo(1180 + Math.cos(a) * (r0 + 300), 430 + Math.sin(a) * (r0 + 300) * 0.6); c.stroke(); } c.globalAlpha = 1; }
  at(c, x, y, -0.05, 0.84, () => {
    c.beginPath(); c.moveTo(-10, -150); c.lineTo(660, -180); c.lineTo(660, 150); c.lineTo(30, 170); c.closePath(); c.fillStyle = OUT; c.fill();
    c.beginPath(); c.moveTo(0, -140); c.lineTo(650, -168); c.lineTo(650, 140); c.lineTo(36, 158); c.closePath(); c.fillStyle = C.yellow; c.fill(); c.save(); c.clip(); halftoneBand(c, 330); c.restore();
    // speed lines behind her
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const yy = -120 + i * 30, ox = still ? 0 : ((t * 900 + i * 77) % 200); c.beginPath(); c.moveTo(40 + ox, yy); c.lineTo(200 + ox, yy); c.stroke(); }
    at(c, 120, 150, 0, 1.5, () => bust(c, 'encora', cut.mood));
    txt(c, 'ENCORA', 300, -112, 40, { fill: C.pink, lw: 10, align: 'left' });
    const lines = K.wrap(c, cut.line, 26, 380, true); lines.slice(0, 4).forEach((l, i) => txt(c, l, 250, -52 + i * 34, 26, { body: true, align: 'left', fill: OUT, max: 390 }));
  });
  c.restore();
}

/** Draws whatever is on: called last, over everything. */
export function drawShow(c, dt) { drawBanner(c, dt); drawCut(c, dt); }
export const busy = () => !!(ban || cut);
