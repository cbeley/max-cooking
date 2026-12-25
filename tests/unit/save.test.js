import { describe, expect, test } from 'vitest';
import { loadGame, makeStorage } from '../helpers/load.mjs';

const KEY = 'max-cooking-save', BAK = 'max-cooking-save.bak';
const { VERSION, EPOCH, NOTICE, MIGRATE } = loadGame().save;
const stamp = (o = {}) => ({ version: VERSION, epoch: EPOCH, ...o });
const withSave = (save, opts) => {
  const storage = makeStorage(save === undefined ? {} : { [KEY]: typeof save === 'string' ? save : JSON.stringify(save) }, opts);
  return { MAX: loadGame({ storage }), storage, stored: () => JSON.parse(storage.getItem(KEY)), backup: () => storage.getItem(BAK) };
};
const FRESH = JSON.stringify(withSave().MAX.save.get('run'));
/** "Another build of the game" over the same storage: another version, epoch and migrations. */
const build = (storage, o) => loadGame().save.make(() => storage, o);

describe('saving', () => {
  test('progress survives closing and reopening the game', () => {
    const storage = makeStorage(),
      a = loadGame({ storage });
    a.progress.record(0, 0, 2, 1234, 'cook');
    a.progress.addUpgrade('zen');
    a.save.set('difficulty', 'max');
    a.save.set('players', 2);
    const b = loadGame({ storage });
    expect(b.progress.stars(0, 0)).toBe(2);
    expect(b.progress.best(0, 0)).toBe(1234);
    expect([...b.save.get('run').upgrades]).toEqual(['zen']);
    expect(b.save.get('difficulty')).toBe('max');
    expect(b.save.get('players')).toBe(2);
    expect(b.save.notice).toBe(null);
  });
  test('a fresh game has the new defaults', () => {
    const { MAX } = withSave();
    expect(MAX.save.notice).toBe(null);
    expect(MAX.save.get('difficulty')).toBe('story');
    expect(MAX.save.get('settings')).toMatchObject({ arrows: true, barks: true, mute: false });
    expect(MAX.save.get('story')).toEqual({ seen: {}, met: {}, picks: {}, found: {}, endings: {}, cook: {}, duels: {} });
    expect(EPOCH).toBe(2);
  });
  test('the save says which version and epoch wrote it', () => {
    const { MAX, stored } = withSave();
    MAX.save.commit();
    expect(stored()).toMatchObject({ version: VERSION, epoch: EPOCH });
  });
  test('reset erases progress but keeps the settings, and sets the old save aside', () => {
    const { MAX, backup, stored } = withSave();
    MAX.save.get('settings').music = 0.2;
    MAX.progress.record(0, 0, 3, 99, 'cook');
    const before = JSON.stringify(stored());
    MAX.save.reset();
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.save.get('settings').music).toBe(0.2);
    expect(stored().stars).toEqual({});
    expect(backup()).toBe(before);
  });
});

