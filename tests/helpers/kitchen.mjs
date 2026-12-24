// A test kitchen: start a shift, stand somewhere, press buttons, look at what happened. All input goes through the real input hook.
import { expect } from 'vitest';
import { loadGame } from './load.mjs';

const IDLE = { x: 0, y: 0, grab: false, action: false, dash: false, max: false };
export const FRAME = 1 / 60;

/** Scores are rounded to the nearest 5, so compare multiples with a little room. */
export const expectRatio = (actual, wanted) => {
  expect(actual).toBeGreaterThan(wanted * 0.94);
  expect(actual).toBeLessThan(wanted * 1.06);
};

/** openKitchen(shiftOptions): a shift on COOK, the plain rules, with no customers unless `customers: true`. The game it runs in is fresh unless `MAX` is given. */
export function openKitchen(o = {}) {
  const { customers, MAX = loadGame(), ...shift } = o,
    S = MAX.sim,
    log = [],
    pad = [{}, {}];
  const stopListening = MAX.on('*', (data, name) => log.push({ ...data, name }));
  MAX.input.override = () => pad.map((q) => ({ ...IDLE, ...q }));
  const g = MAX.startShift({ world: 0, shift: 1, players: 1, seed: 7, difficulty: 'cook', ...shift });
  const k = {
    MAX,
    S,
    g,
    log,
    pad,
    chef: g.chefs[0],
    close: stopListening,
    /** How many times event `name` happened (with every field in `match` equal). */
    count: (name, match = {}) => k.events(name, match).length,
    events: (name, match = {}) =>
      log.filter((e) => e.name === name && Object.keys(match).every((f) => e[f] === match[f])),
    run(sec) {
      for (let i = 0; i < Math.round(sec * 60) && g.mode === 'play'; i++) {
        if (!customers) g.spawnT = 1e9;
        MAX.step(FRAME);
      }
      return k;
    },
    /** Run until fn() is true; fails after `max` seconds. Returns the seconds it took. */
    until(fn, max = 60, what = 'the expected moment') {
      let t = 0;
      while (!fn()) {
        expect(t < max, `waited ${max}s for ${what}`).toBe(true);
        k.run(FRAME);
        t += FRAME;
      }
      return t;
    },
    hold(button, on = true, who = 0) {
      pad[who][button] = on;
      return k;
    },
    tap(button, sec = 0.05, who = 0) {
      pad[who][button] = true;
      k.run(sec);
      pad[who][button] = false;
      k.run(0.05);
      return k;
    },
    walk(x, y, sec, who = 0) {
      pad[who].x = x;
      pad[who].y = y;
      k.run(sec);
      pad[who].x = pad[who].y = 0;
      return k;
    },
    station(type, match = () => true) {
      const f = typeof match === 'string' ? (s) => s.ing === match : match,
        s = g.stations.find((q) => q.type === type && f(q));
      expect(s, `this kitchen has no ${type}`).toBeTruthy();
      return s;
    },
    /** Put a chef on an open side of a station, facing it. */
    standAt(type, match, who = 0) {
      const s = typeof type === 'string' ? k.station(type, match) : type,
        ch = g.chefs[who];
      const side = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].find(([dx, dy]) => !S.isSolid(s.col + dx, s.row + dy));
      expect(side, s.type + ' is walled in').toBeTruthy();
      Object.assign(ch, { x: s.x + side[0] * 68, y: s.y + side[1] * 68, fx: -side[0], fy: -side[1], vx: 0, vy: 0 });
      k.run(FRAME);
      return s;
    },
    /** Put a chef in the open, away from every station. */
    standFree(x = 500, y = 540, fx = 1, fy = 0, who = 0) {
      const ch = g.chefs[who];
      Object.assign(ch, { x, y, fx, fy, vx: 0, vy: 0, target: null });
      k.run(0.15);
      return ch;
    },
    food(ing, state = 'raw', q) {
      const f = S.newFood(ing, state);
      if (q) Object.assign(f, { q, cooker: state.split('.').pop(), p: { good: 1.1, perfect: 1.45, max: 1.65 }[q] });
      return f;
    },
    /** A finished plate; every cooked part has quality q. */
    dish(id, q = 'good') {
      const p = S.newPlate();
      for (const part of MAX.RECIPES[id].parts) {
        const dot = part.indexOf('.'),
          state = part.slice(dot + 1);
        S.addToPlate(p, k.food(part.slice(0, dot), state, S.COOKERS[state.split('.').pop()] ? q : null), 0, 0);
      }
      return p;
    },
    customer(recipe, more) {
      const c = {
        uid: S.uid(),
        type: 'a',
        recipe,
        slot: g.customers.length,
        x: 600,
        y: 254,
        tx: 600,
        state: 'wait',
        patience: 1,
        patienceLeft: 60,
        maxPatience: 60,
        mood: 1,
        eat: 0,
        eatT: 0,
        t: 0,
        walk: 0,
        boss: false,
        ...more,
      };
      g.customers.push(c);
      return c;
    },
    /** A customer orders, and the chef hands over the dish. Returns the points it paid. */
    serve(id = 'smash', q = 'good', order = {}) {
      const before = g.score;
      k.customer(id, order);
      k.standAt('pass');
      k.chef.item = k.dish(id, q);
      k.tap('grab');
      return g.score - before;
    },
    /** Set food cooking with progress p. */
    cook(type, ing, p = 0.5, state = 'raw') {
      const s = k.station(type, (q) => !q.item);
      s.item = k.food(ing, state);
      s.item.cooker = type;
      s.item.p = p;
      return s;
    },
  };
  return k;
}
