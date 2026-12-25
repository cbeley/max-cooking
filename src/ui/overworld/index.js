// FIVE STOVE STREET, the overworld (MAX-126). It is the map screen: Max walks between the five kitchens, and a plate on the pavement is a shift.
//   ENTER / SPACE / pad A: on a plate, cook it. Anywhere else: Max runs to the next shift by himself and it starts (press again: he is there).
//   Arrows / WASD / stick: walk. Mouse: click the ground to walk, a plate to go and cook it, a friend to go and talk. Esc: title. Tab: the old list.
// People who want something stand in the street (people(): the dare, the mini-games, a friend's word); walk into them to hear them out.
// Hooks: ui.js asks KEYS_OF.map for keys; everything that other files draw on the map (the goal, the counter) still hangs on SCREENS.map.
// This file is the street's rules and state, with no drawing: street.js draws it (MAX.overworld.renderer), and a 3D renderer can take its place.
import * as Wk from './walk.js';
import { drawStreet } from './street.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { SCREENS, BACK, KEYS_OF, clamp, reduced, sfx } = K;
const P = MAX.progress;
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
  const out = [], free = (p) => !out.some((q) => Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 60) && !(sign && Math.abs(sign.x - p.x) < 140 && Math.abs(sign.y - p.y) < 80);
  for (const f of askers) for (const p of [].concat(f() || [])) { const dir = p.x > 800 ? -1 : 1; for (let k = 0; k < 16 && !free(p); k++) p.x += dir * 100; out.push(p); } // two in one place stand side by side, and nobody stands in front of the signpost (MAX-146)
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
  if (me.auto) { if (me.auto.why) return zip(); me.auto = null; } // running to a plate or a person: get there now. Just walking to a spot: ENTER still means the next shift (MAX-152)
  const p = Wk.standing(me); if (p) return enter(p);
  goNext(); // ENTER always leads to the next shift, whoever is about (MAX-168); saying hi is E
}
/** E: say hi to whoever is next to you; else walk over to the friend with a question; else the same as ENTER. */
function chat() {
  if (hop || K.wiping()) return; idle = 0;
  const f = crowd.find((q) => !q.stroller && (q.touching || Math.hypot(q.x - me.x, (q.y - me.y) * 1.6) < 80)); if (f) { me.auto = null; return talk(f); }
  const ask = crowd.find((q) => q.block); if (ask) { goPerson(ask); sfx('whoosh'); return; }
  act();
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
KEYS_OF.map = (code) => {
  if (!me) return false;
  const hook = MAX.overworld.keyHook; if (hook && hook(code)) return true; // a renderer may read keys first (PAPER TOWN, MAX-153: poke, map, rooms)
  if (NAV.has(code)) { idle = 0; return true; } // walking reads the held keys every frame
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { act(); return true; }
  if (code === 'KeyE') { chat(); return true; }
  if (code === 'Tab') { K.go('board'); return true; }
  return false;
};
function wants() {
  const h = MAX.input.holding; let x = (h('ArrowRight') || h('KeyD') ? 1 : 0) - (h('ArrowLeft') || h('KeyA') ? 1 : 0), y = (h('ArrowDown') || h('KeyS') ? 1 : 0) - (h('ArrowUp') || h('KeyW') ? 1 : 0);
  for (const gp of MAX.input.pads()) { const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.hypot(ax, ay) > 0.3) { x = ax; y = ay; } if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1; }
  const st = MAX.overworld.steer; return st ? st({ x, y }) : { x, y }; // a renderer may turn the keys into walking (first person turns and walks forward, MAX-153)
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

const IDLE = 5;
// Two players: the second chef tags along a few steps behind.
const two = () => ui.players === 2, trail = [], buddy = { x: 0, y: 0, dir: 'down', walk: 0, moving: false };
function follow(dt) {
  if (!trail.length || Math.hypot(trail[trail.length - 1].x - me.x, trail[trail.length - 1].y - me.y) > 6) trail.push({ x: me.x, y: me.y }); while (trail.length > 14) trail.shift();
  const q = trail[0], d = Math.hypot(q.x - buddy.x, q.y - buddy.y); if (!buddy.x) Object.assign(buddy, { x: me.x - 60, y: me.y });
  buddy.moving = d > 4 && Math.hypot(me.x - buddy.x, me.y - buddy.y) > 56; if (buddy.moving) { const s = Math.min(d, Math.max(300, d * 8) * dt); buddy.x += ((q.x - buddy.x) / d) * s; buddy.y += ((q.y - buddy.y) / d) * s; buddy.walk += dt * 12; buddy.dir = Math.abs(q.x - buddy.x) > Math.abs(q.y - buddy.y) ? (q.x < buddy.x ? 'left' : 'right') : q.y < buddy.y ? 'up' : 'down'; }
}

// ================= THE SCREEN =================
// The model: everything a renderer needs to show the street and everything it may do. Read-only state through getters; actions are functions.
const model = { get me() { return me; }, get hop() { return hop; }, get nope() { return nope; }, get crowd() { return crowd; }, get sign() { return sign; }, puffs, buddy, IDLE,
  next, open, label, two, go, goStop, goPerson, goNext, act, chat, enter, talk };
SCREENS.map = (c) => {
  place(); const t = ui.t, dt = clamp(t - lastT, 0, 0.05); lastT = t; if (ui.age > 0.05) update(dt);
  (MAX.overworld.renderer || drawStreet)(c, model);
};

MAX.overworld = { people: askers, inTheWay, inThePark, model, renderer: drawStreet, get me() { return me; }, get crowd() { return crowd; }, walk: Wk, act, goNext };