// The shape of a fresh save, one line per field. Changing a fresh save without raising VERSION fails here.
const shapeOf = (v, path = '', out = []) => {
  if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length) for (const k of Object.keys(v).sort()) shapeOf(v[k], path + '.' + k, out);
  else out.push(path + ':' + (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v));
  return out;
};
const SHAPES = {
  1: 'version:number|epoch:number|settings.arrows:boolean|settings.barks:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|best:object|crowns:object|difficulty:string|players:number|cook:object|facts:object|run.cleared:object|run.upgrades:array|bossLosses:object|endless:array|learned:object|totals.maxes:number|totals.serves:number|totals.shifts:number|story.met:object|story.seen:object',
  2: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.met:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|version:number', // MAX-082: the Regulars
  3: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.cook:object|story.duels:object|story.endings:object|story.found:object|story.met:object|story.picks:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|version:number', // MAX-123: choices have consequences
  4: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|daily.days:object|daily.stamps:number|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.cook:object|story.duels:object|story.endings:object|story.found:object|story.met:object|story.picks:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|version:number', // MAX-048: TODAY'S SPECIAL
  5: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|daily.days:object|daily.stamps:number|daily.wear:string|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.calm:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.cook:object|story.duels:object|story.endings:object|story.found:object|story.met:object|story.picks:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|version:number', // MAX-150 toppers, MAX-038 ORDERS WAIT
  6: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|daily.days:object|daily.stamps:number|daily.wear:string|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.calm:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.cook:object|story.duels:object|story.endings:object|story.found:object|story.met:object|story.picks:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|trophies.got:object|trophies.met:object|trophies.seen:number|version:number', // MAX-029: TROPHIES
  7: 'best:object|bonds.found:object|bonds.looks:object|bonds.opened:object|bonds.pts:object|bonds.seat:string|bonds.title:string|bossLosses:object|cook:object|crowns:object|daily.days:object|daily.stamps:number|daily.wear:string|difficulty:string|endless:array|epoch:number|facts:object|learned:object|players:number|run.cleared:object|run.upgrades:array|settings.arrows:boolean|settings.barks:boolean|settings.calm:boolean|settings.music:number|settings.mute:boolean|settings.reduced:null|settings.sfx:number|settings.shake:number|stars:object|story.cook:object|story.duels:object|story.endings:object|story.found:object|story.met:object|story.picks:object|story.seen:object|totals.maxes:number|totals.serves:number|totals.shifts:number|trophies.got:object|trophies.met:object|trophies.seen:number|version:number|swoon.judged:number|swoon.pick:object|swoon.seen:object', // MAX-177: FULL HEART scenes
};
const norm = (t) => t.split('|').map((x) => x.replace(/^\./, '')).sort().join('|');
describe('the shape of the save is versioned (docs/SAVES.md)', () => {
  test('a fresh save has exactly the recorded shape of its version', () => {
    const now = shapeOf(JSON.parse(JSON.stringify(loadGame().save.defaults(VERSION, EPOCH)))).map((x) => x.replace(/^\./, '')).sort().join('|');
    expect(SHAPES[VERSION], `no shape recorded for version ${VERSION}: add it to SHAPES in tests/unit/save.test.js`).toBeTypeOf('string');
    expect(now, 'The shape of a fresh save changed. Raise VERSION in src/core/save.js, add MIGRATE[old], and record the new shape here. See docs/SAVES.md').toBe(norm(SHAPES[VERSION]));
  });
  test('every older version has a migration, and nothing else does', () => {
    for (let v = 1; v < VERSION; v++) expect(MIGRATE[v], `MIGRATE[${v}]`).toBeTypeOf('function');
    expect(Object.keys(MIGRATE).map(Number).filter((v) => v >= VERSION)).toEqual([]);
  });
  test('every migration yields a save that loads at the current version, with progress kept', () => {
    for (let v = 1; v < VERSION; v++) {
      const r = loadGame().save.evaluate(JSON.stringify({ version: v, epoch: EPOCH, stars: { '0-0': 3 }, endless: [{ name: 'AAA', score: 5 }] }));
      expect(r.status, 'migration from ' + v).toBe('migrated');
      expect(r.data.version).toBe(VERSION);
      expect(r.data.stars['0-0']).toBe(3);
    }
  });
});

describe('migrating step by step (a pretend newer build)', () => {
  const V3 = {
    version: 3,
    migrate: {
      1: (s) => ({ ...s, version: 2, coins: 7 }),
      2: (s) => ({ ...s, version: 3, coins: s.coins * 2, settings: { ...s.settings, extra: true } }),
    },
  };
  const save = (o = {}) => JSON.stringify({ version: 1, epoch: EPOCH, stars: { '0-0': 2 }, ...o });
  test('each step runs once, in order, and the result is the newest version', () => {
    const r = loadGame().save.evaluate(save(), V3);
    expect(r).toMatchObject({ status: 'migrated', data: { version: 3, coins: 14, stars: { '0-0': 2 } } });
    expect(r.data.settings.extra).toBe(true);
  });
  test('a save from the middle starts at its own step', () => {
    expect(loadGame().save.evaluate(save({ version: 2, coins: 5 }), V3).data.coins).toBe(10);
  });
  test('the old text is set aside before the migrated save replaces it', () => {
    const text = save(), storage = makeStorage({ [KEY]: text }), b = build(storage, V3);
    expect(b.get('stars')).toEqual({ '0-0': 2 });
    expect(storage.getItem(BAK)).toBe(text);
    expect(JSON.parse(storage.getItem(KEY)).version).toBe(3);
  });
  test('a missing step resets, a failing step resets, and neither crashes', () => {
    for (const migrate of [{ 2: V3.migrate[2] }, { ...V3.migrate, 1: () => { throw new Error('bug'); } }, { ...V3.migrate, 1: () => 'nonsense' }]) {
      const r = loadGame().save.evaluate(save({ settings: { music: 0.3 } }), { ...V3, migrate });
      expect(r).toMatchObject({ status: 'reset', reason: 'migration' });
      expect(r.data.settings.music).toBe(0.3);
      expect(r.data.stars).toEqual({});
    }
  });
  test('a migration does not change the object it was given', () => {
    const p = JSON.parse(save());
    loadGame().save.evaluate(JSON.stringify(p), { ...V3, migrate: { 1: (s) => { s.stars = null; return { ...s, version: 2 }; }, 2: V3.migrate[2] } });
    expect(p.stars).toEqual({ '0-0': 2 });
  });
});

