// DORIS DELIVERY (MAX-125): Brenda drives Doris down the breakfast highway; Max flings plates out of the window. One button, 30 seconds.
//   const run = MAX.modes.dorisDelivery.start({ seed, help, rival, done(result), leave(result) })   result: { score, hits, thrown, best, rank, won }
// The frame (keys, pad, mouse, SKIP, the stamp) is src/modes/kit.js; the rules are rules.js. For tests: ?mode=doris (&help=0 &seed=1).
import { mount, helpOn, say, rr, keycap, timeBar, bubble, shout, stamp, drawBits, drawPops, W, H } from '../kit.js';
import { newGame, tick, act, ready, reach, PLAY, FLIGHT, HATCH, RING, ROAD } from './rules.js';

const OUT = '#2b1030', { sin, cos, PI, max, min } = Math;
const M = () => window.MAX || {};
let DISHES = null, PEOPLE = null;
const dishes = () => DISHES || (DISHES = Object.values(M().RECIPES || {}).filter((r) => r.world === 'diner').map((r) => r.id).concat(['smash']));
const people = () => PEOPLE || (PEOPLE = Object.keys((M().art || {}).customer || {}).filter((id) => !/cat|ghost|minnie|colette/i.test(id)));

function sky(c, g) {
  const s = c.createLinearGradient(0, 0, 0, ROAD); s.addColorStop(0, '#ffb86b'); s.addColorStop(0.55, '#ffe0a0'); s.addColorStop(1, '#fff3cf'); c.fillStyle = s; c.fillRect(0, 0, W, ROAD);
  c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(1320, 170, 92, 0, PI * 2); c.fill(); c.globalAlpha = 0.25; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(1320, 170); c.arc(1320, 170, 400, i * PI / 6 + g.t * 0.1, i * PI / 6 + 0.12 + g.t * 0.1); c.fill(); } c.globalAlpha = 1;
  // far hills, then near hills with billboards: each layer rolls at its own speed
  const hill = (k, y, a, col, w) => { const o = (g.road * k) % w; c.fillStyle = col; c.beginPath(); c.moveTo(0, ROAD); for (let x = -o - w; x < W + w; x += 20) c.lineTo(x + 0, y - a * (0.5 + 0.5 * sin((x + o) / w * PI * 2)) - a * 0.3 * sin((x + o) / w * PI * 6)); c.lineTo(W, ROAD); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); };
  hill(0.08, 520, 110, '#c2b0ff', 900); hill(0.25, 640, 80, '#8ee59a', 700);
  const BOARDS = ['ALL-DAY BREAKFAST', 'GOOSE CROSSING', 'BRENDA WAS HERE', 'NO BRAKES. ONLY PANCAKES', 'HASH BROWNS 2 MI', 'HONK IF HUNGRY'];
  const bw = 1300, o = (g.road * 0.35) % bw; for (let i = -1; i < 3; i++) { const x = i * bw - o + 300, id = Math.floor((g.road * 0.35 + 300) / bw) + i; c.save(); c.translate(x, 560); c.fillStyle = OUT; c.fillRect(-8, 0, 16, 120); c.fillRect(-110, 0, 16, 120); c.fillRect(92, 0, 16, 120); rr(c, -190, -110, 380, 120, 12, '#fff6e0', 6); say(c, BOARDS[((id % 6) + 6) % 6], 0, -50, 34, { fill: '#ff2f7e', max: 340 }); c.restore(); }
}
function road(c, g) {
  c.fillStyle = '#7ccf5b'; c.fillRect(0, ROAD - 20, W, 70); c.fillStyle = '#5a5470'; c.fillRect(0, ROAD + 40, W, H - ROAD); c.fillStyle = OUT; c.fillRect(0, ROAD + 34, W, 10);
  c.fillStyle = '#ffd42e'; const o = g.road % 220; for (let x = -o; x < W; x += 220) c.fillRect(x, ROAD + 110, 120, 14);
  c.globalAlpha = 0.35; c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const y = 230 + i * 60, x = W - ((g.road * (1.4 + i * 0.2) + i * 300) % (W + 400)); c.fillRect(x, y, 160 + i * 10, 5); } c.globalAlpha = 1; // speed lines
}
function table(c, g, tb) {
  const fed = tb.fed > 0, hop = fed ? -abs(sin(tb.fed * 12)) * 30 * Math.exp(-tb.fed * 1.5) : sin(g.t * 5 + tb.bob) * 3; c.save(); c.translate(tb.x, ROAD);
  if (tb.goose) { const P = M().art && M().art.prop; c.save(); c.translate(-10, -60 + hop); c.scale(1.35, 1.35); if (P && P.goose) P.goose(c, { t: g.t, honk: fed ? max(0, sin(g.t * 20)) : max(0, sin(g.t * 6 + tb.bob)) }); c.restore(); }
  else { const id = people()[tb.who % max(1, people().length)]; c.save(); c.translate(-30, hop); c.scale(1.45, 1.45); if (M().drawCustomer && id) M().drawCustomer(c, id, { t: g.t, mood: fed ? 1 : 0.6, eat: fed ? min(1, tb.fed * 2) : 0 }); c.restore(); }
  // the table: a round top with a checked cloth
  c.fillStyle = OUT; c.fillRect(46, -40, 14, 50); rr(c, -6, -64, 118, 30, 14, '#fff6e0', 6); c.fillStyle = '#ff3b3b'; for (let i = 0; i < 4; i++) c.fillRect(6 + i * 26, -60, 12, 22);
  if (fed) { c.save(); c.translate(52, -84); if (M().drawDish) M().drawDish(c, dishes()[tb.who % dishes().length], 74); c.restore(); if (tb.fed < 1.2) { c.globalAlpha = 1 - tb.fed / 1.2; heart(c, 0, -240 - tb.fed * 80, 1 + tb.fed); c.globalAlpha = 1; } }
  else if (!tb.gone) { rr(c, 18, -250, 70, 56, 18, '#fff', 5); say(c, '!', 53, -222, 42, { fill: '#ff3b3b' }); }
  c.restore();
}
const abs = Math.abs;
function heart(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-34, -8, -18, -34, 0, -16); c.bezierCurveTo(18, -34, 34, -8, 0, 14); c.fillStyle = '#ff2f7e'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.restore(); }
function doris(c, g) {
  const b = sin(g.t * 22) * (2 + g.speed / 200), x = 120, HX = 600; c.save(); c.translate(-40, 400 + b); c.scale(0.75, 0.75); c.translate(0, -20);
  // exhaust puffs
  for (let i = 0; i < 5; i++) { const k = ((g.t * 1.6 + i / 5) % 1); c.globalAlpha = (1 - k) * 0.6; c.fillStyle = '#d8d0e0'; c.beginPath(); c.arc(840 - k * 260, -60 - k * 120, 20 + k * 40, 0, PI * 2); c.fill(); } c.globalAlpha = 1;
  // trailer
  rr(c, x, 0, 600, 330, 26, '#ff8a1f', 8); c.fillStyle = '#ffd42e'; c.fillRect(x + 8, 250, 584, 30); say(c, 'DORIS', x + 180, 90, 92, { fill: '#fff6e0' }); say(c, 'ALL-DAY BREAKFAST', x + 180, 175, 34, { fill: '#ffd42e' });
  // the serving window with Max in it
  rr(c, HX - 100, 60, 190, 170, 20, '#2b1030'); rr(c, HX - 90, 70, 170, 150, 16, '#7ad7ff');
  if (M().vn && M().vn.face) M().vn.face(c, 'max', HX - 5, 145, 68, { mood: g.arm > 0.3 ? 'happy' : 'smug', talk: g.arm });
  c.fillStyle = '#ff3b3b'; c.beginPath(); c.moveTo(HX - 110, 60); for (let i = 0; i <= 6; i++) c.lineTo(HX - 110 + i * 35, 60 + (i % 2 ? -26 : 0) - 4); c.lineTo(HX + 100, 40); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); // awning
  // the throwing arm
  const a = -0.8 + g.arm * 2.2; c.save(); c.translate(HX + 60, 170); c.rotate(a); c.lineCap = 'round'; c.lineWidth = 30; c.strokeStyle = OUT; c.beginPath(); c.moveTo(0, 0); c.lineTo(90, 0); c.stroke(); c.lineWidth = 20; c.strokeStyle = '#ffd1a8'; c.stroke(); c.restore();
  // cab
  c.beginPath(); c.moveTo(740, 330); c.lineTo(740, 60); c.quadraticCurveTo(740, 30, 780, 30); c.lineTo(900, 30); c.quadraticCurveTo(960, 40, 980, 140); c.lineTo(1010, 170); c.lineTo(1010, 330); c.closePath(); c.fillStyle = '#ff2f7e'; c.fill(); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke();
  rr(c, 770, 60, 170, 120, 18, '#7ad7ff', 6); if (M().vn && M().vn.face) M().vn.face(c, 'brenda', 852, 122, 54, { mood: g.sayT < 1.4 ? 'happy' : 'smug', talk: g.sayT < 1.2 ? 0.5 + 0.5 * sin(g.t * 24) : 0 });
  rr(c, 950, 210, 70, 100, 10, '#d8d0e0', 6); for (let i = 0; i < 4; i++) { c.fillStyle = OUT; c.fillRect(958, 224 + i * 22, 54, 7); } rr(c, 990, 140, 36, 24, 8, '#ffd42e', 5); // grill, headlight
  c.fillStyle = OUT; c.fillRect(840, -40, 24, 80); rr(c, 834, -60, 36, 26, 6, '#b9a9c4', 5); // exhaust stack
  // wheels
  for (const wx of [220, 330, 620, 880]) { c.save(); c.translate(wx, 350); c.rotate(g.road / 60); c.beginPath(); c.arc(0, 0, 56, 0, PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(0, 0, 30, 0, PI * 2); c.fillStyle = '#b9a9c4'; c.fill(); c.fillStyle = OUT; for (let i = 0; i < 4; i++) { c.rotate(PI / 2); c.fillRect(-4, 6, 8, 20); } c.restore(); }
  c.restore();
}
/** Where a plate is: thrown from the window in a high arc to a spot on the road that rolls along with it. */
function platePos(p) { const k = min(1, p.t / FLIGHT), x = p.x0 + (p.tx - p.x0) * k, y = p.y0 + (ROAD - 84 - p.y0) * k - 300 * sin(k * PI); return { x, y, k }; }
function plates(c, g) {
  for (const p of g.plates) {
    const q = platePos(p); if (p.miss) { c.save(); c.translate(p.tx, ROAD + 20); c.globalAlpha = max(0, 1 - (p.gone || 0) / 0.6); c.fillStyle = '#fff6e0'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(cos(i) * 40 * (1 + (p.gone || 0) * 2), sin(i * 2.3) * 10, 12, 0, PI * 2); c.fill(); } c.restore(); continue; }
    if (p.hit) continue; c.save(); c.translate(q.x, q.y); c.rotate(p.t * p.spin); if (M().drawDish) M().drawDish(c, dishes()[p.dish % dishes().length], 92); c.restore();
  }
}
function ring(c, g) {
  const on = ready(g), r = reach(g), p = 0.5 + 0.5 * sin(g.t * (on ? 20 : 5)); c.save();
  c.restore(); if (g.help) { c.setLineDash([16, 14]); c.lineWidth = 6; c.strokeStyle = 'rgba(43,16,48,.4)'; c.beginPath(); for (let i = 0; i <= 24; i++) { const q = platePos({ t: i / 24 * FLIGHT, x0: HATCH.x, y0: HATCH.y, tx: RING }); if (i) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y); } c.stroke(); c.setLineDash([]); } c.save(); c.translate(RING, ROAD + 8);
  c.lineWidth = 12; c.strokeStyle = OUT; c.beginPath(); c.ellipse(0, 0, r + 10, 34, 0, 0, PI * 2); c.stroke(); c.lineWidth = 8; c.strokeStyle = on ? '#8ee53f' : '#fff6e0'; c.stroke();
  if (g.help && g.phase === 'play') { const y = -330 - p * 20; c.fillStyle = on ? '#8ee53f' : 'rgba(255,246,224,.7)'; c.beginPath(); c.moveTo(-40, y); c.lineTo(40, y); c.lineTo(40, y + 50); c.lineTo(70, y + 50); c.lineTo(0, y + 110); c.lineTo(-70, y + 50); c.lineTo(-40, y + 50); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke(); if (on) say(c, 'NOW!', 0, y - 40, 64 + p * 8, { fill: '#8ee53f' }); }
  c.restore();
}
function hud(c, g) {
  timeBar(c, g, PLAY); rr(c, 1270, 10, 310, 92, 24, '#fff6e0', 6); say(c, 'POINTS', 1350, 56, 30, { fill: OUT, lw: 0 }); say(c, String(g.hits), 1500, 56, 66, { fill: '#ff2f7e' });
  if (g.combo > 1) say(c, 'COMBO x' + g.combo, 1425, 136, 40 + min(20, g.combo * 2), { fill: '#ffd42e' });
  if (g.says && g.sayT < 2.2 && g.phase !== 'intro') bubble(c, g.says, 820, 290, 660, 420, g.sayT, { size: 34, max: 620 });
}
function intro(c, g) {
  if (g.phase !== 'intro') return; const a = g.introT; c.fillStyle = 'rgba(43,16,48,' + min(0.5, a * 2) + ')'; c.fillRect(0, 0, W, H);
  shout(c, 'DORIS DELIVERY', 800, 250, 130, a - 0.1, '#ffd42e'); say(c, 'A table in the ring? PRESS!', 800, 400, 56, { fill: '#fff' });
  keycap(c, 800, 530, 'SPACE', sin(a * 9) > 0.3, { w: 300, h: 90, size: 40 }); say(c, 'or click, or pad A', 800, 640, 34, { fill: '#fff6e0' });
}
export function draw(c, g) {
  const s = g.shake * 10; c.save(); c.translate(sin(g.t * 83) * s, cos(g.t * 97) * s);
  sky(c, g); road(c, g); for (const tb of g.tables) table(c, g, tb); ring(c, g); doris(c, g); plates(c, g); drawBits(c, g); drawPops(c, g); c.restore(); hud(c, g); intro(c, g);
  if (g.result) stamp(c, g, g.result.rank, g.result.fed + ' breakfasts, ' + g.result.score + ' points!' + (g.result.best > 4 ? '  Best combo ' + g.result.best : ''), '#ff2f7e');
}
/** The game's sounds: its own effects, through the game's mixer. */
const sfx = (n, o) => { try { M().audio.sfx(n, o); } catch (e) { /* audio is optional */ } };
function heard(g) { // turn what changed this frame into sounds
  const h = g._h || (g._h = { hits: 0, thrown: 0, splat: 0, phase: g.phase }); if (g.thrown > h.thrown) sfx('throw'); if (g.hits > h.hits) sfx('serve', { n: g.combo, q: g.combo > 4 ? 'max' : 'good' }); const sp = g.plates.filter((p) => p.miss).length; if (sp > h.splat) sfx('drop');
  if (g.phase !== h.phase) sfx(g.phase === 'play' ? 'go' : 'stamp'); Object.assign(h, { hits: g.hits, thrown: g.thrown, splat: sp, phase: g.phase });
}
export const GAME = { buttons: 1, make: (o) => newGame(o), tick: (g, dt) => { tick(g, dt); heard(g); }, draw, act };
export function start(o = {}) { return mount(GAME, Object.assign({ help: helpOn(), seed: 1 + Math.floor(Math.random() * 1e6) }, o)); }
export const dorisDelivery = { start, newGame, tick, act, draw };
if (typeof window !== 'undefined' && window.MAX) {
  (window.MAX.modes = window.MAX.modes || {}).dorisDelivery = dorisDelivery; let q = null; try { q = new URLSearchParams(window.location.search); } catch (e) { /* no address in tests */ }
  if (q && q.get('mode') === 'doris' && typeof document !== 'undefined' && document.body) window.MAX.modes.running = start({ help: q.get('help') !== '0', seed: +(q.get('seed') || 0) || 1 });
}
