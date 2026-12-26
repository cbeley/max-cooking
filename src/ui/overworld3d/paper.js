// PAPER TOWN (MAX-153): the overworld in first person. You walk FIVE STOVE STREET and the kitchens' dining rooms through a pop-up diorama:
// rooms assemble themselves when you come in, everybody is a paper standee that turns to face you, and a fork-shaped cursor pokes the
// world for jokes, SFX words, friends' questions and the shifts themselves. ENTER is always the next shift, from anywhere, in about a second.
//   Street: arrows / WASD / stick turn and walk; walk into a kitchen's front door to go in. Mouse: click the ground to walk, anything else to poke it.
//   E: poke what the crosshair is on. Q: the map (the next shift's room, or back to the street). 1-5: a kitchen's room. Esc in a room: out.
// The street's rules stay in src/ui/overworld (the model); the rooms are this file's own (rooms.js: where things stand; roomart.js: pictures).
import * as Wk from '../overworld/walk.js';
import * as Rm from './rooms.js';
import * as H from './hood.js';
import { ST, SC, tex, cutTex, cut, soft, flush, shadow, flat, panel, lid, setCamera, project, unproject, facing } from './core.js';
import { DRESS, PROP, backWall, leftWall, rightWall, frontWall, floorArt, ceilArt, furnArt, ticketArt } from './roomart.js';
import { banner, heckle, zoom, idle, touch } from './show.js';
import { bubble, helpArrow } from '../overworld/art.js';
import * as Case from './cases.js';
import { ALL_CLOSED } from './casebook.js';
import * as Xmas from './xmas.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, WORLDS, txt, at, hit, button, clamp, backOut, reduced } = K;
const P = MAX.progress;
// MAX-167 ("claustrophobic"): the eye was at 128 with a 62 degree view, below the heads of the standees (156 to 177), so everybody
// loomed. Now the eye is just over their heads, the view is wider, and it tips down a little to keep the ground and plates in view.
export const EYE = 168, FOV = H.FOV, BACK = 84;
// MAX-185: on the street everybody is sized in metres (hood.js SIZE): people 1.7 m, the eye at 1.6 m. The street is FIVE STOVE SQUARE
// (hood.js): its own walker (PT.tw), its own layout; the 2D street's model only keeps the people and the shifts.
export const EYE_ST = H.SIZE.eye * H.METRE, BACK_ST = 34; // the eye at 1.6 m (MAX-185)
/** Which kind of standee somebody is (hood.js STANDEE): a full figure, a passer-by, or a bust in a crate. */
export const kindOf = (p) => (p.stroller ? 'walker' : !p.shade && MAX.art && MAX.art.figure && MAX.art.figure[p.who] ? 'fig' : 'crate');
const BAND = ['#e8343a', '#7436e0', '#ff8128', '#3fae4a', '#3a54cf']; // each kitchen's banner colour
/** The state of the first-person town. */
export const PT = { active: false, lite: false, area: 'street', w: -1, yaw: 0, pitch: -0.1, space: [], me: Rm.roomWalker(), born: -9, streetBorn: -9, raw: { x: 0, y: 0 }, push: 0, pokes: 0, hudA: 1, still: 0, fork: null,
  mouse: { x: -1, y: -1, t: -99 }, aim: null, hot: null, say: null, words: [], seen: {}, hello: false, lastHop: null, doorNope: 0, tw: H.walker(), bud: { x: 0, y: 300 }, chase: false };
const inRoom = () => PT.area === 'room';
const pop = (a) => (a <= 0 ? 0 : a >= 1 ? 1 : backOut(a));
/** How far a piece of a room has unfolded: pieces go up one after another; everything is done 0.6 s after you come in. */
const grow = (born, delay, dur = 0.22) => (PT.lite || reduced() ? 1 : pop((ui.t - born - delay) / dur));
export const unfold = (born, delay) => grow(born, Math.min(0.4, delay), 0.24);
/** A poked thing shakes for a moment. */
export const wobble = (id) => (PT.say && PT.say.id === id && PT.say.t < 0.6 && !reduced() ? Math.sin(PT.say.t * 30) * 0.12 * (1 - PT.say.t / 0.6) : 0);
/** Skip the unfolding: any key or click. */
export function skip() { if (ui.t - PT.born < 0.7) PT.born = -9; if (ui.t - PT.streetBorn < 0.7) PT.streetBorn = -9; }

// ================= INPUT =================
/** The model asks what the keys mean: first person turns them into a walk along the way you face. In a room the street stays still. */
export function steer(raw) { if (!PT.active) return raw; PT.raw = raw; return { x: 0, y: 0 }; } // PAPER TOWN walks its own walker; the 2D street's Max stays put
const label = (w, s) => (s === 2 ? 'BOSS ' + (w + 1) : w + 1 + '-' + (s + 1));
/** Keys the first-person town reads before the street does. Returns true when it used the key. */
export function keys(code, S) {
  if (!PT.active) return false; touch(); skip();
  if (code === 'KeyE') { if (PT.aim) { poke(PT.aim, S); return true; } if (inRoom()) return false; const ask = S.crowd.find((q) => q.block && q.hx != null); if (ask) H.walkTo(PT.tw, ask.hx, ask.hy, { person: ask }); return true; } // no aim: over to the friend with a question
  if (code === 'KeyM') { MAX.townmap.open(S); return true; } // the town map (MAX-181): the quick way to any shift
  if (!inRoom() && (code === 'Enter' || code === 'NumpadEnter' || code === 'Space')) { // ENTER cooks where you stand, and only there; anywhere else it is the map (MAX-181)
    if (S.hop) return true; if (PT.tw.auto && PT.tw.auto.why) { zip(S); return true; } // on the way to a clicked plate or person: there now
    const p = H.standing(PT.tw); if (p) S.enter(Wk.stopAt(p.w, p.s)); else MAX.townmap.open(S); return true;
  }
  if (code === 'KeyQ') { if (inRoom()) leave(S); else { const n = S.next(); enter(n.w, S); } return true; }
  const d = /^Digit([0-5])$/.exec(code); if (d) { const w = +d[1] - 1; if (w < 0) { if (inRoom()) leave(S); } else if (P.unlocked(w, 0)) { if (!(inRoom() && PT.w === w)) enter(w, S); } else nope(S); return true; }
  if (!inRoom()) return false;
  if (code === 'Escape' || code === 'Backspace') { leave(S); return true; }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { const a = PT.aim; if (a && /^ticket\d$/.test(a.id)) poke(a, S); else MAX.townmap.open(S); return true; } // the ticket you look at, or the map (MAX-181)
  return false;
}
function nope(S) { if (PT.doorNope > 0) return; PT.doorNope = 1.2; K.sfx('ui_back'); if (!heckle('door')) K.toast('NOT YET!', 'Clear more shifts to open that kitchen'); }