describe('resets: a new epoch, an unreadable save, a save from a newer build', () => {
  // A real save of the build before epochs, made by the old code (see tests/fixtures/saves).
  const OLD = JSON.stringify({
    v: 1, settings: { music: 0.25, sfx: 0.5, mute: true, reduced: true, shake: 0.5 }, stars: { '0-0': 3, '0-1': 2 }, best: { '0-0': 900 }, crowns: {}, difficulty: 'max', players: 2,
    cook: { smash: 4 }, facts: {}, run: { upgrades: ['zen'], cleared: { '0-0': 1 } }, bossLosses: {}, learned: {}, totals: { serves: 9, maxes: 1, shifts: 2 },
    endless: [{ name: 'ZED', score: 4000, wave: 6, players: 1 }, { name: 'BAD', score: 'lots' }, null, { name: 'LOW', score: 10, wave: 1, players: 2 }],
  });
  test('a save from before epochs starts clean, keeps settings and valid endless scores, and says so', () => {
    const { MAX, backup, stored } = withSave(OLD);
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.save.get('difficulty')).toBe('story');
    expect(MAX.save.get('settings')).toMatchObject({ music: 0.25, sfx: 0.5, mute: true, reduced: true, shake: 0.5, arrows: true, barks: true });
    expect(MAX.save.get('endless').map((e) => e.name)).toEqual(['ZED', 'LOW']);
    expect(MAX.save.notice).toBe(NOTICE);
    expect(NOTICE).toBe('New recipe! We reset your progress. Your settings are safe.');
    expect(backup()).toBe(OLD);
    expect(stored()).toMatchObject({ version: VERSION, epoch: EPOCH, stars: {} });
  });
  test('the notice shows once: the next start is quiet, and ack() clears it', () => {
    const { MAX, storage } = withSave(OLD);
    MAX.save.ack();
    expect(MAX.save.notice).toBe(null);
    expect(loadGame({ storage }).save.notice).toBe(null);
  });
  test.each([
    ['another epoch', { version: 1, epoch: 1 }],
    ['a later epoch', { version: 1, epoch: EPOCH + 1 }],
  ])('%s', (_, head) => {
    const text = JSON.stringify({ ...head, stars: { '0-0': 3 }, settings: { music: 0.1 } }), { MAX, backup } = withSave(text);
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.save.get('settings').music).toBe(0.1);
    expect(backup()).toBe(text);
    expect(MAX.save.notice).toBe(NOTICE);
  });
  test.each(['{', 'garbage', '[]', '42', '"x"', 'true', '{"version":"x","epoch":2}', '{"version":0,"epoch":2}', '{"version":1.5,"epoch":2}', '{"epoch":2}', '{"version":1,"epoch":"two"}'])(
    'an unreadable save (%s) is set aside and the game starts clean',
    (text) => {
      const { MAX, backup } = withSave(text);
      expect(MAX.progress.total()).toBe(0);
      expect(backup()).toBe(text);
      expect(MAX.save.notice).toBe(NOTICE);
    },
  );
  test('an empty save text is also just unreadable', () => {
    const { MAX, backup } = withSave('');
    expect(MAX.progress.total()).toBe(0);
    expect(backup()).toBe('');
  });
  test('MAX-049: opening an older build never destroys a newer save, and the newer build gets it back', () => {
    const storage = makeStorage(),
      next = { version: VERSION + 1, migrate: { ...MIGRATE, [VERSION]: (s) => ({ ...s, version: VERSION + 1, coins: 3 }) } };
    const b2 = build(storage, next);
    b2.set('stars', { '0-0': 3 }); b2.set('coins', 40); b2.set('settings', { ...b2.get('settings'), music: 0.4 });
    const newerText = storage.getItem(KEY);
    const b1 = build(storage); // the older build is opened
    expect(b1.notice).toBe(NOTICE);
    expect(storage.getItem(BAK)).toBe(newerText);
    b1.set('stars', { '1-0': 1 }); // and played
    const again = build(storage, next); // the newer build is opened again
    expect(again.get('stars')).toEqual({ '0-0': 3 });
    expect(again.get('coins')).toBe(40);
    expect(again.notice).toBe(null);
    expect(JSON.parse(storage.getItem(KEY)).coins).toBe(40);
    expect(build(storage, next).get('stars')).toEqual({ '0-0': 3 }); // and it stays: no flip-flopping
    expect(build(storage).notice).toBe(NOTICE); // the older build again sets it aside again
    expect(build(storage, next).get('coins')).toBe(40);
  });
  test('a save from a newer build is not overwritten if it cannot be set aside', () => {
    const newer = JSON.stringify({ version: VERSION + 1, epoch: EPOCH, stars: { '0-0': 3 }, somethingNew: 1 }), storage = makeStorage({ [KEY]: newer });
    storage.setItem = (k) => { throw new Error('QuotaExceededError ' + k); };
    const b = build(storage);
    b.set('stars', { '0-0': 1 });
    expect(storage.getItem(KEY)).toBe(newer);
  });
  test('a better backup is not replaced by garbage, and a reset by the player always keeps the latest', () => {
    const good = JSON.stringify(stamp({ version: VERSION + 1, stars: { '0-0': 1 } })), storage = makeStorage({ [KEY]: '{oops', [BAK]: good });
    build(storage);
    expect(storage.getItem(BAK)).toBe(good);
    const b = build(storage);
    b.set('stars', { '0-0': 2 });
    b.reset();
    expect(JSON.parse(storage.getItem(BAK)).stars).toEqual({ '0-0': 2 });
  });
  test('after a reset the game plays and saves again', () => {
    const { MAX, stored } = withSave(OLD);
    MAX.progress.record(0, 0, 1, 10, 'chill');
    expect(stored().stars).toEqual({ '0-0': 1 });
  });
});

