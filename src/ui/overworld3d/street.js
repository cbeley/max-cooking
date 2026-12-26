// FIVE STOVE STREET's rules (MAX-126): the map screen's state and actions, with no drawing. PAPER TOWN (index.js) draws it in 3D through
// MAX.overworld.renderer; it is the only town (MAX-189). Without WebGL there is no town: nogl.js says so and stops there.
// The street's plan (walk.js: the stops, the kitchens) is the town map's picture; the 3D town maps it onto its square and rooms and does all the
// walking and the keys (paper.js; MAX-191 deleted the flat walker that once stood here). Esc: title. Tab: the old list.
// People who want something (people(): the dare, the mini-games, a friend's word) stand on the square; poke them or walk into them.
// Hooks: ui.js asks KEYS_OF.map for keys; everything that other files draw on the map (the goal, the counter) still hangs on SCREENS.map.
import * as Wk from './walk.js';
import { noTown, NG } from './nogl.js';
/** No town (no WebGL, or it failed): nothing walks, no key cooks anything; the screen says why (nogl.js). */
const noGo = () => !MAX.overworld.renderer || !!NG.why;

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { SCREENS, BACK, KEYS_OF, clamp, reduced, sfx } = K;
const P = MAX.progress;
const label = (w, s) => (s === 2 ? 'BOSS ' + (w + 1) : w + 1 + '-' + (s + 1));

// The old card list stays, one key away, for anybody who would rather pick from a list.
const list = SCREENS.map; BACK.board = () => K.go('map');
SCREENS.board = (c) => { const b = BACK.map; BACK.map = BACK.board; try { list(c); } finally { BACK.map = b; } }; // its BACK button comes back to the street

// ================= STATE =================
let lastT = 0, hop = null, nope = 0;
MAX.on('shiftstart', () => { hop = null; }); // back from a shift, the town is yours again
const next = () => { const n = P.next(); return Wk.stopAt(n.world, n.shift); };
const open = (p) => P.unlocked(p.w, p.s);

// ================= PEOPLE IN THE STREET =================
// Other files add people: MAX.overworld.people.push(() => person | null), person: { id, who, x, y, block, say, fn, mood, look }
// `block`: stands in the way of the auto-walk (a question that comes before the next shift). fn(): what walking into them does.
const askers = [];
let crowd = [];
function people() {
  const out = [], free = (p) => !out.some((q) => Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 60);
  for (const f of askers) for (const p of [].concat(f() || [])) { const dir = p.x > 800 ? -1 : 1; for (let k = 0; k < 16 && !free(p); k++) p.x += dir * 100; out.push(p); } // two in one place stand side by side
  return out.concat(strollers);
}
// Passers-by: customers out for a walk. They stroll the park, stop when bumped and say something.
const STROLL = ['Is this the line for the line?', 'I am not hungry. I am just here for the smell.', 'My doctor said less salt. I said less doctor.', 'Have you seen a goose? Asking for a goose.',
  'I tip in compliments. You look tremendous.', 'I came for one fry. I am staying for the rest of my life.', 'Is the volcano part of the menu? Asking with my mouth.', 'The rocket does a lunch special. In SPACE.',
  'I have been in this queue since Tuesday. Worth it.', 'Chef! Big fan. Medium fan. Fan.', 'They say the boss eats a table a day. I respect that.', 'Do not tell Nonna I had seconds somewhere else.'];
const strollers = [];
function stroll() {
  const ids = Object.keys((MAX.art && MAX.art.customer) || {}); if (!ids.length) return;
  while (strollers.length < 3) { const i = strollers.length; strollers.push({ id: 'walk' + i, kind: ids[(i * 7 + 3) % ids.length], r: 30, lines: STROLL, walk: 0, stop: 0, stroller: true }); }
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
/** Cook shift p (a stop): a little hop, then the kitchen. Locked: a toast says what opens it. */
function enter(p) {
  if (!open(p)) { nope = 0.5; sfx('ui_back'); K.toast('NOT YET!', p.s ? 'Clear shift ' + label(p.w, p.s - 1) + ' first' : 'Feed the boss of world ' + p.w + ' first'); return; }
  hop = { t: 0, p }; sfx('ui_ok');
}
/** Hear somebody out: their fn (a screen, a question), or their next line. */
function talk(p) {
  if (p.fn) { sfx('ui_ok'); p.fn(); return; } sfx('bump');
  if (p.lines && p.lines.length) { p.n = ((p.n == null ? Math.floor(Math.random() * p.lines.length) : p.n) + 1) % p.lines.length; p.line = p.lines[p.n]; } p.said = 0.001; p.stop = 3;
}

// ================= INPUT =================
// PAPER TOWN reads the keys (MAX.overworld.keyHook: ENTER, E, M, Q, 1-5, Esc in a room) and the held arrows itself.
const NAV = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS']);
KEYS_OF.map = (code) => {
  if (noGo()) return false;
  const hook = MAX.overworld.keyHook; if (hook && hook(code)) return true;
  if (NAV.has(code)) return true; // walking reads the held keys every frame
  if (code === 'Tab') { K.go('board'); return true; }
  return false;
};

// ================= UPDATE =================
function update(dt) {
  sync(); nope = Math.max(0, nope - dt);
  if (hop) { hop.t += dt; if (hop.t > 0.3 && !hop.gone) { hop.gone = true; K.play({ world: hop.p.w, shift: hop.p.s }); } return; }
  for (const p of crowd) if (p.said != null) { p.said += dt; if (p.said > 3) p.said = null; }
  stroll();
}
/** Two players: the second chef tags along (PAPER TOWN draws her beside you). */
const two = () => ui.players === 2;

// ================= THE SCREEN =================
// The model: everything a renderer needs to show the street and everything it may do. Read-only state through getters; actions are functions.
const model = { get hop() { return hop; }, get nope() { return nope; }, get crowd() { return crowd; }, next, open, label, two, enter, talk };
SCREENS.map = (c) => {
  const t = ui.t, dt = clamp(t - lastT, 0, 0.05); lastT = t;
  if (noGo()) return noTown(c, model); // no town here (nogl.js)
  if (ui.age > 0.05) update(dt);
  MAX.overworld.renderer(c, model);
};

MAX.overworld = { people: askers, inTheWay, inThePark, model, renderer: null, get noTown() { return noGo() ? NG.why || 'no town' : null; }, get crowd() { return crowd; }, walk: Wk };
