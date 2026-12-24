// MANGIA! (MAX-125): Nonna Magma flings dinner across the volcano kitchen; Max runs under it with his mouth open. Two buttons: left and right.
// Every catch makes Max rounder. A leaf of salad is worth nothing and Nonna is ashamed of it. The last course is a whole timpano.
// Pure rules: no drawing, no browser. Positions are screen pixels in a 1600x900 frame.
import { rng, clock, burst, sparks, pop, agePops } from '../kit.js';

export const PLAY = 30;
export const MOUTH = 640;           // the height of Max's mouth: food is caught or missed when it gets here
export const SPOON = { x: 800, y: 400 };  // the pot's rim: food leaves below Nonna's chin, so her face stays in view (MAX-139)
export const SIDES = [190, 1410];   // how far Max can run
const GRAV = 300;                   // a slow, floaty fall: the kitchen is on a volcano and the air is thick with steam. Low, so that the arcs peak under Nonna's chin (MAX-139); where and when food lands does not depend on it
const RUN = 980, ACC = 7000;        // top speed and how fast Max gets there
const GAP = [0.95, 0.5];            // seconds between throws, start and end
export const KINDS = { dumpling: 1, meatball: 1, bread: 1, tomato: 1, salad: 0, timpano: 5 };

/** How close counts, in pixels from the middle of Max's mouth (wide on STORY and CHILL). */
export const reach = (g, f) => (g.help ? 105 : 72) + (f && f.kind === 'timpano' ? 60 : 0);
const lerp = (a, b, k) => a + (b - a) * k;

export function newGame(o = {}) {
  return { t: 0, phase: 'intro', introT: 0, left: PLAY, help: o.help !== false, rival: !!o.rival, rng: rng(o.seed || 1), x: 800, v: 0, keys: { l: false, r: false }, food: [], next: 0.6,
    score: 0, caught: 0, missed: 0, salad: 0, combo: 0, best: 0, belly: 0, chomp: 0, says: null, sayT: 9, thrown: 0, final: false, bits: [], pops: [], splats: [], aim: null, result: null, fling: 0 };
}
const ramp = (g) => Math.min(1, (PLAY - g.left) / PLAY);
export function shout(g, s) { g.says = s; g.sayT = 0; }
export const LINES = { start: 'You look THIN. Open. MANGIA!', salad: 'WHO PUT VEGETABLE?! Spit!', floor: 'The FLOOR is not hungry!', five: 'Good boy. More.', ten: 'NOW you are a person!', twenty: 'Nonna is CRYING. Eat!', timpano: 'THE TIMPANO! OPEN WIDE!', big: 'Bigger! BIGGER!' };

/** Nonna throws one thing so that it reaches mouth height at a spot she picks, in t seconds. */
function fling(g, kind) {
  const r = g.rng, last = g.food.length ? g.food[g.food.length - 1].tx : g.x, far = lerp(260, 620, ramp(g)) * (g.help ? 1 : 1.6); // COOK and MAX throw wider: a slow eye has further to run // the next one lands within reach of the last one: running, not teleporting
  let tx = last + (r() * 2 - 1) * far; tx = Math.max(SIDES[0] + 20, Math.min(SIDES[1] - 20, tx)); if (kind === 'timpano') tx = g.x < 800 ? 1100 : 500;
  const T = kind === 'timpano' ? 2.6 : lerp(1.7, 1.15, ramp(g)) * (0.9 + r() * 0.2) * (g.help ? 1 : 0.72), x0 = SPOON.x + (r() - 0.5) * 80, y0 = SPOON.y;
  g.food.push({ kind, x: x0, y: y0, vx: (tx - x0) / T, vy: (MOUTH - y0 - 0.5 * GRAV * T * T) / T, t: 0, T, tx, spin: (r() - 0.5) * 12, id: g.thrown++ }); g.fling = 1;
}
function pick(g) { const r = g.rng(); return r < 0.1 ? 'salad' : r < 0.4 ? 'dumpling' : r < 0.65 ? 'meatball' : r < 0.85 ? 'bread' : 'tomato'; }

export function act(g, k, down) { if (k === 'l' || k === 'r') g.keys[k] = down; }

