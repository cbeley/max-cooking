// FIVE STOVE SQUARE (MAX-178, step 2): PAPER TOWN's street as a little neighbourhood instead of one strip. A plaza with a fountain in the
// middle, Main Street along its south side, Market Lane crossing it to the east, Noodle Alley off to the west, a pocket park, and the five
// kitchens around them. Where everything stands and how you walk it, with no drawing and no DOM: the unit tests run this on plain objects.
// Units: 40 to the metre (people are 71 tall). x runs west to east, y runs north (negative) to south, as in a room. yaw 0 looks north.
// The 2D street (Settings > Town > 2D) keeps its own layout in ../overworld/walk.js; nothing here changes it.

// ================= SCALE (MAX-185) =================
// The world is sized to people. One street unit is 2.5 cm (METRE units to the metre); every size below is in metres, from real life, and
// the drawing code takes its sizes from here. tests/unit/scale.test.js checks the ratios (person against door, storey, car, road, and how
// much of the screen a passer-by fills), so the street cannot drift out of proportion again.
export const METRE = 40;
export const SIZE = {
  person: 1.7, // an adult, head to toe
  eye: 1.6, // PAPER TOWN's eye height
  door: 2.1, storey: 3, // a door is about 1.25 people; a storey of a house or shop
  lamp: 4, basin: 0.8, bench: 0.85, hydrant: 0.75, planter: 0.6, bush: 0.9, // street furniture (a bench's seat is knee-high, its back 0.85 m)
  car: { len: 4.5, h: 1.65 }, bike: { len: 1.8, h: 1.1 },
  road: 7.2, pavement: 2.75, // two lanes, and a pavement each side
  pigeon: 0.3, sticker: 0.3, shelter: 2.5,
};
/** How tall a standee's quad is against the person in it: each kind's art leaves headroom, and draws people at its own size. Measured in
 *  WebKit (alpha bounds of the art on its canvas): a full figure (MAX-072) is about 160 of its 250 px, a passer-by or guest about 128,
 *  a bust in a crate about 190, Max about 145 of 160. aspect: the canvas, so a standee is never squashed. tools/town3d.mjs re-measures. */
export const STANDEE = { fig: 250 / 160, walker: 250 / 128, crate: 250 / 190, chef: 160 / 145, aspect: 240 / 250 };
/** A standee's quad height in street units, for kind 'fig', 'walker', 'crate' or 'chef'. */
export const standeeH = (kind) => SIZE.person * METRE * STANDEE[kind];
/** The camera's vertical field of view in PAPER TOWN (radians). */
export const FOV = 1.22;
/** How much of the screen's height somebody d metres ahead fills, from the eye, looking level. */
export const screenShare = (d) => (SIZE.eye / d + (SIZE.person - SIZE.eye) / d) / (2 * Math.tan(FOV / 2));
/** A building of n storeys: its height in units (a little parapet on top). */
export const storeys = (n) => n * SIZE.storey * METRE + 16;

export const SPEED = 236, ACCEL = 12, AUTO = 560; // walking (units/s: the far kitchen about seven seconds from the plaza), click-to-walk
export const BOUND = { x0: -1500, x1: 1500, y0: -1440, y1: 1440 }; // the edge of town: past it, the paper hills
export const PLAZA = { x0: -450, x1: 450, y0: -450, y1: 450 };
export const FOUNTAIN = { x: 0, y: 0, r: 120 };
export const BANDSTAND = { x: -290, y: -170, r: 92 }; // in the plaza's north-west corner, off the way from the plaza to Market Lane
export const MAIN = { y0: 560, y1: 848 }; // Main Street's road (SIZE.road; pavements 450..560 and 848..958), right across town
export const LANE = { x0: 560, x1: 848, y0: -1250 }; // Market Lane's road (pavements 450..560 and 848..958), from the bistro south across Main Street
export const ALLEY = { x0: -1010, x1: -450, y0: -210, y1: 110 }; // Noodle Alley: paving, no cars
export const PARK = { x0: 958, x1: 1500, y0: 958, y1: 1440 }; // the pocket park, south-east

