// FIVE STOVE STREET (MAX-126), the drawing: the 2D street on a canvas. Everything it shows and every action it offers comes from the model
// (src/ui/overworld/index.js, MAX.overworld.model); nothing here changes the street's state except through those actions. A 3D renderer
// (MAX-142) replaces this file by setting MAX.overworld.renderer = (c, model) => { ... }, and keeps the hit areas for mouse and touch.
import * as Wk from './walk.js';
import { ground, clouds, kitchen, stop, signpost, bubble, helpArrow } from './art.js';
import * as Xmas from './xmas.js'; // MAX CHRISTMAS on the 2D street (MAX-164): draws nothing out of season

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { BACK, C, OUT, WORLDS, TAU, txt, rr, panel, at, star, icon, dish, button, hit, backOut, clamp, reduced } = K;
const P = MAX.progress;
const recipesOf = (wid) => Object.values(MAX.RECIPES || {}).filter((r) => r.world === wid);
const bossName = (w) => ((MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[WORLDS[w].id]) || {}).name || '???';
let S = null; // the model, for this frame
/** Who walks the street: the chefs the players picked (MAX-085), else Max and his partner. */
const chef = (i) => (MAX.chefPick ? MAX.chefPick.ids()[i] : i);
// ================= DRAW =================
function drawMax(c, t) {
  const auto = !!S.me.auto, k = S.hop ? S.hop.t / 0.3 : 0, lean = auto ? Math.sign(S.me.vx) * 0.18 : 0, jump = S.hop ? Math.sin(Math.min(1, k) * Math.PI) * 60 : 0, sq = S.hop ? 1 + Math.sin(k * Math.PI * 2) * 0.12 : 1;
  for (const p of S.puffs) { c.globalAlpha = 0.6 * (1 - p.t / 0.5); c.beginPath(); c.arc(p.x, p.y - p.t * 20, p.r * (1 + p.t * 2), 0, TAU); c.fillStyle = '#fff6e0'; c.fill(); } c.globalAlpha = 1;
  at(c, S.me.x, S.me.y, 0, 1, () => {
    c.beginPath(); c.ellipse(0, 0, 26 * (1 - jump / 200), 11, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.3)'; c.fill();
    c.translate(0, -jump); c.rotate(lean + (S.nope ? Math.sin(S.nope * 40) * 0.12 : 0)); c.scale(0.86 / sq, 0.86 * sq);
    if (auto && !reduced()) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = -30 - i * 26, x0 = -Math.sign(S.me.vx || 1) * (50 + i * 10); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 - Math.sign(S.me.vx || 1) * 40, y); c.stroke(); } }
    MAX.drawChef(c, chef(0), { t, id: chef(0), dir: S.me.dir, walk: S.me.moving ? S.me.walk * (auto ? 1.6 : 1) : 0, carry: false, act: 0, dash: auto, max: false, sad: false });
    Xmas.chefHat(c, S.me.dir, t);
    if ((S.me.idle || 0) > S.IDLE && !S.hop) pancake(c, S.me.idle - S.IDLE);
  });
}
/** Left alone, Max gets out a pan and flips a pancake. Higher. HIGHER. */
function pancake(c, t) {
  const n = Math.floor(t / 1.1), k = (t % 1.1) / 1.1, h = 70 + (n % 4) * 70, y = -78 - Math.sin(k * Math.PI) * h, spin = k * Math.PI * 2 * (1 + (n % 4));
  c.save(); c.translate(26, -70); c.beginPath(); c.moveTo(-6, 4); c.lineTo(-30, 16); c.lineWidth = 9; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#8a5a3a'; c.stroke();
  c.beginPath(); c.ellipse(14, 0, 26, 9, 0, 0, TAU); c.fillStyle = '#4a4a5a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.restore();
  c.save(); c.translate(40, y); c.scale(1, Math.cos(spin) * 0.9 + 0.1 * Math.sign(Math.cos(spin) || 1)); c.beginPath(); c.ellipse(0, 0, 26, 9, 0, 0, TAU); c.fillStyle = '#f2b75b'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.restore();
  if (n % 4 === 3 && k > 0.4 && k < 0.6) txt(c, 'HIGHER!', 40, y - 40, 26, { fill: C.yellow, lw: 7 });
}
function drawBuddy(c, t) { at(c, S.buddy.x, S.buddy.y, 0, 1, () => { c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.3)'; c.fill(); c.scale(0.8, 0.8); MAX.drawChef(c, chef(1), { t: t + 1, id: chef(1), dir: S.buddy.dir, walk: S.buddy.moving ? S.buddy.walk : 0, carry: false, act: 0, dash: false, max: false, sad: false }); Xmas.chefHat(c, S.buddy.dir, t + 1); }); }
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
function drawStroller(c, p, t) {
  at(c, p.x, p.y, 0, 0.72, () => {
    c.beginPath(); c.ellipse(0, 0, 34, 12, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.28)'; c.fill();
    const bounce = p.stop > 0 || reduced() ? 0 : -Math.abs(Math.sin(p.walk)) * 8; c.translate(0, bounce); c.rotate(p.stop > 0 || reduced() ? 0 : Math.sin(p.walk) * 0.06); if (p.dir < 0) c.scale(-1, 1);
    MAX.drawCustomer(c, p.kind, { t: t + p.x, mood: 1, eat: 0, angry: false });
  });
  if (p.said != null && p.line) bubble(c, p.line, p.x, p.y - 100, 21, { max: 440, k: backOut(p.said / 0.25) });
}
function drawPerson(c, p, t) {
  if (p.stroller) return drawStroller(c, p, t);
  at(c, p.x, p.y, 0, 1, () => {
    c.beginPath(); c.ellipse(0, 0, 40, 14, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.3)'; c.fill();
    const bob = reduced() ? 0 : Math.abs(Math.sin(t * 3 + p.x)) * -6;
    if (p.shade) { // somebody new: only two eyes in the dark of a crate
      crate(c, () => { c.fillStyle = '#2b1030'; c.beginPath(); c.ellipse(0, -44, 30, 16, 0, 0, TAU); c.fill(); const blink = Math.sin(t * 2.3) > 0.95 ? 0.15 : 1; for (const x of [-11, 11]) { c.beginPath(); c.ellipse(x, -48, 6, 7 * blink, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); } });
    } else { const talk = p.said != null && p.said < 1.4 && !reduced() ? Math.abs(Math.sin(t * 18)) * 0.05 : 0;
      if (MAX.art.figure && MAX.art.figure[p.who]) at(c, 0, 0, 0, FIG_K, () => { c.scale(1 - talk, 1 + talk); MAX.drawFigure(c, p.who, { t: t + p.x, mood: figMood(p.mood), look: p.look, hat: true }); }); // the whole of her (MAX-072)
      else crate(c, () => at(c, 0, -30 + bob, 0, 1, () => { c.scale(1 - talk, 1 + talk); bust(c, p.who, p.mood || 'happy', p.look); })); }
    if (p.badge) { const k = reduced() ? 1 : 1 + Math.sin(t * 6) * 0.1; at(c, 40, p.shade ? -80 : -150, 0, k, () => { c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fillStyle = p.badgeCol || C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, p.badge, 0, 1, 24, { fill: OUT, lw: 0 }); }); }
  });
  const near = Math.hypot(p.x - S.me.x, (p.y - S.me.y) * 1.6) < 150;
  if (p.said != null && p.line) bubble(c, p.line, p.x, p.y - 160, 22, { max: 460, k: backOut(p.said / 0.25) });
  else if (p.say && (near || p.block)) bubble(c, p.say, p.x, p.y - 168, 20, { max: 380 });
}

/** The card at the bottom: whatever plate Max is on, or the mouse is over, or else the next shift. */
function infoCard(c, q, slim) {
  const best = P.best(q.w, q.s), rs = recipesOf(WORLDS[q.w].id), ok = P.unlocked(q.w, q.s);
  const name = q.s === 2 ? 'BOSS: ' + bossName(q.w) : WORLDS[q.w].name + ' - Shift ' + (q.s + 1), note = !ok ? 'Locked' : best ? 'Best ' + best.toLocaleString() : 'Not cleared yet';
  if (slim) { // PAPER TOWN (MAX-155): one low strip, so the 3D town has room to breathe
    panel(c, 30, 829, 620, 50, C.cream, { r: 18, drop: 4 }); txt(c, name, 48, 845, 19, { align: 'left', max: 300, fill: C.yellow }); txt(c, note, 48, 867, 14, { align: 'left', body: true, max: 300 });
    rs.slice(0, 6).forEach((r, i) => { const x = 372 + i * 46; if (MAX.save.get('cook')[r.id]) dish(c, r.id, x, 854, 34); else shadow(c, r.id, x, 854, 32); });
    return;
  }
  panel(c, 30, 770, 760, 118, C.cream, { r: 26, drop: 7 });
  txt(c, name, 60, 806, 30, { align: 'left', max: 470, fill: C.yellow });
  txt(c, note, 760, 806, 22, { align: 'right', body: true, max: 220 });
  rs.slice(0, 6).forEach((r, i) => { const x = 92 + i * 116; if (MAX.save.get('cook')[r.id]) dish(c, r.id, x, 852, 64); else shadow(c, r.id, x, 852); });
}
function shadow(c, id, x, y, z = 60) { c.save(); c.globalAlpha *= 0.35; dish(c, id, x, y, z); c.restore(); txt(c, '?', x, y, z * 0.4); }

/** The key prompt: what ENTER does right now, drawn at screen point (x, y). */
export function prompt(c, model, t, x, y) {
  S = model; const p = Wk.standing(S.me), n = S.next(), here = p && p === n, ask = S.crowd.find((q) => q.block), s = p ? (S.open(p) ? 'COOK ' + S.label(p.w, p.s) : 'LOCKED') : 'GO TO ' + S.label(n.w, n.s);
  at(c, clamp(x, 130, 1300), y + (reduced() ? 0 : Math.sin(t * 4) * 3), 0, 1, () => {
    if (S.me.auto && S.me.auto.why) { txt(c, 'ENTER: skip', 0, 0, 22, { fill: '#fff', lw: 6 }); return; } // on a walk to a spot, ENTER still goes to the next shift
    const w = K.keycap(c, 'ENTER', -70, 0, 40); txt(c, s, -70 + w / 2 + 10, 0, 26, { align: 'left', fill: here || !p ? C.yellow : '#fff', lw: 7, max: 300 });
    if (ask) { K.keycap(c, 'E', -70, 40, 32); txt(c, 'SAY HI', -46, 40, 22, { align: 'left', fill: '#fff', lw: 6, max: 200 }); } // a friend with a question: E, never ENTER (MAX-168)
  });
}
const hints = (c, t) => prompt(c, S, t, S.me.x, S.me.y - 128);

/** The whole street, in 2D. S: the street's state and actions (MAX.overworld.model). */
export function drawStreet(c, model) {
  S = model; const t = ui.t;
  const d = ui.data, n = S.next(), focusId = K.focus();
  ground(c); clouds(c, reduced() ? 0 : t); Xmas.tree(c, t); Xmas.ground(c);
  hit('ground', 0, 440, 1600, 320, { fn: () => { const m = K.mouse(); S.go({ x: clamp(m.x, Wk.BOX.x0, Wk.BOX.x1), y: clamp(m.y, Wk.BOX.y0, Wk.BOX.y1) }, null); } });
  for (let w = 0; w < 5; w++) kitchen(c, w, P.unlocked(w, 0), t);
  Xmas.lights(c, t);
  // the plates
  let hover = null;
  for (const p of Wk.STOPS) {
    const id = 'st' + p.w + p.s; hit(id, p.x - 48, p.y - 34, 96, 74, { fn: () => S.goStop(p) }); if (focusId === id) hover = p;
    stop(c, p, { open: S.open(p), next: p === n, on: Wk.standing(S.me) === p || hover === p, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s), t });
  }
  // the signpost in the park, beside where Max came out, always pointing at the next shift; a click on it is the auto-walk
  if (S.sign) hit('sign', S.sign.x - 90, S.sign.y - 110, 180, 110, { fn: S.goNext });
  // (drawn with everybody, by depth: it stands at the front of the park, so strollers pass behind it, MAX-146)
  const sign = S.sign ? [{ y: S.sign.y, f: () => signpost(c, S.sign.x, S.sign.y, S.label(n.w, n.s), n.x >= S.sign.x, t, focusId === 'sign') }] : [];
  // everybody, back to front
  const all = S.crowd.map((p) => ({ y: p.y, f: () => drawPerson(c, p, t) })).concat([{ y: S.me.y, f: () => drawMax(c, t) }], S.two() && S.buddy.x ? [{ y: S.buddy.y, f: () => drawBuddy(c, t) }] : [], sign).sort((a, b) => a.y - b.y);
  for (const p of S.crowd) hit('p_' + p.id, p.x - 50, p.y - (p.stroller ? 100 : 150), 100, p.stroller ? 110 : 160, { fn: () => S.goPerson(p) });
  for (const o of all) o.f();
  Xmas.falling(c, t);
  if (!S.hop) helpArrow(c, n.x, n.y - (n.s === 2 ? 96 : 46), t, P.total() < 45 && n.s < 2 ? 'NEXT' : ''); // always the next shift: a friend with a question stands beside it (MAX-168)
  if (!S.hop && !K.wiping()) hints(c, t);
  drawHud(c, model, hover);
};
/** Everything that is not the street itself: title, difficulty, stars, LIST, the card of the plate in question, upgrades, BACK and FRESH RUN.
 *  hover: the plate under the mouse, or null. Shared by every renderer, so the buttons are always in the same place. */
