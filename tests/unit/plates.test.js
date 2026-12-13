import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';

const { RECIPES, LEVELS } = loadGame(),
  shifts = LEVELS.flatMap((w, world) => w.map((def, shift) => ({ world, shift, name: def.name })));
const same = (a, b) => [...a].sort().join() === [...b].sort().join();
const shuffle = (a, seed) =>
  a
    .map((v, i) => [((i + 1) * 7919 * seed) % 101, v])
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);

describe('plate matching', () => {
  test.each(shifts)(
    '$name: every menu dish is recognised in any order, and unfinished plates only match their own smaller dish',
    ({ world, shift }) => {
      const k = openKitchen({ world, shift });
      for (const id of k.g.level.recipes)
        for (const seed of [1, 2, 5]) {
          const plate = k.S.newPlate(),
            so = [];
          for (const part of shuffle([...RECIPES[id].parts], seed)) {
            const dot = part.indexOf('.'),
              f = k.food(part.slice(0, dot), part.slice(dot + 1)),
              counter = { type: 'counter', item: plate, fire: 0 };
            expect(k.S.accepts(counter, f), `${id}: ${part} refused`).toBe('combine');
            k.S.addToPlate(plate, f, 0, 0);
            so.push(part);
            const want = k.g.level.recipes.find((r) => same(RECIPES[r].parts, so)) || null;
            expect(plate.dish, so.join(' + ')).toBe(want);
          }
          expect(plate.dish).toBe(id);
        }
    },
  );

  test('a dish that is part of a bigger dish grows into it: smash burger plus cheese is a Juicy Lucy', () => {
    const k = openKitchen();
    k.chef.item = k.dish('smash');
    expect(k.chef.item.dish).toBe('smash');
    k.standAt('crate', 'cheese');
    k.tap('grab');
    expect(k.chef.item.dish).toBe('lucy');
  });
  test('the smaller dish can still be served while the bigger one is on the menu', () => {
    const k = openKitchen();
    k.customer('lucy');
    expect(k.serve('smash')).toBeGreaterThan(0);
    expect(k.g.customers.find((c) => c.recipe === 'lucy').state).toBe('wait');
  });
  test('the same part twice, or a part no dish wants, is refused', () => {
    const k = openKitchen(),
      s = { type: 'counter', item: k.S.newPlate(), fire: 0 };
    k.S.addToPlate(s.item, k.food('bun'), 0, 0);
    expect(k.S.accepts(s, k.food('bun'))).toBeNull();
    expect(k.S.accepts(s, k.food('potato', 'chopped'))).toBeNull();
  });
  test('half-cooked and burnt food is kept off plates', () => {
    const k = openKitchen(),
      s = { type: 'counter', item: k.S.newPlate(), fire: 0 },
      half = Object.assign(k.food('beef', 'grill'), { cooker: 'grill', p: 0.6 });
    expect(k.S.accepts(s, half)).toBeNull();
    expect(k.S.accepts(s, Object.assign(k.food('beef', 'grill', 'good'), { burnt: true }))).toBeNull();
  });
  test('two part-filled plates merge when the result is still on the menu', () => {
    const k = openKitchen(),
      s = k.standAt('counter');
    s.item = k.S.newPlate();
    k.S.addToPlate(s.item, k.food('bun'), 0, 0);
    k.chef.item = k.S.newPlate();
    k.S.addToPlate(k.chef.item, k.food('beef', 'grill', 'good'), 0, 0);
    k.tap('grab');
    expect(s.item.dish).toBe('smash');
    expect(k.chef.item).toBeNull();
  });
  test('a held plate scoops finished food straight out of the cooker', () => {
    const k = openKitchen(),
      s = k.standAt('grill');
    s.item = k.food('beef');
    Object.assign(s.item, { cooker: 'grill', p: 1.45 });
    k.run(0.02);
    k.chef.item = k.S.newPlate();
    k.tap('grab');
    expect(s.item).toBeNull();
    expect(k.chef.item.parts[0]).toMatchObject({ ing: 'beef', state: 'grill', q: 'perfect' });
  });
});
