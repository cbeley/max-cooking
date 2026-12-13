import { describe, expect, test } from 'vitest';
import { loadGame, makeStorage } from '../helpers/load.mjs';
import { knownBug } from '../helpers/known-bug.mjs';

const KEY = (() => {
    const s = makeStorage();
    loadGame({ storage: s }).save.commit();
    return [...s.data.keys()][0];
  })(),
  VERSION = loadGame().save.VERSION;
const withSave = (save) => {
  const storage = makeStorage({ [KEY]: typeof save === 'string' ? save : JSON.stringify(save) });
  return { MAX: loadGame({ storage }), storage, stored: () => JSON.parse(storage.getItem(KEY)) };
};
const FRESH = JSON.stringify(withSave('null').MAX.save.get('run'));

describe('saving', () => {
  test('progress survives closing and reopening the game', () => {
    const storage = makeStorage(),
      a = loadGame({ storage });
    a.progress.record(0, 0, 2, 1234, 'cook');
    a.progress.addUpgrade('zen');
    a.save.set('difficulty', 'chill');
    a.save.set('players', 2);
    const b = loadGame({ storage });
    expect(b.progress.stars(0, 0)).toBe(2);
    expect(b.progress.best(0, 0)).toBe(1234);
    expect([...b.save.get('run').upgrades]).toEqual(['zen']);
    expect(b.save.get('difficulty')).toBe('chill');
    expect(b.save.get('players')).toBe(2);
  });
  test('the save says which version wrote it', () => {
    const { MAX, stored } = withSave('null');
    MAX.save.commit();
    expect(stored().v).toBe(VERSION);
  });
  test('reset erases progress but keeps the settings', () => {
    const { MAX } = withSave('null');
    MAX.save.get('settings').music = 0.2;
    MAX.progress.record(0, 0, 3, 99, 'cook');
    MAX.save.reset();
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.save.get('settings').music).toBe(0.2);
  });
});

describe('damaged, missing or blocked saves never stop the game', () => {
  const works = (MAX) => {
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.progress.unlocked(0, 0)).toBe(true);
    expect(MAX.save.get('difficulty')).toBe('cook');
    MAX.progress.record(0, 0, 1, 10, 'cook');
    expect(MAX.progress.total()).toBe(1);
    expect(
      MAX.startShift({ seed: 1, difficulty: MAX.save.get('difficulty'), upgrades: MAX.save.get('run').upgrades }).mode,
    ).toBe('play');
  };
  test('no storage at all', () => works(loadGame({ storage: null })));
  test('storage that throws on every use', () => works(loadGame({ storage: makeStorage({}, { blocked: true }) })));
  test('storage that is full', () => works(loadGame({ storage: makeStorage({}, { full: true }) })));
  test.each([
    '',
    'null',
    'undefined',
    '{',
    '[]',
    '42',
    '"hello"',
    'true',
    '{}',
    '{"v":null}',
    '{"v":"x"}',
    '{"v":0}',
    '{"v":-3}',
    '{"v":1}',
    '{"v":1,"stars":null,"run":null,"settings":null,"endless":{}}',
    '{"v":1,"run":{"upgrades":"zen","cleared":[]}}',
    '{"v":1,"players":7,"difficulty":"impossible"}',
    '{"v":1,"stars":[1,2,3],"best":"lots"}',
  ])('save file: %s', (text) => works(withSave(text).MAX));
  test('good parts of a half-damaged save are kept', () => {
    const { MAX } = withSave({
      v: VERSION,
      stars: { '0-0': 3 },
      best: 'broken',
      run: 5,
      endless: [{ score: 50, name: 'MAX', wave: 2 }, null, 'x', { score: null }, { name: 'NO SCORE' }],
    });
    expect(MAX.progress.stars(0, 0)).toBe(3);
    expect(MAX.progress.best(0, 0)).toBe(0);
    expect(JSON.stringify(MAX.save.get('run'))).toBe(FRESH);
    expect(MAX.save.get('endless').filter((e) => e && e.score === 50)).toHaveLength(1);
    expect(MAX.save.get('endless').every((e) => typeof e === 'object' && e)).toBe(true);
  });
  test('a field added in a later build gets its default in an older save of the same version', () => {
    const { MAX } = withSave({ v: VERSION, stars: { '0-0': 1 } });
    expect(typeof MAX.save.get('totals').serves).toBe('number');
    expect(MAX.save.get('settings').sfx).toBeGreaterThan(0);
  });
  knownBug('MAX-050', 'nonsense numbers inside a save do not poison totals', () => {
    const { MAX } = withSave({ v: VERSION, stars: { '0-0': 'three', '0-1': 2 } });
    expect(MAX.progress.total()).toBe(2);
  });
  knownBug('MAX-051', 'nonsense boss losses do not make a boss impossible', () => {
    const { MAX } = withSave({ v: VERSION, bossLosses: { 0: 'many' } });
    const g = MAX.startShift({ shift: 2, seed: 1, bossLosses: MAX.progress.bossLosses(0) });
    expect(g.boss.hpMax).toBeGreaterThan(0);
  });
  knownBug('MAX-049', 'a save from a newer build is not overwritten by playing an older build', () => {
    const newer = { v: VERSION + 1, stars: { '0-0': 3 }, somethingNew: 1 },
      { MAX, storage } = withSave(newer);
    MAX.progress.record(0, 0, 1, 10, 'cook');
    expect([...storage.data.values()].some((t) => JSON.parse(t).somethingNew === 1)).toBe(true);
  });
});

