// Choose your chef (MAX-085): Max and Rosa play exactly as before; Baron and Bandit each bring one perk and one quirk.
import { describe, expect, test } from 'vitest';
import { FRAME, openKitchen } from '../helpers/kitchen.mjs';

const pullAt = (chefs, p) => {
  const k = openKitchen({ chefs }),
    s = k.standAt('grill');
  s.item = k.food('beef');
  Object.assign(s.item, { cooker: 'grill', p });
  k.run(FRAME);
  k.tap('grab');
  return k;
};
/** Run with the stick held right from a standstill in the open; px moved in `sec`. */
const stride = (chefs, sec = 0.6) => {
  const k = openKitchen({ chefs }),
    ch = k.standFree(300, 860, 1, 0),
    x0 = ch.x;
  k.walk(1, 0, sec);
  return ch.x - x0;
};

describe('choosing', () => {
  test('nobody chosen: player 1 is Max and player 2 is Rosa, as always', () => {
    expect(openKitchen().g.chefs.map((c) => c.cook)).toEqual([0]);
    expect(openKitchen({ players: 2 }).g.chefs.map((c) => c.cook)).toEqual([0, 1]);
  });
  test('each player cooks as the chef picked, the same one twice too, and nonsense falls back', () => {
    expect(openKitchen({ players: 2, chefs: [3, 2] }).g.chefs.map((c) => [c.id, c.cook])).toEqual([[0, 3], [1, 2]]);
    expect(openKitchen({ players: 2, chefs: [3, 3] }).g.chefs.map((c) => c.cook)).toEqual([3, 3]);
    expect(openKitchen({ players: 2, chefs: ['x', 9] }).g.chefs.map((c) => c.cook)).toEqual([0, 1]);
  });
  test('the picker in the pause menu changes chefs at once', () => {
    const k = openKitchen({ players: 2 });
    expect(k.MAX.setChefs([2, 3])).toBe(true);
    expect(k.g.chefs.map((c) => c.cook)).toEqual([2, 3]);
    expect(k.count('chefswap')).toBe(2);
    expect(k.MAX.setChefs([2, 3])).toBe(false);
  });
  test('every chef has a name, a perk and a quirk to show', () => {
    for (const c of openKitchen().MAX.CHEFS) for (const f of ['name', 'title', 'perk', 'quirk', 'col']) expect(c[f], c.key + '.' + f).toBeTruthy();
  });
});

describe('Max and Rosa: the classics', () => {
  test('have no multipliers at all, so nothing about them changed', () => {
    const k = openKitchen({ players: 2 });
    for (const ch of k.g.chefs) for (const key of ['speed', 'dashCd', 'chopSpeed']) expect(k.MAX.chefK(ch, key)).toBe(1);
  });
});

describe('Baron: silver service', () => {
  test.each([
    ['good, late', 1.3, 'perfect', 'good'],
    ['good, early', 1.2, 'good', 'good'],
    ['perfect, late', 1.56, 'max', 'perfect'],
    ['perfect, early', 1.45, 'perfect', 'perfect'],
    ['max', 1.65, 'max', 'max'],
  ])('food he pulls %s counts one level up only near the next stage', (_, p, baron, max) => {
    const b = pullAt([2], p);
    expect(b.chef.item.q).toBe(baron);
    expect(b.count('pull', { q: baron })).toBe(1);
    expect(b.count('perk', { kind: 'roundup' })).toBe(baron === max ? 0 : 1);
    expect(pullAt([0], p).chef.item.q).toBe(max);
  });
  test('raw is raw, sir: nothing below GOOD is rounded up', () => {
    const k = pullAt([2], 0.9);
    expect(k.chef.item.q == null).toBe(true);
    expect(k.count('perk')).toBe(0);
  });
  test('never hurries: about 10% slower on foot', () => {
    const r = stride([2]) / stride([0]);
    expect(r).toBeGreaterThan(0.86);
    expect(r).toBeLessThan(0.94);
  });
});

describe('Bandit: the heist', () => {
  test('dash recharges 40% faster', () => {
    const k = openKitchen({ chefs: [3] });
    k.standFree(300, 860, 1, 0);
    k.tap('dash');
    expect(k.chef.dashCd).toBeCloseTo(0.6 * 0.6 - 0.1, 1);
  });
  test('chops 15% slower: one more hit for a potato', () => {
    const hits = (chefs) => {
      const k = openKitchen({ chefs }),
        b = k.standAt('board');
      b.item = k.food('potato');
      let n = 0;
      while (b.item.state !== 'chopped' && n < 40) {
        k.g.t = 0.2; // well off the beat, so no hit is a crit
        k.tap('action', 0.05);
        k.run(0.12);
        n++;
      }
      return n;
    };
    expect(hits([3])).toBeGreaterThan(hits([0]));
  });
  test('a taco he touches gives 13 s of TACO TIME, and says so', () => {
    const k = openKitchen({ chefs: [3] });
    k.g.tacoAt = 0.5;
    k.standFree(200, 860);
    k.run(1);
    Object.assign(k.chef, { x: k.g.taco.x, y: k.g.taco.y + 45 });
    k.run(0.05);
    expect(k.count('taco_catch')).toBe(1);
    expect(k.g.tacoTime).toBeGreaterThan(12.8);
    expect(k.count('perk', { kind: 'heist', add: 3 })).toBe(1);
  });
  test('Max catching the same taco gets the usual 10 s', () => {
    const k = openKitchen({ chefs: [0] });
    k.g.tacoAt = 0.5;
    k.standFree(200, 860);
    k.run(1);
    Object.assign(k.chef, { x: k.g.taco.x, y: k.g.taco.y + 45 });
    k.run(0.05);
    expect(k.g.tacoTime).toBeLessThan(10.01);
    expect(k.count('perk')).toBe(0);
  });
});
