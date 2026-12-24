// MAX-038: CHILL's ORDERS WAIT. Orders never run out (no draining bars, no sighs), the speed tip still counts the time waited,
// and the switch does nothing on any other difficulty or in an endless kitchen. MAX-150: toppers for full stamp cards.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';
import { openKitchen } from '../helpers/kitchen.mjs';

const run = (opts, secs = 90) => {
  const M = loadGame(),
    sighs = [];
  M.on('reorder', (d) => sighs.push(d));
  const g = M.startShift({ world: 0, shift: 0, seed: 11, ...opts });
  g.mode = 'play'; g.frozen = false;
  let low = 1;
  for (let i = 0; i < 60 * secs && g.mode === 'play'; i++) {
    M.step(1 / 60);
    for (const c of g.customers) if (c.state === 'wait') low = Math.min(low, c.patience);
  }
  return { M, g, sighs, low };
};

describe('ORDERS WAIT (CHILL)', () => {
  test('on CHILL nobody serving: patience stays full, nobody sighs, the clock still runs', () => {
    const { g, sighs, low } = run({ difficulty: 'chill', calm: true });
    expect(g.customers.filter((c) => c.state === 'wait').length).toBeGreaterThan(0);
    expect(low).toBe(1);
    expect(sighs).toEqual([]);
    expect(g.timeLeft).toBeLessThan(40);
    expect(g.customers.some((c) => c.waited > 30)).toBe(true);
  });
  test('switched off, CHILL is as before: patience runs down, and a customer who runs out sighs', () => {
    const { M, g, low } = run({ difficulty: 'chill' });
    expect(low).toBeLessThan(0.9);
    const c = g.customers.find((q) => q.state === 'wait'), sighs = [];
    M.on('reorder', (d) => sighs.push(d));
    c.patienceLeft = 0.01;
    M.step(1 / 60);
    expect(sighs.length).toBe(1);
  });
  test('switched on, a customer at the very end of their patience never sighs', () => {
    const { M, g } = run({ difficulty: 'chill', calm: true }, 20);
    const c = g.customers.find((q) => q.state === 'wait'), sighs = [];
    M.on('reorder', (d) => sighs.push(d));
    c.patienceLeft = 0.01;
    for (let i = 0; i < 600; i++) M.step(1 / 60);
    expect(sighs).toEqual([]);
  });
  test('it acts on CHILL only: COOK and an endless kitchen ignore it', () => {
    expect(run({ difficulty: 'cook', calm: true }, 40).low).toBeLessThan(0.9);
    expect(run({ difficulty: 'chill', calm: true, endless: true, shift: 1 }, 40).low).toBeLessThan(0.9);
  });
  test('the speed tip still pays for speed: served at once pays as before, served after the whole wait pays no tip', () => {
    const fresh = openKitchen({ difficulty: 'chill' }).serve('smash', 'good');
    const k = openKitchen({ difficulty: 'chill', calm: true });
    expect(k.serve('smash', 'good', { waited: 0 })).toBe(fresh);
    const late = openKitchen({ difficulty: 'chill', calm: true }).serve('smash', 'good', { waited: 1e6 });
    expect(late).toBeLessThan(fresh);
    expect(late).toBe(openKitchen({ difficulty: 'chill' }).serve('smash', 'good', { sighs: 1 })); // the same as somebody who sighed: no tip
  });
  test('the pause menu switch reaches the shift being played', () => {
    const { M, g } = run({ difficulty: 'chill' }, 1);
    M.setCalm(true);
    expect(g.calm).toBe(true);
    M.setCalm(false);
    expect(g.calm).toBe(false);
  });
});

describe('TOPPERS (MAX-150)', () => {
  test('one topper per full card of 7 stamps, any days; only an earned one can be worn', () => {
    const M = loadGame(),
      O = M.oneMore,
      P = M.progress;
    expect(O.TOPPERS.map((t) => t.id)).toEqual(['cherry', 'candle', 'star', 'propeller']);
    expect(O.earned()).toBe(0);
    P.setWear('cherry');
    expect(O.worn(), 'not earned yet').toBe('');
    for (let i = 0; i < 14; i++) P.recordDaily(M.daily.key(new Date(2027, 0, 1 + i * 3)), 5, 1, 'chill'); // every third day: gaps are fine
    expect(O.earned()).toBe(2);
    P.setWear('candle');
    expect(O.worn()).toBe('candle');
    P.setWear('star');
    expect(O.worn()).toBe('');
    for (let i = 0; i < 40; i++) P.recordDaily(M.daily.key(new Date(2028, 0, 1 + i)), 5, 1, 'chill');
    expect(O.earned(), 'never more than there are').toBe(4);
  });
  test('a version 4 save gains no topper and ORDERS WAIT off; the rest is kept', () => {
    const M = loadGame();
    const r = M.save.evaluate(JSON.stringify({ version: 4, epoch: M.save.EPOCH, daily: { days: {}, stamps: 9 }, settings: { music: 0.3 } }));
    expect(r.status).toBe('migrated');
    expect(r.data.daily).toEqual({ days: {}, stamps: 9, wear: '' });
    expect(r.data.settings.calm).toBe(false);
    expect(r.data.settings.music).toBe(0.3);
    const bad = M.save.evaluate(JSON.stringify({ version: 5, epoch: M.save.EPOCH, daily: { wear: '<script>' }, settings: { calm: 'yes' } }));
    expect(bad.data.daily.wear).toBe('');
    expect(bad.data.settings.calm).toBe(false);
  });
});
