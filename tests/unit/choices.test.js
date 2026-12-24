// CHOICES HAVE CONSEQUENCES (MAX-123): the save, the rules of the road (src/sim/plot.js) and the whole-story walker (tools/story-paths.mjs).
import { describe, expect, test } from 'vitest';
import { loadGame, makeStorage } from '../helpers/load.mjs';
import { walk } from '../../tools/story-paths.mjs';

const MAX = loadGame(), P = MAX.plot, S = MAX.STORY, { EPOCH } = MAX.save;
const canon = () => { const b = { seen: {}, picks: {} }; for (const c of P.choices()) b.picks[c.id] = c.node.options[0].id; return b; };
const road = (picks, cook) => { const b = canon(); Object.assign(b.picks, picks); b.cook = cook || {}; return P.state(b); };

describe('the save, version 3', () => {
  test('a version 2 save mid-campaign migrates with empty choices and keeps its story', () => {
    const r = MAX.save.evaluate(JSON.stringify({ version: 2, epoch: EPOCH, stars: { '0-0': 3, '0-1': 2 }, story: { seen: { intro: 1, '0-0-post': 1, '0-1-pre': 1 }, met: { max: 1 } } }));
    expect(r.status).toBe('migrated');
    expect(r.data.story).toMatchObject({ seen: { intro: 1, '0-0-post': 1, '0-1-pre': 1 }, picks: {}, found: {}, endings: {}, cook: {}, duels: {} });
  });
  test('an old save that saw scenes before choices existed is on the canon road', () => {
    const seen = {}; for (const k of S.order) seen[k] = 1;
    const st = P.state({ seen }); expect(st.flags.biscuit).toBe('pocket'); expect(st.flags.plate).toBe('one'); expect(P.ending(st).id).toBe('seconds');
  });
  test('a choice not reached is unset: biscuit=ate is false and !biscuit is true', () => {
    const st = P.state({ seen: { intro: 1 } }); expect(P.test('biscuit=ate', st)).toBe(false); expect(P.test('!biscuit', st)).toBe(true); expect(P.test('goose=one', st)).toBe(true);
  });
  test('damaged picks are dropped by tidy, and then count as option 1 if seen', () => {
    const b = P.tidy({ seen: { '0-1-pre': 1 }, picks: { biscuit: 'swallowed', nope: 'x', goose: 'two' }, cook: { colette: 'yummy', minnie: 1, cake: 3 }, duels: { brenda: 'win', bob: 'win', dj: 'tie' }, endings: { late: 1, nope: 1 }, found: { 'biscuit.ate': 1, 'x.y': 1 } });
    expect(b.picks).toEqual({ goose: 'two' }); expect(b.cook).toEqual({ minnie: 1 }); expect(b.duels).toEqual({ brenda: 'win' }); expect(b.endings).toEqual({ late: 1 }); expect(b.found).toEqual({ 'biscuit.ate': 1 });
    expect(P.state(b).flags.biscuit).toBe('pocket');
  });
  test('a real save store migrates v2 to the current version and writes it back', () => {
    const storage = makeStorage({ 'max-cooking-save': JSON.stringify({ version: 2, epoch: EPOCH, story: { seen: { intro: 1 }, met: {} } }) });
    const M = loadGame({ storage }); expect(M.save.get('story').picks).toEqual({}); expect(JSON.parse(storage.getItem('max-cooking-save')).version).toBe(M.save.VERSION);
  });
});

describe('conditions and lines', () => {
  test('and, or, not, numbers, kitchen facts', () => {
    const st = road({ goose: 'two', biscuit: 'ate' }, { colette: 'more' });
    expect(P.test('geese>=4+biscuit=ate', st)).toBe(true); expect(P.test('geese>4|biscuit=ate', st)).toBe(true); expect(P.test('!biscuit', st)).toBe(false);
    expect(P.test('cook.colette=more', st)).toBe(true); expect(P.test('cook.colette=fine', st)).toBe(false); expect(P.test('blessing!=count', st)).toBe(true);
    expect(() => P.parse('a b')).toThrow();
  });
  test('a run of pick lines shows only the first that fits, and the bare pick is the fallback', () => {
    const lines = (st) => P.lines('ending~crash', st).map((l) => l.text);
    expect(lines(road({})).filter((t) => /You kept choosing me/.test(t))).toHaveLength(1);
    const two = lines(road({ radio: 'cover', stay: 'sit' })); expect(two.some((t) => /radio/.test(t))).toBe(true); expect(two.some((t) => /goose/.test(t) || /kept choosing/.test(t))).toBe(false);
  });
  test('variants replace their scene on their road only', () => {
    expect(P.resolve('4-2-post', road({}))).toBe('4-2-post'); expect(P.resolve('4-2-post', road({ plate: 'none' }))).toBe('4-2-post~gone');
  });
  test('the canon road with no flags shows the scripts of before, apart from the lines choices.md lists', () => {
    const st = road({}); expect(P.lines('0-0-post', st).length).toBe(6); expect(P.lines('ending', st).length).toBe(7); expect(P.lines('ending-regulars', st).length).toBe(8);
  });
});

describe('the router (choices.md 5.9: every ending with no cooking at all)', () => {
  const ROUTES = {
    seconds: {}, oneplate: { biscuit: 'no', girl: 'sun', toast: 'knobs' }, late: { biscuit: 'no', windowseat: 'okay', radio: 'cover', stay: 'sit', plate: 'none' }, lukewarm: { plate: 'none' },
    mums: { biscuit: 'ate', radio: 'invite', swan: 'fold', warning: 'sit', plate: 'two' }, royale: { stool: 'race', lastsong: 'battle', tag: 'match', salt: 'argue', guest: 'host' },
  };
  for (const [id, picks] of Object.entries(ROUTES)) test(id, () => { expect(P.ending(road(picks)).id).toBe(id); expect(P.ending(road(picks, { minnie: 1, colette: 'more' })).id).toBe(id); });
  test('HONK follows any ending with 8 geese', () => { expect(P.stingers(road({ goose: 'two', blessing: 'geese' })).map((s) => s.id)).toEqual(['honk']); expect(P.stingers(road({}))).toEqual([]); });
});

describe('the walker (tools/story-paths.mjs)', () => {
  test('every scene, option, condition and ending is reachable, with no dead end, on every difficulty', () => {
    const r = walk({ seeds: 300 });
    expect(r.errors).toEqual([]);
    expect(Object.keys(r.endings).sort()).toEqual([...S.endings, ...S.stingers].map((e) => e.id).sort());
  });
});