/** The kitchens. Each front faces `ry` (0: south, PI/2: east, -PI/2: west, PI: north); its door is in the middle of the front. */
export const KITCHENS = [
  { w: 0, x: -230, y: -470, ry: 0 }, // the diner, on the plaza's north side
  { w: 1, x: -1010, y: -50, ry: Math.PI / 2 }, // the noodle bar, at the end of Noodle Alley
  { w: 2, x: -520, y: 958, ry: Math.PI }, // the taqueria, across Main Street
  { w: 3, x: 958, y: -150, ry: -Math.PI / 2 }, // Nonna's, across Market Lane, the volcano behind
  { w: 4, x: 704, y: -1250, ry: 0 }, // the bistro and its rocket, at the top of Market Lane
];
export const FRONT = { w: 340, d: 300 }; // a kitchen's front (wide) and how deep the building is behind it
const r6 = (v) => Math.round(v * 1e6) / 1e6;
/** Which way a front faces (out of it) and runs (left to right as you look at it). */
export const normal = (ry) => ({ x: r6(Math.sin(ry)), y: r6(Math.cos(ry)) });
export const along = (ry) => ({ x: r6(Math.cos(ry)), y: r6(-Math.sin(ry)) });
/** A point in front of kitchen w: out from its front, side along it (positive: to your right as you face it). */
export function before(w, out, side = 0) { const k = KITCHENS[w], n = normal(k.ry), t = along(k.ry); return { x: k.x + n.x * out + t.x * side, y: k.y + n.y * out + t.y * side }; }
/** Every kitchen's three stops: its two plates out front and the boss at the door. Same order as walk.js STOPS (w * 3 + s). */
export const STOPS = [];
for (const k of KITCHENS) for (let s = 0; s < 3; s++) STOPS.push(Object.assign({ w: k.w, s }, before(k.w, s === 2 ? 14 : 70, s === 2 ? 0 : s ? 92 : -92)));
export const stopAt = (w, s) => STOPS[w * 3 + s];
export const ON = 40; // how near counts as standing on a stop
export const standing = (me) => { let best = null, bd = ON; for (const p of STOPS) { const d = Math.hypot(me.x - p.x, me.y - p.y); if (d < bd) { bd = d; best = p; } } return best; };

/** Where you come out: on the plaza looking at the fountain, or out of a kitchen's door with it behind you. */
export const SPAWN = { x: 0, y: 300, yaw: 0 };
export function outside(w) { const k = KITCHENS[w], n = normal(k.ry), p = before(w, 160); return { x: p.x, y: p.y, yaw: Math.atan2(n.x, -n.y) }; }
/** The yaw that looks from a to b. */
export const look = (a, b) => Math.atan2(b.x - a.x, -(b.y - a.y));

// ================= WHAT YOU CANNOT WALK THROUGH =================
// The town's blocks: everything that is not road, pavement, plaza, alley or park is built on. Each lot is solid; houses, shops and the
// kitchens stand on them (hooddraw.js), facing the street.
export const LOTS = [
  { id: 'nw', x0: -1500, x1: -470, y0: -1440, y1: -210 }, // north of the alley
  { id: 'w', x0: -1500, x1: -470, y0: 110, y1: 450 }, // south of the alley, west of the plaza
  { id: 'n', x0: -470, x1: 450, y0: -1440, y1: -470 }, // north of the plaza: the diner and shops
  { id: 'top', x0: 450, x1: 958, y0: -1440, y1: -1250 }, // behind the bistro
  { id: 'e', x0: 958, x1: 1500, y0: -1440, y1: 450 }, // east of Market Lane: Nonna's and shops
  { id: 'sw', x0: -1500, x1: 450, y0: 958, y1: 1440 }, // south of Main Street: the taqueria and shops
];
for (const k of KITCHENS) { // and each kitchen's building, behind its front
  const n = normal(k.ry), t = along(k.ry), a = { x: k.x - t.x * FRONT.w / 2, y: k.y - t.y * FRONT.w / 2 }, b = { x: k.x + t.x * FRONT.w / 2 - n.x * FRONT.d, y: k.y + t.y * FRONT.w / 2 - n.y * FRONT.d };
  LOTS.push({ id: 'k' + k.w, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), kitchen: k.w });
}
export const ROUND = [FOUNTAIN, BANDSTAND];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Push a point (radius r) out of every lot and round thing, and inside the town. */
export function pushOut(p, r = 16) {
  for (let pass = 0; pass < 2; pass++) for (const b of LOTS) {
    if (p.x > b.x0 - r && p.x < b.x1 + r && p.y > b.y0 - r && p.y < b.y1 + r) {
      const dl = p.x - (b.x0 - r), dr = b.x1 + r - p.x, du = p.y - (b.y0 - r), dd = b.y1 + r - p.y, m = Math.min(dl, dr, du, dd);
      if (m === dl) p.x = b.x0 - r; else if (m === dr) p.x = b.x1 + r; else if (m === du) p.y = b.y0 - r; else p.y = b.y1 + r;
    }
  }
  for (const c of ROUND) { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), rr = c.r + r; if (d < rr) { const n = d || 1; p.x = c.x + (dx / n) * rr; p.y = c.y + (dy / n) * rr; } }
  p.x = clamp(p.x, BOUND.x0, BOUND.x1); p.y = clamp(p.y, BOUND.y0, BOUND.y1); return p;
}
export const open = (x, y, r = 16) => { const p = pushOut({ x, y }, r); return Math.abs(p.x - x) < 0.5 && Math.abs(p.y - y) < 0.5; };

