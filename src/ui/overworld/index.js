// FIVE STOVE STREET, the overworld (MAX-126). It is the map screen: Max walks between the five kitchens, and a plate on the pavement is a shift.
//   ENTER / SPACE / pad A: on a plate, cook it. Anywhere else: Max runs to the next shift by himself and it starts (press again: he is there).
//   Arrows / WASD / stick: walk. Mouse: click the ground to walk, a plate to go and cook it, a friend to go and talk. Esc: title. Tab: the old list.
// People who want something stand in the street (people(): the dare, the mini-games, a friend's word); walk into them to hear them out.
// Hooks: ui.js asks KEYS.map for keys; everything that other files draw on the map (the goal, the counter) still hangs on SCREENS.map.
import * as Wk from './walk.js';
import { ground, clouds, kitchen, stop, signpost, bubble, helpArrow } from './art.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { SCREENS, BACK, KEYS, C, OUT, WORLDS, TAU, txt, para, rr, panel, at, star, icon, dish, button, hit, backOut, clamp, reduced, sfx } = K;
const P = MAX.progress;
const recipesOf = (wid) => Object.values(MAX.RECIPES || {}).filter((r) => r.world === wid);
const bossName = (w) => ((MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[WORLDS[w].id]) || {}).name || '???';
const label = (w, s) => (s === 2 ? 'BOSS ' + (w + 1) : w + 1 + '-' + (s + 1));

// The old card list stays, one key away, for anybody who would rather pick from a list.
const list = SCREENS.map; BACK.board = () => K.go('map');
SCREENS.board = (c) => { const b = BACK.map; BACK.map = BACK.board; try { list(c); } finally { BACK.map = b; } }; // its BACK button comes back to the street

// ================= STATE =================
let me = null, sign = null, placed = -1, shifts = 0, lastT = 0, hop = null, nope = 0, idle = 0;
const puffs = []; // dust behind a running Max
MAX.on('shiftstart', () => { shifts++; });
/** A fresh visit after a shift puts Max beside the plate he just played; otherwise he stays where he was. */
function place() {
  const g = MAX.game; if (me && placed === shifts) return;
  me = Wk.walker(shifts > 0 && g && g.world != null && !g.endless && g.shift != null ? Wk.besideStop(g.world, g.shift) : Wk.spawn(P.next())); placed = shifts; hop = null;
  const n = next(); sign = { x: clamp(me.x + (n.x >= me.x ? 140 : -140), 110, 1490), y: 752 }; trail.length = 0; buddy.x = 0;
}
const next = () => { const n = P.next(); return Wk.stopAt(n.world, n.shift); };
const open = (p) => P.unlocked(p.w, p.s);

// ================= PEOPLE IN THE STREET =================
// Other files add people: MAX.overworld.people.push(() => person | null), person: { id, who, x, y, block, say, fn, mood, look }
// `block`: stands in the way of the auto-walk (a question that comes before the next shift). fn(): what walking into them does.
const askers = [];
let crowd = [];
function people() {
  const out = []; for (const f of askers) for (const p of [].concat(f() || [])) { const dir = p.x > 800 ? -1 : 1; for (let k = 0; k < 16 && out.some((q) => Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 60); k++) p.x += dir * 100; out.push(p); } // two in one place stand side by side
  return out.concat(strollers);
}
// Passers-by: customers out for a walk. They stroll the park, stop when bumped and say something.
const STROLL = ['Is this the line for the line?', 'I am not hungry. I am just here for the smell.', 'My doctor said less salt. I said less doctor.', 'Have you seen a goose? Asking for a goose.',
  'I tip in compliments. You look tremendous.', 'I came for one fry. I am staying for the rest of my life.', 'Is the volcano part of the menu? Asking with my mouth.', 'The rocket does a lunch special. In SPACE.',
  'I have been in this queue since Tuesday. Worth it.', 'Chef! Big fan. Medium fan. Fan.', 'They say the boss eats a table a day. I respect that.', 'Do not tell Nonna I had seconds somewhere else.'];
