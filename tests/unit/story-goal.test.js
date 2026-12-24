// MAX-144: on STORY there is no clock. A shift ends a beat after its 3rd dish is served; stars come from how the dishes were cooked.
// The rules are src/sim/goal.js and the STORY branches of src/sim/sim.js and boss.js. CHILL, COOK and MAX are untouched (tools/golden.mjs).
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';

const story = (o) => openKitchen({ difficulty: 'story', ...o });
const live = (g) => g.customers.filter((c) => c.state === 'wait' || c.state === 'enter');

describe('STORY: serve 3 dishes', () => {
  test('stars from the dishes: any three = 1, none burnt = 2, a PERFECT or MAX among them = 3', () => {
    const { dishGoal: D } = loadGame(),
      d = (q, burnt = false) => ({ q, burnt });
    expect(D.N).toBe(3);
    expect(D.stars([d('max'), d('max')])).toBe(0);
    expect(D.stars([d('good'), d('good'), d('good')])).toBe(2);
    expect(D.stars([d('good'), d('perfect'), d('good')])).toBe(3);
    expect(D.stars([d('good'), d('good'), d('max')])).toBe(3);
    expect(D.stars([d('max'), d('max'), d('good', true)])).toBe(1);
    expect(D.LABELS).toHaveLength(3);
    expect([1, 0.67, 0.5, 0.2, 0.05].map(D.bossNeed)).toEqual([3, 3, 2, 1, 1]);
  });

  test('no clock: time stands still, no last-seconds ticks, and nothing ends the shift but the dishes', () => {
    const k = story();
    expect(k.g.dishGoal).toBe(3);
    expect(k.S.noClock()).toBe(true);
    k.run(200);
    expect(k.g.mode).toBe('play');
    expect(k.g.timeLeft).toBe(k.g.duration);
    expect(k.count('tick')).toBe(0);
  });

  test('the shift ends a beat after the 3rd dish, with the usual results and stars from the cooking', () => {
    const k = story();
    k.serve('smash', 'good');
    k.serve('smash', 'good');
    expect(k.g.dishes).toHaveLength(2);
    k.serve('smash', 'good');
    expect(k.g.mode, 'the last dish gets its cheer first').toBe('play');
    k.run(1);
    expect(k.g.mode).toBe('results');
    const end = k.events('shiftend')[0];
    expect(end.stars).toBe(2);
    expect(end.stats.served).toBe(3);
    const p = story();
    for (const q of ['good', 'perfect', 'good']) p.serve('smash', q);
    p.run(1);
    expect(p.events('shiftend')[0].stars).toBe(3);
  });

  test('a shift that is ended without its dishes (quit, or lost on purpose) has no stars', () => {
    const k = story();
    k.serve('smash', 'max');
    k.S.endShift();
    expect(k.events('shiftend')[0].stars).toBe(0);
  });

  test('customers wait for ever: no patience lost, no sighs, the full speed tip', () => {
    const k = story({ customers: true });
    k.run(5);
    const c = live(k.g)[0];
    k.run(240);
    expect(c.patienceLeft).toBe(c.maxPatience);
    expect(k.g.stats.sighs + k.g.stats.lost).toBe(0);
    expect(k.count('reorder')).toBe(0);
  });

  test('nothing catches fire: food left on the stove only chars', () => {
    const k = story(),
      s = k.cook('grill', 'beef', 1.7);
    k.run(40);
    expect(s.item.burnt).toBe(true);
    expect(k.count('burnt')).toBe(1);
    expect(k.count('fire')).toBe(0);
    expect(k.g.stations.some((q) => q.fire > 0)).toBe(false);
    k.S.ignite(s);
    expect(s.fire).toBe(0);
  });

  test('two orders come at once, and never more than the shift still needs', () => {
    const k = story({ customers: true });
    k.run(4);
    expect(live(k.g)).toHaveLength(2);
    k.g.dishes.push({ q: 'good' }, { q: 'good' }); // two already out: only one more order may stand
    k.g.customers.length = 0;
    k.run(6);
    expect(live(k.g)).toHaveLength(1);
  });

  test('a free spot on the board fills at once', () => {
    const k = story({ customers: true });
    k.run(4);
    const was = k.count('customer_in'),
      c = live(k.g)[0];
    k.standAt('pass');
    k.chef.item = k.dish(c.recipe, 'good');
    k.tap('grab');
    k.run(0.5);
    expect(k.count('customer_in')).toBe(was + 1);
  });

  test('the menu still opens up: once the first dish is out, a new dish joins and is the very next order', () => {
    const k = story({ world: 0, shift: 1, customers: true }),
      late = k.g.level.recipes.filter((id, i) => k.g.level.unlock[i] > 0 && k.MAX.RECIPES[id].tier <= 2);
    expect(late.length).toBeGreaterThan(0);
    k.run(3);
    const c = live(k.g)[0];
    k.standAt('pass');
    k.chef.item = k.dish(c.recipe, 'good');
    k.tap('grab');
    k.run(3);
    const fresh = k.events('newrecipe').map((e) => e.recipe);
    expect(fresh.some((id) => late.includes(id))).toBe(true);
    expect(fresh).toContain(k.events('customer_in').at(-1).recipe);
  });

  test('a forgiving tap (MAX-145): beside the stove but facing away, the plate still picks up the food instead of landing on the floor', () => {
    const k = story(),
      ch = k.chef,
      SIDES = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    let s = null,
      spot = null;
    for (const g of k.g.stations.filter((q) => q.type === 'grill'))
      for (const d of SIDES.filter(([dx, dy]) => !k.S.isSolid(g.col + dx, g.row + dy))) {
        if (spot) break;
        Object.assign(ch, { x: g.x + d[0] * 68, y: g.y + d[1] * 68, fx: d[0], fy: d[1], vx: 0, vy: 0, item: k.S.newPlate(), target: null });
        k.run(0.2);
        if (!ch.target) [s, spot] = [g, d];
      }
    expect(spot, 'a spot beside a grill facing away from everything').toBeTruthy();
    s.item = k.food('beef', 'grill', 'max');
    s.item.cooker = 'grill';
    k.tap('grab');
    expect(ch.item.kind).toBe('plate');
    expect(ch.item.parts.map(k.S.key)).toEqual(['beef.grill']);
    expect(k.g.items.length, 'nothing on the floor').toBe(0);
    const c = openKitchen({ difficulty: 'cook' }),
      t = c.g.stations.find((q) => q.col === s.col && q.row === s.row);
    t.item = c.food('beef', 'grill', 'max');
    t.item.cooker = 'grill';
    Object.assign(c.chef, { x: t.x + spot[0] * 68, y: t.y + spot[1] * 68, fx: spot[0], fy: spot[1], vx: 0, vy: 0, item: c.S.newPlate(), target: null });
    c.run(0.2);
    c.tap('grab');
    expect(c.chef.item, 'COOK: the plate goes down where you face, as always').toBe(null);
  });

  test('when two dishes join the menu at once, the smaller one is the next order (MAX-145)', () => {
    const k = story({ world: 4, shift: 1, customers: true });
    k.run(3);
    const c = live(k.g)[0];
    k.standAt('pass');
    k.chef.item = k.dish(c.recipe, 'good');
    k.tap('grab');
    k.run(3);
    const fresh = k.events('newrecipe').map((e) => e.recipe),
      next = k.events('customer_in').at(-1).recipe,
      size = (id) => k.MAX.RECIPES[id].parts.length;
    expect(fresh.length).toBeGreaterThan(1);
    expect(size(next)).toBe(Math.min(...fresh.map(size)));
  });

  test('a cooker runs faster on STORY, and only there', () => {
    const time = (difficulty) => {
      const k = openKitchen({ difficulty }),
        s = k.cook('grill', 'beef', 0);
      return k.until(() => s.item.p >= 1, 20);
    };
    expect(time('story')).toBeCloseTo(time('chill') / loadGame().DIFFICULTY.story.story.cook, 1);
  });
});