// ================= WALKING =================
export const walker = (at = SPAWN) => ({ x: at.x, y: at.y, vx: 0, vy: 0, auto: null, moving: false, push: 0, walk: 0, dir: 'up' });
export const SPACE = 34; // personal space round everybody (people are 0.4 of their old size, MAX-178)
const touching = new Set();
/**
 * One step. dir: the walking direction (x east, y south, from rooms.js steerOf), or none. people: [{ id, x, y, r }] you keep their r (or SPACE)
 * from; walking into one is reported once as bump. Returns { bump, arrive, door }: door is the kitchen whose door you pushed into.
 */
export function step(me, dt, dir, people = []) {
  const hand = Math.abs(dir.x) + Math.abs(dir.y) > 0.01, res = {}; if (hand) me.auto = null;
  if (me.auto) {
    const a = me.auto, dx = a.x - me.x, dy = a.y - me.y, d = Math.hypot(dx, dy), mv = AUTO * dt;
    if (d <= mv) { me.x = a.x; me.y = a.y; me.auto = null; me.vx = me.vy = 0; res.arrive = a; } else { me.vx = (dx / d) * AUTO; me.vy = (dy / d) * AUTO; me.x += (dx / d) * mv; me.y += (dy / d) * mv; }
  } else {
    const l = Math.max(1, Math.hypot(dir.x, dir.y)), k = Math.min(1, ACCEL * dt);
    me.vx += ((dir.x / l) * SPEED - me.vx) * k; me.vy += ((dir.y / l) * SPEED - me.vy) * k; if (!hand && Math.hypot(me.vx, me.vy) < 10) me.vx = me.vy = 0;
    me.x += me.vx * dt; me.y += me.vy * dt;
  }
  const want = { x: me.x, y: me.y }; pushOut(me);
  for (const p of people) {
    const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy), r = p.r || SPACE;
    if (d < r) {
      const n = d || 1; me.x = p.x + (dx / n) * r; me.y = p.y + (dy / n) * r;
      if (!touching.has(p.id) && (hand || (me.auto && me.auto.why && me.auto.why.person && me.auto.why.person.id === p.id))) { touching.add(p.id); res.bump = p; if (me.auto) { me.auto = null; } }
    } else if (d > r + 10) touching.delete(p.id);
  }
  // pushing into a kitchen's door goes in
  const door = hand ? KITCHENS.find((k) => { const n = normal(k.ry), t = along(k.ry), rx = want.x - k.x, ry = want.y - k.y; return Math.abs(rx * t.x + ry * t.y) < 42 && rx * n.x + ry * n.y < 24 && dir.x * n.x + dir.y * n.y < -0.3; }) : null;
  me.push = door ? me.push + dt : 0; if (door && me.push > 0.15) { me.push = 0; res.door = door.w; }
  const sp = Math.hypot(me.vx, me.vy); me.moving = sp > 24; if (me.moving) me.walk += dt * (6 + sp / 50);
  return res;
}
/** Click to walk: straight there (stopping short of a wall). why: { stop } or { person }, said back on arrival. */
export function walkTo(me, x, y, why) { const p = pushOut({ x, y }); me.auto = { x: p.x, y: p.y, why }; return me.auto; }
/** Seconds to walk from a to b, as the crow flies. */
export const secs = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / SPEED;

