// TASTE TRIAL (MAX-173): the data of every trial holds together, and nobody can lose.
import { describe, expect, test } from 'vitest';
import { TRIALS, start, fire, answer, grade, parts, proves } from '../../src/ui/trial/trials.js';
import { CASES } from '../../src/ui/overworld3d/casebook.js';
import { ROOM_PROPS } from '../../src/ui/overworld3d/rooms.js';

const BANNED = /objection|class trial|nonstop|truth bullet|rebuttal|hangman|closing argument|panic talk|danganronpa|monokuma/i;

describe('every trial', () => {
  TRIALS.forEach((T, w) => {
    if (!T) return;
    test('room ' + w + ': 3 to 5 beats, each with a take that a card proves wrong, every speaker in the ring', () => {
      expect(T.beats.length).toBeGreaterThanOrEqual(3); expect(T.beats.length).toBeLessThanOrEqual(5);
      const cast = new Set(T.cast.map((m) => m.id)), cards = new Set(T.cards.map((c) => c.id));
      for (const b of T.beats) {
        expect(cast.has(b.who)).toBe(true); expect(b.claims.length).toBeGreaterThanOrEqual(2);
        expect(b.claims.some((q) => q.lie)).toBe(true); expect(b.claims.some((q) => !q.lie)).toBe(true); // something to get wrong, something to get right
        for (const q of b.claims) { if (q.lie) expect(cards.has(q.lie)).toBe(true); expect(parts(q.s).some((p) => p.hot)).toBe(true); } // every take has a hot phrase, true or not
        expect(b.hint.length).toBeGreaterThan(10); expect(b.hit.call.length).toBeGreaterThan(3);
      }
      for (const r of T.reveal) expect(cast.has(r.who) || r.who === T.judge).toBe(true);
    });
    test('room ' + w + ': its cards come from the case, its props from the room', () => {
      for (const c of T.cards) expect(c.clue === CASES[w].culprit || CASES[w].clues[c.clue] != null).toBe(true);
      for (const m of T.cast) if (m.art === 'prop') expect(ROOM_PROPS[w]).toContain(m.kind);
    });
    test('room ' + w + ': the culprit is its own case\'s, and it cracks first', () => { expect(T.reveal[0].who).toBe(CASES[w].culprit); expect(T.cast.map((m) => m.id)).toContain(CASES[w].culprit); });
    test('room ' + w + ': our own words only', () => { expect(JSON.stringify(T)).not.toMatch(BANNED); });
  });
});

test('a trial for every room, each with its own stamp joke', () => {
  expect(TRIALS.length).toBe(CASES.length); expect(new Set(TRIALS.map((T) => T.stampSub)).size).toBe(TRIALS.length); expect(new Set(TRIALS.map((T) => T.sub)).size).toBe(TRIALS.length); for (const T of TRIALS) expect(T.place.length).toBeGreaterThan(2);
});

describe('playing one', () => {
  const T = TRIALS[0];
  test('the right card at the right take wins each beat; the last one ends it', () => {
    const st = start(T, ['cust-1']); expect(st.found[0]).toBe(true); expect(st.found[1]).toBe(false);
    T.beats.forEach((b, i) => { const a = answer(b, T), r = fire(st, T, a.card, a.claim); expect(r.ok).toBe(true); expect(r.end).toBe(i === T.beats.length - 1); });
    expect(st.done).toBe(true); expect(grade(st)).toBe("CHEF'S KISS");
  });
  test('a wrong pick is a joke and a hint, never an end; after two the answer is offered', () => {
    const st = start(T); const b = T.beats[0], okClaim = b.claims.findIndex((q) => !q.lie);
    const r1 = fire(st, T, 0, okClaim); expect(r1.ok).toBe(false); expect(r1.hint).toBe(b.hint); expect(r1.help).toBe(false); expect(st.beat).toBe(0);
    const r2 = fire(st, T, 0, okClaim); expect(r2.help).toBe(true);
    for (let i = 0; i < 50; i++) fire(st, T, 0, okClaim); expect(st.done).toBe(false); expect(st.beat).toBe(0); // you cannot lose, however wrong
    const a = answer(b, T); expect(proves(b, a.claim, T.cards[a.card].id)).toBe(true); expect(fire(st, T, a.card, a.claim).ok).toBe(true);
    expect(grade(st)).toBe('MEDIUM RARE');
  });
});
