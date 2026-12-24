// The duel ONE MORE SECOND (MAX-095): its rules, driven by hand in plain Node. It must be fair to readers and kind to everybody else.
import { describe, expect, test } from 'vitest';
import { EXTRAS, FACES, MOODS } from '../../src/art/encora/faces.js';
import { BITS, deal } from '../../src/art/encora/rig.js';
import { LINES } from '../../src/modes/one-more-second/lines.js';
import { again, button, GAGS, hold, HOLD, letGo, newDuel, newRound, press, tick } from '../../src/modes/one-more-second/rules.js';

const DT = 1 / 60,
  run = (g, until, limit = 60) => {
    for (let t = 0; t < limit; t += DT) {
      if (until(g)) return true;
      tick(g, DT);
    }
    return false;
  },
  /** Plays until a duel ends. player(g) is asked 60 times a second whether to press. Returns the result and who won each round. */
  duel = (seed, player, o = {}, most = 99) => {
    let end = null;
    const g = newDuel({ seed, done: (r) => (end = r), ...o }),
      rounds = [];
    let seen = 0;
    button(g);
    for (let i = 0; i < 60 * 900 && !end && rounds.length < most; i++) {
      tick(g, DT);
      if (g.mode === 'cook' && player(g)) button(g);
      if (g.mode === 'result' && seen !== g.rounds) {
        seen = g.rounds;
        rounds.push(g.lost === 0);
      }
    }
    return { g, end, rounds };
  },
  after = (ready, wait) => {
    let since = 0;
    return (g) => {
      if (!ready(g)) since = g.t;
      return ready(g) && g.t - since >= wait;
    };
  },
  reader = (wait) => after((g) => g.tell > 0.6, wait),
  masher = (g) => Math.floor(g.t * 5) !== Math.floor((g.t - DT) * 5),
  seeds = Array.from({ length: 10 }, (_, i) => i + 1);

describe('a round', () => {
  test('a raw egg cannot be pulled, so an eager thumb costs nothing', () => {
    const g = newDuel({ seed: 3 });
    button(g);
    run(g, () => g.mode === 'cook');
    button(g);
    expect(g.mode).toBe('cook');
    run(g, () => g.heat > 0.31);
    button(g);
    expect(g.mode).toBe('hold');
    expect(g.hold.who, 'she is the one left holding').toBe(0);
  });

  test('nobody pulls: it burns both, you lose one nerve and she takes the sauce', () => {
    const g = newDuel({ seed: 3 });
    button(g);
    g.herPull = 999;
    expect(run(g, () => g.mode === 'result')).toBe(true);
    expect(g.burnt).toBe(true);
    run(g, () => g.rounds === 2);
    expect([g.nerve, g.sauce]).toEqual([4, 1]);
  });

  test('left holding, you win by lasting one more second and lose if the fire comes first', () => {
    for (const [left, wins] of [
      [HOLD + 0.1, true],
      [HOLD - 0.1, false],
    ]) {
      const g = newDuel({ seed: 3 });
      button(g);
      run(g, () => g.mode === 'cook' && g.heat > 0.8);
      g.fireAt = g.clock + left;
      g.herPull = 0;
      run(g, () => g.mode === 'result');
      expect(g.burnt).toBe(!wins);
      run(g, () => g.rounds === 2);
      expect([g.nerve, g.sauce]).toEqual(wins ? [5, 1] : [4, 0]);
    }
  });

  test.each(GAGS)('losing the pot, gag "%s": it ends by itself, and the geese cost you nothing', (gag) => {
    const g = newDuel({ seed: 4 });
    button(g);
    g.hands[GAGS.join('|')] = { left: [gag], last: null };
    run(g, () => g.heat > 0.4);
    button(g);
    expect(run(g, () => g.rounds === 2)).toBe(true);
    expect(g.nerve).toBe(gag === 'geese' ? 5 : 4);
    expect(g.sauce).toBe(0);
  });

  test('the same seed and the same presses give the same duel', () => {
    const a = duel(7, reader(0.4)),
      b = duel(7, reader(0.4));
    expect([a.end, a.rounds, a.g.t]).toEqual([b.end, b.rounds, b.g.t]);
  });
});

