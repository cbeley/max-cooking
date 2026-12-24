// FIVE STOVE STREET, the overworld (MAX-126): Max walks, the auto-walk is fast, friends with a question stand in the way, and ENTER always gets you cooking.
import { describe, expect, test } from 'vitest';
import * as Wk from '../../src/ui/overworld/walk.js';
import { loadGame, makeContext } from '../helpers/load.mjs';

const DT = 1 / 60;
const still = { x: 0, y: 0 };
/** Runs the auto-walk to its end; returns { t, last } (last: what the final step reported). */
function run(me, people = [], max = 10) { let t = 0, last = {}; while (me.auto && t < max) { last = Wk.step(me, DT, still, people); t += DT; if (last.bump) break; } return { t, last }; }

describe('walking the street', () => {
  test('every stop is a different place inside the street, and stopAt gives the same object each time', () => {
    expect(Wk.STOPS.length).toBe(15);
    for (const p of Wk.STOPS) { expect(p.x).toBeGreaterThanOrEqual(Wk.BOX.x0); expect(p.x).toBeLessThanOrEqual(Wk.BOX.x1); expect(p.y).toBeGreaterThanOrEqual(Wk.BOX.y0); expect(p.y).toBeLessThanOrEqual(Wk.BOX.y1); expect(Wk.stopAt(p.w, p.s)).toBe(p); }
    for (const a of Wk.STOPS) for (const b of Wk.STOPS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(Wk.ON * 2);
  });
  test('the auto-walk gets anywhere to any stop in under a second, and lands on it', () => {
    const from = [{ x: 70, y: Wk.LANE }, ...Wk.STOPS.map((p) => Wk.besideStop(p.w, p.s)), { x: 1550, y: 740 }];
    for (const a of from) for (const p of Wk.STOPS) {
      const me = Wk.walker(a); Wk.goTo(me, p); const { t, last } = run(me);
      expect(t).toBeLessThan(Wk.AUTO.time + 0.1); expect(last.arrive).toBe(p); expect(Wk.standing(me)).toBe(p);
    }
  });
  test('coming back from a shift, Max waits beside its plate, not on it: ENTER means the next shift', () => {
    for (const p of Wk.STOPS) expect(Wk.standing(Wk.besideStop(p.w, p.s))).toBe(null);
    for (const p of Wk.STOPS) expect(Wk.standing(Wk.spawn({ world: p.w, shift: p.s }))).toBe(null);
  });
  test('somebody with a question in the way stops the auto-walk with a bump; a passer-by does not', () => {
    for (let i = 1; i < 15; i++) {
      const n = Wk.STOPS[i], prev = Wk.STOPS[i - 1], at = Wk.inTheWay({ world: n.w, shift: n.s });
      const me = Wk.walker(Wk.besideStop(prev.w, prev.s)); Wk.goTo(me, n); const r = run(me, [{ id: 'q', x: at.x, y: at.y, r: 46, block: true }]);
      expect(r.last.bump && r.last.bump.id).toBe('q'); expect(me.auto).toBe(null);
      const me2 = Wk.walker(Wk.besideStop(prev.w, prev.s)); Wk.goTo(me2, n); expect(run(me2, [{ id: 'p', x: at.x, y: at.y, r: 46 }]).last.arrive).toBe(n);
    }
  });
  test('a direction takes over from the auto-walk at once', () => {
    const me = Wk.walker({ x: 70, y: Wk.LANE }); Wk.goTo(me, Wk.STOPS[14]); Wk.step(me, DT, still); expect(me.auto).not.toBe(null);
    Wk.step(me, DT, { x: 0, y: -1 }); expect(me.auto).toBe(null);
  });
  test('by hand he never leaves the street and never walks through anybody', () => {
    const me = Wk.walker({ x: 800, y: 600 }), guy = { id: 'g', x: 800, y: 700, r: 46 };
    for (const d of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]) for (let i = 0; i < 400; i++) { Wk.step(me, DT, { x: d[0], y: d[1] }, [guy]); expect(Math.hypot(me.x - guy.x, (me.y - guy.y) * 1.6)).toBeGreaterThan(44); }
    expect(me.x).toBeGreaterThanOrEqual(Wk.BOX.x0); expect(me.y).toBeLessThanOrEqual(Wk.BOX.y1);
  });
});

describe('the map screen is the street', () => {
  const tick = (MAX, s) => { for (let t = 0; t < s; t += 1 / 30) { MAX.ui.update(1 / 30); MAX.ui.draw(makeContext()); } };
  /** Somebody who has seen the story: this is about walking, not scenes. */
  const loadVet = () => { const MAX = loadGame({ reactions: true }), b = MAX.save.get('story'); for (const k of MAX.STORY.order) b.seen[k] = 1; MAX.save.commit(); return MAX; };
  const key = (MAX, code, down = true) => MAX.__fire(down ? 'keydown' : 'keyup', { code, key: code });
  test('ENTER on the map: Max runs to the next shift and it starts, in about a second', () => {
    const MAX = loadVet(); const st = MAX.save.get('stars'); st['0-0'] = 2; MAX.save.commit();
    MAX.ui.show('map'); tick(MAX, 0.5); key(MAX, 'Enter'); key(MAX, 'Enter', false);
    let t = 0; while (MAX.ui.screen && t < 3) { tick(MAX, 0.1); t += 0.1; }
    expect(MAX.ui.screen).toBe(null); expect([MAX.game.world, MAX.game.shift]).toEqual([0, 1]); expect(t).toBeLessThan(2);
  });
  test('the arrows walk him; a plate he walks onto is what ENTER cooks', () => {
    const MAX = loadVet(); const st = MAX.save.get('stars'); st['0-0'] = 2; st['0-1'] = 1; MAX.save.commit();
    MAX.ui.show('map'); tick(MAX, 0.5); const me = MAX.overworld.me, x0 = me.x;
    key(MAX, 'ArrowLeft'); tick(MAX, 0.4); key(MAX, 'ArrowLeft', false); tick(MAX, 0.3); expect(me.x).toBeLessThan(x0 - 60);
    const p = Wk.stopAt(0, 0); me.x = p.x; me.y = p.y; key(MAX, 'Space'); key(MAX, 'Space', false);
    let t = 0; while (MAX.ui.screen && t < 3) { tick(MAX, 0.1); t += 0.1; }
    expect([MAX.game.world, MAX.game.shift]).toEqual([0, 0]);
  });
  test('the street draws at every point of the campaign, with whoever is standing in it, fresh save to the end', () => {
    for (let n = 0; n <= 15; n++) {
      const MAX = loadGame({ reactions: true }), st = MAX.save.get('stars'); for (let i = 0; i < n; i++) st[((i / 3) | 0) + '-' + (i % 3)] = 2; MAX.save.commit();
      MAX.ui.show('map'); tick(MAX, 1); expect(MAX.ui.screen).toBe('map'); expect(MAX.overworld.crowd.length).toBeGreaterThan(0);
    }
  });
  test('a locked plate says so and stays on the map', () => {
    const MAX = loadVet(); MAX.ui.show('map'); tick(MAX, 0.3); const p = Wk.stopAt(3, 1), me = MAX.overworld.me; me.x = p.x; me.y = p.y;
    key(MAX, 'Enter'); tick(MAX, 1.5); expect(MAX.ui.screen).toBe('map');
  });
});
