import { describe, expect, test } from 'vitest';
import { openKitchen, FRAME } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';

describe('two players', () => {
  const duo = (o) => openKitchen({ players: 2, ...o });
  test('each player moves their own chef', () => {
    const k = duo(),
      [a, b] = k.g.chefs;
    k.standFree(500, 380);
    k.standFree(500, 540, 1, 0, 1);
    k.walk(1, 0, 0.3, 1);
    expect(a.x).toBe(500);
    expect(b.x).toBeGreaterThan(540);
  });
  test('both can grab in the same instant', () => {
    const k = duo();
    k.standAt('crate', 'bun', 0);
    k.standAt('crate', 'cheese', 1);
    k.hold('grab', true, 0).hold('grab', true, 1).run(FRAME);
    expect(k.g.chefs.map((c) => c.item.ing)).toEqual(['bun', 'cheese']);
  });
  test('only one of them gets the last thing on a counter', () => {
    const k = duo(),
      s = k.g.stations.find(
        (q) =>
          q.type === 'counter' &&
          [
            [0, 1],
            [1, 0],
            [-1, 0],
            [0, -1],
          ].filter(([x, y]) => !k.S.isSolid(q.col + x, q.row + y)).length >= 1,
      ),
      item = (s.item = k.food('bun'));
    k.standAt(s, null, 0);
    k.standAt(s, null, 1);
    k.hold('grab', true, 0).hold('grab', true, 1).run(FRAME);
    expect(k.g.chefs.filter((c) => c.item === item)).toHaveLength(1);
    expect(s.item).toBeNull();
  });
  test('chefs walking head-on squeeze past each other', () => {
    const k = duo(),
      [a, b] = k.g.chefs;
    k.standFree(400, 380);
    k.standFree(900, 380, -1, 0, 1);
    k.pad[0].x = 1;
    k.pad[1].x = -1;
    k.run(1.8);
    expect(a.x).toBeGreaterThan(b.x);
  });
  test('a dash bumps the other chef away', () => {
    const k = duo(),
      b = k.g.chefs[1];
    k.standFree(400, 380);
    k.standFree(480, 380, -1, 0, 1);
    const x = b.x;
    k.tap('dash');
    k.run(0.2);
    expect(k.count('bump')).toBe(1);
    expect(b.x).toBeGreaterThan(x + 20);
  });
  test('two-player shifts ask for more stars and get more customers', () => {
    for (let world = 0; world < 5; world++)
      for (const shift of [0, 1, 2]) {
        const one = openKitchen({ world, shift }).g,
          two = duo({ world, shift }).g;
        two.stars.forEach((s, i) => expect(s).toBeGreaterThan(one.stars[i]));
        expect(two.level.maxDuo).toBeGreaterThanOrEqual(one.level.maxSolo);
        if (shift === 2) expect(two.boss.hpMax).toBeGreaterThan(one.boss.hpMax);
      }
  });
});

describe('keyboard and gamepad', () => {
  const read = (MAX, players) => {
    const p = MAX.input.sample({ players }, FRAME);
    return p.map((q) => ({ ...q }));
  };
  const KEYS = [
      ['KeyD', 'x', 1],
      ['KeyA', 'x', -1],
      ['KeyS', 'y', 1],
      ['KeyW', 'y', -1],
      ['Space', 'grab', true],
      ['KeyE', 'action', true],
      ['ShiftLeft', 'dash', true],
      ['KeyQ', 'max', true],
    ],
    KEYS2 = [
      ['ArrowRight', 'x', 1],
      ['ArrowLeft', 'x', -1],
      ['ArrowDown', 'y', 1],
      ['ArrowUp', 'y', -1],
      ['Enter', 'grab', true],
      ['Slash', 'action', true],
      ['ShiftRight', 'dash', true],
      ['Period', 'max', true],
    ];
  test.each([...KEYS.map((k) => [0, ...k]), ...KEYS2.map((k) => [1, ...k])])(
    'player %i key %s sets %s',
    (who, code, field, value) => {
      const MAX = loadGame();
      MAX.input.key(code, true);
      expect(read(MAX, 1)[0][field]).toBe(value);
      const two = read(MAX, 2);
      expect(two[who][field]).toBe(value);
      expect(two[1 - who][field]).toBeFalsy();
      MAX.input.key(code, false);
      expect(read(MAX, 1)[0][field]).toBeFalsy();
    },
  );
  test('a tap shorter than one frame is not lost', () => {
    const MAX = loadGame();
    MAX.input.key('Space', true);
    MAX.input.key('Space', false);
    expect(read(MAX, 1)[0].grab).toBe(true);
    expect(read(MAX, 1)[0].grab).toBe(false);
  });
  test('opposite keys cancel, diagonals are not faster', () => {
    const MAX = loadGame();
    MAX.input.key('KeyA', true);
    MAX.input.key('KeyD', true);
    expect(read(MAX, 1)[0].x).toBe(0);
    MAX.input.key('KeyA', false);
    MAX.input.key('KeyS', true);
    const { x, y } = read(MAX, 1)[0];
    expect(Math.hypot(x, y)).toBeCloseTo(1, 6);
  });
  const pad = (axes, ...on) => ({
    connected: true,
    axes,
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: on.includes(i) })),
  });
  test('gamepad: A grabs, X acts, B dashes, Y is MAX, D-pad and stick move, a resting stick does not drift', () => {
    for (const [b, field, v] of [
      [0, 'grab', true],
      [2, 'action', true],
      [1, 'dash', true],
      [3, 'max', true],
      [14, 'x', -1],
      [15, 'x', 1],
      [12, 'y', -1],
      [13, 'y', 1],
    ])
      expect(read(loadGame({ gamepads: [pad([0, 0], b)] }), 1)[0][field]).toBe(v);
    expect(read(loadGame({ gamepads: [pad([0.2, -0.1])] }), 1)[0]).toMatchObject({ x: 0, y: 0 });
    expect(read(loadGame({ gamepads: [pad([1, 0])] }), 1)[0].x).toBeCloseTo(1, 6);
  });
  test('one gamepad and two players: the gamepad is player 2; two gamepads: one each; empty slots are skipped', () => {
    const a = pad([0, 0], 0),
      b = pad([0, 0], 1);
    expect(read(loadGame({ gamepads: [null, a] }), 2).map((p) => p.grab)).toEqual([false, true]);
    const two = read(loadGame({ gamepads: [a, b] }), 2);
    expect(two[0]).toMatchObject({ grab: true, dash: false });
    expect(two[1]).toMatchObject({ grab: false, dash: true });
  });
  test('leaving the window pauses the game and lets go of every key', () => {
    const MAX = loadGame();
    MAX.startShift({ seed: 1 });
    MAX.input.key('KeyD', true);
    MAX.__fire('blur');
    expect(MAX.game.mode).toBe('pause');
    expect(read(MAX, 1)[0].x).toBe(0);
  });
});