describe('every value is checked on load', () => {
  const load = (o) => withSave(stamp(o)).MAX.save;
  test('settings: wrong types and out-of-range numbers fall back or are clamped', () => {
    const s = load({ settings: { music: 'loud', sfx: 7, shake: -2, mute: 'yes', reduced: 'no', arrows: 1, barks: null } }).get('settings');
    expect(s).toMatchObject({ music: 0.7, sfx: 1, shake: 0, mute: false, reduced: null, arrows: true, barks: true });
    expect(load({ settings: { music: NaN, sfx: Infinity } }).get('settings')).toMatchObject({ music: 0.7, sfx: 0.9 });
    expect(load({ settings: { arrows: false, barks: false, reduced: true } }).get('settings')).toMatchObject({ arrows: false, barks: false, reduced: true });
    expect(load({ settings: [1, 2] }).get('settings')).toMatchObject({ music: 0.7 });
  });
  test('MAX-050: damaged settings values no longer reach the audio code', () => {
    const MAX = withSave(stamp({ settings: { music: 'loud', sfx: null, mute: {} } })).MAX;
    expect(typeof MAX.save.get('settings').music).toBe('number');
    expect(MAX.save.get('settings').mute).toBe(false);
  });
  test('tables keep sound entries and drop the rest', () => {
    const s = load({
      stars: { '0-0': 3, '0-1': 9, '0-2': -4, '1-0': 'x', '1-1': 1.7 }, best: { '0-0': 100, '0-1': -1, '0-2': 'a' }, crowns: { '0-0': 1, '0-1': 0 }, cook: { smash: 3, bad: 'x' },
      bossLosses: { 0: 2, 1: -1 }, totals: { serves: 'many', maxes: 4, extra: 2 }, run: { upgrades: ['zen', 5, null, 'pyro'], cleared: { '0-0': 1, '0-1': 0 } },
      learned: { a: true, b: 'x' }, story: { seen: { intro: true, odd: 'x' }, met: { rosa: 1, odd: 'x' }, other: 5 },
    });
    expect(s.get('stars')).toEqual({ '0-0': 3, '0-1': 3, '0-2': 0, '1-1': 1 });
    expect(s.get('best')).toEqual({ '0-0': 100 });
    expect(s.get('crowns')).toEqual({ '0-0': 1 });
    expect(s.get('cook')).toEqual({ smash: 3 });
    expect(s.get('bossLosses')).toEqual({ 0: 2, 1: 0 });
    expect(s.get('totals')).toEqual({ serves: 0, maxes: 4, shifts: 0, extra: 2 });
    expect(s.get('run')).toEqual({ upgrades: ['zen', 'pyro'], cleared: { '0-0': 1 } });
    expect(s.get('learned')).toEqual({ a: true });
    expect(s.get('story')).toEqual({ seen: { intro: true }, met: { rosa: 1 }, other: 5, picks: {}, found: {}, endings: {}, cook: {}, duels: {} });
  });
  test('difficulty and players', () => {
    expect(load({ difficulty: 'max', players: 2 }).get('difficulty')).toBe('max');
    expect(load({ difficulty: 'impossible', players: 7 }).get('difficulty')).toBe('story');
    expect(load({ players: '2' }).get('players')).toBe(1);
  });
  test('endless scores: valid ones stay, sorted, at most ten', () => {
    const e = [...Array.from({ length: 14 }, (_, i) => ({ name: 'N' + i, score: i * 10, wave: 2, players: 1 })), { name: 5, score: 3 }, { score: Infinity }, { score: -1 }, 'x', null];
    const out = load({ endless: e }).get('endless');
    expect(out).toHaveLength(10);
    expect(out[0].score).toBe(130);
    expect(out.every((x) => typeof x.name === 'string' && x.wave >= 1 && (x.players === 1 || x.players === 2))).toBe(true);
  });
  test('keys written by other modules are kept, and survive saving and the next load', () => {
    const { MAX, storage } = withSave(stamp({ garden: { tomatoes: 3 }, settings: { music: 0.5, volumeBoost: 2 }, story: { seen: {}, chapter: 4 }, run: { upgrades: [], cleared: {}, seed: 9 } }));
    MAX.save.set('stars', { '0-0': 1 });
    const again = loadGame({ storage }).save;
    expect(again.get('garden')).toEqual({ tomatoes: 3 });
    expect(again.get('settings').volumeBoost).toBe(2);
    expect(again.get('story').chapter).toBe(4);
    expect(again.get('run').seed).toBe(9);
  });
  test('a key called __proto__ in a save does nothing', () => {
    const { MAX } = withSave('{"version":1,"epoch":2,"__proto__":{"polluted":1},"stars":{"__proto__":3,"0-0":1},"settings":{"__proto__":{"x":1}}}');
    expect(({}).polluted).toBeUndefined();
    expect(MAX.progress.stars(0, 0)).toBe(1);
    expect(MAX.save.get('settings').x).toBeUndefined();
  });
});

