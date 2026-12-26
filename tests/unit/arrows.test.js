// The help arrows (MAX-090). The client can play because of them, so they must always be there, be right, and be enough to finish the game.
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame, makeContext } from '../helpers/load.mjs';
import { makeLostPlayer } from '../helpers/lost-player.mjs';

const LEVELS = ['chill', 'cook', 'max'];

describe('a lost player who only ever does what the arrow says, slowly', () => {
  test.each([
    ['one player, 0.7 s behind', 1, { react: 0.7, rest: 1 }],
    ['one player, 1.5 s behind', 1, { react: 1.5, rest: 2 }],
    ['two players, 0.7 s behind', 2, { react: 0.7, rest: 1 }],
  ])(
    '%s: finishes the whole campaign on chill at the first try',
    (_, players, slow) => {
      const MAX = loadGame(),
        g = MAX.game;
      for (let n = 0; n < 15; n++) {
        const { world, shift } = MAX.progress.next(),
          name = `${world + 1}-${shift + 1}`;
        expect(world * 3 + shift, 'the story goes on after every shift').toBe(n);
        MAX.startShift({ world, shift, players, seed: 900 + n, difficulty: 'chill' });
        MAX.input.override = makeLostPlayer(MAX, slow);
        let end = null;
        const off = MAX.on('shiftend', (d) => (end = d));
        for (let i = 0; i < 480 * 60 && g.mode === 'play'; i++) MAX.step(1 / 60);
        off();
        expect(end, `${name} never ended`).toBeTruthy();
        expect(end.stars, name).toBeGreaterThanOrEqual(1);
        expect(end.stats.served, `${name}: dishes served`).toBeGreaterThanOrEqual(2);
        expect(end.stats.lost, name).toBe(0);
        MAX.progress.record(world, shift, end.stars, end.score, 'chill');
      }
      expect(MAX.progress.unlocked(4, 2)).toBe(true);
      expect(MAX.progress.stars(4, 2)).toBeGreaterThan(0);
    },
    120000,
  );
  test.each([
    ['2.5 s behind', { react: 2.5, rest: 3 }],
    ['1.5 s behind', { react: 1.5, rest: 2 }],
    ['0.7 s behind', { react: 0.7, rest: 1 }],
  ])(
    'STORY (MAX-116, MAX-144, MAX-145), %s: every shift ends after its 3 dishes, a normal one within two minutes, bosses included',
    (_, slow) => {
      const MAX = loadGame(),
        g = MAX.game,
        took = [];
      for (let n = 0; n < 15; n++) {
        const world = (n / 3) | 0,
          shift = n % 3,
          name = `${world + 1}-${shift + 1}`;
        MAX.startShift({ world, shift, players: 1, seed: 900 + n, difficulty: 'story' });
        MAX.input.override = makeLostPlayer(MAX, slow);
        let end = null;
        const off = MAX.on('shiftend', (d) => (end = d));
        for (let i = 0; i < 240 * 60 && g.mode === 'play'; i++) MAX.step(1 / 60);
        off();
        expect(end, `${name} never ended`).toBeTruthy();
        expect(end.stars, name).toBeGreaterThanOrEqual(1);
        expect(end.stats.served, `${name}: dishes served`).toBe(3);
        if (shift < 2) expect(end.stats.burnt, `${name}: burnt`).toBe(0); // a boss juggles two cookers: food may char, it never catches fire
        expect(end.stats.fires + end.stats.sighs + end.stats.lost, `${name}: fires, sighs, walk-outs`).toBe(0);
        if (shift === 2) expect(end.boss, `${name}: boss fed`).toBe(true);
        took.push(g.t);
      }
      // The client (MAX-145): a minute to two for slower players is fine; bosses can be longer. Measured: normal shifts 55-88 s (71 on average)
      // 1.5 s behind, 68-115 s 2.5 s behind; bosses 60-127 s and 100-193 s. (2.5 s behind but pressing every 2 s never serves, on CHILL either.)
      for (let n = 0; n < 15; n++) expect(took[n], `${(n / 3 + 1) | 0}-${(n % 3) + 1} took ${Math.round(took[n])} s`).toBeLessThan(n % 3 === 2 ? 240 : 120);
      const normal = took.filter((_, n) => n % 3 < 2);
      expect(normal.reduce((a, b) => a + b) / normal.length, 'a normal shift in about a minute, or two when slow').toBeLessThan(slow.react > 2 ? 105 : 80);
    },
    120000,
  );
  test.each(['cook', 'max'])('on %s the arrows are right too: dishes go out in every kitchen, and endless', (difficulty) => {
    for (let world = 0; world < 5; world++)
      for (let shift = 0; shift < 4; shift++) {
        const k = openKitchen({ world, shift: shift % 3, endless: shift === 3, difficulty, customers: true, seed: 40 + shift });
        k.MAX.input.override = makeLostPlayer(k.MAX); // throws if an arrow points at something nobody can reach
        k.run(150);
        expect(k.g.stats.served, `${world + 1}-${shift + 1}`).toBeGreaterThanOrEqual(1);
      }
  }, 60000);
});

