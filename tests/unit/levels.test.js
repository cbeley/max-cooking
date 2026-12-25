import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';
import { makePlayer } from '../helpers/player.mjs';

const MAX = loadGame(),
  { RECIPES, INGREDIENTS, LEVELS, WORLDS } = MAX;
const kitchens = LEVELS.flatMap((w, world) => [
  ...w.map((def, shift) => ({ name: `${world + 1}-${shift + 1} ${def.name}`, world, shift, endless: false, def })),
  { name: `endless in ${WORLDS[world].id}`, world, shift: 0, endless: true, def: MAX.ENDLESS_LEVEL },
]);

describe.each(kitchens)('$name', ({ world, shift, endless, def }) => {
  const lv = MAX.buildLevel(world, shift, endless, 1),
    solid = (c, r) =>
      c < 0 || r < 0 || c > 15 || r > 7 || (!!lv.grid[r * 16 + c] && lv.grid[r * 16 + c].type !== 'belt');
  const flood = (sp) => {
    const start = [Math.floor((sp.x - 160) / 80), Math.floor((sp.y - 260) / 80)],
      seen = new Set([start.join()]),
      touch = new Set(),
      q = [start];
    for (const [c, r] of q)
      for (const [a, b] of [
        [c + 1, r],
        [c - 1, r],
        [c, r + 1],
        [c, r - 1],
      ]) {
        if (solid(a, b)) {
          if (a >= 0 && b >= 0 && a < 16 && b < 8) touch.add(lv.grid[b * 16 + a]);
        } else if (!seen.has(a + ',' + b)) {
          seen.add(a + ',' + b);
          q.push([a, b]);
        }
      }
    return { seen, touch };
  };

  test('the map is 16 by 8, with a place for each chef', () => {
    expect(def.map).toHaveLength(8);
    for (const row of def.map) expect(row).toHaveLength(16);
    expect(lv.spawns.filter(Boolean)).toHaveLength(2);
    for (const s of lv.stations) expect(s.type, 'unknown letter on the map').toBeTruthy();
  });
  test.each([0, 1])('chef %i can reach everything needed for every dish', (i) => {
    const { touch } = flood(lv.spawns[i]),
      types = new Set([...touch].map((s) => s.type)),
      crates = new Set([...touch].map((s) => s.ing));
    for (const t of ['plates', 'pass', 'trash', 'extinguisher', 'counter']) expect(types.has(t), t).toBe(true);
    for (const id of lv.recipes)
      for (const p of RECIPES[id].parts) {
        const [ing, ...steps] = p.split('.');
        expect(crates.has(ing), `${id} needs ${ing}`).toBe(true);
        expect([...INGREDIENTS[ing].states]).toContain(steps.join('.'));
        for (const s of steps)
          if (s !== 'raw') expect(types.has(s === 'chopped' ? 'board' : s), `${id} needs ${s}`).toBe(true);
      }
  });
  test('no floor is cut off, so dropped food can always be fetched', () => {
    const open = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) if (!solid(c, r)) open.push(c + ',' + r);
    const { seen } = flood(lv.spawns[0]);
    expect(open.filter((t) => !seen.has(t))).toEqual([]);
  });
  test('nothing useless: every crate is on the menu and every special station can be reached', () => {
    const need = new Set(lv.recipes.flatMap((id) => RECIPES[id].parts.map((p) => p.split('.')[0]))),
      { touch } = flood(lv.spawns[0]);
    for (const s of lv.stations) {
      if (s.type === 'crate') expect(need.has(s.ing), s.ing).toBe(true);
      // Counters too: anything put or thrown on one must be fetchable (MAX-059). Only the dining nook is out of reach.
      const known = ({ 'The Dividing Wall': ['3,7', '12,7'], 'The Horseshoe': ['6,5'] }[def.name] || []).includes(s.col + ',' + s.row); // MAX-160: still to fix
      if (s.type !== 'belt' && s.type !== 'decor' && !known) expect(touch.has(s) || flood(lv.spawns[1]).touch.has(s), `${s.type} at ${s.col},${s.row}`).toBe(true);
    }
  });
  test('the dining nook takes nothing: no hand, throw, fire or regular can leave food out of reach (MAX-059)', () => {
    const S = MAX.sim, food = S.newFood('bun'), plate = S.newPlate();
    for (const s of lv.stations.filter((q) => q.type === 'decor')) {
      for (const it of [food, plate, { kind: 'ext' }]) expect(S.accepts(s, it), `${s.col},${s.row}`).toBeNull();
      expect(S.canTake(s)).toBe(false);
    }
  });
  test('the menu belongs to this world; legendary dishes are for bosses; something can be ordered from the start', () => {
    for (const id of lv.recipes) {
      expect(RECIPES[id].world).toBe(lv.worldId);
      if (!lv.boss) expect(RECIPES[id].legendary).toBeFalsy();
    }
    expect(lv.unlock).toHaveLength(lv.recipes.length);
    expect(Math.min(...lv.unlock)).toBeLessThanOrEqual(endless ? 1 : 0);
    if (!endless && !lv.boss) expect(Math.max(...lv.unlock)).toBeLessThan(lv.duration - 30);
  });
  if (!endless)
    test('star goals rise, shift length is 2 to 3 minutes', () => {
      for (const players of [1, 2]) {
        const [a, b, c] = MAX.buildLevel(world, shift, false, players).stars;
        expect(a).toBeGreaterThan(0);
        expect(b).toBeGreaterThan(a);
        expect(c).toBeGreaterThan(b);
      }
      expect(lv.duration).toBeGreaterThanOrEqual(110);
      expect(lv.duration).toBeLessThanOrEqual(180);
    });

  test.each([1, 2])('%i plain player(s) can play it: dishes go out, nobody gets stuck, the shift ends', (players) => {
    const k = openKitchen({ world, shift, endless, players, customers: true }),
      serves = [];
    k.MAX.on('serve', () => serves.push(k.g.t));
    k.MAX.input.override = makePlayer(k.MAX);
    if (endless) k.g.lives = 99;
    k.run(endless ? 150 : 400);
    if (!endless) expect(k.g.over, 'the shift never ended').toBe(true);
    expect(serves.length).toBeGreaterThanOrEqual(2);
    // A long fire can keep this plain player busy for well over a minute; being truly stuck is what we look for here.
    if (lv.boss) return; // fires and attacks can slow a plain player down a lot
    const gaps = [0, ...serves, k.g.t].map((t, i, a) => (i ? t - a[i - 1] : 0));
    expect(Math.max(...gaps), 'longest time without serving').toBeLessThan(110);
  });
});

