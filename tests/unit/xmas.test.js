// MAX CHRISTMAS (MAX-141): the season goes by an injected date, never by today's; it only draws and talks, never touches the game.
import { describe, expect, test } from 'vitest';
import { inSeason, seasonFor, seasonKey } from '../../src/core/season.js';
import { BARKS, SCENE, sceneLines } from '../../src/content/xmas.js';
import { HATS } from '../../src/ui/xmas/hat.js';
import { loadGame, makeContext } from '../helpers/load.mjs';

const day = (y, m, d) => new Date(y, m - 1, d, 12);
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'];

describe('the season', () => {
  test('from 20 December to 2 January, both included', () => {
    for (const [d, on] of [[day(2026, 12, 19), false], [day(2026, 12, 20), true], [day(2026, 12, 25), true], [day(2026, 12, 31), true], [day(2027, 1, 1), true], [day(2027, 1, 2), true], [day(2027, 1, 3), false], [day(2026, 7, 4), false]]) expect(inSeason(d), d.toDateString()).toBe(on);
  });
  test('2 January belongs to the December before, so the scene plays once a season', () => {
    expect(seasonKey(day(2027, 1, 2))).toBe('2026');
    expect(seasonKey(day(2026, 12, 20))).toBe('2026');
  });
  test('?xmas=1 forces it on, ?xmas=0 off, ?xmas=again on with the scene again; other parameters leave the date in charge', () => {
    const july = day(2026, 7, 4), xmas = day(2026, 12, 24);
    expect(seasonFor('?xmas=1', july)).toMatchObject({ on: true, again: false });
    expect(seasonFor('?splash=0&xmas=0', xmas)).toMatchObject({ on: false });
    expect(seasonFor('?xmas=again', july)).toMatchObject({ on: true, again: true });
    expect(seasonFor('?splash=0', xmas).on).toBe(true);
    expect(seasonFor('', july).on).toBe(false);
  });
});

describe('the words', () => {
  test('barks: at most 45 characters, plain ASCII, by people who already talk, for events they already use or the derived ones', () => {
    const MAX = loadGame(), B = MAX.STORY.barks, derived = ['max', 'trick', 'hurry', 'win', 'lose'];
    for (const [who, E] of Object.entries(BARKS)) {
      expect(B[who], who).toBeTruthy();
      for (const [ev, L] of Object.entries(E)) {
        expect(Object.values(B).some((b) => b[ev]) || derived.includes(ev), `${who}.${ev}`).toBe(true);
        for (const s of L) { expect(s.length, s).toBeLessThanOrEqual(45); expect(s, s).toMatch(/^[\x20-\x7e]+$/); expect(Object.values(B).flatMap((b) => Object.values(b).flat()), s).not.toContain(s); }
      }
    }
  });
  test('the scene: short (at most 8 lines of 90 characters), known moods, every speaker has a live portrait, every prop exists', () => {
    const MAX = loadGame({ season: true }), L = sceneLines();
    expect(L.length).toBeGreaterThanOrEqual(4); expect(L.length).toBeLessThanOrEqual(8); expect(SCENE.title.length).toBeLessThan(30);
    for (const l of L) {
      expect(l.text.length, l.text).toBeLessThanOrEqual(90); expect(l.text, l.text).toMatch(/^[\x20-\x7e]+$/); expect(MOODS, l.text).toContain(l.mood);
      expect(MAX.art.portrait[l.who] && MAX.art.portrait[l.who].live, l.who).toBe(true); expect(HATS[l.who], l.who).toBeTruthy();
      if (l.show) expect(MAX.vn.PROPS[l.show], l.show).toBeTypeOf('function');
    }
  });
});

describe('in the game', () => {
  test('tests start with the season off whatever the date; loadGame({ season: true }) turns it on', () => {
    expect(loadGame().season.on).toBe(false);
    expect(loadGame({ season: true }).season.on).toBe(true);
  });
  test('the festive barks join while it is on and leave when it is off', () => {
    const MAX = loadGame(), enc = () => MAX.STORY.barks.encora.shiftstart, base = enc().slice();
    MAX.season.force(true); expect(enc()).toEqual(expect.arrayContaining([...base, ...BARKS.encora.shiftstart]));
    MAX.season.force(true); expect(enc().length).toBe(base.length + BARKS.encora.shiftstart.length); // never twice
    MAX.season.force(false); expect(enc()).toEqual(base);
  });
  test('every live portrait draws a hat on top while it is on, and nothing extra when it is off', () => {
    const MAX = loadGame(), P = MAX.art.portrait, live = Object.keys(P).filter((k) => P[k].live);
    expect(live.length).toBeGreaterThan(15);
    for (const who of live) {
      expect(P[who].head, who).toBeTypeOf('function');
      const calls = (on) => { MAX.season.force(on); const log = []; P[who](makeContext(log), { t: 3, mood: 'happy' }); return log.length; };
      const off = calls(false), on = calls(true); expect(on, who).toBeGreaterThan(off);
      const h = P[who].head(); for (const k of ['x', 'y', 's', 'a']) expect(Number.isFinite(h[k]), who + '.' + k).toBe(true);
    }
  });
  test('the holiday scene never plays by itself in a test or for the bot, and the snow draws without errors', () => {
    const MAX = loadGame({ season: true }); MAX.ui.show('title'); MAX.ui.age = 5; MAX.xmas.update();
    expect(MAX.vn.active).toBeFalsy();
    const c = makeContext(); for (const layer of ['back', 'bank', 'front']) MAX.xmas.snow(c, layer, 12.5); MAX.xmas.sticker(c, 320, 112);
  });
});