describe('her pupils tell the truth', () => {
  test('big while it is safe to wait, pinpricks in both eyes before every fire, and her eyes stay open', () => {
    for (const seed of seeds.slice(0, 4)) {
      const g = newDuel({ seed });
      button(g);
      g.learned = seed % 2 === 0;
      newRound(g);
      g.herPull = 999;
      run(g, () => g.mode === 'cook' && g.mt > 0.6);
      while (g.mode === 'cook') {
        const left = g.fireAt - g.clock;
        if (left > g.lead + 0.1) expect(g.her.S.v.pu).toBeGreaterThan(1);
        else if (left < g.lead - 0.5) {
          expect(g.her.S.v.pu).toBeLessThan(0.45);
          expect(g.her.S.v.puR).toBeLessThan(0.2);
          expect(Math.min(g.her.S.v.eoL, g.her.S.v.eoR)).toBeGreaterThan(0.4);
        }
        tick(g, DT);
      }
    }
  });

  test.each([0.35, 0.6, 0.9])('somebody who pulls %s s after they shrink wins nearly every round, at any sauce', (wait) => {
    const all = seeds.slice(0, 3).flatMap((s) => duel(s, reader(wait)).rounds);
    expect(all.filter(Boolean).length / all.length).toBeGreaterThan(0.9);
  });
});

describe('kind to beginners', () => {
  test('a mixed crowd of first-timers wins about half of the first three rounds', () => {
    const crowd = [() => masher, () => (g) => g.stage >= 1, () => after((g) => g.stage >= 2, 0.5), () => after((g) => g.stage >= 3, 0.6), () => after((g) => g.stage >= 3, 1.8), () => () => false],
      won = crowd.flatMap((p) => seeds.slice(0, 6).flatMap((s) => duel(s, p(), {}, 3).rounds)),
      share = won.filter(Boolean).length / won.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.75);
  }, 30000);

  test('nobody who presses a button loses three rounds running', () => {
    for (const s of seeds.slice(0, 4)) for (const p of [masher, (g) => g.stage >= 1]) expect(duel(s, p).rounds.join()).not.toContain('false,false,false');
  }, 30000);
});

describe('the duel', () => {
  test('ends in both directions and reports once; then the player may go again', () => {
    const win = duel(2, reader(0.5));
    expect(win.end).toMatchObject({ won: true, sauce: 5 });
    expect(win.end.nerve).toBeGreaterThan(0);
    const lose = duel(2, masher, { nerve: 1 });
    expect(lose.end).toMatchObject({ won: false, nerve: 0 });
    let n = 0;
    lose.g.done = () => n++;
    run(lose.g, () => lose.g.mt > 2);
    expect(n).toBe(0);
    press(lose.g, 800, 850);
    expect(lose.g).toMatchObject({ mode: 'intro', nerve: 1, sauce: 0, rounds: 1 });
    again(lose.g);
    expect(lose.g.learned, 'no more training wheels').toBe(true);
  });

  test('a click on her is a poke, anywhere else pulls', () => {
    const g = newDuel({ seed: 5 });
    press(g, 800 + g.her.head().x, 634 + g.her.head().y + 40);
    expect([g.mode, !!g.drag]).toEqual(['attract', true]);
    g.drag = null;
    press(g, 120, 600);
    expect(g.mode).toBe('intro');
  });

  test('she does not repeat herself: every choice comes up once before any comes back', () => {
    const S = { seed: 5 },
      list = ['a', 'b', 'c', 'd'];
    let last = '';
    for (let round = 0; round < 6; round++) {
      const got = list.map(() => deal(S, 'k', list));
      expect([...got].sort()).toEqual(list);
      expect(got[0]).not.toBe(last);
      last = got[3];
    }
  });
});