const strollers = [];
function stroll(dt) {
  const ids = Object.keys((MAX.art && MAX.art.customer) || {}); if (!ids.length) return;
  while (strollers.length < 3) { const i = strollers.length, dir = i % 2 ? -1 : 1; strollers.push({ id: 'walk' + i, kind: ids[(i * 7 + 3) % ids.length], x: 200 + i * 520, y: 700 + (i % 2) * 34, dir, r: 30, lines: STROLL, walk: Math.random() * 6, stop: 0, stroller: true }); }
  for (const p of strollers) {
    if (p.stop > 0) { p.stop -= dt; continue; }
    p.x += p.dir * 46 * dt; p.walk += dt * 6; if (p.x > 1540 || p.x < 60) { p.dir *= -1; if (Math.random() < 0.5) p.kind = ids[Math.floor(Math.random() * ids.length)]; }
    if (Math.hypot(p.x - me.x, (p.y - me.y) * 1.6) < 70) p.dir = me.x > p.x ? -1 : 1; // politely out of the way
  }
}
/** Where somebody with a question for Max stands: in the way to the next shift. */
const inTheWay = () => { const n = P.next(); return Wk.inTheWay(n); };
/** Where a friend who just wants a word stands: in the park below the next kitchen, off the way. */
const inThePark = (k = 0) => { const n = next(), x = n.x + 170 + k * 110; return { x: x <= 1500 ? x : n.x - 170 - k * 110, y: 712 }; };
/** Keep contact state across frames: the same person keeps the same object. */
function sync() {
  const now = people(), byId = new Map(crowd.map((p) => [p.id, p]));
  crowd = now.map((p) => { const o = byId.get(p.id); return o ? Object.assign(o, p, { touching: o.touching }) : p; });
}

// ================= ACTIONS =================
function enter(p) {
  if (!open(p)) { nope = 0.5; sfx('ui_back'); K.toast('NOT YET!', p.s ? 'Clear shift ' + label(p.w, p.s - 1) + ' first' : 'Feed the boss of world ' + p.w + ' first'); return; }
  hop = { t: 0, p }; sfx('ui_ok');
}
/** Walk to the next shift and cook it. */
const go = (to, why) => { idle = 0; Wk.goTo(me, to, { why }); me.lastWhy = why; };
function goNext() { const p = next(); if (Wk.standing(me) === p) return enter(p); go(p, { stop: p }); sfx('whoosh'); }
function goStop(p) { if (Wk.standing(me) === p) return enter(p); go(p, { stop: p }); }
function goPerson(p) { go({ x: p.x + (me.x < p.x ? -60 : 60), y: p.y + 4 }, { person: p }); }
/** Pressed again while he runs: he is there now (or at whoever is in the way). */
function zip() { for (let i = 0; i < 400 && me.auto; i++) if (react(Wk.step(me, 1 / 60, { x: 0, y: 0 }, crowd))) break; }
function act() {
  if (hop || K.wiping()) return; idle = 0;
  if (me.auto) return zip();
  const p = Wk.standing(me); if (p) return enter(p);
  const f = crowd.find((q) => q.touching || Math.hypot(q.x - me.x, (q.y - me.y) * 1.6) < 80); if (f && f.fn) return talk(f);
  goNext();
}
function talk(p) {
  idle = 0; me.vx = me.vy = 0; if (p.fn) { sfx('ui_ok'); p.fn(); return; } sfx('bump');
  if (p.lines && p.lines.length) { p.n = ((p.n == null ? Math.floor(Math.random() * p.lines.length) : p.n) + 1) % p.lines.length; p.line = p.lines[p.n]; } p.said = 0.001; p.stop = 3;
}
/** What a step reported. True when it should stop a fast-forward. */
function react(r) {
  if (r.bump) { talk(r.bump); return true; }
  if (r.arrive) { const why = me.lastWhy; if (why && why.stop && Wk.standing(me) === why.stop) { enter(why.stop); return true; } if (why && why.person) { talk(why.person); return true; } }
  return false;
}