export function tick(g, dt) {
  const ph = clock(g, dt, PLAY); agePops(g, dt); sparks(g, dt); g.sayT += dt; g.chomp = Math.max(0, g.chomp - dt * 3); g.fling = Math.max(0, g.fling - dt * 3);
  for (const s of g.splats) s.t += dt; g.splats = g.splats.filter((s) => s.t < 1.2);
  if (ph === 'end') { g.result = { score: g.score, caught: g.caught, missed: g.missed, salad: g.salad, best: g.best, rank: rank(g.score), won: g.score >= 60 }; return; }
  if (g.phase === 'intro' && g.introT > 0.3 && !g.says) shout(g, LINES.start);
  // Max runs: quick to start, quick to stop, never slides past what you meant
  const dir = (g.keys.r ? 1 : 0) - (g.keys.l ? 1 : 0), want = g.phase === 'play' ? dir * RUN : 0; g.v += Math.max(-ACC * dt, Math.min(ACC * dt, want - g.v)); if (!dir) g.v *= Math.pow(0.0001, dt);
  g.x = Math.max(SIDES[0], Math.min(SIDES[1], g.x + g.v * dt)); if (g.x === SIDES[0] || g.x === SIDES[1]) g.v = 0;
  if (g.phase === 'play') {
    g.next -= dt; if (g.left < 4.2 && !g.final) { g.final = true; fling(g, 'timpano'); shout(g, LINES.timpano); g.next = 9; }
    if (g.next <= 0) { fling(g, pick(g)); g.next = lerp(GAP[0], GAP[1], ramp(g)) * (0.85 + g.rng() * 0.3); }
  }
  // The help: the next thing to land, so the arrow and the shadow know where to point. A kind hand pulls Max the last few steps when nothing is held.
  let soon = null; for (const f of g.food) if (f.kind !== 'salad' && !f.done && (!soon || f.T - f.t < soon.T - soon.t)) soon = f; g.aim = soon ? soon.tx : null;
  if (g.help && soon && !dir && Math.abs(soon.tx - g.x) < 170 && soon.T - soon.t < 0.6) g.x += (soon.tx - g.x) * Math.min(1, dt * 6);
  for (const f of g.food) {
    if (f.done) { f.done += dt; continue; } f.t += dt; f.x += f.vx * dt; f.vy += GRAV * dt; f.y += f.vy * dt; if (f.t < f.T) continue; f.x = f.tx; f.y = MOUTH; f.done = 0.001;
    const pts = KINDS[f.kind]; if (Math.abs(f.x - g.x) < reach(g, f)) {
      f.caught = true; g.chomp = 1; if (!pts) { g.salad++; g.combo = 0; shout(g, LINES.salad); pop(g, 'BLEH', g.x, MOUTH - 150, '#8ee53f', 48); continue; } // a leaf breaks the streak: dodge it
      g.combo++; const got = pts + (g.combo >= 10 ? 2 : g.combo >= 5 ? 1 : 0); g.score += got; g.caught++; g.best = Math.max(g.best, g.combo); g.belly = Math.min(1, g.belly + (f.kind === 'timpano' ? 0.35 : 0.03)); pop(g, f.kind === 'timpano' ? '+' + got + ' TIMPANO!' : g.combo > 4 ? '+' + got : 'MMF!', g.x, MOUTH - 160, '#ffd42e', f.kind === 'timpano' ? 70 : 46); burst(g, g.x, MOUTH - 40, f.kind === 'timpano' ? 40 : 10, ['#ff3b3b', '#fff6e0', '#8ee53f', '#ffd42e']);
      if (g.combo === 5) shout(g, LINES.five); else if (g.combo === 10) shout(g, LINES.ten); else if (g.combo === 20) shout(g, LINES.twenty); else if (g.caught === 15) shout(g, LINES.big);
    } else { if (pts) { g.missed++; if (g.combo >= 4 || g.missed === 1) shout(g, LINES.floor); g.combo = 0; } g.splats.push({ x: f.x, kind: f.kind, t: 0 }); }
  }
  g.food = g.food.filter((f) => !f.done);
}

/** What the stamp says. */
export function rank(n) { return n >= 85 ? 'FULL. FULL FULL.' : n >= 60 ? 'NONNA APPROVES' : n >= 35 ? 'STILL A BIT THIN' : n >= 12 ? 'NEEDS FEEDING' : 'SKIN AND BONES'; }
