// MAX CHRISTMAS (MAX-141): the season, laid over the game while MAX.season.on (src/core/season.js): from 20 December to 2 January, or ?xmas=1.
//   snow on the splash and the title (ui.js and splash.js call MAX.xmas.snow), a Santa hat on every live portrait and round face, festive barks mixed
//   into the story's, two props for the stage, and a present on the title that opens one short holiday scene with Encora (skippable like any scene).
// Nothing here touches the simulation: it draws, it talks, and it remembers that the present was opened in its own small localStorage entry.
import { season } from '../../core/season.js';
import { BARKS, SCENE, sceneLines } from '../../content/xmas.js';
import { hatOn, santaHat } from './hat.js';
import { back, front, bank } from './snow.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { OUT, C, at, txt, reduced } = K, art = MAX.art;
const SEEN = 'max-cooking-xmas';

// ---- Santa hats: every live portrait that knows where its head is gets one on top ----------------------------------------------------
const wrapped = new Set();
function hatAll() {
  const P = art.portrait || {};
  for (const who of Object.keys(P)) {
    const f = P[who]; if (!f || !f.live || typeof f.head !== 'function' || wrapped.has(f)) continue;
    const w = function (c, o) { f(c, o); if (!season.on || (o && o.hat === false)) return; const h = f.head(); if (h) hatOn(c, who, h, reduced() ? 0 : (o && o.t) || 0); };
    w.live = true; w.head = f.head; w.plain = f; wrapped.add(w); P[who] = w;
  }
}
hatAll();
/** The round faces (barks, friends): a little hat on the rim, outside the circle, so it is never cut off. */
function hatFaces() {
  const V = MAX.vn; if (!V || !V.face || V.face.xmas) return; const f = V.face;
  V.face = function (c, who, x, y, r, o) { f(c, who, x, y, r, o); if (!season.on || !art.portrait || !art.portrait[who]) return; c.save(); c.translate(x + r * 0.1, y - r * 0.68); c.rotate(0.22); c.scale(r / 215, r / 215); santaHat(c, reduced() ? 0 : Math.sin(ui.t * 2.1)); c.restore(); };
  V.face.xmas = true;
}
hatFaces();

// ---- Barks: the festive lines join the story's while the season is on, and leave when it is not ----------------------------------
const added = [];
function barks(on) {
  const B = MAX.STORY && MAX.STORY.barks; if (!B) return;
  for (const [list, s] of added.splice(0)) { const i = list.indexOf(s); if (i >= 0) list.splice(i, 1); }
  if (!on) return;
  for (const who of Object.keys(BARKS)) {
    if (!B[who]) continue; // only people who already talk in the kitchen
    for (const ev of Object.keys(BARKS[who])) { const list = B[who][ev] || (B[who][ev] = []); for (const s of BARKS[who][ev]) if (!list.includes(s)) { list.push(s); added.push([list, s]); } }
  }
}

// ---- Props for the stage: [show:xmas_present] and [show:xmas_goose] ----------------------------------------------------------------
function present(c, t, tag = true) {
  c.save(); c.lineJoin = 'round'; c.rotate(Math.sin(t * 2.4) * 0.05);
  const box = (x, y, w, h, col) => { c.beginPath(); c.roundRect(x, y, w, h, 10); c.fillStyle = col; c.fill(); c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); };
  box(-120, -40, 240, 170, '#21a35a'); c.fillStyle = '#17803f'; c.fillRect(30, -36, 86, 162);
  box(-136, -86, 272, 58, '#2fc46c');
  for (const [x, y, w, h] of [[-20, -86, 40, 216]]) box(x, y, w, h, C.yellow);
  // the bow
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(0, -88); c.bezierCurveTo(30, -150, 100, -150, 82, -104); c.bezierCurveTo(70, -84, 30, -86, 0, -88); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.restore(); }
  c.beginPath(); c.arc(0, -90, 20, 0, Math.PI * 2); c.fillStyle = C.orange; c.fill(); c.stroke();
  // the tag
  if (tag) at(c, 118, 40, 0.22, 1, () => { c.beginPath(); c.roundRect(-8, -30, 104, 60, 12); c.fillStyle = '#fff6e8'; c.fill(); c.lineWidth = 7; c.stroke(); txt(c, 'x2', 44, 2, 40, { fill: C.pink, lw: 8, max: 90 }); });
  c.restore();
}
function goose(c, t) {
  for (const [x, s] of [[-110, 1], [110, -1]]) at(c, x, 20, 0, 1, () => { c.scale(1.7 * s, 1.7); art.prop.goose(c, { t: t + (s > 0 ? 0 : 1.3), honk: Math.max(0, Math.sin(t * 8 + s)) }); c.translate(30, -50); c.rotate(-0.25); c.scale(0.12, 0.12); santaHat(c, Math.sin(t * 3)); });
}
function props() {
  const P = MAX.vn && MAX.vn.PROPS; if (!P) return;
  P.xmas_present = (c) => present(c, reduced() ? 0 : ui.t);
  P.xmas_goose = (c) => goose(c, reduced() ? 0 : ui.t);
}
props();

