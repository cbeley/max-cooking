// TODAY'S SPECIAL (MAX-048): the same shift for everybody on a day, a best score kept per day, a stamp per day played, the campaign untouched.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';

describe("TODAY'S SPECIAL", () => {
  test('the day decides the shift: same day, same shift, in any game; another day, mostly another', () => {
    const a = loadGame().daily, b = loadGame().daily;
    expect(a.key(new Date(2026, 11, 24, 23, 59))).toBe('2026-12-24');
    expect(a.of('2026-12-24')).toEqual(b.of('2026-12-24'));
    const days = Array.from({ length: 60 }, (_, i) => a.of(a.key(new Date(2027, 0, 1 + i))));
    expect(new Set(days.map((d) => d.seed)).size).toBe(60);
    expect(new Set(days.map((d) => d.world)).size, 'every kitchen comes round').toBe(5);
    for (const d of days) {
      expect(d.shift).toBe(1);
      expect(d.specials).toHaveLength(2);
      expect(new Set(d.specials).size).toBe(2);
    }
    expect(a.of('2026-12-28').name, 'a Monday').toBe('MONDAY MELTDOWN');
  });

  test('the specials are gentle: no fire tricks, nothing epic, and real upgrades', () => {
    const M = loadGame();
    for (let i = 0; i < 100; i++) for (const id of M.daily.of(M.daily.key(new Date(2027, 0, 1 + i))).specials) {
      const u = M.UPGRADES[id];
      expect(u, id).toBeTruthy();
      expect(u.tag).not.toBe('fire');
      expect(u.rarity).not.toBe('epic');
    }
  });

  test('the same day plays the same shift: equal seeds give equal kitchens and orders', () => {
    const run = () => {
      const M = loadGame(),
        d = M.daily.of('2026-12-24'),
        orders = [];
      M.on('customer_in', (e) => orders.push(e.recipe));
      const g = M.startShift({ world: d.world, shift: d.shift, seed: d.seed, upgrades: d.specials, daily: d.key, difficulty: 'cook' });
      for (let i = 0; i < 60 * 40; i++) M.step(1 / 60);
      return { orders, daily: g.daily, ups: g.upgrades };
    };
    const x = run();
    expect(x).toEqual(run());
    expect(x.daily).toBe('2026-12-24');
    expect(x.orders.length).toBeGreaterThan(1);
  });

  test('a day keeps its best try; the first try of a day earns a stamp; the campaign is untouched', () => {
    const M = loadGame(),
      P = M.progress;
    expect(P.daily('2026-12-24')).toBe(null);
    expect(P.recordDaily('2026-12-24', 900, 1, 'story')).toEqual({ newBest: true, stamp: true });
    expect(P.recordDaily('2026-12-24', 500, 3, 'max')).toEqual({ newBest: false, stamp: false });
    expect(P.daily('2026-12-24')).toEqual({ s: 900, n: 3, d: 'story' });
    P.recordDaily('2026-12-26', 100, 1, 'chill'); // a day missed in between costs nothing
    expect(P.stamps()).toBe(2);
    expect(P.total(), 'no campaign stars').toBe(0);
    expect(M.save.get('run').upgrades).toEqual([]);
  });

  test('only the newest 60 days are kept, the stamps stay', () => {
    const P = loadGame().progress;
    for (let i = 0; i < 70; i++) P.recordDaily(loadGame().daily.key(new Date(2027, 0, 1 + i)), i, 1, 'cook');
    expect(P.daily('2027-01-01')).toBe(null);
    expect(P.daily('2027-03-11')).toEqual({ s: 69, n: 1, d: 'cook' });
    expect(P.stamps()).toBe(70);
  });

  test('a version 3 save gains an empty daily book, and a damaged one is cleaned', () => {
    const M = loadGame();
    const r = M.save.evaluate(JSON.stringify({ version: 3, epoch: M.save.EPOCH, stars: { '0-0': 2 } }));
    expect(r.status).toBe('migrated');
    expect(r.data.daily).toEqual({ days: {}, stamps: 0, wear: '' });
    expect(r.data.stars['0-0']).toBe(2);
    const bad = M.save.evaluate(JSON.stringify({ version: 4, epoch: M.save.EPOCH, daily: { days: { nope: { s: 5 }, '2027-01-02': { s: -4, n: 9, d: 'hard' }, '2027-01-03': 7 }, stamps: 'x' } }));
    expect(bad.data.daily).toEqual({ days: { '2027-01-02': { s: 0, n: 3, d: 'story' } }, stamps: 1, wear: '' });
  });
});

describe('NEXT: the nearest goal on the results of a campaign shift', () => {
  const res = (o) => ({ score: 700, starsN: 1, goals: [500, 1000, 1500], world: 0, shift: 0, boss: false, ...o });
  test('a points shift names the points to the next star first', () => {
    const M = loadGame();
    M.startShift({ world: 0, shift: 0, difficulty: 'cook', seed: 3 });
    const g = M.oneMore.goals(res());
    expect(g[0]).toBe('300 more points here = 2 stars');
    expect(g).toContain('Feed the first boss to open ENDLESS');
    expect(g).toContain("Today's special is waiting on the title");
  });
  test('a STORY shift names the next dish goal, in plain words', () => {
    const M = loadGame();
    M.startShift({ world: 0, shift: 0, difficulty: 'story', seed: 3 });
    expect(M.oneMore.goals(res({ starsN: 0 }))[0]).toBe('Serve 3 dishes here for a star');
    expect(M.oneMore.goals(res({ starsN: 1 }))[0]).toBe('No burnt dishes here = 2 stars');
    expect(M.oneMore.goals(res({ starsN: 2 }))[0]).toBe('A PERFECT or MAX dish here = 3 stars');
  });
  test('goals already reached are not named; the next kitchen is', () => {
    const M = loadGame(), P = M.progress;
    P.record(0, 0, 3, 2000, 'cook'); P.record(0, 1, 3, 2000, 'cook'); P.record(0, 2, 3, 2000, 'cook');
    P.recordDaily(M.daily.key(), 10, 1, 'cook');
    M.startShift({ world: 0, shift: 0, difficulty: 'cook', seed: 3 });
    const g = M.oneMore.goals(res({ starsN: 3, score: 2000 }));
    expect(g[0]).toBe('Feed boss 2 to open TAQUERIA INFERNO');
    expect(g.join()).not.toMatch(/ENDLESS|special|NEON/);
  });
});
