// Walk-in chatter and happenings (MAX-029): words for everyday customers, and small surprises that only ever give.
import { describe, expect, test } from 'vitest';
import { openKitchen, expectRatio } from '../helpers/kitchen.mjs';

/** A neon shift (onigiri on the menu) with the real game's extras switched on and one happening forced at `at` seconds. */
const open = (kind, at = 1, more = {}) => openKitchen({ world: 1, shift: 1, twists: 4242, happening: kind, happenAt: at, ...more });
const serveTo = (k, c, q = 'good') => {
  k.standAt('pass');
  k.chef.item = k.dish(c.recipe, q);
  k.tap('grab');
};

describe('switched off unless the real game asks', () => {
  test('without the TWIST! switch nobody talks and nothing happens: replays and golden runs play as before', () => {
    const k = openKitchen({ world: 1, shift: 1, customers: true, happening: 'bday', happenAt: 1 });
    expect(k.g.hap.on).toBe(false);
    k.run(60);
    expect(k.g.happening).toBeNull();
    expect(k.count('happening')).toBe(0);
    expect(k.count('walkin')).toBe(0);
    expect(k.g.customers.some((c) => c.chat)).toBe(false);
  });
  test('never on the very first shift, and never with a boss', () => {
    for (const o of [{ world: 0, shift: 0 }, { world: 1, shift: 2 }]) {
      const k = openKitchen({ ...o, twists: 4242, happening: 'samples', happenAt: 1 });
      k.run(5);
      expect(k.g.happening, JSON.stringify(o)).toBeNull();
      expect(k.g.hap.kind).toBeNull();
    }
  });
  test('a shift that dealt a TWIST! card keeps that as its only surprise', () => {
    let twisted = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const k = openKitchen({ world: 1, shift: 1, twists: true, seed });
      if (k.g.twx.def) { twisted++; expect(k.g.hap.kind).toBeNull(); }
    }
    expect(twisted).toBeGreaterThan(5);
  });
  test('the same seed always brings the same surprise at the same moment', () => {
    const a = openKitchen({ world: 2, shift: 1, twists: true, seed: 99 }), b = openKitchen({ world: 2, shift: 1, twists: true, seed: 99 });
    expect([a.g.hap.kind, a.g.hap.at]).toEqual([b.g.hap.kind, b.g.hap.at]);
  });
});

describe('the birthday', () => {
  test('one waiting customer gets a birthday and more patience; serving them pays +50% and the room sings', () => {
    const plain = open('samples', 999), base = plain.customer('onigiri', { type: 'grandma' });
    const before = plain.g.score; serveTo(plain, base); const normal = plain.g.score - before;

    const k = open('bday'), c = k.customer('onigiri', { type: 'grandma', patienceLeft: 30 });
    k.run(1.2);
    expect(c.bday).toBe(true);
    expect(c.patienceLeft).toBeGreaterThan(30 + 60 * 0.3 - 2);
    expect(c.chat && c.chat.who).toBe('Nana Biscotti');
    const s0 = k.g.score; serveTo(k, c); const paid = k.g.score - s0;
    expectRatio(paid, normal * 1.5);
    expect(k.count('happening', { what: 'pay', kind: 'bday' })).toBe(1);
    expect(k.g.stats.birthdays).toBe(1);
    expect(k.g.happening).toBeNull();
  });
  test('waits for somebody to be there, and costs nothing if they leave', () => {
    const k = open('bday');
    k.run(3);
    expect(k.g.happening).toBeNull(); // nobody to sing for yet
    const c = k.customer('onigiri', { type: 'frog', patienceLeft: 3, maxPatience: 3 });
    k.run(0.5);
    expect(c.bday).toBe(true);
    const score = k.g.score;
    k.run(8);
    expect(k.g.happening).toBeNull();
    expect(k.g.score).toBe(score);
  });
});

