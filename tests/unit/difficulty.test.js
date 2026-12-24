import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';
const on = (difficulty, o) => openKitchen({ difficulty, ...o }),
  TABLE = loadGame().DIFFICULTY,
  others = ['chill', 'max'];

describe('difficulty', () => {
  test('there are four: story below chill, chill is kinder than cook, and max is harsher, in every way', () => {
    expect(Object.keys(TABLE)).toEqual(['story', 'chill', 'cook', 'max']);
    const { story } = TABLE;
    expect(story.noLose).toBe(true);
    expect(story.patience).toBeGreaterThan(TABLE.chill.patience);
    expect(story.win.max).toBeGreaterThan(TABLE.chill.win.max);
    expect(story.boss).toBeLessThan(TABLE.chill.boss);
    expect(story.fire).toBe(0);
    const { chill, cook, max } = TABLE;
    for (const key of ['patience', 'spawn']) {
      expect(chill[key], key).toBeGreaterThan(cook[key]);
      expect(cook[key], key).toBeGreaterThan(max[key]);
    }
    expect(chill.win.max).toBeGreaterThan(cook.win.max);
    for (const stage of ['good', 'perfect', 'max']) expect(cook.win[stage], stage).toBeGreaterThan(max.win[stage]);
    expect([chill.noLose, cook.noLose, max.noLose].map(Boolean)).toEqual([true, false, false]);
    for (const key of ['fire', 'boss']) {
      expect(chill[key], key).toBeLessThan(cook[key]);
      expect(cook[key], key).toBeLessThan(max[key]);
    }
  });
  test('chill is the default, also for nonsense', () => {
    expect(on(undefined).g.difficulty).toBe('chill');
    expect(on('banana').g.difficulty).toBe('chill');
  });
  test.each(others)('%s: customer patience follows the table', (d) => {
    const rush = (x) => TABLE[x].rush || 1; // MAX-061: COOK and MAX customers in world 1 wait less (opened on world 0 here)
    expect(on(d).S.patienceFor('smash') / on('cook').S.patienceFor('smash')).toBeCloseTo((TABLE[d].patience * rush(d)) / rush('cook'), 5);
  });
  test.each(others)('%s: every doneness stage lasts as long as the table says, cooking time does not change', (d) => {
    const time = (dd) => {
        const k = on(dd),
          s = k.cook('grill', 'beef', 0);
        return [1, 1.35, 1.6, 1.78].map((p) => k.until(() => s.item.p >= p));
      },
      mine = time(d),
      cook = time('cook');
    expect(mine[0]).toBeCloseTo(cook[0], 1);
    ['good', 'perfect', 'max'].forEach((stage, i) =>
      expect(mine[i + 1] / cook[i + 1], stage).toBeCloseTo(TABLE[d].win[stage], 1),
    );
  });
  test('chill: fire never spreads and dies out by itself', () => {
    const k = on('chill');
    k.S.ignite(k.station('grill'));
    k.run(12);
    expect(k.count('fire')).toBe(1);
    expect(k.g.stations.some((s) => s.fire > 0)).toBe(false);
  });
  test('max: fire spreads sooner than on cook', () => {
    const first = (d) => {
      const k = on(d);
      k.S.ignite(k.station('grill'));
      return k.until(() => k.count('fire') > 1);
    };
    expect(first('max')).toBeLessThan(first('cook'));
  });
  test.each(others)('%s: boss appetite follows the table', (d) => {
    const hp = (dd) => on(dd, { shift: 2 }).g.boss.hpMax;
    expect(hp(d) / hp('cook')).toBeCloseTo(TABLE[d].boss, 5);
  });
  test.each(others)('%s: score follows the table', (d) => {
    expect(Math.abs(on(d).serve('smash', 'max') / on('cook').serve('smash', 'max') - TABLE[d].score)).toBeLessThan(0.1);
  });
  test('following the arrows takes a beginner from the crate to a served dish', () => {
    const k = openKitchen({ shift: 0, customers: true });
    k.run(2);
    expect(k.MAX.nextStep(5)).toBeNull();
    for (let i = 0; i < 120 && !k.count('serve'); i++) {
      const n = k.MAX.nextStep(0);
      if (!n) {
        k.run(0.5);
        continue;
      }
      expect(n.label).toBeTruthy();
      expect(Number.isFinite(n.x + n.y)).toBe(true);
      if (n.verb === 'wait') {
        k.run(0.3);
        continue;
      }
      k.standAt(n.station);
      if (n.verb === 'chop') k.hold('action').run(0.5).hold('action', false);
      else k.tap('grab');
    }
    expect(k.count('serve')).toBe(1);
  });
  test('asking for a hint never changes the game', () => {
    const k = openKitchen({ customers: true });
    k.run(5);
    const snap = () =>
      JSON.stringify([k.chef.goal, k.g.score, k.g.customers.length, k.g.items.length, k.g.rng === undefined]);
    const before = snap();
    k.MAX.nextStep(0);
    k.MAX.nextStep(1);
    expect(snap()).toBe(before);
  });
});

