// SHOWDOWN (MAX-132): the short ONE MORE SECOND duel that finishes a boss fight. Three bites, at most 20 seconds, one button.
// HOLD to cook the boss's legendary dish; LET GO on MAX!!! The boss plays dirty once a bite (each one its own way), and is fed either way.
// The same pull as the kitchen and as Encora's duel (src/modes/one-more-second): greed is the mechanic, one more second is the win.
// Pure rules: no drawing, no browser, no Math.random. Positions are screen pixels in a 1600x900 frame.
import { rng, clock, burst, sparks, pop, agePops } from '../kit.js';

export const PLAY = 20, BITES = 3;
export const PTS = { raw: 0, good: 1, perfect: 2, max: 3, crispy: 1, burnt: 0 };
/** Where each zone starts on the heat bar (0..1). STORY and CHILL get a MAX!!! that is twice as wide and waits for you. */
export const zones = (help) => (help ? { good: 0.3, perfect: 0.48, max: 0.64, fire: 1 } : { good: 0.34, perfect: 0.55, max: 0.75, fire: 0.9 });
/** Each boss's dirty trick, and what it says. kind: honk (the needle jumps), drop (the needle pulses with the bass), breath (it speeds up),
 *  more (it stalls, then rushes), float (it drifts back, then on). */
export const BOSSES = [
  { who: 'brenda', name: 'BIG RIG BRENDA', dish: 'skyscraper', trick: 'honk', col: ['#ff8a1f', '#ffa64d'], says: { intro: 'One more bite, little buddy. Make it count!', trick: 'HONK HONK!', max: 'NOW we are TRUCKIN\'!', burnt: 'Ha! Road-kill toast!', full: 'Butter my axle. FULL.' } },
  { who: 'dj', name: 'DJ SLURPQUAKE', dish: 'dragonramen', trick: 'drop', col: ['#19b8c9', '#4d5cf0'], says: { intro: 'LAST TRACK OF THE NIGHT! FEED THE BASS!', trick: 'DROP THE BAAASS!', max: 'that one... slaps.', burnt: 'the beat... is on fire.', full: 'encore... later. i am full.' } },
  { who: 'scorchard', name: 'SCORCHARD', dish: 'molcajete', trick: 'breath', col: ['#ff3b3b', '#ff8a1f'], says: { intro: 'ONE MORE FALL, CHEF! COOK IT ON MY FIRE!', trick: 'HHHHHAAAA! FIRE BREATH!', max: 'A PERFECT PIN! I WEEP!', burnt: 'CHARCOAL! MY FAVOURITE ENEMY!', full: 'I TAP OUT. DELICIOUSLY.' } },
  { who: 'nonna', name: 'NONNA MAGMA', dish: 'timpano', trick: 'more', col: ['#ff6a3d', '#c2385a'], says: { intro: 'You cook for Nonna now. No rush. ...RUSH!', trick: 'Wait. WAIT. More... NOW!', max: 'Is... almost like mine.', burnt: 'Burnt! Is fine. I eat it anyway.', full: 'Enough! Nonna is FULL. ...One more.' } },
  { who: 'glorbulon', name: 'GLORBULON', dish: 'supernova', trick: 'float', col: ['#8a55f0', '#2a2f7a'], says: { intro: 'ONE LAST COURSE, SMALL HOST. ZERO GRAVITY!', trick: 'GRAVITY OFF. WHEEE.', max: 'EXQUISITE. I SHALL TELL THE MOONS.', burnt: 'CRUNCHY! LIKE A COMET!', full: 'I AM FULL FOR A THOUSAND YEARS.' } },
];
/** Seconds the needle takes from cold to MAX!!!, bite by bite. */
const RISE = { help: [2.3, 2, 1.8], cook: [1.8, 1.5, 1.25] };

export function newGame(o = {}) {
  const w = Math.max(0, Math.min(4, o.world | 0)), help = o.help !== false;
  return { t: 0, phase: 'intro', introT: 0, left: PLAY, help, rival: !!o.rival, world: w, boss: BOSSES[w], z: zones(help), rng: rng(o.seed || 1),
    st: 'ready', stT: 0, h: 0, down: false, bite: 0, bites: [], score: 0, maxes: 0, trickT: -1, tricked: false, stall: 0, stage: 0, rawT: 9, says: null, sayT: 9, mood: 'smug',
    fly: null, full: 0, bits: [], pops: [], result: null, flash: 0, shake: 0, idle: 0 };
}
export function talk(g, s, mood) { g.says = s; g.sayT = 0; if (mood) g.mood = mood; }
/** What a pull at heat h is. */
export function zoneOf(g, h) { const z = g.z; return h >= z.fire ? (g.help ? 'crispy' : 'burnt') : h >= z.max ? 'max' : h >= z.perfect ? 'perfect' : h >= z.good ? 'good' : 'raw'; }
const sfx = (g, n) => { (g.sfx || (g.sfx = [])).push(n); };

