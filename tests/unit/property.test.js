// Random players on random shifts, checked after every single frame. A failure names its run: PROPERTY_SEED=<n> PROPERTY_RUNS=1 npx vitest run property
// For a long soak: PROPERTY_RUNS=2000 npx vitest run property
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';
import { makeMonkey, makeRandom } from '../helpers/monkey.mjs';
import { makePlayer } from '../helpers/player.mjs';

const RUNS = +process.env.PROPERTY_RUNS || 60,
  FIRST = +process.env.PROPERTY_SEED || 1,
  UPGRADES = Object.keys(loadGame().UPGRADES),
  GROUPS = Math.min(RUNS, 6);
const need = (ok, why) => {
  if (!ok) throw new Error(why);
};
const contents = (it) => (it.kind === 'plate' ? [it, ...it.parts] : [it]);
const everything = (g) => {
  const all = [];
  for (const list of [g.chefs, g.stations, g.items]) for (const h of list) if (h.item) all.push(...contents(h.item));
  return all;
};

function checkFrame(g, S, events, before, extinguishers) {
  for (const k of ['t', 'timeLeft', 'score', 'combo', 'streak', 'meter', 'maxT', 'tacoTime'])
    need(Number.isFinite(g[k]), `${k} is ${g[k]}`);
  need(g.meter >= 0 && g.meter <= 1, 'meter ' + g.meter);
  need(g.combo >= 1 && g.combo <= g.mods.comboCap, 'combo ' + g.combo);
  need(g.score >= 0, 'score ' + g.score);
  for (const c of g.chefs) {
    need(Number.isFinite(c.x + c.y + c.vx + c.vy + c.fx + c.fy), `chef ${c.id} has no position`);
    need(c.x >= 160 && c.x <= 1440 && c.y >= 260 && c.y <= 900, `chef ${c.id} left the kitchen: ${c.x},${c.y}`);
    need(
      !S.isSolid(Math.floor((c.x - 160) / 80), Math.floor((c.y - 260) / 80)),
      `chef ${c.id} is inside a station: ${c.x},${c.y}`,
    );
  }
  for (const l of g.items) {
    need(Number.isFinite(l.x + l.y + l.z + l.vx + l.vy), 'an item on the floor has no position');
    need(l.x > 100 && l.x < 1500 && l.y > 200 && l.y < 960, `item out of reach: ${l.x},${l.y}`);
    if (!l.fly)
      need(
        !S.isSolid(Math.floor((l.x - 160) / 80), Math.floor((l.y - 260) / 80)),
        `item stuck inside a station: ${l.x},${l.y}`,
      );
  }
  for (const s of g.stations) need(s.fire >= 0 || s.fire <= 0, `${s.type} fire ${s.fire}`);
  for (const c of g.customers)
    need(Number.isFinite(c.x + c.patienceLeft + c.patience) && !!(c.recipe || (c.special === 'blogger' && c.order)), 'broken customer'); // the recipe blogger orders after her story (MAX-042)
  if (g.boss) need(g.boss.hp >= 0 && g.boss.hp <= 1, 'boss hp ' + g.boss.hp);
  const now = everything(g),
    set = new Set(now);
  need(set.size === now.length, 'the same item is in two places');
  need(new Set(now.map((i) => i.uid)).size === now.length, 'two items share an id');
  need(now.filter((i) => i.kind === 'ext').length === extinguishers, 'an extinguisher vanished or was copied');
  for (const i of now) if (i.kind === 'food') need(Number.isFinite(i.p + i.chop), `${i.ing} progress ${i.p}`);
  // Anything that disappeared must have had a reason this frame.
  const gone = before.all.filter((i) => !set.has(i));
  if (gone.length) {
    const binned = events.some((e) => e.name === 'drop' && ['trash', 'crate', 'plates'].includes(e.station)),
      served = events.some((e) => e.name === 'serve'),
      merged = events.some((e) => e.name === 'plate'),
      swallowed = merged && gone.some((i) => i.kind === 'plate'); // known bug MAX-087: remove this exemption with the fix
    for (const i of gone)
      need(
        binned ||
          served ||
          swallowed ||
          (i.kind === 'plate' && merged) ||
          (i.kind === 'food' && (i.burnt || before.loose >= 40)),
        `${i.kind} ${i.ing || ''} vanished for no reason`,
      );
  }
  return { all: now, loose: g.items.length };
}

function randomRun(seed) {
  const rnd = makeRandom(seed),
    pick = (a) => a[Math.floor(rnd() * a.length)],
    MAX = loadGame({ noise: seed }),
    S = MAX.sim;
  const shift = {
    seed,
    world: pick([0, 1, 2, 3, 4]),
    shift: pick([0, 1, 2]),
    players: pick([1, 2]),
    endless: rnd() < 0.15,
    difficulty: pick(['chill', 'cook', 'max']),
    upgrades: Array.from({ length: Math.floor(rnd() * 8) }, () => pick(UPGRADES)),
    bossLosses: Math.floor(rnd() * 4),
  };
  const g = MAX.startShift(shift),
    player = makePlayer(MAX),
    events = [];
  MAX.on('*', (d, name) => events.push({ ...d, name }));
  MAX.input.override = makeMonkey(seed, player, pick([0, 0.4, 0.7]));
  const extinguishers = everything(g).filter((i) => i.kind === 'ext').length;
  let before = { all: everything(g), loose: 0 },
    frame = 0;
  const step = () => {
    events.length = 0;
    MAX.step(1 / 60);
    frame++;
    before = checkFrame(g, S, events, before, extinguishers);
  };
  try {
    for (let i = 0; i < 2700 && g.mode === 'play'; i++) step();
    // Whatever mess that made, a sensible player must still be able to serve something. Time pressure is off: this is about being stuck, not about being slow.
    if (g.mode === 'play') {
      MAX.input.override = makePlayer(MAX, { greed: 1.02 });
      let served = false;
      for (let i = 0; i < 9000 && !served; i++) {
        g.timeLeft = Math.max(g.timeLeft, 30);
        g.lives = 9;
        for (const c of g.customers) if (c.state === 'wait') c.patienceLeft = c.maxPatience;
        if (g.boss) g.boss.atkT = 9;
        step();
        served = events.some((e) => e.name === 'serve');
      }
      need(served, 'soft-lock: nothing could be served in 150 seconds');
    }
  } catch (e) {
    e.message = `${e.message}\n  in run PROPERTY_SEED=${seed}, frame ${frame}, ${JSON.stringify(shift)}`;
    throw e;
  }
  return frame;
}

describe('random play never breaks the game', () => {
  test.each(Array.from({ length: GROUPS }, (_, i) => [i + 1]))(
    'batch %i: no errors, no impossible numbers, nobody lost, nothing copied or vanished, never stuck',
    (batch) => {
      let frames = 0;
      for (let s = FIRST + batch - 1; s < FIRST + RUNS; s += GROUPS) frames += randomRun(s);
      expect(frames).toBeGreaterThan(0);
    },
    600000,
  );
});