describe('chill cannot be lost', () => {
  const chill = (o) => on('chill', o);
  test('an ordinary shift is worth at least one star, even when nothing was served; more must still be earned', () => {
    for (const [score, stars] of [
      [0, 1],
      [(g) => g.stars[1], 2],
      [(g) => g.stars[2], 3],
    ]) {
      const k = chill();
      k.g.score = typeof score === 'function' ? score(k.g) : score;
      k.g.timeLeft = 0.1;
      k.run(1);
      expect(k.events('shiftend')[0].stars).toBe(stars);
    }
  });
  test('a customer who waits too long sighs and orders the same again: nobody leaves and the combo lives', () => {
    const k = chill(),
      c = k.customer('smash', { patienceLeft: 0.1 });
    k.g.streak = 4;
    k.run(1);
    expect(c.state).toBe('wait');
    expect(c.recipe).toBe('smash');
    expect(c.patienceLeft).toBeGreaterThan(50);
    expect(k.g.streak).toBe(4);
    expect(k.g.stats).toMatchObject({ lost: 0, sighs: 1 });
    expect(k.events('reorder')[0]).toMatchObject({ uid: c.uid, n: 1 });
    expect(k.count('customer_lost') + k.count('combobreak')).toBe(0);
  });
  test('being quick still pays: no speed tip after a sigh', () => {
    expect(chill().serve('smash', 'good', { sighs: 1 })).toBeLessThan(chill().serve('smash', 'good'));
  });
  test('endless stays open however slow you are', () => {
    const k = chill({ endless: true, customers: true });
    k.run(400);
    expect(k.g.mode).toBe('play');
    expect(k.g.lives).toBe(3);
    expect(k.g.stats.sighs).toBeGreaterThan(3);
  });
  test('a boss has no time-out and no last-seconds alarm; it gets hungrier, and then every bite counts for more', () => {
    const bite = (wait) => {
        const k = chill({ shift: 2, customers: true });
        k.run(wait);
        expect(k.g.mode).toBe('play');
        k.standAt('pass');
        k.chef.stun = 0;
        k.chef.item = k.dish(k.g.customers.find((c) => c.boss).recipe, 'good');
        const price = k.MAX.RECIPES[k.chef.item.dish].price;
        k.tap('grab');
        return [k.events('boss_hit')[0].dmg / price, k];
      },
      [early] = bite(5),
      [late, k] = bite(400);
    expect(late).toBeGreaterThan(early * 2);
    expect(k.count('boss_hungry')).toBeGreaterThan(5);
    expect(k.count('tick')).toBe(0);
    expect(k.g.stats.lost).toBe(0);
    expect(k.g.boss.hp).toBeLessThan(1);
  });
  test('a hit never knocks the food out of your hands', () => {
    const k = chill({ shift: 2 }),
      item = (k.chef.item = k.food('bun'));
    expect(k.S.stunChef(k.chef, 1, 0, 0)).toBe(true);
    expect(k.chef.item).toBe(item);
  });
});

