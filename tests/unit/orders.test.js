import { describe, expect, test } from 'vitest';
import { expectRatio, openKitchen } from '../helpers/kitchen.mjs';

describe('customers and patience', () => {
  test('customers walk in, order something on the menu, and wait', () => {
    const k = openKitchen({ customers: true });
    k.run(8);
    const c = k.g.customers[0];
    expect(c.state).toBe('wait');
    expect(k.g.level.recipes).toContain(c.recipe);
    expect(k.count('customer_in')).toBe(k.g.customers.length);
  });
  test('patience runs down while waiting, and then the customer leaves and breaks the combo', () => {
    const k = openKitchen(),
      c = k.customer('smash', { patienceLeft: 2, maxPatience: 4 });
    k.g.streak = 3;
    k.run(1);
    expect(c.patience).toBeCloseTo(0.25, 1);
    expect(c.state).toBe('wait');
    k.run(1.2);
    expect(c.state).toBe('angry');
    expect(k.count('customer_lost')).toBe(1);
    expect(k.count('combobreak', { n: 3 })).toBe(1);
    expect(k.g.streak).toBe(0);
    expect(k.g.stats.lost).toBe(1);
    k.run(10);
    expect(k.g.customers).toHaveLength(0);
  });
  test('a served customer eats, pays and goes, and does not lose patience any more', () => {
    const k = openKitchen();
    k.serve('smash', 'good', { patienceLeft: 1 });
    k.run(12);
    expect(k.count('customer_lost')).toBe(0);
    expect(k.g.customers).toHaveLength(0);
    expect(k.g.score).toBeGreaterThan(0);
  });
  test('when two want the same dish, the least patient one gets it', () => {
    const k = openKitchen(),
      calm = k.customer('smash', { patienceLeft: 50 }),
      cross = k.customer('smash', { patienceLeft: 20 });
    k.standAt('pass');
    k.chef.item = k.dish('smash');
    k.tap('grab');
    expect(cross.state).toBe('eat');
    expect(calm.state).toBe('wait');
  });
  test('never more customers than places at the pass, and never two in one place', () => {
    const k = openKitchen({ players: 2, customers: true, endless: true });
    k.g.lives = 999;
    for (let i = 0; i < 200; i++) {
      k.run(1);
      const here = k.g.customers.filter((c) => c.state === 'wait' || c.state === 'enter');
      expect(here.length).toBeLessThanOrEqual(6);
      expect(new Set(here.map((c) => c.slot)).size).toBe(here.length);
    }
  });
  test('new dishes join the menu at their time, not before', () => {
    const k = openKitchen({ customers: true }),
      late = k.g.level.recipes.filter((_, i) => k.g.level.unlock[i] > 30);
    expect(late.length).toBeGreaterThan(0);
    k.run(28);
    for (const id of late) expect(k.g.menu).not.toContain(id);
    for (let i = 0; i < 60; i++) {
      k.run(1);
      for (const c of k.g.customers) c.patienceLeft = Math.min(c.patienceLeft, 3);
    }
    for (const id of late) expect(k.g.menu).toContain(id);
  });
  test('waiting longer means a smaller tip', () => {
    const a = openKitchen().serve('smash', 'good', { patienceLeft: 60 }),
      b = openKitchen().serve('smash', 'good', { patienceLeft: 6, patience: 0.1 });
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(0);
  });
});

describe('serving and score', () => {
  test('better cooking pays more: good, then perfect, then MAX', () => {
    const [good, perfect, max] = ['good', 'perfect', 'max'].map((q) => openKitchen().serve('smash', q));
    expect(perfect).toBeGreaterThan(good);
    expect(max).toBeGreaterThan(perfect * 1.3);
  });
  test('a dish with every cooked part at MAX is ALL-MAX and pays half as much again; one lesser part spoils it', () => {
    // Three cooked parts, so that one PERFECT part still leaves the dish at MAX quality and only the bonus differs.
    const go = (spoil) => {
      const k = openKitchen();
      const parts = ['beef.grill', 'chicken.fryer', 'potato.chopped.fryer'];
      k.MAX.RECIPES.mixedgrill = { ...k.MAX.RECIPES.smash, id: 'mixedgrill', parts };
      k.g.level.recipes = ['mixedgrill'];
      k.customer('mixedgrill');
      k.standAt('pass');
      k.chef.item = k.dish('mixedgrill', 'max');
      if (spoil) k.chef.item.parts[0].q = 'perfect';
      k.tap('grab');
      return k.events('serve')[0];
    };
    const all = go(false);
    const spoiled = go(true);
    expect(all).toMatchObject({ allMax: true, q: 'max' });
    expect(spoiled).toMatchObject({ allMax: false, q: 'max' });
    expectRatio(all.score / spoiled.score, 1.5);
  });
  test('DOUBLE DARE pays three times, but only for an ALL-MAX plate', () => {
    const pay = (q, dare) => openKitchen().serve('smash', q, { dare });
    expect(pay('good', true)).toBe(pay('good', false));
    expect(pay('perfect', true)).toBe(pay('perfect', false));
    expect(pay('max', true) / pay('max', false)).toBeCloseTo(3, 0);
  });
  test('dares never appear in the very first kitchen, and later only on dishes with something to cook', () => {
    const dares = (o) => {
      let n = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const k = openKitchen({ customers: true, players: 2, seed, ...o });
        k.run(100);
        for (const e of k.events('customer_in', { dare: true })) {
          n++;
          expect(k.MAX.RECIPES[e.recipe].parts.some((p) => /\.(pan|pot|grill|fryer|oven)$/.test(p))).toBe(true);
        }
        k.close();
      }
      return n;
    };
    expect(dares({ world: 0, shift: 0 })).toBe(0);
    expect(dares({ world: 1, shift: 1 })).toBeGreaterThan(0);
  });
  test('a dish nobody ordered is handed back, is counted once, and breaks the combo', () => {
    const k = openKitchen();
    k.g.streak = 4;
    k.customer('lucy');
    k.standAt('pass');
    const plate = (k.chef.item = k.dish('smash'));
    k.tap('grab');
    expect(k.chef.item).toBe(plate);
    expect(k.count('wrong')).toBe(1);
    expect(k.count('combobreak', { n: 4 })).toBe(1);
    expect(k.g.score).toBe(0);
  });
  test('a dish with nothing to cook is judged on knife work', () => {
    const go = (crits) => {
      const k = openKitchen();
      k.MAX.RECIPES.slaw = { ...k.MAX.RECIPES.smash, id: 'slaw', parts: ['bun.raw', 'potato.chopped'] };
      k.g.level.recipes = ['slaw'];
      k.customer('slaw');
      k.standAt('pass');
      k.chef.item = k.dish('slaw');
      for (const f of k.chef.item.parts) f.crits = crits;
      k.tap('grab');
      return k.events('serve')[0].q;
    };
    expect(go(3)).toBe('max');
    expect(go(0)).not.toBe('max');
  });
});

