// ONE MORE SECOND, the rules. One pan, two yolks, two fools. Logic only: no drawing, no clock, no Math.random, so a seed replays exactly.
// Pull your yolk = a call. The one left holding must last ONE MORE SECOND: survive it and win the pot, burn and take the damage.
// Her tell: her pupils are big while it is safe. They snap to pinpricks once whoever is left holding would burn, so tiny pupils = pull, in every round.
// The first three rounds are gentle: she gets greedy and holds for two or three seconds instead of one. After two losses in a row she gets cocky,
// turns up the heat and holds until it blows up in her face, so nobody who can press one button loses three times running.
// o.top: her steps of sauce (5). o.once: one duel, then the next press sets g.quit instead of starting again.
// You have 5 nerve. She has 5 steps of sauce, and one more after that puts her under the table.
import { create } from '../../art/encora/index.js';
import { deal, rnd } from '../../art/encora/rig.js';
import { sound } from './sound.js';
import { LINES } from './lines.js';

const { sin, max, min, floor, abs } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOLD = 1.15, STAGES = ['', 'GOOD', 'PERFECT', 'MAX!!!'];
/** Screen position of the middle of her chest, and her size. */
export const HER = { x: 800, y: 634, z: 1 };

/** What she does with the pot when she wins it. The geese do not play for anybody. */
export const GAGS = ['eat', 'specs', 'geese'];

export function newDuel(o = {}) {
  const her = create({ seed: o.seed || 11, idle: false }), g = { her, t: 0, beat: 0, mode: 'attract', mt: 0, sauce: o.sauce || 0, sauceV: o.sauce || 0, sauceAge: 9, nerve: o.nerve || 5, nerve0: o.nerve || 5, nerveAge: 9, heat: 0, clock: 0, base: 12, fireAt: 99, danger: 0, fire: 0, burnt: false, eggDrop: 0, eggSq: 0, eggV: 0, panJ: 0, panV: 0, yolk: [{ in: true }, { in: true }], fly: [], script: [], words: [], bub: null, bub2: null, shake: 0, flash: 0, zoom: 1, zoomV: 0, zoomT: 1, mouse: { x: 800, y: 400, idle: 0 }, stage: 0, hold: null, pokes: 0, pokeT: 0, drag: null, splat: [], next: 3, rounds: 0, seed: 1 + ((o.seed || 11) * 7919 + 104729) % 2147483000, hands: {}, wins: 0, lost: 0, learned: !!o.sauce, why: '', gag: null, top: o.top || 5, once: !!o.once, quit: false, holdMode: !!o.hold, down: false, band: !o.music, done: o.done || null };
  her.settle('neutral', { sauce: g.sauce, t: 2 });
  /** Where things are on the screen: her 'eyes' (0 left, 1 right) or the two 'geese' on her head. */
  g.spot = (what, i) => { const h = her.head(), q = i ? 1 : -1, X = (what === 'eyes' ? q * 57 : q * 32) + her.S.v.turn * 18, Y = what === 'eyes' ? 0 : -300, c = Math.cos(h.a), s = sin(h.a); return { x: HER.x + (h.x + (X * c - Y * s) * h.s) * HER.z, y: HER.y + (h.y + (X * s + Y * c) * h.s) * HER.z }; };
  return g;
}
/** Like cards: every choice comes up once before any comes up again. */
const pick = (g, a) => deal(g, a.join('|'), a);
const face = (g, name, o) => { g.her.act(name, o); g.her.S.hold = 0; g.face = name; };
function say(g, key, o = {}) {
  const a = Array.isArray(key) ? [key] : LINES[key], s = pick(g, a); if (!s || !s[0]) return;
  g.bub = { text: s[0], age: 0, life: o.life || clamp(1.1 + s[0].length * 0.05, 1.8, 3.6), side: 1, x: 1225, y: 285 + rnd(g) * 40, shout: /[A-Z]{3,}/.test(s[0]) && s[0].length < 46 }; if (s[1] && !o.alone) g.bub2 = { text: s[1], age: -0.9, life: 2.2 + s[1].length * 0.03, side: -1, x: 330, y: 270 + rnd(g) * 40, truth: true }; else g.bub2 = null;
}
const word = (g, s, col, size, life) => g.words.push({ s, col, size: size || 150, age: 0, life: life || 1.1 }), at = (g, t, fn) => g.script.push({ t: g.t + t, fn }), kick = (g, a) => { g.shake = max(g.shake, a); }, jolt = (g, o) => { for (const k in o) g.her.S.d[k] += o[k]; };

