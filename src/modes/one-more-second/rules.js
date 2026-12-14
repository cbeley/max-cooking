// ONE MORE SECOND, the rules. One pan, two yolks, two fools. Logic only: no drawing, no clock, no Math.random, so a seed replays exactly.
// Pull your yolk = a call. The one left holding must last ONE MORE SECOND: survive it and win the pot, burn and take the damage.
// You have 5 nerve. She has 5 steps of sauce, and one more after that puts her under the table. Her mouth lies. Her pupils shrink when fire is near.
import { create } from '../../art/encora/index.js';
import { sound } from './sound.js';
import { LINES } from './lines.js';

const { sin, max, min, floor, abs } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOLD = 1.15, STAGES = ['', 'GOOD', 'PERFECT', 'MAX!!!'];
/** Screen position of the middle of her chest, and her size. */
export const HER = { x: 800, y: 634, z: 1 };

export function newDuel(o = {}) {
  const her = create({ seed: o.seed || 11, idle: false }), g = { her, t: 0, beat: 0, mode: 'attract', mt: 0, sauce: o.sauce || 0, sauceV: o.sauce || 0, sauceAge: 9, nerve: o.nerve || 5, nerve0: o.nerve || 5, nerveAge: 9, heat: 0, clock: 0, base: 12, fireAt: 99, danger: 0, fire: 0, burnt: false, eggDrop: 0, eggSq: 0, eggV: 0, panJ: 0, panV: 0, yolk: [{ in: true }, { in: true }], fly: [], script: [], words: [], bub: null, bub2: null, shake: 0, flash: 0, zoom: 1, zoomV: 0, zoomT: 1, mouse: { x: 800, y: 400, idle: 0 }, stage: 0, hold: null, pokes: 0, pokeT: 0, drag: null, splat: [], next: 3, rounds: 0, seed: o.seed || 11, wins: 0, done: o.done || null };
  her.settle('neutral', { sauce: g.sauce, t: 2 }); return g;
}
const rnd = (g) => { g.seed = (g.seed * 16807) % 2147483647; return (g.seed & 0xfffff) / 0x100000; }, pick = (g, a) => a[floor(rnd(g) * a.length)];
const face = (g, name, o) => { g.her.act(name, o); g.her.S.hold = 0; g.face = name; };
function say(g, key, o = {}) {
  const a = Array.isArray(key) ? [key] : LINES[key]; let s = pick(g, a); if (s === g.lastSay && a.length > 1) s = a[(a.indexOf(s) + 1) % a.length]; if (!s || !s[0]) return; g.lastSay = s;
  g.bub = { text: s[0], age: 0, life: o.life || clamp(1.1 + s[0].length * 0.05, 1.8, 3.6), side: 1, x: 1225, y: 250 + rnd(g) * 50, shout: /[A-Z]{3,}/.test(s[0]) && s[0].length < 46 }; if (s[1] && !o.alone) g.bub2 = { text: s[1], age: -0.9, life: 2.2 + s[1].length * 0.03, side: -1, x: 330, y: 270 + rnd(g) * 40, truth: true }; else g.bub2 = null;
}
const word = (g, s, col, size, life) => g.words.push({ s, col, size: size || 150, age: 0, life: life || 1.1 }), at = (g, t, fn) => g.script.push({ t: g.t + t, fn }), kick = (g, a) => { g.shake = max(g.shake, a); }, jolt = (g, o) => { for (const k in o) g.her.S.d[k] += o[k]; };

