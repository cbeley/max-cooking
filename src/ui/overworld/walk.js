// FIVE STOVE STREET (MAX-126): where things stand on the overworld and how Max walks it. No drawing, no DOM: tests run this on plain objects.
// One street, one screen: five kitchens in a row, each with two plates on the pavement (shifts 1 and 2) and its front door (the boss).
// Max walks freely in the street band; the auto-walk runs him down to the lane, along it and up to a stop, and nobody walks through a friend.

export const SPEED = 430, ACCEL = 14; // px/s by hand, and how fast he gets there (per second, of the gap)
export const AUTO = { min: 760, time: 0.85 }; // auto-walk: at least this fast, and never longer than `time` seconds for the whole way
export const BOX = { x0: 40, x1: 1560, y0: 478, y1: 742 }; // where his feet may go
export const LANE = 618; // the middle of the street, where the auto-walk runs
export const KX = [190, 495, 800, 1105, 1410]; // the kitchens, left to right
export const DOOR_Y = 478, PAD_Y = 548, ON = 40; // the boss is at the door; ON: how near counts as standing on a stop

/** Where shift s of world w is: shifts 1 and 2 on plates either side of the door, the boss at the door. */
export const STOPS = []; for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) { const x = KX[w]; STOPS.push(s === 2 ? { x, y: DOOR_Y, w, s } : { x: x + (s ? 92 : -92), y: PAD_Y, w, s }); }
/** The one object for each stop, so that stops can be compared with ===. */
export const stopAt = (w, s) => STOPS[w * 3 + s];

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** The stop under his feet, or null. */
export function standing(me) { let best = null, bd = ON; for (const s of STOPS) { const d = dist(me, s); if (d < bd) { bd = d; best = s; } } return best; }

/** Where Max waits when he comes back from a shift: just below the stop he played, on the street, so that ENTER means "the next one". */
export function besideStop(w, s) { const p = stopAt(w, s); return { x: p.x, y: p.y + (s === 2 ? 92 : 70) }; }
/** Where he starts with no shift behind him: beside the stop before the next one, or at the left end of the street. */
export function spawn(next) {
  const i = next.world * 3 + next.shift; if (i <= 0) return { x: 70, y: LANE };
  const p = STOPS[i - 1]; return besideStop(p.w, p.s);
}

/** The way from a to b along the street: down (or up) to the lane, along it, then straight to b. */
export function route(a, b) {
  if (Math.abs(a.x - b.x) < 70 && Math.abs(a.y - b.y) < 140) return [{ x: b.x, y: b.y }];
  const pts = []; if (Math.abs(a.y - LANE) > 24) pts.push({ x: a.x, y: LANE }); pts.push({ x: b.x, y: LANE }, { x: b.x, y: b.y }); return pts;
}
export const lengthOf = (a, pts) => { let n = 0, p = a; for (const q of pts) { n += dist(p, q); p = q; } return n; };

/** A fresh walker. */
export const walker = (p) => ({ x: p.x, y: p.y, vx: 0, vy: 0, dir: 'down', walk: 0, moving: false, auto: null, t: 0 });

/** Start walking to `to` by himself. to: a point (and maybe a stop). Returns the plan. */
export function goTo(me, to, o = {}) {
  const pts = route(me, to), len = lengthOf(me, pts); me.auto = { pts, to, speed: Math.max(AUTO.min, len / AUTO.time), len, run: !!o.run, why: o.why || null }; return me.auto;
}

/**
 * One step. inp: { x, y } (-1..1, by hand). people: [{ id, x, y, r, block }]: nobody walks through anybody by hand; the auto-walk slips past everybody (MAX-168).
 * Returns what happened: { arrive: auto.to } when the auto-walk is done, { bump: person } when he walks into somebody by hand (once per contact).
 */
export function step(me, dt, inp, people = []) {
  me.t += dt; const out = {}; let tx = 0, ty = 0;
  const hand = Math.abs(inp.x) + Math.abs(inp.y) > 0.01;
  if (hand && me.auto) me.auto = null; // a direction always takes over
  if (me.auto) {
    const a = me.auto, q = a.pts[0], d = dist(me, q), mv = a.speed * dt;
    if (d <= mv) { me.x = q.x; me.y = q.y; a.pts.shift(); if (!a.pts.length) { me.auto = null; me.vx = me.vy = 0; out.arrive = a.to; } }
    else { tx = (q.x - me.x) / d; ty = (q.y - me.y) / d; me.x += tx * mv; me.y += ty * mv; }
    me.vx = tx * a.speed; me.vy = ty * a.speed;
  } else {
    const l = Math.hypot(inp.x, inp.y) || 1, k = Math.min(1, ACCEL * dt), wx = (inp.x / Math.max(1, l)) * SPEED, wy = (inp.y / Math.max(1, l)) * SPEED;
    me.vx += (wx - me.vx) * k; me.vy += (wy - me.vy) * k; if (!hand && Math.hypot(me.vx, me.vy) < 12) me.vx = me.vy = 0;
    me.x += me.vx * dt; me.y += me.vy * dt;
  }
  me.x = clamp(me.x, BOX.x0, BOX.x1); me.y = clamp(me.y, BOX.y0, BOX.y1);
  for (const p of people) { // nobody walks through a friend: he is pushed out to the rim, and the first touch is a bump
    if (me.auto) continue; // the auto-walk slips past everybody: ENTER always gets to the shift (MAX-168)
    const dx = me.x - p.x, dy = (me.y - p.y) * 1.6, d = Math.hypot(dx, dy), r = p.r || 46;
    if (d < r) {
      const n = d || 1; me.x = p.x + (dx / n) * r; me.y = p.y + (dy / n) * (r / 1.6);
      if (!p.touching && hand) { p.touching = true; out.bump = p; } // only walking into somebody is a bump: somebody who turns up where Max stands just nudges him (MAX-168)
    } else if (d > r + 14) p.touching = false;
  }
  const sp = Math.hypot(me.vx, me.vy); me.moving = sp > 30; if (me.moving) { me.walk += dt * (6 + sp / 50); me.dir = Math.abs(me.vx) > Math.abs(me.vy) * 0.8 ? (me.vx < 0 ? 'left' : 'right') : me.vy < 0 ? 'up' : 'down'; }
  return out;
}

/** Where a friend who asks for something (the dare, a mini-game) stands: beside the next stop, just below the lane, so she is seen on the
 * way but never stands on the path or under the NEXT arrow (MAX-168: ENTER always goes to the shift; E says hi). */
export const ASIDE = { dx: 150, y: LANE + 80 };
export function inTheWay(next) { const p = stopAt(next.world, next.shift); return { x: p.x + (p.x > 1300 ? -ASIDE.dx : ASIDE.dx), y: ASIDE.y }; }