describe('changing difficulty during a shift', () => {
  test('easier starts at once and is fair to everybody already waiting', () => {
    const k = on('cook', { shift: 2 });
    k.run(6);
    k.g.boss.hpLeft = k.g.boss.hpMax * 0.4;
    k.g.boss.hp = 0.4;
    const c = k.customer('smash', { patienceLeft: 10 });
    expect(k.MAX.setDifficulty('chill')).toBe(true);
    expect(k.g.difficulty).toBe('chill');
    expect(c.patienceLeft).toBeCloseTo(17, 5);
    expect(k.g.boss.hpLeft / k.g.boss.hpMax).toBeCloseTo(0.4, 5);
    k.g.timeLeft = 0.5;
    k.run(5);
    expect(k.g.mode, 'the clock no longer ends it').toBe('play');
  });
  test('harder waits for the next shift, so a crown cannot be had by switching at the last second', () => {
    const k = on('chill');
    expect(k.MAX.setDifficulty('max')).toBe(false);
    expect(k.MAX.setDifficulty('chill')).toBe(false);
    expect(k.MAX.setDifficulty('banana')).toBe(false);
    expect(k.g.difficulty).toBe('chill');
  });
  test('TAKE IT EASIER carries on where a boss was lost', () => {
    const k = on('chill', { shift: 2, bossHp: 0.3 });
    expect(k.g.boss.hp).toBeCloseTo(0.3, 5);
    expect(k.g.boss.hpLeft / k.g.boss.hpMax).toBeCloseTo(0.3, 5);
  });
});

// MAX-116: for a player who is here for the story. The proof that it is about a minute is in arrows.test.js.
describe('STORY', () => {
  test('the menu is paced on a one-minute shift (no clock since MAX-144: tests/unit/story-goal.test.js), and there are never more than two orders', () => {
    const k = on('story', { customers: true });
    expect(k.g.duration).toBe(60);
    expect(on('story', { shift: 2 }).g.duration).toBeGreaterThan(60);
    let most = 0;
    for (let i = 0; i < 55; i++) {
      k.run(1);
      most = Math.max(most, k.g.customers.filter((c) => c.state === 'wait' || c.state === 'enter').length);
    }
    expect(most).toBe(2);
  });
  test('only the simple dishes are ordered, and the menu opens in the shorter time', () => {
    const k = on('story', { world: 0, shift: 2 - 1, customers: true }),
      seen = new Set();
    k.MAX.on('customer_in', (d) => seen.add(d.recipe));
    k.run(58);
    for (const id of seen) expect(k.MAX.RECIPES[id].tier, id).toBeLessThanOrEqual(2);
    expect(seen.size).toBeGreaterThan(1);
  });
  test('a full meter goes off by itself: every shift gets its MAX MODE', () => {
    const k = on('story');
    k.g.meter = 1;
    k.run(2);
    expect(k.count('maxstart')).toBe(1);
    const c = on('chill');
    c.g.meter = 1;
    c.run(2);
    expect(c.count('maxstart'), 'only in STORY').toBe(0);
  });
  test('the boss has no legendary dish to wait for', () => {
    const k = on('story', { shift: 2 });
    k.g.boss.hpLeft = k.g.boss.hpMax * 0.3;
    k.g.boss.hp = 0.3;
    k.run(20);
    expect(k.count('boss_legend')).toBe(0);
  });
  test('any mode can step down to STORY mid-shift, and nothing steps down from it', () => {
    expect(on('chill').MAX.setDifficulty('story')).toBe(true);
    expect(on('story').MAX.setDifficulty('chill')).toBe(false);
  });
});
