import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
const burning = (k) => k.g.stations.filter((s) => s.fire > 0).length;

describe('fire', () => {
  test('left alone, a fire spreads to what stands next to it', () => {
    const k = openKitchen(),
      s = k.station('grill');
    k.S.ignite(s);
    k.run(12);
    const others = k.g.stations.filter((q) => q.fire > 0 && q !== s);
    expect(others.length).toBeGreaterThan(0);
    for (const o of others) expect(Math.max(Math.abs(o.col - s.col), Math.abs(o.row - s.row))).toBeLessThanOrEqual(2);
  });
  test('it never eats the whole kitchen and it ends by itself', () => {
    const k = openKitchen();
    k.g.timeLeft = k.g.duration = 900;
    k.S.ignite(k.station('grill'));
    let most = 0;
    for (let i = 0; i < 120; i++) {
      k.run(1);
      most = Math.max(most, burning(k));
    }
    expect(most).toBeLessThanOrEqual(8);
  });
  test('a single fire dies on its own when nothing is near', () => {
    const k = openKitchen({ difficulty: 'chill' });
    k.S.ignite(k.station('grill'));
    k.run(12);
    expect(burning(k)).toBe(0);
  });
  test('a burning station cannot be used', () => {
    const k = openKitchen(),
      s = k.station('grill');
    k.S.ignite(s);
    expect(k.S.accepts(s, k.food('beef'))).toBeNull();
    expect(k.S.canTake(s)).toBe(false);
  });
  test('food sitting in a fire burns', () => {
    const k = openKitchen(),
      s = k.station('counter');
    s.item = k.food('cheese');
    k.S.ignite(s);
    k.run(5);
    expect(s.item.burnt).toBe(true);
  });
  test('the extinguisher puts it out quickly, a tea towel slowly, and nothing happens without either', () => {
    const time = (item) => {
      const k = openKitchen(),
        s = k.standAt('grill');
      k.S.ignite(s);
      k.chef.item = item;
      k.hold('action');
      const t = k.until(() => !(s.fire > 0), 10, 'the fire to go out');
      expect(k.count('extinguish', { done: true })).toBe(1);
      return t;
    };
    const ext = time({ uid: 1, kind: 'ext' }),
      towel = time(null);
    expect(ext).toBeLessThan(1.2);
    expect(towel).toBeGreaterThan(ext * 2);
    const k = openKitchen(),
      s = k.station('grill');
    k.S.ignite(s);
    k.run(5);
    expect(s.fire).toBeGreaterThan(0.5);
  });
  test('a thrown extinguisher is a foam bomb', () => {
    const k = openKitchen(),
      s = k.station('fryer');
    k.S.ignite(s);
    k.S.launch({ uid: 1, kind: 'ext' }, s.x, s.y - 80, s.x, s.y - 60, k.chef, null);
    k.run(1);
    expect(s.fire > 0).toBe(false);
  });
  test('the extinguisher starts on its hook and is never lost', () => {
    const k = openKitchen(),
      s = k.standAt('extinguisher');
    expect(s.item.kind).toBe('ext');
    const ext = s.item;
    k.tap('grab');
    expect(k.chef.item, 'nothing burns: it stays on the hook').toBeNull(); // MAX-053: the first press of every new player used to grab it
    k.S.ignite(k.station('grill'));
    k.tap('grab');
    expect(k.chef.item).toBe(ext);
    k.tap('grab');
    expect(s.item).toBe(ext);
  });
  test('burnt food leaves the cooker and goes in the bin, and the cooker works again', () => {
    const k = openKitchen(),
      s = k.cook('grill', 'beef', 1.77);
    k.until(() => s.item.burnt);
    s.fire = 0;
    k.standAt(s);
    k.tap('grab');
    expect(k.chef.item.burnt).toBe(true);
    k.standAt('trash');
    k.tap('grab');
    expect(k.chef.item).toBeNull();
    expect(k.S.accepts(s, k.food('beef'))).toBe('cook');
  });
});
