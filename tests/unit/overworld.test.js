// FIVE STOVE STREET, the overworld (MAX-126): Max walks, the auto-walk is fast, friends with a question stand in the way, and ENTER always gets you cooking.
import { describe, expect, test } from 'vitest';
import * as Wk from '../../src/ui/overworld3d/walk.js';
import { slowMeter, SLOW } from '../../src/ui/overworld3d/slow.js';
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
  test('somebody with a question stands beside the way, never on it: the walk to the next shift always arrives (MAX-168)', () => {
    for (let i = 1; i < 15; i++) {
      const n = Wk.STOPS[i], prev = Wk.STOPS[i - 1], at = Wk.inTheWay({ world: n.w, shift: n.s }), q = { id: 'q', x: at.x, y: at.y, r: 46, block: true };
      const me = Wk.walker(Wk.besideStop(prev.w, prev.s)); Wk.goTo(me, n); let near = 1e9, last = {};
      for (let k = 0; k < 600 && me.auto; k++) { last = Wk.step(me, DT, still, [q]); near = Math.min(near, Math.hypot(me.x - q.x, (me.y - q.y) * 1.6)); }
      expect(last.arrive).toBe(n); expect(near).toBeGreaterThan(q.r); // she was never on the path
      expect(Math.hypot(at.x - n.x, at.y - n.y)).toBeGreaterThan(120); // nor under the NEXT arrow
    }
  });
  test('somebody who turns up where Max stands nudges him aside, and is not a bump: only walking into her is (MAX-168)', () => {
    const me = Wk.walker({ x: 800, y: 698 }), q = { id: 'q', x: 805, y: 698, r: 46, block: true };
    const r = Wk.step(me, DT, still, [q]); expect(r.bump).toBeUndefined(); expect(Math.hypot(me.x - q.x, (me.y - q.y) * 1.6)).toBeGreaterThanOrEqual(45.9);
    let bumped = null; for (let i = 0; i < 60 && !bumped; i++) bumped = Wk.step(me, DT, { x: 1, y: 0 }, [q]).bump; expect(bumped).toBe(q);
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
  test('the street\'s people are there at every point of the campaign, with whoever is standing in it, fresh save to the end', () => {
    for (let n = 0; n <= 15; n++) {
      const MAX = loadGame({ reactions: true }), st = MAX.save.get('stars'); for (let i = 0; i < n; i++) st[((i / 3) | 0) + '-' + (i % 3)] = 2; MAX.save.commit();
      MAX.overworld.renderer = () => {}; // a stand-in for PAPER TOWN, which needs WebGL (tools/town3d.mjs plays it for real)
      MAX.ui.show('map'); tick(MAX, 1); expect(MAX.ui.screen).toBe('map'); expect(MAX.overworld.crowd.length).toBeGreaterThan(0);
    }
  });
  test('no WebGL, no town: the map says so, and no key or click starts a shift; BACK goes to the title (MAX-189)', () => {
    const MAX = loadVet(); const st = MAX.save.get('stars'); st['0-0'] = 2; MAX.save.commit();
    const said = []; const ctx = makeContext(); const fill = ctx.fillText; ctx.fillText = (s, ...a) => { said.push(String(s)); return fill && fill.call(ctx, s, ...a); };
    MAX.ui.show('map'); for (let t = 0; t < 0.5; t += 1 / 30) { MAX.ui.update(1 / 30); MAX.ui.draw(ctx); }
    expect(said.join(' ')).toContain('NO 3D, NO TOWN');
    for (const k of ['Enter', 'Space', 'KeyE', 'ArrowUp', 'KeyQ', 'Digit1', 'KeyM']) { key(MAX, k); tick(MAX, 0.2); key(MAX, k, false); tick(MAX, 0.2); }
    MAX.ui.onPointer('move', 800, 600); MAX.ui.onPointer('down', 800, 600); MAX.ui.onPointer('up', 800, 600); tick(MAX, 1.5);
    expect(MAX.ui.screen).toBe('map'); expect(MAX.game.mode).not.toBe('play');
    key(MAX, 'Escape'); key(MAX, 'Escape', false); tick(MAX, 1); expect(MAX.ui.screen).toBe('title');
  });
});

describe('a slow town draws a smaller picture, never a flat one (MAX-146, MAX-189)', () => {
  const run = (m, ms, secs) => { let hit = 0; for (let t = 0; t < secs * 1000; t += ms) if (m.tick(ms)) hit++; return hit; };
  test('smooth frames, 60 or 30 a second, never make it smaller', () => { expect(run(slowMeter(), 16.7, 60)).toBe(0); expect(run(slowMeter(), 33.3, 60)).toBe(0); });
  test('slow frames call for a smaller picture once per meter, after about three seconds', () => {
    const m = slowMeter(); let t = 0; while (!m.tick(60) && t < 20000) t += 60;
    expect(t / 1000).toBeGreaterThan(SLOW.for); expect(t / 1000).toBeLessThan(SLOW.for + 1.2); expect(run(m, 60, 10)).toBe(0);
  });
  test('a few hiccups, a stall or a screen change do not add up', () => {
    const m = slowMeter(); for (let i = 0; i < 40; i++) { run(m, 16.7, 1); run(m, 80, 0.3); } expect(m.slow).toBeLessThan(SLOW.for);
    const m2 = slowMeter(); for (let i = 0; i < 20; i++) { run(m2, 60, 2); m2.tick(5000); } expect(run(m2, 16.7, 1)).toBe(0);
  });
});
