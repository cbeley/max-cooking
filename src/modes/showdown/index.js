// SHOWDOWN (MAX-132): ONE MORE SECOND as the finishing move of a boss fight. Hold to cook, let go on MAX!!!, three bites, at most 20 seconds.
//   const run = MAX.modes.showdown.start({ world, rival, seed, help, done(result), leave(result) })   result: { score, maxes, bites, won, rank }
// The frame (keys, pad, mouse, SKIP, the stamp) is src/modes/kit.js; the rules are rules.js; src/ui/showdown.js opens it from the story.
// For tests: ?mode=showdown (&world=0..4 &help=0 &rival=1 &seed=1).
import { mount, helpOn, say, rr, keycap, timeBar, bubble, shout, stamp, drawBits, drawPops, backOut, W, H } from '../kit.js';
import { newGame, tick, act, zoneOf, PLAY, BITES } from './rules.js';

const OUT = '#2b1030', { sin, cos, PI, max, min } = Math;
const M = () => window.MAX || {};
const BAR = { x: 330, y: 150, w: 940, h: 64 }, PAN = { x: 800, y: 735 }, MOUTH = { x: 1215, y: 420 };
const COL = { raw: '#9b8fa8', good: '#8ee53f', perfect: '#5ad1ff', max: '#ffd42e', fire: '#ff3b3b' };

