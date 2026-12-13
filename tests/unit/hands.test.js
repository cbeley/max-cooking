import { describe, expect, test } from 'vitest';
import { openKitchen, FRAME } from '../helpers/kitchen.mjs';
import { knownBug } from '../helpers/known-bug.mjs';

describe('moving', () => {
  test('the chef starts fast and stops fast', () => {
    const k = openKitchen(),
      c = k.standFree();
    k.walk(1, 0, 0.15);
    expect(c.x).toBeGreaterThan(530);
    k.run(0.12);
    expect(Math.abs(c.vx)).toBeLessThan(5);
  });
  test('diagonal walking is not faster', () => {
    const k = openKitchen(),
      c = k.standFree(400, 380);
    k.pad[0].x = k.pad[0].y = 1;
    k.run(0.2);
    const v = Math.hypot(c.vx, c.vy);
    k.pad[0].y = 0;
    k.run(0.2);
    expect(v).toBeLessThan(Math.hypot(c.vx, c.vy) * 1.02);
  });
  test('a dash covers more ground than walking, then needs a rest', () => {
    const go = (dash) => {
        const k = openKitchen(),
          c = k.standFree(400, 380);
        k.pad[0].dash = dash;
        k.walk(1, 0, 0.17);
        return [c.x - 400, k];
      },
      [walk] = go(false),
      [dash, k] = go(true);
    expect(dash).toBeGreaterThan(walk * 1.8);
    k.hold('dash', false).run(0.05).tap('dash');
    expect(k.count('dash')).toBe(1);
    k.run(0.8).tap('dash');
    expect(k.count('dash')).toBe(2);
  });
  test('low gravity makes chefs slide to a stop', () => {
    const slide = (world) => {
      const k = openKitchen({ world, shift: 0 }),
        c = k.standFree(400, 380);
      k.walk(1, 0, 0.5);
      const x = c.x;
      k.run(1);
      return c.x - x;
    };
    expect(slide(4)).toBeGreaterThan(slide(0) * 2);
  });
});

describe('grabbing and placing', () => {
  test('a crate gives its ingredient at once, and holding on does not throw it', () => {
    const k = openKitchen();
    k.standAt('crate', 'bun');
    k.hold('grab').run(FRAME);
    expect(k.chef.item).toMatchObject({ ing: 'bun', state: 'raw' });
    k.run(1);
    expect(k.chef.item).toBeTruthy();
    expect(k.count('throw')).toBe(0);
  });
  test('set it on a counter and take it back', () => {
    const k = openKitchen(),
      item = (k.chef.item = k.food('bun')),
      s = k.standAt('counter');
    k.tap('grab');
    expect(k.chef.item).toBeNull();
    expect(s.item).toBe(item);
    k.tap('grab');
    expect(k.chef.item).toBe(item);
    expect(s.item).toBeNull();
  });
  test('a GRAB pressed just before reaching the crate still works', () => {
    const k = openKitchen();
    k.standAt('crate', 'bun');
    k.chef.y += 45;
    k.run(0.15);
    expect(k.chef.target).toBeNull();
    k.pad[0].y = -1;
    k.tap('grab', 0.02);
    k.run(0.2);
    expect(k.chef.item).toBeTruthy();
  });
  test('tapping GRAB in the open drops the item, and it can be picked up again', () => {
    const k = openKitchen();
    k.standFree(320, 740, -1, 0);
    const item = (k.chef.item = k.food('bun'));
    k.chef.target = null;
    k.tap('grab');
    expect(k.chef.item).toBeNull();
    expect(k.g.items.map((l) => l.item)).toEqual([item]);
    k.tap('grab');
    expect(k.chef.item).toBe(item);
    expect(k.g.items.length).toBe(0);
  });
  test('the bin eats food but only empties plates', () => {
    const k = openKitchen();
    k.standAt('trash');
    k.chef.item = k.food('bun');
    k.tap('grab');
    expect(k.chef.item).toBeNull();
    const plate = (k.chef.item = k.dish('smash'));
    k.tap('grab');
    expect(k.chef.item).toBe(plate);
    expect(plate).toMatchObject({ parts: [], dish: null });
  });
  test('a belt carries loose food along, and carries the chef too', () => {
    const k = openKitchen({ world: 1, shift: 0 }),
      b = k.station('belt', (s) => s.col === 5),
      l = k.S.toFloor(k.food('rice'), b.x, b.y, 0, 0);
    k.run(1);
    expect(l.x).toBeGreaterThan(b.x + 60);
    const x = Object.assign(k.chef, { x: b.x, y: b.y }).x;
    k.run(0.5);
    expect(k.chef.x).toBeGreaterThan(x + 30);
  });
});

knownBug('MAX-087', 'a plate that slides into food on a counter keeps both', () => {
  const k = openKitchen({ world: 3, shift: 1 });
  const free = (s) => s.type === 'counter' && !k.S.isSolid(s.col, s.row + 1);
  const counter = k.station('counter', free);
  const food = k.food('cheese');
  const plate = k.S.newPlate();
  counter.item = food;
  k.standFree(1400, 800);
  Object.assign(k.g, { sliding: 1, slideX: 0, slideY: -1 });
  k.S.toFloor(plate, counter.x, counter.y + 80, 0, -300);
  k.run(1);
  const held = [...k.g.stations, ...k.g.items, ...k.g.chefs].map((h) => h.item).filter(Boolean);
  expect(held).toContain(plate);
  expect([...held, ...plate.parts]).toContain(food);
});

