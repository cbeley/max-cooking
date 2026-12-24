// DORIS DELIVERY (MAX-125): Brenda drives, Max flings breakfast out of the window. One button.
// The road rolls right to left. Hungry people wait at roadside tables. Press when a table is in the green ring and the plate lands on it.
// Pure rules: no drawing, no browser. Positions are screen pixels in a 1600x900 frame.
import { rng, clock, burst, sparks, pop, agePops } from '../kit.js';

export const PLAY = 30;          // seconds of driving
export const FLIGHT = 0.45;      // a plate's time in the air
export const HATCH = { x: 470, y: 470 }; // where the plates leave Doris
export const RING = 1200;        // where a plate thrown now lands: press when a table is here
export const ROAD = 720;         // the roadside line where tables stand
export const SPEED = [400, 680]; // the road at the start and at the end
const GAP = [1.25, 0.7];         // seconds between tables, start and end
const COOL = 0.22;               // between two throws

/** How close counts, in pixels: wide on STORY and CHILL, and a kind hand that nudges a near plate onto the table. */
export const reach = (g) => (g.help ? 95 : 60);
const lerp = (a, b, k) => a + (b - a) * k;

export function newGame(o = {}) {
  return { t: 0, phase: 'intro', introT: 0, left: PLAY, ring: RING, help: o.help !== false, rival: !!o.rival, rng: rng(o.seed || 1), speed: SPEED[0], road: 0, next: 0.9, cool: 0,
    tables: [], plates: [], hits: 0, fed: 0, thrown: 0, passed: 0, combo: 0, best: 0, shake: 0, arm: 0, says: null, sayT: 0, bits: [], pops: [], result: null, n: 0 };
}
const ramp = (g) => Math.min(1, (PLAY - g.left) / PLAY);

/** Somebody at a table. Now and then two at once, or a goose (worth two, and very loud about it). */
function spawn(g) {
  const r = g.rng(), goose = r < 0.12, x = 1800; g.tables.push({ x, goose, fed: 0, t: 0, who: g.n++, bob: g.rng() * 6 });
  if (!goose && r > 0.82 && ramp(g) > 0.25) g.tables.push({ x: x + 190, goose: false, fed: 0, t: 0, who: g.n++, bob: g.rng() * 6 }); // a pair: two quick taps
}
/** The table nearest to where a plate lands. */
function nearest(g, x) { let best = null, d = 1e9; for (const t of g.tables) { if (t.fed) continue; const e = Math.abs(t.x - x); if (e < d) { d = e; best = t; } } return { t: best, d }; }
/** Is there a table that a throw right now would feed? Drives the green ring and the NOW! arrow. */
export function ready(g) { const n = nearest(g, RING); return n.t && n.d < reach(g) ? n.t : null; }

export function shout(g, s) { g.says = s; g.sayT = 0; }
const LINES = { start: 'BREAKER BREAKER! BREAKFAST RUN!', five: 'TEN-FOUR, BUDDY!', ten: 'PEDAL TO THE METAL!', fifteen: 'BUTTER MY AXLE!', goose: 'HONK! That one counts double!', miss: 'Road pancake! Keep rolling!' };
export { LINES };

/** One press: a plate leaves the window. It lands where the ring is now, and rolls with the road while it flies. */
export function throwPlate(g) {
  if (g.phase !== 'play' || g.cool > 0) return false; g.cool = COOL; g.arm = 1; g.thrown++;
  let tx = RING; if (g.help) { const n = nearest(g, RING); if (n.t && n.d < reach(g) * 1.3) tx = n.t.x; } // the kind hand: aim at the table it was meant for
  g.plates.push({ t: 0, x0: HATCH.x, y0: HATCH.y, tx, dish: g.thrown % 7, spin: (g.rng() - 0.5) * 30 }); return true;
}

export function act(g, k, down) { if (down && k === 'a') throwPlate(g); }

export function tick(g, dt) {
  const ph = clock(g, dt, PLAY); agePops(g, dt); sparks(g, dt); g.sayT += dt; g.shake = Math.max(0, g.shake - dt * 4); g.arm = Math.max(0, g.arm - dt * 4);
  if (ph === 'end') { const score = g.hits; g.result = { score, hits: g.hits, fed: g.fed, thrown: g.thrown, best: g.best, rank: rank(score), won: score >= 50 }; return; }
  if (g.phase === 'intro' && g.introT > 0.4 && !g.says) shout(g, LINES.start);
  const v = g.phase === 'play' ? lerp(SPEED[0], SPEED[1], ramp(g)) : g.phase === 'intro' ? SPEED[0] * 0.5 : SPEED[0] * 0.3; g.speed = v; g.road += v * dt;
  for (const t of g.tables) { t.x -= v * dt; t.t += dt; if (t.fed) t.fed += dt; }
  for (const t of g.tables) if (!t.fed && !t.gone && t.x < HATCH.x - 100) { t.gone = 1; g.passed++; }
  g.tables = g.tables.filter((t) => t.x > -200);
  if (g.phase === 'play') { g.cool -= dt; g.next -= dt; if (g.next <= 0) { spawn(g); g.next = lerp(GAP[0], GAP[1], ramp(g)) * (0.8 + g.rng() * 0.4); } }
  for (const p of g.plates) {
    p.t += dt; p.tx -= v * dt; if (p.t < FLIGHT || p.done) continue; p.done = 1; const n = nearest(g, p.tx);
    if (n.t && n.d < reach(g)) { const tb = n.t; tb.fed = 0.001; g.combo++; const pts = (tb.goose ? 2 : 1) + (g.combo >= 10 ? 2 : g.combo >= 5 ? 1 : 0); g.hits += pts; g.fed++; // a streak pays: no miss in five, a bonus plate each g.best = Math.max(g.best, g.combo); g.shake = 0.5; pop(g, (tb.goose ? 'HONK! ' : '') + '+' + pts, tb.x, ROAD - 230, tb.goose ? '#fff' : '#ffd42e', g.combo > 4 ? 60 : 46); burst(g, tb.x, ROAD - 120, 14, ['#ff2f7e', '#ffd42e', '#2fd6ff', '#8ee53f']); p.hit = 1;
      if (tb.goose) shout(g, LINES.goose); else if (g.combo === 5) shout(g, LINES.five); else if (g.combo === 10) shout(g, LINES.ten); else if (g.combo === 15) shout(g, LINES.fifteen); }
    else { p.miss = 1; if (g.combo >= 3) shout(g, LINES.miss); g.combo = 0; pop(g, 'SPLAT', p.tx, ROAD - 60, '#fff6e0', 36); }
  }
  for (const p of g.plates) if (p.done) p.gone = (p.gone || 0) + dt; g.plates = g.plates.filter((p) => !p.gone || p.gone < 0.6);
}

/** What the stamp says. */
export function rank(n) { return n >= 75 ? 'KING OF THE ROAD' : n >= 50 ? 'TEN-FOUR, GOOD BUDDY' : n >= 28 ? 'ROAD WARRIOR' : n >= 10 ? 'LEARNER\'S PERMIT' : 'SCENIC ROUTE'; }
