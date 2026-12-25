// Every list here is read from the game, so anything added later is checked without touching this file.
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame, makeContext, sourceOf } from '../helpers/load.mjs';

const MAX = loadGame(),
  { INGREDIENTS, RECIPES, WORLDS, FLAVOR, UPGRADES, art } = MAX,
  COOKERS = Object.keys(MAX.sim.COOKERS);
const ings = Object.entries(INGREDIENTS),
  recs = Object.entries(RECIPES),
  worldIds = WORLDS.map((w) => w.id);
const split = (part) => {
  const i = part.indexOf('.');
  return [part.slice(0, i), part.slice(i + 1)];
};
const uniq = (a) => [...new Set(a)],
  clean = (s) => typeof s === 'string' && s.trim() === s && s.length > 0;
const fits = (s, max, what) => {
  expect(clean(s), `${what}: empty or has stray spaces: "${s}"`).toBe(true);
  expect(s.length, `${what} is too long: "${s}"`).toBeLessThanOrEqual(max);
};

describe('recipes', () => {
  test.each(recs)('%s is well formed', (id, r) => {
    expect(r.id).toBe(id);
    expect(worldIds).toContain(r.world);
    expect([1, 2, 3]).toContain(r.tier);
    expect(r.price).toBeGreaterThanOrEqual(40);
    expect(r.price).toBeLessThanOrEqual(200);
    expect(r.time).toBeGreaterThanOrEqual(45);
    expect(r.time).toBeLessThanOrEqual(90);
    expect(r.parts.length).toBeGreaterThanOrEqual(2);
    expect(r.parts.length).toBeLessThanOrEqual(5);
    expect(uniq(r.parts)).toHaveLength(r.parts.length);
    for (const p of r.parts) {
      const [ing, state] = split(p);
      expect(INGREDIENTS[ing], p).toBeTruthy();
      expect([...INGREDIENTS[ing].states], p).toContain(state);
    }
    fits(r.name, 28, 'name');
    fits(r.blurb, 60, 'blurb');
    fits(r.fact, 160, 'fact');
  });
  test('no two dishes are made of the same parts', () => {
    const keys = recs.map(([, r]) => [...r.parts].sort().join());
    expect(uniq(keys)).toHaveLength(keys.length);
  });
  test('bigger dishes pay more on average', () => {
    const avg = (t) => {
      const p = recs.filter(([, r]) => r.tier === t).map(([, r]) => r.price);
      return p.reduce((a, b) => a + b, 0) / p.length;
    };
    expect(avg(2)).toBeGreaterThan(avg(1));
    expect(avg(3)).toBeGreaterThan(avg(2));
  });
  test.each(worldIds)(
    '%s has simple dishes to start with, one legendary, and few enough ingredients and cookers for one kitchen',
    (w) => {
      const rs = recs.map(([, r]) => r).filter((r) => r.world === w),
        parts = rs.flatMap((r) => [...r.parts]);
      expect(rs.filter((r) => r.tier === 1 && !r.legendary).length).toBeGreaterThanOrEqual(2);
      expect(rs.filter((r) => r.legendary)).toHaveLength(1);
      expect(uniq(parts.map((p) => split(p)[0])).length).toBeLessThanOrEqual(8);
      expect(uniq(parts.map((p) => p.split('.').pop()).filter((s) => COOKERS.includes(s))).length).toBeLessThanOrEqual(
        4,
      );
    },
  );

  test.each(recs)('%s can be cooked by hand in its own world, from crates to a paid order', (id, r) => {
    const world = worldIds.indexOf(r.world),
      shift = MAX.LEVELS[world].findIndex((l) => l.recipes.includes(id));
    expect(shift, 'is on no menu').toBeGreaterThanOrEqual(0);
    const k = openKitchen({ world, shift }),
      { g, chef } = k;
    g.boss = null;
    g.level.gimmick = null;
    g.duration = g.timeLeft = 999;
    const table = g.stations.find((s) => s.type === 'counter');
    let plate = null;
    for (const part of r.parts) {
      const [ing, state] = split(part);
      k.standAt('crate', ing);
      k.tap('grab');
      expect(chef.item?.ing, `no ${ing} from the crate`).toBe(ing);
      for (const step of state === 'raw' ? [] : state.split('.')) {
        const s = k.standAt(step === 'chopped' ? 'board' : step, (q) => !q.item);
        k.tap('grab');
        expect(s.item, `${s.type} refused ${part}`).toBeTruthy();
        // While chopping, step back up now and then: a belt may be pulling.
        if (step === 'chopped') {
          k.hold('action');
          for (let i = 0; i < 8; i++) {
            k.standAt(s);
            k.run(0.4);
          }
          k.hold('action', false).run(0.05);
        } else k.run(k.S.COOKERS[step] + 1);
        k.standAt(s);
        k.tap('grab');
        expect(chef.item, `could not take ${part} back`).toBeTruthy();
      }
      expect(k.S.key(chef.item)).toBe(part);
      if (!plate) {
        k.standAt('plates');
        k.tap('grab');
        plate = chef.item;
        expect(plate.kind).toBe('plate');
      }
      k.standAt(table);
      k.tap('grab');
      expect(chef.item, part + ' does not go on the plate').toBeNull();
    }
    expect(plate.dish).toBe(id);
    k.standAt(table);
    k.tap('grab');
    k.customer(id);
    k.standAt('pass');
    k.tap('grab');
    expect(k.count('serve', { recipe: id })).toBe(1);
    expect(g.score).toBeGreaterThan(0);
  });
});