describe('combo', () => {
  test('consecutive serves climb the multiplier to its cap and no further', () => {
    const k = openKitchen(),
      seen = [];
    for (let i = 0; i < 12; i++) {
      k.serve();
      seen.push(k.g.combo);
    }
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen[0]).toBe(1);
    expect(seen.at(-1)).toBe(k.g.mods.comboCap);
    expect(k.g.mods.comboCap).toBe(5);
  });
  test('the multiplier really multiplies', () => {
    const k = openKitchen(),
      first = k.serve();
    for (let i = 0; i < 10; i++) k.serve();
    expectRatio(k.serve() / first, 5);
  });
  test('a break takes it back to x1', () => {
    const k = openKitchen();
    for (let i = 0; i < 6; i++) k.serve();
    k.S.breakCombo(0, 0);
    expect(k.g.combo).toBe(1);
  });
  test('combo insurance forgives exactly as many breaks as you have', () => {
    const k = openKitchen();
    for (let i = 0; i < 6; i++) k.serve();
    const was = k.g.combo;
    k.g.saves = 1;
    k.S.breakCombo(0, 0);
    expect(k.g.combo).toBe(was);
    expect(k.count('combosave')).toBe(1);
    k.S.breakCombo(0, 0);
    expect(k.g.combo).toBe(1);
  });
});

describe('stars and the end of a shift', () => {
  const finish = (score, o) => {
    const k = openKitchen(o);
    k.g.score = typeof score === 'function' ? score(k.g.stars) : score;
    k.g.timeLeft = 0.1;
    k.run(1);
    expect(k.g.mode).toBe('results');
    expect(k.count('shiftend')).toBe(1);
    return k.events('shiftend')[0];
  };
  test.each([
    [0, (s) => s[0] - 5],
    [1, (s) => s[0]],
    [1, (s) => s[1] - 5],
    [2, (s) => s[1]],
    [2, (s) => s[2] - 5],
    [3, (s) => s[2]],
    [3, (s) => s[2] * 10],
  ])('%i stars at that score', (stars, score) => {
    expect(finish(score).stars).toBe(stars);
  });
  test('the clock counts down the last 30 seconds once each', () => {
    const k = openKitchen();
    k.g.timeLeft = 33;
    k.run(34);
    expect(k.events('tick').map((e) => e.left)).toEqual(Array.from({ length: 30 }, (_, i) => 30 - i));
  });
  test('nothing happens after the shift is over', () => {
    const k = openKitchen();
    k.g.timeLeft = 0.1;
    k.run(1);
    const t = k.g.t;
    k.MAX.update(1);
    expect(k.g.t).toBe(t);
  });
  test('the kitchen holds still during the countdown and while paused', () => {
    const k = openKitchen();
    k.g.frozen = true;
    k.MAX.update(1);
    expect(k.g.t).toBe(0);
    k.g.frozen = false;
    k.MAX.update(0.5);
    expect(k.g.t).toBeCloseTo(0.5, 5);
    k.MAX.pause();
    k.MAX.update(1);
    expect(k.g.t).toBeCloseTo(0.5, 5);
    k.MAX.resume();
    k.MAX.update(0.5);
    expect(k.g.t).toBeCloseTo(1, 5);
  });
  test('frame rate does not matter: 30, 60 and 144 fps give the same game', () => {
    const go = (fps) => {
      const k = openKitchen({ customers: true });
      for (let i = 0; i < 20 * fps; i++) k.MAX.update(1 / fps);
      return [Math.round(k.g.t * 60), k.g.customers.map((c) => c.recipe + c.slot).join()];
    };
    const at60 = go(60);
    for (const fps of [30, 144]) {
      const [t, who] = go(fps);
      expect(Math.abs(t - at60[0])).toBeLessThanOrEqual(1);
      expect(who).toBe(at60[1]);
    }
  });
});
