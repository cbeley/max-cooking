// TASTE TRIAL (MAX-173): the courtroom-comedy set piece after a MISSING SPICE case. The dining room folds up into a paper ring; the
// suspects stand round it on little podiums and the ring spins whoever has the floor round to face you. Their hot takes slam in word by
// word; pick a clue card and fire it at the take that is not true. A hit: a callout across the screen, speed lines, a camera punch, the
// ring spins to the next speaker. A miss: a joke and the hint (after two, the answer lights up). Then the culprit cracks, the judge
// sums up, and a stamp. Nobody can lose, ESC skips, about a minute and a half.
//   MAX.trial.open(w, found, back)   room w's trial (found: the casebook keys found during the case; back: where to go after)
//   MAX.trial.has(w)                 room w has a trial
// Keys: LEFT/RIGHT a card, UP/DOWN the take, ENTER/SPACE fire, ESC skip (a pad's D-pad, A and B are the same keys). Mouse and touch: tap
// a card, then tap the take (or FIRE). The data and the rules: trials.js.
import { TRIALS, trialOf, start, fire, answer, grade, parts } from './trials.js';
import { PROP, DRESS } from '../overworld3d/roomart.js';
import { canvas, dieCut } from '../overworld3d/core.js';
import { bust } from '../overworld/street.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, SCREENS, BACK, KEYS_OF, txt, at, rr, panel, hit, button, clamp, backOut, reduced } = K;
const sfx = (s) => K.sfx && K.sfx(s);

// ================= ART =================
const arts = new Map();
/** A cast member as a die-cut paper standee (a canvas), drawn once. */
function standee(m) {
  const key = m.art + '/' + m.kind; if (arts.has(key)) return arts.get(key);
  let cv = null;
  if (m.art === 'prop' && PROP[m.kind]) { const q = PROP[m.kind]; cv = dieCut(canvas(q.w + 16, q.h + 16, (g) => { g.translate(8, 8); q.draw(g); })); cv.lw = q.w + 16; cv.lh = q.h + 16; }
  else if (m.art === 'cust') { const ids = Object.keys((MAX.art && MAX.art.customer) || {}); if (ids.length) { const id = ids[m.kind % ids.length]; cv = dieCut(canvas(240, 250, (g) => { g.translate(120, 242); g.scale(0.9, 0.9); MAX.drawCustomer(g, id, { t: 1.5, mood: 1, eat: 0, angry: false }); })); cv.lw = 240; cv.lh = 250; } }
  arts.set(key, cv); return cv;
}
/** The little pictures on the clue cards. */
const PIC = {
  sneeze: (c) => { txt(c, 'ACHOO!', 0, 0, 22, { fill: '#fff', lw: 6, max: 90 }); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-30 + i * 15, 22 + (i % 2) * 6, 4, 0, TAU); c.fillStyle = '#9fe6ff'; c.fill(); } },
  sparkle: (c) => { c.fillStyle = '#fff3a0'; c.strokeStyle = OUT; c.lineWidth = 3; for (const [x, y, r] of [[-12, -4, 20], [18, 14, 11], [20, -20, 8]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); } },
  cloud: (c) => { c.fillStyle = '#e8343a'; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); for (const [x, y, r] of [[-18, 4, 16], [0, -8, 20], [20, 4, 15]]) c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); txt(c, '♪', 28, -22, 22, { fill: '#fff', lw: 5 }); },
  smoke: (c) => { c.strokeStyle = '#8d7b99'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = -1; k <= 1; k++) { c.beginPath(); for (let y = 26; y > -28; y -= 4) c.lineTo(k * 18 + Math.sin(y / 7 + k) * 7, y); c.stroke(); } },
  drops: (c) => { c.fillStyle = '#3a2440'; for (const [x, y, r] of [[-22, 18, 7], [-4, 4, 8], [14, -10, 9], [28, -24, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } },
  bubble: (c, s = 'GLUG!') => { c.beginPath(); c.arc(-8, 4, 22, 0, TAU); c.fillStyle = '#bdf0ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); txt(c, s, 6, -18, 18, { fill: '#fff', lw: 5, max: 80 }); },
  coat: (c) => { c.beginPath(); c.moveTo(-14, -26); c.lineTo(14, -26); c.lineTo(24, 26); c.lineTo(-24, 26); c.closePath(); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); c.beginPath(); c.arc(0, -30, 10, Math.PI, 0); c.fillStyle = '#5a2bc4'; c.fill(); c.stroke(); },
  paw: (c) => { c.save(); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 6, 18, 22, 0, 0, TAU); c.fillStyle = '#fff6e0'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); c.restore(); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 30, -6, 8, d < 0 ? 2 : -1.2, d < 0 ? 4 : 1.2); c.stroke(); } },
  note: (c) => { txt(c, '♪♫', 0, 0, 44, { fill: '#8ee53f', lw: 7 }); },
  ring: (c) => { c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fillStyle = OUT; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6, -30); c.lineTo(i * 6, 30); c.stroke(); } c.beginPath(); c.arc(4, 6, 8, 0, TAU); c.fillStyle = '#8ee53f'; c.fill(); },
  candy: (c) => { for (const [x, y, col] of [[-16, 6, C.pink], [8, -8, C.yellow], [18, 14, '#2fd6ff']]) { c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); } },
  frame: (c) => { c.lineWidth = 7; c.strokeStyle = '#c98f5a'; c.strokeRect(-26, -26, 52, 52); c.lineWidth = 3; c.strokeStyle = OUT; c.strokeRect(-30, -30, 60, 60); c.beginPath(); c.arc(0, -2, 10, 0, TAU); c.fillStyle = '#fff6e0'; c.fill(); c.stroke(); },
  eyes: (c) => { for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 16, 0, 13, 16, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); c.beginPath(); c.arc(d * 16 + 6, 2, 6, 0, TAU); c.fillStyle = OUT; c.fill(); } },
  signal: (c) => { c.lineWidth = 4; c.strokeStyle = OUT; for (let r = 10; r <= 34; r += 12) { c.beginPath(); c.arc(-14, 18, r, -1.3, -0.2); c.stroke(); } c.beginPath(); c.arc(-14, 18, 5, 0, TAU); c.fillStyle = C.red; c.fill(); },
  rocket: (c) => { c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(18, -6, 12, 24); c.lineTo(-12, 24); c.quadraticCurveTo(-18, -6, 0, -30); c.fillStyle = '#f4f4ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); c.beginPath(); c.arc(0, -4, 6, 0, TAU); c.fillStyle = '#9fe6ff'; c.fill(); },
  record: (c) => { c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fillStyle = '#e8343a'; c.fill(); },
};