describe('damaged, missing or blocked saves never stop the game', () => {
  const works = (MAX) => {
    expect(MAX.progress.total()).toBe(0);
    expect(MAX.progress.unlocked(0, 0)).toBe(true);
    expect(MAX.save.get('difficulty')).toBe('story');
    MAX.progress.record(0, 0, 1, 10, 'cook');
    expect(MAX.progress.total()).toBe(1);
    expect(
      MAX.startShift({ seed: 1, difficulty: MAX.save.get('difficulty'), upgrades: MAX.save.get('run').upgrades }).mode,
    ).toBe('play');
  };
  test('no storage at all', () => works(loadGame({ storage: null })));
  test('storage that throws on every use', () => works(loadGame({ storage: makeStorage({}, { blocked: true }) })));
  test('storage that is full', () => works(loadGame({ storage: makeStorage({}, { full: true }) })));
  test('storage that is full and holds an old save', () => works(loadGame({ storage: makeStorage({ [KEY]: '{"v":1}' }, { full: true }) })));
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
    '{"version":null}',
    '{"version":"x"}',
    '{"version":0}',
    '{"version":-3}',
    '{"version":1}',
    '{"version":1,"epoch":2,"stars":null,"run":null,"settings":null,"endless":{}}',
    '{"version":1,"epoch":2,"run":{"upgrades":"zen","cleared":[]}}',
    '{"version":1,"epoch":2,"players":7,"difficulty":"impossible"}',
    '{"version":1,"epoch":2,"stars":[1,2,3],"best":"lots"}',
    '{"v":1,"stars":null,"run":null,"settings":null,"endless":{}}',
  ])('save file: %s', (text) => works(withSave(text).MAX));
  test('good parts of a half-damaged save are kept', () => {
    const { MAX } = withSave(stamp({
      stars: { '0-0': 3 },
      best: 'broken',
      run: 5,
      endless: [{ score: 50, name: 'MAX', wave: 2 }, null, 'x', { score: null }, { name: 'NO SCORE' }],
    }));
    expect(MAX.progress.stars(0, 0)).toBe(3);
    expect(MAX.progress.best(0, 0)).toBe(0);
    expect(JSON.stringify(MAX.save.get('run'))).toBe(FRESH);
    expect(MAX.save.get('endless').filter((e) => e && e.score === 50)).toHaveLength(1);
    expect(MAX.save.get('endless').every((e) => typeof e === 'object' && e)).toBe(true);
  });
  test('a field added in a later build gets its default in an older save of the same version', () => {
    const { MAX } = withSave(stamp({ stars: { '0-0': 1 } }));
    expect(typeof MAX.save.get('totals').serves).toBe('number');
    expect(MAX.save.get('settings').sfx).toBeGreaterThan(0);
  });
  test('nonsense numbers inside a save do not poison totals', () => {
    const { MAX } = withSave(stamp({ stars: { '0-0': 'three', '0-1': 2 } }));
    expect(MAX.progress.total()).toBe(2);
  });
  test('nonsense boss losses do not make a boss impossible', () => {
    const { MAX } = withSave(stamp({ bossLosses: { 0: 'many' } }));
    const g = MAX.startShift({ shift: 2, seed: 1, bossLosses: MAX.progress.bossLosses(0) });
    expect(g.boss.hpMax).toBeGreaterThan(0);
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
  test('MAX-099: CHILL and STORY scores keep a wall of their own and never push real scores off the main one', () => {
    const M = loadGame();
    for (let i = 0; i < 12; i++) M.progress.addEndless({ name: 'REA', score: 100 + i, wave: 3, players: 1, difficulty: 'cook' });
    for (let i = 0; i < 40; i++) M.progress.addEndless({ name: 'CHL', score: 1e6 + i, wave: 30, players: 1, difficulty: i % 2 ? 'chill' : 'story' });
    expect(M.progress.endlessWall('cook')).toHaveLength(10);
    expect(M.progress.endlessWall('cook').every((e) => e.name === 'REA')).toBe(true);
    expect(M.progress.endlessWall('max')).toHaveLength(10);
    expect(M.progress.endlessWall('chill')).toHaveLength(10);
    expect(M.progress.endlessWall('story').every((e) => e.name === 'CHL')).toBe(true);
    expect(M.progress.endlessRank(1e6 + 99, 'cook')).toBe(0);
    expect(M.progress.endlessRank(50, 'cook')).toBe(-1);
    expect(M.progress.endlessRank(1, 'chill')).toBe(-1);
    expect(M.progress.endlessRank(5e6, 'chill')).toBe(0);
    const re = loadGame(); // a save from before: no difficulty means the main wall
    re.progress.addEndless({ name: 'OLD', score: 5, wave: 1, players: 1 });
    expect(re.progress.endlessWall('cook')).toHaveLength(1); expect(re.progress.endlessWall('chill')).toHaveLength(0);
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

describe('the second copy (MAX-107)', () => {
  test('every write stamps its time and hands the same text and time to the mirror', () => {
    const { MAX, storage } = withSave(), got = [];
    MAX.save.mirror = (t, at) => got.push([t, at]); MAX.save.set('players', 2);
    expect(got.length).toBe(1); expect(got[0][0]).toBe(storage.getItem(KEY)); expect(got[0][1]).toBe(Number(storage.getItem(KEY + '.at'))); expect(MAX.save.at).toBe(got[0][1]);
  });
  test('adopt takes a readable save from elsewhere and writes it; garbage or another epoch changes nothing', () => {
    const a = withSave(); a.MAX.progress.record(0, 0, 3, 4321, 'cook'); const text = a.storage.getItem(KEY);
    const b = withSave(); expect(b.MAX.save.adopt(text)).toBe(true); expect(b.MAX.progress.best(0, 0)).toBe(4321); expect(b.stored().best['0-0']).toBe(4321);
    expect(b.MAX.save.adopt('{oops')).toBe(false); expect(b.MAX.save.adopt(JSON.stringify(stamp({ epoch: EPOCH + 1, best: { '0-0': 1 } })))).toBe(false); expect(b.MAX.progress.best(0, 0)).toBe(4321);
  });
  test('adopt with keep sets the old save aside in the backup first (IMPORT SAVE)', () => {
    const a = withSave(); a.MAX.progress.record(0, 0, 3, 999, 'cook'); const text = a.storage.getItem(KEY);
    const b = withSave(); b.MAX.progress.record(1, 0, 1, 50, 'cook'); const old = b.storage.getItem(KEY);
    expect(b.MAX.save.adopt(text, true)).toBe(true); expect(b.backup()).toBe(old); expect(b.MAX.progress.best(0, 0)).toBe(999);
  });
});
