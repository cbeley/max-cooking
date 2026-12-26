// PAPER TOWN (MAX-153): walking the dining rooms in first person. The room's layout and walk are plain functions (rooms.js); the drawing
// needs WebGL and is checked in WebKit by tools/town3d.mjs.
import { describe, expect, test } from 'vitest';
import * as Rm from '../../src/ui/overworld3d/rooms.js';
import * as Wk from '../../src/ui/overworld3d/walk.js';

const DT = 1 / 60;
const walk = (me, dir, secs) => { let out = null; for (let t = 0; t < secs; t += DT) { const r = Rm.stepRoom(me, DT, dir); if (r.out) out = r; } return out; };

describe('first person', () => {
  test('yaw 0 looks at the kitchens (and the pass); turning right looks right', () => {
    expect(Rm.heading(0).y).toBeCloseTo(-1); expect(Rm.heading(Math.PI / 2).x).toBeCloseTo(1);
    const fwd = Rm.steerOf(0, { x: 0, y: -1 }); expect(fwd.y).toBeCloseTo(-1); const turn = Rm.steerOf(0, { x: 1, y: 0 }); expect(Math.hypot(turn.x, turn.y)).toBe(0); // left/right turn, they do not walk
  });
  test('turnTo takes the short way round', () => { expect(Rm.turnTo(0.1, -0.1)).toBeCloseTo(-0.2); expect(Rm.turnTo(3, -3)).toBeCloseTo(2 * Math.PI - 6); });
  test('walking into a kitchen front door is noticed, only at a door, only going in', () => {
    const at = (x) => ({ x, y: Wk.BOX.y0 });
    Wk.KX.forEach((x, w) => expect(Rm.atStreetDoor(at(x), { x: 0, y: -1 }, Wk.KX, Wk.BOX.y0)).toBe(w));
    expect(Rm.atStreetDoor(at(Wk.KX[0] + 150), { x: 0, y: -1 }, Wk.KX, Wk.BOX.y0)).toBe(-1);
    expect(Rm.atStreetDoor(at(Wk.KX[2]), { x: 0, y: 1 }, Wk.KX, Wk.BOX.y0)).toBe(-1);
    expect(Rm.atStreetDoor({ x: Wk.KX[2], y: 600 }, { x: 0, y: -1 }, Wk.KX, Wk.BOX.y0)).toBe(-1);
  });
});

describe('a dining room', () => {
  test('three tickets on the pass: shift 1, shift 2, the boss', () => { expect(Rm.TICKETS.map((t) => t.s)).toEqual([0, 1, 2]); for (const t of Rm.TICKETS) expect(t.y).toBeLessThan(Rm.BOUND.y0); });
  test('you start inside the door and never leave the room by walking about', () => {
    const me = Rm.roomWalker(); expect(me.y).toBeLessThanOrEqual(Rm.BOUND.y1);
    for (const d of [[1, 0], [0, -1], [-1, 0], [-1, -1], [1, -1]]) { walk(me, { x: d[0], y: d[1] }, 3); expect(me.x).toBeGreaterThanOrEqual(Rm.BOUND.x0); expect(me.x).toBeLessThanOrEqual(Rm.BOUND.x1); expect(me.y).toBeGreaterThanOrEqual(Rm.BOUND.y0); }
  });
  test('nobody walks through the middle table', () => {
    const tb = Rm.FURN.find((f) => f.kind === 'table'), me = Object.assign(Rm.roomWalker(), { x: tb.x, y: tb.y + 200 });
    for (let t = 0; t < 3; t += DT) { Rm.stepRoom(me, DT, { x: 0, y: -1 }); expect(Math.hypot(me.x - tb.x, me.y - tb.y)).toBeGreaterThanOrEqual(tb.r - 0.01); }
  });
  test('everybody in the room keeps their personal space (MAX-167), and a click into somebody stops at the rim', () => {
    const p = { x: 0, y: 0 }, me = Object.assign(Rm.roomWalker(), { x: 0, y: 300 });
    for (let t = 0; t < 2; t += DT) { Rm.stepRoom(me, DT, { x: 0, y: -1 }, [p]); expect(Math.hypot(me.x - p.x, me.y - p.y)).toBeGreaterThanOrEqual(Rm.SPACE - 0.01); }
    const you = Object.assign(Rm.roomWalker(), { x: 0, y: 300 }); Rm.walkTo(you, 0, 10); let t = 0; while (you.auto && t < 3) { Rm.stepRoom(you, DT, { x: 0, y: 0 }, [p]); t += DT; }
    expect(you.auto).toBe(null); expect(t).toBeLessThan(1); expect(Math.hypot(you.x, you.y)).toBeCloseTo(Rm.SPACE, 0);
  });
  test('pushing into the street door takes you out; walking along the front wall does not', () => {
    const me = Rm.roomWalker(); expect(walk(me, { x: 0, y: 1 }, 1)).toEqual({ out: true });
    const side = Object.assign(Rm.roomWalker(), { x: Rm.BOUND.x1 }); expect(walk(side, { x: 0, y: 1 }, 1)).toBe(null);
  });
  test('a click walks you there fast, inside the room', () => {
    const me = Rm.roomWalker(); Rm.walkTo(me, -2000, -2000); let t = 0, r = {}; while (me.auto && t < 3) { r = Rm.stepRoom(me, DT, { x: 0, y: 0 }); t += DT; }
    expect(t).toBeLessThan(1.2); expect(r.arrive).toBeTruthy(); expect(me.x).toBe(Rm.BOUND.x0); expect(me.y).toBe(Rm.BOUND.y0);
  });
  test('every seat is somewhere you can see from the middle of the room', () => {
    for (const p of [...Rm.SEATS.booth, ...Rm.SEATS.table, ...Rm.SEATS.counter]) { expect(Math.abs(p.x)).toBeLessThan(Rm.ROOM.w / 2); expect(Math.abs(p.y)).toBeLessThan(Rm.ROOM.d / 2); }
  });
});
