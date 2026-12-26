// THE TOWN MAP (MAX-181). In PAPER TOWN the street is for wandering; the quick way to a shift is the map. M (or the MAP button, or the pad's
// SELECT; never ENTER, which is the town's interact button, MAX-198) lays the street out flat in its 2D art: the five kitchens and their fifteen shifts with
// stars, where you are, and the next shift already picked, so M then ENTER is the fast path. Arrows (or a mouse, a tap) pick another;
// ENTER, a click or a tap cooks it. A locked one says what opens it. Esc, M or BACK go back to exactly where you stood.
// A friend waiting with a question is never skipped: picking the next shift hears her out first.
import * as Wk from './walk.js';
import { ground, kitchen, stop, helpArrow } from './flat.js';
import { PT, mapSpot } from './paper.js'; // (paper.js opens the map through MAX.townmap, so it never imports this file)

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { SCREENS, BACK, KEYS_OF, C, OUT, TAU, WORLDS, txt, rr, at, hit, button, panel, clamp, reduced, sfx } = K;
const P = MAX.progress;
// left to right as they lie on the street: each kitchen's first plate, its door (the boss), its second plate
const ORDER = Wk.STOPS.map((p, i) => i).sort((a, b) => Wk.STOPS[a].x - Wk.STOPS[b].x || Wk.STOPS[a].s - Wk.STOPS[b].s);
let M = null, lastMouse = ''; // M: { S, sel (an index into Wk.STOPS) }

/** Opens the map over the street (or a room). S: the street's model. */
export function openMap(S) { if (K.wiping() || S.hop) return; M = { S, sel: Wk.STOPS.indexOf(S.next()) }; const mm = K.mouse(); lastMouse = Math.round(mm.x) + ',' + Math.round(mm.y); sfx('ui_ok'); ui.show('townmap'); }
/** Back to where you stood: the same room or the same spot on the street (not a fresh visit). */
function close() { if (!M) return; M = null; PT.stay = true; sfx('ui_back'); ui.show('map'); }
const label = (p) => (p.s === 2 ? 'BOSS ' + (p.w + 1) : p.w + 1 + '-' + (p.s + 1));
const why = (p) => (p.s ? 'Clear shift ' + label(Wk.stopAt(p.w, p.s - 1)) + ' first' : 'Feed the boss of world ' + p.w + ' first');
function pick(i) { if (!M || i === M.sel || i < 0 || i >= Wk.STOPS.length) return; M.sel = i; sfx('ui_move'); }
function cook(i) {
  if (!M) return; const S = M.S, p = Wk.STOPS[i];
  if (!S.open(p)) { sfx('ui_back'); K.toast('NOT YET!', why(p)); return; }
  const ask = S.crowd.find((q) => q.block);
  if (ask && p === S.next()) { close(); S.talk(ask); return; } // she asks on the way to the next shift, as she always has (MAX-168)
  M = null; sfx('ui_ok'); K.play({ world: p.w, shift: p.s });
}
// arrows: along the street, or up and down to the same shift of the next kitchen
function step(dx, dw) {
  if (!M) return; const cur = M.sel;
  if (dx) { const k = ORDER.indexOf(cur), n = clamp(k + dx, 0, ORDER.length - 1); pick(ORDER[n]); return; }
  const p = Wk.STOPS[cur], w = clamp(p.w + dw, 0, 4); pick(w * 3 + p.s);
}