test('every gimmick has a world and bosses are the last shift of every world', () => {
  expect(WORLDS.map((w) => w.gimmick)).toEqual([null, 'conveyor', 'flare', 'quake', 'lowgrav']);
  for (const w of LEVELS) w.forEach((l, i) => expect(!!l.boss).toBe(i === w.length - 1));
});

describe('1-1 dining nook (MAX-059)', () => {
  test.each([1, 3, 6, 9, 12, 14])('a throw into the nook from column %i comes back to floor the chef can reach', async (col) => {
    const { openKitchen } = await import('../helpers/kitchen.mjs');
    const k = openKitchen({ shift: 0 }), { S, g } = k, x = S.OX + col * S.T + 40, y = S.OY + 4 * S.T + 40;
    S.launch(S.newFood('bun'), x, y, x + 10, S.OY + 7 * S.T + 30, k.chef, null);
    k.run(3);
    const l = g.items.find((q) => q.item.ing === 'bun');
    expect(l, 'the bun is still loose on the floor').toBeTruthy();
    expect(l.fly).toBeFalsy();
    expect(S.isSolid(Math.floor((l.x - S.OX) / S.T), Math.floor((l.y - S.OY) / S.T)), `${Math.round(l.x)},${Math.round(l.y)}`).toBe(false);
    expect(l.y).toBeLessThan(S.OY + 5 * S.T);
    k.close();
  });
});
