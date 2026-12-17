// Encora in the corner (MAX-089): how she answers the kitchen's events. Nothing here draws.
import { expect, test } from 'vitest';
import { FACES } from '../../src/art/encora/faces.js';
import { ACTS, EVENTS, makeCorner, SAYS } from '../../src/modes/encora-corner/rules.js';

test('every act has a real face and short plain words', () => {
  for (const [k, [, face, , words]] of Object.entries(ACTS)) expect([!!FACES[face], !!SAYS[words]], k).toEqual([true, true]);
  for (const s of Object.values(SAYS).flat()) expect(s).toMatch(/^[\x20-\x7e]{1,24}$/);
});

test('MAX pulls pour the sauce, up to 4, and a new shift sobers her up', () => {
  const S = makeCorner();
  for (let i = 0; i < 3; i++) S.on('pull', { q: 'max' });
  expect([S.sauce, S.her.S.face]).toEqual([1, 'thrilled']);
  for (let i = 0; i < 40; i++) S.on('pull', { q: 'max' });
  expect(S.sauce).toBe(4);
  S.on('shiftstart');
  expect([S.sauce, S.pulls]).toEqual([0, 0]);
});

test('a fire beats a plate served, and not the other way round; then she calms down', () => {
  const S = makeCorner();
  S.on('serve', { q: 'good' });
  expect(S.act).toBe('serve');
  S.on('fire');
  S.on('serve', { q: 'max' });
  expect([S.act, S.her.S.face]).toEqual(['fire', 'mindblown']);
  for (let i = 0; i < 60 * 14; i++) S.update(1 / 60, {});
  expect([S.mood, S.her.S.mood, S.busy]).toEqual(['neutral', 'neutral', 0]);
});

test('a storm of events, with or without details, never breaks her', () => {
  const S = makeCorner();
  for (let i = 0; i < 3000; i++) {
    S.on(EVENTS[(i * 7) % EVENTS.length], i % 3 ? { q: 'max', stage: 'max', n: 3 } : undefined);
    S.update(1 / 30, { combo: i % 5, maxT: i % 2, chefs: [{ x: i % 1600, y: 500 }] });
    expect(Number.isFinite(S.her.S.v.hx + S.her.S.v.ha + S.her.S.locks[0][5].x)).toBe(true);
  }
});
