import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
const open = (o) => openKitchen({ endless: true, ...o });

describe('endless', () => {
  test('waves keep coming instead of the clock ending the shift', () => {
    const k = open();
    k.run(95);
    expect(k.g.mode).toBe('play');
    expect(k.g.wave).toBe(4);
    expect(k.events('wave').map((e) => e.n)).toEqual([2, 3, 4]);
  });
  test('three lost customers close the kitchen, with no stars', () => {
    const k = open();
    k.g.score = 1e6;
    for (let i = 0; i < 3; i++) {
      expect(k.g.mode).toBe('play');
      k.customer('smash', { patienceLeft: 0.1 });
      k.run(0.3);
      expect(k.g.lives).toBe(2 - i);
    }
    expect(k.g.mode).toBe('results');
    expect(k.events('shiftend')).toHaveLength(1);
    expect(k.events('shiftend')[0]).toMatchObject({ endless: true, stars: 0 });
  });
  test('customers get less patient each wave, but never hopeless', () => {
    const k = open(),
      at = (w) => {
        k.g.wave = w;
        return k.S.patienceFor('smash');
      };
    expect(at(5)).toBeLessThan(at(1));
    expect(at(10)).toBeLessThan(at(5));
    expect(at(500) / at(1)).toBeGreaterThan(0.5);
  });
  test('customers come faster in later waves', () => {
    const n = (wave) => {
      const k = open({ customers: true, players: 2 });
      k.g.wave = wave;
      k.g.lives = 999;
      for (let i = 0; i < 60; i++) {
        k.run(1);
        k.g.timeLeft = 20;
        k.g.customers = k.g.customers.filter((c) => c.t < 4 + 9);
      }
      return k.count('customer_in');
    };
    expect(n(12)).toBeGreaterThan(n(1));
  });
  test('bigger dishes join in later waves', () => {
    const k = open(),
      tiers = (w) => k.g.level.recipes.filter((_, i) => k.g.level.unlock[i] <= w).map((id) => k.MAX.RECIPES[id].tier);
    expect(Math.max(...tiers(1))).toBe(1);
    expect(tiers(99)).toHaveLength(k.g.level.recipes.length);
  });
  test('the taco keeps coming back', () => {
    const k = open();
    let seen = 0;
    for (let i = 0; i < 260; i++) {
      k.run(1);
      seen = k.count('taco_in');
    }
    expect(seen).toBeGreaterThanOrEqual(2);
  });
});