PIC.glug = (c) => PIC.bubble(c, 'GLUG!'); PIC.bloop = (c) => PIC.bubble(c, 'BLOOP!'); PIC.gurgle = (c) => PIC.bubble(c, 'NONNA'); PIC.shake = (c) => { PIC.sparkle(c); txt(c, 'SHAKE', 0, 30, 14, { fill: '#fff', lw: 4 }); };

// ================= THE STATE =================
// phase: intro, swing (the ring turns to the next speaker), beat, fly (a card in the air), hit, miss, reveal, stamp
let T = null; // { w, trial, st, phase, t, back, rot, rotTo, claimT, hint, help, say, fly, call, parts, lines, z, shake, bits }
const R = { cx: 800, cy: 640, rx: 620, ry: 150 };
const castIdx = (id) => T.trial.cast.findIndex((m) => m.id === id);
/** The ring's angle that brings cast member i to the back middle, facing you. */
const angleFor = (i, n = T.trial.cast.length) => Math.PI - (i / n) * TAU;
const beatNow = () => T.trial.beats[T.st.beat];
const claimDur = (s) => clamp(1.4 + s.length * 0.045, 2.6, 4.8) + (reduced() ? 1.2 : 0);

function open(w, found = [], back) { if (!trialOf(w)) return false; K.go('trial', { w, found, back }); return true; }
function init() {
  const d = ui.data, trial = trialOf(d.w); if (!trial) return false;
  T = { w: d.w, trial, st: start(trial, d.found || []), phase: 'intro', t: 0, back: d.back, rot: angleFor(0, trial.cast.length) + Math.PI * 1.5, rotTo: angleFor(0, trial.cast.length), claimT: 0, hint: null, help: false, say: null, fly: null, call: null, z: 0.72, shake: 0, bits: [], wordsT: 0, seen: d };
  sfx('whoosh'); return true;
}
function go(phase) { T.phase = phase; T.t = 0; }
function leave(skipped) {
  if (!T || T.left) return; T.left = true; const back = T.back; sfx(skipped ? 'ui_back' : 'ui_ok');
  if (skipped) K.toast('COURT ADJOURNED', T.trial.adjourn || 'The case stays closed.');
  if (back) back(); else K.go('map');
}
// the next beat: the ring spins the speaker round to the back, the camera swings
function nextBeat() { const i = castIdx(beatNow().who); T.rotTo = angleFor(i) - TAU * (reduced() ? 0 : 1); T.st.claim = 0; T.claimT = 0; T.wordsT = 0; T.hint = null; T.help = false; go('swing'); sfx('whoosh'); }
function setClaim(i) { const n = beatNow().claims.length; T.st.claim = (i + n) % n; T.claimT = 0; T.wordsT = 0; sfx('ui_move'); }
function setCard(i) { const n = T.trial.cards.length; T.st.card = (i + n) % n; sfx('card'); }
function shoot() {
  if (T.phase !== 'beat') return; T.fly = { card: T.st.card, claim: T.st.claim }; go('fly'); sfx('whoosh');
}
function land() {
  const r = fire(T.st, T.trial, T.fly.card, T.fly.claim);
  if (r.ok) { T.call = r; T.say = { who: T.trial.beats[T.st.beat - 1].who, line: r.line }; T.shake = 1; burst(800, 190, 60); go('hit'); sfx('trick'); setTimeout(() => sfx('stamp'), 120); return; }
  T.say = { who: beatNow().who, line: r.line }; T.hint = r.hint; if (r.help) { T.help = true; const a = answer(beatNow(), T.trial); T.st.card = a.card; T.st.claim = a.claim; T.wordsT = 0; } T.shake = 0.5; go('miss'); sfx('bump');
}
function advance() { // ENTER outside a beat: hurry things along
  if (T.phase === 'intro' && T.t > 0.5) nextBeat();
  else if (T.phase === 'hit' && T.t > 0.6) T.t = 9;
  else if (T.phase === 'miss' && T.t > 0.4) T.t = 9;
  else if (T.phase === 'reveal' && T.t > 0.6) T.t = 99;
  else if (T.phase === 'stamp' && T.t > 0.8) leave(false);
}
function step(dt) {
  T.t += dt; T.wordsT += dt; T.shake = Math.max(0, T.shake - dt * 2.5);
  const still = reduced(); T.rot += (T.rotTo - T.rot) * Math.min(1, dt * (T.phase === 'swing' ? 4.2 : 3)); if (still) T.rot = T.rotTo;
  const zTo = T.phase === 'intro' ? 0.72 : T.phase === 'hit' ? 1.42 : T.phase === 'reveal' || T.phase === 'stamp' ? 1.1 : 1.28; T.z += (zTo - T.z) * Math.min(1, dt * (T.phase === 'hit' ? 9 : 3));
  for (const b of T.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.r += b.vr * dt; } T.bits = T.bits.filter((b) => b.t < 1.6);
  if (T.phase === 'intro' && T.t > 3.2) nextBeat();
  else if (T.phase === 'swing' && (T.t > 0.85 || still)) go('beat');
  else if (T.phase === 'beat') { T.claimT += dt; if (T.claimT > claimDur(beatNow().claims[T.st.claim].s) && !T.help) { const n = beatNow().claims.length; T.st.claim = (T.st.claim + 1) % n; T.claimT = 0; T.wordsT = 0; } }
  else if (T.phase === 'fly' && T.t > 0.32) land();
  else if (T.phase === 'miss' && T.t > 2.6) { T.say = null; T.claimT = 0; go('beat'); }
  else if (T.phase === 'hit' && T.t > 2.4) { T.say = null; T.call = null; if (T.st.done) { T.rv = 0; T.rotTo = angleFor(castIdx(T.trial.reveal[0].who)) - (still ? 0 : TAU); go('reveal'); sfx('trick'); } else nextBeat(); }
  else if (T.phase === 'reveal' && T.t > 3.4) { T.rv++; T.t = 0; if (T.rv >= T.trial.reveal.length) { go('stamp'); sfx('stamp'); } else if (T.trial.reveal[T.rv].who !== T.trial.judge) T.rotTo = angleFor(castIdx(T.trial.reveal[T.rv].who)); }
}
function burst(x, y, n) { if (reduced()) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 300 + Math.random() * 700; T.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 300, r: Math.random() * 6, vr: (Math.random() - 0.5) * 20, col: [C.yellow, C.pink, '#fff', '#2fd6ff', C.red][i % 5], t: 0 }); } }