/** Space, Enter, a click or pad A: down holds, up lets go. The arrows count too: any key will do. */
export function act(g, k, down) {
  if (down) { g.down = true; g.idle = 0; return; } if (!g.down) return; g.down = false; if (g.phase !== 'play' || g.st !== 'cook') return;
  const q = zoneOf(g, g.h); if (q === 'raw') { g.rawT = 0; sfx(g, 'pull_raw'); return; } // too early costs nothing: hold again
  pull(g, q);
}
function pull(g, q) {
  const pts = PTS[q]; g.lastH = g.h; g.bites.push(q); g.score += pts; if (q === 'max') g.maxes++; g.st = 'bite'; g.stT = 0; g.fly = { q, t: 0 }; g.down = false;
  sfx(g, q === 'max' ? 'pull_max' : q === 'perfect' ? 'pull_perfect' : q === 'burnt' ? 'fire' : 'pull_good');
  const B = g.boss.says; if (q === 'max') { talk(g, B.max, 'love'); g.flash = 1; g.shake = 18; } else if (q === 'burnt' || q === 'crispy') { talk(g, B.burnt, 'happy'); g.shake = 10; } else g.mood = 'happy';
  pop(g, q === 'max' ? 'MAX!!!' : q === 'perfect' ? 'PERFECT!' : q === 'good' ? 'GOOD' : q === 'crispy' ? 'CRISPY! STILL COUNTS' : 'ON FIRE!', 600, 470, q === 'max' ? '#ffd42e' : q === 'perfect' ? '#5ad1ff' : q === 'burnt' ? '#ff3b3b' : '#8ee53f', q === 'max' ? 110 : 76);
}
/** The needle's speed at heat h, with the boss's trick in it. */
function speed(g, dt) {
  const z = g.z, base = z.max / RISE[g.help ? 'help' : 'cook'][Math.min(2, g.bite)], h = g.h, k = g.help ? 0.5 : 1; let v = base;
  if (h >= z.max) v *= 0.6; // MAX!!! takes its time: the one more second
  const on = g.bite > 0 || g.rival; if (!on) return v; const tr = g.boss.trick, from = z.good + 0.04;
  if (h > from - 0.08 && !g.tricked && g.trickT < 0) { g.trickT = 0; talk(g, g.boss.says.trick, 'smug'); sfx(g, 'gimmick'); }
  if (g.trickT >= 0) g.trickT += dt;
  if (tr === 'honk' && !g.tricked && g.trickT > 0.45) { g.tricked = true; g.h += 0.12 * k; g.shake = 16; sfx(g, 'bump'); }
  if (tr === 'drop' && h > from && h < z.max) v *= 1 + 0.9 * k * Math.sin(g.t * 14);
  if (tr === 'breath' && h > from && h < z.max) v *= 1 + 0.55 * k;
  if (tr === 'more' && h > from && !g.tricked) { g.stall += dt; v = 0; if (g.stall > 0.7) { g.tricked = true; g.shake = 10; } } else if (tr === 'more' && g.tricked && h < z.max) v *= 1 + 0.5 * k;
  if (tr === 'float' && h > from && h < z.max) v *= 0.35 + 1.3 * Math.abs(Math.sin(g.t * 3));
  return v;
}

export function tick(g, dt) {
  const ph = clock(g, dt, PLAY); agePops(g, dt); sparks(g, dt); g.sayT += dt; g.rawT += dt; g.flash = Math.max(0, g.flash - dt * 3); g.shake = Math.max(0, g.shake - dt * 50); g.stT += dt; g.idle += dt;
  if (g.phase === 'intro' && g.introT > 0.3 && !g.says) talk(g, g.boss.says.intro, 'smug');
  if (ph === 'end') { finish(g); return; } if (g.phase !== 'play') return;
  if (g.st === 'ready' && g.down) { g.st = 'cook'; g.stT = 0; sfx(g, 'cookstart'); }
  if (g.st === 'cook') {
    if (g.down) { g.h += speed(g, dt) * dt; const s = g.h >= g.z.max ? 3 : g.h >= g.z.perfect ? 2 : g.h >= g.z.good ? 1 : 0; if (s > g.stage) { g.stage = s; sfx(g, ['', 'stage_good', 'stage_perfect', 'stage_max'][s]); } }
    if (g.h >= g.z.fire) { g.h = g.z.fire; if (g.help) { g.crispT = (g.crispT || 0) + dt; if (g.crispT > 0.6) pull(g, 'crispy'); } else pull(g, 'burnt'); } // STORY and CHILL: it waits at the edge, then Max pulls it, a bit crispy
  }
  if (g.fly) { g.fly.t += dt; if (g.fly.t >= 0.55 && !g.fly.ate) { g.fly.ate = true; const q = g.fly.q; if (PTS[q]) { burst(g, 1180, 400, q === 'max' ? 40 : 16, [...g.boss.col, '#ffd42e', '#fff6e0']); sfx(g, 'boss_hit'); g.shake = Math.max(g.shake, 12); } } }
  if (g.st === 'bite' && g.stT > 1.1) {
    g.bite++; g.fly = null; if (g.bite >= BITES) { g.st = 'full'; g.stT = 0; g.full = 0; talk(g, g.boss.says.full, 'love'); burst(g, 1180, 380, 70, [...g.boss.col, '#ffd42e', '#fff6e0', '#8ee53f']); sfx(g, 'cheer'); g.shake = 26; g.flash = 0.8; }
    else Object.assign(g, { st: 'ready', stT: 0, h: 0, stage: 0, trickT: -1, tricked: false, stall: 0, crispT: 0, mood: 'smug' });
  }
  if (g.st === 'full') { g.full = Math.min(1, g.full + dt * 2); if (g.stT > 1.6) finish(g); }
}
function finish(g) {
  if (g.result) return; g.phase = 'stamp'; g.stampT = 0; g.left = Math.max(0, g.left); const n = g.score, won = g.help || n >= 5;
  g.result = { score: n, maxes: g.maxes, bites: g.bites.slice(), won, rank: rank(n, g.bites.length, g.help) }; sfx(g, 'star');
}
/** What the stamp says. Never mean: on STORY and CHILL the boss is always fed. */
export function rank(n, bites, help) { return n >= 9 ? 'FLAWLESS FINISH!' : n >= 7 ? 'KNOCKOUT FEAST!' : n >= 5 ? 'FED AND FLOORED!' : help ? 'FED! WELL DONE!' : bites < BITES ? 'OUT OF TIME!' : 'STILL A BIT HUNGRY'; }
