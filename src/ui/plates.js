// STORY's three plates (MAX-144): the HUD box where the clock used to be, and the goal line on the shift card. ui.js calls hud() and card().
// The rules are src/sim/goal.js: g.dishGoal dishes to serve (0 = not STORY), g.dishes the ones served so far ({ q, burnt, recipe }).
(function () {
  'use strict';
  const MAX = window.MAX, K = MAX.ui.kit, { C, OUT, txt, panel, at, dish, backOut, reduced } = K;
  const RING = { good: '#ffffff', perfect: '#7fe9ff', max: '#ffd42e' };
  let filled = []; // ui time at which each plate filled, for its pop
  MAX.on('shiftstart', () => { filled = []; });

  /** One plate slot: an empty dashed plate, or the dish that went out with a ring in the colour of its quality. */
  function slot(c, d, x, y, r, pop, next) {
    c.save(); c.translate(x, y);
    if (!d) {
      const b = next && !reduced() ? 1 + 0.07 * Math.max(0, Math.sin(MAX.ui.t * 5)) : 1; c.scale(b, b);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.setLineDash([5, 5]); c.lineWidth = 3; c.strokeStyle = next ? '#fff' : 'rgba(255,255,255,.55)'; c.stroke(); c.setLineDash([]);
    } else {
      const k = Math.max(0.01, backOut(pop / 0.3)); c.scale(k, k);
      c.fillStyle = d.burnt ? '#5a3a2a' : RING[d.q] || '#fff'; c.beginPath(); c.arc(0, 0, r + 3, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      dish(c, d.recipe, 0, 0, r * 2.5);
    }
    c.restore();
  }
  /** In place of the clock: SERVE 3 DISHES, and a plate for each dish that fills as it goes out. */
  function hud(c, g) {
    const n = g.dishGoal, got = g.dishes || [], t = MAX.ui.t;
    for (let i = filled.length; i < got.length; i++) filled[i] = t;
    at(c, 82, 64, -0.03, 1, () => {
      panel(c, -72, -52, 144, 104, C.purple, { r: 20, drop: 5 });
      txt(c, 'SERVE ' + n + ' DISHES', 0, -32, 19, { fill: C.yellow, max: 132 });
      const gap = n > 2 ? 44 : 50;
      for (let i = 0; i < n; i++) slot(c, got[i], (i - (n - 1) / 2) * gap, 14, 18, t - (filled[i] || t), i === got.length);
    });
  }
  /** The shift card's goal line, where the other modes show their star scores. */
  function card(c, g, y) {
    txt(c, 'SERVE ' + g.dishGoal + ' DISHES', -96, y, 40, { fill: C.yellow, max: 420 });
    for (let i = 0; i < g.dishGoal; i++) slot(c, null, 178 + i * 62, y, 24, 0, false);
    txt(c, "No clock. No rush. Cook it your way.", 0, y + 40, 22, { fill: C.cream, body: true, max: 700 });
  }
  /** Stars so far, from the dishes served (the score box shows them live). */
  const starsNow = (g) => ((g.dishes || []).length ? MAX.dishGoal.stars(g.dishes, g.dishes.length) : 0);
  MAX.storyPlates = { hud, card, starsNow };
})();