export function drawHud(c, model, hover, slim) {
  S = model; const d = ui.data, n = S.next(), focusId = K.focus();
  const sel = Wk.standing(S.me) || hover || n; d.sel = { w: sel.w, s: sel.s };
  // slim (PAPER TOWN, MAX-155): the name of where you are as a small tag instead of the big heading, a smaller difficulty button and low
  // strips at the bottom. Every button stays where the keys and the mouse expect it. MAX-167: slimmer still, so the town has the screen.
  if (slim) { at(c, 800, 34, -0.02, 1, () => txt(c, slim, 0, 0, 32, { fill: C.yellow, lw: 10, max: 600 })); K.diffButton(c, 124, 40, 210, 56, { size: 22 }); }
  else { K.heading(c, 'FIVE STOVE STREET'); K.diffButton(c, 190, 74, 320, 96); }
  const cr = P.crownCount(); if (cr) { icon(c, 'crown', 1270, 70, 52); txt(c, cr, 1304, 70, 34, { align: 'left', max: 60 }); } star(c, 1440, 70, 28, C.yellow); txt(c, P.total() + '/45', 1480, 70, 36, { align: 'left', max: 110 });
  button(c, 'list', 'LIST', 1470, 138, 150, 50, C.purple, { size: 24, fn: () => K.go('board') }); K.keycap(c, 'TAB', 1366, 138, 34);
  // bottom: the card, the upgrades, back
  infoCard(c, sel, !!slim);
  const run = MAX.save.get('run').upgrades, ups = [...new Set(run)].slice(0, 5);
  if (slim) {
    panel(c, 1150, 829, 236, 50, C.purple, { r: 18, drop: 4 }); txt(c, 'YOUR UPGRADES', 1268, 842, 13, { max: 210, fill: C.yellow });
    if (run.length) ups.forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 1188 + i * 40, 864, 24)); else txt(c, 'Clear shifts to earn some', 1268, 864, 14, { body: true, fill: '#fff', max: 210 });
  } else {
    panel(c, 1120, 770, 280, 118, C.purple, { r: 24, drop: 7 }); txt(c, 'YOUR UPGRADES', 1260, 796, 20, { max: 250, fill: C.yellow });
    if (run.length) ups.forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 1162 + i * 49, 848, 42)); else txt(c, 'Clear shifts to earn some', 1260, 846, 20, { body: true, fill: '#fff', max: 250 });
  }
  button(c, 'back', 'BACK', 1495, slim ? 834 : 796, slim ? 140 : 160, slim ? 36 : 56, C.pink, { size: slim ? 22 : undefined, fn: BACK.map });
  button(c, 'newrun', d.sure ? 'SURE?' : 'FRESH RUN', 1495, slim ? 874 : 858, slim ? 140 : 160, slim ? 32 : 52, C.orange, { size: slim ? 18 : undefined, disabled: !run.length, fn: () => { if (!d.sure) { d.sure = 1; return; } d.sure = 0; P.newRun(); K.toast('FRESH RUN', 'Stars kept, upgrades reset'); } }); if (focusId !== 'newrun') d.sure = 0;
};