export function newRound(g) {
  Object.assign(g, { mode: 'intro', mt: 0, heat: 0, clock: 0, burnt: false, fire: 0, eggDrop: 520, eggV: 0, eggSq: 0, yolk: [{ in: true }, { in: true }], fly: [], hold: null, stage: 0, script: [], cheats: 0 }); g.rounds++;
  g.base = 10.5 + rnd(g) * 3; g.fireAt = g.base * (0.84 + rnd(g) * 0.42); g.herPull = rnd(g) < 0.22 ? 999 : max(g.fireAt - 0.25 - rnd(g) * (1.5 + g.sauce * 0.25) + (rnd(g) - 0.5) * 0.5, g.base * 0.66); g.next = 2.2 + rnd(g); face(g, 'hunger'); say(g, 'intro');
}
export function pull(g, who) { // 0 her, 1 you
  if (g.mode !== 'cook') return; g.yolk[who].in = false; g.panV += 420; g.eggSq = 0.35; kick(g, 10); sound.pop(); g.fly.push({ who, t: 0, x0: 800 + (who ? 68 : -68), y0: 820, x1: who ? 1160 : 430, y1: 760 }); g.mode = 'hold'; g.mt = 0; g.hold = { who: 1 - who, t: 0, n: 1 }; g.zoomT = 1.06; g.script = [];
  if (who) { face(g, g.fireAt - g.clock < 1 ? 'flinch' : 'dare'); say(g, 'youPull', { life: 1.4 }); } else { face(g, 'smug'); say(g, 'shePulls', { life: 1.6 }); }
}
function ignite(g) {
  const h = g.hold; g.fire = 1.15; g.burnt = true; g.flash = 1; kick(g, 34); sound.boom(); g.danger = 0; g.zoomT = 1; word(g, 'ON FIRE', 'spot', 190, 1.2); g.mode = 'result'; g.mt = 0; g.yolk.forEach((y) => (y.in = false)); g.script = [];
  if (!h) { face(g, 'mindblown', { antic: 0.05 }); at(g, 1.15, () => { face(g, 'soot'); say(g, 'both'); }); hurtYou(g, 1.5); takeSauce(g, 2.9); } else if (h.who === 0) { face(g, 'mindblown', { antic: 0.05 }); at(g, 1.2, () => face(g, 'soot')); at(g, 1.75, () => say(g, 'sheBurns')); takeSauce(g, 3.2); } else { face(g, 'scandal', { antic: 0.05 }); hurtYou(g, 0.5); at(g, 1.1, () => { face(g, 'laugh'); say(g, 'youBurn'); sound.laugh(); }); at(g, 2.7, () => face(g, 'wink')); end(g, 4.1); }
}
function survive(g) { // whoever was holding lasted the second
  const h = g.hold; g.mode = 'result'; g.mt = 0; g.zoomT = 1; g.script = []; g.yolk[h.who].in = false; g.danger = 0; sound.ding(); g.fly.push({ who: h.who, t: 0, x0: 800 + (h.who ? 68 : -68), y0: 820, x1: h.who ? 1240 : 350, y1: 760 });
  if (h.who === 0) {
    word(g, 'SHE HELD', 'gold', 150, 1); face(g, 'bite', { antic: 0.2 }); at(g, 0.35, () => g.fly.forEach((f, i) => { f.eat = 0; f.d = i * 0.16; f.sx = f.x1; f.sy = f.y1; })); at(g, 0.82, () => { face(g, 'smug', { mod: { cheek: 1.6, mw: 0.6 }, antic: 0.02 }); kick(g, 12); sound.chomp(); g.fly = []; }); at(g, 1.02, () => { jolt(g, { cheek: 9 }); sound.chomp(); }); at(g, 1.55, () => face(g, 'bliss')); at(g, 1.7, () => say(g, 'sheWins')); hurtYou(g, 2.4, true); at(g, 3.1, () => face(g, 'kiss')); end(g, 4.5);
  } else { word(g, 'YOU HELD', 'lidH', 150, 1); face(g, 'scandal'); at(g, 0.95, () => { face(g, 'cry'); say(g, 'youWin'); sound.sad(); }); at(g, 2.3, () => { face(g, 'rage'); kick(g, 14); }); takeSauce(g, 3.1); }
}
function hurtYou(g, t, soft) { at(g, t, () => { g.nerve--; g.nerveAge = 0; if (!soft) for (let i = 0; i < 6; i++) g.splat.push({ x: 800 + (rnd(g) - 0.5) * 1200, y: 120 + rnd(g) * 500, r: 50 + rnd(g) * 80, age: 0, s: rnd(g) * 9 }); kick(g, 20); sound.hurt(); }); }
function takeSauce(g, t) {
  if (g.sauce >= 5) { at(g, t, () => over(g, true)); return; }
  at(g, t, () => { face(g, 'chug'); say(g, 'chug', { life: 1.5, alone: true }); sound.gulp(); }); for (let i = 1; i < 5; i++) at(g, t + 0.25 * i, () => { jolt(g, { sq: i % 2 ? 2.6 : -2.4, cheek: 8 }); sound.gulp(); });
  at(g, t + 1.25, () => { g.sauce++; g.sauceAge = 0; g.flash = 0.6; kick(g, 22); face(g, ['', 'thrilled', 'tongue', 'dizzy', 'kiss', 'feral'][g.sauce]); word(g, 'SAUCIER', 'hairH', 150, 1.1); sound.up(g.sauce); if (g.sauce > 4) sound.honk(); }); at(g, t + 1.75, () => say(g, LINES.level[g.sauce])); end(g, t + 3.6);
}
const end = (g, t) => at(g, t, () => { if (g.nerve <= 0) over(g, false); else newRound(g); });
function over(g, won) {
  Object.assign(g, { mode: 'over', mt: 0, won, script: [], fly: [] }); if (won) { g.wins++; face(g, 'dizzy'); at(g, 1, () => { face(g, 'passout'); say(g, 'overWin', { life: 5 }); }); word(g, 'YOU WIN', 'gold', 200, 9); } else { face(g, 'thrilled'); say(g, 'overLose', { life: 5 }); word(g, 'SHE WINS', 'spot', 200, 9); at(g, 2.4, () => face(g, 'dare')); }
  if (g.done) g.done({ won, nerve: max(0, g.nerve), sauce: g.sauce, rounds: g.rounds });
}
function idle(g, dt) { // between beats she cannot leave it alone
  g.next -= dt; if (g.next > 0 || g.drag) return; const s = g.heat; g.next = 1.5 + rnd(g) * 1.6;
  if (g.mode === 'attract') {
    if (g.mouse.idle > 7) { const n = (g.bored = (g.bored || 0) + 1) % 3; g.next = 3; if (n === 1) { face(g, 'bored'); say(g, 'ignored'); } else if (n === 2) { face(g, 'glass'); say(g, 'ignored', { life: 2.4 }); for (const d of [0.5, 0.72, 1.4, 1.62]) at(g, d, () => { kick(g, 9); sound.knock(); jolt(g, { sq: -3 }); }); } else face(g, 'dare'); } else { face(g, pick(g, ['neutral', 'tempt', 'wink', 'smug', 'kiss', 'suspicious', 'innocent'])); if (rnd(g) < 0.65) say(g, 'attract'); g.next = 2.4 + rnd(g) * 1.4; } return;
  }
  if (g.mode !== 'cook') return;
  if (g.sauce + g.rounds > 1 && g.clock > 3 && g.cheats < 2 && rnd(g) < 0.42) {
    g.cheats++; const c = pick(g, ['bluff', 'blow', 'fake', g.sauce > 1 ? 'gravy' : 'bluff']);
    if (c === 'bluff') { face(g, 'reach'); say(g, 'bluff'); at(g, 1, () => face(g, 'smug')); g.next = 2.1; }
    if (c === 'blow') { face(g, 'kiss', { mod: { eo: [0.5, 0.45], lowR: 0, gy: 0.9 } }); for (const d of [0.4, 0.75]) at(g, d, () => { g.fireAt -= 0.55; jolt(g, { lp: 12, hy: 260 }); g.puff = 1; kick(g, 5); sound.blow(); }); at(g, 0.85, () => say(g, 'blow')); at(g, 1.6, () => face(g, 'innocent')); g.next = 3; }
    if (c === 'gravy') { face(g, 'wink'); g.fireAt += 1; g.herPull += 1; say(g, 'gravy'); g.pour = 1.2; sound.gulp(); g.next = 2.2; }
    if (c === 'fake') { face(g, 'scandal'); kick(g, 14); say(g, 'fake'); sound.hurt(); at(g, 1, () => face(g, 'smug')); g.next = 2.2; } return;
  }
  face(g, s > 0.75 ? pick(g, ['dare', 'tempt', 'feral', 'meme']) : s > 0.55 ? pick(g, ['hunger', 'tempt', 'suspicious', 'smug']) : pick(g, ['neutral', 'suspicious', 'bored', 'hunger', 'innocent', 'wink'])); if (rnd(g) < 0.6) say(g, s > 0.75 ? 'max' : s > 0.55 ? 'perfect' : 'cook');
}

