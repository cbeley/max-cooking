import fs from 'node:fs';
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';
import { lists, record, replay } from '../helpers/trace.mjs';

const golden = JSON.parse(fs.readFileSync(new URL('../golden/golden.json', import.meta.url), 'utf8')),
  SHIFT = { world: 1, shift: 1, players: 2, seed: 77 },
  inputs = record(SHIFT, 45, 5),
  first = replay(SHIFT, inputs);

describe('same seed and same buttons give the same game', () => {
  test('twice in a row', () => {
    expect(first.checkpoints.length).toBe(4);
    expect(replay(SHIFT, inputs)).toEqual(first);
  });
  test('a different seed gives a different game', () => {
    expect(replay({ ...SHIFT, seed: 78 }, inputs).end).not.toBe(first.end);
  });
  test('a different button press gives a different game', () => {
    const other = inputs.slice();
    other[0] = '30:uk0 ' + other[0];
    expect(replay(SHIFT, other).end).not.toBe(first.end);
  });
  test('whatever Math.random does: gameplay chance comes only from the seed', () => {
    expect(replay(SHIFT, inputs, { MAX: loadGame({ noise: 999 }) })).toEqual(first);
  });
  test('with drawing, effects and menus running or not', () => {
    const MAX = loadGame({ reactions: true });
    MAX.ui.show(null);
    expect(
      replay(SHIFT, inputs, {
        MAX,
        everyFrame: (M, n) => {
          M.fx.update(1 / 60);
          if (n % 5 === 0) M.render(M.__window.document.getElementById('game').getContext('2d'));
        },
      }),
    ).toEqual(first);
  });
  test('after other shifts were played in the same sitting', () => {
    const MAX = loadGame();
    replay({ world: 4, shift: 2, players: 1, seed: 9, upgrades: ['pyro', 'skates'] }, inputs, { MAX });
    replay({ world: 0, shift: 0, endless: true, players: 2, seed: 3, difficulty: 'max' }, inputs, { MAX });
    expect(replay(SHIFT, inputs, { MAX })).toEqual(first);
  });
});

describe('golden runs: the game still plays exactly as it did when they were recorded', () => {
  // If a rule, number or kitchen changed on purpose: node tools/golden.mjs --update. During a reorganisation a difference is a bug. The first differing checkpoint shows when it went wrong.
  test.each(golden.runs)('$name', ({ shift, inputs: buttons, result }) => {
    expect(replay(shift, buttons)).toEqual(result);
  });
  test('the recordings are real games, not a chef standing about', () => {
    for (const { name, result } of golden.runs) expect(result.stats.served, name).toBeGreaterThan(0);
    const sum = (k) => golden.runs.reduce((n, r) => n + r.result.stats[k], 0);
    for (const k of ['throws', 'burnt', 'fires', 'putOut', 'chops', 'maxModes']) expect(sum(k), k).toBeGreaterThan(0);
  });
  test('lists keep their order (chance picks by position); new entries are welcome', () => {
    const now = lists();
    for (const [name, ids] of Object.entries(golden.lists))
      expect(
        now[name].filter((id) => ids.includes(id)),
        name,
      ).toEqual(ids);
  });
});