SCREENS.townmap = (c) => {
  if (!M) { ui.show('map'); return; }
  const S = M.S, t = ui.t, n = S.next(), sel = Wk.STOPS[M.sel], focusId = K.focus();
  ground(c);
  for (let w = 0; w < 5; w++) {
    kitchen(c, w, P.unlocked(w, 0), t);
    const nm = WORLDS[w].name.toUpperCase(); rr(c, Wk.KX[w] - 138, 612, 276, 40, 14, P.unlocked(w, 0) ? '#fff6e0' : '#b9a9c4', 4); txt(c, nm, Wk.KX[w], 633, 20, { fill: OUT, lw: 0, max: 256 });
  }
  let hover = null;
  Wk.STOPS.forEach((p, i) => {
    const id = 'tm' + i; hit(id, p.x - 48, p.y - 34, 96, 74, { fn: () => { pick(i); cook(i); } }); if (focusId === id) hover = i;
    if (i === M.sel) { const k = reduced() ? 0 : Math.sin(t * 6) * 4; c.beginPath(); c.ellipse(p.x, p.y, 62 + k, 30 + k / 2, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = C.yellow; c.stroke(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); }
    stop(c, p, { open: S.open(p), next: p === n, on: i === M.sel || i === hover, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s), t });
  });
  const mm = K.mouse(), mk = Math.round(mm.x) + ',' + Math.round(mm.y); if (mk !== lastMouse) { lastMouse = mk; if (hover != null && hover !== M.sel) M.sel = hover; } // a moving mouse picks what it points at; a resting one leaves the keys alone
  // where you are: in a room, at its door; on the street, where you stand
  const you = mapSpot(), yx = you.x, yy = you.y; // in a room, at its door; on the square, in front of the kitchen nearest you
  at(c, yx, yy - 70, 0, 1, () => { c.beginPath(); c.moveTo(0, 46); c.lineTo(-14, 22); c.lineTo(14, 22); c.closePath(); c.fillStyle = C.pink; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); rr(c, -52, -6, 104, 34, 12, C.pink, 4); txt(c, 'YOU', 0, 11, 20, { fill: '#fff', lw: 0 }); });
  helpArrow(c, n.x, n.y - (n.s === 2 ? 96 : 46), t, 'NEXT');
  // the title, and what ENTER will do
  panel(c, 520, 14, 560, 96, C.purple, { r: 24, drop: 5 }); txt(c, 'TOWN MAP', 800, 48, 40, { fill: '#fff', lw: 8 }); txt(c, 'FIVE STOVE STREET', 800, 84, 18, { fill: C.yellow, lw: 0 }); // tall enough for both lines inside the rim (MAX-193)
  const open = S.open(sel), ask = S.crowd.find((q) => q.block), first = ask && sel === n;
  panel(c, 430, 690, 740, 104, '#fff6e0', { r: 22, drop: 5 });
  txt(c, (sel.s === 2 ? 'BOSS' : 'SHIFT ' + label(sel)) + '  ' + WORLDS[sel.w].name.toUpperCase(), 690, 722, 26, { fill: OUT, lw: 0, max: 480 });
  txt(c, !open ? 'LOCKED: ' + why(sel) : first ? 'Somebody has a question first' : P.stars(sel.w, sel.s) ? P.stars(sel.w, sel.s) + ' of 3 stars so far' : 'Not cooked yet', 690, 760, 20, { fill: !open ? '#8d7b99' : first ? C.pink : '#6a5a78', lw: 0, max: 480 });
  button(c, 'tmgo', !open ? 'LOCKED' : first ? 'GO' : 'COOK', 1060, 742, 170, 76, open ? C.pink : C.grey, { size: 30, first: true, fn: () => cook(M.sel) });
  // the keys, and BACK
  let x = 300; const y = 850, cap = (k, s) => { const kw = Math.max(38, k.length * 15 + 16); K.keycap(c, k, x + kw / 2, y, 38); x += kw + 10; x += txt(c, s, x, y, 22, { align: 'left', fill: '#fff', lw: 6 }) + 30; };
  cap('◀ ▶', 'PICK'); cap('▲ ▼', 'KITCHEN'); cap('ENTER', 'COOK'); cap('M', 'BACK');
  button(c, 'tmback', 'BACK', 1495, 850, 150, 56, C.purple, { size: 24, fn: close });
};
KEYS_OF.townmap = (code) => {
  if (!M) return false;
  if (code === 'ArrowLeft' || code === 'KeyA') { step(-1, 0); return true; }
  if (code === 'ArrowRight' || code === 'KeyD') { step(1, 0); return true; }
  if (code === 'ArrowUp' || code === 'KeyW') { step(0, -1); return true; }
  if (code === 'ArrowDown' || code === 'KeyS') { step(0, 1); return true; }
  const d = /^Digit([1-5])$/.exec(code); if (d) { const w = +d[1] - 1, n = M.S.next(); pick(n.w === w ? Wk.STOPS.indexOf(n) : w * 3); return true; }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || code === 'KeyE') { cook(M.sel); return true; }
  if (code === 'KeyM' || code === 'Escape' || code === 'Backspace' || code === 'KeyQ') { close(); return true; }
  return false;
};
BACK.townmap = close;
MAX.townmap = { open: openMap, get sel() { return M ? M.sel : -1; }, get on() { return !!M; } };
