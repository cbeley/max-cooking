// MAX NEW YEAR (MAX-174): 31 December to 2 January. Party hats take over from Santa hats, resolutions from festive barks, and TODAY'S SPECIAL
// becomes the COUNTDOWN SHIFT. Like MAX CHRISTMAS it goes by an injected date, never today's.
import { describe, expect, test } from 'vitest';
import { inNewYear, seasonFor } from '../../src/core/season.js';
import { BARKS as XMAS } from '../../src/content/xmas.js';
import { BARKS, SCENE, COUNT, ZERO, MIDNIGHT } from '../../src/content/newyear.js';
import { line } from '../../src/content/xmas.js';
import { loadGame, makeContext } from '../helpers/load.mjs';
import { openKitchen, expectRatio } from '../helpers/kitchen.mjs';

const day = (y, m, d) => new Date(y, m - 1, d, 12);
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'love'];

describe('the dates', () => {
  test('31 December, 1 and 2 January; Christmas before that, nothing after', () => {
    for (const [d, ny] of [[day(2026, 12, 30), false], [day(2026, 12, 31), true], [day(2027, 1, 1), true], [day(2027, 1, 2), true], [day(2027, 1, 3), false]]) expect(inNewYear(d), d.toDateString()).toBe(ny);
    expect(seasonFor('', day(2026, 12, 30))).toMatchObject({ on: true, newyear: false });
    expect(seasonFor('', day(2026, 12, 31))).toMatchObject({ on: true, newyear: true });
    expect(seasonFor('', day(2027, 1, 3))).toMatchObject({ on: false, newyear: false });
  });
  test('?newyear=1 forces the party any day, ?newyear=0 keeps plain Christmas, ?xmas=0 turns both off', () => {
    expect(seasonFor('?newyear=1', day(2026, 7, 4))).toMatchObject({ on: true, newyear: true });
    expect(seasonFor('?newyear=0', day(2027, 1, 1))).toMatchObject({ on: true, newyear: false });
    expect(seasonFor('?splash=0&xmas=0', day(2027, 1, 1))).toMatchObject({ on: false, newyear: false });
  });
  test('tests start with it off; force("newyear") turns on the season and the party', () => {
    expect(loadGame().season.newyear).toBe(false);
    expect(loadGame({ season: 'newyear' }).season).toMatchObject({ on: true, newyear: true });
  });
});

describe('Christmas hands over cleanly', () => {
  const draw = (MAX, who) => { const log = []; MAX.art.portrait[who](makeContext(log), { t: 3, mood: 'happy' }); return log; };
  const party = (log) => log.some((l) => l[0] === 'quadraticCurveTo'); // the party hat's brim; the Santa hat is all beziers
  test('every live portrait wears exactly one hat: Santa before New Year, the party hat on it, none out of season', () => {
    const MAX = loadGame(), P = MAX.art.portrait, live = Object.keys(P).filter((k) => P[k].live);
    for (const who of live) {
      MAX.season.force(false); const off = draw(MAX, who).length;
      MAX.season.force(true); const xmas = draw(MAX, who);
      MAX.season.force('newyear'); const ny = draw(MAX, who);
      expect(xmas.length, who).toBeGreaterThan(off);
      expect(ny.length, who).toBeGreaterThan(off);
      expect(ny.length - off, who + ': one hat, not two').toBeLessThan((xmas.length - off) * 1.6);
      expect(party(ny), who).toBe(true);
    }
  });
  test('resolutions replace the festive barks (never both), and all of them leave with the season', () => {
    const MAX = loadGame(), B = MAX.STORY.barks, base = B.encora.shiftstart.slice();
    MAX.season.force(true);
    expect(B.encora.shiftstart).toEqual(expect.arrayContaining(XMAS.encora.shiftstart));
    MAX.season.force('newyear');
    expect(B.encora.shiftstart).toEqual(expect.arrayContaining(BARKS.encora.shiftstart));
    for (const s of XMAS.encora.shiftstart) expect(B.encora.shiftstart).not.toContain(s);
    expect(B.encora.shiftstart.length).toBe(base.length + BARKS.encora.shiftstart.length);
    MAX.season.force(false);
    expect(B.encora.shiftstart).toEqual(base);
  });
  test('the title, the snow and the sticker draw without errors in both, and the scene never plays by itself', () => {
    for (const s of [true, 'newyear']) {
      const MAX = loadGame({ season: s }), c = makeContext(); MAX.ui.show('title'); MAX.ui.age = 5; MAX.xmas.update();
      expect(MAX.vn.active).toBeFalsy();
      for (const layer of ['back', 'bank', 'front']) MAX.xmas.snow(c, layer, 12.5);
      MAX.xmas.sticker(c, 320, 112); MAX.xmas.fireworks(c, 3.3, 1);
    }
  });
});

