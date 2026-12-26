// The mini-game frame (MAX-125): one start/done contract for every short game under src/modes/<name>/.
//   const run = mount(game, o)
// game: { make(o) -> g, tick(g, dt), draw(c, g), act(g, key, down, x) }   key: 'a' (Space, Enter, click, pad A) | 'l' | 'r' (arrows, A/D, pad, a click on that half)
//   g.phase: 'intro' -> 'play' -> 'stamp'. g.result is set when the play ends. g.stampT counts up on the stamp.
// o: { seed, help, done(result), leave(result) }   help: arrows and a kind hand (always on for STORY and CHILL).
// done(result) is called once, when the stamp is pressed away. leave(result) is called once, when the frame closes (result null: skipped).
// Skip at any time: Esc, the SKIP button, B or Start on a pad. run.stop() too.
// Without a browser, the rules of each game run on plain objects; in a browser, run.manual = true stops the clock and run.run(seconds) steps it.
export const W = 1600, H = 900, STEP = 1 / 60;
export const SKIP = { x: 104, y: 52, w: 160, h: 56 };
const OUT = '#2b1030';

/** STORY and CHILL always help. COOK and MAX get a lighter hand. */
export function helpOn() { try { const d = window.MAX.save.get('difficulty'); return d !== 'cook' && d !== 'max'; } catch (e) { return true; } }

/** A seeded random number generator (0..1), so that tests can replay a game. */
export function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/** The intro counts itself out; a press starts at once. Then play until g.left is used up; then the stamp. */
export function clock(g, dt, playFor) {
  g.t += dt; if (g.phase === 'intro') { g.introT += dt; if (g.introT >= 2.6) begin(g); return false; }
  if (g.phase === 'play') { g.left = Math.max(0, g.left - dt); if (g.left <= 0) { g.phase = 'stamp'; g.stampT = 0; return 'end'; } return true; }
  g.stampT += dt; return false;
}
export function begin(g) { if (g.phase === 'intro') { g.phase = 'play'; g.introT = Math.max(g.introT, 2.6); } }