function backdrop(c, g) {
  const [a, b] = g.boss.col; c.fillStyle = a; c.fillRect(0, 0, W, H); c.save(); c.translate(800, 520); c.rotate(g.t * 0.08); c.fillStyle = b;
  for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1400, (i * 2) * PI / 16, (i * 2 + 1) * PI / 16); c.closePath(); c.fill(); } c.restore();
  c.fillStyle = 'rgba(43,16,48,.18)'; c.fillRect(0, 830, W, 70);
}
/** The two of them, face to face over one pan. */
function people(c, g) {
  const v = M().vn; if (!v || !v.person) return; const bite = g.fly && g.fly.ate && g.fly.t < 1 ? 1 - (g.fly.t - 0.55) * 2 : 0, full = g.full, sq = 1 + full * 0.08 + max(0, bite) * 0.05;
  c.save(); c.translate(300, 940); c.scale(1.1, 1.1); v.person(c, 'max', { t: g.t, mood: g.st === 'cook' && g.h >= g.z.max ? 'shocked' : g.fly && g.fly.q === 'max' ? 'love' : g.st === 'full' ? 'love' : 'happy', talk: 0 }); c.restore();
  c.save(); c.translate(1260, 950); c.scale(-1.3 * sq, 1.3 / sq * (1 + full * 0.1)); v.person(c, g.boss.who, { t: g.t, mood: g.mood, talk: g.sayT < 1.3 ? 0.5 + 0.5 * sin(g.t * 24) : 0 }); c.restore();
}
function dish(c, g, x, y, s) { const d = M().drawDish; if (d) { c.save(); c.translate(x, y); d(c, g.boss.dish, s); c.restore(); } else { c.beginPath(); c.arc(x, y, s * 0.4, 0, PI * 2); c.fillStyle = '#e8a64a'; c.fill(); } }
function pan(c, g) {
  const { x, y } = PAN, heat = g.st === 'cook' ? g.h : 0, roar = g.st === 'cook' && g.down ? 1 : 0.35;
  for (let i = 0; i < 7; i++) { const k = (g.t * 2.2 + i / 7) % 1, fx = x - 150 + i * 50; c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? '#ff8a1f' : '#ffd42e'; c.beginPath(); c.ellipse(fx, y + 100 - k * 60 * roar, 26 * (1 - k * 0.5), 44 * roar * (1 - k * 0.3), 0, 0, PI * 2); c.fill(); } c.globalAlpha = 1;
  c.save(); c.translate(x, y); c.lineWidth = 10; c.strokeStyle = OUT; for (const q of [-1, 1]) rr(c, q * 262 - 34, -22, 68, 30, 14, '#3c3c5a', 7); c.beginPath(); c.ellipse(0, 0, 230, 70, 0, 0, PI * 2); c.fillStyle = '#3c3c5a'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -8, 200, 52, 0, 0, PI * 2); c.fillStyle = '#5a5a7c'; c.fill(); c.restore();
  if (!(g.st === 'full' || (g.fly && g.bite === BITES - 1 && g.fly.t > 0.1))) { const wob = g.st === 'cook' && g.down ? sin(g.t * 30) * 3 * heat : 0; dish(c, g, x + wob, y - 70, 230); if (heat > 0.2) { c.globalAlpha = min(0.45, (heat - 0.2) * 0.6); c.fillStyle = heat >= g.z.fire - 0.02 ? '#2b1030' : '#ff6a00'; c.beginPath(); c.ellipse(x, y - 70, 120, 80, 0, 0, PI * 2); c.fill(); c.globalAlpha = 1; } }
  if (g.fly && !g.fly.ate) { const k = min(1, g.fly.t / 0.55), fx = x + (MOUTH.x - x) * k, fy = y - 70 + (MOUTH.y - y + 70) * k - sin(k * PI) * 150; dish(c, g, fx, fy, 150 - k * 40); }
}
/** The heat bar: where the needle is, and where to let go. Big, plain, the only thing to watch. */
function bar(c, g) {
  const { x, y, w, h } = BAR, z = g.z, X = (v) => x + w * min(1, v), on = g.phase === 'play' && g.st === 'cook', hot = on && g.h >= z.max;
  rr(c, x - 10, y - 10, w + 20, h + 20, 26, OUT);
  const seg = [['raw', 0, z.good], ['good', z.good, z.perfect], ['perfect', z.perfect, z.max], ['max', z.max, z.fire], ['fire', z.fire, 1]];
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip(); for (const [k, a, b] of seg) { if (b <= a) continue; c.fillStyle = k === 'max' && hot ? (Math.floor(g.t * 10) % 2 ? '#fff6a0' : COL.max) : COL[k]; c.fillRect(X(a), y, X(b) - X(a) + 1, h); } c.restore();
  for (const [k, a, b] of seg) { if (b - a < 0.05) continue; const lbl = { raw: 'RAW', good: 'GOOD', perfect: 'PERFECT', max: 'MAX!!!', fire: 'FIRE' }[k]; say(c, lbl, (X(a) + X(b)) / 2, y + h / 2 + 2, k === 'max' ? 40 : 28, { fill: k === 'max' ? '#ff3b3b' : '#fff', max: X(b) - X(a) - 10, lw: k === 'max' ? 7 : 6 }); }
  if (g.help && g.phase === 'play' && g.st !== 'bite' && g.st !== 'full') { const p = 0.5 + 0.5 * sin(g.t * 8), mx = (X(z.max) + X(z.fire)) / 2; c.save(); c.translate(mx, y - 34 - p * 8); c.beginPath(); c.moveTo(0, 20); c.lineTo(-26, -10); c.lineTo(-10, -10); c.lineTo(-10, -34); c.lineTo(10, -34); c.lineTo(10, -10); c.lineTo(26, -10); c.closePath(); c.fillStyle = '#ffd42e'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.restore(); say(c, 'LET GO HERE', mx - 150, y - 46, 30, { fill: '#ffd42e' }); }
  // the needle
  const nx = X(g.st === 'bite' || g.st === 'full' ? (g.lastH || 0) : g.h), sh = g.shake * 0.3 * sin(g.t * 70); c.save(); c.translate(nx + sh, 0); c.lineWidth = 8; c.strokeStyle = OUT; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, y + h + 8); c.lineTo(-24, y + h + 44); c.lineTo(24, y + h + 44); c.closePath(); c.fill(); c.stroke(); c.fillStyle = OUT; c.fillRect(-5, y - 12, 10, h + 24); c.restore();
}
/** The one line that says what to do now. */
function order(c, g) {
  if (g.phase !== 'play') return; const p = 0.5 + 0.5 * sin(g.t * 9), y = 300, z = g.z;
  if (g.rawT < 1.1) { say(c, 'TOO RAW! HOLD AGAIN', 800, y, 56, { fill: '#fff' }); return; }
  if (g.st === 'ready') { say(c, 'HOLD', 585, y, 70, { fill: '#fff' }); keycap(c, 830, y - 6, 'SPACE', g.down, { w: 230, h: 84, size: 40 }); say(c, 'BITE ' + (g.bite + 1) + ' OF ' + BITES, 800, y + 82, 34, { fill: '#ffd42e' }); return; }
  if (g.st === 'cook') {
    if (!g.down) { say(c, 'HOLD TO COOK!', 800, y, 60, { fill: '#fff' }); return; }
    if (g.h >= z.max) { c.save(); c.translate(800, y); c.scale(1 + p * 0.12, 1 + p * 0.12); say(c, 'LET GO!!!', 0, 0, 104, { fill: '#ffd42e' }); c.restore(); return; }
    say(c, g.h >= z.perfect ? 'ONE MORE SECOND...' : 'KEEP HOLDING...', 800, y, 58, { fill: '#fff' }); say(c, 'let go on MAX!!!', 800, y + 64, 32, { fill: '#ffd42e' });
  }
}
function hud(c, g) {
  timeBar(c, g, PLAY); rr(c, 1290, 10, 290, 92, 24, '#fff6e0', 6); say(c, 'BITES', 1350, 56, 28, { fill: OUT, lw: 0 });
  for (let i = 0; i < BITES; i++) { const q = g.bites[i], x = 1430 + i * 50; c.beginPath(); c.arc(x, 56, 20, 0, PI * 2); c.fillStyle = q ? COL[q === 'crispy' ? 'good' : q === 'burnt' ? 'fire' : q] : '#d9cbe0'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); if (q === 'max') say(c, '!', x, 58, 30, { fill: '#ff3b3b', lw: 5 }); }
  if (g.says && g.sayT < 2.4 && g.phase !== 'intro') bubble(c, g.says, 1090, 430, 1210, 500, g.sayT, { size: 32, max: 480 });
}
function intro(c, g) {
  if (g.phase !== 'intro') return; const a = g.introT; c.fillStyle = 'rgba(43,16,48,' + min(0.86, a * 3) + ')'; c.fillRect(0, 0, W, H);
  shout(c, g.rival ? 'REMATCH!' : 'FINISHING MOVE!', 800, 170, 130, a - 0.05, '#ffd42e'); say(c, 'Feed ' + g.boss.name + ' the last ' + BITES + ' bites', 800, 290, 44, { fill: '#fff', max: 1300 });
  const k = (a * 1.1) % 1, down = k > 0.15 && k < 0.75; say(c, 'HOLD', 500, 450, 80, { fill: '#fff' }); keycap(c, 800, 444, 'SPACE', down, { w: 260, h: 96, size: 46 }); say(c, 'to cook', 1100, 450, 60, { fill: '#fff' });
  const bx = 460, bw = 680, by = 560, z = g.z, hk = down ? min(1, (k - 0.15) / 0.6) * z.max * 1.1 : 0; rr(c, bx - 8, by - 8, bw + 16, 66, 22, OUT); for (const [col, s, e] of [[COL.raw, 0, z.good], [COL.good, z.good, z.perfect], [COL.perfect, z.perfect, z.max], [COL.max, z.max, z.fire], [COL.fire, z.fire, 1]]) { if (e > s) { c.fillStyle = col; c.fillRect(bx + bw * s, by, bw * (e - s), 50); } }
  say(c, 'MAX!!!', bx + bw * (z.max + z.fire) / 2, by + 26, 32, { fill: '#ff3b3b', lw: 6 }); c.fillStyle = OUT; c.fillRect(bx + bw * hk - 5, by - 10, 10, 70);
  say(c, 'LET GO on MAX!!!', 800, 690, 76, { fill: '#ffd42e' }); say(c, 'Space, Enter, click or pad A', 800, 790, 30, { fill: '#fff6e0' });
}
export function draw(c, g) {
  const sh = g.shake; c.save(); if (sh) c.translate(sin(g.t * 83) * sh * 0.5, cos(g.t * 97) * sh * 0.5);
  backdrop(c, g); people(c, g); pan(c, g); bar(c, g); order(c, g); drawBits(c, g); drawPops(c, g);
  if (g.st === 'full' && g.phase !== 'stamp') shout(c, 'FULL!!!', 630, 330, 150, g.stT - 0.1, '#ffd42e'); // above the pan, clear of both faces and her last word
  c.restore(); if (g.flash > 0) { c.globalAlpha = g.flash * 0.6; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } hud(c, g); intro(c, g);
  if (g.result) { const r = g.result, q = r.bites.length ? r.bites.map((b) => b.toUpperCase()).join(' + ') : 'no bites'; stamp(c, g, r.rank, (r.maxes ? r.maxes + ' x MAX!!!  ' : '') + q, r.won ? '#2fae4a' : '#ff3b3b'); }
}
const sfx = (n) => { try { M().audio.sfx(n); } catch (e) { /* audio is optional */ } };
function heard(g) { if (g.sfx && g.sfx.length) { for (const n of g.sfx) sfx(n); g.sfx.length = 0; } if (g.phase !== g._ph) { if (g._ph && g.phase === 'play') sfx('combo'); g._ph = g.phase; } }
export const GAME = { buttons: 1, make: (o) => newGame(o), tick: (g, dt) => { tick(g, dt); heard(g); }, draw, act: (g, k, down) => act(g, k, down) };
export function start(o = {}) { return mount(GAME, Object.assign({ help: helpOn(), seed: 1 + Math.floor(Math.random() * 1e6) }, o)); }
export const showdown = { start, newGame, tick, act, draw, zoneOf };
if (typeof window !== 'undefined' && window.MAX) {
  (window.MAX.modes = window.MAX.modes || {}).showdown = showdown; let q = null; try { q = new URLSearchParams(window.location.search); } catch (e) { /* no address in tests */ }
  if (q && q.get('mode') === 'showdown' && typeof document !== 'undefined' && document.body) window.MAX.modes.running = start({ world: +(q.get('world') || 0), rival: q.get('rival') === '1', help: q.get('help') !== '0', seed: +(q.get('seed') || 0) || 1 });
}
