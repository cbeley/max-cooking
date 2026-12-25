import { describe, expect, test } from 'vitest';
import { openKitchen, FRAME } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';
import { knownBug } from '../helpers/known-bug.mjs';

const MAX = loadGame(),
  BASE = MAX.defaultMods(),
  UPGRADES = Object.values(MAX.UPGRADES);
const EXT = { uid: 1, kind: 'ext' };
const cookTime = (open, type, fire) => {
  for (let world = 0; world < 5; world++) {
    const k = open({ world, shift: 2 });
    k.g.boss = null;
    const key = [...k.g.level.states].find((s) => s.endsWith('.' + type));
    if (!key) continue;
    if (fire) k.S.ignite(k.station('counter'));
    const [ing, ...steps] = key.split('.');
    steps.pop();
    const s = k.cook(type, ing, 0, steps.join('.') || 'raw');
    return k.until(() => s.item.p >= 1);
  }
  throw new Error('no kitchen cooks with ' + type);
};
const windowTime = (open, from, to) => {
  const k = open(),
    s = k.cook('grill', 'beef', 0.99);
  k.until(() => s.stage === from);
  return k.until(() => s.stage === to);
};
const trick = (open) => {
  const k = open(),
    s = k.station('pass');
  k.customer('smash');
  k.S.launch(k.dish('smash'), s.x, s.y + 250, s.x, s.y, k.chef, s);
  k.run(1.5);
  expect(k.count('serve', { trick: true })).toBe(1);
  return k;
};

