// MAX NEW YEAR (MAX-174): the COUNTDOWN SHIFT, TODAY'S SPECIAL from 31 December to 2 January (src/sim/daily.js says which days).
// The crowd counts down the last ten seconds out loud ('countdown' {n: 10..1}, then {n: 0}); every dish served in those ten seconds is
// remembered, and the last one of them, the midnight dish, pays its points again in fireworks when the clock hits zero ('midnight').
// STORY has no clock: there the third dish is the midnight dish (the crowd shouts zero the moment it lands).
// Only for startShift({ countdown: true }), never endless or a boss. Nothing else changes, and
// no other shift ever sees it: replays, golden runs and the campaign play exactly as before. DOM-free and fixed step. Owner: lead writer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const FROM = 10;
  function init(g, opts) {
    const on = !!(opts && opts.countdown) && !g.endless && !g.boss && !(g.level && g.level.boss);
    g.cd = on ? { on: true, said: FROM + 1, last: null, paid: 0 } : null;
  }
  function step(g) {
    const c = g.cd; if (!c || g.over || g.dishGoal) return; const n = Math.ceil(g.timeLeft);
    if (n <= FROM && n >= 1 && n < c.said) { c.said = n; MAX.emit('countdown', { n, x: 800, y: 190 }); }
  }
  /** Every serve: inside the last ten seconds it might be the midnight dish. */
  function served(g, pts, x) {
    const c = g.cd; if (!c || g.over) return;
    if (g.dishGoal) { if ((g.dishes || []).length === g.dishGoal - 1 && !c.paid) { MAX.emit('countdown', { n: 0, x: 800, y: 190 }); pay(g, pts, x); } return; } // STORY: the last of the three (g.dishes grows after this event)
    if (g.timeLeft <= FROM) c.last = { pts, x };
  }
  function pay(g, pts, x) { const c = g.cd; c.paid = pts; g.score += pts; g.stats.midnight = (g.stats.midnight || 0) + 1; MAX.emit('midnight', { bonus: pts, x, y: 190 }); }
  /** The clock hit zero (endShift, before the stars are counted): fireworks for the midnight dish. */
  function end(g) {
    const c = g.cd; if (!c || g.dishGoal || g.timeLeft > 0.05) return; // a shift closed early never reached midnight
    MAX.emit('countdown', { n: 0, x: 800, y: 190 });
    if (c.last) pay(g, c.last.pts, c.last.x);
  }
  MAX.on('serve', (e) => { const g = MAX.game; if (g && g.cd && !e.boss) served(g, e.score, e.x); });
  MAX.countdown = { init, step, end, FROM };
})();