describe('ingredients', () => {
  const needed = new Set(
    recs.flatMap(([, r]) =>
      r.parts.flatMap((p) => {
        const [ing, state] = split(p),
          s = state.split('.');
        return [ing + '.raw', ...s.map((_, i) => ing + '.' + s.slice(0, i + 1).join('.'))];
      }),
    ),
  );
  test.each(ings)('%s: every state is legal, reachable and used by a dish', (id, v) => {
    expect(v.id).toBe(id);
    fits(v.name, 14, 'name');
    expect(v.color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(v.states[0]).toBe('raw');
    expect(uniq(v.states)).toHaveLength(v.states.length);
    for (const s of v.states) {
      expect(s).toMatch(/^(raw|chopped|(chopped\.)?(pan|pot|grill|fryer|oven))$/);
      expect(needed.has(`${id}.${s}`), `${id}.${s} is used by no dish`).toBe(true);
      if (s.startsWith('chopped.')) expect([...v.states]).toContain('chopped');
    }
  });
  test('meat, fish, eggs, dough and other raw things are never served raw', () => {
    for (const [id, r] of recs)
      for (const p of r.parts) {
        const [ing, state] = split(p);
        if (['beef', 'pork', 'chicken', 'shrimp', 'lobster', 'egg', 'dough', 'rice', 'potato', 'noodle'].includes(ing))
          expect(state, `${id}: ${p}`).toMatch(/(pan|pot|grill|fryer|oven)$/);
      }
  });
});

describe('words fit where they are shown', () => {
  const lists = [
    ['orders', 60],
    ['happy', 60],
    ['max', 60],
    ['angry', 60],
    ['burnt', 60],
    ['tips', 110],
    ['newspaper', 70],
    ['ranks', 30],
    ['doze', 40],
    ['refreshed', 24],
  ];
  test.each(lists)('%s: at least 8 lines, no repeats, none over %i characters', (name, max) => {
    const a = [...FLAVOR[name]];
    expect(a.length).toBeGreaterThanOrEqual(8);
    expect(uniq(a)).toHaveLength(a.length);
    a.forEach((s) => fits(s, max, name));
  });
  test('every list of lines in the game has a limit here', () => {
    expect(Object.keys(FLAVOR).filter((k) => !['bosses', 'tokenMaxxer'].includes(k) && !lists.some(([n]) => n === k))).toEqual([]);
  });
  test('the TOKEN MAXXER rank fits beside the others', () => fits(FLAVOR.tokenMaxxer.name, 30, 'tokenMaxxer'));
  test.each(worldIds)('the boss of %s has a name, an entrance, taunts and a last word', (w) => {
    const b = FLAVOR.bosses[w];
    fits(b.name, 30, 'name');
    fits(b.title, 40, 'title');
    fits(b.intro, 90, 'intro');
    fits(b.defeat, 90, 'defeat');
    expect(b.taunts.length).toBeGreaterThanOrEqual(6);
    b.taunts.forEach((s) => fits(s, 60, 'taunt'));
  });
  test.each(Object.entries(UPGRADES))('upgrade %s fits its card', (id, u) => {
    expect(u.id).toBe(id);
    fits(u.name, 26, 'name');
    fits(u.desc, 100, 'description');
    if (u.friend) { expect(u.rarity).toBe('friend'); expect(u.max, 'a friend perk is never drafted').toBe(0); return; } // src/sim/bonds.js
    expect(['common', 'rare', 'epic']).toContain(u.rarity);
    expect(u.max).toBeGreaterThanOrEqual(1);
  });
  test('kitchen names fit the map', () => {
    for (const l of MAX.LEVELS.flat()) fits(l.name, 26, 'kitchen name');
  });
});

describe('everything has its picture', () => {
  /** What a drawing does on the canvas. Fails on errors and on impossible numbers. */
  const draw = (fn, ...args) => {
      const log = [];
      fn(makeContext(log), ...args);
      return log;
    },
    inks = (log) => log.filter(([op]) => /^(fill|stroke|fillRect|strokeRect|fillText|drawImage)$/.test(op)).length;
  test.each(ings)('%s: a drawing for each state, and they look different', (id, v) => {
    expect(art.food[id], 'no drawing').toBeTypeOf('function');
    const looks = v.states.map((s) => {
      const log = draw(art.food[id], s, {});
      expect(inks(log), s + ' draws nothing').toBeGreaterThan(2);
      return JSON.stringify(log);
    });
    expect(uniq(looks), 'two states share one drawing').toHaveLength(v.states.length);
  });
  test.each(recs)('dish %s', (id) => {
    expect(art.dish[id], 'no drawing').toBeTypeOf('function');
    expect(inks(draw(art.dish[id], {}))).toBeGreaterThan(3);
  });
  test('no two dishes share a drawing', () => {
    expect(uniq(recs.map(([id]) => JSON.stringify(draw(art.dish[id], {}))))).toHaveLength(recs.length);
  });
  test.each(Object.keys(art.customer))('customer %s in every mood', (id) => {
    for (const o of [{ mood: 1 }, { mood: 0.5 }, { mood: 0 }, { mood: 1, eat: 0.5 }, { mood: 0, angry: true }])
      for (const t of [0, 1.7, 99.3])
        expect(inks(draw(art.customer[id], { t, eat: 0, angry: false, ...o }))).toBeGreaterThan(5);
  });
  test('there are more kinds of customer than places at the pass', () => {
    expect(Object.keys(art.customer).length).toBeGreaterThan(6);
  });
  test.each(worldIds)('the boss of %s in every state', (w) => {
    expect(art.boss[w], 'no drawing').toBeTypeOf('function');
    for (const hp of [1, 0.4, 0])
      for (const on of ['attack', 'hurt', 'eat', 'none'])
        expect(inks(draw(art.boss[w], { t: 3.3, hp, attack: 0, hurt: 0, eat: 0, [on]: 1 }))).toBeGreaterThan(8);
  });
  test.each(worldIds)('%s has a floor and a view', (w) => {
    expect(inks(draw(art.floor, w))).toBeGreaterThan(3);
    expect(inks(draw(art.backdrop, w, 5))).toBeGreaterThan(3);
  });
  test('the five worlds do not look alike', () => {
    expect(uniq(worldIds.map((w) => JSON.stringify(draw(art.floor, w))))).toHaveLength(worldIds.length);
    expect(uniq(worldIds.map((w) => JSON.stringify(draw(art.backdrop, w, 5))))).toHaveLength(worldIds.length);
  });
  const stations = uniq(
    WORLDS.flatMap((_, w) => [0, 1, 2].flatMap((s) => MAX.buildLevel(w, s, false, 1).stations.map((q) => q.type))),
  ).filter((t) => t !== 'decor'); // the dining nook is painted by render.js as one room, not tile by tile (MAX-059)
  test.each(stations)('station %s: idle, busy and on fire, in every world', (type) => {
    expect(art.station[type], 'no drawing').toBeTypeOf('function');
    for (const world of worldIds)
      for (const o of [
        { p: 0, active: false, fire: 0 },
        { p: 1.4, active: true, fire: 0 },
        { p: 1.8, active: true, fire: 1 },
      ])
        expect(inks(draw(art.station[type], { t: 2, world, ing: null, dir: 'right', ...o }))).toBeGreaterThan(0);
  });
  test('both chefs, every direction and pose', () => {
    for (const id of [0, 1, 2, 3])
      for (const dir of ['up', 'down', 'left', 'right'])
        for (const o of [{}, { carry: true }, { act: 1 }, { dash: true }, { max: true }, { sad: true }])
          expect(inks(draw(art.chef, { t: 1, id, dir, walk: 2, act: 0, ...o }))).toBeGreaterThan(5);
  });
  const cast = Object.keys(MAX.STORY.cast);
  const moods = uniq([...JSON.stringify(MAX.STORY).matchAll(/"mood":"(\w+)"/g)].map((m) => m[1]));
  test.each(cast)('%s from the story has a portrait for every mood the story uses', (who) => {
    expect(art.portrait[who], 'no drawing').toBeTypeOf('function');
    const looks = moods.map((mood) => draw(art.portrait[who], { t: 1, mood, talk: 0 }));
    for (const log of looks) expect(inks(log)).toBeGreaterThan(5);
    expect(uniq(looks.map((log) => JSON.stringify(log))), 'two moods share one drawing').toHaveLength(moods.length);
  });
  test('only customers that exist can walk in', () => {
    for (const id of art.customerIds) expect(art.customer[id], id).toBeTypeOf('function');
  });
  test('the golden taco', () => {
    expect(inks(draw(art.goldenTaco, { t: 1 }))).toBeGreaterThan(3);
  });

  const icons = uniq([
    ...Object.values(UPGRADES).map((u) => u.icon),
    ...[...sourceOf('ui', 'render', 'content', 'app').matchAll(/\bicon\(c, '([A-Za-z]+)'|\bicon: '([A-Za-z]+)'/g)].map((m) => m[1] || m[2]),
  ]);
  test.each(icons)('icon %s', (name) => {
    expect(art.icon[name], 'no drawing').toBeTypeOf('function');
    expect(inks(draw(art.icon[name]))).toBeGreaterThan(0);
  });
});