/** One observable effect per tunable. `up`: more of the tunable means a bigger number; `down`: a smaller one. */
const EFFECT = {
  speed: [
    'up',
    (open) => {
      const k = open();
      k.standFree(300, 380);
      k.walk(1, 0, 1);
      return k.chef.x;
    },
  ],
  dashCd: [
    'down',
    (open) => {
      const k = open();
      k.standFree(300, 380);
      for (let i = 0; i < 40; i++) k.tap('dash', 0.03);
      return k.count('dash');
    },
  ],
  dashPower: [
    'up',
    (open) => {
      const k = open();
      k.standFree(300, 380);
      k.hold('dash').run(0.15);
      return k.chef.x;
    },
  ],
  grip: [
    'down',
    (open) => {
      const k = open({ world: 4, shift: 0 });
      k.standFree(300, 380);
      k.walk(1, 0, 0.6);
      const { x, vx } = k.chef;
      k.run(2);
      return (k.chef.x - x) / vx;
    },
  ],
  skates: [
    // MAX-064: Roller Skates hold their line. Run right on the Orbital Bistro's floaty floor, turn down: the sideways drift is shorter.
    'down',
    (open) => {
      const k = open({ world: 4, shift: 0 });
      k.standFree(300, 380);
      k.walk(1, 0, 0.6);
      const x = k.chef.x;
      k.walk(0, 1, 0.5);
      return k.chef.x - x;
    },
  ],
  stunTime: [
    'up',
    (open) => {
      const k = open();
      k.standFree();
      k.S.stunChef(k.chef, 1, 0, 0);
      return k.until(() => k.chef.stun <= 0);
    },
  ],
  reach: [
    'up',
    (open) => {
      const k = open(),
        s = k.standAt('crate', 'bun');
      k.chef.y += 34;
      k.run(0.2);
      return k.chef.target === s ? 1 : 0;
    },
    1.6,
  ],
  chopSpeed: [
    'down',
    (open) => {
      const k = open(),
        b = k.standAt('board');
      b.item = k.food('potato');
      k.hold('action');
      return k.until(() => b.item.state === 'chopped');
    },
  ],
  chopCrit: [
    'up',
    (open) => {
      const k = open(),
        b = k.standAt('board');
      b.item = k.food('potato');
      k.hold('action');
      k.until(() => b.item.state === 'chopped');
      return b.item.crits;
    },
    1,
  ],
  chopMeter: [
    'up',
    (open) => {
      const k = open(),
        b = k.standAt('board');
      b.item = k.food('potato');
      k.hold('action');
      k.until(() => b.item.state === 'chopped');
      return k.g.meter;
    },
    0.1,
  ],
  autoChop: [
    'up',
    (open) => {
      const k = open(),
        b = k.station('board');
      b.item = k.food('potato');
      k.run(3);
      return b.item.chop;
    },
    0.15,
  ],
  cookSpeed: ['down', (open) => cookTime(open, 'grill')],
  winGood: ['up', (open) => windowTime(open, 'good', 'perfect')],
  winPerfect: ['up', (open) => windowTime(open, 'perfect', 'max')],
  winMax: ['up', (open) => windowTime(open, 'max', 'burnt')],
  fireSpread: [
    'up',
    (open) => {
      const k = open();
      k.S.ignite(k.station('grill'));
      for (let t = 0; t < 20; t++) {
        k.run(1);
        if (k.count('fire') > 1) return 1 / t;
      }
      return 0;
    },
  ],
  fireProof: [
    'down',
    (open) => {
      const k = open(),
        s = k.station('grill');
      k.S.ignite(s);
      s.fire = 1;
      k.standAt(s);
      k.chef.y = s.y + (k.chef.y > s.y ? 66 : -66);
      k.run(0.5);
      return k.count('singe');
    },
    true,
  ],
  fireBonus: [
    'up',
    (open) => {
      const k = open();
      k.S.ignite(k.station('grill'));
      return k.serve();
    },
    0.25,
  ],
  fireHeat: ['down', (open) => cookTime(open, 'grill', true), 0.2],
  burntServe: [
    'up',
    (open) => {
      const k = open(),
        f = Object.assign(k.food('beef', 'grill', 'good'), { burnt: true });
      return k.S.accepts(k.station('plates'), f) ? 1 : 0;
    },
    0.6,
  ],
  extSpeed: [
    'down',
    (open) => {
      const k = open(),
        s = k.standAt('grill');
      k.S.ignite(s);
      k.chef.item = { ...EXT };
      k.hold('action');
      return k.until(() => !(s.fire > 0));
    },
  ],
  throwRange: [
    'up',
    (open) => {
      const k = open();
      k.standFree(240, 380);
      k.chef.item = { ...EXT };
      k.hold('grab').run(1.2);
      return k.chef.aim.x;
    },
  ],
  throwCharge: [
    'up',
    (open) => {
      const k = open();
      k.standFree(240, 380);
      k.chef.item = { ...EXT };
      k.hold('grab').run(0.4);
      return k.chef.charge;
    },
  ],
  trickMult: ['up', (open) => trick(open).g.score],
  throwCombo: ['up', (open) => trick(open).g.streak, 1],
  magnet: [
    'up',
    (open) => {
      const k = open({ players: 2 });
      k.standFree(300, 380);
      k.standFree(900, 380, -1, 0, 1);
      k.chef.item = { ...EXT };
      k.g.chefs[1].x = k.chef.x + 170 + 420 + 115;
      k.hold('grab').run(1.2);
      return k.chef.aim.lock ? 1 : 0;
    },
    50,
  ],
  throwCook: [
    'up',
    (open) => {
      const k = open(),
        s = k.station('grill');
      k.S.launch(k.food('beef'), s.x + 200, s.y + 200, s.x, s.y, null, s);
      k.until(() => s.item, 3);
      return s.item.p;
    },
    0.4,
  ],
  catchRadius: [
    'up',
    (open) => {
      const k = open({ players: 2 });
      k.standFree(1040, 380, -1, 0, 1);
      k.standFree(300, 860);
      k.S.launch(k.food('bun'), 700, 320, 1100, 320, k.chef, null);
      k.run(0.5);
      return k.count('catch');
    },
    1.6,
  ],
  patience: ['up', (open) => open().S.patienceFor('smash')],
  combosave: [
    'up',
    (open) => {
      const k = open();
      let n = 0;
      do {
        k.g.streak = 8;
        k.S.breakCombo(0, 0);
        n++;
      } while (k.g.streak > 0);
      return n;
    },
    1,
  ],
  comboStep: [
    'down',
    (open) => {
      const k = open();
      let n = 0;
      while (k.g.combo < 5) {
        k.serve();
        n++;
      }
      return n;
    },
  ],
  comboCap: [
    'up',
    (open) => {
      const k = open();
      for (let i = 0; i < 30; i++) k.serve();
      return k.g.combo;
    },
    7,
  ],
  extraTime: ['up', (open) => open().g.timeLeft, 15],
  serveTime: [
    'up',
    (open) => {
      const k = open(),
        other = k.customer('lucy', { patienceLeft: 20 });
      k.serve();
      return other.patienceLeft;
    },
    3,
  ],
  spawnRate: [
    'down',
    (open) => {
      const k = open({ customers: true, shift: 0 });
      k.until(() => k.count('customer_in') === 3, 90);
      return k.g.t;
    },
  ],
  priceMult: ['up', (open) => open().serve()],
  tipMult: ['up', (open) => open().serve()],
  qGood: ['up', (open) => open().serve('smash', 'good')],
  qPerfect: ['up', (open) => open().serve('smash', 'perfect')],
  qMax: ['up', (open) => open().serve('smash', 'max')],
  bossDmg: [
    'up',
    (open) => {
      const k = open({ shift: 2 });
      k.MAX.bossSim.hit(k.g, k.MAX.RECIPES.smash, 'max', false, 0);
      return k.events('boss_hit')[0].dmg;
    },
  ],
  bossWarn: [
    'up',
    (open) => {
      const k = open({ shift: 2 });
      return k.MAX.bossSim.hazard(k.g, { kind: 'x', shape: 'all', x: 0, y: 0, warn: 1 }).warn;
    },
  ],
  meterGain: [
    'up',
    (open) => {
      const k = open();
      k.S.addMeter(0.3);
      return k.g.meter;
    },
  ],
  maxTime: [
    'up',
    (open) => {
      const k = open();
      k.S.addMeter(1);
      k.tap('max');
      return k.until(() => k.g.maxT <= 0);
    },
    11,
  ],
  maxScore: [
    'up',
    (open) => {
      const k = open();
      k.S.addMeter(1);
      k.tap('max');
      return k.serve();
    },
    3,
  ],
  startMeter: ['up', (open) => open().g.meter, 0.5],
};
for (const type of Object.keys(BASE.cookSpeedBy))
  EFFECT['cookSpeedBy.' + type] = ['down', (open) => cookTime(open, type)];

