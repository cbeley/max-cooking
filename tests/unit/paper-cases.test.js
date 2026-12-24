// PAPER TOWN (MAX-155): one MISSING SPICE case per dining room. The cases are data plus small rules (casebook.js); the drawing and the
// pokes in 3D are checked in WebKit by tools/town3d.mjs.
import { describe, expect, test } from 'vitest';
import { CASES, ALL_CLOSED, clueKey, fresh, open, tick, pokeCase } from '../../src/ui/overworld3d/casebook.js';
import { ROOM_PROPS } from '../../src/ui/overworld3d/rooms.js';

describe('the casebook', () => {
  test('five cases, one per room, each 20 to 45 seconds, each with its own culprit and missing thing', () => {
    expect(CASES).toHaveLength(5); expect(ROOM_PROPS).toHaveLength(5);
    CASES.forEach((cs, w) => {
      expect(cs.limit).toBeGreaterThanOrEqual(20); expect(cs.limit).toBeLessThanOrEqual(45);
      expect(ROOM_PROPS[w]).toContain(cs.culprit); expect(cs.culprit).not.toBe('casefile');
      for (const k of ['what', 'word', 'file', 'found', 'after', 'hint', 'open', 'solved', 'cold']) expect(typeof cs[k] === 'string' && cs[k].length > 0, w + ' ' + k).toBe(true);
    });
    expect(new Set(CASES.map((q) => q.culprit)).size).toBe(5); expect(new Set(CASES.map((q) => q.what)).size).toBe(5);
  });
  test('every clue comes from something that is in that room, and the culprit is never a clue of its own case', () => {
    CASES.forEach((cs, w) => {
      const ok = new Set([...ROOM_PROPS[w], 'cust-0', 'cust-1', 'cust-2', 'cust-3', 'cust-4', 'ticket', 'friend']);
      for (const k of Object.keys(cs.clues)) expect(ok.has(k), 'room ' + w + ': ' + k).toBe(true);
      expect(cs.clues[cs.culprit]).toBeUndefined();
      expect(Object.keys(cs.clues).length).toBeGreaterThanOrEqual(8); // plenty to poke in 20 to 45 seconds
    });
  });
  test('lines fit a speech bubble and keep the house rules', () => {
    const all = CASES.flatMap((cs) => [cs.file, cs.found, cs.after, cs.hint, cs.open, cs.solved, cs.cold, ...Object.values(cs.clues)]).concat(ALL_CLOSED);
    for (const l of all) { expect(l.length, l).toBeLessThanOrEqual(120); expect(/raccoon/i.test(l)).toBe(false); }
  });
  test('tickets and friends are one clue each', () => {
    expect(clueKey('ticket2')).toBe('ticket'); expect(clueKey('p_seat-rosa')).toBe('friend'); expect(clueKey('rf-baron')).toBe('friend'); expect(clueKey('cust-3')).toBe('cust-3');
  });
});

describe('a case, start to finish', () => {
  test('clues count once each; the culprit closes it with the time taken', () => {
    const st = fresh(); expect(pokeCase(st, 'plant')).toBeNull(); // nothing while closed
    expect(open(st, 0)).toBe(true); expect(open(st, 1)).toBe(false); // one at a time
    tick(st, 3.4); expect(pokeCase(st, 'plant').line).toMatch(/plant/i); pokeCase(st, 'plant'); pokeCase(st, 'ticket0'); pokeCase(st, 'ticket2'); expect(st.clues).toBe(2);
    expect(pokeCase(st, 'helmet')).toBeNull(); // another room's thing
    const r = pokeCase(st, 'jukebox'); expect(r.solved).toBe(true); expect(r.secs).toBe(3); expect(st.on).toBe(false);
  });
  test('it goes cold when time runs out, and only then', () => {
    CASES.forEach((cs, w) => { const st = fresh(); open(st, w); expect(tick(st, cs.limit - 0.1)).toBe(false); expect(st.on).toBe(true); expect(tick(st, 0.2)).toBe(true); expect(st.on).toBe(false); expect(pokeCase(st, cs.culprit)).toBeNull(); });
  });
  test('a quick solve still takes at least a second', () => { const st = fresh(); open(st, 4); tick(st, 0.2); expect(pokeCase(st, 'helmet').secs).toBe(1); });
});