// ================= PLACES FOR PEOPLE =================
/** Friends stand where they would choose to (by who); anybody else at one of the plaza's spots. */
export const SPOTS = {
  nonna: { x: -330, y: 360 }, // by the bench on the plaza
  encora: { x: 170, y: 190 }, // by the fountain, where everybody can see her
  brenda: { x: 380, y: 920 }, // at the bus stop: she drives, but she likes to watch
  rosa: { x: -760, y: -20 }, // in Noodle Alley
  al: { x: 1150, y: 1150 }, // in the park
  saffron: { x: -40, y: -330 }, // outside the diner
  ethel: { x: 1100, y: 1250 }, // in the park
  minnie: { x: -140, y: 520 }, // on Main Street's pavement
  colette: { x: 900, y: 520 }, // at the corner of Main Street and Market Lane
};
export const DJ_SPOT = { x: -290, y: -55 }; // in front of the bandstand
export const PLACES = [{ x: -340, y: 120 }, { x: 340, y: 160 }, { x: 180, y: -260 }, { x: 120, y: -380 }, { x: -1250, y: 900 }, { x: 1250, y: 1050 }, { x: 640, y: 380 }, { x: -620, y: 520 }];
/** Where somebody with a question waits: just out from the next shift's kitchen, beside its plates, so you meet them on the way in. */
const near = (w, out, sides) => { for (const sd of sides) { const p = before(w, out, sd); if (open(p.x, p.y, 20)) return p; } return before(w, out + 60, 0); };
export const asker = (w, k = 0) => near(w, 120, [220 + k * 70, 160 + k * 60, 130 + k * 40, -(160 + k * 60)]);
/** Where each kitchen's silly thing stands: out front, on the other side from the askers. */
export const sillyAt = (w) => near(w, 110, [-230, -170, -130, 260]);

/** Passers-by walk their own loops along the pavements; each route is a list of points, walked there and back round. */
export const ROUTES = [
  [[-420, 420], [420, 420], [420, -420], [-420, -420]], // round the plaza
  [[-1450, 905], [1450, 905]], // along Main Street's south pavement
  [[905, 1400], [905, -1200]], // up Market Lane's east pavement
  [[-460, -50], [-940, -50]], // in and out of Noodle Alley
  [[-1450, 500], [1450, 500]], // Main Street's north pavement
  [[1000, 1000], [1450, 1000], [1450, 1400], [1000, 1400]], // round the park
];
export function routeAt(route, d) {
  const pts = route.concat([route[0]]); let len = 0; const seg = [];
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); len += l; }
  let u = ((d % len) + len) % len;
  for (let i = 0; i < seg.length; i++) { if (u <= seg[i]) { const a = pts[i], b = pts[i + 1], k = u / seg[i]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dx: b[0] - a[0], dy: b[1] - a[1] }; } u -= seg[i]; }
  return { x: pts[0][0], y: pts[0][1], dx: 1, dy: 0 };
}

// ================= TRAFFIC =================
/** Cars keep to their side of Main Street and Market Lane; a car that would run into somebody hops over them (paper cars are light). */
export const CAR_LANES = [
  { x0: 1650, y0: 632, x1: -1650, y1: 632 }, { x0: -1650, y0: 776, x1: 1650, y1: 776 },
  { x0: 776, y0: 1650, x1: 776, y1: -1250 }, { x0: 632, y0: -1250, x1: 632, y1: 1650 },
];
/** How high a car at (x, y) going (dx, dy) hops to clear whoever is near its path: 0 for nobody. */
export function hop(x, y, dx, dy, who) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let h = 0;
  for (const p of who) { const rx = p.x - x, ry = p.y - y, along2 = rx * ux + ry * uy, side = Math.abs(rx * -uy + ry * ux); if (side < 70 && along2 > -110 && along2 < 220) h = Math.max(h, Math.sin(clamp((220 - along2) / 330, 0, 1) * Math.PI) * 120); }
  return h;
}

// ================= LITTLE THINGS TO FIND =================
/** Three stickers hidden round town. Poke one to keep it (settings.paper.stickers). */
export const STICKERS = [
  { id: 'stk-alley', x: -560, y: -196, what: 'A sticker of a noodle doing a kickflip.' }, // against the wall at the mouth of Noodle Alley
  { id: 'stk-band', x: -425, y: -330, what: 'A sticker of a trumpet that is also a hot dog.' }, // behind the bandstand
  { id: 'stk-park', x: 1460, y: 1420, what: 'A sticker of the moon eating a cookie.' }, // the park's far corner
];
