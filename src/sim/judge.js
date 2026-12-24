// SAFFRON SPARKLE, the Tasteburst Judge (MAX-044, memes D07): now and then she tastes a MAX!!! dish and has the most dramatic reaction
// in the history of soup. Her coat explodes into croissants; she always packs a spare. It is pure bonus: +50% of that serve and a
// quarter of the MAX meter, and the room holds still while she has the screen (src/sim/twists.js applies the hold).
// Same switch as the TWIST! cards (`twists` in startShift), so replays never meet her. Own random stream. Owner: gameplay engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const rngOf = (seed) => { let s = (seed ^ 0x5aff0d) >>> 0 || 17; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };
  const SHOW = 3.4, CHANCE = 0.4, FIRST = 20, AGAIN = 150, BONUS = 0.5, METER = 0.25;
  const LINES = ['THIS BROTH CONTAINS A SUNRISE!', 'I CAN SEE THE OCEAN! IT IS PERFECTLY SALTED!', 'MY TASTE BUDS ARE APPLAUDING!', 'A THOUSAND TINY CHEFS ARE DANCING ON MY TONGUE!', 'THIS IS NOT FOOD. THIS IS A LOVE LETTER!', 'I HAVE TASTED... THE FUTURE!', 'GRANDMA?! IS THAT YOU?!', 'THE FLAVOUR HAS A SEQUEL!'];
  const COAT = ['HER COAT COULD NOT HANDLE THE FLAVOUR', 'THE FLAVOUR BLEW HER COAT CLEAN OFF', 'HER COAT EXPLODED INTO CROISSANTS'];

  function init(g, opts) {
    g.judge = null; const o = opts && opts.twists, rng = rngOf(typeof o === 'number' ? o : g.seed || 1);
    const ok = !!o && !g.boss && !(g.level && g.level.boss) && (g.endless || !(g.world === 0 && (g.shift === 0 || g.diff.story)));
    g.jx = { on: ok, rng, next: opts && opts.judge ? 0 : FIRST, force: !!(opts && opts.judge), lines: LINES.slice() };
  }
  /** A MAX!!! dish was served for `pts`. She may taste it. Returns the bonus, or 0. */
  function served(g, q, pts, x) {
    const j = g.jx; if (!j || !j.on || q !== 'max' || g.judge || g.over || g.t < j.next || (g.twist && g.twist.phase === 'card')) return 0;
    if (!j.force && j.rng() >= CHANCE) return 0;
    const bonus = Math.max(5, Math.round((pts * BONUS) / 5) * 5), line = j.lines.splice((j.rng() * j.lines.length) | 0, 1)[0] || LINES[0], coat = COAT[(j.rng() * COAT.length) | 0];
    if (!j.lines.length) j.lines = LINES.slice();
    g.score += bonus; MAX.sim.addMeter(METER); j.next = g.endless ? g.t + AGAIN : Infinity; j.force = false;
    g.judge = { t: 0, life: SHOW, line, coat, bonus, x }; g.stats.tastebursts = (g.stats.tastebursts || 0) + 1;
    MAX.emit('judge', { what: 'taste', bonus, text: line, coat, x, y: 200 }); return bonus;
  }
  function step(g, dt) { const q = g.judge; if (!q) return; q.t += dt; if (q.t >= q.life) { g.judge = null; MAX.emit('judge', { what: 'done' }); } }

  MAX.judge = { init, served, step, SHOW, CHANCE, LINES };
})();
