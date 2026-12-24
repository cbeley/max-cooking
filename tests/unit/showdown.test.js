// SHOWDOWN (MAX-132): the finishing move of a boss fight. Short, clear, and impossible to lose on STORY and CHILL.
import { test, expect, describe } from 'vitest';
import * as sd from '../../src/modes/showdown/rules.js';
import { begin } from '../../src/modes/kit.js';

const DT = 1 / 60;
/** A player who holds, sees the needle reach MAX!!! and lets go `late` seconds after (a person's reaction time). late = null: never lets go. */
function play(o, late, idle) {
  const g = sd.newGame(o); begin(g); let seen = null, n = 0;
  while (g.phase !== 'stamp' && n++ < 60 * 40) {
    if (!idle && g.phase === 'play' && g.st === 'ready' && !g.down) { sd.act(g, 'a', true); seen = null; }
    if (g.st === 'cook' && g.down && late != null) { if (g.h >= g.z.max && seen == null) seen = g.t; if (seen != null && g.t - seen >= late) sd.act(g, 'a', false); }
    sd.tick(g, DT);
  }
  return { g, r: g.result, secs: g.t };
}
describe('showdown', () => {
  test('ends with a stamp inside 20 seconds, even when nobody presses', () => { for (let w = 0; w < 5; w++) { const { r, secs } = play({ world: w, help: false }, 0, true); expect(r).toBeTruthy(); expect(secs).toBeLessThan(23.5); expect(r.won).toBe(false); } });
  test('STORY and CHILL cannot lose: idle, holding forever, or letting go late, the boss is fed', () => {
    for (let w = 0; w < 5; w++) for (const late of [null, 0, 0.4, 1]) { const { r } = play({ world: w, help: true }, late); expect(r.won).toBe(true); expect(r.bites.length).toBe(3); }
    for (let w = 0; w < 5; w++) expect(play({ world: w, help: true }, 0, true).r.won).toBe(true);
  });
  test('a sharp player gets three MAX!!! bites on every boss, also in a rematch', () => { for (let w = 0; w < 5; w++) for (const help of [true, false]) for (const rival of [false, true]) { const { r, secs } = play({ world: w, help, rival }, 0.05); expect(r.maxes).toBe(3); expect(secs).toBeLessThan(20); } });
  test('on COOK, holding forever burns every bite', () => { const { r } = play({ world: 2, help: false }, null); expect(r.bites).toEqual(['burnt', 'burnt', 'burnt']); expect(r.won).toBe(false); });
  test('letting go raw costs nothing: hold again', () => {
    const g = sd.newGame({ world: 0, help: false }); begin(g); sd.act(g, 'a', true); for (let i = 0; i < 20; i++) sd.tick(g, DT); sd.act(g, 'a', false); expect(g.bites.length).toBe(0); expect(g.st).toBe('cook');
    sd.act(g, 'a', true); while (g.h < g.z.max + 0.01) sd.tick(g, DT); sd.act(g, 'a', false); expect(g.bites).toEqual(['max']);
  });
  test('the same seed plays the same game', () => { expect(play({ world: 3, help: false, seed: 5 }, 0.2).r).toEqual(play({ world: 3, help: false, seed: 5 }, 0.2).r); });
  test('balance, reported: reaction time against points on COOK', () => {
    const rows = [0, 0.15, 0.25, 0.35, 0.5].map((late) => [late, [0, 1, 2, 3, 4].map((w) => play({ world: w, help: false }, late).r.score)]);
    console.log('showdown COOK points by reaction (s): ' + rows.map(([l, s]) => l + ': ' + s.join('/')).join('  ')); expect(rows[0][1].every((s) => s === 9)).toBe(true);
  });
});