describe('progression', () => {
  const P = () => loadGame().progress;
  test('shifts open one after the other, and beating a boss opens the next world', () => {
    const p = P();
    expect([p.unlocked(0, 0), p.unlocked(0, 1), p.unlocked(1, 0)]).toEqual([true, false, false]);
    p.record(0, 0, 1, 1, 'cook');
    expect(p.unlocked(0, 1)).toBe(true);
    p.record(0, 2, 0, 1, 'cook');
    expect(p.unlocked(1, 0)).toBe(false);
    expect(p.endlessUnlocked()).toBe(false);
    p.record(0, 2, 1, 1, 'cook');
    expect(p.unlocked(1, 0)).toBe(true);
    expect(p.endlessUnlocked()).toBe(true);
  });
  test('"continue" goes to the first shift without a star', () => {
    const p = P();
    expect(p.next()).toMatchObject({ world: 0, shift: 0 });
    p.record(0, 0, 3, 1, 'cook');
    expect(p.next()).toMatchObject({ world: 0, shift: 1 });
  });
  test('a worse second try never takes stars or the best score away', () => {
    const p = P();
    expect(p.record(0, 0, 3, 900, 'cook').newBest).toBe(true);
    expect(p.record(0, 0, 1, 100, 'cook').newBest).toBe(false);
    expect(p.stars(0, 0)).toBe(3);
    expect(p.best(0, 0)).toBe(900);
  });
  test('an upgrade for the first clear in a run, none for a repeat or a fail, and again in a new run', () => {
    const p = P();
    expect(p.record(0, 0, 0, 5, 'cook').draft).toBe(false);
    expect(p.record(0, 0, 1, 5, 'cook').draft).toBe(true);
    expect(p.record(0, 0, 3, 5, 'cook').draft).toBe(false);
    p.newRun();
    expect(p.record(0, 0, 1, 5, 'cook').draft).toBe(true);
  });
  test('boss losses add up and a win clears them', () => {
    const p = P();
    p.record(0, 2, 0, 1, 'cook');
    p.record(0, 2, 0, 1, 'cook');
    expect(p.bossLosses(0)).toBe(2);
    p.record(0, 2, 1, 1, 'cook');
    expect(p.bossLosses(0)).toBe(0);
  });
  test('a crown needs three stars on MAX difficulty', () => {
    const p = P();
    p.record(0, 0, 3, 1, 'cook');
    p.record(0, 1, 2, 1, 'max');
    expect(p.crownCount()).toBe(0);
    p.record(0, 1, 3, 1, 'max');
    expect(p.crown(0, 1)).toBe(true);
    expect(p.crownCount()).toBe(1);
  });
  test('the cookbook fills on the first serve; its secret fact needs an ALL-MAX plate', () => {
    const p = P();
    expect(p.served('smash', 'good', false)).toMatchObject({ recipe: true, fact: false });
    expect(p.served('smash', 'max', true)).toMatchObject({ recipe: false, fact: true });
    expect(p.served('smash', 'max', true)).toMatchObject({ recipe: false, fact: false });
  });
  test('the endless wall keeps the ten best, best first', () => {
    const M = loadGame();
    for (let i = 0; i < 14; i++) M.progress.addEndless({ name: 'AAA', score: (i * 37) % 100, wave: 1, players: 1 });
    const s = M.save.get('endless').map((e) => e.score);
    expect(s).toHaveLength(10);
    expect(s).toEqual([...s].sort((a, b) => b - a));
    expect(M.progress.endlessRank(1e6)).toBe(0);
    expect(M.progress.endlessRank(-1)).toBe(-1);
  });
});
