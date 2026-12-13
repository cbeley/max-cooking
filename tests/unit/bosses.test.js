import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
const worlds = [0, 1, 2, 3, 4],
  fight = (world, o) => {
    const k = openKitchen({ world, shift: 2, ...o });
    k.run(2);
    return k;
  };
const feed = (k, q = 'good') => {
  const c = k.until(() => k.g.customers.some((x) => x.boss), 10) >= 0 && k.g.customers.find((x) => x.boss);
  k.standAt('pass');
  k.chef.stun = 0;
  k.chef.item = k.dish(c.recipe, q);
  k.tap('grab');
  return c;
};

describe('bosses', () => {
  test.each(worlds)('world %i: the boss arrives and orders several things at once', (world) => {
    const k = fight(world);
    expect(k.count('boss_in')).toBe(1);
    expect(k.g.boss.hp).toBe(1);
    k.run(3);
    expect(k.g.customers.filter((c) => c.boss).length).toBeGreaterThanOrEqual(2);
    expect(new Set(k.g.customers.map((c) => c.recipe)).size).toBe(k.g.customers.length);
  });
  test.each(worlds)(
    'world %i: every attack is announced at least a second before it strikes, and then it ends',
    (world) => {
      const k = fight(world),
        attacks = k.MAX.bossSim.ATTACKS[k.g.worldId];
      expect(attacks.length).toBeGreaterThanOrEqual(3);
      for (const a of attacks) {
        k.g.hazards.length = 0;
        k.g.boss.atkT = 99;
        a.run(k.g);
        expect(k.g.hazards.length, a.kind).toBeGreaterThan(0);
        for (const h of k.g.hazards) expect(h.phase === 'warn' && h.warn >= 1, a.kind).toBe(true);
        k.run(1);
        expect(k.count('boss_attack', { kind: a.kind }), a.kind + ' struck without warning').toBe(0);
        k.run(9);
        expect(k.count('boss_attack', { kind: a.kind }), a.kind).toBeGreaterThan(0);
        expect(k.g.hazards, a.kind + ' lingers').toHaveLength(0);
      }
    },
  );
  test('better dishes hurt more', () => {
    const [a, b, c] = ['good', 'perfect', 'max'].map((q) => {
      const k = fight(0);
      k.g.rng = () => 0;
      feed(k, q);
      return k.events('boss_hit')[0].dmg;
    });
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
  });
  test('the appetite bar only goes down by serving, and a missed order gives some back', () => {
    const k = fight(0);
    feed(k);
    const hp = k.g.boss.hp;
    expect(hp).toBeLessThan(1);
    k.until(() => k.g.customers.some((c) => c.boss), 10);
    k.g.customers.find((c) => c.boss).patienceLeft = 0.01;
    k.run(0.1);
    expect(k.g.boss.hp).toBeGreaterThan(hp);
    expect(k.count('customer_lost', { boss: true })).toBe(1);
  });
  test.each(worlds)('world %i: emptying the bar wins the shift with at least one star', (world) => {
    const k = fight(world);
    k.g.boss.hpLeft = 0.5;
    feed(k);
    expect(k.count('boss_defeat')).toBe(1);
    k.run(4);
    expect(k.g.mode).toBe('results');
    const end = k.events('shiftend')[0];
    expect(end.boss).toBe(true);
    expect(end.stars).toBeGreaterThanOrEqual(1);
  });
  test('running out of time loses, whatever the score', () => {
    const k = fight(0);
    k.g.score = 1e6;
    k.g.timeLeft = 1;
    k.run(3);
    expect(k.events('shiftend')[0]).toMatchObject({ stars: 0, boss: false });
  });
  test('under half health the boss orders the legendary dish, once', () => {
    const k = fight(0);
    k.g.boss.hpLeft = k.g.boss.hpMax * 0.45;
    k.g.boss.hp = 0.45;
    for (const c of k.g.customers) c.patienceLeft = 0.01;
    k.run(4);
    expect(k.count('boss_legend')).toBe(1);
    expect(k.MAX.RECIPES[k.events('boss_legend')[0].recipe].legendary).toBe(true);
  });
  test('fail forward: each loss in a row shrinks the appetite by 10%, down to 70%', () => {
    const hp = (bossLosses) => openKitchen({ shift: 2, bossLosses }).g.boss.hpMax,
      full = hp(0);
    for (const [n, part] of [
      [1, 0.9],
      [2, 0.8],
      [3, 0.7],
      [9, 0.7],
    ])
      expect(hp(n) / full).toBeCloseTo(part, 6);
  });
  test('a hit drops what you carry but never destroys it, and a dash dodges', () => {
    const k = fight(0),
      item = (k.chef.item = k.food('bun'));
    k.standFree(500, 420);
    expect(k.S.stunChef(k.chef, 1, 0, 0)).toBe(true);
    expect(k.chef.item).toBeNull();
    expect(k.g.items.some((l) => l.item === item)).toBe(true);
    k.chef.stun = 0;
    k.chef.hitT = -9;
    k.chef.dashing = true;
    expect(k.S.stunChef(k.chef, 1, 0, 0)).toBe(false);
  });
});

describe('world gimmicks', () => {
  const alone = (world) => openKitchen({ world, shift: 0 });
  test('every gimmick is announced before it happens', () => {
    for (const world of [1, 2, 3]) {
      const k = alone(world);
      k.until(() => k.count('gimmick_warn') === 1, 30);
      expect(k.count('gimmick')).toBe(0);
      const t = k.until(() => k.count('gimmick') === 1, 5);
      expect(t).toBeGreaterThan(1);
    }
  });
  test('neon: the belts change direction', () => {
    const k = alone(1),
      dirs = () => k.g.stations.filter((s) => s.type === 'belt').map((s) => s.dir),
      was = dirs();
    k.until(() => k.count('gimmick', { kind: 'conveyor' }) === 1, 30);
    expect(dirs().every((d, i) => d !== was[i])).toBe(true);
  });
  test('inferno: a flaring cooker cooks twice as fast', () => {
    const time = (flare) => {
      const k = alone(2),
        s = k.cook('grill', 'corn', 0);
      s.flare = flare;
      return k.until(() => s.item.p >= 1);
    };
    expect(time(0) / time(99)).toBeCloseTo(2, 1);
    const k = alone(2);
    k.until(() => k.g.stations.some((s) => s.flare > 0), 30);
  });
  test('volcano: a quake shakes things off counters and nothing is lost', () => {
    const k = alone(3),
      counters = k.g.stations.filter((s) => s.type === 'counter').slice(0, 10),
      food = counters.map((s) => (s.item = k.food('cheese')));
    k.run(22);
    expect(k.count('gimmick', { kind: 'quake' })).toBe(1);
    const now = [...k.g.stations, ...k.g.items, ...k.g.chefs].map((h) => h.item).filter(Boolean);
    for (const f of food) expect(now).toContain(f);
    expect(k.g.items.length).toBeGreaterThan(0);
  });
  test('bosses do not get a gimmick on top', () => {
    const k = fight(3);
    k.run(30);
    expect(k.count('gimmick_warn')).toBe(0);
  });
});
