import { describe, expect, test } from 'vitest';
import { openKitchen, FRAME } from '../helpers/kitchen.mjs';

const STAGES = ['good', 'perfect', 'max', 'burnt'];

describe('cooking', () => {
  test('food on the heat goes good, perfect, MAX, then burns and catches fire, in that order', () => {
    const k = openKitchen(),
      s = k.standAt('grill');
    k.chef.item = k.food('beef');
    k.tap('grab');
    k.run(25);
    expect(k.events('cookstage').map((e) => e.stage)).toEqual(['good', 'perfect', 'max']);
    expect(k.count('burnt')).toBe(1);
    expect(k.count('fire', { x: s.x, y: s.y })).toBe(1);
    expect(s.item.burnt).toBe(true);
  });

  test('the doneness windows are the ones in the design: 1, 1.35, 1.6 and 1.78', () => {
    const k = openKitchen(),
      { WIN } = k.S;
    expect([WIN.good, WIN.perfect, WIN.max, WIN.burn]).toEqual([1, 1.35, 1.6, 1.78]);
  });

  test.each([
    ['raw', 0.5, null],
    ['good', 1.02, 'good'],
    ['good', 1.33, 'good'],
    ['perfect', 1.37, 'perfect'],
    ['perfect', 1.58, 'perfect'],
    ['max', 1.62, 'max'],
    ['max', 1.76, 'max'],
  ])('food pulled while %s (progress %f) has that quality', (_, p, quality) => {
    const k = openKitchen(),
      s = k.standAt('grill');
    s.item = k.food('beef');
    Object.assign(s.item, { cooker: 'grill', p });
    k.run(FRAME);
    k.tap('grab');
    expect(k.chef.item.q).toBe(quality);
    expect(k.count('pull')).toBe(quality ? 1 : 0);
  });

  test('later windows are shorter, so greed is a real risk', () => {
    const k = openKitchen(),
      s = k.cook('grill', 'beef', 0.99),
      time = {};
    for (const stage of STAGES) {
      k.until(() => s.stage === stage);
      time[stage] = k.g.t;
    }
    expect(time.perfect - time.good).toBeGreaterThan(time.max - time.perfect);
    expect(time.max - time.perfect).toBeGreaterThan(time.burnt - time.max);
    expect(time.burnt - time.max).toBeGreaterThan(0.5);
  });

  test('food pulled a hair too early still counts as good', () => {
    const k = openKitchen(),
      s = k.standAt('grill');
    s.item = k.food('beef');
    Object.assign(s.item, { cooker: 'grill', p: 0.95 });
    k.tap('grab');
    expect(k.chef.item).toMatchObject({ q: 'good', state: 'grill' });
  });

  test('food taken off the heat stops cooking', () => {
    const k = openKitchen(),
      s = k.standAt('grill');
    s.item = k.food('beef');
    Object.assign(s.item, { cooker: 'grill', p: 1.45 });
    k.run(FRAME);
    k.tap('grab');
    const p = k.chef.item.p;
    k.run(10);
    expect(k.chef.item.p).toBe(p);
    expect(k.chef.item.q).toBe('perfect');
    expect(s.item).toBeNull();
  });

  test('half-cooked food can go back in the same cooker, finished food cannot', () => {
    const k = openKitchen(),
      s = k.station('grill'),
      half = k.food('beef');
    Object.assign(half, { cooker: 'grill', p: 0.5 });
    expect(k.S.accepts(s, half)).toBe('cook');
    expect(k.S.accepts(s, k.food('beef', 'grill', 'good'))).toBeNull();
    expect(k.S.accepts(k.station('fryer'), half)).toBeNull();
  });

  test('every cooker finishes food, in the time it promises', () => {
    const seen = new Set(),
      all = openKitchen().S.COOKERS;
    for (let world = 0; world < 5; world++)
      for (let shift = 0; shift < 3; shift++) {
        const k = openKitchen({ world, shift });
        k.g.level.gimmick = null;
        k.g.boss = null;
        for (const key of k.g.level.states) {
          const [ing, ...steps] = key.split('.'),
            type = steps.pop();
          if (!k.S.COOKERS[type] || seen.has(type)) continue;
          seen.add(type);
          const s = k.cook(type, ing, 0, steps.join('.') || 'raw'),
            t = k.until(() => s.item.p >= 1);
          expect(Math.abs(t - k.S.COOKERS[type])).toBeLessThan(0.1);
          expect(s.item.state).toBe([...steps, type].join('.'));
        }
      }
    expect([...seen].sort()).toEqual(Object.keys(all).sort());
  });
});

