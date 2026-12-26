// PAPER TOWN's flat layer (MAX-126, MAX-155; the 2D street itself was deleted in MAX-189): the HUD over the town (where you are, difficulty,
// stars, LIST, the card of the shift in question, upgrades, BACK and FRESH RUN), and the small pictures the town and the TASTE TRIAL share:
// a friend from the waist up (bust), the produce crate somebody new peeks out of, and how big full figures stand (FIG_K, figMood).
import * as Wk from './walk.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { BACK, C, OUT, WORLDS, TAU, txt, rr, panel, at, star, icon, dish, button } = K;
const P = MAX.progress;
const recipesOf = (wid) => Object.values(MAX.RECIPES || {}).filter((r) => r.world === wid);
const bossName = (w) => ((MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[WORLDS[w].id]) || {}).name || '???';
/** How big the cast's full-body figures stand in the street, next to the friends in crates (MAX-072). */
export const FIG_K = 1.15;
/** A portrait mood as a figure's 0..1 mood: smug is her half-lidded pout, angry steams, the rest smile and wave. */
export const figMood = (m) => (m === 'angry' ? 0.1 : m === 'smug' || m === 'sad' ? 0.5 : 1);
/** A friend from the waist up, small, drawn once per mood and outfit (a full portrait costs milliseconds). */
export function bust(c, who, mood, look) { c.translate(-120, -220); K.cached(c, 'ow/p/' + who + '/' + mood + '/' + (look || ''), 240, 230, (g) => { g.translate(120, 220); g.scale(0.2, 0.2); MAX.vn.person(g, who, { t: 2, mood, talk: 0, look }); }); }
/** Everybody in the street pops out of a produce crate. inside() draws whoever is in it. */
export function crate(c, inside) {
  inside(); c.beginPath(); c.roundRect(-40, -42, 80, 42, 6); c.fillStyle = '#d99a5b'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(-40, -21); c.lineTo(40, -21); c.lineWidth = 3; c.stroke(); rr(c, -22, -36, 44, 12, 4, '#fff6e0', 2.5); c.fillStyle = C.pink; c.beginPath(); c.arc(-12, -30, 4, 0, TAU); c.arc(0, -30, 4, 0, TAU); c.arc(12, -30, 4, 0, TAU); c.fill();
}
/** The card at the bottom: whatever plate Max is on, or the mouse is over, or else the next shift. */
function infoCard(c, q) {
  const best = P.best(q.w, q.s), rs = recipesOf(WORLDS[q.w].id), ok = P.unlocked(q.w, q.s);
  const name = q.s === 2 ? 'BOSS: ' + bossName(q.w) : WORLDS[q.w].name + ' - Shift ' + (q.s + 1), note = !ok ? 'Locked' : best ? 'Best ' + best.toLocaleString() : 'Not cleared yet';
  // one low strip, so the 3D town has room to breathe (MAX-155)
  panel(c, 30, 829, 620, 50, C.cream, { r: 18, drop: 4 }); txt(c, name, 48, 845, 19, { align: 'left', max: 300, fill: C.yellow }); txt(c, note, 48, 867, 14, { align: 'left', body: true, max: 300 });
  rs.slice(0, 6).forEach((r, i) => { const x = 372 + i * 46; if (MAX.save.get('cook')[r.id]) dish(c, r.id, x, 854, 34); else shadow(c, r.id, x, 854, 32); });
}
function shadow(c, id, x, y, z = 60) { c.save(); c.globalAlpha *= 0.35; dish(c, id, x, y, z); c.restore(); txt(c, '?', x, y, z * 0.4); }

/** Everything over the town that is not the town: where you are, difficulty, stars, LIST, the card of the shift in question, upgrades, BACK
 *  and FRESH RUN. hover: the shift under the mouse, or null. Slim (MAX-155, MAX-167), so the town has the screen; every button stays where
 *  the keys and the mouse expect it. where: the name of where you are. */
export function drawHud(c, S, hover, where) {
  const d = ui.data, n = S.next(), focusId = K.focus();
  const sel = Wk.standing(S.me) || hover || n; d.sel = { w: sel.w, s: sel.s };
  at(c, 800, 34, -0.02, 1, () => txt(c, where, 0, 0, 32, { fill: C.yellow, lw: 10, max: 600 })); K.diffButton(c, 124, 40, 210, 56, { size: 22 });
  const cr = P.crownCount(); if (cr) { icon(c, 'crown', 1270, 70, 52); txt(c, cr, 1304, 70, 34, { align: 'left', max: 60 }); } star(c, 1440, 70, 28, C.yellow); txt(c, P.total() + '/45', 1480, 70, 36, { align: 'left', max: 110 });
  button(c, 'list', 'LIST', 1470, 138, 150, 50, C.purple, { size: 24, fn: () => K.go('board') }); K.keycap(c, 'TAB', 1366, 138, 34);
  infoCard(c, sel);
  const run = MAX.save.get('run').upgrades, ups = [...new Set(run)].slice(0, 5);
  panel(c, 1150, 829, 236, 50, C.purple, { r: 18, drop: 4 }); txt(c, 'YOUR UPGRADES', 1268, 842, 13, { max: 210, fill: C.yellow });
  if (run.length) ups.forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 1188 + i * 40, 864, 24)); else txt(c, 'Clear shifts to earn some', 1268, 864, 14, { body: true, fill: '#fff', max: 210 });
  button(c, 'back', 'BACK', 1495, 834, 140, 36, C.pink, { size: 22, fn: BACK.map });
  button(c, 'newrun', d.sure ? 'SURE?' : 'FRESH RUN', 1495, 874, 140, 32, C.orange, { size: 18, disabled: !run.length, fn: () => { if (!d.sure) { d.sure = 1; return; } d.sure = 0; P.newRun(); K.toast('FRESH RUN', 'Stars kept, upgrades reset'); } }); if (focusId !== 'newrun') d.sure = 0;
}
