// Render resolution and frame pacing (MAX-117). Owner: build engineer.
// The canvas is drawn at the window's size times the screen's pixel ratio, but never above CAP times the logical 1600x900:
// cached art tops out near 2x (sprites, backdrop layers, floors), so more pixels add little sharpness and cost on every frame.
// A 5K screen at full size would otherwise draw 5120x2880 (14.7 MP) instead of 3200x1800 (5.8 MP).
// A governor watches the real frame pacing. When frames do not keep up for two seconds it first draws every second frame on
// fast (120 Hz) screens, then lowers the resolution in steps, never below 1x. After 30 smooth seconds it tries one step back;
// if that is slow again it stays down. Budgets and numbers: docs/ARCHITECTURE.md, "Performance".
//   ?res=N     fixed backing scale N (1 = 1600x900, 2 = 3200x1800), no governor
//   ?res=auto  governor on even under automation (it is off when navigator.webdriver is set, so tools see a fixed size)
//   ?perf=1    a small readout of frame rate, frame interval, canvas size and governor state
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), CAP = 2, STEPS = [1, 0.85, 0.72, 0.6];
  const search = typeof location !== 'undefined' ? location.search : '', bot = typeof navigator !== 'undefined' && !!navigator.webdriver;
  const arg = /[?&]res=([\w.]+)/.exec(search), fixed = arg && arg[1] !== 'auto' ? Math.max(0.5, Math.min(4, +arg[1] || CAP)) : 0;
  const view = (MAX.view = {
    cap: CAP, level: 0, skip: false, fixed,
    auto: !fixed && (!bot || !!arg),
    show: /[?&]perf=1/.test(search),
    stats: { fps: 0, ms: 0, base: 0, w: 0, h: 0, scale: 0 },
    onChange: null, // set by boot.js: re-applies the canvas size
    /** Backing pixels per logical unit for a canvas shown at `css` CSS pixels per logical unit. */
    scale(css) {
      const natural = css * Math.min(3, window.devicePixelRatio || 1);
      if (fixed) return fixed;
      return Math.max(Math.min(1, natural), Math.min(CAP, natural) * STEPS[view.level]);
    },
    /** Called once per animation frame. Returns false when this frame should be skipped (pacing on fast screens). */
    tick(now) {
      const dt = last ? now - last : 0; last = now; n++;
      if (dt > 0 && dt < 250) ints.push(dt);
      if (now - start >= 1000) { judge(now); start = now; ints.length = 0; }
      return !(view.skip && n & 1);
    },
  });
  let last = 0, n = 0, start = 0, slow = 0, good = 0, hold = 3000, base = 17.5, lastUp = -1e9, locked = false;
  const ints = [];
  function judge(now) {
    if (ints.length < 10) return;
    const s = ints.slice().sort((a, b) => a - b), med = s[s.length >> 1];
    base = Math.min(base, s[Math.floor(s.length * 0.1)]); // the screen's refresh interval, learned; assumes at least ~57 Hz
    Object.assign(view.stats, { fps: Math.round(1000 / med), ms: +med.toFixed(1), base: +base.toFixed(1) });
    if (!view.auto || (typeof document !== 'undefined' && document.hidden) || now < hold) return;
    if (med > base * 1.35 + 1) { good = 0; if (++slow >= 2) { slow = 0; step(now, -1); } }
    else { slow = 0; if (!locked && (view.level || view.skip) && med <= base * 1.1 + 0.5 && ++good >= 30) { good = 0; step(now, 1); } }
  }
  function step(now, dir) {
    if (dir < 0) {
      if (now - lastUp < 15000) locked = true; // tried to go back up and it was slow again: stay here for this session
      if (!view.skip && base < 11) view.skip = true;
      else if (view.level < STEPS.length - 1) view.level++;
      else return;
    } else { if (view.level) view.level--; else view.skip = false; lastUp = now; }
    hold = now + 3000; // the sprite caches refill after a change; do not judge those frames
    if (view.onChange) view.onChange();
  }
  /** The ?perf=1 readout, drawn last in screen space. */
  view.draw = function (c) {
    if (!view.show) return;
    const t = view.stats, s = `${t.fps} fps  ${t.ms} ms (screen ${t.base})  canvas ${t.w}x${t.h} x${t.scale.toFixed(2)}  ${view.fixed ? 'fixed' : view.auto ? 'auto' : 'off'} L${view.level}${view.skip ? ' half-rate' : ''}`;
    c.save(); c.font = 'bold 15px monospace'; c.textBaseline = 'top'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(4, 4, c.measureText(s).width + 12, 22); c.fillStyle = '#9dff7a'; c.fillText(s, 10, 8); c.restore();
  };
})();