describe('the Pigeon Inspector', () => {
  test('struts along the pass for 14 s; every serve meanwhile adds a little MAX meter', () => {
    const k = open('pigeon'), c = k.customer('onigiri', { type: 'robot' });
    k.run(1.2);
    expect(k.g.happening && k.g.happening.kind).toBe('pigeon');
    const x0 = k.g.happening.x, m0 = k.g.meter;
    serveTo(k, c);
    const plain = open('samples', 999), c2 = plain.customer('onigiri', { type: 'robot' }), p0 = plain.g.meter;
    serveTo(plain, c2);
    expect(k.g.meter - m0).toBeCloseTo(plain.g.meter - p0 + 0.05, 3);
    expect(k.g.happening.ok).toBe(1);
    expect(Math.abs(k.g.happening.x - x0)).toBeGreaterThan(5);
    k.run(14);
    expect(k.g.happening).toBeNull();
    expect(k.count('happening', { what: 'end', kind: 'pigeon' })).toBe(1);
  });
});

describe('free samples', () => {
  test('every waiting customer gets 6 seconds of patience back, never more than full', () => {
    const k = open('samples'), a = k.customer('onigiri', { type: 'cactus', patienceLeft: 20 }), b = k.customer('onigiri', { type: 'yeti', patienceLeft: 58 });
    k.run(1.05);
    expect(a.patienceLeft).toBeGreaterThan(20 - 1.1 + 6 - 0.01); // 1.05 s of waiting, then 6 back
    expect(b.patienceLeft).toBeLessThanOrEqual(60);
    k.run(3);
    expect(k.g.happening).toBeNull();
  });
});

describe('walk-in chatter', () => {
  test('everyday customers say a line now and then with their name; one bubble at a time, never a regular or a boss', () => {
    const k = openKitchen({ world: 1, shift: 1, twists: 4242, customers: true, seed: 3 });
    let most = 0;
    for (let i = 0; i < 100 * 60 && k.g.mode === 'play'; i++) {
      k.run(1 / 60);
      const talking = k.g.customers.filter((c) => c.chat);
      most = Math.max(most, talking.length);
      for (const c of talking) { expect(c.special).toBeFalsy(); expect(c.boss).toBeFalsy(); expect(c.chat.s.length).toBeLessThanOrEqual(60); }
    }
    expect(k.count('walkin')).toBeGreaterThan(0);
    expect(most).toBe(1);
  });
  test('a walk-in speaks in their own voice', () => {
    const k = open('samples', 999), c = k.customer('onigiri', { type: 'vampire' });
    expect(k.MAX.happenings.chat(c, 'order', true)).toBe(true);
    expect(c.chat.who).toBe('Count Snackula');
    expect(k.MAX.WALKINS.vampire.order.concat(k.MAX.FLAVOR.orders)).toContain(c.chat.s);
  });
});

describe('the words', () => {
  const MAX = openKitchen().MAX;
  test('every everyday customer drawing has a walk-in with a name and lines that fit', () => {
    for (const id of MAX.art.customerIds) {
      const w = MAX.WALKINS[id];
      expect(w, id).toBeTruthy();
      expect(w.name.length).toBeLessThanOrEqual(26);
      for (const k of ['order', 'happy', 'angry']) { expect(w[k].length, id + '.' + k).toBeGreaterThan(0); for (const s of w[k]) expect(s.length, s).toBeLessThanOrEqual(60); }
    }
  });
  test('every draftable upgrade has a joke under its rules', () => {
    for (const u of Object.values(MAX.UPGRADES)) if (u.max > 0) { expect(MAX.QUIPS[u.id], u.id).toBeTruthy(); expect(MAX.QUIPS[u.id].length).toBeLessThanOrEqual(60); }
  });
  test('happening lines fit', () => {
    for (const set of Object.values(MAX.HAPPEN_LINES)) for (const list of Object.values(set)) for (const s of list) expect(s.length, s).toBeLessThanOrEqual(60);
  });
});