describe('what the arrow says', () => {
  test('there is one for every chef at every moment of every shift, with plain words', () => {
    for (const difficulty of LEVELS) {
      const k = openKitchen({ world: 1, shift: 1, players: 2, difficulty, customers: true }),
        said = new Set();
      k.MAX.input.override = makeLostPlayer(k.MAX);
      for (let i = 0; i < 1300; i++) {
        k.run(0.1);
        if (k.g.over) break;
        for (const ch of k.g.chefs) {
          const n = k.MAX.nextStep(ch.id);
          expect(n, `chef ${ch.id} at ${k.g.t}`).toBeTruthy();
          said.add(n.label);
        }
      }
      for (const s of ['GRAB NOODLES', 'PUT IT IN THE POT', 'GRAB A PLATE', 'SERVE IT!']) expect([...said]).toContain(s);
      expect([...said]).toContain(difficulty === 'chill' ? 'WAIT... MAX!' : 'WAIT... PERFECT!');
    }
  });
  test('two players get an order each, and share the work when there is only one', () => {
    const k = openKitchen({ shift: 0, players: 2, difficulty: 'chill' });
    k.customer('smash');
    k.run(0.1);
    const both = () => [0, 1].map((i) => k.MAX.nextStep(i).label);
    both();
    const one = both();
    expect(one[0]).not.toBe(one[1]);
    k.customer('cheesefries');
    expect(both().sort()).toEqual(['GRAB BEEF', 'GRAB POTATO']);
  });
  test('it sticks to one order, also when somebody else runs out of patience first', () => {
    const k = openKitchen({ shift: 0, difficulty: 'chill' });
    k.customer('smash', { patienceLeft: 50 });
    expect(k.MAX.nextStep(0).label).toBe('GRAB BEEF');
    k.customer('cheesefries', { patienceLeft: 20 });
    expect(k.MAX.nextStep(0).label).toBe('GRAB BEEF');
  });
  test('walking never changes the plan: two half-filled plates do not send a chef pacing between two crates', () => {
    const k = openKitchen({ world: 2, shift: 0, difficulty: 'chill' });
    k.customer('guac');
    const parts = k.MAX.RECIPES.guac.parts;
    [k.station('counter', (s) => s.col < 5 && s.row === 0), k.station('counter', (s) => s.col > 10 && s.row === 0)].forEach((s, i) => {
      s.item = k.S.newPlate();
      const [ing, ...steps] = parts[i].split('.');
      k.S.addToPlate(s.item, k.food(ing, steps.join('.')), 0, 0);
    });
    const said = new Set();
    for (const x of [400, 600, 800, 1000, 1200]) {
      k.standFree(x, 380);
      said.add(k.MAX.nextStep(0).label);
      said.add(k.S.plan(k.chef, 1.02).text);
    }
    expect([...said].filter((s) => s.startsWith('GRAB'))).toHaveLength(1);
  });
  test('food about to burn comes first', () => {
    const k = openKitchen({ shift: 0, difficulty: 'chill' });
    k.customer('cheesefries');
    const s = k.cook('grill', 'beef', 1.7);
    s.item.state = 'grill';
    s.item.q = 'max';
    expect(k.MAX.nextStep(0)).toMatchObject({ label: 'GRAB IT NOW!', station: s });
  });
  test('MAX-053: at the start Space does not hand you the extinguisher', () => {
    for (let world = 0; world < 5; world++)
      for (let shift = 0; shift < 3; shift++) {
        const k = openKitchen({ world, shift, players: 2 });
        k.run(0.2);
        for (const who of [0, 1]) {
          k.tap('grab', 0.05, who);
          expect(k.g.chefs[who].item && k.g.chefs[who].item.kind).not.toBe('ext');
        }
      }
  });
  test('MAX-066: counters that meet the floor only at a corner are never suggested', () => {
    for (const [world, shift, spots] of [
      [1, 1, [[3, 7], [12, 7]]],
      [2, 0, [[6, 5]]],
    ]) {
      const k = openKitchen({ world, shift });
      for (const [c, r] of spots) {
        const s = k.S.at(c, r);
        if (s.type !== 'counter') continue;
        s.item = k.food('cheese');
        k.chef.item = k.S.newPlate();
        for (const ch of k.g.chefs) expect(k.MAX.nextStep(ch.id).station).not.toBe(s);
      }
    }
  });
  test('when a boss is about to hit you it says where to run, and that place is safe', () => {
    const k = openKitchen({ world: 0, shift: 2, difficulty: 'chill' });
    k.run(2);
    k.g.boss.atkT = 99;
    const h = k.MAX.bossSim.hazard(k.g, { kind: 'slam', shape: 'circle', x: k.chef.x, y: k.chef.y, r: 92 }),
      n = k.MAX.nextStep(0);
    expect(n.label).toBe('RUN HERE!');
    expect(Math.hypot(n.x - h.x, (n.y - h.y) * 1.15)).toBeGreaterThan(92);
  });
});

