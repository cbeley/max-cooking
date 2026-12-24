// TWIST! cards (MAX-044, memes D24): once in a while, mid-shift, a card flips in and the rules go silly for 16 seconds.
// Never on the very first shifts, never with a boss, never twice in one shift. Every twist pays: none can cost a customer.
// While the card flips in (CARD seconds) nothing cooks and nobody loses patience, so reading it is free.
// STORY and CHILL only ever deal the gentle ones; COOK and MAX may also deal the spicy ones, which trade a harder kitchen for bigger pay.
// Off unless startShift is given `twists`: true (the game's own shifts), a number (a seed of its own), or a twist id (always that one).
// Recorded replays and unit tests leave it out, so they play exactly as before. Own random stream: the shift keeps its old dice.
// sim.js reads g.tw (multipliers, all 1 when idle; see MAX.TWIST_NONE in mods.js). Owner: gameplay engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const rngOf = (seed) => { let s = (seed ^ 0x7a157) >>> 0 || 13; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };
  const CARD = 1.6, LIVE = 16, BYE = 1.2, CHANCE = 0.55;
  // k: what changes (see MAX.TWIST_NONE). pay: what a serve says while it runs. spicy: COOK and MAX only. not: worlds where it makes no sense.
  const LIST = [
    { id: 'dogs', title: 'THE CUSTOMERS ARE DOGS NOW', sub: 'They are very good. They wait twice as long. They tip in treats.', k: { dogs: 1, drain: 0.5, score: 1.2 }, pay: 'GOOD BOY TIP!', color: '#ffb347' },
    { id: 'float', title: 'GRAVITY IS OPTIONAL', sub: 'Throws fly 40% further. Catching is easy. Nobody knows why.', k: { float: 1, throw: 1.4, catch: 1.5 }, pay: 'ZERO-G SERVICE!', color: '#7fd8ff', not: ['orbit'] },
    { id: 'fried', title: 'ONLY FRIED FOOD', sub: 'Every cooker is a fryer now. Everything cooks 50% faster. Crunch.', k: { cook: 1.5 }, pay: 'CRUNCH!', color: '#ffd21f' },
    { id: 'critics', title: 'THE CRITICS ARE HERE', sub: 'MAX dishes pay DOUBLE. Anything less gets a polite nod.', k: { maxPay: 2 }, pay: 'THE CRITICS WEEP!', color: '#ff5fb4', maxOnly: true },
    { id: 'espresso', title: 'EVERYONE HAD THREE ESPRESSOS', sub: 'Chefs run 30% faster. Dash recharges twice as fast.', k: { speed: 1.3, dashCd: 0.5 }, pay: 'ZOOM!', color: '#c08a5a' },
    { id: 'drama', title: 'DRAMATIC SLOW-MO', sub: 'MAX lasts twice as long. Savour it. Really savour it.', k: { maxDwell: 0.5 }, pay: 'SAVOURED!', color: '#b07cff' },
    { id: 'rush', title: 'SURPRISE BUS TOUR', sub: 'Customers arrive twice as fast. Every serve pays +50%.', k: { spawn: 2, score: 1.5 }, pay: 'TOURIST MONEY!', color: '#7ee04a', spicy: true },
    { id: 'soap', title: 'SOMEBODY MOPPED', sub: 'The floor is slippery. Every serve pays +50% STYLE POINTS.', k: { grip: 0.32, score: 1.5 }, pay: 'STYLE POINTS!', color: '#9ff3ff', spicy: true },
  ];
  const BY = {}; for (const d of LIST) { d.tw = Object.freeze(Object.assign({}, MAX.TWIST_NONE, d.k)); d.card = Object.freeze(Object.assign({}, d.tw, { cook: 0, dwell: 0, drain: 0, spawn: 0, clock: 0 })); BY[d.id] = d; }
  const NONE = () => MAX.TWIST_NONE;
  // While the Tasteburst Judge has the screen (src/sim/judge.js) the room holds still too: the same rule as reading a card.
  const HOLD = new Map(); HOLD.set(MAX.TWIST_NONE, Object.freeze(Object.assign({}, MAX.TWIST_NONE, { cook: 0, dwell: 0, drain: 0, spawn: 0, clock: 0 }))); for (const d of LIST) { HOLD.set(d.tw, d.card); HOLD.set(d.card, d.card); }

  /** Which twists this shift may deal. */
  function pool(g) {
    const gentle = !!g.diff.noLose;
    return LIST.filter((d) => !(d.spicy && gentle) && !(d.not && d.not.indexOf(g.worldId) >= 0));
  }
  function init(g, opts) {
    g.twist = null; g.tw = NONE(); const o = opts && opts.twists; g.twx = { at: Infinity, def: null, base: NONE(), on: !!o };
    if (MAX.judge) MAX.judge.init(g, opts); if (!o) return;
    const forced = typeof o === 'string' && BY[o] ? BY[o] : null, rng = rngOf(typeof o === 'number' ? o : g.seed || 1);
    if (g.boss || g.level.boss) return;
    if (!g.endless && g.world === 0 && (g.shift === 0 || g.diff.story)) return; // the first shifts are for learning the kitchen (STORY: the whole diner)
    if (!forced && rng() >= CHANCE) return;
    const list = pool(g), weights = list.map((d) => (d.spicy ? 2 : 1)), sum = weights.reduce((a, b) => a + b, 0); let r = rng() * sum, def = list[list.length - 1];
    for (let i = 0; i < list.length; i++) { r -= weights[i]; if (r < 0) { def = list[i]; break; } }
    if (forced) def = forced;
    g.twx.def = def;
    // when: in the middle of a timed shift with room to finish (it ends 8 s before the last 12 s); STORY after its first dish; endless after a minute or so
    g.twx.at = g.dishGoal ? 0 : g.endless ? 50 + rng() * 50 : Math.min(g.duration * (0.3 + rng() * 0.25), g.duration - (CARD + LIVE + BYE + 20));
    if (opts.twistAt != null) g.twx.at = opts.twistAt;
  }
  function step(g, dt) {
    const x = g.twx; if (!x || !x.on) return;
    if (MAX.judge) MAX.judge.step(g, dt); turn(g, x, dt); g.tw = g.judge ? HOLD.get(x.base) : x.base;
  }
  function turn(g, x, dt) {
    let q = g.twist;
    if (!q) {
      if (!x.def || g.t < x.at || g.over || g.taco || (g.dishGoal && g.dishes.length < 1)) return; // never on top of the flying taco
      if (!g.endless && !g.dishGoal && g.timeLeft < CARD + LIVE + 6) { x.def = null; return; } // too late now: skip it, never rush it
      const d = x.def; x.def = null;
      q = g.twist = { id: d.id, def: d, phase: 'card', t: 0, left: LIVE, live: LIVE, pays: 0 }; x.base = d.card;
      g.stats.twists = (g.stats.twists || 0) + 1; MAX.emit('twist', { what: 'card', id: d.id, x: 800, y: 470 }); return;
    }
    q.t += dt;
    if (q.phase === 'card' && q.t >= CARD) { q.phase = 'live'; q.t = 0; x.base = q.def.tw; MAX.emit('twist', { what: 'live', id: q.id, x: 800, y: 470 }); }
    else if (q.phase === 'live') { q.left = Math.max(0, LIVE - q.t); if (q.t >= LIVE || g.over) { q.phase = 'bye'; q.t = 0; x.base = NONE(); MAX.emit('twist', { what: 'end', id: q.id, pays: q.pays, x: 800, y: 470 }); } }
    else if (q.phase === 'bye' && q.t >= BYE) { q.phase = 'done'; }
  }
  /** sim.js tells us about each serve while a twist runs, so the card can say what it paid. */
  function served(g, q) {
    const t = g.twist; if (!t || t.phase !== 'live') return null; const d = t.def;
    if (d.maxOnly && q !== 'max') return null; t.pays++; return d.pay;
  }

  MAX.twists = { LIST, BY, CARD, LIVE, BYE, CHANCE, init, step, served };
})();