// ================= INPUT =================
const NAV = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS']);
KEYS.map = (code) => {
  if (!me) return false;
  if (NAV.has(code)) { idle = 0; return true; } // walking reads the held keys every frame
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || code === 'KeyE') { act(); return true; }
  if (code === 'Tab') { K.go('board'); return true; }
  return false;
};
function wants() {
  const h = MAX.input.holding; let x = (h('ArrowRight') || h('KeyD') ? 1 : 0) - (h('ArrowLeft') || h('KeyA') ? 1 : 0), y = (h('ArrowDown') || h('KeyS') ? 1 : 0) - (h('ArrowUp') || h('KeyW') ? 1 : 0);
  for (const gp of MAX.input.pads()) { const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.hypot(ax, ay) > 0.3) { x = ax; y = ay; } if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1; }
  return { x, y };
}

// ================= UPDATE =================
function update(dt) {
  sync(); nope = Math.max(0, nope - dt);
  for (const p of puffs) p.t += dt; while (puffs.length && puffs[0].t > 0.5) puffs.shift();
  if (hop) { hop.t += dt; if (hop.t > 0.3 && !hop.gone) { hop.gone = true; K.play({ world: hop.p.w, shift: hop.p.s }); } return; }
  const busy = K.wiping() || (MAX.vn && MAX.vn.active), inp = busy ? { x: 0, y: 0 } : wants();
  if (inp.x || inp.y) idle = 0; else idle += dt;
  const r = Wk.step(me, dt, inp, crowd); react(r);
  if (me.moving && (me.stepT = (me.stepT || 0) - dt) <= 0) { me.stepT = me.auto ? 0.11 : 0.26; sfx('step'); } // pitter-patter
  if (me.auto && !reduced() && Math.random() < dt * 30) puffs.push({ x: me.x - Math.sign(me.vx || 1) * 18, y: me.y - 4, t: 0, r: 8 + Math.random() * 8 });
  for (const p of crowd) if (p.said != null) { p.said += dt; if (p.said > 3) p.said = null; }
  stroll(dt); if (!me.auto && !me.moving) me.idle = (me.idle || 0) + dt; else me.idle = 0;
  if (two()) follow(dt);
}