// ================= AREAS =================
/** Into kitchen w's dining room. */
export function enter(w, S) {
  if (!P.unlocked(w, 0)) return nope(S);
  Case.stop(); PT.area = 'room'; PT.w = w; PT.me = Rm.roomWalker(); PT.yaw = 0; PT.born = ui.t; PT.say = null; PT.words.length = 0;
  const b = Wk.besideStop(w, 2), me = S.me; me.x = b.x; me.y = b.y; me.auto = null; me.vx = me.vy = 0; // the street keeps him by the door
  banner(WORLDS[w].name.toUpperCase(), 'DINING ROOM', BAND[w]); K.sfx('whoosh');
  PT.dz = null; PT.caught = null; PT.pals = pals(w, S);
  if (!PT.seen[w]) { PT.seen[w] = 1; if (Case.solved(w)) heckle('room'); else heckle('casehint', { line: Case.CASES[w].hint }); }
}
/** Look at the next shift's kitchen. */
export function lookDown(S) { const n = S.next(); PT.yaw = H.look(PT.tw, H.stopAt(n.w, n.s)); }
/** Out on the square: just out of kitchen w's door (or the plaza), looking at the next shift. */
export function outOn(S, w) { const o = w == null ? H.SPAWN : H.outside(w); PT.tw = H.walker(o); PT.yaw = o.yaw; PT.bud = { x: o.x, y: o.y + 40 }; if (w == null || S.next().w !== w) lookDown(S); }
/** Back out onto the street, below the kitchen's door (clear of anybody waiting on the lane), looking down the street (quick: no banner, a run follows). */
export function leave(S, quick) {
  if (!inRoom()) return; const w = PT.w; Case.stop(); PT.area = 'street'; PT.say = null; PT.words.length = 0; PT.dz = null;
  const o = H.outside(w); PT.tw = H.walker(o); PT.yaw = o.yaw; PT.bud = { x: o.x, y: o.y + 40 }; PT.streetBorn = ui.t; // out of the door, the square in front of you
  if (!quick) { banner('FIVE STOVE STREET', '', C.pink); K.sfx('whoosh'); }
}

// ================= EACH FRAME =================
/** Turning, the room walk, the doors, the mouse at the screen's edges, the dive into a shift. */
export function update(S, t, dt) {
  PT.doorNope = Math.max(0, PT.doorNope - dt);
  const m = K.mouse(); if (m.x !== PT.mouse.x || m.y !== PT.mouse.y) { PT.mouse.x = m.x; PT.mouse.y = m.y; PT.mouse.t = t; touch(); }
  const raw = PT.raw; PT.raw = { x: 0, y: 0 }; const busy = K.wiping() || (MAX.vn && MAX.vn.active) || S.hop;
  const turning = !busy && Math.abs(raw.x) > 0.01, me = inRoom() ? PT.me : PT.tw;
  if (turning) PT.yaw += raw.x * Rm.TURN * dt;
  pads(S, dt, busy);
  const mouseOn = t - PT.mouse.t < 1.5 && m.y > 160 && m.y < 760; // the mouse at the left or right edge turns you, while it is in use
  if (!busy && mouseOn && (m.x < 90 || m.x > 1510)) PT.yaw += (m.x < 90 ? -1 : 1) * 1.7 * dt;
  if (me.auto && Math.hypot(me.vx, me.vy) > 60) PT.yaw += Rm.turnTo(PT.yaw, Math.atan2(me.vx, -me.vy)) * Math.min(1, dt * 8); // a run looks where it goes
  idle(dt, turning || Math.abs(raw.y) > 0.01 || !!me.auto || busy); hudFade(S, dt, turning || Math.abs(raw.y) > 0.01 || !!me.auto || me.moving);
  if (Case.update(dt)) { banner('COLD CASE', 'no harm done', '#8d7b99'); heckle('cold', { force: true, line: Case.CASES[Case.CASE.w].cold }); }
  if (PT.dz && (PT.dz.t += dt) > DZ) PT.dz = null; if (PT.caught && (PT.caught.t += dt) > 1.6) PT.caught = null;
  if (PT.soon && ui.t >= PT.soon.at) { const f = PT.soon.fn; PT.soon = null; if (!S.hop && ui.screen === 'map') f(); }
  // TASTE TRIAL (MAX-173): a while after a case closes, court is in session, if you are still in that room (ENTER or leaving drops it)
  if (PT.trial && ui.t >= PT.trial.at) { const q = PT.trial; PT.trial = null; if (!S.hop && ui.screen === 'map' && inRoom() && PT.w === q.w && !K.wiping() && MAX.trial) MAX.trial.open(q.w, q.found, () => { PT.stay = true; K.go('map'); }); } // back into the same room, not out on the street (MAX-176)
  if (PT.later) { if (S.hop || ui.screen !== 'map' || K.wiping()) PT.later = null; else if (ui.t >= PT.later.at) { const f = PT.later.fn; PT.later = null; f(); } } // a friend's screen, after the zoom
  if (S.hop && S.hop !== PT.lastHop) { PT.lastHop = S.hop; PT.dz = null; const p = S.hop.p; banner(p.s === 2 ? 'BOSS!' : 'SHIFT ' + label(p.w, p.s) + '!', WORLDS[p.w].name, BAND[p.w]); Case.stop(); }
  if (!PT.hello && ui.age > 1.2) { PT.hello = true; heckle('hello'); }
  if (inRoom()) {
    const dir = busy ? { x: 0, y: 0 } : Rm.steerOf(PT.yaw, raw), r = Rm.stepRoom(PT.me, dt, dir, PT.space);
    if (r.out) leave(S);
  } else { // FIVE STOVE SQUARE (MAX-178): walk it; walking into a kitchen's front door goes in, into somebody says hi
    place(S, dt);
    const dir = busy ? { x: 0, y: 0 } : Rm.steerOf(PT.yaw, raw), r = H.step(PT.tw, dt, dir, busy ? [] : bodies(S));
    if (r.door != null) { if (P.unlocked(r.door, 0)) enter(r.door, S); else nope(S); } else if (r.bump) S.talk(r.bump.p); else if (r.arrive && r.arrive.why) arrive(r.arrive.why, S);
    if (S.two()) { const f = Rm.heading(PT.yaw), b = PT.bud, k = Math.min(1, dt * 4); b.x += (PT.tw.x - f.x * 70 + f.y * 34 - b.x) * k; b.y += (PT.tw.y - f.y * 70 - f.x * 34 - b.y) * k; }
  }
}
/** Gamepads: X pokes what the crosshair is on, Y is the map, the right stick turns too. (A is ENTER and B is back, as everywhere.) */
const padWas = {};
function pads(S, dt, busy) {
  for (const gp of (MAX.input.pads && MAX.input.pads()) || []) {
    if (!gp) continue; const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), was = padWas[gp.index] || (padWas[gp.index] = {}), rx = gp.axes[2] || 0;
    if (!busy && Math.abs(rx) > 0.25) { PT.yaw += rx * Rm.TURN * dt; touch(); }
    if (b(2) && !was.x && !busy) keys('KeyE', S); if (b(3) && !was.y && !busy) keys('KeyQ', S); if (b(8) && !was.sel && !busy) keys('KeyM', S); was.x = b(2); was.y = b(3); was.sel = b(8);
  }
}
/** The first-person camera: just behind your eyes, a little bob as you walk, a dive at the plate or ticket of the shift that starts. */
export function camera(S, t) {
  const f = Rm.heading(PT.yaw), room = inRoom(), me = room ? PT.me : PT.tw, chase = PT.chase && !room, back = room ? 30 : chase ? 230 : BACK_ST, bob = me.moving && !reduced() ? Math.sin(t * 13) * (room ? 2.4 : 1.2) : 0;
  let ex = me.x - f.x * back, ez = me.y - f.y * back, ey = (room ? EYE : chase ? 150 : EYE_ST) + bob; // chase (Settings > Town): the camera behind Max
  const hop = S.hop; if (hop) { const q = reduced() ? 0 : clamp(hop.t / 0.3, 0, 1), p = room ? Rm.TICKETS[hop.p.s] : H.stopAt(hop.p.w, hop.p.s), py = room ? p.y + 60 : p.y; ex += (p.x - ex) * q * 0.55; ez += (py - ez) * q * 0.55; ey -= (room ? 30 : 16) * q; }
  let lx = ex + f.x * 200, lz = ez + f.y * 200, ly = ey + 200 * Math.tan(PT.pitch + (hop ? -0.1 : 0)), roll = 0, dzk = 0;
  if (chase) { lx = me.x + f.x * 160; lz = me.y + f.y * 160; ly = 30; }
  const dz = PT.dz; if (dz && !hop && !reduced()) { // the dramatic zoom on a poked friend: snap in, hold, ease back
    dzk = dzOf(dz.t); const d0 = Math.hypot(dz.x - ex, dz.y - ez) || 1, step = Math.min(0.25, Math.max(0, (d0 - (room ? 150 : 70)) / d0)) * dzk, ox = ex, oz = ez;
    ex += (dz.x - ex) * step; ez += (dz.y - ez) * step; lx += ex - ox; lz += ez - oz; // a step in, then look straight at her
    const d = Math.hypot(dz.x - ex, dz.y - ez) || 1, tx = ex + ((dz.x - ex) / d) * 200, tz = ez + ((dz.y - ez) / d) * 200, ty = ey + ((dz.h - ey) / d) * 200;
    lx += (tx - lx) * dzk; ly += (ty - ly) * dzk; lz += (tz - lz) * dzk; roll = dz.roll * dzk;
  }
  setCamera([ex, ey, ez], [lx, ly, lz], roll, FOV * (1 - zoom() * 0.14 - dzk * 0.42 - (hop && !reduced() ? clamp(hop.t / 0.3, 0, 1) * 0.25 : 0)), 6);
}

