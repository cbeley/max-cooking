// STORY's goal (MAX-144): no clock at all, a shift ends when three dishes have gone out. Pure rules, no state; sim.js and boss.js ask.
// The whole of it: customers wait for ever, nothing catches fire, the board holds at most two orders and never more than the shift still needs,
// and a boss is fed by three of its dishes (a third of its appetite each), then the FINISHING MOVE as always.
// Stars come from how the dishes were cooked: any three = 1, none of them burnt = 2, and a PERFECT or MAX!!! among them = 3.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const N = 3;
  MAX.dishGoal = {
    N,
    /** What each star asks for, in the words of the shift card and the results. */
    LABELS: ['SERVE 3', 'NONE BURNT', 'PERFECT OR MAX'],
    /** Stars for the dishes served so far ({ q, burnt } each), when the shift needed `need` of them. */
    stars(dishes, need = N) {
      const d = (dishes || []).slice(0, need);
      if (d.length < need || !need) return 0;
      if (d.some((x) => x.burnt)) return 1;
      return d.some((x) => x.q === 'perfect' || x.q === 'max') ? 3 : 2;
    },
    /** How many dishes a boss still needs, from how full it already is (a boss carried over from a lost try may need fewer). */
    bossNeed: (hp) => Math.max(1, Math.min(N, Math.ceil(hp * N - 1e-6))),
  };
})();
