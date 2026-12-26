// FULL SCREEN (MAX-196): the game as an app on a phone. Owner: compatibility engineer.
//   - a FULL SCREEN button on the title, the pause menu and Settings (the Fullscreen API with the webkit prefix, started by a tap)
//   - Android: once full screen, the screen is locked to landscape
//   - iPhone Safari has no element full screen: the button never does nothing, it says what to do (Share, Add to Home Screen)
//   - a "turn your phone sideways" cover while a phone is held upright
//   - the web app manifest and the app icon, made here, so "Add to Home Screen" opens the one-file build full screen
//   MAX.fullscreen = { kind(), active(), standalone(), toggle(), hint() }
//     kind(): 'api' (the browser can do it), 'ios' (Add to Home Screen is the only way), 'none' (no way at all)
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit; if (!K || typeof document === 'undefined') return;
  const { SCREENS, button, panel, para, hit, C } = K;
  const el = document.documentElement, nav = navigator, ua = nav.userAgent || '';
  const request = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen || null;
  const exit = () => (document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen || function () {}).call(document);
  const current = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const apple = /iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && (nav.maxTouchPoints || 0) > 1);
  const device = /iPad/.test(ua) || (/Macintosh/.test(ua) && (nav.maxTouchPoints || 0) > 1) ? 'iPad' : 'iPhone';
  const mq = (q) => { try { return !!(window.matchMedia && matchMedia(q).matches); } catch (e) { return false; } };
  const standalone = () => !!nav.standalone || mq('(display-mode: fullscreen)') || mq('(display-mode: standalone)'); // opened from the home screen: already an app
  const kind = () => (request ? 'api' : apple ? 'ios' : 'none');
  const active = () => !!current();

  // ---- what the button says when it cannot do it ---------------------------------------------------------------------
  const HINTS = { ios: () => device + ': tap Share \u2192 Add to Home Screen for full screen', none: () => 'This browser has no full screen. Try Chrome, Edge, Firefox or Safari, or use Add to Home Screen.', no: () => 'The browser said no. On a phone try Add to Home Screen for full screen.' };
  let said = null; // { text, until }
  const say = (text) => { said = { text, until: ui.t + 9 }; };
  const hint = () => (said && ui.t < said.until ? said.text : null);

  function toggle() {
    if (active()) { exit(); return; }
    if (kind() !== 'api') { say(HINTS[kind()]()); return; }
    try {
      const r = request.call(el, { navigationUI: 'hide' });
      const landscape = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (e) { /* only Android Chrome can; the rest are fine without */ } };
      if (r && r.then) r.then(landscape, () => say(HINTS.no())); else landscape();
    } catch (e) { say(HINTS.no()); }
  }
  document.addEventListener('fullscreenchange', () => { if (!active()) { try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { /* fine */ } } });

  // ---- the button, drawn on the title, pause and Settings -----------------------------------------------------------------
  function draw(c) {
    if (standalone()) return; // already full screen as an app
    const on = active(), X = 134, Y = 46, w = 228, h = 58; // top left: top right belongs to TODAY'S SPECIAL (src/ui/onemore.js)
    button(c, 'fs', on ? 'EXIT FULL SCREEN' : 'FULL SCREEN', X, Y, w, h, on ? C.grey : '#22a7d8', { size: on ? 20 : 25, fn: toggle });
    const t = hint(); if (!t) return;
    const pw = 470, px = X - w / 2, py = Y + h / 2 + 12; // under the button, left edge in line with it
    hit('fshint', px, py, pw, 118, { fn: () => { said = null; } }); // a tap on the note puts it away (it sits over PLAY)
    panel(c, px, py, pw, 118, C.cream, { r: 22, drop: 8 }); para(c, t, px + pw / 2, py + 59, 27, pw - 44, { middle: true, fill: '#2b1030', align: 'center', lw: 0, lines: 3 });
  }
  for (const name of ['title', 'pause', 'settings']) { const base = SCREENS[name]; if (base) SCREENS[name] = (c) => { base(c); draw(c); }; }

  // ---- "turn your phone sideways" -------------------------------------------------------------------------------------
  let cover = null, waved = false;
  const upright = () => mq('(orientation: portrait) and (pointer: coarse) and (max-width: 760px)');
  function makeCover() {
    cover = document.createElement('div'); cover.id = 'turn';
    cover.style.cssText = 'position:fixed;inset:0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;box-sizing:border-box;text-align:center;background:linear-gradient(#ff4f6d,#ff8a1f);color:#fff;font:900 30px "Archivo Black","Arial Black",system-ui,sans-serif;text-shadow:0 3px 0 #2b1030;-webkit-text-stroke:1px #2b1030';
    cover.innerHTML = '<svg width="150" height="150" viewBox="0 0 100 100" aria-hidden="true"><g style="transform-origin:50px 50px;animation:turn 2.4s ease-in-out infinite"><rect x="33" y="12" width="34" height="76" rx="7" fill="#2b1030" stroke="#fff" stroke-width="4"/><rect x="38" y="22" width="24" height="52" rx="2" fill="#ffd42e"/><circle cx="50" cy="81" r="3" fill="#fff"/></g></svg>'
      + '<div>TURN YOUR PHONE SIDEWAYS</div><div style="font:800 19px Nunito,system-ui,sans-serif;text-shadow:none;-webkit-text-stroke:0;max-width:420px">MAX COOKING is a landscape game. Rotate to cook.</div>'
      + '<button type="button" style="font:900 18px \'Archivo Black\',system-ui,sans-serif;padding:12px 22px;border:4px solid #2b1030;border-radius:16px;background:#fff;color:#2b1030">PLAY ANYWAY</button>'
      + '<style>@keyframes turn{0%,20%{transform:rotate(0)}60%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}</style>';
    cover.querySelector('button').addEventListener('click', () => { waved = true; sync(); });
    document.body.appendChild(cover);
  }
  function sync() { try { run(); } catch (e) { /* a test page with no real DOM, or a browser that refuses: the game plays without the cover */ } }
  function run() {
    if (!cover) makeCover();
    const up = upright(); if (!up) waved = false;
    const show = up && !waved; if ((cover.style.display !== 'none') === show) return;
    cover.style.display = show ? 'flex' : 'none';
    if (show && MAX.game && MAX.game.mode === 'play' && MAX.pause) MAX.pause(); // never lose a shift behind the cover
  }
  addEventListener('resize', sync); addEventListener('orientationchange', () => setTimeout(sync, 200)); sync();

  // ---- Add to Home Screen: the manifest and the icon, built here ----------------------------------------------------------
  function iconPng(n) {
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), k = n / 512;
    c.scale(k, k); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#ff4f6d'); g.addColorStop(1, '#ff8a1f'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.moveTo(256, 300); c.lineTo(256 + Math.cos(a) * 700, 300 + Math.sin(a) * 700); c.lineTo(256 + Math.cos(a + Math.PI / 16) * 700, 300 + Math.sin(a + Math.PI / 16) * 700); } c.fill();
    try { c.save(); c.translate(256, 470); c.scale(4.4, 4.4); MAX.drawChef(c, 0, { t: 0, id: 0, dir: 'down', walk: 0, act: 0, max: true }); c.restore(); } catch (e) { /* the icon is still fine without the chef */ }
    K.txt(c, 'MAX', 256, 112, 150, { fill: '#ffd42e', lw: 26 });
    return cv.toDataURL('image/png');
  }
  function install() {
    if (document.querySelector('link[rel=manifest]')) return;
    try {
      const i192 = iconPng(192), i512 = iconPng(512), i180 = iconPng(180), head = document.head, add = (rel, href, extra) => { const l = document.createElement('link'); l.rel = rel; l.href = href; if (extra) Object.assign(l, extra); head.appendChild(l); };
      add('apple-touch-icon', i180); add('icon', i192, { type: 'image/png' });
      const base = location.href.split(/[?#]/)[0];
      const man = { name: 'MAX COOKING', short_name: 'MAX COOKING', description: 'A cooking game about waiting one more second.', start_url: base, scope: base.replace(/[^/]*$/, ''), id: base, display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'landscape', background_color: '#1a0a20', theme_color: '#1a0a20', icons: [{ src: i192, sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: i512, sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: i512, sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
      add('manifest', URL.createObjectURL(new Blob([JSON.stringify(man)], { type: 'application/manifest+json' })));
    } catch (e) { /* no icon is not worth a crash */ }
  }
  const later = () => setTimeout(install, 1200); if (document.readyState === 'complete') later(); else addEventListener('load', later);

  MAX.fullscreen = { kind, active, standalone, toggle, hint, hintFor: (k) => HINTS[k] && HINTS[k](), upright };
})();
