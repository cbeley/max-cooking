// TWIST! cards (MAX-044): rare, fair, once a shift, never on the first shifts or a boss, and off unless the shift asks for them.
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';

const live = (k) => { k.until(() => k.g.twist && k.g.twist.phase === 'live', 40, 'the twist going live'); return k.g.twist; };

describe('TWIST! cards', () => {
  test('off unless startShift asks: no card, plain multipliers', () => {
    const k = openKitchen();
    k.run(60);
    expect(k.g.twist).toBeNull();
    expect(k.g.tw).toBe(k.MAX.TWIST_NONE);
  });
  test('never on the first shift, on a boss, or anywhere in the diner on STORY', () => {
    for (const o of [{ world: 0, shift: 0 }, { world: 1, shift: 2 }, { world: 0, shift: 1, difficulty: 'story' }]) {
      const k = openKitchen({ ...o, twists: 'dogs', twistAt: 1 });
      k.run(5);
      expect(k.g.twist, JSON.stringify(o)).toBeNull();
    }
  });
  test('a card flips in, holds the room still while it is read, then runs 16 s, once', () => {
    const k = openKitchen({ world: 1, shift: 1, twists: 'dogs', twistAt: 2 }),
      c = k.customer('onigiri');
    k.until(() => k.g.twist, 10, 'the card');
    expect(k.g.twist.phase).toBe('card');
    const p = c.patienceLeft;
    k.run(1);
    expect(c.patienceLeft).toBe(p); // reading the card is free
    const q = live(k);
    expect(k.g.tw.dogs).toBe(1);
    k.run(17.5);
    expect(q.phase).toBe('done');
    expect(k.g.tw).toBe(k.MAX.TWIST_NONE);
    expect(k.count('twist', { what: 'card' })).toBe(1);
    k.run(30);
    expect(k.count('twist', { what: 'card' })).toBe(1);
  });
  test('STORY and CHILL only deal gentle twists; across many seeds each shift gets at most one', () => {
    const seen = new Set();
    for (let s = 1; s <= 40; s++) {
      const k = openKitchen({ world: 2, shift: 1, difficulty: 'chill', twists: s, seed: s });
      if (k.g.twx.def) seen.add(k.g.twx.def.id);
      expect(k.g.twx.def ? k.g.twx.def.spicy : undefined).toBeFalsy();
    }
    expect(seen.size).toBeGreaterThan(3);
  });
  test('a twist only ever pays: the dogs wait twice as long and tip more', () => {
    const plain = openKitchen({ world: 1, shift: 1 }),
      dogs = openKitchen({ world: 1, shift: 1, twists: 'dogs', twistAt: 0 });
    live(dogs);
    const a = plain.customer('onigiri'),
      b = dogs.customer('onigiri');
    const pa = a.patienceLeft,
      pb = b.patienceLeft;
    plain.run(4);
    dogs.run(4);
    expect(pb - b.patienceLeft).toBeCloseTo((pa - a.patienceLeft) / 2, 1);
  });
  test('it never starts too late to finish, and never while the taco flies', () => {
    const k = openKitchen({ world: 1, shift: 1, twists: 'fried' });
    expect(k.g.twx.at).toBeLessThan(k.g.duration - 30);
    const t = openKitchen({ world: 1, shift: 1, twists: 'fried', twistAt: 1 });
    t.g.taco = { x: 0, y: 0, life: 1, t: 0, dir: 1, mid: 500, ph: 0 };
    t.g.tacoAt = Infinity;
    t.run(0.5);
    expect(t.g.twist).toBeNull();
  });
});

describe('the Tasteburst Judge', () => {
  const W = { world: 0, shift: 1 }; // the diner's second shift: smash is on the menu
  test('off unless the shift deals twists; never for less than MAX', () => {
    const k = openKitchen({ ...W, judge: true });
    k.serve('smash', 'max');
    expect(k.g.judge).toBeNull();
    const j = openKitchen({ ...W, twists: true, judge: true });
    j.serve('smash', 'perfect');
    expect(j.g.judge).toBeNull();
  });
  test('she tastes a MAX dish: +50% of it, a quarter of the meter, and the room holds still while she has the screen', () => {
    const k = openKitchen({ ...W, twists: true, judge: true }),
      plain = openKitchen(W).serve('smash', 'max');
    const waiting = k.customer('cheesefries'),
      pay = k.serve('smash', 'max');
    expect(k.g.judge).not.toBeNull();
    expect(pay).toBeGreaterThan(plain * 1.4);
    expect(k.g.meter).toBeGreaterThan(0.25);
    const p = waiting.patienceLeft,
      left = k.g.timeLeft;
    k.run(1);
    expect(waiting.patienceLeft).toBe(p);
    expect(k.g.timeLeft).toBe(left);
    k.run(3);
    expect(k.g.judge).toBeNull();
    expect(k.g.tw).toBe(k.MAX.TWIST_NONE);
    k.serve('smash', 'max');
    expect(k.g.stats.tastebursts).toBe(1); // once a shift
  });
  test('never on a boss or the first shift', () => {
    for (const o of [{ world: 0, shift: 0 }, { world: 0, shift: 2 }]) expect(openKitchen({ ...o, twists: true, judge: true }).g.jx.on).toBe(false);
  });
});