// ---- The holiday scene: a present on the title opens it; it wiggles until it has been opened once this season -------------------
// It never starts by itself: whoever drives the title (players, tools, the attract mode) is never interrupted. ?xmas=again plays it on load, for a look.
const seen = () => { try { return localStorage.getItem(SEEN) === season.key; } catch (e) { return false; } };
const mark = () => { try { localStorage.setItem(SEEN, season.key); } catch (e) { /* private window: the present keeps wiggling, that is all */ } };
let played = false;
function due() { return season.on && season.again && !played && !MAX.headless && !ui.demo && !!MAX.vn && !MAX.vn.active && ui.screen === 'title' && !K.wiping() && ui.age > 1.1 && !(MAX.splash && MAX.splash.active); }
function scene() {
  if (!MAX.vn || MAX.vn.active) return; played = true; mark();
  K.go(null, null, () => MAX.vn.play(sceneLines(), { key: SCENE.key, bg: 'diner', tone: 'night', place: SCENE.place, title: SCENE.title, weather: (c) => back(c, reduced() ? 0 : ui.t, 0.9) }));
}

// ---- Snow ------------------------------------------------------------------------------------------------------------------------
/** layer: 'back' (behind everything), 'bank' (a drift for the chefs to stand in), 'front' (a few big flakes over the menu). */
function snow(c, layer, t) {
  if (!season.on) return; const tt = reduced() ? 0 : t == null ? ui.t : t;
  if (layer === 'back') back(c, tt, 1); else if (layer === 'front') front(c, tt, 1); else if (layer === 'bank') bank(c);
}
/** The present on the title: MERRY MAX-MAS, and a box that opens the holiday scene. A button like the others (mouse, keys, pad). */
const STICKER = { w: 400, h: 96 };
function sticker(c, x, y) {
  if (!season.on) return; const t = reduced() ? 0 : ui.t, fresh = !seen(), s = K.hit('xmas', x - STICKER.w / 2, y - STICKER.h / 2, STICKER.w, STICKER.h + 30, { fn: scene }), on = K.focus() === 'xmas';
  const wig = fresh && !reduced() ? Math.sin(t * 9) * 0.08 * Math.max(0, Math.sin(t * 1.7)) : 0;
  at(c, x, y, -0.06 + Math.sin(t * 2) * 0.02 + s.f * 0.02, Math.max(0.01, K.backOut((ui.age - 0.6) / 0.4)) * (1 + K.beat() * 0.03 + s.f * 0.07 - s.p * 0.06), () => {
    c.beginPath(); c.roundRect(-128, -38, 340, 76, 38); c.fillStyle = OUT; c.fill(); c.beginPath(); c.roundRect(-124, -44, 332, 76, 34); c.fillStyle = on ? C.yellow : '#e8283c'; c.fill();
    c.lineWidth = 5; c.strokeStyle = on ? OUT : '#fff'; c.setLineDash([14, 11]); c.lineDashOffset = -t * 20; c.stroke(); c.setLineDash([]);
    txt(c, 'MERRY MAX-MAS!', 52, -6, 36, { fill: on ? OUT : '#fff', lw: on ? 0 : 9, max: 270 });
    at(c, -168, 8, wig - 0.12, 0.42, () => present(c, t, false));
    at(c, 60, 54, 0.03, 1, () => txt(c, fresh ? 'A PRESENT! OPEN ME!' : 'OPEN IT AGAIN!', 0, 0, 22, { fill: C.yellow, lw: 7, max: 290 }));
  });
}

function update() { if (due()) scene(); }
season.watch((s) => barks(s.on));
MAX.xmas = { get on() { return season.on; }, snow, sticker, update, hatAll, scene, hat: santaHat, hatAt: (c, who, h, t) => hatOn(c, who, h, reduced() ? 0 : t || 0) };
