import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';
const on = (difficulty, o) => openKitchen({ difficulty, ...o }),
  TABLE = loadGame().DIFFICULTY,
  others = ['chill', 'max'];

describe('difficulty', () => {
  test('there are three: chill is kinder than cook, and max is harsher, in every way', () => {
    expect(Object.keys(TABLE)).toEqual(['chill', 'cook', 'max']);
    const { chill, cook, max } = TABLE;
    for (const key of ['patience', 'win', 'spawn']) {
      expect(chill[key], key).toBeGreaterThan(cook[key]);
      expect(cook[key], key).toBeGreaterThan(max[key]);
    }
    for (const key of ['fire', 'boss']) {
      expect(chill[key], key).toBeLessThan(cook[key]);
      expect(cook[key], key).toBeLessThan(max[key]);
    }
  });
  test('cook is the default, also for nonsense', () => {
    expect(openKitchen().g.difficulty).toBe('cook');
    expect(on('banana').g.difficulty).toBe('cook');
  });
  test.each(others)('%s: customer patience follows the table', (d) => {
    expect(on(d).S.patienceFor('smash') / on('cook').S.patienceFor('smash')).toBeCloseTo(TABLE[d].patience, 5);
  });
  test.each(others)('%s: cooking windows follow the table, cooking time does not change', (d) => {
    const time = (dd) => {
        const k = on(dd),
          s = k.cook('grill', 'beef', 0),
          cook = k.until(() => s.item.p >= 1);
        return [cook, k.until(() => s.item.burnt)];
      },
      [c, w] = time(d),
      [c0, w0] = time('cook');
    expect(c).toBeCloseTo(c0, 1);
    expect(w / w0).toBeCloseTo(TABLE[d].win, 1);
  });
  test('chill: fire never spreads and dies out by itself', () => {
    const k = on('chill');
    k.S.ignite(k.station('grill'));
    k.run(12);
    expect(k.count('fire')).toBe(1);
    expect(k.g.stations.some((s) => s.fire > 0)).toBe(false);
  });
  test('max: fire spreads sooner than on cook', () => {
    const first = (d) => {
      const k = on(d);
      k.S.ignite(k.station('grill'));
      return k.until(() => k.count('fire') > 1);
    };
    expect(first('max')).toBeLessThan(first('cook'));
  });
  test.each(others)('%s: boss appetite follows the table', (d) => {
    const hp = (dd) => on(dd, { shift: 2 }).g.boss.hpMax;
    expect(hp(d) / hp('cook')).toBeCloseTo(TABLE[d].boss, 5);
  });
  test.each(others)('%s: score follows the table', (d) => {
    expect(Math.abs(on(d).serve('smash', 'max') / on('cook').serve('smash', 'max') - TABLE[d].score)).toBeLessThan(0.1);
  });
  test('help arrows: always on chill, first two shifts on cook, never on max', () => {
    const guide = (d, world, shift) => on(d, { world, shift }).g.guide;
    expect([guide('chill', 0, 0), guide('chill', 4, 2)]).toEqual([true, true]);
    expect([guide('cook', 0, 0), guide('cook', 0, 1), guide('cook', 0, 2), guide('cook', 1, 0)]).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect([guide('max', 0, 0), guide('max', 4, 2)]).toEqual([false, false]);
  });
  test('following the arrows takes a beginner from the crate to a served dish', () => {
    const k = openKitchen({ shift: 0, customers: true });
    k.run(2);
    expect(k.MAX.nextStep(5)).toBeNull();
    for (let i = 0; i < 120 && !k.count('serve'); i++) {
      const n = k.MAX.nextStep(0);
      if (!n) {
        k.run(0.5);
        continue;
      }
      expect(n.label).toBeTruthy();
      expect(Number.isFinite(n.x + n.y)).toBe(true);
      if (n.verb === 'wait') {
        k.run(0.3);
        continue;
      }
      k.standAt(n.station);
      if (n.verb === 'chop') k.hold('action').run(0.5).hold('action', false);
      else k.tap('grab');
    }
    expect(k.count('serve')).toBe(1);
  });
  test('asking for a hint never changes the game', () => {
    const k = openKitchen({ customers: true });
    k.run(5);
    const snap = () =>
      JSON.stringify([k.chef.goal, k.g.score, k.g.customers.length, k.g.items.length, k.g.rng === undefined]);
    const before = snap();
    k.MAX.nextStep(0);
    k.MAX.nextStep(1);
    expect(snap()).toBe(before);
  });
});