// ================= THINGS TO POKE =================
// Built while drawing: every person, prop, plate, door and ticket in view. { id, x, y, lift, w, h, name, words, fn }
let targets = [];
export const target = (o) => { targets.push(o); return o; };
export const isHot = (id) => !!PT.hot && PT.hot.id === id;
const WORDS = ['BONK!', 'BOING!', 'POKE!', 'KA-CHUNK!', 'SQUEAK!', 'FWOOMP!'];
/** Poke it: its action, a big SFX word, and now and then Encora has something to say about it. */
export function poke(tg, S) {
  touch(); PT.pokes++; const words = tg.words || WORDS; sfxWord(words[PT.pokes % words.length], tg.x, tg.y, (tg.lift || 0) + tg.h * 0.9, tg.col);
  K.sfx(tg.sound || 'bump'); if (tg.friend) zoomIn(tg); if (tg.fn) tg.fn(S, tg); if (PT.pokes % 6 === 0 && !Case.CASE.on) heckle('poke');
}
// ================= THE DRAMATIC ZOOM (MAX-155) =================
// Poke a friend and the camera snaps in on them, tilts, and speed lines burst round them, like a manga panel. 1.1 s, any key still works.
const DZ = 1.1;
const dzOf = (t) => (t < 0.16 ? backOut(t / 0.16) : t < 0.7 ? 1 : 1 - clamp((t - 0.7) / 0.4, 0, 1) ** 2);
function zoomIn(tg) { if (reduced() || K.bot()) return; PT.dz = { x: tg.x, y: tg.y, h: (tg.lift || 0) + tg.h * 0.4, t: 0, roll: PT.pokes % 2 ? 0.07 : -0.07, top: (tg.lift || 0) + tg.h }; K.sfx('whoosh'); }
/** Speed lines round the friend, a white flash, and a burst of halftone. Drawn over the 3D picture, under the HUD. */
function drawZoom(c, t) {
  const dz = PT.dz; if (!dz || reduced()) return; const k = dzOf(dz.t), p = project(dz.x, dz.y, dz.h); if (p.w <= 4) return;
  c.save();
  if (dz.t < 0.09) { c.globalAlpha = 0.55 * (1 - dz.t / 0.09); c.fillStyle = '#fff'; c.fillRect(0, 0, 1600, 900); }
  c.globalAlpha = Math.min(1, k * 1.2); const seed = Math.floor(dz.t * 20); // the lines jump about 20 times a second, like hand-drawn frames
  for (let i = 0; i < 54; i++) {
    const r = (Math.sin(i * 91.7 + seed * 13.1) + 1) / 2, a = (i / 54) * TAU + r * 0.1, r0 = 250 + r * 170, r1 = 1300, wd = 4 + ((i * 7 + seed) % 5) * 4;
    const cx = Math.cos(a), cy = Math.sin(a); c.beginPath(); c.moveTo(p.x + cx * r0, p.y + cy * r0); c.lineTo(p.x + cx * r1 - cy * wd, p.y + cy * r1 + cx * wd); c.lineTo(p.x + cx * r1 + cy * wd, p.y + cy * r1 - cx * wd); c.closePath();
    c.fillStyle = i % 3 ? 'rgba(43,16,48,.75)' : 'rgba(255,255,255,.9)'; c.fill();
  }
  c.restore();
}
/** Somebody or something says a line (not the street's people: they talk through the model). */
export const say = (tg, line) => { PT.say = { id: tg.id, line, t: 0, x: tg.x, y: tg.y, h: (tg.lift || 0) + tg.h }; };
const jokeOf = (lines, n) => lines[n % lines.length];
const told = new Map(); /** Each thing tells its jokes in turn. */
const next = (id) => { const n = (told.get(id) || 0) + 1; told.set(id, n); return n; };

// ================= SFX WORDS =================
/** A comic sound word springs up out of the world and flies at you. */
export function sfxWord(s, x, y, h, col) { if (PT.words.length > 6) PT.words.shift(); PT.words.push({ s, x, y, h, t: 0, col: col || [C.yellow, C.pink, C.cyan, C.lime][PT.words.length % 4], rot: (Math.random() - 0.5) * 0.4 }); }
const wordTex = (s, col) => tex('w/' + s + col, 300, 120, (g) => {
  g.font = '900 64px ' + (K.LOUD || 'sans-serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let sz = 64; while (g.measureText(s).width > 250 && sz > 30) { sz -= 4; g.font = '900 ' + sz + 'px ' + (K.LOUD || 'sans-serif'); }
  g.translate(150, 62); g.rotate(-0.08); g.fillStyle = OUT; g.fillText(s, 7, 8); g.lineWidth = 16; g.strokeStyle = '#fff'; g.strokeText(s, 0, 0); g.lineWidth = 7; g.strokeStyle = OUT; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0);
});
export function drawWords(dt) {
  const R = ST.R, gl = R.g.gl; if (!PT.words.length) return; gl.disable(gl.DEPTH_TEST);
  for (const w of PT.words) {
    w.t += dt; const life = PT.lite ? 0.6 : 0.95; if (w.t > life) continue;
    const k = reduced() ? 1 : backOut(Math.min(1, w.t / 0.18)), toward = reduced() || PT.lite ? 0 : Math.min(1, w.t / life) * 0.35, a = 1 - clamp((w.t - (life - 0.25)) / 0.25, 0, 1);
    const x = w.x + (R.eye[0] - w.x) * toward, y = w.y + (R.eye[2] - w.y) * toward, h = w.h + (reduced() ? 0 : w.t * 70) + (R.eye[1] - w.h) * toward * 0.5;
    cut(wordTex(w.s, w.col), x, y, 150 * k, 60 * k, { lift: h, rz: w.rot, tint: [1, 1, 1, a], cut: 0.02 });
  }
  while (PT.words.length && PT.words[0].t > 1) PT.words.shift();
  gl.enable(gl.DEPTH_TEST);
}

// ================= THE ROOMS =================
const CHAT = ['Best booth in town. I have been sitting here since the grand opening. Of the town.', 'I ordered the usual. I do not know what the usual is. Surprise me.', 'Is it rude to lick the menu? Asking for my tongue.',
  'The chef here once caught a fry with his teeth. From the KITCHEN.', 'I come for the food. I stay because I cannot find the exit.', 'My compliments to the chef. My complaints to the chair.', 'I am not hungry. I am PREPARING to be hungry.', 'This table wobbles. I love it. It is like a ride.'];