// ================= DRAW =================
function drawMax(c, t) {
  const auto = !!me.auto, k = hop ? hop.t / 0.3 : 0, lean = auto ? Math.sign(me.vx) * 0.18 : 0, jump = hop ? Math.sin(Math.min(1, k) * Math.PI) * 60 : 0, sq = hop ? 1 + Math.sin(k * Math.PI * 2) * 0.12 : 1;
  for (const p of puffs) { c.globalAlpha = 0.6 * (1 - p.t / 0.5); c.beginPath(); c.arc(p.x, p.y - p.t * 20, p.r * (1 + p.t * 2), 0, TAU); c.fillStyle = '#fff6e0'; c.fill(); } c.globalAlpha = 1;
  at(c, me.x, me.y, 0, 1, () => {
    c.beginPath(); c.ellipse(0, 0, 26 * (1 - jump / 200), 11, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.3)'; c.fill();
    c.translate(0, -jump); c.rotate(lean + (nope ? Math.sin(nope * 40) * 0.12 : 0)); c.scale(0.86 / sq, 0.86 * sq);
    if (auto && !reduced()) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = -30 - i * 26, x0 = -Math.sign(me.vx || 1) * (50 + i * 10); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 - Math.sign(me.vx || 1) * 40, y); c.stroke(); } }
    MAX.drawChef(c, 0, { t, id: 0, dir: me.dir, walk: me.moving ? me.walk * (auto ? 1.6 : 1) : 0, carry: false, act: 0, dash: auto, max: false, sad: false });
    if ((me.idle || 0) > IDLE && !hop) pancake(c, me.idle - IDLE);
  });
}
/** Left alone, Max gets out a pan and flips a pancake. Higher. HIGHER. */
const IDLE = 5;
function pancake(c, t) {
  const n = Math.floor(t / 1.1), k = (t % 1.1) / 1.1, h = 70 + (n % 4) * 70, y = -78 - Math.sin(k * Math.PI) * h, spin = k * Math.PI * 2 * (1 + (n % 4));
  c.save(); c.translate(26, -70); c.beginPath(); c.moveTo(-6, 4); c.lineTo(-30, 16); c.lineWidth = 9; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#8a5a3a'; c.stroke();
  c.beginPath(); c.ellipse(14, 0, 26, 9, 0, 0, TAU); c.fillStyle = '#4a4a5a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.restore();
  c.save(); c.translate(40, y); c.scale(1, Math.cos(spin) * 0.9 + 0.1 * Math.sign(Math.cos(spin) || 1)); c.beginPath(); c.ellipse(0, 0, 26, 9, 0, 0, TAU); c.fillStyle = '#f2b75b'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.restore();
  if (n % 4 === 3 && k > 0.4 && k < 0.6) txt(c, 'HIGHER!', 40, y - 40, 26, { fill: C.yellow, lw: 7 });
}
// Two players: the second chef tags along a few steps behind.
const two = () => ui.players === 2, trail = [], buddy = { x: 0, y: 0, dir: 'down', walk: 0, moving: false };
function follow(dt) {
  if (!trail.length || Math.hypot(trail[trail.length - 1].x - me.x, trail[trail.length - 1].y - me.y) > 6) trail.push({ x: me.x, y: me.y }); while (trail.length > 14) trail.shift();
  const q = trail[0], d = Math.hypot(q.x - buddy.x, q.y - buddy.y); if (!buddy.x) Object.assign(buddy, { x: me.x - 60, y: me.y });
  buddy.moving = d > 4 && Math.hypot(me.x - buddy.x, me.y - buddy.y) > 56; if (buddy.moving) { const s = Math.min(d, Math.max(300, d * 8) * dt); buddy.x += ((q.x - buddy.x) / d) * s; buddy.y += ((q.y - buddy.y) / d) * s; buddy.walk += dt * 12; buddy.dir = Math.abs(q.x - buddy.x) > Math.abs(q.y - buddy.y) ? (q.x < buddy.x ? 'left' : 'right') : q.y < buddy.y ? 'up' : 'down'; }
}
function drawBuddy(c, t) { at(c, buddy.x, buddy.y, 0, 1, () => { c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.3)'; c.fill(); c.scale(0.8, 0.8); MAX.drawChef(c, 1, { t: t + 1, id: 1, dir: buddy.dir, walk: buddy.moving ? buddy.walk : 0, carry: false, act: 0, dash: false, max: false, sad: false }); }); }
/** A friend from the waist up, small, drawn once per mood and outfit (a full portrait costs milliseconds). */
function bust(c, who, mood, look) { c.translate(-120, -220); K.cached(c, 'ow/p/' + who + '/' + mood + '/' + (look || ''), 240, 230, (g) => { g.translate(120, 220); g.scale(0.2, 0.2); MAX.vn.person(g, who, { t: 2, mood, talk: 0, look }); }); }
/** Everybody in the street pops out of a produce crate. inside() draws whoever is in it. */
function crate(c, inside) {
  inside(); c.beginPath(); c.roundRect(-40, -42, 80, 42, 6); c.fillStyle = '#d99a5b'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(-40, -21); c.lineTo(40, -21); c.lineWidth = 3; c.stroke(); rr(c, -22, -36, 44, 12, 4, '#fff6e0', 2.5); c.fillStyle = C.pink; c.beginPath(); c.arc(-12, -30, 4, 0, TAU); c.arc(0, -30, 4, 0, TAU); c.arc(12, -30, 4, 0, TAU); c.fill();
}
function drawStroller(c, p, t) {
  at(c, p.x, p.y, 0, 0.72, () => {
    c.beginPath(); c.ellipse(0, 0, 34, 12, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.28)'; c.fill();
    const hop = p.stop > 0 || reduced() ? 0 : -Math.abs(Math.sin(p.walk)) * 8; c.translate(0, hop); c.rotate(p.stop > 0 || reduced() ? 0 : Math.sin(p.walk) * 0.06); if (p.dir < 0) c.scale(-1, 1);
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
    } else { const talk = p.said != null && p.said < 1.4 && !reduced() ? Math.abs(Math.sin(t * 18)) * 0.05 : 0; crate(c, () => at(c, 0, -30 + bob, 0, 1, () => { c.scale(1 - talk, 1 + talk); bust(c, p.who, p.mood || 'happy', p.look); })); }
    if (p.badge) { const k = reduced() ? 1 : 1 + Math.sin(t * 6) * 0.1; at(c, 40, p.shade ? -80 : -150, 0, k, () => { c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fillStyle = p.badgeCol || C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, p.badge, 0, 1, 24, { fill: OUT, lw: 0 }); }); }
  });
  const near = Math.hypot(p.x - me.x, (p.y - me.y) * 1.6) < 150;
  if (p.said != null && p.line) bubble(c, p.line, p.x, p.y - 160, 22, { max: 460, k: backOut(p.said / 0.25) });
  else if (p.say && (near || p.block)) bubble(c, p.say, p.x, p.y - 168, 20, { max: 380 });
}

