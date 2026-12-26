// Canvas, RAF loop, DOM events and boot. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = window.MAX, W = 1600, H = 900, cv = document.getElementById('game'); if (!cv) return;
  const ctx = cv.getContext('2d', { alpha: false });
  const call = (obj, fn, ...a) => { const o = MAX[obj]; if (o && typeof o[fn] === 'function') { try { return o[fn](...a); } catch (e) { report(obj + '.' + fn, e); } } return undefined; };
  const seen = new Set(), report = (k, e) => { if (!seen.has(k + e.message)) { seen.add(k + e.message); console.error('[' + k + ']', e); } };
  let scale = 1;
  /** The room the picture may use: the window minus the notch and the home bar (the #safe box, MAX-196). */
  const safe = document.getElementById('safe'), room = () => { const r = safe && safe.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? { w: r.width, h: r.height } : { w: innerWidth, h: innerHeight }; };
  MAX.view.room = room;
  function resize() {
    const a = room(), s = Math.min(a.w / W, a.h / H) || 1, w = Math.round(W * s), h = Math.round(H * s), r = MAX.view.scale(s); // capped and governed: src/app/view.js
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(W * r); cv.height = Math.round(H * r); scale = cv.width / W;
    Object.assign(MAX.view.stats, { w: cv.width, h: cv.height, scale });
    if (MAX.pixelRatio !== scale) { MAX.pixelRatio = scale; if (MAX.clearSprites) MAX.clearSprites(); }
  }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 150)); document.addEventListener('fullscreenchange', resize); document.addEventListener('webkitfullscreenchange', resize); if (window.visualViewport) visualViewport.addEventListener('resize', resize); MAX.view.onChange = resize; resize();

  MAX.pause = () => { if (MAX.game.mode === 'play') { MAX.game.mode = 'pause'; MAX.input.clear(); MAX.emit('pause', {}); call('ui', 'show', 'pause'); } };
  MAX.resume = () => { if (MAX.game.mode === 'pause') { MAX.game.mode = 'play'; MAX.input.clear(); MAX.input.regrip(); MAX.emit('resume', {}); } };
  MAX.quitToTitle = () => { MAX.game.mode = 'title'; MAX.game.over = true; MAX.input.clear(); call('ui', 'show', 'title'); };

  // ---- Events ------------------------------------------------------------------------------------
  let unlocked = false; const unlock = () => { if (!unlocked) { unlocked = true; } call('audio', 'unlock'); };
  const SWALLOW = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Enter', 'Tab', 'Quote']);
  addEventListener('keydown', (e) => {
    if (MAX.splash && MAX.splash.key(e)) { if (SWALLOW.has(e.code)) e.preventDefault(); return; } // the splash takes the first press, which also starts the music
    if (e.metaKey || e.key === 'Meta') { MAX.input.lift(); return; } // macOS sends no keyup for keys released while Cmd is down
    if (e.ctrlKey) return; if (SWALLOW.has(e.code)) e.preventDefault(); if (e.repeat) return; MAX.input.finger(e.code, true); unlock();
    const used = call('ui', 'onKey', e.code); if (used) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && !hasUiKeys()) { if (MAX.game.mode === 'play') MAX.pause(); else MAX.resume(); }
    if (e.code === 'KeyM' && !hasUiKeys()) { MAX._mute = !MAX._mute; call('audio', 'mute', MAX._mute); }
    if (MAX.game.mode === 'play') MAX.input.key(e.code, true);
  });
  const hasUiKeys = () => !!(MAX.ui && MAX.ui.onKey);
  addEventListener('keyup', (e) => { MAX.input.finger(e.code, false); MAX.input.key(e.code, false); });
  addEventListener('blur', () => { MAX.input.lift(); if (!MAX.input.override) MAX.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !MAX.input.override) MAX.pause(); });
  const pt = (type) => (e) => { if (MAX.splash && MAX.splash.pointer(type, e)) return; const r = cv.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H; if (type === 'down') unlock(); if (MAX.touch && MAX.touch.pointer(type, e, px, py)) return; call('ui', 'onPointer', type, px, py); };
  addEventListener('pointermove', pt('move')); addEventListener('pointerdown', pt('down')); addEventListener('pointerup', pt('up'));
  addEventListener('click', () => { unlock(); if (MAX.splash) MAX.splash.tap('click'); }); addEventListener('touchend', () => { unlock(); if (MAX.splash) MAX.splash.tap('tap'); }); // Safari counts click/touchend/keydown as audio gestures; do not rely on pointerdown alone
  addEventListener('contextmenu', (e) => e.preventDefault());

  // ---- Loop -----------------------------------------------------------------------------------------
  let last = performance.now();
  MAX.draw = function () { ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (!(MAX.vn && MAX.vn.covers)) try { MAX.render(ctx); } catch (e) { report('render', e); } ctx.setTransform(scale, 0, 0, scale, 0, 0); call('ui', 'draw', ctx); ctx.setTransform(scale, 0, 0, scale, 0, 0); call('touch', 'draw', ctx); ctx.setTransform(scale, 0, 0, scale, 0, 0); call('splash', 'draw', ctx); MAX.view.draw(ctx); };
  function frame(now) {
    requestAnimationFrame(frame); if (MAX.manual) { last = now; return; } if (MAX.fonts && !MAX.fonts.ready) { last = now; return; } // MAX-075: no frame before the embedded fonts are in // tests set MAX.manual to drive time themselves
    if (!MAX.view.tick(now)) return; // half rate on a fast screen that cannot keep up: src/app/view.js
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    call('splash', 'update', dt); call('fx', 'update', dt); call('ui', 'update', dt);
    if (!hasUiKeys() && MAX.input.startPressed()) { if (MAX.game.mode === 'play') MAX.pause(); else MAX.resume(); } // with the UI loaded, ui.js owns Start
    const ts = MAX.fx && typeof MAX.fx.timeScale === 'number' ? MAX.fx.timeScale : 1;
    try { MAX.update(dt * ts); } catch (e) { report('sim', e); }
    MAX.draw();
  }
  call('audio', 'init');
  if (MAX.ui && MAX.ui.show) call('ui', 'show', 'title'); else MAX.startShift({ world: 0, shift: 0, players: 1 });
  call('splash', 'start'); // after the title is shown: waits for the first press when the browser will not play sound yet
  requestAnimationFrame(frame);
})();