/** One step, at most 1/30 s. */
export function tick(g, dt) {
  const S = g.her.S, bpm = 104 + g.sauceV * 9 + (g.mode === 'cook' && g.heat > 0.75 ? 24 : 0), ob = floor(g.beat * 2); g.t += dt; g.mt += dt; g.beat += dt * bpm / 60; if (floor(g.beat * 2) !== ob) sound.beat(floor(g.beat * 2), g); g.sauceV += clamp(g.sauce - g.sauceV, -dt * 1.6, dt * 1.6); g.sauceAge += dt; g.nerveAge += dt; g.mouse.idle += dt; g.pokeT -= dt; if (g.pokeT < -3) g.pokes = 0;
  for (let i = 0; i < g.script.length; i++) if (g.t >= g.script[i].t) { const f = g.script.splice(i, 1)[0].fn; f(); i = -1; } idle(g, dt); if (g.mode === 'intro' && g.mt > 0.8) { g.mode = 'cook'; g.mt = 0; }
  if (g.mode === 'cook' || g.mode === 'hold') {
    g.clock += dt; g.heat = g.clock / g.base; const left = g.fireAt - g.clock, st = g.heat > 0.75 ? 3 : g.heat > 0.55 ? 2 : g.heat > 0.3 ? 1 : 0; g.danger = g.heat > 0.5 ? clamp(1 - left / 3.2, 0, 1) : 0;
    if (st > g.stage) { g.stage = st; if (g.mode === 'cook') { word(g, STAGES[st], ['', 'lidH', 'gold', 'spot'][st], [0, 120, 150, 230][st], 1.1); sound.stage(st); if (st === 3) { kick(g, 16); face(g, 'dare'); say(g, 'max'); g.next = 2.2; } else if (st === 2) { face(g, 'hunger'); g.next = 1.8; } } }
    if (left <= 0) ignite(g); else if (g.mode === 'cook' && g.clock > g.herPull) { face(g, 'reach', { antic: 0.02 }); pull(g, 0); } else if (g.mode === 'hold') { const h = g.hold; h.t += dt; if (h.t >= HOLD) { if (h.who === 1 && h.n === 1 && g.sauce > 0 && rnd(g) < 0.4) { h.n = 2; h.t = 0; say(g, 'cheatSecond', { life: 1.3, alone: true }); face(g, 'feral'); sound.ding(); } else survive(g); } else if (h.t > 0.5 && !h.f) { h.f = 1; face(g, h.who === 0 ? (left < 1.4 ? 'flinch' : 'dare') : 'hunger'); } }
  } else g.danger *= 1 - min(1, dt * 6);
  let talk = 0; if (g.bub) { const b = g.bub; b.age += dt; const on = b.age * 34 < b.text.length; talk = on ? max(0, sin(b.age * 23) * 0.6 + sin(b.age * 37) * 0.4) : 0; if (on && floor(b.age * 11) !== b.sy) { b.sy = floor(b.age * 11); sound.voice(g.sauceV, b.text.charCodeAt(b.sy * 3 % b.text.length)); } if (b.age > b.life) g.bub = null; } if (g.bub2 && (g.bub2.age += dt) > g.bub2.life) g.bub2 = null;
  const id = g.mouse.idle > 4, hd = g.her.head(), gaze = { x: id ? sin(g.t * 0.7) * 0.2 : clamp((g.mouse.x - HER.x - hd.x) / 520, -1, 1), y: id ? 0 : clamp((g.mouse.y - HER.y - hd.y) / 420, -1, 1) }, hot = g.mode === 'cook' || g.mode === 'hold' || g.fire > 0;
  g.her.update(dt, { sauce: g.sauce, talk, gaze, bpm, clock: hot ? g.heat : 0.93, pupil: 1 - 0.72 * g.danger, colour: g.fire > 0 || (g.mode === 'result' && g.burnt && g.mt < 1.1) ? 'fire' : g.mode === 'cook' || g.mode === 'hold' ? ['lounge', 'lounge', 'sunny', 'max'][g.stage] : undefined }); // her pupils cannot lie
  // things
  if (g.eggDrop > 0) { g.eggV += 3600 * dt; g.eggDrop -= g.eggV * dt; if (g.eggDrop <= 0) { if (g.eggV > 500) { g.eggV *= -0.32; g.eggDrop = 1; kick(g, 9); g.eggSq = -0.3; sound.sizzle(); } else g.eggDrop = g.eggV = 0; } }
  g.eggSqV = (g.eggSqV || 0) + (-260 * g.eggSq - 9 * (g.eggSqV || 0)) * dt; g.eggSq += g.eggSqV * dt; g.panV += (-420 * g.panJ - 16 * g.panV) * dt; g.panJ += g.panV * dt; if (g.fire > 0) g.fire = max(0, g.fire - dt * (g.mt < 1.2 ? 0.1 : 1.4)); g.shake = max(0, g.shake - dt * 60 * (g.shake * 0.03 + 0.1)); g.flash = max(0, g.flash - dt * 4.5); g.zoomV += ((g.zoomT - g.zoom) * 170 - 15 * g.zoomV) * dt; g.zoom += g.zoomV * dt; if (g.puff) g.puff = max(0, g.puff - dt * 2.5); if (g.pour) g.pour = max(0, g.pour - dt);
  for (const f of g.fly) { f.t += dt; if (f.eat != null) f.eat += dt; } for (const w of g.words) w.age += dt; g.words = g.words.filter((w) => w.age < w.life); for (const s of g.splat) s.age += dt; g.splat = g.splat.filter((s) => s.age < 4);
}