/** The card at the bottom: whatever plate Max is on, or the mouse is over, or else the next shift. */
function infoCard(c, q) {
  const best = P.best(q.w, q.s), rs = recipesOf(WORLDS[q.w].id), ok = P.unlocked(q.w, q.s);
  panel(c, 30, 770, 760, 118, C.cream, { r: 26, drop: 7 });
  txt(c, q.s === 2 ? 'BOSS: ' + bossName(q.w) : WORLDS[q.w].name + ' - Shift ' + (q.s + 1), 60, 806, 30, { align: 'left', max: 470, fill: C.yellow });
  txt(c, !ok ? 'Locked' : best ? 'Best ' + best.toLocaleString() : 'Not cleared yet', 760, 806, 22, { align: 'right', body: true, max: 220 });
  rs.slice(0, 6).forEach((r, i) => { const x = 92 + i * 116; if (MAX.save.get('cook')[r.id]) dish(c, r.id, x, 852, 64); else shadow(c, r.id, x, 852); });
}
function shadow(c, id, x, y) { c.save(); c.globalAlpha = 0.35; dish(c, id, x, y, 60); c.restore(); txt(c, '?', x, y, 24); }

function hints(c, t, sel) {
  const p = Wk.standing(me), n = next(), here = p && p === n, ask = crowd.find((q) => q.block), s = p ? (open(p) ? 'COOK ' + label(p.w, p.s) : 'LOCKED') : me.auto ? 'GO GO GO!' : ask ? 'SAY HI' : 'GO TO ' + label(n.w, n.s);
  at(c, clamp(me.x, 130, 1300), me.y - 128 + (reduced() ? 0 : Math.sin(t * 4) * 3), 0, 1, () => {
    if (me.auto) { txt(c, 'ENTER: skip', 0, 0, 22, { fill: '#fff', lw: 6 }); return; }
    const w = K.keycap(c, 'ENTER', -70, 0, 40); txt(c, s, -70 + w / 2 + 10, 0, 26, { align: 'left', fill: here || !p ? C.yellow : '#fff', lw: 7, max: 300 });
  });
  void sel;
}