describe('on the screen', () => {
  /** The words drawn on screen right now, each with how solid it was. */
  function drawn(MAX) {
    const log = [],
      out = new Map();
    let alpha = 1;
    MAX.ui.draw(makeContext(log));
    for (const [what, a] of log)
      if (what === 'globalAlpha') alpha = a;
      else if (what === 'fillText') out.set(a, alpha);
    return out;
  }
  const open = (shift) => {
    const MAX = loadGame();
    MAX.ui.show(null);
    MAX.startShift({ seed: 5, ...shift });
    for (let i = 0; i < 60; i++) MAX.step(1 / 60);
    return MAX;
  };
  test.each(LEVELS)('%s: full strength in every kitchen, boss and endless, however much was served', (difficulty) => {
    for (let world = 0; world < 5; world++)
      for (let shift = 0; shift < 4; shift++) {
        const MAX = open({ world, shift: shift % 3, endless: shift === 3, difficulty });
        MAX.game.stats.served = 50;
        const label = MAX.nextStep(0).label;
        expect(drawn(MAX).get(label), `${world + 1}-${shift + 1} ${label}`).toBe(1);
      }
  });
  test('they go away only when the player turns them off, and come back when turned on', () => {
    const MAX = open({ world: 0, shift: 1 }),
      label = MAX.nextStep(0).label,
      set = MAX.save.get('settings');
    set.arrows = false;
    expect(drawn(MAX).has(label)).toBe(false);
    set.arrows = true;
    expect(drawn(MAX).get(label)).toBe(1);
  });
  const press = (MAX, ...codes) => {
    for (const code of codes) {
      for (let i = 0; i < 60; i++) MAX.ui.update(1 / 30);
      MAX.ui.draw(makeContext());
      MAX.ui.onKey(code);
    }
    for (let i = 0; i < 60; i++) MAX.ui.update(1 / 30);
    MAX.ui.draw(makeContext());
  };
  // (the map's difficulty button is drawn over PAPER TOWN, which needs WebGL: tools/town3d.mjs sees it; here the map says there is no 3D)
  test.each(['title', 'pause', 'settings'])('the %s screen shows the difficulty', (screen) => {
    const MAX = open({ world: 0, shift: 1 });
    MAX.save.set('difficulty', 'chill');
    MAX.ui.show(screen);
    for (let i = 0; i < 60; i++) MAX.ui.update(1 / 30);
    expect([...drawn(MAX).keys()]).toContain('CHILL');
  });
  test('losing offers RETRY and TAKE IT EASIER, and the second one is CHILL, straight away, with the boss as full as it was', () => {
    const MAX = open({ world: 0, shift: 2, difficulty: 'cook' });
    MAX.save.set('difficulty', 'cook');
    MAX.ui.show('results', { score: 10, starsN: 0, stats: {}, goals: [1, 2, 3], world: 0, shift: 2, players: 1, head: 'x', boss: true, bossHp: 0.4 });
    for (let i = 0; i < 45; i++) MAX.ui.update(1 / 30); // a second and a half, not four
    const words = [...drawn(MAX).keys()];
    expect(words).toEqual(expect.arrayContaining(['RETRY', 'TAKE IT EASIER']));
    expect(words.join()).not.toMatch(/FAIL|LOSE|LOST|EASY\b/);
    press(MAX, 'ArrowRight', 'Enter');
    expect(MAX.save.get('difficulty')).toBe('chill');
    expect(MAX.game).toMatchObject({ mode: 'play', difficulty: 'chill', shift: 2 });
    expect(MAX.game.boss.hp).toBeCloseTo(0.4, 5);
  });
  test('in the pause menu an easier choice starts on resume and a harder one waits', () => {
    const MAX = open({ world: 0, shift: 1, difficulty: 'cook' });
    MAX.save.set('difficulty', 'max');
    MAX.pause();
    press(MAX, 'Escape');
    expect(MAX.game).toMatchObject({ mode: 'play', difficulty: 'cook' });
    MAX.save.set('difficulty', 'chill');
    MAX.pause();
    press(MAX, 'Escape');
    expect(MAX.game).toMatchObject({ mode: 'play', difficulty: 'chill' });
  });
});