export function mount(game, o = {}) {
  const MAX = window.MAX || {}, g = game.make(o), cv = document.createElement('canvas'), c = cv.getContext('2d', { alpha: false }), was = MAX.manual; let last = performance.now(), acc = 0, raf = 0, stopped = false, z = 1, finished = false; MAX.manual = true;
  cv.style.cssText = 'position:fixed;top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left);margin:auto;display:block;touch-action:none;z-index:5;cursor:pointer'; document.body.appendChild(cv);
  const size = () => { const a = MAX.view && MAX.view.room ? MAX.view.room() : { w: innerWidth, h: innerHeight }, s = Math.min(a.w / W, a.h / H) || 1, r = MAX.view ? MAX.view.scale(s) : s * Math.min(2, window.devicePixelRatio || 1); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; cv.width = Math.round(W * r); cv.height = Math.round(H * r); z = cv.width / W; };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const sfx = (n) => { try { MAX.audio.sfx(n); } catch (e) { /* audio is optional */ } };
  /** The stamp is pressed away: the result goes back, then the frame closes. */
  const finish = () => { if (finished || g.phase !== 'stamp' || g.stampT < 1.3) return; finished = true; sfx('ui_ok'); if (o.done) o.done(g.result); run.stop(g.result); };
  const act = (k, down, x) => { if (stopped) return; if (down && g.phase === 'stamp') { finish(); return; } if (down && g.phase === 'intro' && g.introT > 0.6) begin(g); game.act(g, k, down, x); };
  const keyOf = (e) => (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ' ? 'a' : e.code === 'ArrowLeft' || e.code === 'KeyA' ? 'l' : e.code === 'ArrowRight' || e.code === 'KeyD' ? 'r' : null);
  const key = (e) => { if (e.metaKey || e.ctrlKey) return; e.stopImmediatePropagation(); const k = keyOf(e); if (k || e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape') { run.stop(null); return; } if (e.code === 'KeyM' && MAX.save) { const s = MAX.save.get('settings'); s.mute = !s.mute; MAX.save.commit(); if (MAX.ui && MAX.ui.applySettings) MAX.ui.applySettings(); } if (!k || e.repeat) return; act(k, true); };
  const keyUp = (e) => { const k = keyOf(e); if (k) { e.stopImmediatePropagation(); act(k, false); } };
  const inSkip = (x, y) => Math.abs(x - SKIP.x) < SKIP.w / 2 + 8 && Math.abs(y - SKIP.y) < SKIP.h / 2 + 8;
  let ptr = null; const side = (x) => (game.buttons === 2 ? (x < W / 2 ? 'l' : 'r') : 'a');
  const down = (e) => { e.stopPropagation(); const [x, y] = at(e); if (inSkip(x, y) && g.phase !== 'stamp') { run.stop(null); return; } try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ } ptr = side(x); act(ptr, true, x); };
  const mv = (e) => { if (!ptr || game.buttons !== 2) return; const s = side(at(e)[0]); if (s !== ptr) { act(ptr, false); ptr = s; act(s, true); } };
  const up = (e) => { e.stopPropagation(); if (ptr) act(ptr, false); ptr = null; };
  // A, X and Y play; the d-pad and the left stick steer; B and Start skip (once everything is let go, so that the menu behind does not take the press).
  const held = { a: false, l: false, r: false }; let going = false;
  const pad = () => { const P = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!P) return; const b = (i) => !!(P.buttons[i] && P.buttons[i].pressed), ax = P.axes[0] || 0;
    const now = { a: b(0) || b(2) || b(3), l: b(14) || ax < -0.4, r: b(15) || ax > 0.4 }, out = b(1) || b(9); if (out) going = true;
    for (const k of ['a', 'l', 'r']) { if (now[k] !== held[k]) act(k, now[k]); held[k] = now[k]; } if (going && !out && !now.a) run.stop(finished ? g.result : null); };
  const paint = () => { c.setTransform(z, 0, 0, z, 0, 0); game.draw(c, g); skipButton(c, g); };
  const step = () => { game.tick(g, STEP); };
  const frame = (now) => { if (stopped) return; raf = requestAnimationFrame(frame); if (run.manual) return; pad(); if (stopped) return; acc += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; while (acc >= STEP) { step(); acc -= STEP; } paint(); };
  const run = { g, canvas: cv, manual: false, paint, run(s) { for (let i = Math.round(s / STEP); i > 0; i--) step(); },
    stop(result) { if (stopped) return; stopped = true; cancelAnimationFrame(raf); cv.remove(); removeEventListener('resize', size); removeEventListener('keydown', key, true); removeEventListener('keyup', keyUp, true); MAX.manual = was; if (game.quiet) game.quiet(g); if (o.leave) o.leave(result === undefined ? null : result); } };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('resize', size); addEventListener('keydown', key, true); addEventListener('keyup', keyUp, true); size(); raf = requestAnimationFrame(frame); return run;
}

// ---------------------------------------------------------------- drawing shared by every mini-game
const K = () => (window.MAX && window.MAX.ui && window.MAX.ui.kit) || null;
const LOUD = '"Archivo Black","Arial Black",Impact,sans-serif';
/** Outlined loud text (the game's own lettering when it is there). */
export function say(c, s, x, y, size, o = {}) {
  const k = K(); if (k) { k.txt(c, s, x, y, size, o); return; }
  c.font = '900 ' + size + 'px ' + LOUD; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.lw !== 0) { c.lineWidth = o.lw || size * 0.22; c.strokeStyle = OUT; c.strokeText(s, x, y); } c.fillStyle = o.fill || '#fff'; c.fillText(s, x, y);
}
export function rr(c, x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); } }
export const backOut = (t) => { t = Math.max(0, Math.min(1, t)); const s = 1.9; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
/** A keyboard key that presses in while it is held. */
export function keycap(c, x, y, label, down, o = {}) {
  const w = o.w || 150, h = o.h || 78, d = down ? 3 : 10; rr(c, x - w / 2, y - h / 2 + 10, w, h, 16, OUT); rr(c, x - w / 2, y - h / 2 + 10 - (10 - d) - 2, w, h, 16, down ? '#ffd42e' : '#fff6e0', 5); say(c, label, x, y - (10 - d) + 4, o.size || 34, { fill: OUT, lw: 0 });
}
function skipButton(c, g) { if (g.phase === 'stamp') return; const { x, y, w, h } = SKIP; rr(c, x - w / 2 + 3, y - h / 2 + 5, w, h, 18, 'rgba(30,8,36,.45)'); rr(c, x - w / 2, y - h / 2, w, h, 18, '#6a2fb5', 5); say(c, 'SKIP', x - 18, y + 2, 28); say(c, 'Esc', x + 46, y + 3, 18, { fill: '#ffd42e', lw: 4 }); }
/** Time left, as a fat bar under the top edge. */
export function timeBar(c, g, total) {
  const k = g.phase === 'intro' ? 1 : Math.max(0, g.left / total), x = 470, w = 660, y = 30, hot = g.phase === 'play' && g.left < 5; rr(c, x - 6, y - 6, w + 12, 40, 20, OUT); rr(c, x, y, Math.max(28, w * k), 28, 14, hot ? (Math.floor(g.t * 6) % 2 ? '#ff3b3b' : '#ffd42e') : '#8ee53f');
  say(c, Math.ceil(g.phase === 'intro' ? total : g.left) + '', x + w + 48, y + 15, 40, { fill: hot ? '#ffd42e' : '#fff' });
}
/** A speech bubble with a tail pointing at (tx, ty). */
export function bubble(c, s, x, y, tx, ty, age, o = {}) {
  if (age < 0) return; const k = backOut(age / 0.25), z = o.size || 34; c.save(); c.font = '900 ' + z + 'px ' + LOUD; const w = Math.min(o.max || 520, c.measureText(s).width + 50), h = z + 30; c.translate(x, y); c.scale(k, k);
  c.beginPath(); c.moveTo(-46, h / 2 - 6); c.lineTo((tx - x) / k, (ty - y) / k); c.lineTo(10, h / 2 - 6); c.closePath(); c.fillStyle = '#fff'; c.lineWidth = 10; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); rr(c, -w / 2, -h / 2, w, h, 22, '#fff', 6); c.fill();
  say(c, s, 0, 3, z, { fill: OUT, lw: 0, max: w - 30 }); c.restore();
}
/** Big words that land letter by letter and wobble. */
export function shout(c, s, x, y, size, age, col, o = {}) {
  if (age < 0) return; const L = [...s]; c.save(); c.font = '900 ' + size + 'px ' + LOUD; const ws = L.map((h) => c.measureText(h).width), tot = ws.reduce((a, b) => a + b, 0), fit = Math.min(1, (o.max || 1500) / tot); let X = x - tot * fit / 2;
  L.forEach((h, i) => { const a = age - i * 0.03, k = a <= 0 ? 0 : 1 + 0.9 * Math.exp(-a * 10) * Math.cos(a * 22); if (k > 0) { c.save(); c.translate(X + ws[i] * fit / 2, y + Math.sin(age * 7 + i) * 4); c.rotate(Math.sin(age * 4 + i * 1.7) * 0.06); c.scale(k * fit, k * fit); say(c, h, 0, 0, size, { fill: col || '#ffd42e' }); c.restore(); } X += ws[i] * fit; });
  c.restore();
}
/** The results stamp: slams down, shakes the page, says how it went. */
export function stamp(c, g, big, sub, col) {
  if (g.phase !== 'stamp') return; const t = g.stampT, k = t < 0.18 ? 3 - 2 * (t / 0.18) : 1 + 0.08 * Math.exp(-(t - 0.18) * 8) * Math.cos((t - 0.18) * 30); c.fillStyle = 'rgba(43,16,48,' + Math.min(0.55, t * 2) + ')'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(800, 430); c.rotate(-0.08); c.scale(k, k); c.globalAlpha = Math.min(1, t * 8); c.lineWidth = 18; c.strokeStyle = col; rr(c, -440, -170, 880, 340, 34, '#fff6e0'); c.stroke(); c.lineWidth = 6; rr(c, -410, -140, 820, 280, 24); c.stroke();
  say(c, big, 0, -40, 96, { fill: col, max: 780 }); say(c, sub, 0, 70, 44, { fill: OUT, lw: 0, max: 760 }); c.restore();
  if (t > 1.3) { const p = 0.5 + 0.5 * Math.sin(t * 6); say(c, 'PRESS SPACE / CLICK', 800, 800, 38 + p * 4, { fill: '#fff' }); }
}
/** Confetti bits, kept on g.bits = [] and moved by sparks(). */
export function burst(g, x, y, n, cols) { for (let i = 0; i < n; i++) { const a = g.rng() * Math.PI * 2, v = 200 + g.rng() * 500; g.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 300, t: 0, life: 0.8 + g.rng() * 0.6, col: cols[i % cols.length], r: g.rng() * 6 }); } }
export function sparks(g, dt) { for (const b of g.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 1400 * dt; b.r += dt * 8; } g.bits = g.bits.filter((b) => b.t < b.life); }
export function drawBits(c, g) { for (const b of g.bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.col; c.fillRect(-8, -4, 16, 8); c.restore(); } }
/** Floating score words, kept on g.pops = []. */
export function pop(g, s, x, y, col, size) { g.pops.push({ s, x, y, t: 0, col: col || '#ffd42e', size: size || 46 }); }
export function drawPops(c, g) { for (const p of g.pops) { const k = backOut(p.t / 0.2); c.globalAlpha = Math.max(0, Math.min(1, (1.1 - p.t) * 3)); say(c, p.s, p.x, p.y - p.t * 90, p.size * k, { fill: p.col }); c.globalAlpha = 1; } }
export function agePops(g, dt) { for (const p of g.pops) p.t += dt; g.pops = g.pops.filter((p) => p.t < 1.1); }
