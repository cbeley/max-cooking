// Sound for gamepad players (MAX-073). Browsers only start audio after a key, a click or a touch; a gamepad button does not count. So a
// pad press still tries to start it (harmless, and some browsers may allow it), and while it stays silent a small sticker at the top says
// how to get sound: one key or one click, once. It is gone as soon as the sound runs, and never shows for keyboard or mouse players.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit;
  if (!K || !MAX.input) return;
  const { C, OUT, txt, rr, at, reduced } = K;
  let used = false, was = false, shown = 0;
  /** The browser has not let the sound start yet. */
  const silent = () => { const a = MAX.audio, ac = a && a.context; return !!a && (!ac || ac.state !== 'running'); };
  const wantsSound = () => { const s = MAX.save.get('settings'); return !s.mute && (s.music > 0 || s.sfx > 0); };
  const baseUpdate = ui.update, baseDraw = ui.draw;
  ui.update = function (dt) {
    baseUpdate.apply(this, arguments);
    const down = MAX.input.pads().some((gp) => gp.buttons.some((b) => b && b.pressed));
    if (down && !was) { used = true; if (MAX.audio && MAX.audio.unlock) try { MAX.audio.unlock(); } catch (e) { /* audio is optional */ } }
    was = down;
    shown = used && silent() && wantsSound() && !K.bot() && !ui.demo ? Math.min(1, shown + dt * 4) : Math.max(0, shown - dt * 4);
  };
  ui.draw = function (c) {
    baseDraw.apply(this, arguments);
    if (shown <= 0.01) return;
    const k = reduced() ? 1 : 0.85 + 0.15 * shown, bob = reduced() ? 0 : Math.sin(ui.t * 3) * 2;
    c.save(); c.globalAlpha *= shown;
    at(c, 640, 26 + bob, -0.01, k, () => { rr(c, -235, -19, 470, 38, 19, C.yellow, 4); txt(c, 'No sound yet? Press any key or click once', 0, 1, 20, { fill: OUT, lw: 0, max: 440 }); }); // top, left of the title's FRIENDS button
    c.restore();
  };
  MAX.padSound = { get used() { return used; }, get showing() { return shown > 0.5; } };
})();
