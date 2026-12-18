// MANGIA! (MAX-125): Nonna Magma throws dinner; Max catches it in his mouth and gets rounder. Two buttons (left, right), 30 seconds.
//   const run = MAX.modes.mangia.start({ seed, help, rival, done(result), leave(result) })   result: { score, caught, missed, salad, best, rank, won }
// The frame (keys, pad, mouse halves, SKIP, the stamp) is src/modes/kit.js; the rules are rules.js. For tests: ?mode=mangia (&help=0 &seed=1).
import { mount, helpOn, say, rr, keycap, timeBar, bubble, shout, stamp, drawBits, drawPops, W, H } from '../kit.js';
import { newGame, tick, act, reach, PLAY, MOUTH, SPOON } from './rules.js';

const OUT = '#2b1030', { sin, cos, PI, max, min, abs } = Math;
const M = () => window.MAX || {};
const FLOOR = 800;

function room(c, g) {
  c.fillStyle = '#ffd9a8'; c.fillRect(0, 0, W, FLOOR); c.fillStyle = '#ffc98a'; for (let x = 0; x < W; x += 80) c.fillRect(x, 0, 40, FLOOR); // wallpaper stripes
  // the window, with the volcano in it
  rr(c, 1130, 90, 360, 260, 20, '#ff9a5e', 8); c.fillStyle = '#7a2f4a'; c.beginPath(); c.moveTo(1150, 340); c.lineTo(1270, 170); c.lineTo(1340, 170); c.lineTo(1470, 340); c.closePath(); c.fill();
  c.fillStyle = '#ff3b3b'; c.beginPath(); c.moveTo(1270, 170); c.lineTo(1340, 170); c.lineTo(1320, 210); c.lineTo(1300, 190); c.lineTo(1285, 215); c.closePath(); c.fill();
  for (let i = 0; i < 3; i++) { const k = (g.t * 0.4 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = '#b9a9c4'; c.beginPath(); c.arc(1305 + sin(k * 6 + i) * 20, 160 - k * 70, 16 + k * 20, 0, PI * 2); c.fill(); } c.globalAlpha = 1; c.lineWidth = 8; c.strokeStyle = OUT; c.strokeRect(1130, 90, 360, 260); c.fillStyle = OUT; c.fillRect(1306, 90, 8, 260);
  // garlic and a framed photo, because every Nonna has them
  for (let i = 0; i < 5; i++) { const x = 140 + i * 46, y = 120 + sin(g.t * 2 + i) * 4; c.fillStyle = OUT; c.fillRect(x - 2, 40, 4, y - 40); c.beginPath(); c.moveTo(x, y - 30); c.quadraticCurveTo(x + 6, y - 14, x + 24, y); c.arc(x, y + 4, 24, -0.2, PI + 0.2); c.quadraticCurveTo(x - 6, y - 14, x, y - 30); c.fillStyle = '#fff6e0'; c.fill(); c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x, y + 24); c.lineWidth = 3; c.stroke(); }
  rr(c, 160, 200, 200, 150, 10, '#c98a4a', 8); rr(c, 180, 218, 160, 114, 6, '#ffe9c4', 4); say(c, 'NONNA', 260, 252, 30, { fill: '#ff3b3b' }); say(c, '#1', 260, 296, 40, { fill: '#ff3b3b' });
  // checked floor
  for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#ff3b3b' : '#fff6e0'; c.fillRect(i * 76 - ((j * 20) % 76), FLOOR + j * 34, 76, 34); } c.fillStyle = OUT; c.fillRect(0, FLOOR - 6, W, 10);
}
function nonna(c, g) {
  const throwK = g.fling, ang = g.sayT < 1.6 ? 'happy' : 'neutral', mood = g.says === 'WHO PUT VEGETABLE?! Spit!' && g.sayT < 2 ? 'angry' : g.says === 'Nonna is CRYING. Eat!' && g.sayT < 2 ? 'love' : ang;
  // steam first, so that it rises behind her and never over her face (MAX-139)
  c.save(); c.translate(SPOON.x, 0); for (let i = 0; i < 4; i++) { const k = (g.t * 0.7 + i / 4) % 1; c.globalAlpha = (1 - k) * 0.7; c.fillStyle = '#fff'; c.beginPath(); c.arc(-150 + i * 100 + sin(k * 5 + i) * 15, 380 - k * 140, 18 + k * 26, 0, PI * 2); c.fill(); } c.globalAlpha = 1; c.restore();
  // Nonna stands tall behind the pot: her whole face is above its rim, and the food leaves from the pot below her chin
  c.save(); c.translate(SPOON.x - 30, 470 - throwK * 14); c.scale(0.82, 0.82); if (M().vn && M().vn.person) M().vn.person(c, 'nonna', { t: g.t, mood, talk: g.sayT < 1.4 ? 0.5 + 0.5 * sin(g.t * 24) : 0 }); c.restore();
  // her counter, the pot, and the giant spoon she flings with, held off to her side
  c.save(); c.translate(SPOON.x, 0);
  rr(c, -330, 510, 660, 110, 16, '#b0603e', 8); c.fillStyle = '#8a4a2e'; for (let i = 0; i < 5; i++) c.fillRect(-300 + i * 130, 560, 90, 8);
  rr(c, -190, 390, 380, 150, 40, '#3c3c5a', 8); rr(c, -210, 380, 420, 36, 18, '#5a5a7c', 7); rr(c, -250, 420, 60, 24, 12, '#3c3c5a', 6); rr(c, 190, 420, 60, 24, 12, '#3c3c5a', 6); say(c, 'MANGIA', 0, 480, 52, { fill: '#ffd42e' });
  c.save(); c.translate(170, 400); c.rotate(0.5 - throwK * 0.7); rr(c, -10, -170, 20, 170, 8, '#c98a4a', 6); c.beginPath(); c.ellipse(0, -190, 34, 44, 0, 0, PI * 2); c.fillStyle = '#c98a4a'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.restore(); c.restore();
}
/** Food, drawn in the frame's units. */
function food(c, kind, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = OUT; c.lineJoin = 'round';
  if (kind === 'dumpling') { c.beginPath(); c.moveTo(-44, 14); c.quadraticCurveTo(-40, -36, 0, -38); c.quadraticCurveTo(40, -36, 44, 14); c.quadraticCurveTo(0, 26, -44, 14); c.fillStyle = '#fff1d6'; c.fill(); c.stroke(); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 13, -34 + abs(i) * 3); c.lineTo(i * 11, -16); } c.lineWidth = 4; c.stroke(); }
  else if (kind === 'meatball') { c.beginPath(); c.arc(0, 0, 34, 0, PI * 2); c.fillStyle = '#8a4a2e'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(-4, -16, 26, 14, 0.2, 0, PI * 2); c.fillStyle = '#ff3b3b'; c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = '#2fae4a'; c.fillRect(-6, -24, 12, 6); }
  else if (kind === 'timpano') { if (M().drawDish) M().drawDish(c, 'timpano', 220); else { c.beginPath(); c.arc(0, 0, 100, 0, PI * 2); c.fillStyle = '#e8a64a'; c.fill(); c.stroke(); } }
  else if (M().drawFood) { const [ing, st] = { bread: ['dough', 'oven'], tomato: ['tomato', 'raw'], salad: ['basil', 'raw'] }[kind] || ['tomato', 'raw']; M().drawFood(c, ing, st, 84); }
  c.restore();
}
/** Max: a chef's body that fills out with every catch, his face on top with the mouth wide open. */
function max_(c, g) {
  const b = g.belly, bw = 70 + b * 150, bh = 90 + b * 40, run = abs(g.v) / 980, bob = sin(g.t * 18) * 6 * run, lean = g.v / 980 * 0.12, x = g.x, base = FLOOR + 4;
  c.save(); c.translate(x, base); c.rotate(lean);
  for (const s of [-1, 1]) { const k = sin(g.t * 18 + (s > 0 ? PI : 0)) * run; rr(c, s * 26 - 14 + k * 14, -60, 28, 60, 12, '#3c3c5a', 6); } // legs
  c.beginPath(); c.ellipse(0, -60 - bh + bob, bw, bh, 0, 0, PI * 2); c.fillStyle = '#fff6e0'; c.fill(); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); // the belly
  c.beginPath(); c.ellipse(0, -40 - bh * 0.7 + bob, bw * 0.62, bh * 0.75, 0, 0, PI); c.fillStyle = '#ff3b3b'; c.fill(); c.lineWidth = 6; c.stroke(); // apron
  if (b > 0.5) { c.lineWidth = 4; c.beginPath(); c.arc(0, -60 - bh + bob, 8, 0, PI * 2); c.stroke(); } // a navel, once there is room for one
  for (const s of [-1, 1]) { c.save(); c.translate(s * bw * 0.9, -60 - bh * 1.3 + bob); c.rotate(s * (0.9 + sin(g.t * 10) * 0.3)); rr(c, -12, -70, 24, 74, 12, '#fff6e0', 6); c.restore(); } // arms up
  c.restore();
  const fy = MOUTH + 30 + bob - b * 6, r = 78; if (M().vn && M().vn.face) M().vn.face(c, 'max', x + lean * 200, fy - 60, r, { mood: g.chomp > 0.4 ? 'love' : 'happy', talk: 0 });
  // the open mouth, drawn on: wide when waiting, a chomp when something goes in
  const open = g.chomp > 0 ? 0.3 + 0.7 * (1 - g.chomp) : 1; c.save(); c.translate(x + lean * 200, fy - 30); c.beginPath(); c.ellipse(0, 0, 34, 26 * open, 0, 0, PI * 2); c.fillStyle = '#7a1f3a'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.beginPath(); c.ellipse(0, 12 * open, 18, 8 * open, 0, 0, PI * 2); c.fillStyle = '#ff6f91'; c.fill(); c.restore();
}
function help(c, g) {
  // where each thing will land: a shadow on the floor, and a big arrow over the next one
  for (const f of g.food) { const k = min(1, f.t / f.T), r = reach(g, f) * (0.4 + 0.6 * k); c.globalAlpha = f.kind === 'salad' ? 0.15 : 0.18 + 0.3 * k; c.fillStyle = OUT; c.beginPath(); c.ellipse(f.tx, FLOOR + 30, r, 16, 0, 0, PI * 2); c.fill(); c.globalAlpha = 1; }
  if (!g.help || g.aim == null || g.phase !== 'play') return; const on = abs(g.aim - g.x) < reach(g) * 0.8, p = 0.5 + 0.5 * sin(g.t * 10), y = 860;
  if (!on) { const s = g.aim > g.x ? 1 : -1; c.save(); c.translate(g.x + s * (140 + p * 20), MOUTH - 210); c.scale(s, 1); c.beginPath(); c.moveTo(-50, -26); c.lineTo(10, -26); c.lineTo(10, -50); c.lineTo(60, 0); c.lineTo(10, 50); c.lineTo(10, 26); c.lineTo(-50, 26); c.closePath(); c.fillStyle = '#ffd42e'; c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke(); c.restore(); }
  else say(c, 'OPEN WIDE!', g.x, MOUTH - 230 - p * 8, 44, { fill: '#8ee53f' });
  c.lineWidth = 8; c.strokeStyle = on ? '#8ee53f' : '#ffd42e'; c.beginPath(); c.ellipse(g.aim, y - 30, 60, 14, 0, 0, PI * 2); c.stroke();
}
function hud(c, g) {
  timeBar(c, g, PLAY); rr(c, 1270, 10, 310, 92, 24, '#fff6e0', 6); say(c, 'POINTS', 1345, 56, 30, { fill: OUT, lw: 0 }); say(c, String(g.score), 1495, 56, 66, { fill: '#ff3b3b' });
  if (g.combo > 1) say(c, 'COMBO x' + g.combo, 1425, 136, 40 + min(20, g.combo * 2), { fill: '#ffd42e' });
  if (g.says && g.sayT < 2.2 && g.phase !== 'intro') bubble(c, g.says, 430, 230, 700, 250, g.sayT, { size: 36, max: 560 });
}
function intro(c, g) {
  if (g.phase !== 'intro') return; const a = g.introT; c.fillStyle = 'rgba(43,16,48,' + min(0.5, a * 2) + ')'; c.fillRect(0, 0, W, H);
  shout(c, 'MANGIA!', 800, 230, 170, a - 0.1, '#ffd42e'); say(c, 'Run under the food. Mouth open. Get ROUND.', 800, 380, 50, { fill: '#fff', max: 1400 });
  const k = sin(a * 7); keycap(c, 680, 520, '<', k > 0.3, { w: 130, h: 100, size: 56 }); keycap(c, 920, 520, '>', k < -0.3, { w: 130, h: 100, size: 56 }); say(c, 'arrows, A/D, click a side, or the pad', 800, 650, 34, { fill: '#fff6e0' });
}
export function draw(c, g) {
  room(c, g); nonna(c, g);
  for (const s of g.splats) { c.globalAlpha = max(0, 1 - s.t / 1.2); c.fillStyle = s.kind === 'salad' ? '#2fae4a' : '#ff3b3b'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, r = (i % 2 ? 26 : 50) * (1 + s.t * 0.4); c.lineTo(s.x + cos(a) * r, FLOOR + 30 + sin(a) * r * 0.3); } c.fill(); c.globalAlpha = 1; }
  help(c, g); max_(c, g); for (const f of g.food) food(c, f.kind, f.x, f.y, f.kind === 'timpano' ? 1 : 1.1, f.t * f.spin); drawBits(c, g); drawPops(c, g); hud(c, g); intro(c, g);
  if (g.result) stamp(c, g, g.result.rank, g.result.caught + ' bites, ' + g.result.score + ' points' + (g.result.salad ? ', ' + g.result.salad + ' salad (shame)' : '') + (g.result.best > 4 ? ', best combo ' + g.result.best : ''), '#ff3b3b');
}
const sfx = (n, o) => { try { M().audio.sfx(n, o); } catch (e) { /* audio is optional */ } };
function heard(g) {
  const h = g._h || (g._h = { score: 0, thrown: 0, splats: 0, salad: 0, phase: g.phase }); if (g.thrown > h.thrown) sfx('throw'); if (g.score > h.score) sfx('catch'); if (g.salad > h.salad) sfx('wrong'); if (g.splats.length > h.splats) sfx('drop');
  if (g.phase !== h.phase) sfx(g.phase === 'play' ? 'go' : 'stamp'); Object.assign(h, { score: g.score, thrown: g.thrown, splats: g.splats.length, salad: g.salad, phase: g.phase });
}
export const GAME = { buttons: 2, make: (o) => newGame(o), tick: (g, dt) => { tick(g, dt); heard(g); }, draw, act };
export function start(o = {}) { return mount(GAME, Object.assign({ help: helpOn(), seed: 1 + Math.floor(Math.random() * 1e6) }, o)); }
export const mangia = { start, newGame, tick, act, draw };
if (typeof window !== 'undefined' && window.MAX) {
  (window.MAX.modes = window.MAX.modes || {}).mangia = mangia; let q = null; try { q = new URLSearchParams(window.location.search); } catch (e) { /* no address in tests */ }
  if (q && q.get('mode') === 'mangia' && typeof document !== 'undefined' && document.body) window.MAX.modes.running = start({ help: q.get('help') !== '0', seed: +(q.get('seed') || 0) || 1 });
}
