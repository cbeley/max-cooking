// MAX-061: something at stake in the first minute on COOK and MAX. MAX-083: star goals that know the difficulty and the upgrades.
// STORY and CHILL do not change at all.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';

const idle = (difficulty, world = 0, shift = 0, secs = 90) => {
  const M = loadGame(), lost = [], huffs = [];
  M.on('customer_lost', () => lost.push(M.game.t));
  M.on('impatient', () => huffs.push(M.game.t));
  const g = M.startShift({ world, shift, difficulty, seed: 3 });
  g.mode = 'play';
  for (let i = 0; i < 60 * secs; i++) M.step(1 / 60);
  return { lost, huffs, g };
};

describe('MAX-061: the first minute on COOK and MAX', () => {
  test('standing still on 1-1 COOK: the first customer complains within 40 s and walks out before 80 s', () => {
    const { lost, huffs } = idle('cook');
    expect(huffs[0]).toBeLessThan(40);
    expect(lost[0]).toBeLessThan(80);
  });
  test('MAX is less patient still', () => {
    expect(idle('max').lost[0]).toBeLessThan(idle('cook').lost[0]);
  });
  test('STORY and CHILL: nobody complains, nobody walks out', () => {
    for (const d of ['story', 'chill']) {
      const { lost, huffs } = idle(d);
      expect(lost, d).toEqual([]);
      expect(huffs, d).toEqual([]);
    }
  });
  test('the rush eases off by world 5 and never touches bosses or endless', () => {
    const M = loadGame(),
      p = (o) => (M.startShift({ seed: 3, ...o }), M.sim.patienceFor('smash'));
    const r = (world, shift = 0, more = {}) => p({ difficulty: 'cook', world, shift, ...more }) / (p({ difficulty: 'chill', world, shift, ...more }) / M.DIFFICULTY.chill.patience);
    expect(r(0)).toBeCloseTo(0.55, 5);
    expect(r(4)).toBeCloseTo(1, 5);
    expect(r(0, 2)).toBeCloseTo(1, 5); // a boss shift
    expect(r(0, 1, { endless: true })).toBeCloseTo(1, 5);
  });
});

describe('MAX-083: star goals', () => {
  const goals = (o) => loadGame().startShift({ world: 0, shift: 0, seed: 3, ...o }).stars;
  test('STORY, CHILL and COOK keep the level goals, upgrades or not', () => {
    const M = loadGame(), base = M.STAR_TABLE[0][0][0];
    for (const d of ['story', 'chill', 'cook']) {
      expect(goals({ difficulty: d }), d).toEqual(base);
      expect(goals({ difficulty: d, upgrades: ['zen', 'nerves', 'tipjar'] }), d).toEqual(base);
    }
  });
  test('MAX: the 1st star never moves, the 2nd pays for the x1.5 score, the 3rd asks what an expert MAX run scores', () => {
    const M = loadGame(),
      [a, b, c] = M.STAR_TABLE[0][0][0],
      [x, y, z] = goals({ difficulty: 'max' });
    expect(x).toBe(a);
    expect(y).toBe(Math.round((b * 1.5) / 50) * 50);
    expect(z).toBeGreaterThanOrEqual(c * 1.5 * 2.5);
  });
  test('MAX: each upgrade carried asks 3% more for the 2nd and 3rd star, at most 30%', () => {
    const none = goals({ difficulty: 'max' }),
      ids = Object.keys(loadGame().UPGRADES),
      ten = goals({ difficulty: 'max', upgrades: ids.slice(0, 10) }),
      lots = goals({ difficulty: 'max', upgrades: ids.slice(0, 30) });
    expect(ten[0]).toBe(none[0]);
    expect(ten[2] / none[2]).toBeCloseTo(1.3, 1);
    expect(lots[2]).toBe(ten[2]);
  });
  test('switching down to an easier mode mid-shift brings that mode\'s goals and patience', () => {
    const M = loadGame(),
      g = M.startShift({ world: 0, shift: 0, difficulty: 'max', seed: 3 });
    g.mode = 'play';
    for (let i = 0; i < 60 * 3; i++) M.step(1 / 60);
    const c = g.customers[0], was = c.maxPatience;
    expect(M.setDifficulty('chill')).toBe(true);
    expect(g.stars).toEqual(M.STAR_TABLE[0][0][0]);
    expect(c.maxPatience / was).toBeCloseTo(M.DIFFICULTY.chill.patience / (M.DIFFICULTY.max.patience * 0.55), 5);
  });
});