const flat = (mods) => {
  const out = {};
  for (const [k, v] of Object.entries(mods))
    if (v && typeof v === 'object') for (const s in v) out[k + '.' + s] = v[s];
    else out[k] = v;
  return out;
};
const withUpgrades =
  (...ids) =>
  (o) =>
    openKitchen({ ...o, upgrades: ids });
const withMod = (key, value) => (o) => {
  const M = loadGame(),
    [a, b] = key.split('.');
  M.UPGRADES.probe = {
    id: 'probe',
    apply: (m) => {
      if (b) m[a][b] = value;
      else m[a] = value;
    },
  };
  return openKitchen({ ...o, MAX: M, upgrades: ['probe'] });
};
const plain = withUpgrades(),
  baseline = {},
  normal = (key) => (baseline[key] ??= EFFECT[key][1](plain));
const sameWay = (key, more, value) => {
  const up = (EFFECT[key][0] === 'up') === more;
  if (up) expect(value, key).toBeGreaterThan(normal(key));
  else expect(value, key).toBeLessThan(normal(key));
};

describe('every tunable does what it says', () => {
  test('each one has an effect test here (add one to EFFECT when you add a tunable)', () => {
    expect(Object.keys(flat(BASE)).filter((k) => !EFFECT[k])).toEqual([]);
  });
  test.each(Object.keys(EFFECT))('%s', (key) => {
    const value = EFFECT[key][2] ?? 1.5;
    sameWay(key, true, EFFECT[key][1](withMod(key, value)));
  });
});

