import { describe, expect, test } from 'vitest';
import { expectRatio, openKitchen } from '../helpers/kitchen.mjs';

describe('MAX MODE', () => {
  const go = (o) => {
    const k = openKitchen(o);
    k.S.addMeter(1);
    k.tap('max');
    expect(k.g.maxT).toBeGreaterThan(0);
    return k;
  };
  test('needs a full meter', () => {
    const k = openKitchen();
    k.S.addMeter(0.9);
    k.tap('max');
    expect(k.g.maxT).toBe(0);
    expect(k.count('maxready')).toBe(0);
    k.S.addMeter(0.2);
    expect(k.g.meter).toBe(1);
    expect(k.count('maxready')).toBe(1);
    k.tap('max');
    expect(k.count('maxstart')).toBe(1);
    expect(k.g.meter).toBe(0);
  });
  test('lasts about 8 seconds, and the meter cannot refill meanwhile', () => {
    const k = go();
    k.S.addMeter(1);
    expect(k.g.meter).toBe(0);
    const t = k.until(() => k.g.maxT <= 0);
    expect(t).toBeGreaterThan(7.5);
    expect(t).toBeLessThan(8.1);
    expect(k.count('maxend')).toBe(1);
  });
  test('one hit finishes a chop', () => {
    const k = go(),
      b = k.standAt('board');
    b.item = k.food('potato');
    k.tap('action');
    expect(b.item.state).toBe('chopped');
  });
  test('cookers race to MAX and stay there without burning', () => {
    const k = go(),
      s = k.cook('grill', 'beef', 0.1);
    k.run(6);
    expect(s.item).toMatchObject({ q: 'max', burnt: false });
    k.run(1);
    expect(s.item.burnt).toBe(false);
  });
  test('food is not burnt the instant it ends', () => {
    const k = go(),
      s = k.cook('grill', 'beef', 0.1);
    k.until(() => k.g.maxT <= 0);
    k.run(1);
    expect(s.item.burnt).toBe(false);
  });
  test('serves pay double', () => {
    const k = openKitchen(),
      normal = k.serve(),
      m = go();
    expectRatio(m.serve() / normal, 2);
  });
  test('customers wait more patiently', () => {
    const left = (k) => {
      const c = k.customer('smash');
      k.run(5);
      return c.patienceLeft;
    };
    expect(left(go())).toBeGreaterThan(left(openKitchen()) + 1);
  });
  test('better dishes fill the meter faster', () => {
    const [a, b, c] = ['good', 'perfect', 'max'].map((q) => {
      const k = openKitchen();
      k.serve('smash', q);
      return k.g.meter;
    });
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
  });
});

describe('TACO TIME', () => {
  const withTaco = (o) => {
    const k = openKitchen(o);
    k.g.tacoAt = 0.5;
    k.standFree(200, 860);
    k.run(1);
    expect(k.g.taco).toBeTruthy();
    return k;
  };
  const touch = (k) => {
    Object.assign(k.chef, { x: k.g.taco.x, y: k.g.taco.y + 45 });
    k.run(0.05);
  };
  test('comes once per normal shift, in the middle, and never in the last 15 seconds', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const k = openKitchen({ seed, world: seed % 5, shift: 1 });
      expect(k.g.tacoAt).toBeGreaterThanOrEqual(k.g.duration * 0.24);
      expect(k.g.tacoAt).toBeLessThanOrEqual(k.g.duration * 0.76);
      expect(k.g.tacoAt + 7).toBeLessThanOrEqual(k.g.duration - 15);
    }
    const k = openKitchen();
    k.standFree(200, 860);
    k.run(200);
    expect(k.count('taco_in')).toBe(1);
    expect(k.count('taco_miss') + k.count('taco_catch')).toBe(1);
  });
  test('not in the very first shift, not against bosses', () => {
    expect(openKitchen({ shift: 0 }).g.tacoAt).toBe(Infinity);
    for (let world = 0; world < 5; world++) expect(openKitchen({ world, shift: 2 }).g.tacoAt).toBe(Infinity);
  });
  test('it stays on screen and crosses in about 7 seconds', () => {
    const k = openKitchen();
    k.g.tacoAt = 0.1;
    Object.assign(k.chef, { x: 200, y: 860 });
    let t = 0;
    while (!k.count('taco_miss') && t < 12) {
      k.run(0.1);
      t += 0.1;
      if (k.g.taco) {
        const { x, y } = k.g.taco;
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(1600);
        expect(y).toBeGreaterThan(260);
        expect(y).toBeLessThan(900);
        k.chef.y = y < 600 ? 860 : 380;
      }
    }
    expect(t).toBeGreaterThan(6.5);
    expect(t).toBeLessThan(8);
  });
  test('touching it starts 10 seconds of double score, which then ends', () => {
    const normal = openKitchen().serve(),
      k = withTaco();
    touch(k);
    expect(k.count('taco_catch')).toBe(1);
    expect(k.g.tacoTime).toBeGreaterThan(9.8);
    expectRatio(k.serve() / normal, 2);
    k.run(10);
    expect(k.g.tacoTime).toBe(0);
    expect(k.count('taco_end')).toBe(1);
  });
  test('it stacks with MAX MODE: four times the score', () => {
    const normal = openKitchen().serve(),
      k = withTaco();
    touch(k);
    k.S.addMeter(1);
    k.tap('max');
    expectRatio(k.serve() / normal, 4);
  });
  test('a throw can hit it', () => {
    const k = withTaco(),
      { x, y } = k.g.taco;
    k.S.launch(k.food('bun'), x, y + 40, x + 100, y + 40, k.chef, null);
    k.run(0.3);
    expect(k.count('taco_catch')).toBe(1);
    expect(k.g.stats.tacoThrow).toBe(1);
  });
  test('missing it costs nothing', () => {
    const k = openKitchen();
    k.g.tacoAt = 0.1;
    k.g.streak = 3;
    k.g.score = 500;
    for (let i = 0; i < 90; i++) {
      k.chef.x = 200;
      k.chef.y = k.g.taco && k.g.taco.y < 600 ? 860 : 380;
      k.run(0.1);
    }
    expect(k.count('taco_miss')).toBe(1);
    expect(k.g).toMatchObject({ streak: 3, score: 500, tacoTime: 0 });
  });
});
