// TROPHIES (MAX-029): earned from events and the save, saved under the save rules, toasted only after the shift.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';
import { openKitchen } from '../helpers/kitchen.mjs';

describe('the list', () => {
  const MAX = loadGame();
  test('every trophy has a unique id, an icon that exists, and words that fit the shelf', () => {
    const ids = MAX.TROPHIES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of MAX.TROPHIES) {
      expect(MAX.art.icon[t.icon], t.id + ' icon ' + t.icon).toBeTypeOf('function');
      expect(t.name.length, t.name).toBeLessThanOrEqual(26);
      expect(t.how.length, t.how).toBeLessThanOrEqual(56);
      expect(t.joke.length, t.joke).toBeLessThanOrEqual(60);
    }
  });
});

describe('earning', () => {
  test('a fresh save has an empty shelf', () => {
    const MAX = loadGame();
    expect(MAX.save.get('trophies')).toEqual({ got: {}, met: {}, seen: 0 });
    expect(MAX.trophies.count()).toBe(0);
  });
  test('five MAX serves in a row, from real events', () => {
    const k = openKitchen();
    for (let i = 0; i < 4; i++) k.serve('smash', 'max');
    expect(k.MAX.trophies.has('maxrun')).toBe(false);
    k.serve('smash', 'max');
    expect(k.MAX.trophies.has('maxrun')).toBe(true);
    expect(k.MAX.save.get('trophies').got.maxrun).toBe(1);
  });
  test('a run is broken by anything less than MAX', () => {
    const k = openKitchen();
    for (let i = 0; i < 4; i++) k.serve('smash', 'max');
    k.serve('smash', 'good');
    for (let i = 0; i < 4; i++) k.serve('smash', 'max');
    expect(k.MAX.trophies.has('maxrun')).toBe(false);
  });
  test('finishing a shift: Clocked In, and stats such as trick shots', () => {
    const k = openKitchen();
    k.g.stats.tricks = 3;
    k.S.endShift();
    expect(k.MAX.trophies.has('first')).toBe(true);
    expect(k.MAX.trophies.has('trick3')).toBe(true);
    expect(k.MAX.trophies.has('duo')).toBe(false);
  });
  test('progress already in the save is handed out quietly, with no toast', () => {
    const MAX = loadGame(), P = MAX.progress;
    P.record(0, 2, 3, 5000, 'cook');
    MAX.trophies.progress(true);
    expect(MAX.trophies.has('boss')).toBe(true);
    expect(MAX.trophies.has('stars3')).toBe(true);
    expect(MAX.trophies.has('bosses')).toBe(false);
  });
  test('bots, demos and replays earn nothing', () => {
    const k = openKitchen();
    k.MAX.noSave = true;
    for (let i = 0; i < 5; i++) k.serve('smash', 'max');
    expect(k.MAX.trophies.has('maxrun')).toBe(false);
  });
  test('ten different walk-ins heard', () => {
    const MAX = loadGame();
    MAX.art.customerIds.slice(0, 9).forEach((type) => MAX.emit('walkin', { type }));
    expect(MAX.trophies.has('walkins')).toBe(false);
    MAX.emit('walkin', { type: MAX.art.customerIds[9] });
    expect(MAX.trophies.has('walkins')).toBe(true);
  });
});

describe('the save (docs/SAVES.md)', () => {
  test('a version 5 save migrates with an empty shelf and keeps its progress', () => {
    const MAX = loadGame(), r = MAX.save.evaluate(JSON.stringify({ version: 5, epoch: MAX.save.EPOCH, stars: { '0-0': 2 } }));
    expect(r.status).toBe('migrated');
    expect(r.data.trophies).toEqual({ got: {}, met: {}, seen: 0 });
    expect(r.data.stars['0-0']).toBe(2);
  });
  test('damaged trophy data is cleaned, not trusted', () => {
    const MAX = loadGame(), r = MAX.save.evaluate(JSON.stringify({ version: MAX.save.VERSION, epoch: MAX.save.EPOCH, trophies: { got: { first: 1, x: 'nope' }, met: [], seen: -4 } }));
    expect(r.data.trophies).toEqual({ got: { first: 1 }, met: {}, seen: 0 });
  });
});