describe('every upgrade does something real in play', () => {
  const KNOWN = {}; // friends' perks (src/sim/bonds.js) are upgrades too
  const check = (u) => {
    const mods = MAX.defaultMods();
    u.apply(mods);
    const was = flat(BASE),
      now = flat(mods),
      changed = Object.keys(now).filter((k) => now[k] !== was[k]);
    expect(changed.length, 'changes nothing').toBeGreaterThan(0);
    expect(
      Object.keys(now).filter((k) => !(k in was)),
      'sets a tunable the engine does not have',
    ).toEqual([]);
    for (const k of changed) sameWay(k, now[k] > was[k], EFFECT[k][1](withUpgrades(u.id)));
  };
  for (const u of UPGRADES) (KNOWN[u.name] ? (n, f) => knownBug(KNOWN[u.name], n, f) : test)(u.name, () => check(u));
  test.each(UPGRADES.filter((u) => u.max > 1).map((u) => [u.name, u]))('%s: a second copy adds more', (_, u) => {
    const one = MAX.defaultMods(),
      two = MAX.defaultMods();
    u.apply(one);
    u.apply(two);
    u.apply(two);
    expect(flat(two)).not.toEqual(flat(one));
    for (const v of Object.values(flat(two))) expect(Number.isNaN(v)).toBe(false);
  });
  test('burnt food sells at the promised part of its price', () => {
    const go = (burnt, open) => {
        const k = open();
        k.customer('smash', { patience: 0, patienceLeft: 60 });
        k.standAt('pass');
        k.chef.item = k.dish('smash');
        k.chef.item.parts.find((f) => f.cooker).burnt = burnt;
        k.g.customers[0].patience = 0;
        k.tap('grab');
        return k.g.score;
      },
      open = withUpgrades('charcoal');
    expect(go(true, open)).toBeLessThan(go(false, open));
  });
  test('an unknown upgrade in an old save is ignored', () => {
    expect(openKitchen({ upgrades: ['deleted_in_2031'] }).g.mode).toBe('play');
  });
});

describe('the upgrade draft', () => {
  const rand = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  test('offers three different cards', () => {
    for (let s = 1; s < 200; s++) {
      const ids = MAX.draftUpgrades([], 3, rand(s)).map((u) => u.id);
      expect(new Set(ids).size).toBe(3);
    }
  });
  test('never offers more copies than the limit', () => {
    const r = rand(5);
    for (let run = 0; run < 30; run++) {
      const own = [];
      for (let i = 0; i < 30; i++) {
        for (const u of MAX.draftUpgrades(own, 3, r)) expect(MAX.countUpgrade(own, u.id)).toBeLessThan(u.max);
        own.push(MAX.draftUpgrades(own, 3, r)[0].id);
      }
    }
  });
  test('offers fewer cards, not duplicates, when almost everything is owned', () => {
    const own = UPGRADES.flatMap((u) => Array(u.max).fill(u.id));
    expect(MAX.draftUpgrades(own, 3, rand(1))).toHaveLength(0);
    expect(MAX.draftUpgrades(own.slice(1), 3, rand(1))).toHaveLength(1);
  });
  test('common cards turn up more than epic ones, and owned builds attract more of the same', () => {
    const n = (own, f) => {
      const r = rand(9);
      let c = 0;
      for (let i = 0; i < 1500; i++) c += MAX.draftUpgrades(own, 3, r).filter(f).length;
      return c;
    };
    const per = (rar) => n([], (u) => u.rarity === rar) / UPGRADES.filter((u) => u.rarity === rar).length;
    expect(per('common')).toBeGreaterThan(per('rare'));
    expect(per('rare')).toBeGreaterThan(per('epic'));
    expect(n(['zen', 'thermo'], (u) => u.tag === 'perfect')).toBeGreaterThan(n([], (u) => u.tag === 'perfect'));
  });
});

describe('the draft speaks plainly (MAX-172)', () => {
  const M = loadGame();
  test('every tag has a label a first-time player gets, and no card says window, multiplier or build', () => {
    for (const u of Object.values(M.UPGRADES)) {
      expect(M.UPGRADE_TAGS[u.tag], u.id).toBeTruthy();
      if (u.tag !== 'friend') expect(u.desc, u.id).not.toMatch(/window|multiplier|\bbuild\b/i); // friends' perks are the writers' lines and never drafted
    }
  });
});