describe('STORY bosses: three of their dishes, then the finishing move', () => {
  test('each dish fills a third of the appetite, the third one wins, stars from the cooking', () => {
    const k = story({ shift: 2 });
    k.run(2);
    const b = k.g.boss,
      wants = () => k.g.customers.filter((c) => c.boss);
    expect(k.g.dishGoal).toBe(3);
    for (let i = 0; i < 3; i++) {
      k.until(() => wants().length > 0, 5, 'an order from the boss');
      expect(wants().length).toBeLessThanOrEqual(2);
      for (const c of wants()) expect(k.MAX.RECIPES[c.recipe].legendary, c.recipe).toBeFalsy(); // its usual dishes (MAX-145: the richer ones are back), never the legendary one
      k.standAt('pass');
      k.chef.item = k.dish(wants()[0].recipe, i ? 'good' : 'perfect');
      k.tap('grab');
      expect(b.hp).toBeCloseTo(i < 2 ? 1 - (i + 1) / 3 : 0, 5);
    }
    expect(b.state).toBe('defeat');
    expect(k.count('boss_defeat')).toBe(1);
    k.run(3);
    const end = k.events('shiftend')[0];
    expect(end.boss).toBe(true);
    expect(end.stars).toBe(3);
  });

  test('the boss attacks still come, but never start a fire', () => {
    const k = story({ world: 2, shift: 2 });
    k.run(150);
    expect(k.count('boss_attack')).toBeGreaterThan(3);
    expect(k.count('fire')).toBe(0);
  });
});

describe('STORY: switching and the other modes', () => {
  test('stepping down to STORY mid-shift stops the clock and asks for 3 more dishes', () => {
    const k = openKitchen({ difficulty: 'chill' });
    k.serve('smash', 'good');
    k.run(10);
    const left = k.g.timeLeft;
    expect(k.g.dishGoal).toBe(0);
    expect(k.MAX.setDifficulty('story')).toBe(true);
    expect(k.g.dishGoal).toBe(3);
    expect(k.g.dishes).toHaveLength(0);
    k.run(20);
    expect(k.g.timeLeft).toBe(left);
  });

  test.each(['chill', 'cook', 'max'])('%s keeps its clock, its fires and its score stars', (difficulty) => {
    const k = openKitchen({ difficulty });
    expect(k.g.dishGoal).toBe(0);
    expect(k.S.noClock()).toBe(false);
    k.run(5);
    expect(k.g.timeLeft).toBeLessThan(k.g.duration - 4);
    for (let i = 0; i < 3; i++) k.serve('smash', 'good');
    k.run(2);
    expect(k.g.mode).toBe('play');
  });

  test('endless on STORY keeps its waves', () => {
    const k = story({ endless: true });
    expect(k.g.dishGoal).toBe(0);
  });
});
