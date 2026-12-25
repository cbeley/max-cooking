// FIVE STOVE SQUARE (MAX-178): the neighbourhood's layout holds together, and every kitchen is a short walk away.
import { describe, test, expect } from 'vitest';
import * as H from '../../src/ui/overworld3d/hood.js';

describe('the layout', () => {
  test('fifteen stops, in walk.js order, all on open ground', () => {
    expect(H.STOPS.length).toBe(15);
    H.STOPS.forEach((p, i) => { expect(p.w * 3 + p.s).toBe(i); expect(H.open(p.x, p.y, 12)).toBe(true); });
  });
  test('the spawn, every way out of a kitchen, every place for people and every sticker are on open ground', () => {
    expect(H.open(H.SPAWN.x, H.SPAWN.y)).toBe(true);
    for (let w = 0; w < 5; w++) { const o = H.outside(w); expect(H.open(o.x, o.y)).toBe(true); expect(H.open(H.asker(w).x, H.asker(w).y)).toBe(true); expect(H.open(H.sillyAt(w).x, H.sillyAt(w).y)).toBe(true); }
    for (const p of [...Object.values(H.SPOTS), H.DJ_SPOT, ...H.PLACES, ...H.STICKERS]) expect(H.open(p.x, p.y, 8)).toBe(true);
  });
  test('every kitchen is within ten seconds of walking from the plaza (the client: 8 to 10 s at most)', () => {
    for (let w = 0; w < 5; w++) expect(H.secs(H.SPAWN, H.stopAt(w, 2))).toBeLessThan(8);
  });
  test('passers-by keep to open ground', () => {
    for (const r of H.ROUTES) for (let d = 0; d < 6000; d += 25) { const p = H.routeAt(r, d); expect(H.open(p.x, p.y, 4)).toBe(true); }
  });
  test('the cars keep to the roads: never where a person can stand still on a pavement', () => {
    for (const l of H.CAR_LANES) { const inRoad = (x, y) => (y > H.MAIN.y0 && y < H.MAIN.y1) || (x > H.LANE.x0 && x < H.LANE.x1); for (let k = 0; k <= 1; k += 0.02) { const x = l.x0 + (l.x1 - l.x0) * k, y = l.y0 + (l.y1 - l.y0) * k; expect(inRoad(x, y)).toBe(true); } }
  });
});

describe('walking', () => {
  test('walking north from the plaza ends at the diner door and goes in', () => {
    const me = H.walker({ x: -230, y: -300 }); let door = null;
    for (let i = 0; i < 200 && door == null; i++) door = H.step(me, 1 / 60, { x: 0, y: -1 }).door ?? null;
    expect(door).toBe(0);
  });
  test('the fountain and the lots are solid', () => {
    const me = H.walker({ x: 0, y: 300 }); for (let i = 0; i < 400; i++) H.step(me, 1 / 60, { x: 0, y: -1 });
    expect(Math.hypot(me.x, me.y)).toBeGreaterThan(H.FOUNTAIN.r);
    const m2 = H.walker({ x: -800, y: 300 }); for (let i = 0; i < 400; i++) H.step(m2, 1 / 60, { x: 0, y: -1 }); expect(H.open(m2.x, m2.y, 10)).toBe(true);
  });
  test('walking into somebody is one bump, and you keep your distance', () => {
    const me = H.walker({ x: 0, y: 300 }), p = { id: 'a', x: 0, y: 250 }; let bumps = 0;
    for (let i = 0; i < 120; i++) if (H.step(me, 1 / 60, { x: 0, y: -1 }, [p]).bump) bumps++;
    expect(bumps).toBe(1); expect(Math.hypot(me.x - p.x, me.y - p.y)).toBeGreaterThanOrEqual(H.SPACE - 0.01);
  });
  test('a click-walk to a plate arrives on it, and standing finds it', () => {
    const me = H.walker(), p = H.stopAt(0, 1); H.walkTo(me, p.x, p.y, { stop: 1 }); let a = null;
    for (let i = 0; i < 600 && !a; i++) a = H.step(me, 1 / 60, { x: 0, y: 0 }).arrive || null;
    expect(a && a.why.stop).toBe(1); expect(H.standing(me)).toBe(p);
  });
  test('a car hops over somebody in its way, and not over somebody on the pavement', () => {
    expect(H.hop(0, 632, -1, 0, [{ x: -100, y: 640 }])).toBeGreaterThan(40);
    expect(H.hop(0, 632, -1, 0, [{ x: -100, y: 500 }])).toBe(0);
  });
});