/** How kind this round is: 4 = she is cocky after two wins, 3 = the very first round, 2 = the next two, 0 = she plays for real. */
export const kindness = (g) => (g.lost >= 2 ? 4 : g.learned ? 0 : g.rounds <= 1 ? 3 : g.rounds <= 3 ? 2 : 0);
export function newRound(g) {
  Object.assign(g, { mode: 'intro', mt: 0, heat: 0, clock: 0, burnt: false, fire: 0, eggDrop: 520, eggV: 0, eggSq: 0, yolk: [{ in: true }, { in: true }], fly: [], hold: null, stage: 0, script: [], cheats: 0, why: '', gag: null, tell: 0 }); g.rounds++;
  const kind = (g.kind = kindness(g)); g.base = kind ? 8.4 + rnd(g) : 9 + rnd(g) * 3.5; g.herHolds = kind === 4 ? 99 : kind === 3 ? 3 : kind ? 2 : rnd(g) < 0.3 ? 2 : 1; g.lead = HOLD * min(3, g.herHolds) + (g.holdMode ? -0.05 : 0.22); // hold mode: once they are tiny, letting go always wins // the tell starts this long before the fire
  g.fireAt = g.base * 0.75 + (kind > 2 ? 2.6 + rnd(g) * 0.9 : kind ? 2.3 + rnd(g) * 2.2 : 0.9 + rnd(g) * 4.2); const c = rnd(g);
  g.herPull = kind ? g.fireAt - 1.6 - rnd(g) * 0.5 : c < 0.3 ? 999 : c < 0.6 ? g.fireAt - 1.9 - rnd(g) : g.fireAt - 0.15 - rnd(g) * 0.6; // she is kind, or a fool, or a chicken, or cruel g.next = 2.2 + rnd(g); face(g, 'hunger'); say(g, kind === 4 ? 'cockyIntro' : 'intro');
}
export function pull(g, who) { // 0 her, 1 you
  if (g.mode !== 'cook') return; if (who && g.heat < 0.3) { if (!(g.rawT > g.t)) { g.rawT = g.t + 1; g.panV += 260; sound.boing(1); say(g, 'raw', { life: 1.5, alone: true }); face(g, pick(g, ['laugh', 'deadpan', 'suspicious'])); g.next = max(g.next, 1.3); } return; } // nobody can pull a raw egg: no lost rounds for eager thumbs
  g.yolk[who].in = false; g.panV += 420; g.eggSq = 0.35; kick(g, 10); sound.pop(); g.fly.push({ who, t: 0, x0: 800 + (who ? 68 : -68), y0: 820, x1: who ? 1160 : 430, y1: 760 }); g.mode = 'hold'; g.mt = 0; g.hold = { who: 1 - who, t: 0, n: 1 }; g.zoomT = 1.06; g.script = []; g.soon = g.fireAt - g.clock > g.lead;
  if (who) { face(g, g.fireAt - g.clock < 1 ? 'flinch' : 'dare'); say(g, 'youPull', { life: 1.4 }); } else { face(g, 'smug'); say(g, 'shePulls', { life: 1.6 }); }
}
function ignite(g) {
  const h = g.hold; g.fire = 1.15; g.burnt = true; g.flash = 1; kick(g, 34); sound.boom(); g.danger = 0; g.zoomT = 1; word(g, 'ON FIRE', 'spot', 190, 1.2); g.mode = 'result'; g.lost = h && h.who === 0 ? 0 : g.lost + 1; g.why = !h ? 'NOBODY PULLED. HER PUPILS WENT TINY, AND THEN BOOM' : h.who ? 'YOU WERE LEFT HOLDING. PULL THE MOMENT HER PUPILS GO TINY' : g.soon ? 'SHE GOT COCKY! TINY PUPILS = PULL WORKS EVERY TIME' : 'YOU GOT HER! TINY PUPILS = PULL. THAT IS THE WHOLE TRICK'; if (h && h.who === 0) g.right = (g.right || 0) + 1; g.mt = 0; g.yolk.forEach((y) => (y.in = false)); g.script = [];
  if (!h) { face(g, 'mindblown', { antic: 0.05 }); at(g, 1.15, () => { face(g, 'soot'); say(g, 'both'); }); hurtYou(g, 1.5); takeSauce(g, 2.9); } else if (h.who === 0) { face(g, 'mindblown', { antic: 0.05 }); at(g, 1.2, () => face(g, 'soot')); at(g, 1.75, () => say(g, 'sheBurns')); takeSauce(g, 3.2); } else { face(g, 'scandal', { antic: 0.05 }); hurtYou(g, 0.5); at(g, 1.1, () => { face(g, 'laugh'); say(g, 'youBurn'); sound.laugh(); }); const gag = pick(g, ['wink', 'dizzy', 'passout']); at(g, 2.7, () => { face(g, gag); if (gag !== 'wink') { kick(g, 12); sound.honk(); } }); end(g, 4.3); } // she laughs until she falls over
}
function survive(g) { // whoever was holding lasted the second
  const h = g.hold; g.mode = 'result'; g.mt = 0; g.zoomT = 1; g.script = []; g.yolk[h.who].in = false; g.danger = 0; sound.ding(); g.fly.push({ who: h.who, t: 0, x0: 800 + (h.who ? 68 : -68), y0: 820, x1: h.who ? 1240 : 350, y1: 760 });
  if (h.who === 0) {
    g.lost++; g.why = g.soon ? 'TOO SOON! HER PUPILS WERE STILL BIG' : 'SO CLOSE! SHE HELD ON BY A HAIR'; g.gag = pick(g, GAGS); word(g, 'SHE HELD', 'gold', 150, 1);
    if (g.gag === 'geese') { // you lose the pot, and then so does she. It costs you nothing
      face(g, 'thrilled', { antic: 0.2 }); at(g, 0.5, () => { g.fly.forEach((f, i) => { f.eat = 0; f.d = i * 0.2; f.sx = f.x1; f.sy = f.y1; f.to = 'geese'; }); sound.honk(); }); at(g, 1.02, () => { g.fly = []; kick(g, 14); sound.chomp(); sound.honk(); face(g, 'deadpan'); word(g, 'HONK', 'hairH', 170, 1); }); at(g, 1.75, () => say(g, 'geese')); at(g, 2.5, () => face(g, 'rage')); at(g, 3.5, () => face(g, 'cry')); end(g, 4.6); return;
    }
    if (g.gag === 'specs') { // she wins both yolks, and wears them
      face(g, 'bite', { antic: 0.2 }); at(g, 0.4, () => g.fly.forEach((f, i) => { f.eat = 0; f.d = i * 0.12; f.sx = f.x1; f.sy = f.y1; f.to = 'eyes'; })); at(g, 0.82, () => { g.fly = []; g.specs = 2.1; kick(g, 16); sound.chomp(); face(g, 'deadpan', { antic: 0.02 }); }); at(g, 1.5, () => say(g, 'specs')); hurtYou(g, 2, true); at(g, 3, () => { face(g, 'tongue'); sound.gulp(); }); end(g, 4.4); return;
    }
    face(g, 'bite', { antic: 0.2 }); at(g, 0.35, () => g.fly.forEach((f, i) => { f.eat = 0; f.d = i * 0.16; f.sx = f.x1; f.sy = f.y1; })); at(g, 0.82, () => { face(g, 'smug', { mod: { cheek: 1.6, mw: 0.6 }, antic: 0.02 }); kick(g, 12); sound.chomp(); g.fly = []; }); at(g, 1.02, () => { jolt(g, { cheek: 9 }); sound.chomp(); }); at(g, 1.55, () => face(g, 'bliss')); at(g, 1.7, () => say(g, 'sheWins')); hurtYou(g, 2.4, true); at(g, 3.1, () => face(g, 'kiss')); end(g, 4.5);
  } else { g.lost = 0; g.right = (g.right || 0) + 1; g.why = 'SHE PULLED TOO SOON, AND YOU HELD ON. WELL DONE'; word(g, 'YOU HELD', 'lidH', 150, 1); face(g, 'scandal'); at(g, 0.95, () => { face(g, 'cry'); say(g, 'youWin'); sound.sad(); }); at(g, 2.3, () => { face(g, 'rage'); kick(g, 14); }); takeSauce(g, 3.1); }
}
function hurtYou(g, t, soft) { at(g, t, () => { g.nerve--; g.nerveAge = 0; if (!soft) for (let i = 0; i < 6; i++) g.splat.push({ x: 800 + (rnd(g) - 0.5) * 1200, y: 120 + rnd(g) * 500, r: 50 + rnd(g) * 80, age: 0, s: rnd(g) * 9 }); kick(g, 20); sound.hurt(); }); }
function takeSauce(g, t) {
  if (g.sauce >= g.top) { at(g, t, () => over(g, true)); return; }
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
  if (!g.kind && g.clock > 3 && g.fireAt - g.clock > g.lead + 2 && g.cheats < 2 && rnd(g) < 0.42) {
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
    if (!g.holdMode || g.down || (g.mode === 'hold' && g.hold.who === 0)) g.clock += dt * (g.kind === 4 && g.hold && g.hold.who === 0 ? 2 : 1); g.heat = g.clock / g.base; const left = g.fireAt - g.clock, st = g.heat > 0.75 ? 3 : g.heat > 0.55 ? 2 : g.heat > 0.3 ? 1 : 0; g.tell = left < g.lead ? clamp((g.lead - left) * 5, 0, 1) : 0; g.danger = left < g.lead ? 0.35 + 0.65 * clamp(1 - left / g.lead, 0, 1) : 0; if (g.tell > 0 && !g.told) { g.told = true; sound.tell(); } else if (!g.tell) g.told = false;
    if (st > g.stage) { g.stage = st; if (g.mode === 'cook') { word(g, STAGES[st], ['', 'lidH', 'gold', 'spot'][st], [0, 120, 150, 230][st], 1.1); sound.stage(st); if (st === 3) { kick(g, 16); face(g, 'dare'); say(g, 'max'); g.next = 2.2; } else if (st === 2) { face(g, 'hunger'); g.next = 1.8; } } }
    if (left <= 0) ignite(g); else if (g.mode === 'cook' && g.clock > g.herPull) { face(g, 'reach', { antic: 0.02 }); pull(g, 0); } else if (g.mode === 'hold') { const h = g.hold; h.t += dt; if (h.t >= HOLD) { if (h.who === 0 && h.n < g.herHolds) { h.n++; h.t = 0; h.f = 0; say(g, g.kind === 4 ? 'cocky' : 'herSecond', { life: 1.3, alone: true }); face(g, h.n > 2 ? 'feral' : 'dare'); sound.ding(); } else if (h.who === 1 && h.n === 1 && g.sauce > 0 && left > HOLD + 0.2 && rnd(g) < 0.5) { h.n = 2; h.t = 0; say(g, 'cheatSecond', { life: 1.3, alone: true }); face(g, 'feral'); sound.ding(); } else survive(g); } else if (h.t > 0.5 && !h.f) { h.f = 1; face(g, h.who === 0 ? (left < 1.4 ? 'flinch' : 'dare') : 'hunger'); } }
  } else { g.danger *= 1 - min(1, dt * 6); g.tell = 0; } if (g.specs) g.specs = max(0, g.specs - dt);
  let talk = 0; if (g.bub) { const b = g.bub; b.age += dt; const on = b.age * 34 < b.text.length; talk = on ? max(0, sin(b.age * 23) * 0.6 + sin(b.age * 37) * 0.4) : 0; if (on && floor(b.age * 11) !== b.sy) { b.sy = floor(b.age * 11); sound.voice(g.sauceV, b.text.charCodeAt(b.sy * 3 % b.text.length)); } if (b.age > b.life) g.bub = null; } if (g.bub2 && (g.bub2.age += dt) > g.bub2.life) g.bub2 = null;
  const id = g.mouse.idle > 4 || g.tell > 0, hd = g.her.head(), gaze = { x: id ? sin(g.t * 0.7) * 0.2 : clamp((g.mouse.x - HER.x - hd.x) / 520, -1, 1), y: id ? 0 : clamp((g.mouse.y - HER.y - hd.y) / 420, -1, 1) }, hot = g.mode === 'cook' || g.mode === 'hold' || g.fire > 0;
  g.her.update(dt, { sauce: g.sauce, talk, gaze, bpm, clock: hot ? g.heat : 0.93, ...(g.mode === 'cook' || g.mode === 'hold' || g.mode === 'intro' ? { pupil: g.tell ? 1.45 - g.tell * (1.14 + 0.06 * sin(g.t * 40)) : 1.45, tell: g.tell } : null), colour: g.fire > 0 || (g.mode === 'result' && g.burnt && g.mt < 1.1) ? 'fire' : g.mode === 'cook' || g.mode === 'hold' ? ['lounge', 'lounge', 'sunny', 'max'][g.stage] : undefined }); // her pupils cannot lie
  // things
  if (g.eggDrop > 0) { g.eggV += 3600 * dt; g.eggDrop -= g.eggV * dt; if (g.eggDrop <= 0) { if (g.eggV > 500) { g.eggV *= -0.32; g.eggDrop = 1; kick(g, 9); g.eggSq = -0.3; sound.sizzle(); } else g.eggDrop = g.eggV = 0; } }
  g.eggSqV = (g.eggSqV || 0) + (-260 * g.eggSq - 9 * (g.eggSqV || 0)) * dt; g.eggSq += g.eggSqV * dt; g.panV += (-420 * g.panJ - 16 * g.panV) * dt; g.panJ += g.panV * dt; if (g.fire > 0) g.fire = max(0, g.fire - dt * (g.mt < 1.2 ? 0.1 : 1.4)); g.shake = max(0, g.shake - dt * 60 * (g.shake * 0.03 + 0.1)); g.flash = max(0, g.flash - dt * 4.5); g.zoomV += ((g.zoomT - g.zoom) * 170 - 15 * g.zoomV) * dt; g.zoom += g.zoomV * dt; if (g.puff) g.puff = max(0, g.puff - dt * 2.5); if (g.pour) g.pour = max(0, g.pour - dt);
  for (const f of g.fly) { f.t += dt; if (f.eat != null) f.eat += dt; } for (const w of g.words) w.age += dt; g.words = g.words.filter((w) => w.age < w.life); for (const s of g.splat) s.age += dt; g.splat = g.splat.filter((s) => s.age < 4);
}