describe('throwing and catching', () => {
  const windUp = (k, sec) => k.hold('grab').run(sec).hold('grab', false).run(0.03);
  test('hold GRAB, then let go, and the item flies and lands somewhere', () => {
    const k = openKitchen();
    k.standFree(400, 380);
    const item = (k.chef.item = k.food('bun'));
    windUp(k, 0.5);
    expect(k.chef.item).toBeNull();
    expect(k.count('throw')).toBe(1);
    k.run(2);
    expect([...k.g.items, ...k.g.stations].some((h) => h.item === item)).toBe(true);
  });
  test('a longer wind-up throws further', () => {
    const reach = (sec) => {
      const k = openKitchen();
      k.standFree(240, 380);
      k.chef.item = k.food('bun');
      k.g.stations = k.g.stations.filter((s) => s.type === 'none');
      k.hold('grab').run(sec);
      return k.chef.aim.x - k.chef.x;
    };
    expect(reach(0.7)).toBeGreaterThan(reach(0.3) + 100);
  });
  test('holding GRAB at a counter also winds up a throw', () => {
    const k = openKitchen();
    k.standAt('counter');
    k.chef.item = k.food('bun');
    k.hold('grab').run(0.5);
    expect(k.chef.item).toBeTruthy();
    expect(k.chef.charge).toBeGreaterThan(0);
    k.hold('grab', false).run(0.05);
    expect(k.count('throw')).toBe(1);
  });
  const lob = (k, item, s) => k.S.launch(item, s.x + 200, s.y + 200, s.x, s.y, null, s);
  test('raw food thrown into a free cooker starts cooking', () => {
    const k = openKitchen(),
      s = k.station('grill');
    lob(k, k.food('beef'), s);
    k.run(1.5);
    expect(s.item).toMatchObject({ ing: 'beef', cooker: 'grill' });
    expect(k.count('cookstart', { thrown: true })).toBe(1);
  });
  test('food thrown at a plate lands on the plate', () => {
    const k = openKitchen(),
      s = k.station('counter');
    s.item = k.S.newPlate();
    lob(k, k.food('bun'), s);
    k.run(1.5);
    expect(s.item.parts.map((f) => f.ing)).toEqual(['bun']);
  });
  test('food thrown at a full cooker bounces to the floor, not into nothing', () => {
    const k = openKitchen(),
      s = k.cook('grill', 'beef', 0.1),
      it = k.food('cheese');
    k.chef.x = 1300;
    lob(k, it, s);
    k.run(3);
    expect(k.g.items.map((l) => l.item)).toContain(it);
    expect(s.item.ing).toBe('beef');
  });
  test('the other chef catches a throw; a chef with full hands does not', () => {
    for (const busy of [false, true]) {
      const k = openKitchen({ players: 2 });
      k.standFree(500, 380, 1, 0, 0);
      k.standFree(800, 380, -1, 0, 1);
      const item = (k.chef.item = k.food('bun')),
        other = k.g.chefs[1],
        had = (other.item = busy ? k.food('cheese') : null);
      k.chef.target = null;
      windUp(k, 0.35);
      k.run(1);
      expect(other.item).toBe(busy ? had : item);
      expect(k.count('catch')).toBe(busy ? 0 : 1);
    }
  });
  test('throws go much further in low gravity', () => {
    const reach = (world) => {
      const k = openKitchen({ world, shift: 0 });
      k.standFree(240, 380);
      k.chef.item = { uid: 1, kind: 'ext' };
      k.hold('grab').run(1);
      return k.chef.aim.x - k.chef.x;
    };
    expect(reach(4)).toBeGreaterThan(reach(2) * 1.2);
  });
  test('a finished plate thrown through the pass is a trick shot and pays more', () => {
    const pay = (trick) => {
      const k = openKitchen(),
        s = k.station('pass', (q) => q.col === 8);
      k.customer('smash');
      const plate = k.dish('smash');
      if (trick) k.S.launch(plate, s.x, s.y + 250, s.x, s.y, k.chef, s);
      else {
        k.standAt(s);
        k.chef.item = plate;
        k.tap('grab');
      }
      k.run(1.5);
      expect(k.count('serve', { trick })).toBe(1);
      return k.g.score;
    };
    expect(pay(true)).toBeGreaterThan(pay(false) * 1.3);
  });
  test('a plate nobody ordered, thrown at the pass, comes back instead of vanishing', () => {
    const k = openKitchen(),
      s = k.station('pass'),
      plate = k.dish('smash');
    k.S.launch(plate, s.x, s.y + 250, s.x, s.y, k.chef, s);
    k.run(3);
    expect([...k.g.items.map((l) => l.item), ...k.g.chefs.map((c) => c.item)]).toContain(plate);
  });
});
