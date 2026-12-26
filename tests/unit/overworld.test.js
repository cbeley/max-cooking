// FIVE STOVE STREET, the overworld (MAX-126): the street's plan, the map screen as the town, and no town without WebGL.
import { describe, expect, test } from 'vitest';
import * as Wk from '../../src/ui/overworld3d/walk.js';
import { slowMeter, SLOW } from '../../src/ui/overworld3d/slow.js';
import { loadGame, makeContext } from '../helpers/load.mjs';


describe('the street\'s plan (the town map\'s picture)', () => {
  test('every stop is a different place, and stopAt gives the same object each time', () => {
    expect(Wk.STOPS.length).toBe(15);
    for (const p of Wk.STOPS) expect(Wk.stopAt(p.w, p.s)).toBe(p);
    for (const a of Wk.STOPS) for (const b of Wk.STOPS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(80);
  });
  test('somebody with a question stands beside the next stop, never on it or under its NEXT arrow (MAX-168)', () => {
    for (const n of Wk.STOPS) { const at = Wk.inTheWay({ world: n.w, shift: n.s }); expect(Math.hypot(at.x - n.x, at.y - n.y)).toBeGreaterThan(120); }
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
