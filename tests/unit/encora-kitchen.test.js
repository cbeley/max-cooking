// Encora in the kitchen (MAX-089): her ONE MORE SECOND dare in the rules of the kitchen, and what her face does with the kitchen's events.
import { describe, expect, test } from 'vitest';
import { FACES } from '../../src/art/encora/faces.js';
import { ACTS, EVENTS, IGNORED, makeKitchen } from '../../src/ui/encora/rules.js';
import { openKitchen, FRAME } from '../helpers/kitchen.mjs';

/** Beef on the grill at MAX, dared. */
const dared = (o = {}) => {
  const k = openKitchen(o), s = k.standAt('grill');
  s.item = k.food('beef'); Object.assign(s.item, { cooker: 'grill', p: 1.62, q: 'max', state: 'grill', done: 'grill' }); s.stage = 'max';
  expect(k.S.dare(s)).toBe(true);
  return { k, s };
};

describe('the dare, in the kitchen rules', () => {
  test('grabbed once her pupils are tiny (p >= DARE_P), it is marked dared; grabbed sooner it is not, and costs nothing', () => {
    for (const [p, won] of [[1.71, true], [1.64, false]]) {
      const { k, s } = dared(); s.item.p = p; k.tap('grab');
      expect(k.chef.item.q).toBe('max');
      expect([k.chef.item.dared, k.events('pull').at(-1).dare, k.events('pull').at(-1).dared]).toEqual([won, true, won]);
    }
  });
  test('MAX MODE cannot take a dare for you: no new dares during it, and its cap is below the mark', () => {
    const { k, s } = dared(); k.g.maxT = 5; s.item.dare = 0;
    expect(k.S.dare(s)).toBe(false);
    expect(k.S.DARE_P).toBeGreaterThan(1.69);
  });
  test('left too long it burns: fire on COOK, no fire on CHILL', () => {
    for (const [difficulty, fire] of [['cook', 1], ['chill', 0]]) {
      const { k, s } = dared({ difficulty }); s.item.p = 1.779; k.run(1);
      expect(k.count('burnt'), difficulty).toBe(1);
      expect(k.events('burnt').at(-1).dare).toBe(true);
      expect(k.count('fire'), difficulty).toBe(fire);
    }
  });
  test('the same MAX dish pays exactly double when its cooked part was a dare taken', () => {
    const pay = (dared) => { const k = openKitchen(), g = k.g, before = g.score; k.customer('smash', {}); k.standAt('pass'); k.chef.item = k.dish('smash', 'max'); for (const f of k.chef.item.parts) if (f.cooker) f.dared = dared; k.tap('grab'); return [g.score - before, k.events('serve')[0].seconds]; };
    const [plain, a] = pay(false), [twice, b] = pay(true);
    expect([a, b]).toEqual([false, true]);
    expect(twice / plain).toBeGreaterThan(1.97); expect(twice / plain).toBeLessThan(2.03);
  });
  test('food nobody dared burns as before', () => {
    const k = openKitchen({ difficulty: 'chill' }), s = k.standAt('grill');
    s.item = k.food('beef'); Object.assign(s.item, { cooker: 'grill', p: 1.779, q: 'max' }); s.stage = 'max'; k.run(1);
    expect(k.count('fire')).toBe(1);
  });
});

describe('her face', () => {
  test('every act has a real face', () => { for (const [k, [, face]] of Object.entries(ACTS)) expect(!!FACES[face], k).toBe(true); });
  test('MAX pulls pour the sauce, a step every third, up to 5, and say so; a new shift sobers her up', () => {
    const S = makeKitchen(); const said = [];
    for (let i = 0; i < 40; i++) said.push(S.on('pull', { q: 'max' }));
    expect(S.sauce).toBe(5); expect(said.filter(Boolean)).toEqual(Array(5).fill('sauced'));
    S.on('shiftstart'); expect([S.sauce, S.pulls]).toEqual([0, 0]);
  });
  test('a fire beats a serve, and she sulks when ignored', () => {
    const S = makeKitchen(); S.on('serve', { q: 'max' }); S.on('fire'); S.on('serve', { q: 'max' });
    expect(S.act).toBe('fire');
    let sulk = null; for (let t = 0; t < IGNORED + 5 && !sulk; t += 1 / 30) sulk = S.update(1 / 30, {});
    expect(sulk).toBe('ignored');
  });
  test('a storm of events never breaks her, and her pupils follow the dare meter', () => {
    const S = makeKitchen();
    for (let i = 0; i < 2000; i++) { S.on(EVENTS[(i * 7) % EVENTS.length], i % 3 ? { q: 'max', n: 3, dare: i % 5 === 0 } : undefined); S.update(1 / 30, { combo: i % 5, maxT: i % 2, chefs: [{ x: i % 1600, y: 500 }] }, i % 4 ? null : { tell: (i % 10) / 9 }); }
    expect(Number.isFinite(S.her.S.v.hx + S.her.S.v.pu)).toBe(true);
    for (let i = 0; i < 30; i++) S.update(1 / 30, {}, { tell: 1 });
    expect(S.her.S.v.pu).toBeLessThan(0.6);
  });
});