// ================= DRAWING =================
let lastT = 0;
SCREENS.trial = (c) => {
  if (!T || T.seen !== ui.data) { if (!init()) { K.go('map'); return; } lastT = ui.t; }
  const dt = clamp(ui.t - lastT, 0, 0.05); lastT = ui.t; step(dt);
  const still = reduced(), sh = T.shake && !still ? T.shake * 14 : 0;
  c.save(); if (sh) c.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  backdrop(c);
  ring(c);
  c.restore();
  if (T.phase === 'swing' || T.phase === 'hit') speedLines(c, T.phase === 'hit' ? 1 : 1 - T.t / 0.85);
  judge(c);
  if (['beat', 'fly', 'miss', 'swing'].includes(T.phase)) { band(c); hand(c); }
  if (T.phase === 'fly') flyCard(c);
  if (T.phase === 'hit') callout(c);
  if (T.say && (T.phase !== 'hit' || T.t > 0.9)) bubble(c, T.say); // on a hit: after the callout has landed
  if (T.phase === 'intro') title(c);
  if (T.phase === 'reveal') reveal(c);
  if (T.phase === 'stamp') stamp(c);
  for (const b of T.bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.col; c.fillRect(-7, -4, 14, 8); c.restore(); }
  controls(c);
};
function backdrop(c) {
  // the diner's teal wall with a halftone, the rays of drama behind the ring, the checkerboard floor of the ring itself
  const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#2b1a5a'); g.addColorStop(0.55, '#7a2f8a'); g.addColorStop(1, '#e8508a'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
  c.save(); c.globalAlpha = 0.22; const a0 = reduced() ? 0 : ui.t * 0.12; for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(800, 470); c.arc(800, 470, 1400, a0 + (i / 24) * TAU, a0 + ((i + 1) / 24) * TAU); c.closePath(); c.fillStyle = C.yellow; c.fill(); } c.restore();
}
/** The ring: floor, podiums and standees, through the camera (zoomed on whoever has the floor). */
function ring(c) {
  const z = T.z, tilt = reduced() ? 0 : T.phase === 'swing' ? Math.sin(T.t / 0.85 * Math.PI) * 0.06 : T.phase === 'hit' ? -0.03 : 0, fy = R.cy - R.ry;
  c.save(); c.translate(800, 575 - (T.phase === 'intro' ? (1 - z) * 60 : 0)); c.scale(z, z); c.rotate(tilt); c.translate(-800, -fy);
  // the floor: a checkerboard disc
  c.save(); c.beginPath(); c.ellipse(R.cx, R.cy, R.rx + 90, R.ry + 50, 0, 0, TAU); c.fillStyle = OUT; c.fill(); c.beginPath(); c.ellipse(R.cx, R.cy, R.rx + 80, R.ry + 42, 0, 0, TAU); c.clip();
  const dr = DRESS[T.w] || DRESS[0], f0 = dr.floor[0], f1 = dr.floor[1]; // the room's own floor, folded up into the ring
  for (let y = R.cy - R.ry - 60; y < R.cy + R.ry + 60; y += 26) for (let x = R.cx - R.rx - 100; x < R.cx + R.rx + 100; x += 52) { c.fillStyle = (Math.floor(x / 52) + Math.floor(y / 26)) % 2 ? f0 : f1; c.fillRect(x, y, 52, 26); }
  c.restore();
  c.beginPath(); c.ellipse(R.cx, R.cy, R.rx * 0.34, R.ry * 0.34, 0, 0, TAU); c.fillStyle = (DRESS[T.w] || DRESS[0]).low; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); // the table in the middle
  txt(c, 'TASTE TRIAL', R.cx, R.cy, 30, { fill: '#fff', lw: 8, max: 360 });
  // everybody, far ones first
  const n = T.trial.cast.length, who = T.phase === 'reveal' ? T.trial.reveal[T.rv].who : T.phase === 'stamp' ? T.trial.reveal[0].who : beatNow() && beatNow().who;
  const list = T.trial.cast.map((m, i) => { const a = (i / n) * TAU + T.rot; return { m, i, a, x: R.cx + Math.sin(a) * R.rx, y: R.cy + Math.cos(a) * R.ry, k: 0.78 + 0.32 * ((Math.cos(a) + 1) / 2) }; }).sort((p, q) => p.y - q.y);
  const cards = ['beat', 'fly', 'miss', 'swing'].includes(T.phase);
  for (const o of list) {
    // while the cards are up, whoever would stand in the card row steps out of it (fades as the ring brings them round)
    const sy = 575 + (o.y - fy) * z, clear = cards ? clamp((660 - sy) / 50, 0, 1) : 1; if (clear <= 0.01) continue; c.globalAlpha = clear;
    const up = T.phase === 'intro' ? backOut(clamp((T.t - 0.3 - o.i * 0.14) / 0.35, 0, 1)) : 1, talking = o.m.id === who && (T.phase === 'beat' || T.phase === 'reveal') && T.wordsT < 1.6;
    const cv = standee(o.m), H = 250 * o.k, guilty = T.phase === 'stamp' && o.m.id === T.trial.reveal[0].who;
    // the podium
    rr(c, o.x - 62 * o.k, o.y - 18 * o.k, 124 * o.k, 46 * o.k, 10 * o.k, OUT); rr(c, o.x - 57 * o.k, o.y - 14 * o.k, 114 * o.k, 36 * o.k, 8 * o.k, o.m.id === who ? C.yellow : '#fff6e0');
    if (o.k > 0.95) txt(c, o.m.name, o.x, o.y + 4 * o.k, 15 * o.k, { fill: OUT, lw: 0, max: 108 * o.k });
    if (!cv || up <= 0.01) continue;
    const w = (cv.lw / cv.lh) * H, wob = talking && !reduced() ? Math.sin(ui.t * 22) * 0.04 : 0, spin = T.phase === 'reveal' && T.rv === 0 && o.m.id === who && !reduced() ? Math.cos(T.t * 14) : 1;
    c.save(); c.translate(o.x, o.y - 14 * o.k); c.scale(spin * (1 + wob), up * (1 - wob)); if (guilty) c.rotate(0.12);
    c.drawImage(cv, -w / 2, -H, w, H); c.restore();
  }
  c.globalAlpha = 1;
  c.restore();
}
function speedLines(c, k) {
  if (reduced() || k <= 0) return; c.save(); c.globalAlpha = clamp(k, 0, 1) * 0.8; c.strokeStyle = '#fff'; c.lineWidth = 5;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + ui.t * 0.7, r0 = 470 + ((i * 53) % 5) * 40 + ((ui.t * 900) % 120); c.beginPath(); c.moveTo(800 + Math.cos(a) * r0, 450 + Math.sin(a) * r0 * 0.62); c.lineTo(800 + Math.cos(a) * (r0 + 300), 450 + Math.sin(a) * (r0 + 300) * 0.62); c.stroke(); }
  c.restore();
}
function judge(c) {
  // the bench, top right: whoever presides, with a wooden spoon for a gavel
  const k = T.phase === 'intro' ? backOut(clamp((T.t - 0.9) / 0.4, 0, 1)) : 1; if (k <= 0.01) return;
  at(c, 160, 470, -0.03, k, () => {
    rr(c, -150, -40, 300, 140, 20, OUT); rr(c, -144, -34, 288, 128, 16, '#a0684a'); txt(c, 'PRESIDING', 0, 70, 24, { fill: C.yellow, lw: 7 });
    at(c, 0, -26, 0, 1.25, () => bust(c, T.trial.judge, T.phase === 'stamp' || T.phase === 'hit' ? 'happy' : 'smug'));
    const bang = T.phase === 'hit' && !reduced() ? Math.max(0, 1 - T.t * 4) : 0; at(c, 130, -40, -0.6 + bang * 0.9, 1, () => { rr(c, -6, -10, 12, 90, 6, '#c98f5a'); c.beginPath(); c.ellipse(0, -22, 22, 30, 0, 0, TAU); c.fillStyle = '#c98f5a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); });
  });
}
/** The hot take: the speaker's name, the take word by word, which take it is, and the arrows. */
function band(c) {
  const beat = beatNow(); if (!beat) return; const q = beat.claims[T.st.claim], m = T.trial.cast[castIdx(beat.who)], still = reduced();
  const tapTake = hit('take', 210, 96, 1180, 190, { fn: () => { if (T.phase === 'beat') shoot(); } }), lit = T.help && q.lie;
  rr(c, 112, 92, 1376, 198, 30, OUT); rr(c, 120, 100, 1360, 182, 26, lit && !still && Math.sin(ui.t * 8) > 0 ? '#5a2bc4' : '#3b1a6a');
  rr(c, 150, 74, 330, 50, 18, C.pink); txt(c, m.name, 315, 99, 26, { fill: '#fff', lw: 7, max: 300 });
  txt(c, 'HOT TAKE ' + (T.st.claim + 1) + '/' + beat.claims.length, 1330, 99, 22, { fill: C.yellow, lw: 7 });
  for (const [x, d, id] of [[160, -1, 'takeL'], [1440, 1, 'takeR']]) { const s = hit(id, x - 30, 150, 60, 80, { fn: () => { if (T.phase === 'beat') setClaim(T.st.claim + d); } }); txt(c, d < 0 ? '◀' : '▶', x, 190, 44 + s.f * 8, { fill: '#fff', lw: 6 }); }
  // the words: each slams in, hot ones big and yellow
  const ws = []; parts(q.s).forEach((p) => p.s.split(' ').forEach((w, j) => { if (!w) return; if (j === 0 && /^[!?.,]+$/.test(w) && ws.length) ws[ws.length - 1].tail = w; else ws.push({ w, hot: p.hot }); }));
  const size = (h) => (h ? 50 : 40), font = (h) => '900 ' + size(h) + 'px ' + (K.LOUD || 'sans-serif'); const lines = [[]]; let lw = 0;
  for (const o of ws) { c.font = font(o.hot); o.width = c.measureText(o.w + (o.tail || '') + ' ').width; if (lw + o.width > 1180 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(o); lw += o.width; }
  let i = 0; lines.forEach((ln, li) => {
    const tw = ln.reduce((s, o) => s + o.width, 0); let x = 800 - tw / 2; const y = 191 + (li - (lines.length - 1) / 2) * 58;
    for (const o of ln) { const k = still ? 1 : backOut(clamp((T.wordsT - i * 0.06) / 0.18, 0, 1)), wig = o.hot && !still ? Math.sin(ui.t * 9 + i) * 0.04 : 0; if (k > 0.01) at(c, x + o.width / 2, y, wig + (still ? 0 : ((i * 37) % 7 - 3) * 0.006), k * (1 + (1 - k) * 0.6), () => txt(c, o.w + (o.tail || ''), 0, 0, size(o.hot), { fill: o.hot ? (lit ? C.pink : C.yellow) : '#fff', lw: o.hot ? 12 : 8 })); x += o.width; i++; }
  });
  if (T.hint) { rr(c, 330, 296, 940, 44, 18, C.yellow); txt(c, 'HINT: ' + T.hint, 800, 318, 19, { body: true, fill: OUT, max: 910 }); } // just under the take, over the ring's far side
  return tapTake;
}
/** The clue cards, fanned along the bottom; the chosen one up and its words above. */
function hand(c) {
  const cards = T.trial.cards, n = cards.length, W = 230, gap = 250, x0 = 700 - ((n - 1) * gap) / 2;
  cards.forEach((cd, i) => {
    const on = i === T.st.card, flying = T.phase === 'fly' && T.fly.card === i, x = x0 + i * gap, y = on ? 724 : 750, s = hit('card' + i, x - W / 2, y - 70, W, 140, { fn: () => { if (T.phase === 'beat' && T.st.card !== i) setCard(i); } }); // a tap only picks: firing is the take or FIRE, never by accident
    if (flying) return;
    at(c, x, y, (i - (n - 1) / 2) * 0.03, on ? 1.06 + s.f * 0.03 : 1 + s.f * 0.04, () => {
      rr(c, -W / 2 - 6, -76, W + 12, 152, 20, on ? C.yellow : OUT); rr(c, -W / 2, -70, W, 140, 16, '#fff6e0'); rr(c, -W / 2, -70, W, 42, 16, T.help && on ? C.pink : '#5a2bc4');
      txt(c, cd.name, 0, -49, 20, { fill: '#fff', lw: 6, max: W - 28 }); at(c, 0, 14, 0, 1.2, () => (PIC[cd.pic] || PIC.record)(c));
      if (T.st.found[i]) { c.beginPath(); c.arc(W / 2 - 4, -78, 17, 0, TAU); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, '★', W / 2 - 4, -77, 20, { fill: OUT, lw: 0 }); }
    });
  });
  const cd = cards[T.st.card]; rr(c, 230, 598, 940, 42, 18, 'rgba(43,16,48,.85)'); txt(c, cd.name + ': ' + cd.text, 700, 619, 19, { body: true, fill: '#fff', max: 910 });
  button(c, 'fire', 'FIRE!', 1440, 740, 230, 120, C.red, { size: 52, sub: T.st.found[T.st.card] ? 'you found this one' : 'from the case file', disabled: T.phase !== 'beat', fn: shoot });
}
function flyCard(c) {
  const k = clamp(T.t / 0.32, 0, 1), n = T.trial.cards.length, x0 = 700 - ((n - 1) * 250) / 2 + T.fly.card * 250, x = x0 + (800 - x0) * k, y = 724 + (190 - 724) * k * (2 - k);
  at(c, x, y, k * 6, 1 - k * 0.4, () => { rr(c, -115, -70, 230, 140, 16, C.yellow); txt(c, T.trial.cards[T.fly.card].name, 0, 0, 24, { fill: OUT, lw: 0, max: 210 }); });
}
/** The callout: the card wins, the take shatters, a word the size of the screen. */
function callout(c) {
  const t = T.t, still = reduced(), k = still ? 1 : backOut(clamp(t / 0.22, 0, 1)), out = clamp((t - 1.9) / 0.4, 0, 1);
  c.save(); c.globalAlpha = 1 - out;
  at(c, 800, 330, -0.08, 1, () => { const h = 200 * Math.min(1, k); c.fillStyle = OUT; c.fillRect(-1000, -h / 2 - 12, 2000, h + 24); c.fillStyle = C.red; c.fillRect(-1000, -h / 2, 2000, h); at(c, 0, 0, 0, still ? 1 : 2.2 - 1.2 * k, () => txt(c, T.call.call, 0, 0, 130, { fill: '#fff', lw: 26, max: 1400 })); });
  c.restore();
}
function bubble(c, say) {
  const judgeSays = say.who === T.trial.judge, x = judgeSays ? 560 : 1150, y = judgeSays ? 420 : T.phase === 'hit' ? 520 : 400, lines = K.wrap(c, say.line, 26, 560, true).slice(0, 3), w = 610, h = 30 + lines.length * 34;
  const k = backOut(clamp((T.phase === 'hit' ? T.t - 0.9 : T.t) / 0.25, 0, 1)); if (k <= 0.01) return;
  at(c, x, y, 0, k, () => { rr(c, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 26, OUT); rr(c, -w / 2, -h / 2, w, h, 22, '#fff'); lines.forEach((l, i) => txt(c, l, 0, -h / 2 + 32 + i * 34, 26, { body: true, fill: OUT, max: w - 40 })); });
}
function title(c) {
  const t = T.t, still = reduced(), k = still ? 1 : backOut(clamp(t / 0.3, 0, 1)), out = clamp((t - 2.7) / 0.4, 0, 1);
  c.save(); c.globalAlpha = 1 - out;
  at(c, 800, 250, -0.06, 1, () => { const h = 230 * Math.min(1, k); c.fillStyle = OUT; c.fillRect(-1000, -h / 2 - 14, 2000, h + 28); c.fillStyle = C.pink; c.fillRect(-1000, -h / 2, 2000, h); at(c, 0, -24, 0, still ? 1 : 2.4 - 1.4 * k, () => txt(c, T.trial.title, 0, 0, 140, { fill: '#fff', lw: 26, max: 1400 })); txt(c, T.trial.sub, 0, 72, 36, { fill: C.yellow, lw: 10, max: 1300 }); });
  c.restore();
  if (t > 1) bubble(c, { who: T.trial.judge, line: T.trial.open });
}
function reveal(c) {
  const r = T.trial.reveal[T.rv]; if (T.t < 0.05 && T.rv === 0 && !T.popped) { T.popped = true; burst(800, 380, 90); }
  bubble(c, r);
  if (T.rv === 0 && !reduced()) at(c, 800, 380 - Math.min(1, T.t * 2) * 120, Math.sin(ui.t * 6) * 0.1, backOut(clamp(T.t / 0.4, 0, 1)), () => txt(c, T.trial.pop || 'GOT IT!', 0, 0, 70, { fill: C.red, lw: 14 }));
}
function stamp(c) {
  const t = T.t, still = reduced(), k = still ? 1 : clamp(t / 0.18, 0, 1), s = still ? 1 : 2.6 - 1.6 * k;
  c.fillStyle = 'rgba(43,16,48,' + 0.55 * Math.min(1, t * 3) + ')'; c.fillRect(0, 0, 1600, 900);
  at(c, 800, 380, -0.12, s, () => { c.globalAlpha = Math.min(1, k * 1.5); c.lineWidth = 16; c.strokeStyle = C.red; rr(c, -420, -130, 840, 260, 30, 'rgba(255,255,255,.92)'); c.strokeRect(-400, -112, 800, 224); txt(c, T.trial.stamp, 0, -20, 130, { fill: C.red, lw: 0, max: 760 }); txt(c, T.trial.stampSub, 0, 74, 40, { fill: C.red, lw: 0, max: 700 }); c.globalAlpha = 1; });
  if (t > 0.5) { txt(c, grade(T.st), 800, 590, 54, { fill: C.yellow, lw: 14 }); txt(c, T.st.wrong ? T.st.wrong + (T.st.wrong === 1 ? ' wrong card' : ' wrong cards') + ' - nobody minds' : 'not one wrong card!', 800, 646, 26, { body: true, fill: '#fff', lw: 6 }); }
  if (t > 0.8) button(c, 'out', 'BACK TO THE ' + (T.trial.place || 'ROOM'), 800, 760, 520, 100, C.pink, { first: true, fn: () => leave(false) });
}
function controls(c) {
  button(c, 'skip', 'SKIP', 1520, 42, 130, 50, C.purple, { size: 24, fn: () => leave(true) }); K.keycap(c, 'ESC', 1420, 42, 30);
  rr(c, 300, 852, 1000, 44, 20, 'rgba(43,16,48,.8)');
  if (T.phase !== 'beat' && T.phase !== 'miss' && T.phase !== 'fly') { if (T.phase !== 'stamp') txt(c, 'ENTER: on with it', 800, 872, 20, { fill: '#fff', lw: 6 }); return; }
  let x = 320; const y = 874, cap = (k, s) => { const w = K.keycap(c, k, x + 42, y, 30); x += 42 + w / 2 + 8; x += txt(c, s, x, y, 20, { align: 'left', fill: '#fff', lw: 6 }) + 18; }; // a cap is at most about 84 wide
  cap('◀ ▶', 'CARD'); cap('▲ ▼', 'TAKE'); cap('ENTER', 'FIRE AT THE TAKE'); txt(c, 'or tap a card, then the take', x + 10, y, 18, { align: 'left', body: true, fill: '#fff', lw: 5 });
}

// ================= KEYS =================
KEYS_OF.trial = (code) => {
  if (!T || T.left) return true;
  if (code === 'Escape' || code === 'Backspace') { leave(T.phase !== 'stamp'); return true; }
  if (T.phase === 'beat') {
    if (code === 'ArrowLeft' || code === 'KeyA') { setCard(T.st.card - 1); return true; }
    if (code === 'ArrowRight' || code === 'KeyD') { setCard(T.st.card + 1); return true; }
    if (code === 'ArrowUp' || code === 'KeyW') { setClaim(T.st.claim - 1); return true; }
    if (code === 'ArrowDown' || code === 'KeyS') { setClaim(T.st.claim + 1); return true; }
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || code === 'KeyE') { shoot(); return true; }
    return /^Digit[1-9]$/.test(code) ? (+code.slice(5) <= T.trial.cards.length && setCard(+code.slice(5) - 1), true) : false;
  }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || code === 'KeyE') { advance(); return true; }
  return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code); // nothing to move to: keep the focus from wandering
};
BACK.trial = () => leave(true);

MAX.trial = { open, has: (w) => !!trialOf(w), TRIALS, state: () => T && { w: T.w, phase: T.phase, beat: T.st.beat, claim: T.st.claim, card: T.st.card, wrong: T.st.wrong, done: T.st.done, help: T.help, left: !!T.left } };
