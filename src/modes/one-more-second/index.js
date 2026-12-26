// ONE MORE SECOND: a duel with Encora over one egg with two yolks. A self-contained mode with its own canvas; nothing else in the game runs under it.
//   const duel = MAX.modes.oneMoreSecond.start({ sauce, nerve, seed, top, once, music, done, leave });
// top: her steps of sauce (5); once: one duel and out; music: the game's own music is playing, so the duel's band keeps quiet.
// done({ won, nerve, sauce, rounds }) is called at the end of every duel, and the player may then go again. leave() is called once, when the mode closes
// (Esc, the LEAVE button, B or Start on a pad, or duel.stop()). Without a browser, drive it by hand: newDuel, tick, press, button and draw all work on plain objects.
// src/ui/dare.js opens it from the title and the story. For tests: ?mode=oms. Also &sauce=0..5 &seed=1.
import { newDuel, tick, press, move, release, button, hold, letGo, HER } from './rules.js';
import { W, H, start as ink, poster, clock, blaze, counter, pan, loose, splats, edges, labels } from './stage.js';
import { bigWords, hint, hintMay, bubble, hud, countdown, text, LEAVE } from './words.js';
import { sound } from './sound.js';

/** One frame, in 1600x900 units. */
export function draw(c, g) {
  const { sin, cos } = Math, S = g.her.S, p = S.p, sh = g.shake, hd = g.her.head(); c.save(); c.translate(800 + sin(g.t * 83) * sh, 520 + cos(g.t * 97) * sh); c.scale(g.zoom, g.zoom); c.rotate(sin(g.t * 0.8) * 0.003 * g.sauceV + sin(g.t * 71) * sh * 0.0006); c.translate(-800, -520);
  poster(c, g); ink(c, g); clock(g); blaze(g); g.her.draw(c, { x: HER.x, y: HER.y, scale: HER.z, lw: 1.1, floor: 176, ghostX: 150 + S.peek * 120 });
  ink(c, g); counter(g); pan(g); loose(c, g, { x: HER.x + hd.x * HER.z, y: HER.y + (hd.y + 110 * hd.s) * HER.z }); for (const l of labels()) text(c, ...l); countdown(c, g); edges(c, g); bigWords(c, g); hint(c, g); if (g.bub2) bubble(c, g.bub2, p, g.t, hintMay(g)); if (g.bub) bubble(c, g.bub, p, g.t); splats(g);
  if (g.flash > 0) { c.globalAlpha = g.flash * 0.8; c.fillStyle = '#fffaf0'; c.fillRect(-80, -80, W + 160, H + 160); c.globalAlpha = 1; } c.restore(); ink(c, g); hud(c, g);
}
const STEP = 1 / 60;
export function start(o = {}) {
  const MAX = window.MAX || {}, g = newDuel(Object.assign({ hold: true }, o)), cv = document.createElement('canvas'), c = cv.getContext('2d', { alpha: false }), was = MAX.manual; let last = performance.now(), acc = 0, raf = 0, stopped = false, z = 1; g.leave = !!o.leave; MAX.manual = true; // the game below stands still
  cv.style.cssText = 'position:fixed;top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left);margin:auto;display:block;touch-action:none;z-index:5;cursor:pointer'; document.body.appendChild(cv);
  const size = () => { const a = MAX.view && MAX.view.room ? MAX.view.room() : { w: innerWidth, h: innerHeight }, s = Math.min(a.w / W, a.h / H) || 1, r = MAX.view ? MAX.view.scale(s) : s * Math.min(2, window.devicePixelRatio || 1); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; cv.width = Math.round(W * r); cv.height = Math.round(H * r); z = cv.width / W; } // capped like the game's canvas: src/app/view.js;
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, inLeave = (x, y) => g.leave && Math.abs(x - LEAVE.x) < LEAVE.w / 2 + 8 && Math.abs(y - LEAVE.y) < LEAVE.h / 2 + 8;
  const down = (e) => { e.stopPropagation(); if (inLeave(...at(e))) { duel.stop(); return; } try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ } move(g, ...at(e)); press(g, ...at(e)); }, mv = (e) => { e.stopPropagation(); move(g, ...at(e)); }, up = (e) => { e.stopPropagation(); release(g); };
  const key = (e) => { if (e.metaKey || e.ctrlKey) return; e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (g.holdMode) hold(g); else button(g); } if (e.code === 'Escape' && o.leave) duel.stop(); if (e.code === 'KeyM' && MAX.save) { const s = MAX.save.get('settings'); s.mute = !s.mute; MAX.save.commit(); if (MAX.ui && MAX.ui.applySettings) MAX.ui.applySettings(); sound.level(); } };
  const keyUp = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.stopImmediatePropagation(); letGo(g); } };
  // A, X and Y play; B and Start leave. Leaving waits until everything is let go, so that the menu behind does not take the same press.
  let held = false, going = false; const pad = () => { const P = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null, b = (i) => !!(P && P.buttons[i] && P.buttons[i].pressed), out = g.leave && (b(1) || b(9)), on = b(0) || b(2) || b(3) || (!g.leave && b(1)); if (out) going = true; if (on && !held) { if (g.holdMode) hold(g); else button(g); } if (!on && held && g.holdMode) letGo(g); held = on; if ((going || g.quit) && !on && !out) duel.stop(); };
  const paint = () => { c.setTransform(z, 0, 0, z, 0, 0); draw(c, g); }, run = (s) => { for (let i = Math.round(s / STEP); i > 0; i--) tick(g, STEP); };
  const frame = (now) => { if (stopped) return; raf = requestAnimationFrame(frame); if (duel.manual) return; pad(); if (stopped) return; acc += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; while (acc >= STEP) { tick(g, STEP); acc -= STEP; } paint(); };
  const duel = { g, canvas: cv, run, paint, manual: false, stop() { if (stopped) return; stopped = true; cancelAnimationFrame(raf); cv.remove(); removeEventListener('resize', size); removeEventListener('keydown', key, true); removeEventListener('keyup', keyUp, true); MAX.manual = was; sound.stop(); if (o.leave) o.leave(); } };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); addEventListener('resize', size); addEventListener('keydown', key, true); addEventListener('keyup', keyUp, true); size(); raf = requestAnimationFrame(frame); return duel;
}
export const oneMoreSecond = { start, newDuel, tick, press, move, release, button, hold, letGo, draw };
if (typeof window !== 'undefined' && window.MAX) {
  (window.MAX.modes = window.MAX.modes || {}).oneMoreSecond = oneMoreSecond; let q = null; try { q = new URLSearchParams(window.location.search); } catch (e) { /* no address in tests */ }
  if (q && q.get('mode') === 'oms' && typeof document !== 'undefined' && document.body) window.MAX.modes.running = start({ sauce: +(q.get('sauce') || 0), seed: +(q.get('seed') || 0) || 1 + Math.floor(Date.now() % 1e6) });
}