describe('what it is made of', () => {
  test('every line is plain ASCII and fits its bubble', () => {
    for (const [k, list] of Object.entries(LINES))
      for (const l of list) for (const s of l) expect(s, k).toMatch(/^[\x20-\x7e]{0,62}$/);
  });

  test('every face is complete, and every idle turn ends', () => {
    for (const f of [...MOODS, ...EXTRAS]) for (const [k, v] of Object.entries(FACES[f])) if (!['noLook', 'still'].includes(k)) expect(Number.isFinite(v), `${f}.${k}`).toBe(true);
    for (const name in BITS) {
      const { her } = newDuel({ seed: 9 });
      her.event({ type: 'bit', name });
      for (let i = 0; i < 60 * 6; i++) her.update(DT, { mood: 'neutral' });
      expect([her.S.bit, her.S.hold, her.S.face], name).toEqual([null, 0, 'neutral']);
    }
  });
});

describe('the short duel of the story', () => {
  const short = { top: 1, nerve: 2, once: true };
  test('two good pulls win it, and the next press leaves instead of starting again', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { g, end, rounds } = duel(seed, reader(0.25), short);
      expect(end.won).toBe(true);
      expect(rounds.length).toBe(2);
      run(g, () => g.mt > 2);
      button(g);
      expect(g.quit).toBe(true);
      expect(g.mode).toBe('over');
    }
  });
  test('it always ends soon, also for somebody who presses at once every time', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { end, rounds } = duel(seed, (g) => g.heat > 0.31, short);
      expect(end).not.toBeNull();
      expect(rounds.length).toBeLessThanOrEqual(7);
    }
  });
});

// MAX-118: hold to cook, let go to pull. The rules a stranger reads off the screen in five seconds.
describe('hold mode', () => {
  const play = (seed, letGoWhen, o = {}, most = 6) => {
    let end = null;
    const g = newDuel({ seed, hold: true, done: (r) => (end = r), ...o }), rounds = [];
    let seen = 0;
    hold(g);
    for (let i = 0; i < 60 * 900 && !end && rounds.length < most; i++) {
      tick(g, DT);
      const mine = g.mode === 'hold' && g.hold.who === 1;
      if (g.down && g.mode === 'cook' && letGoWhen(g)) letGo(g);
      if (!g.down && (g.mode === 'cook' || g.mode === 'over') && !mine) hold(g);
      if (g.mode === 'result' && seen !== g.rounds) { seen = g.rounds; rounds.push(g.lost === 0); }
    }
    return { g, end, rounds };
  };
  test('the egg only cooks while you hold, and letting go of a raw egg pulls nothing', () => {
    const g = newDuel({ seed: 3, hold: true });
    hold(g); letGo(g);
    run(g, () => g.mode === 'cook');
    run(g, () => false, 2);
    expect(g.clock).toBe(0);
    hold(g); run(g, () => g.heat > 0.1); letGo(g);
    expect(g.mode).toBe('cook');
    hold(g); run(g, () => g.heat > 0.35); letGo(g);
    expect([g.mode, g.hold.who]).toEqual(['hold', 0]);
  });
  test('she pulls first: keep holding through the count and you win; let go inside it and she does', () => {
    for (const keep of [true, false]) {
      const g = newDuel({ seed: 3, hold: true });
      hold(g); run(g, () => g.mode === 'cook' && g.heat > 0.5);
      g.fireAt = g.clock + 5; g.herPull = g.clock + 0.1;
      run(g, () => g.mode === 'hold');
      expect(g.hold.who).toBe(1);
      if (!keep) { run(g, () => g.hold.t > 0.3); letGo(g); }
      run(g, () => g.mode === 'result');
      expect([g.burnt, g.lost === 0]).toEqual([false, keep]);
    }
  });
  test('somebody who lets go when the pupils go tiny wins nearly every round', () => {
    for (const late of [0, 0.4]) {
      const all = seeds.slice(0, 5).flatMap((s) => play(s, after((g) => g.tell > 0.6, late)).rounds);
      expect(all.filter(Boolean).length / all.length, 'late ' + late).toBeGreaterThan(0.85);
    }
  });
  test('somebody who never lets go burns, loses a nerve, and the duel still ends', () => {
    const r = play(2, () => false, { nerve: 2 }, 9);
    expect(r.end).toMatchObject({ won: false, nerve: 0 });
  });
});
