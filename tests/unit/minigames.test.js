// The story's mini-games (MAX-125), their rules driven by hand in plain Node. Each must be kind to a slow player on STORY and CHILL,
// reward a good one, and always end in about 30 seconds with a stamp, whatever the player does.
import { describe, expect, test } from 'vitest';
import { begin } from '../../src/modes/kit.js';
import * as doris from '../../src/modes/doris-delivery/rules.js';
import * as mangia from '../../src/modes/mangia/rules.js';

const DT = 1 / 60, SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Plays one game to its stamp. play(g) is called every frame and may press. Returns the result. */
function run(R, o, play) { const g = R.newGame(o); begin(g); for (let t = 0; t < 40 && !g.result; t += DT) { play(g); R.tick(g, DT); } return g; }
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** A Doris player who sees a table in the ring and presses `late` seconds after it got there. */
const dorisPlayer = (late) => { const seen = new Map(); return (g) => { for (const t of g.tables) { if (t.fed || seen.has(t)) continue; if (Math.abs(t.x - doris.RING) < 30) seen.set(t, g.t); } for (const [t, at] of seen) if (at !== null && g.t - at >= late) { seen.set(t, null); doris.act(g, 'a', true); } }; };
/** A Mangia player who runs at where the next thing lands, but only notices it `late` seconds after it was thrown. */
const mangiaPlayer = (late) => (g) => { let soon = null; for (const f of g.food) if (f.kind !== 'salad' && f.t >= late && (!soon || f.T - f.t < soon.T - soon.t)) soon = f; const d = soon ? soon.tx - g.x : 0; mangia.act(g, 'l', d < -25); mangia.act(g, 'r', d > 25); };

describe('DORIS DELIVERY', () => {
  test('always ends with a stamp, even when nobody presses', () => { const g = run(doris, { seed: 1 }, () => {}); expect(g.phase).toBe('stamp'); expect(g.result.score).toBe(0); expect(g.result.rank).toBeTruthy(); });
  test('a prompt player feeds nearly every table; a slow one on STORY still feeds most', () => {
    const good = SEEDS.map((s) => run(doris, { seed: s }, dorisPlayer(0)).result), slow = SEEDS.map((s) => run(doris, { seed: s, help: true }, dorisPlayer(0.12)).result), hard = SEEDS.map((s) => run(doris, { seed: s, help: false }, dorisPlayer(0.12)).result);
    const rate = (r) => r.fed / Math.max(1, r.thrown); console.log('doris  prompt', avg(good.map((r) => r.score)).toFixed(1), 'slow STORY', avg(slow.map((r) => r.score)).toFixed(1), 'slow COOK', avg(hard.map((r) => r.score)).toFixed(1), 'tables thrown at', avg(good.map((r) => r.thrown)).toFixed(1));
    expect(avg(good.map(rate))).toBeGreaterThan(0.9); expect(avg(slow.map(rate))).toBeGreaterThan(0.6); expect(avg(slow.map((r) => r.score))).toBeGreaterThan(avg(hard.map((r) => r.score)) - 0.01);
  });
  test('mashing is not the best plan', () => { const mash = SEEDS.map((s) => run(doris, { seed: s }, (g) => { if (Math.round(g.t / DT) % 15 === 0) doris.act(g, 'a', true); }).result), good = SEEDS.map((s) => run(doris, { seed: s }, dorisPlayer(0)).result); console.log('doris  mash every 0.25 s', avg(mash.map((r) => r.score)).toFixed(1), 'fed', avg(mash.map((r) => r.fed)).toFixed(1), 'prompt', avg(good.map((r) => r.score)).toFixed(1)); expect(avg(mash.map((r) => r.score))).toBeLessThan(avg(good.map((r) => r.score)) * 0.8); });
  test('the same seed plays the same game', () => { const a = run(doris, { seed: 9 }, dorisPlayer(0.05)).result, b = run(doris, { seed: 9 }, dorisPlayer(0.05)).result; expect(a).toEqual(b); });
});

describe('MANGIA!', () => {
  test('always ends with a stamp, even when nobody moves', () => { const g = run(mangia, { seed: 1 }, () => {}); expect(g.phase).toBe('stamp'); expect(g.result.rank).toBeTruthy(); });
  test('a prompt player catches nearly everything; a slow one on STORY still catches most', () => {
    const good = SEEDS.map((s) => run(mangia, { seed: s }, mangiaPlayer(0.1)).result), slow = SEEDS.map((s) => run(mangia, { seed: s, help: true }, mangiaPlayer(0.6)).result), hard = SEEDS.map((s) => run(mangia, { seed: s, help: false }, mangiaPlayer(0.6)).result), idle = SEEDS.map((s) => run(mangia, { seed: s }, () => {}).result), sharp = SEEDS.map((s) => run(mangia, { seed: s, help: false }, mangiaPlayer(0.15)).result);
    const rate = (r) => r.caught / Math.max(1, r.caught + r.missed); console.log('mangia prompt', avg(good.map((r) => r.score)).toFixed(1), 'slow STORY', avg(slow.map((r) => r.score)).toFixed(1), 'slow COOK', avg(hard.map((r) => r.score)).toFixed(1), 'idle', avg(idle.map((r) => r.score)).toFixed(1), 'sharp COOK', avg(sharp.map((r) => r.score)).toFixed(1));
    expect(avg(good.map(rate))).toBeGreaterThan(0.9); expect(avg(slow.map(rate))).toBeGreaterThan(0.6); expect(avg(idle.map((r) => r.score))).toBeLessThan(avg(slow.map((r) => r.score))); expect(avg(sharp.map(rate))).toBeGreaterThan(0.85); expect(avg(hard.map((r) => r.score))).toBeLessThan(avg(sharp.map((r) => r.score)) * 0.8); // COOK rewards a sharp eye
  });
  test('the timpano comes once, near the end, and is worth five', () => { const g = mangia.newGame({ seed: 3 }); begin(g); let seen = 0; for (let t = 0; t < 31; t += DT) { mangia.tick(g, DT); seen = Math.max(seen, g.food.filter((f) => f.kind === 'timpano').length); } expect(seen).toBe(1); expect(mangia.KINDS.timpano).toBe(5); });
  test('the same seed plays the same game', () => { const a = run(mangia, { seed: 9 }, mangiaPlayer(0.3)).result, b = run(mangia, { seed: 9 }, mangiaPlayer(0.3)).result; expect(a).toEqual(b); });
});
