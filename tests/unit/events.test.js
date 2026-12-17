import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { knownBug } from '../helpers/known-bug.mjs';
import { emittedEvents, listenedEvents, loadGame } from '../helpers/load.mjs';
import { makePlayer } from '../helpers/player.mjs';

const KNOWN = {},
  emitted = emittedEvents(),
  listened = listenedEvents(loadGame());

describe('events', () => {
  test('the check can see the code', () => {
    expect(emitted.size).toBeGreaterThan(30);
    expect(listened.length).toBeGreaterThan(30);
  });
  for (const name of listened)
    (KNOWN[name] ? (n, f) => knownBug(KNOWN[name], n, f) : test)(
      `somebody listens for "${name}", so somebody must send it`,
      () => {
        expect([...emitted]).toContain(name);
      },
    );

  test('in real play every position is a real place on the screen', () => {
    const seen = new Set(),
      wrong = new Set();
    for (let world = 0; world < 5; world++)
      for (const shift of [1, 2]) {
        const MAX = loadGame();
        MAX.on('*', (d, name) => {
          seen.add(name);
          for (const f of ['x', 'y']) if (f in d && !(Math.abs(d[f] - 800) < 1000)) wrong.add(`${name}.${f} = ${d[f]}`);
        });
        const g = MAX.startShift({ world, shift, players: 2, seed: 7, difficulty: 'cook' });
        MAX.input.override = makePlayer(MAX);
        for (let i = 0; i < 12000 && g.mode === 'play'; i++) MAX.step(1 / 60);
      }
    expect([...wrong]).toEqual([]);
    for (const name of [
      'grab',
      'drop',
      'chop',
      'chopdone',
      'cookstart',
      'cookstage',
      'pull',
      'plate',
      'serve',
      'customer_in',
      'combo',
      'tick',
      'shiftstart',
      'shiftend',
      'step',
      'boss_in',
      'boss_hit',
      'boss_attack',
      'gimmick',
    ])
      expect(seen, name).toContain(name);
  }, 30000);
  test('a listener that breaks does not stop the others', () => {
    const { MAX } = openKitchen();
    const heard = [];
    MAX.__window.console.error = () => {};
    MAX.on('probe', () => {
      throw new Error('boom');
    });
    MAX.on('probe', () => heard.push(1));
    MAX.emit('probe');
    expect(heard).toEqual([1]);
  });
  test('unsubscribing works', () => {
    const { MAX } = openKitchen();
    let n = 0;
    const off = MAX.on('probe', () => n++);
    MAX.emit('probe');
    off();
    MAX.emit('probe');
    expect(n).toBe(1);
  });
});

describe('screens', () => {
  const SCREENS = ['title', 'players', 'map', 'endless', 'howto', 'cookbook', 'draft', 'pause', 'settings'];
  const show = (MAX, name, data) => {
    MAX.ui.show(name, data);
    for (let i = 0; i < 90; i++) {
      MAX.ui.update(1 / 30);
      MAX.fx.update(1 / 30);
      MAX.draw();
    }
  };
  test.each(SCREENS)('%s draws without errors', (name) => {
    const MAX = loadGame({ reactions: true });
    show(MAX, name);
  });
  test.each([0, 1, 2, 3, 4])('a whole shift in world %i draws, with effects and results, without errors', (world) => {
    const MAX = loadGame({ reactions: true });
    MAX.ui.show(null);
    MAX.startShift({ world, shift: 2, players: 2, seed: 3, difficulty: 'cook' });
    MAX.input.override = makePlayer(MAX);
    let t = 0;
    while (!MAX.game.over && t < 400) {
      if (MAX.ui.cardWaits) MAX.ui.onKey('Space'); // the shift card waits for the player (MAX-119)
      MAX.ui.update(1 / 20);
      MAX.fx.update(1 / 20);
      MAX.update(1 / 20);
      if (Math.round(t * 20) % 10 === 0) MAX.draw();
      t += 1 / 20;
    }
    expect(MAX.game.over).toBe(true);
    for (let i = 0; i < 200; i++) {
      MAX.ui.update(1 / 20);
      MAX.fx.update(1 / 20);
      MAX.draw();
    }
    expect(MAX.ui.screen).toBe('results');
  });
});
