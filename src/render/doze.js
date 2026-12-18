// Token maxing (MAX-124): a chef left standing still with a full MAX meter dozes off, "waiting for the refresh".
// MAX MODE wakes them in a burst. Effects only: reads MAX.game, never changes it, so the simulation and golden runs are untouched.
// It doubles as a hint: a player who has not found the MAX button gets a sleepy chef asking for it. Lines live in src/content/flavor.js.
(function () {
  'use strict';
  const MAX = window.MAX, STEP = 0.25, NAP = 5, AGAIN = 25;
  const pick = (a) => a[(Math.random() * a.length) | 0];
  let idle = [], asleep = -1, z = 0, talk = 0, rest = 0, woke = 99;

  function lines() { return MAX.FLAVOR || {}; }
  function reset() { idle = []; asleep = -1; z = talk = 0; rest = 0; woke = 99; }
  function wake(h, how) {
    asleep = -1; woke = 0; rest = AGAIN;
    if (how === 'move' && h) MAX.fx.text('!', h.x, h.y - 150, { size: 40, color: '#ffe14d', life: 0.6 });
  }
  function tick() {
    const g = MAX.game, fx = MAX.fx, ui = MAX.ui || {};
    if (!fx || !g || g.mode !== 'play' || g.frozen || ui.screen || ui.demo || MAX.headless || !g.chefs) return;
    woke += STEP; rest = Math.max(0, rest - STEP);
    const full = g.meter >= 1 && !(g.maxT > 0);
    if (asleep >= 0) {
      const h = g.chefs[asleep];
      if (!h || !full) { asleep = -1; return; }
      if (h.moving) { wake(h, 'move'); return; }
      if ((z += STEP) >= 0.75) { z = 0; fx.text(pick(['z', 'Z', 'z z']), h.x + 54, h.y - 128, { size: 30 + Math.random() * 14, color: '#c9b6d8', life: 1.2, rise: 40, rot: 0.15 }); }
      if ((talk += STEP) >= 4.5) { talk = 0; fx.text(pick(lines().doze || ['waiting for the refresh...']), h.x, h.y - 190, { size: 28, color: '#fff6e6', life: 2.4, rise: 12, rot: 0 }); }
      return;
    }
    g.chefs.forEach((h, i) => { idle[i] = full && !h.moving && !h.dashT ? (idle[i] || 0) + STEP : 0; });
    if (rest > 0) return;
    const i = idle.findIndex((t) => t >= NAP);
    if (i < 0) return;
    const h = g.chefs[i]; asleep = i; z = 0.75; talk = 4.5; idle = [];
    fx.burst('dust', h.x, h.y - 90, { n: 4, size: 0.6 });
  }
  function maxstart() {
    const g = MAX.game, fx = MAX.fx;
    if (!fx || MAX.headless || !g || !g.chefs || (asleep < 0 && woke > 1.5)) return;
    const h = g.chefs[asleep >= 0 ? asleep : 0] || g.chefs[0]; asleep = -1; woke = 99; rest = AGAIN;
    // Below MAX MODE!!! (y 450, 140 px), so the two never fight for the same spot.
    setTimeout(() => {
      fx.text(pick(lines().refreshed || ['FULLY REFRESHED!']), 800, 640, { size: 64, color: '#ffe14d', life: 1.5, rise: 30, screen: true, rot: 0.04 });
      if (h) { fx.burst('stars', h.x, h.y - 80, { n: 20, power: 1.5 }); fx.wave(h.x, h.y - 60, { r: 260, w: 22, color: '#ffe14d' }); }
    }, 280);
  }
  function wire() {
    if (!MAX.on) return false;
    MAX.on('shiftstart', reset); MAX.on('maxstart', maxstart); MAX.on('maxend', () => { woke = 99; });
    setInterval(tick, STEP * 1000);
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire);
})();
