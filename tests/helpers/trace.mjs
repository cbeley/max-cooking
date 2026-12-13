// Records and replays whole shifts, and boils the result down to something that can be compared.
import { createHash } from 'node:crypto';
import { loadGame } from './load.mjs';
import { makeMonkey } from './monkey.mjs';
import { makePlayer } from './player.mjs';

const BUTTONS = ['grab', 'action', 'dash', 'max'],
  r3 = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 + 0 : v);
const digest = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);
const thing = (it) =>
  !it
    ? 0
    : it.kind === 'plate'
      ? [it.dish, it.parts.map(thing)]
      : [it.kind, it.ing, it.state, it.q, r3(it.p), r3(it.chop), it.crits, !!it.burnt];

/** Everything that matters in the simulation, without object ids and without who the customers look like. */
export function snapshot(g) {
  return [
    r3(g.t),
    g.mode,
    g.score,
    g.streak,
    g.combo,
    r3(g.meter),
    r3(g.maxT),
    r3(g.timeLeft),
    g.lives,
    g.wave,
    r3(g.tacoTime),
    g.taco && [r3(g.taco.x), r3(g.taco.y)],
    g.gimmick && [g.gimmick.kind, r3(g.gimmick.warn), r3(g.gimmick.live)],
    g.chefs.map((c) => [r3(c.x), r3(c.y), r3(c.fx), r3(c.fy), r3(c.stun), r3(c.charge), thing(c.item)]),
    g.stations.map((s) => [s.type, s.dir, r3(s.fire), r3(Math.max(0, s.flare)), thing(s.item)]),
    g.items.map((l) => [r3(l.x), r3(l.y), r3(l.z), thing(l.item)]),
    g.customers.map((c) => [c.recipe, c.slot, c.state, r3(c.x), r3(c.patienceLeft), !!c.dare, !!c.boss]),
    g.hazards.map((h) => [h.kind, h.phase, r3(h.x), r3(h.y)]),
    g.boss && [g.boss.state, r3(g.boss.hpLeft)],
  ];
}

// ---- Inputs as text: "<frames, base 36>:<x><y><buttons>" per stretch; x and y are letters a..u for -1..1 ----
const letter = (v) => String.fromCharCode(97 + Math.round((v + 1) * 10)),
  number = (c) => (c.charCodeAt(0) - 107) / 10;
const encode = (q) =>
  letter(q.x || 0) + letter(q.y || 0) + BUTTONS.reduce((n, b, i) => n + (q[b] ? 1 << i : 0), 0).toString(16);
const decode = (s) => {
  const bits = parseInt(s[2], 16),
    q = { x: number(s[0]), y: number(s[1]) };
  BUTTONS.forEach((b, i) => {
    q[b] = !!(bits & (1 << i));
  });
  return q;
};
const pack = (frames) => {
  const out = [];
  let n = 0;
  frames.forEach((f, i) => {
    n++;
    if (f !== frames[i + 1]) {
      out.push(n.toString(36) + ':' + f);
      n = 0;
    }
  });
  return out.join(' ');
};
const unpack = (text) =>
  text.split(' ').flatMap((s) => {
    const [n, f] = s.split(':');
    return Array(parseInt(n, 36)).fill(f);
  });

/** Have the plain player, with some random nonsense mixed in, play a shift. Returns the inputs as text, one per chef. */
export function record(shift, seconds, seed = 1) {
  const MAX = loadGame(),
    g = MAX.startShift(shift),
    drive = makeMonkey(seed, makePlayer(MAX, { greed: 1.4 }), 0.85),
    frames = g.chefs.map(() => []);
  MAX.input.override = (p, game, dt) =>
    drive(p, game, dt).map((q, i) => {
      const f = encode(q);
      frames[i].push(f);
      return decode(f);
    });
  for (let i = 0; i < seconds * 60 && g.mode === 'play'; i++) MAX.step(1 / 60);
  return frames.map(pack);
}

/**
 * Play a shift and describe what happened: a checkpoint every 10 seconds (hash of every frame and event so far) and the final numbers.
 * `inputs`: text from record(), or 'player' to let the plain player decide live, which also covers the planner.
 * `everyFrame(MAX, frame)` may draw or do other things that must not matter.
 */
export function replay(shift, inputs, { MAX = loadGame(), everyFrame, seconds = 400 } = {}) {
  const live = inputs === 'player',
    frames = live ? null : inputs.map(unpack),
    length = live ? seconds * 60 : frames[0].length,
    g = MAX.startShift(shift),
    all = createHash('sha256'),
    checkpoints = [];
  let n = 0;
  MAX.input.override = live ? makePlayer(MAX, { greed: 1.4 }) : () => frames.map((f) => decode(f[n] || 'kk0'));
  g.frozen = false;
  const note = () =>
    checkpoints.push(
      `${Math.round(((n + 1) / 60) * 10) / 10}s score ${g.score} ${all.copy().digest('hex').slice(0, 12)}`,
    );
  const off = MAX.on('*', (d, e) =>
    all.update(JSON.stringify([e, r3(d.x), r3(d.y), d.q, d.n, d.kind, d.stage, d.recipe, d.score, d.stars, d.left])),
  );
  for (; n < length && g.mode === 'play'; n++) {
    MAX.step(1 / 60);
    all.update(JSON.stringify(snapshot(g)));
    if (everyFrame) everyFrame(MAX, n);
    if ((n + 1) % 600 === 0 || g.mode !== 'play') note();
  }
  off();
  return {
    mode: g.mode,
    score: g.score,
    wave: g.wave,
    boss: g.boss ? r3(g.boss.hp) : null,
    stats: JSON.parse(JSON.stringify(g.stats)),
    checkpoints,
    end: digest(all.digest('hex')),
  };
}

/** Order matters: the seeded generator picks from these lists by position. */
export const lists = () => {
  const M = loadGame();
  return JSON.parse(
    JSON.stringify({
      worlds: M.WORLDS.map((w) => w.id),
      ingredients: Object.keys(M.INGREDIENTS),
      recipes: Object.keys(M.RECIPES),
      upgrades: Object.keys(M.UPGRADES),
      customers: M.art.customerIds || Object.keys(M.art.customer), // the ones who can walk in
      difficulties: Object.keys(M.DIFFICULTY),
    }),
  );
};
