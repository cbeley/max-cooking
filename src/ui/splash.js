// The first screen: the logo and "PRESS ANYTHING TO COOK". Browsers refuse sound until the visitor clicks, taps or presses a key,
// so this screen asks for exactly that, and the press that dismisses it also starts the title song (one press, never two).
// If the browser already allows sound at load there is no splash. Owner: boot engineer. docs/STUDIO.md has the rules; boot.js wires the events.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const W = 1600, H = 900, TAU = Math.PI * 2, OUT_TIME = 0.5;
  const FLOATERS = ['beef.grill', 'cheese.raw', 'lobster.pot', 'tomato.raw', 'egg.pan', 'shrimp.fryer', 'avocado.raw', 'chili.raw', 'strawberry.raw', 'pineapple.raw', 'beef.grill', 'cheese.raw'];
  let state = 'off', T = 0, out = 0, stamped = false, pads = {};
  const reduced = () => !!(MAX.fx && MAX.fx.reduced && MAX.fx.reduced());
  const ease = (t) => t * t * t;

  function press(how) {
    if (state !== 'wait') return false;
    state = 'out'; out = 0; stamped = false; splash.how = how;
    const A = MAX.audio;
    // Inside the press itself: resume the sound (the browser only allows it here) and let the title song start.
    try { if (A && A.hold) A.hold(false); } catch (e) { /* audio is optional */ }
    if (MAX.ui && MAX.ui.show) MAX.ui.show('title'); // the title's own entrance starts now, under the slam
    return true;
  }

  const splash = (MAX.splash = {
    /** True while the splash waits for the press: the menus below must not see any input. */
    get blocking() { return state === 'wait'; },
    get active() { return state === 'wait' || state === 'out'; },
    get state() { return state; },
    how: null,
    /** Called once by boot.js, after the title is shown. Does nothing when there is no sound to wait for. */
    start() {
      if (state !== 'off') return;
      const A = MAX.audio, loc = typeof location !== 'undefined' ? location.search : '';
      if (/[?&](splash=0|bot=1)\b/.test(loc) || !A || !A.prepare || !(window.AudioContext || window.webkitAudioContext)) return;
      A.hold(true);
      if (!A.prepare() || !A.context) { A.hold(false); return; }
      const ac = A.context;
      if (ac.state === 'running') { A.hold(false); return; } // sound is already allowed: the song starts at once, nothing to wait for
      state = 'wait'; T = 0;
      for (const p of (navigator.getGamepads ? navigator.getGamepads() : []) || []) if (p) pads[p.index] = p.buttons.some((b) => b && b.pressed); // a button held since before does not count
      ac.addEventListener('statechange', () => { if (ac.state === 'running') press('allowed'); }); // the browser let go by itself (a returning visitor)
    },
    /** For tools and tests: no splash, start the title as if it had been pressed. */
    skip() { if (state === 'wait') { press('skip'); state = 'off'; } },
    /** Keyboard. Returns true when the splash took the event. Browser shortcuts and bare modifiers pass through. */
    key(e) {
      if (state !== 'wait') return false;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(Meta|Control|Alt|Shift|CapsLock|Escape|OS|Fn|ContextMenu)$/.test(e.key) || e.code === 'Escape') return false;
      if (e.repeat) return true;
      press('key'); return true;
    },
    /** Mouse, touch, pen. A mouse press counts at once; a finger counts when it lifts, which is when browsers allow sound. */
    pointer(type, e) {
      if (state !== 'wait') return false;
      const touch = e && e.pointerType && e.pointerType !== 'mouse';
      if ((type === 'down' && !touch) || (type === 'up' && touch)) press(touch ? 'tap' : 'click');
      return true;
    },
    /** touchend and click as a fallback for browsers that send no pointer events. */
    tap(how) { return press(how || 'tap'); },
    press,
    update(dt) {
      if (state === 'off' || state === 'done') return;
      T += dt;
      if (state === 'wait') {
        for (const p of (navigator.getGamepads ? navigator.getGamepads() : []) || []) {
          if (!p) continue; const down = p.buttons.some((b) => b && b.pressed);
          if (down && !pads[p.index]) { pads[p.index] = true; press('pad'); break; } pads[p.index] = down;
        }
        return;
      }
      out += dt;
      if (!stamped && out > 0.1) { stamped = true; try { if (MAX.audio && MAX.audio.sfx) MAX.audio.sfx('stamp'); } catch (e) { /* optional */ } }
      if (out >= OUT_TIME) state = 'done';
    },
    draw(c) {
      if (state !== 'wait' && state !== 'out') return;
      const K = MAX.ui && MAX.ui.kit; if (!K) return;
      const calm = reduced();
      if (state === 'wait') { body(c, K, calm); return; }
      const p = Math.min(1, out / OUT_TIME);
      if (calm) { c.save(); c.globalAlpha = 1 - p; body(c, K, true); c.restore(); return; }
      // the slam: a quick squash, then the whole screen is thrown up and away, with a flash on the hit
      const q = ease(Math.max(0, (p - 0.12) / 0.88)), squash = p < 0.12 ? 1 + 0.06 * Math.sin((p / 0.12) * Math.PI) : 1;
      c.save(); c.translate(W / 2, H / 2); c.rotate(-0.35 * q); c.scale(squash * (1 + 0.25 * q), squash * (1 + 0.25 * q)); c.translate(-W / 2 + q * -300, -H / 2 - q * 1200);
      body(c, K, false); c.restore();
      if (p < 0.2) { c.save(); c.globalAlpha = 0.85 * (1 - p / 0.2); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
    },
  });

  /** One frame of the splash; everything moves from the first frame on. */
  function body(c, K, calm) {
    const t = calm ? 0 : T, ph = (T * 2) % 1, pulse = calm ? 0 : Math.pow(1 - ph, 3), { C, txt, at } = K;
    K.rays(c, '#ff4f6d', '#ff6f5a', 800, 430); const X = MAX.xmas; if (X) X.snow(c, 'back', t);
    FLOATERS.forEach((f, i) => { const a = (i / FLOATERS.length) * TAU + t * 0.22, x = 800 + Math.cos(a) * 690, y = 450 + Math.sin(a) * 372; at(c, x, y, Math.sin(t * 1.3 + i) * 0.35, 1, () => K.food(c, f, 0, 0, 118)); });
    if (X) X.snow(c, 'bank');
    for (const [x, id] of [[150, 0], [1450, 1]]) at(c, x, 888, 0, 1.55, () => MAX.drawChef(c, id, { t: T + id, id, dir: 'down', walk: 0, act: 0, max: id === 1 }));
    // the logo lands with a bounce in the first half second, already big enough to be the whole point of the screen
    const land = calm ? 1 : 0.9 + 0.1 * Math.min(1, K.backOut(Math.min(1, T / 0.45)));
    K.logo(c, 800, 335, 0.84 * land * (1 + pulse * 0.02));
    if (X) X.snow(c, 'front', t); // behind the ask, so it stays readable
    // the ask
    at(c, 800, 668, calm ? 0 : Math.sin(T * 3) * 0.012, 1 + pulse * 0.07 + (calm ? 0 : Math.sin(T * 6) * 0.015), () => {
      txt(c, 'PRESS ANYTHING TO COOK', 0, 7, 74, { fill: '#2b1030', lw: 30, max: 1180 });
      txt(c, 'PRESS ANYTHING TO COOK', 0, 0, 74, { fill: C.yellow, lw: 20, max: 1180 });
    });
    txt(c, 'key, click, tap or pad button', 800, 756, 28, { body: true, fill: '#fff', lw: 0, max: 700 });
  }
})();