const custIds = () => Object.keys((MAX.art && MAX.art.customer) || {});
const custTex = (kind) => cutTex(Xmas.key('walker/' + kind), 240, 250, (g) => { g.translate(120, 242); g.scale(0.9, 0.9); MAX.drawCustomer(g, kind, { t: 1.5, mood: 1, eat: 0, angry: false }); Xmas.hatTop(g); }); // the same picture as a stroller's (index.js)
/** The guests in room w: one per booth, two at the table. */
function guests(w) { const ids = custIds(); if (!ids.length) return []; const lines = ROOMCHAT[w].concat(CHAT); return [...Rm.SEATS.booth, ...Rm.SEATS.table].map((p, i) => ({ id: 'cust-' + i, kind: ids[(w * 11 + i * 3 + 2) % ids.length], x: p.x, y: p.y, n: (w * 3 + i * 2) % lines.length, lines })); }
/** What the regulars of each room talk about (on top of the general CHAT). */
const ROOMCHAT = [
  ['The jukebox played my song. I do not have a song. It wrote me one.', 'I have been coming here since the pie case was a pie BOX.', 'The milkshake here has a fan club. I am the treasurer.'],
  ['I come here for the rain on the windows. And the noodles. Mostly the rain.', 'This broth has been simmering longer than my last relationship.', 'The lucky cat waved at me once. I have not been the same since.'],
  ['My mouth is on fire and I have never been happier.', 'I signed the hot sauce waiver. In salsa.', 'The guitar knows my name. It sings it badly.'],
  ['Nonna gave me thirds. I only asked for water.', 'The volcano rumbles when the sauce is ready. It is always rumbling.', 'I tried to leave once. Nonna said "sit". I sat. That was in March.'],
  ['The soup floats here. You have to catch it.', 'I ordered a pizza. It went into orbit. I am waiting.', 'Best view in the galaxy. Also the only view. Also the only galaxy.'],
];
/** Friends who drop in at room w (not the next shift's: those sit at its counter already). Worked out once per visit. */
function pals(w, S) {
  const E = MAX.bonds; if (!E || K.bot() || ui.demo) return []; const n = S.next(); if (n.w === w) return [];
  try {
    const st = MAX.save.get('bonds'); if (!st || typeof st !== 'object') return [];
    return E.seats(st, E.ctx, E.menuOf(w, 0, false)).filter((who) => who && E.all[who] && E.all[who].chat.length).slice(0, 3)
      .map((who, i) => ({ id: 'rf-' + who, who, look: st.looks && st.looks[who], mood: 'neutral', lines: E.all[who].chat, n: (w + i) % E.all[who].chat.length }));
  } catch (e) { return []; }
}
const nameOf = (who) => ((MAX.STORY && MAX.STORY.cast[who]) || {}).name?.toUpperCase() || 'A FRIEND';
/** A friend hanging about in a room that is not the next shift's: poke for her lines (and the dramatic zoom). */
function palDraw(o, t, k, personTex) {
  const q = o.q, hot = isHot(q.id), talk = PT.say && PT.say.id === q.id && PT.say.t < 1.4 && !reduced() ? Math.sin(t * 18) * 0.04 : 0;
  target({ id: q.id, x: o.x, y: o.y, lift: 0, w: 150, h: 170, name: nameOf(q.who), friend: true, words: ['HI!', 'OH HEY!', 'HEY CHEF!'], sound: 'ui_ok', fn: (S2, me) => { if (!casePoke(me)) say(me, jokeOf(q.lines, q.n + next(me.id))); } });
  soft(personTex(q), o.x, o.y, 150 * k * (hot ? 1.06 : 1) * (1 + talk), 156 * k, { board: true });
}

