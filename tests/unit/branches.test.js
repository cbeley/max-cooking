// MAX-175: three more choices in worlds 2 to 4 whose consequences pay off later (a friend in the last boss fight, a different scene,
// different lines at the last table), and ROADS TAKEN, which shows the branches a save has seen.
import { describe, expect, test } from 'vitest';
import { loadGame, makeContext } from '../helpers/load.mjs';

const MAX = loadGame(), P = MAX.plot, S = MAX.STORY;
const canon = () => { const b = { seen: {}, picks: {}, found: {}, endings: {} }; for (const k of S.order) b.seen[k] = 1; for (const c of P.choices()) b.picks[c.id] = c.node.options[0].id; return b; };
const road = (picks) => { const b = canon(); Object.assign(b.picks, picks); return P.state(b); };
const text = (key, st) => P.lines(key, st).map((l) => l.text).join('\n');

describe('the new choices', () => {
  test('one each in worlds 2, 3 and 4, with option 1 on the canon road', () => {
    const at = Object.fromEntries(P.choices().map((c) => [c.id, c.scene]));
    expect(at).toMatchObject({ sign: '1-0-pre', pockets: '2-0-pre', glasses: '3-0-post' });
    expect(P.ending(road({})).id).toBe('seconds');
    expect(P.choice('sign').node.options[0].lines[0].text).toBe('Common name.'); // today's line, now the canon option
  });
  test('C25: asking about the sign brings the Night Shift to the last boss, and the selfie hangs over the till', () => {
    expect(text('boss-4-in', road({ sign: 'crew' }))).toContain('NIGHT SHIFT');
    expect(text('boss-4-in', road({ sign: 'photo' }))).not.toContain('NIGHT SHIFT');
    expect(text('ending', road({ sign: 'crew' }))).toContain('I left them a note this time');
    expect(text('ending', road({ sign: 'photo' }))).toContain('I framed the selfie');
    expect(text('ending', road({}))).not.toMatch(/selfie|note this time/);
    expect(text('ending~late', road({ sign: 'crew', plate: 'none' }))).toContain('I left them a note this time');
  });
  test('C26: the knobs anywhere but the coat play another scene in 5-1, and Minnie still gets them', () => {
    expect(P.resolve('4-0-pre', road({}))).toBe('4-0-pre');
    for (const p of ['inside', 'bandit']) { const st = road({ pockets: p }); expect(P.resolve('4-0-pre', st)).toBe('4-0-pre~kept'); expect(P.lines('4-0-pre~kept', st).some((l) => l.show === 'knobs' && l.who === 'minnie')).toBe(true); }
    expect(text('4-0-pre~kept', road({ pockets: 'inside' }))).toContain('INSIDE pocket');
    expect(text('4-0-pre~kept', road({ pockets: 'bandit' }))).toContain('My tail');
  });
  test('C27: how Ethel sees Gerald changes the last table, and the canon lines stay', () => {
    const a = text('ending-regulars', road({})), b = text('ending-regulars', road({ glasses: 'tell' })), c = text('ending-regulars', road({ glasses: 'specs' }));
    expect(a).toContain('Gerald. You are late.'); expect(a).toContain('ghost\'s trousers');
    expect(b).toContain('sitting in my draught'); expect(b).not.toContain('You are late');
    expect(c).toContain('Baron\'s spectacles'); expect(c).not.toContain('trousers for you');
    for (const t of [a, b, c]) expect(t).toContain('I am the late Gerald.');
  });
});

describe('friends in the fight', () => {
  const M = loadGame(); const H = M.storyHelp, b = M.save.get('story');
  const boss = { world: 4, shift: 2 };
  test('the Night Shift comes to 5-3 only on the road that asked about the sign', () => {
    M.headless = false; // tests run headless; a real campaign does not
    for (const k of S.order) b.seen[k] = 1;
    expect(H.perks(boss)).toEqual([]);
    b.picks.sign = 'crew'; expect(H.perks(boss)).toEqual(['help-nightshift']);
    expect(H.perks({ world: 4, shift: 1 })).toEqual([]);
    expect(H.perks({ world: 4, shift: 2, endless: true })).toEqual([]);
    expect(H.perks({ world: 4, shift: 2, daily: '2026-12-31' })).toEqual([]);
    b.picks.sign = 'photo'; expect(H.perks(boss)).toEqual([]);
    b.picks.sign = 'crew'; M.headless = true; expect(H.perks(boss), 'never in a headless run').toEqual([]);
  });
  test('their help is a perk that is never drafted, and the boards chop by themselves', () => {
    const u = M.UPGRADES['help-nightshift']; expect(u.max).toBe(0);
    const m = M.defaultMods(); u.apply(m); expect(m.autoChop).toBeGreaterThan(0.1);
  });
});

describe('ROADS TAKEN', () => {
  test('counts every option of every choice, and the scenes only some roads see', () => {
    const n = MAX.roads.count({ found: { 'sign.crew': 1, '4-0-pre~kept': 1 }, picks: { goose: 'one' } });
    expect(n.total).toBe(P.choices().reduce((s, c) => s + c.node.options.length, 0));
    expect(n.found).toBe(2); expect(n.scenes).toBe(1); expect(n.scenesOf).toBe(Object.keys(S.when).length + MAX.SWOON.order.length); // + FULL HEART scenes (MAX-177)
  });
  test('the screen and the ENDINGS door draw without errors', () => {
    MAX.ui.show('endings'); MAX.ui.age = 2; MAX.ui.kit.SCREENS.endings(makeContext());
    MAX.ui.show('roads'); MAX.ui.kit.SCREENS.roads(makeContext());
  });
});