// ---------------------------------------------------------------- hands on
const toHer = (g, x, y) => ({ x: (x - HER.x) / HER.z, y: (y - HER.y) / HER.z });
export function press(g, x, y) {
  sound.start(); g.mouse.idle = 0; if (g.mode === 'over') { if (g.mt > 1.5) again(g); return; } const p = toHer(g, x, y), z = y < 776 && g.her.hit(p.x, p.y);
  if (!z) { // anywhere that is not her is the pan
    if (g.holdMode) { hold(g); return; }
    if (g.mode === 'attract') newRound(g); else pull(g, 1); return; } g.drag = { x, y, z, on: false };
}
export function move(g, x, y) {
  g.mouse.x = x; g.mouse.y = y; g.mouse.idle = 0; g.bored = 0; const d = g.drag; if (!d) return; const dx = x - d.x, dy = y - d.y; d.len = Math.hypot(dx, dy);
  if (!d.on && d.len > 14) { d.on = true; const p = toHer(g, d.x, d.y); g.her.event({ type: 'grab', x: p.x, y: p.y }); g.her.S.hold = 0; sound.stretch(); } if (d.on) g.her.event({ type: 'drag', dx: dx / HER.z, dy: dy / HER.z });
}
export function release(g) { const d = g.drag; if (!d) { if (g.holdMode) letGo(g); return; } g.drag = null; if (d.on) { g.her.event('release'); g.her.S.hold = 0; kick(g, min(16, d.len * 0.07)); sound.twang(); g.next = 2.4; if (g.mode !== 'result') say(g, 'stretch'); } else poke(g, d.x, d.y, d.z); }
function poke(g, x, y, z) {
  const p = toHer(g, x, y), n = ++g.pokes; g.pokeT = 1.4; sound.boing(n); const was = g.face; g.her.event({ type: 'poke', x: p.x, y: p.y }); g.her.S.hold = 0; g.next = max(g.next, 2); if (g.mode === 'result' || g.mode === 'over') { face(g, was || 'neutral', { antic: 0.03 }); return; }
  if (n >= 8) { face(g, 'rage'); if (n === 8) say(g, 'angry'); kick(g, 6 + n); if (n > 11) { g.pokes = 0; face(g, 'glass'); } } else if (n === 5 || n === 6) face(g, n === 5 ? 'deadpan' : 'suspicious'); else say(g, z, { life: 1.8 }); if (z === 'crown') sound.honk();
}
export function again(g) { if (g.once) { g.quit = true; return; } g.learned = true; Object.assign(g, { nerve: g.nerve0, sauce: 0, rounds: 0, words: [], splat: [] }); newRound(g); }
/** HOLD MODE (MAX-118): the egg cooks only while you hold. Letting go pulls your yolk; letting go during your one more second gives the pot away. */
export function hold(g) { sound.start(); g.mouse.idle = 0; g.down = true; if (g.mode === 'attract') newRound(g); else if (g.mode === 'over' && g.mt > 1.5) again(g); }
export function letGo(g) {
  if (!g.down) return; g.down = false; if (g.mode === 'cook') { if (g.heat >= 0.3) pull(g, 1); else if (!(g.rawT > g.t) && g.clock > 0.2) { g.rawT = g.t + 1.5; say(g, 'raw', { life: 1.5, alone: true }); } return; }
  if (g.mode === 'hold' && g.hold.who === 1) early(g);
}
/** You let go inside your one more second: your yolk comes out, her yolk is already out, and she counts it as hers. */
function early(g) {
  g.mode = 'result'; g.mt = 0; g.zoomT = 1; g.script = []; g.yolk[1].in = false; g.danger = 0; g.lost++; g.soon = false; g.why = 'YOU LET GO TOO SOON! KEEP HOLDING UNTIL THE COUNT RUNS OUT'; sound.boing(2); word(g, 'TOO SOON', 'spot', 150, 1);
  g.fly.push({ who: 1, t: 0, x0: 868, y0: 820, x1: 1160, y1: 760 }); face(g, 'laugh'); at(g, 0.6, () => { g.fly.forEach((f, i) => { f.eat = 0; f.d = i * 0.16; f.sx = f.x1; f.sy = f.y1; }); }); at(g, 1.05, () => { face(g, 'bliss'); g.fly = []; sound.chomp(); }); at(g, 1.5, () => say(g, 'sheWins')); hurtYou(g, 2.2, true); end(g, 4);
}
/** Space or a pad button. */
export function button(g) { sound.start(); g.mouse.idle = 0; if (g.mode === 'cook') pull(g, 1); else if (g.mode === 'attract') newRound(g); else if (g.mode === 'over' && g.mt > 1.5) again(g); }