/** Draws kitchen w's dining room. personTex: how the street draws a friend in a crate (shared, so the friends look the same in here). */
export function drawRoom(S, t, dt, personTex) {
  const R = ST.R, w = PT.w, d = DRESS[w], born = PT.born, gl = R.g.gl, Rd = Rm.ROOM;
  targets = [];
  // the floor grows from the middle, the walls fold up one by one, the ceiling drops on like a lid, then the furniture pops
  const fl = grow(born, 0, 0.16); flat(tex('rf' + w, 500, 420, floorArt(w)), 0, 0, Rd.w * fl, Rd.d * fl);
  const walls = [[backWall, 0, -Rd.d / 2, Rd.w, 0], [leftWall, -Rd.w / 2, 0, Rd.d, Math.PI / 2], [rightWall, Rd.w / 2, 0, Rd.d, -Math.PI / 2], [frontWall, 0, Rd.d / 2, Rd.w, Math.PI]];
  walls.forEach(([art, x, y, len, ry], i) => { const a = grow(born, 0.08 + i * 0.06); if (a > 0.01) panel(tex('rw' + w + '/' + i, len, Rd.h, art(w)), x, y, len, Rd.h, ry, a, { cut: 0 }); });
  const top = grow(born, 0.32, 0.2); if (top > 0.01) lid(tex('rc' + w, 500, 420, ceilArt(w)), Rd.w, Rd.d, Rd.h + (1 - top) * 300);
  Rm.FURN.forEach((f, i) => { const a = grow(born, 0.22 + i * 0.02); if (a > 0.01) panel(cutTex('rfu/' + f.kind + w, f.w, f.h, furnArt(f.kind, w)), f.x, f.y, f.w, f.h, f.ry, a, { cut: 0.5 }); });
  // the order tickets on the pass: poke one to cook it
  const n = S.next();
  Rm.TICKETS.forEach((tk, i) => {
    const p = Wk.stopAt(w, tk.s), o = { s: tk.s, open: S.open(p), next: p === n, stars: P.stars(w, tk.s) }, id = 'ticket' + tk.s, a = grow(born, 0.36 + i * 0.05), hot = isHot(id);
    const tg = target({ id, x: tk.x, y: tk.y, lift: tk.h, w: 110, h: 100, name: (tk.s === 2 ? 'BOSS ' : 'SHIFT ') + label(w, tk.s), words: o.open ? ['ORDER UP!', 'DING!'] : ['LOCKED!', 'NOPE!'], sound: o.open ? 'ui_ok' : 'ui_back',
      fn: (S2, me) => { if (casePoke(me)) return; if (o.open) S2.enter(p); else { say(me, p.s ? 'Clear shift ' + label(w, p.s - 1) + ' first.' : 'Feed the boss of world ' + w + ' first.'); } } });
    if (a > 0.01) panel(tex('tk/' + [w, tk.s, o.open, o.next, o.stars].join(), 110, 100, ticketArt(label(w, tk.s), o)), tg.x, tg.y, 110 * (hot ? 1.08 : 1), 100 * (hot ? 1.08 : 1), hot ? Math.sin(t * 18) * 0.05 : 0, a, { lift: tk.h, cut: 0.5 });
  });
  // the street door: walk into it, or poke it
  target({ id: 'exit', x: 0, y: Rd.d / 2 - 2, lift: 60, w: 150, h: 280, name: 'OUT TO THE STREET', words: ['DING-A-LING!'], sound: 'whoosh', fn: (S2) => leave(S2) });
  // the kitchen's own props
  // the kitchen's own props, and its case file (the diner's stands by the door, the others' in the middle of the room)
  const spots = d.props.map((kind, i) => ({ kind, x: Rm.SLOTS[i].x, y: Rm.SLOTS[i].y, i })); if (!d.props.includes('casefile')) spots.push({ kind: 'casefile', x: Rm.CASE_AT.x, y: Rm.CASE_AT.y, i: 4 });
  for (const sp of spots) {
    const kind = sp.kind, q = PROP[kind], id = kind, a = grow(born, 0.4 + sp.i * 0.04), hot = isHot(id); if (!q) continue;
    const up = q.lift || 0, tg = target({ id, x: sp.x, y: sp.y, lift: up, w: q.w, h: q.h, name: kind === 'casefile' ? 'THE CASE FILE' : kind.toUpperCase(), words: q.words, fn: (S2, me) => pokeProp(me, kind, q) });
    // the culprit, caught: it jumps, spins and spits out what it took
    const ct = PT.caught && PT.caught.id === id && !reduced() ? PT.caught.t : -1, jump = ct >= 0 ? Math.max(0, Math.sin(Math.min(1, ct / 0.7) * Math.PI)) * 90 : 0, spin = ct >= 0 && ct < 0.7 ? (ct / 0.7) * TAU : 0;
    if (a > 0.01) cut(cutTex('rp/' + kind, q.w, q.h, q.draw), tg.x, tg.y, q.w * a * (hot ? 1.07 : 1), q.h * a * (hot ? 1.07 : 1), { lift: up + jump, board: true, rz: wobble(id) + (hot ? Math.sin(t * 16) * 0.03 : 0) + Math.sin(spin) * 0.3, ry: facing(tg.x, tg.y) * 0.6 + spin });
    if (kind === 'casefile' && Case.solved(w) && a > 0.5) cut(tex('solved', 90, 40, (g) => { g.save(); g.translate(45, 20); g.rotate(-0.15); g.beginPath(); g.roundRect(-42, -16, 84, 32, 6); g.fillStyle = '#e8343a'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.font = '900 20px ' + (K.LOUD || 'sans-serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('SOLVED', 0, 1); g.restore(); }), tg.x, tg.y + 6, 80, 36, { lift: 100, ry: facing(tg.x, tg.y) * 0.6, cut: 0.1 });
    if (kind === Case.CASES[w].culprit && Case.solved(w) && a > 0.5 && ct < 0) cut(tex('caught', 100, 40, (g) => { g.save(); g.translate(50, 20); g.rotate(0.12); g.beginPath(); g.roundRect(-46, -15, 92, 30, 6); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2b1030'; g.stroke(); g.font = '900 18px ' + (K.LOUD || 'sans-serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1030'; g.fillText('CAUGHT!', 0, 1); g.restore(); }), tg.x, tg.y + 6, 70, 28, { lift: up + q.h * 0.9, ry: facing(tg.x, tg.y) * 0.6, cut: 0.1 }); // a sticker: this one did it
  }
  // MAX CHRISTMAS (MAX-158): a paper tree in every dining room, with its own topper and its own joke
  if (Xmas.on()) {
    const id = 'xtree', T = Xmas.TREE, a = grow(born, 0.46), J = Xmas.TREES[w];
    target({ id, x: T.x, y: T.y, lift: T.lift, w: T.w * 0.8, h: T.h, name: 'THE TREE', words: J.words, sound: 'ui_ok', fn: (S2, me) => { if (!casePoke(me)) say(me, jokeOf(J.lines, next(me.id) - 1)); } });
    if (a > 0.01) Xmas.drawTree(w, t, a, isHot(id), wobble(id)); // on the pass
  }
  // the guests, and the friends who sit at this counter next shift
  for (const q of S.crowd) q.roomX = q.roomY = null;
  const ppl = guests(w).map((g) => ({ g })); if (n.w === w) S.crowd.filter((q) => String(q.id).startsWith('seat-')).slice(0, 4).forEach((q, i) => ppl.push({ q, x: Rm.SEATS.counter[i].x, y: Rm.SEATS.counter[i].y }));
  else (PT.pals || []).forEach((q, i) => ppl.push({ q, pal: true, x: Rm.SEATS.counter[3 - i].x, y: Rm.SEATS.counter[3 - i].y })); // other rooms: the friends who drop in there, from the door end (the end of the counter keeps its prop in view)
  for (const o of ppl) shadow(o.g ? o.g.x : o.x, o.g ? o.g.y : o.y, 70);
  PT.space = ppl.map((o) => (o.g ? { x: o.g.x, y: o.g.y } : { x: o.x, y: o.y })); // nobody in your face (MAX-167): stepRoom keeps you this side of them
  for (const o of ppl) {
    const born2 = grow(born, 0.5, 0.2);
    if (o.g) {
      const g = o.g, hot = isHot(g.id), talk = PT.say && PT.say.id === g.id && PT.say.t < 1.4 && !reduced() ? Math.sin(t * 18) * 0.05 : 0;
      const tg = target({ id: g.id, x: g.x, y: g.y, lift: 0, w: 90, h: 96, name: 'A REGULAR', words: ['HUH?', 'OH!', 'HEY!'], fn: (S2, me) => { const c = casePoke(me); if (c) return; say(me, jokeOf(g.lines, g.n + next(me.id))); } });
      soft(custTex(g.kind), tg.x, tg.y, 136 * born2 * (hot ? 1.06 : 1) * (1 + talk), 142 * born2, { board: true });
    } else {
      const q = o.q; if (o.pal) { palDraw(o, t, born2, personTex); continue; } const hot = isHot('p_' + q.id), talk = q.said != null && q.said < 1.4 && !reduced() ? Math.sin(t * 18) * 0.04 : 0;
      target({ id: 'p_' + q.id, x: o.x, y: o.y, lift: 0, w: 150, h: 170, name: nameOf(q.who), person: q, friend: true, words: ['HI!', 'OH HEY!'], fn: (S2, me) => { if (!casePoke(me)) S2.talk(q); } });
      soft(personTex(q), o.x, o.y, 150 * born2 * (hot ? 1.06 : 1) * (1 + talk), 156 * born2, { board: true });
      q.roomX = o.x; q.roomY = o.y; // where the bubble goes
    }
  }
  flush(); // the standees close to your eyes, faded (MAX-167)
  drawWords(dt);
}
function pokeProp(tg, kind, q) {
  const w = PT.w, cs = Case.CASES[w];
  if (kind === 'casefile') {
    if (Case.CASE.on) return say(tg, 'Clues so far: ' + Case.CASE.clues + '. The ' + cs.what.toLowerCase() + ' is somewhere in this room!');
    if (caseArmed()) { PT.caseArmed = null; Case.start(w); banner('MISSING ' + cs.what + '!', cs.limit + ' seconds. Poke everything.', C.red); heckle('case', { force: true, line: cs.open }); return say(tg, cs.file); }
    PT.caseArmed = ui.t; return say(tg, Case.fileLine(w));
  }
  if (casePoke(tg)) return;
  const after = Case.solved(w) && kind === cs.culprit ? [cs.after] : []; // a caught culprit has turned over a new leaf
  say(tg, jokeOf(after.concat(q.lines), next(tg.id)));
}
/** While a case runs, anything poked may be a clue or the culprit. True when the case took the poke. */
function casePoke(tg) {
  const c = Case.poke(tg.id); if (!c) return false;
  if (c.solved) {
    const cs = Case.CASES[PT.w]; PT.caught = { id: tg.id, t: 0 }; banner('CASE CLOSED!', 'solved in ' + c.secs + ' s' + (c.first ? ' - casebook ' + Case.closed() + '/5' : ''), '#3fae4a');
    const line = c.all ? cs.solved + ' ' + ALL_CLOSED : cs.solved, trial = MAX.trial && MAX.trial.has(PT.w) && !K.bot();
    PT.soon = { at: ui.t + 1.1, fn: () => heckle('solved', { force: true, line: trial ? 'CASE CLOSED! But a culprit deserves a TRIAL. Everybody, gather round!' : line }) }; // after the culprit's little show
    if (trial) PT.trial = { at: ui.t + 3.6, w: PT.w, found: [...Case.CASE.seen] }; // TASTE TRIAL (MAX-173)
    sfxWord(cs.word, tg.x, tg.y, (tg.lift || 0) + tg.h * 1.1, C.red); // it spits out what it took
    if (MAX.fx) { const s = project(tg.x, tg.y, (tg.lift || 0) + tg.h); MAX.fx.burst('confetti', s.x, s.y, { n: c.all ? 120 : 50 }); } K.sfx('trick');
  }
  say(tg, c.line); return true;
}
// the case file needs two pokes in a row to open the case: one to read it, one to start
const caseArmed = () => PT.caseArmed != null && ui.t - PT.caseArmed < 6;

// ================= THE STREET (first-person extras) =================
const STREET = {
  lamp: ['The lamp post hums the diner song. Badly.', 'Somebody taped a fry to it. Art.'], tree: ['A paper tree. It rustles when nobody is looking.', 'The tree has a nest. The nest has a menu.'],
  bush: ['A bush. It is hiding something. Probably more bush.', 'Pruned into the shape of a burger. Almost.'], bench: ['WET PAINT. It has said that since 1987.', 'A plaque: "In memory of a really good sandwich".'],
  hydrant: ['The hydrant is full of soda. Do not tell the fire brigade.', 'It is red. It is proud. It is a hydrant.'], flowers: ['Flowers! They smell like waffles. Someone planted waffles.', 'A bee is having the best day of its life.'],
  cactus: ['You poked a cactus. The cactus poked back.', 'It is wearing a tiny hat. Of course it is.'], lantern: ['The lantern swings. No wind. Spooky. Delicious.', 'Somebody wrote "MORE NOODLES" on it.'],
  vine: ['Grapes. Nonna says they are for "sauce". Everything is for sauce.', 'The vine has a cousin in the volcano.'], antenna: ['It picks up one channel: a cooking show from the year 3000.', 'BEEP BOOP. That means "more salt" in space.'],
  sign: ['The sign says SIGN.', 'Somebody drew a moustache on the sign.'],
};
/** Street props and doors that the fork can poke (the people and plates are added by the street renderer). */
export function streetTargets(S, props) {
  targets = [];
  for (const q of props) { const lines = q.lines || STREET[q.kind]; if (!lines) continue; target({ id: q.id, x: q.x, y: q.y, lift: q.lift || 0, w: q.w, h: q.h, name: q.name || q.kind.toUpperCase(), words: q.words, sound: q.sound, fn: (S2, me) => { const own = q.fn && q.fn(me); say(me, own || jokeOf(lines, next(me.id))); } }); } // fn: its own doing, and maybe its own line
  for (let w = 0; w < 5; w++) { const open = P.unlocked(w, 0), d = H.before(w, 3); target({ id: 'door' + w, x: d.x, y: d.y, lift: w === 4 ? 26 : 0, w: 70, h: 90, name: open ? WORLDS[w].name.toUpperCase() : 'LOCKED', words: open ? ['KNOCK KNOCK!', 'CREAK!'] : ['LOCKED!'], sound: open ? 'whoosh' : 'ui_back', fn: (S2) => enter(w, S2) }); }
}
/** Adds the street's own people and plates as things to poke. */
export function streetPeople(S) {
  for (const p of crowd(S)) { if (p.hx == null) continue; const sh = p.poke != null ? 0 : H.standeeH(kindOf(p)), h = p.poke != null ? 75 : sh * 0.95; target({ id: 'p_' + p.id, x: p.hx, y: p.hy, lift: 0, w: p.poke != null ? 52 : sh * 0.55, h, name: p.fn ? 'SAY HI' : '', person: p, friend: !!p.who, words: p.fn ? ['HELLO!', 'OH!'] : p.poke != null ? null : ['HEY!', 'HUH?', 'OI!'], sound: p.fn ? 'ui_ok' : 'bump',
    fn: (S2) => { if (p.fn && p.who && PT.dz) PT.later = { at: ui.t + 0.5, fn: () => S2.talk(p) }; else S2.talk(p); } }); } // a friend with a screen to open: after the zoom
  for (const p of Wk.STOPS) { if (p.s === 2) continue; const hs = H.stopAt(p.w, p.s), sg = signAt(p); target({ id: 'st' + p.w + p.s, x: sg.x, y: sg.y, lift: 6, w: 50, h: 56, name: 'SHIFT ' + label(p.w, p.s), words: S.open(p) ? ['ORDER UP!', 'DING!'] : ['LOCKED!'], sound: 'ui_ok', fn: () => H.walkTo(PT.tw, hs.x, hs.y, { stop: hs }) }); }
}
/** The sign of a shift on the street in first person: its ticket on a stick behind the plate, so you can see it at eye height. */
export function drawStopSigns(S, t) {
  const n = S.next();
  for (const p of Wk.STOPS) {
    if (p.s === 2) continue; const o = { s: p.s, open: S.open(p), next: p === n, stars: P.stars(p.w, p.s) }, hot = isHot('st' + p.w + p.s), k = hot ? 1.08 : 1;
    const tx = tex('tks/' + [p.w, p.s, o.open, o.next, o.stars].join(), 110, 150, (g) => { g.fillStyle = '#a0684a'; g.fillRect(50, 90, 10, 60); g.lineWidth = 3; g.strokeStyle = OUT; g.strokeRect(50, 90, 10, 60); ticketArt(label(p.w, p.s), o)(g); });
    const sg = signAt(p); cut(tx, sg.x, sg.y, 44 * k, 60 * k, { board: true, rz: hot ? Math.sin(t * 16) * 0.04 : 0, ry: facing(sg.x, sg.y) });
  }
}

// ================= PEOPLE ON THE SQUARE (MAX-178) =================
// The 2D street's model keeps everybody (who they are, what they say, what bumping them does); on the square each stands where suits them:
// a friend with a question just out from the next shift's kitchen, each kitchen's silly thing out front, friends in their spots (Nonna by a
// bench, the DJ under the bandstand), anybody else at one of the plaza's places, and passers-by on their own routes (hood.js ROUTES).
const walked = new Map(), PASSERS = 3;
const STROLL3 = ['Lovely day for a stroll. Lovely day for a snack.', 'I walk this loop every day. The loop is getting tired of me.', 'Mind the pigeons. They are writing tickets today.',
  'I came for the fountain. I stayed for the smell of fries.', 'Is it lunch yet? It feels like lunch.', 'This square is my gym. I walk to the bakery and back.'];
const extras = []; // three more passers-by the 2D street does not have
function passers() {
  const ids = custIds(); if (!ids.length || extras.length) return extras;
  for (let i = 0; i < PASSERS; i++) extras.push({ id: 'walk3-' + i, kind: ids[(i * 5 + 1) % ids.length], stroller: true, lines: STROLL3, r: 30, stop: 0, walk: 0, route: 3 + i });
  return extras;
}
/** Everybody on the square: the model's crowd and the extra passers-by. */
export const crowd = (S) => S.crowd.concat(passers());
const hashOf = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
/** Where everybody stands this frame: p.hx, p.hy. */
export function place(S, dt) {
  const n = S.next(), used = []; let ka = 0;
  for (const p of crowd(S)) {
    let at;
    if (p.block) at = H.asker(n.w, ka++);
    else if (p.poke != null) at = H.sillyAt(p.poke);
    else if (p.stroller) {
      const i = p.route != null ? p.route : (+String(p.id).replace(/\D/g, '') || 0) % 3, was = walked.has(p.id) ? walked.get(p.id) : i * 700;
      if (p.stop > 0 && p.route != null) p.stop -= dt; if (p.said != null && p.route != null) { p.said += dt; if (p.said > 3) p.said = null; }
      const d = was + (p.stop > 0 ? 0 : 52 * dt); walked.set(p.id, d); const r = H.routeAt(H.ROUTES[i % H.ROUTES.length], d); at = r; p.heading = Math.atan2(r.dx, -r.dy); p.walk = (p.walk || 0) + (p.stop > 0 ? 0 : dt * 6);
    } else if (p.who === 'dj') at = H.DJ_SPOT;
    else if (p.who && H.SPOTS[p.who]) at = H.SPOTS[p.who];
    else at = H.PLACES[hashOf(p.id) % H.PLACES.length];
    let x = at.x, y = at.y;
    if (!p.stroller) { for (let k = 0; k < 6 && used.some((u) => Math.hypot(u.x - x, u.y - y) < 56); k++) x += 56; used.push({ x, y }); }
    const pin = PT.pose && PT.pose[p.id]; if (pin) { x = pin.x; y = pin.y; } // probes pin people for pictures (MAX.overworld.town.pose)
    p.hx = x; p.hy = y;
  }
}
/** Who you keep your distance from on the square (and bump into). */
const bodies = (S) => crowd(S).filter((p) => p.hx != null).map((p) => ({ id: p.id, x: p.hx, y: p.hy, r: p.poke != null ? 40 : 30, p }));
/** A click-walk got there: cook the plate, or hear the person out. */
function arrive(why, S) { if (why.stop) { if (H.standing(PT.tw) === why.stop) S.enter(Wk.stopAt(why.stop.w, why.stop.s)); } else if (why.person) S.talk(why.person); }
/** ENTER while a click-walk is on its way: there now. */
function zip(S) { const a = PT.tw.auto; if (!a) return; PT.tw.x = a.x; PT.tw.y = a.y; PT.tw.auto = null; PT.tw.vx = PT.tw.vy = 0; arrive(a.why, S); }
/** A shift's sign stands just behind its plate, towards its kitchen. p: a 2D stop (w, s). */
export function signAt(p) { const hs = H.stopAt(p.w, p.s), n = H.normal(H.KITCHENS[p.w].ry); return { x: hs.x - n.x * 34, y: hs.y - n.y * 34 }; }
/** Where YOU are on the town map (the 2D street's picture): at the room's kitchen, or in front of the kitchen nearest you on the square. */
export function mapSpot() {
  if (inRoom()) return { x: Wk.KX[PT.w], y: Wk.DOOR_Y - 150, room: true };
  let best = 0, bd = 1e9; for (const k of H.KITCHENS) { const d = Math.hypot(k.x - PT.tw.x, k.y - PT.tw.y); if (d < bd) { bd = d; best = k.w; } }
  return { x: Wk.KX[best], y: Wk.LANE + 30, near: best };
}

// ================= THE 2D LAYER =================
/** Click areas for everything poked, the aim of the crosshair, bubbles, the help arrow, the prompt and the fork. */
export function overlay(c, S, t, dt) {
  const room = inRoom(), mouseOn = t - PT.mouse.t < 3, focusId = K.focus();
  drawZoom(c, t);
  button(c, 'townmap', 'MAP', 104, 106, 150, 50, C.pink, { size: 24, fn: () => MAX.townmap.open(S) }); K.keycap(c, 'M', 206, 106, 34); // the town map (MAX-181), under the difficulty: Encora's card never covers it
  hit('ground', 0, 160, 1600, 600, { fn: () => { skip(); const m = K.mouse(), g = unproject(m.x, m.y); if (!g) return; if (room) Rm.walkTo(PT.me, g.x, g.y); else H.walkTo(PT.tw, g.x, g.y); } });
  // where each target is on the screen, far ones first so that near ones win the click
  const seen = []; for (const tg of targets) { const a = project(tg.x, tg.y, tg.lift || 0), b = project(tg.x, tg.y, (tg.lift || 0) + tg.h); if (a.w <= 4 || b.w <= 4) continue; const hp = Math.max(30, a.y - b.y), wp = Math.max(30, hp * (tg.w / tg.h)); if (a.x + wp / 2 < 0 || a.x - wp / 2 > 1600 || a.y < 0 || b.y > 900) continue; seen.push({ tg, x: a.x - wp / 2, y: b.y, w: wp, h: hp, d: a.w }); }
  seen.sort((p, q) => q.d - p.d);
  lastSeen = seen; // for tools/townspace.mjs (MAX-167)
  for (const s of seen) hit('pk_' + s.tg.id, s.x, s.y, s.w, s.h, { fn: () => { skip(); poke(s.tg, S); } });
  // what the fork is on: under the mouse while it is in use, else what the crosshair in the middle points at (the nearest thing near the middle)
  // under the mouse is worked out here, every frame: the UI's focus only changes when the mouse moves, and in PAPER TOWN the world moves under
  // a still mouse (turning, the zoom on a friend), so the label would name what used to be there (MAX-155). Nearest first, as a click picks.
  const m0 = K.mouse(); let hot = null;
  if (mouseOn && (!focusId || focusId.startsWith('pk_') || focusId === 'ground')) for (let i = seen.length - 1; i >= 0; i--) { const q = seen[i]; if (m0.x >= q.x && m0.x <= q.x + q.w && m0.y >= q.y && m0.y <= q.y + q.h) { hot = q; break; } }
  let aim = null, best = 1e9; for (const s of seen) { if (s.d > 1100) continue; const cx = s.x + s.w / 2, cy = s.y + s.h / 2, dx = Math.abs(cx - 800) - s.w / 2, dy = Math.abs(cy - 450) - s.h / 2; if (dx > 260 || dy > 220) continue; const sc = Math.max(0, dx) + Math.max(0, dy) * 0.6 + s.d * 0.15; if (sc < best) { best = sc; aim = s; } }
  PT.aim = aim ? aim.tg : null; PT.hot = hot ? hot.tg : mouseOn ? null : PT.aim;
  // speech: the street's people talk through the model; props and guests through PT.say. Gathered first, so the help arrow never covers a
  // line (MAX-158: on CASE CLOSED the NEXT arrow sat on the culprit's bubble). In a room it steps aside while the line is said; on the street,
  // where it points at whoever waits with a question, it rises just above their bubble.
  const lines = [];
  for (const p of room ? S.crowd : crowd(S)) {
    const x = room ? p.roomX : p.hx, y = room ? p.roomY : p.hy; if (x == null || (room && !String(p.id).startsWith('seat-'))) continue;
    const top = project(x, y, room ? (p.poke != null ? 150 : p.stroller ? 160 : p.shade ? 110 : 190) : p.poke != null ? 85 : H.standeeH(kindOf(p)) * 1.02 + 6); if (top.w <= 4 || top.x < -200 || top.x > 1800) continue;
    if (!room && p.badge) { const k = reduced() ? 1 : 1 + Math.sin(t * 6) * 0.1; at(c, top.x + 30, top.y + 10, 0, k, () => { c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fillStyle = p.badgeCol || C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, p.badge, 0, 1, 24, { fill: OUT, lw: 0 }); }); }
    const near = !room && Math.hypot(x - PT.tw.x, y - PT.tw.y) < 170;
    if (p.said != null && p.line) lines.push([p.line, clamp(top.x, 260, 1340), clamp(top.y - 6, 250, 700), 22, { max: 460, k: backOut(p.said / 0.25) }]);
    else if (!room && p.say && (near || p.block)) lines.push([p.say, clamp(top.x, 220, 1380), clamp(top.y - 6, 250, 700), 20, { max: 380 }]); // never over the GOAL bar (MAX-168)
  }
  if (PT.say) { PT.say.t += dt; const s = PT.say, top = project(s.x, s.y, s.h + 14); if (s.t > 3.2) PT.say = null; else if (top.w > 4) lines.push([s.line, clamp(top.x, 260, 1340), clamp(top.y - 6, 250, 700), 22, { max: 480, k: backOut(s.t / 0.25) }]); }
  // the help arrow: over the next shift's sign (or ticket), or whoever stands in the way
  const n = S.next(), ask = S.crowd.find((q) => q.block);
  if (!S.hop) {
    let a = null; if (room) { if (n.w === PT.w) { const tk = Rm.TICKETS[n.s]; a = project(tk.x, tk.y, tk.h + 130); } } else { const hs = H.stopAt(n.w, n.s), sg = signAt(n); a = n.s === 2 ? project(hs.x, hs.y, 120) : project(sg.x, sg.y, 84); } // always the next shift (MAX-168)
    if (a && a.w > 4 && a.x > 40 && a.x < 1560) {
      let ay = clamp(a.y, 190, 700), show = true;
      for (const l of lines) if (overlaps(c, l, a.x, ay)) { if (room) show = false; else ay = Math.max(190, Math.min(ay, l[2] - l[3] - 48)); } // 48: the bubble's height and tail, and a gap
      if (show) helpArrow(c, a.x, ay, t, room ? 'NEXT' : P.total() < 45 && n.s < 2 ? 'NEXT' : '');
    }
  }
  for (const l of lines) bubble(c, l[0], l[1], l[2], l[3], l[4]);
  Case.drawHud(c);
  if (!S.hop && !K.wiping()) prompt(c, S, t, room);
  PT.fork = { mouseOn, hot, aim };
}
/** Would the help arrow at (ax, ay) (its label, its bounce) touch this speech bubble? The bubble's box as overworld/art.js bubble() draws it. */
function overlaps(c, l, ax, ay) {
  const [s, x, y, size, o] = l, w = Math.min(o.max || 420, K.measure(c, s, 'bold ' + size + 'px ' + K.BODY) + 34), h = size + 22, y1 = y - 2, y0 = y - h - 16;
  return ax + 40 > x - w / 2 && ax - 40 < x + w / 2 && ay + 8 > y0 && ay - 118 < y1;
}
/** The fork, drawn last of all, over the HUD too. */
export function drawCursor(c, t) { const f = PT.fork; if (f) cursor(c, t, f.mouseOn, f.hot, f.aim); }
/** How strongly the 2D HUD shows (MAX-155): faint while you walk or turn, back in full when you stand still, the mouse goes near it, or a key
 *  moves onto one of its buttons. Nothing is ever turned off: every button works at any strength. */
function hudFade(S, dt, moving) {
  const m = K.mouse(), f = K.focus(), near = ui.t - PT.mouse.t < 2 && (m.y < 190 || m.y > 760);
  PT.still = moving ? 0 : PT.still + dt;
  const want = K.bot() || near || PT.still > 0.7 || S.hop || (f && !f.startsWith('pk_') && f !== 'ground') ? 1 : 0.28;
  PT.hudA = reduced() ? want : PT.hudA + (want - PT.hudA) * Math.min(1, dt * (want > PT.hudA ? 10 : 5));
}
/** What ENTER, E and Q do right now: always at the bottom middle, over the street. */
function prompt(c, S, t, room) {
  const y = 734 + (reduced() ? 0 : Math.sin(t * 4) * 2), ask = S.crowd.find((q) => q.block), tk = room && PT.aim && /^ticket(\d)$/.exec(PT.aim.id);
  const hp = !room && H.standing(PT.tw), p = room ? tk && Wk.stopAt(PT.w, +tk[1]) : hp && Wk.stopAt(hp.w, hp.s), run = !room && PT.tw.auto && PT.tw.auto.why; // ENTER: only where it cooks (MAX-181)
  let x = 560;
  if (p || run) { x += K.keycap(c, 'ENTER', x, y, 38) / 2 + 8; x += txt(c, run ? 'skip' : S.open(p) ? 'COOK ' + label(p.w, p.s) : 'LOCKED', x, y, 26, { align: 'left', fill: C.yellow, lw: 7, max: 240 }) + 30; }
  { const x0 = x, w = K.keycap(c, 'M', x + 18, y, 38); x += w + 6; x += txt(c, 'MAP', x + 8, y, 24, { align: 'left', fill: p ? '#fff' : C.yellow, lw: 7 }) + 34; hit('mapcue', x0 - 4, y - 26, x - x0 - 20, 52, { fn: () => MAX.townmap.open(S) }); } // a tap on it opens it too
  if (PT.aim || (ask && !room)) { const w = K.keycap(c, 'E', x + 18, y, 38); x += w + 6; x += txt(c, PT.aim && !/^p_/.test(PT.aim.id) ? 'POKE' : 'SAY HI', x + 8, y, 24, { align: 'left', fill: '#fff', lw: 7 }) + 34; } // no aim: E walks to the friend with a question
  const w = K.keycap(c, 'Q', x + 18, y, 38); txt(c, room ? 'STREET' : 'ROOM', x + w + 14, y, 24, { align: 'left', fill: '#fff', lw: 7 });
}
/** The fork: where the mouse is while it is in use, else a crosshair in the middle that snaps round what E would poke. */
function cursor(c, t, mouseOn, hot, aim) {
  const m = K.mouse();
  if (aim && !mouseOn) { // brackets round what E pokes
    const k = reduced() ? 0 : Math.sin(t * 8) * 4, x0 = aim.x - 10 - k, y0 = aim.y - 10 - k, x1 = aim.x + aim.w + 10 + k, y1 = aim.y + aim.h + 10 + k, L = 26;
    c.lineWidth = 9; c.strokeStyle = OUT; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(x0, y0 + L); c.lineTo(x0, y0); c.lineTo(x0 + L, y0); c.moveTo(x1 - L, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + L); c.moveTo(x1, y1 - L); c.lineTo(x1, y1); c.lineTo(x1 - L, y1); c.moveTo(x0 + L, y1); c.lineTo(x0, y1); c.lineTo(x0, y1 - L); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = C.yellow; }
    if (aim.tg.name) txt(c, aim.tg.name, aim.x + aim.w / 2, Math.max(180, y0 - 22), 24, { fill: '#fff', lw: 7, max: 420 });
  }
  const x = mouseOn ? m.x : 800, y = mouseOn ? m.y : 450, on = !!(mouseOn ? hot : aim);
  if (!mouseOn) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(800, 450, 16, 0, TAU); c.stroke(); }
  at(c, x, y, -0.55 + (on && !reduced() ? Math.sin(t * 14) * 0.12 : 0), mouseOn ? 1 : 0.7, () => fork(c, on));
  if (mouseOn && hot && hot.tg.name) txt(c, hot.tg.name, x + 34, y + 44, 22, { align: 'left', fill: C.yellow, lw: 7, max: 360 });
}
function fork(c, on) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  const shape = () => { c.beginPath(); c.moveTo(-3, 6); c.lineTo(-4, 52); c.quadraticCurveTo(0, 58, 4, 52); c.lineTo(3, 6); for (let i = 0; i < 4; i++) { const x = -10.5 + i * 7; c.moveTo(x, 4); c.lineTo(x, -22); } c.moveTo(-12, 4); c.quadraticCurveTo(0, 14, 12, 4); };
  c.strokeStyle = OUT; c.lineWidth = 11; shape(); c.stroke(); c.strokeStyle = on ? C.yellow : '#fff'; c.lineWidth = 5; shape(); c.stroke();
}
export const lastTargets = () => targets;
/** Where every target was on the screen last frame: { tg, x, y, w, h, d } (d: its depth from the eye). For tools/townspace.mjs. */
let lastSeen = [];
export const lastRects = () => lastSeen;