SCREENS.map = (c) => {
  place(); const t = ui.t, dt = clamp(t - lastT, 0, 0.05); lastT = t; if (ui.age > 0.05) update(dt);
  const d = ui.data, n = next(), focusId = K.focus();
  ground(c); clouds(c, reduced() ? 0 : t);
  hit('ground', 0, 440, 1600, 320, { fn: () => { const m = K.mouse(); go({ x: clamp(m.x, Wk.BOX.x0, Wk.BOX.x1), y: clamp(m.y, Wk.BOX.y0, Wk.BOX.y1) }, null); } });
  for (let w = 0; w < 5; w++) kitchen(c, w, P.unlocked(w, 0), t);
  // the plates
  let hover = null;
  for (const p of Wk.STOPS) {
    const id = 'st' + p.w + p.s; hit(id, p.x - 48, p.y - 34, 96, 74, { fn: () => goStop(p) }); if (focusId === id) hover = p;
    stop(c, p, { open: open(p), next: p === n, on: Wk.standing(me) === p || hover === p, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s), t });
  }
  // the signpost in the park, beside where Max came out, always pointing at the next shift; a click on it is the auto-walk
  if (sign) { const lit = focusId === 'sign'; hit('sign', sign.x - 90, sign.y - 110, 180, 110, { fn: goNext }); signpost(c, sign.x, sign.y, label(n.w, n.s), n.x >= sign.x, t, lit); }
  // everybody, back to front
  const all = crowd.map((p) => ({ y: p.y, f: () => drawPerson(c, p, t) })).concat([{ y: me.y, f: () => drawMax(c, t) }], two() && buddy.x ? [{ y: buddy.y, f: () => drawBuddy(c, t) }] : []).sort((a, b) => a.y - b.y);
  for (const p of crowd) hit('p_' + p.id, p.x - 50, p.y - (p.stroller ? 100 : 150), 100, p.stroller ? 110 : 160, { fn: () => goPerson(p) });
  for (const o of all) o.f();
  const ask = crowd.find((q) => q.block); // somebody with a question stands in front of the next stop: the arrow points at her
  if (!hop) { if (ask) helpArrow(c, ask.x - 70, ask.y - 120, t, ''); else helpArrow(c, n.x, n.y - (n.s === 2 ? 96 : 46), t, P.total() < 45 && n.s < 2 ? 'NEXT' : ''); }
  if (!hop && !K.wiping()) hints(c, t);
  // top: difficulty, title, stars
  const sel = Wk.standing(me) || hover || n; d.sel = { w: sel.w, s: sel.s };
  K.heading(c, 'FIVE STOVE STREET'); K.diffButton(c, 190, 74, 320, 96);
  const cr = P.crownCount(); if (cr) { icon(c, 'crown', 1270, 70, 52); txt(c, cr, 1304, 70, 34, { align: 'left', max: 60 }); } star(c, 1440, 70, 28, C.yellow); txt(c, P.total() + '/45', 1480, 70, 36, { align: 'left', max: 110 });
  button(c, 'list', 'LIST', 1470, 138, 150, 50, C.purple, { size: 24, fn: () => K.go('board') }); K.keycap(c, 'TAB', 1366, 138, 34);
  // bottom: the card, the upgrades, back
  infoCard(c, sel);
  const run = MAX.save.get('run').upgrades; panel(c, 1120, 770, 280, 118, C.purple, { r: 24, drop: 7 }); txt(c, 'YOUR UPGRADES', 1260, 796, 20, { max: 250, fill: C.yellow });
  if (run.length) [...new Set(run)].slice(0, 5).forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 1162 + i * 49, 848, 42)); else txt(c, 'Clear shifts to earn some', 1260, 846, 20, { body: true, fill: '#fff', max: 250 });
  button(c, 'back', 'BACK', 1495, 796, 160, 56, C.pink, { fn: BACK.map });
  button(c, 'newrun', d.sure ? 'SURE?' : 'FRESH RUN', 1495, 858, 160, 52, C.orange, { disabled: !run.length, fn: () => { if (!d.sure) { d.sure = 1; return; } d.sure = 0; P.newRun(); K.toast('FRESH RUN', 'Stars kept, upgrades reset'); } }); if (focusId !== 'newrun') d.sure = 0;
};

MAX.overworld = { people: askers, inTheWay, inThePark, get me() { return me; }, get crowd() { return crowd; }, walk: Wk, act, goNext };
void para; void rr; void BACK;