describe('illegal steps are refused and nothing is lost', () => {
  test.each([
    ['a raw potato in the fryer (it must be chopped first)', 'fryer', (k) => k.food('potato')],
    ['a bun on the grill', 'grill', (k) => k.food('bun')],
    ['burnt beef back on the grill', 'grill', (k) => Object.assign(k.food('beef', 'grill', 'good'), { burnt: true })],
    [
      'an unfinished plate at the pass',
      'pass',
      (k) => {
        const p = k.S.newPlate();
        k.S.addToPlate(p, k.food('bun'), 0, 0);
        return p;
      },
    ],
    ['loose food at the pass', 'pass', (k) => k.food('bun')],
    ['raw beef on a new plate', 'plates', (k) => k.food('beef')],
  ])('%s', (_, type, make) => {
    const k = openKitchen(),
      s = k.standAt(type),
      item = (k.chef.item = make(k));
    k.tap('grab');
    expect(k.chef.item).toBe(item);
    expect(k.count('deny')).toBe(1);
    expect(s.item).toBeFalsy();
  });

  test('two things cannot share one cooker', () => {
    const k = openKitchen(),
      s = k.standAt('grill'),
      first = (s.item = k.food('beef'));
    first.cooker = 'grill';
    const second = (k.chef.item = k.food('beef'));
    k.tap('grab');
    expect(k.chef.item).toBe(second);
    expect(s.item).toBe(first);
  });
  test('food can only go back into its own crate, and only untouched', () => {
    const k = openKitchen(),
      crate = k.station('crate', 'potato');
    expect(k.S.accepts(crate, k.food('potato'))).toBe('return');
    expect(k.S.accepts(crate, k.food('potato', 'chopped'))).toBeNull();
    expect(k.S.accepts(crate, k.food('bun'))).toBeNull();
  });
  test('the extinguisher cannot be cooked, plated, served or binned', () => {
    const k = openKitchen(),
      ext = { uid: 1, kind: 'ext' };
    for (const type of ['grill', 'fryer', 'plates', 'pass', 'trash', 'crate', 'board'])
      expect(k.S.accepts(k.station(type), ext), type).toBeNull();
  });
});

describe('chopping', () => {
  const chopUntilDone = (k, board, press) =>
    k.until(
      () => {
        press();
        return board.item.state === 'chopped';
      },
      8,
      'the chop to finish',
    );
  test('holding ACTION chops in a couple of seconds', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('potato');
    k.hold('action');
    const t = chopUntilDone(k, b, () => {});
    expect(t).toBeGreaterThan(1);
    expect(t).toBeLessThan(3);
    expect(k.count('chopdone')).toBe(1);
  });
  test('tapping on the beat lands crits and is faster than holding', () => {
    const a = openKitchen(),
      ab = a.standAt('board');
    ab.item = a.food('potato');
    a.hold('action');
    const hold = chopUntilDone(a, ab, () => {});
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('potato');
    const beat = chopUntilDone(k, b, () => k.hold('action', k.S.beatPhase() < 0.1));
    expect(beat).toBeLessThan(hold);
    expect(b.item.crits).toBeGreaterThanOrEqual(2);
  });
  test('mashing as fast as possible is not better than the beat', () => {
    const time = (press) => {
      const k = openKitchen(),
        b = k.standAt('board');
      b.item = k.food('potato');
      let n = 0;
      return chopUntilDone(k, b, () => k.hold('action', press(k, n++)));
    };
    expect(time((k, n) => n % 2 === 0)).toBeGreaterThanOrEqual(time((k) => k.S.beatPhase() < 0.1));
  });
  test('progress is kept when you walk away', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('potato');
    k.hold('action').run(0.7).hold('action', false);
    const done = b.item.chop;
    expect(done).toBeGreaterThan(0);
    k.standFree();
    k.run(3);
    expect(b.item.chop).toBe(done);
  });
  test('THE PHANTOM KNIFE (MAX-121): the knife stops when the chef walks away, and the half-chopped food waits', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('potato');
    expect(k.S.boardBusy(b), 'food alone on a board is not chopping').toBe(false);
    k.hold('action').run(0.5);
    expect(k.S.boardBusy(b), 'chopping').toBe(true);
    k.hold('action', false);
    k.standFree();
    k.run(0.4);
    const chops = k.count('chop'),
      done = b.item.chop;
    expect(k.S.boardBusy(b), 'nobody is there').toBe(false);
    k.run(2);
    expect([k.count('chop'), b.item.chop], 'no chop sound, no progress').toEqual([chops, done]);
    expect(done).toBeGreaterThan(0);
    // chopped food, plates and empty boards never move the knife either
    b.item.state = 'chopped';
    expect(k.S.boardBusy(b)).toBe(false);
  });
  test('a Robo-Chop board moves its knife because it really is chopping', () => {
    const k = openKitchen(),
      b = k.station('board');
    b.item = k.food('potato');
    k.g.mods.autoChop = 0.15;
    k.run(0.5);
    expect(k.S.boardBusy(b)).toBe(true);
    expect(b.item.chop).toBeGreaterThan(0);
  });
  test('food that needs no chopping is left alone', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('bun');
    k.hold('action').run(3);
    expect(b.item.state).toBe('raw');
    expect(k.count('chop')).toBe(0);
  });
  test('pressing ACTION with raw food in hand sets it on the board and starts chopping', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    k.chef.item = k.food('potato');
    k.hold('action').run(3);
    expect(k.chef.item).toBeNull();
    expect(b.item.state).toBe('chopped');
  });
  test('a burnt potato cannot be chopped', () => {
    const k = openKitchen();
    expect(k.S.choppable(Object.assign(k.food('potato'), { burnt: true }))).toBe(false);
  });
});