describe('the words', () => {
  test('resolutions: at most 45 characters, plain ASCII, by people who already talk, for events they already use', () => {
    const MAX = loadGame(), B = MAX.STORY.barks, derived = ['max', 'trick', 'hurry', 'win', 'lose'];
    for (const [who, E] of Object.entries(BARKS)) {
      expect(B[who], who).toBeTruthy();
      for (const [ev, L] of Object.entries(E)) {
        expect(Object.values(B).some((b) => b[ev]) || derived.includes(ev), `${who}.${ev}`).toBe(true);
        for (const s of L) { expect(s.length, s).toBeLessThanOrEqual(45); expect(s, s).toMatch(/^[\x20-\x7e]+$/); }
      }
    }
  });
  test('the countdown scene: at most 8 lines of 90 characters, known moods (no tipsy), live speakers', () => {
    const MAX = loadGame({ season: 'newyear' }), L = SCENE.lines.map(line);
    expect(L.length).toBeLessThanOrEqual(8);
    for (const l of L) { expect(l.text.length, l.text).toBeLessThanOrEqual(90); expect(l.text).toMatch(/^[\x20-\x7e]+$/); expect(MOODS, l.text).toContain(l.mood); expect(MAX.art.portrait[l.who] && MAX.art.portrait[l.who].live, l.who).toBe(true); }
    expect(COUNT).toHaveLength(10);
    for (const s of [ZERO, ...MIDNIGHT]) expect(s.length).toBeLessThanOrEqual(30);
  });
});

describe('the COUNTDOWN SHIFT', () => {
  test('TODAY\'S SPECIAL on 31 December to 2 January, with the same kitchen and dice as any day would have', () => {
    const { daily } = loadGame();
    expect(daily.of('2026-12-31')).toMatchObject({ countdown: true, name: 'COUNTDOWN SHIFT' });
    expect(daily.of('2027-01-02').countdown).toBe(true);
    expect(daily.of('2026-12-30').countdown).toBe(false);
    const a = daily.of('2026-12-30'), b = daily.of('2026-12-30', true);
    expect(b.countdown).toBe(true);
    expect([b.seed, b.world, b.specials]).toEqual([a.seed, a.world, a.specials]);
  });
  test('the crowd counts the last ten seconds; the last dish in them pays again in fireworks at zero', () => {
    const k = openKitchen({ countdown: true, daily: '2026-12-31' });
    k.g.timeLeft = 12; k.run(2.1);
    expect(k.count('countdown')).toBe(1);
    k.serve('smash', 'good'); // not the last one: superseded below
    k.run(3);
    const before = k.g.score; k.serve('smash', 'good'); const paid = k.g.score - before;
    k.run(10);
    expect(k.g.mode).toBe('results');
    expect(k.events('countdown').map((e) => e.n)).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    expect(k.count('midnight')).toBe(1);
    expect(k.events('midnight')[0].bonus).toBe(paid);
    expect(k.events('shiftend')[0].score).toBe(k.g.score);
    expectRatio(k.g.score - before, paid * 2);
  });
  test('no dish in the last ten seconds: the countdown still happens, no fireworks bonus', () => {
    const k = openKitchen({ countdown: true, daily: '2026-12-31' });
    k.g.timeLeft = 11; k.run(12);
    expect(k.count('countdown', { n: 0 })).toBe(1);
    expect(k.count('midnight')).toBe(0);
  });
  test('STORY has no clock: the third dish is the midnight dish', () => {
    const k = openKitchen({ countdown: true, daily: '2026-12-31', difficulty: 'story' });
    k.serve('smash', 'good'); k.serve('smash', 'good');
    expect(k.count('midnight')).toBe(0);
    k.serve('smash', 'good');
    expect(k.count('midnight')).toBe(1);
    expect(k.count('countdown', { n: 0 })).toBe(1);
  });
  test('any other shift never counts down', () => {
    const k = openKitchen({ daily: '2026-12-31' });
    k.g.timeLeft = 11; k.run(12);
    expect(k.count('countdown')).toBe(0);
    expect(openKitchen({ countdown: true, world: 1, shift: 2 }).g.cd).toBeNull();
  });
  test('the clock-corner badge draws in a COUNTDOWN SHIFT and nowhere else', () => {
    const k = openKitchen({ countdown: true, daily: '2026-12-31' });
    k.g.timeLeft = 9.5; k.run(0.6);
    const log = [], c = makeContext(log); k.MAX.countdownHud(c);
    expect(log.find((l) => l[0] === 'translate'), 'centred on the clock').toEqual(['translate', 84, 60]);
    const xs = log.filter((l) => l[0] === 'lineTo' || l[0] === 'fillText' || l[0] === 'strokeText');
    expect(xs.length).toBeGreaterThan(10);
    const k2 = openKitchen({ daily: '2026-12-31' }); k2.g.timeLeft = 9.5; k2.run(0.6);
    const none = []; k2.MAX.countdownHud(makeContext(none));
    expect(none, 'nothing outside a COUNTDOWN SHIFT').toHaveLength(0);
  });
  test('the midnight dish earns the Midnight Dish trophy', () => {
    const k = openKitchen({ countdown: true, daily: '2026-12-31' });
    k.g.timeLeft = 5; k.serve('smash', 'good'); k.run(6);
    expect(k.MAX.trophies.has('newyear')).toBe(true);
  });
});