// ---------------------------------------------------------------- hands on
const toHer = (g, x, y) => ({ x: (x - HER.x) / HER.z, y: (y - HER.y) / HER.z });
export function press(g, x, y) {
  sound.start(); g.mouse.idle = 0; if (g.mode === 'over') { if (g.mt > 1.5) again(g); return; } const pan = ((x - 800) / 240) ** 2 + ((y - 836) / 78) ** 2 < 1 || (x > 980 && x < 1260 && y > 850);
  if (pan) { if (g.mode === 'attract') newRound(g); else pull(g, 1); return; } const p = toHer(g, x, y), z = g.her.hit(p.x, p.y); if (z) g.drag = { x, y, z, on: false };
}
export function move(g, x, y) {
  g.mouse.x = x; g.mouse.y = y; g.mouse.idle = 0; g.bored = 0; const d = g.drag; if (!d) return; const dx = x - d.x, dy = y - d.y; d.len = Math.hypot(dx, dy);
  if (!d.on && d.len > 14) { d.on = true; const p = toHer(g, d.x, d.y); g.her.event({ type: 'grab', x: p.x, y: p.y }); g.her.S.hold = 0; sound.stretch(); } if (d.on) g.her.event({ type: 'drag', dx: dx / HER.z, dy: dy / HER.z });
}
export function release(g) { const d = g.drag; if (!d) return; g.drag = null; if (d.on) { g.her.event('release'); g.her.S.hold = 0; kick(g, min(16, d.len * 0.07)); sound.twang(); g.next = 2.4; if (g.mode !== 'result') say(g, 'stretch'); } else poke(g, d.x, d.y, d.z); }
function poke(g, x, y, z) {
  const p = toHer(g, x, y), n = ++g.pokes; g.pokeT = 1.4; sound.boing(n); const was = g.face; g.her.event({ type: 'poke', x: p.x, y: p.y }); g.her.S.hold = 0; g.next = max(g.next, 2); if (g.mode === 'result' || g.mode === 'over') { face(g, was || 'neutral', { antic: 0.03 }); return; }
  if (n >= 8) { face(g, 'rage'); if (n === 8) say(g, 'angry'); kick(g, 6 + n); if (n > 11) { g.pokes = 0; face(g, 'glass'); } } else if (n === 5 || n === 6) face(g, n === 5 ? 'deadpan' : 'suspicious'); else say(g, z, { life: 1.8 }); if (z === 'crown') sound.honk();
}
export function again(g) { Object.assign(g, { nerve: g.nerve0, sauce: 0, rounds: 0, words: [], splat: [] }); newRound(g); }
/** Space or a pad button. */
export function button(g) { sound.start(); g.mouse.idle = 0; if (g.mode === 'cook') pull(g, 1); else if (g.mode === 'attract') newRound(g); else if (g.mode === 'over' && g.mt > 1.5) again(g); }
