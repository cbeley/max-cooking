// PAPER TOWN (MAX-153): where things stand in a kitchen's dining room, and how you walk it in first person. No drawing, no DOM: the unit
// tests run this on plain objects. One template for all five rooms; each kitchen dresses it (rooms are drawn by roomdraw.js).
// Room units are street units. x runs left to right, y runs from the kitchen pass (back, negative) to the street door (front, positive).
// yaw 0 looks at the pass (and, on the street, at the kitchens); yaw grows turning right.

export const ROOM = { w: 1000, d: 840, h: 420, eye: 168 }; // MAX-167: taller (a row of high windows over the old walls), the eye up with the street's
export const BOUND = { x0: -300, x1: 286, y0: -292, y1: 372 }; // where your feet may go: the booths on the left, the counter on the right
export const SPAWN = { x: 0, y: 330 }; // just inside the street door, looking at the pass
export const DOOR = { x: 0, y: ROOM.d / 2, w: 150 }; // the way out, in the front wall
export const SPEED = 400, ACCEL = 14, TURN = 2.5, AUTO = 900; // walk (units/s), how fast he gets there, turning (rad/s), click-to-walk speed

/** The order tickets on the pass: shift 1, shift 2, the boss. Poke one, cook it. */
export const TICKETS = [0, 1, 2].map((s) => ({ s, x: (s - 1) * 230, y: -380, h: 98 }));
/** The furniture: cardboard flats that pop up. kind, x, y, which way it faces (ry), w x h, r: how near you may walk (0: anywhere). */
export const FURN = [
  { kind: 'pass', x: 0, y: -392, ry: 0, w: 900, h: 100, r: 0 },
  { kind: 'counter', x: 352, y: -10, ry: -Math.PI / 2, w: 470, h: 104, r: 0 },
  ...[-140, 40, 220].map((y, i) => ({ kind: 'booth', x: -420, y, ry: Math.PI / 2, w: 170, h: 150, r: 0, i })),
  ...[-140, 40, 220].map((y, i) => ({ kind: 'btable', x: -350, y, ry: Math.PI / 2, w: 110, h: 76, r: 0, i })),
  ...[-170, -60, 50, 160].map((y, i) => ({ kind: 'stool', x: 300, y, ry: -Math.PI / 2, w: 46, h: 64, r: 0, i })),
  { kind: 'table', x: -40, y: -40, ry: 0, w: 150, h: 80, r: 74 },
];
/** Where people go: booth guests (one per booth), the table, and the counter (the friends who sit there next shift). */
export const SEATS = { booth: [-140, 40, 220].map((y) => ({ x: -372, y: y + 30 })), table: [{ x: -120, y: -40 }, { x: 40, y: -40 }], counter: [-170, -60, 50, 160].map((y) => ({ x: 262, y })) };
/** The props each kitchen sets out, by slot: the back corner, the front corner, the end of the counter, and one on the wall. */
export const SLOTS = [{ x: -420, y: -318 }, { x: -410, y: 330 }, { x: 330, y: -300 }, { x: 300, y: 330 }];
/** Each kitchen's four props, by slot (drawn by roomart.js). The diner's case file stands right of its door; the other rooms put theirs left of it, at CASE_AT. */
export const ROOM_PROPS = [['jukebox', 'plant', 'pie', 'casefile'], ['luckycat', 'lantern', 'ramen', 'umbrella'], ['cactus', 'pinata', 'chili', 'guitar'], ['vine', 'saucepot', 'cheese', 'nonna'], ['antenna', 'tinyrocket', 'spaceplant', 'helmet']];
export const CASE_AT = { x: -250, y: 340 }; // by the street door, on the left (the diner's stands on the right): never in the way of the view

export const heading = (yaw) => ({ x: Math.sin(yaw), y: -Math.cos(yaw) });
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Smallest signed angle from a to b. */
export const turnTo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

/** Keys (x: turn, y: back/forward, -1..1) to a walking direction in the world for heading yaw. */
export function steerOf(yaw, inp) { const f = heading(yaw), fwd = -inp.y; return { x: f.x * fwd, y: f.y * fwd }; }

/** A fresh room walker. */
export const roomWalker = () => ({ x: SPAWN.x, y: SPAWN.y, vx: 0, vy: 0, auto: null, moving: false, push: 0 });
/**
 * One step in the room. dir: the walking direction in the room (from steerOf), or none. Returns { out: true } once he has pushed into
 * the street door for a moment. people: [{ x, y }] the standees in the room: you keep SPACE from each (MAX-167, nobody in your face);
 * a click-walk whose end is inside somebody's space stops at its rim.
 */
export const SPACE = 84;
export function stepRoom(me, dt, dir, people = []) {
  const hand = Math.abs(dir.x) + Math.abs(dir.y) > 0.01, res = {}; if (hand) me.auto = null;
  if (me.auto) {
    const a = me.auto, dx = a.x - me.x, dy = a.y - me.y, d = Math.hypot(dx, dy), mv = AUTO * dt;
    if (d <= mv) { me.x = a.x; me.y = a.y; me.auto = null; me.vx = me.vy = 0; res.arrive = a; } else { me.vx = (dx / d) * AUTO; me.vy = (dy / d) * AUTO; me.x += (dx / d) * mv; me.y += (dy / d) * mv; }
  } else {
    const l = Math.max(1, Math.hypot(dir.x, dir.y)), k = Math.min(1, ACCEL * dt);
    me.vx += ((dir.x / l) * SPEED - me.vx) * k; me.vy += ((dir.y / l) * SPEED - me.vy) * k; if (!hand && Math.hypot(me.vx, me.vy) < 12) me.vx = me.vy = 0;
    me.x += me.vx * dt; me.y += me.vy * dt;
  }
  for (const f of FURN) if (f.r) { const dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy); if (d < f.r) { const n = d || 1; me.x = f.x + (dx / n) * f.r; me.y = f.y + (dy / n) * f.r; } }
  for (const p of people) { const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy); if (d < SPACE) { const n = d || 1; me.x = p.x + (dx / n) * SPACE; me.y = p.y + (dy / n) * SPACE; if (me.auto && Math.hypot(me.auto.x - p.x, me.auto.y - p.y) < SPACE) { me.auto = null; me.vx = me.vy = 0; } } }
  const atDoor = Math.abs(me.x - DOOR.x) < DOOR.w / 2 && me.y >= BOUND.y1 - 1;
  me.x = clamp(me.x, BOUND.x0, BOUND.x1); me.y = clamp(me.y, BOUND.y0, BOUND.y1);
  me.push = atDoor && dir.y > 0.3 ? me.push + dt : 0; if (me.push > 0.12) { me.push = 0; res.out = true; }
  me.moving = Math.hypot(me.vx, me.vy) > 30; return res;
}
/** Click to walk: straight there, inside the room. */
export function walkTo(me, x, y) { me.auto = { x: clamp(x, BOUND.x0, BOUND.x1), y: clamp(y, BOUND.y0, BOUND.y1) }; return me.auto; }

/** Is a street walker pushing into kitchen w's front door? (the boss's stop is the door) kx: the kitchens' x. */
export function atStreetDoor(me, dir, kx, y0) { for (let w = 0; w < kx.length; w++) if (Math.abs(me.x - kx[w]) < 46 && me.y <= y0 + 4 && dir.y < -0.3) return w; return -1; }
