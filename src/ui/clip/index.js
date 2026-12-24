// CLIP IT (MAX-036): C (or a pad's Select/Share button) saves the last 10 seconds of the shift as a video, plus a share card picture.
// The results screen has a CLIP IT button for the shift's last 10 seconds. Free and offline: the files go to the Downloads folder,
// nothing is uploaded, there are no accounts.
// Cost: nothing outside a shift. Recording starts with a shift and stops with it (results keep the buffer until the player moves on);
// menus, the map and the story never record. In a shift it costs one 1280x720 copy and one encode call each 30 fps frame (the encoder
// runs off the main thread) and about 5 MB of memory. Measured with tools/clip-check.mjs; numbers in the tracker note.
// On by default because a clip of a moment that just happened must already be recording. Off: settings.clips = false, or ?clips=0.
// Bots and the attract mode never record (?clips=1 makes them, for measuring).
//   MAX.clip = { save(), get on(), stats, last }   last: the newest save, { video, card, seconds, audio, bytes }
import { recorder } from './recorder.js';
import { card } from './card.js';

const MAX = window.MAX, ui = MAX.ui;
if (ui && ui.kit && typeof document !== 'undefined') {
  const K = ui.kit, { C, SCREENS, txt, rr, at, backOut, sfx } = K, R = recorder(), q = typeof location !== 'undefined' ? location.search : '';
  let armed = false, gen = 0, raf = 0, busy = false, flash = null, padWas = false;
  const forced = /[?&]clips=1/.test(q);
  const off = () => /[?&]clips=0/.test(q) || (MAX.save && MAX.save.get('settings').clips === false);
  const bots = () => !forced && (ui.demo || !!(MAX.bot && MAX.bot.active));
  const under = () => (ui.back || []).includes('pause');
  /** Screens that keep the buffer: the kitchen itself, its pause menu (and what that opens), and the results. */
  const keeps = () => !ui.screen || ui.screen === 'pause' || ui.screen === 'results' || under();
  const live = () => !ui.screen && !!MAX.game && MAX.game.mode !== 'pause' && !(MAX.vn && MAX.vn.active) && !(MAX.modes && MAX.modes.running) && !document.hidden;

  function tick(now) {
    if (!armed) { raf = 0; return; } raf = requestAnimationFrame(tick);
    if (!keeps()) { disarm(); return; }
    R.frame(now); pad();
  }
  async function arm() {
    disarm(); if (off() || bots()) return;
    const my = ++gen, cv = document.getElementById('game'); if (!cv) return;
    armed = true; const way = await R.arm(cv, live).catch(() => null);
    if (my !== gen) return; if (!way) { armed = false; R.disarm(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function disarm() { gen++; if (armed || R.way) R.disarm(); armed = false; }

  // ---- saving ----
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); };
  function download(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  /** What the card says: from the results when they are up, otherwise the shift as it is now. */
  function info() {
    const g = MAX.game || {}, d = ui.screen === 'results' ? ui.data : null, st = (d && d.stats) || g.stats || {};
    return { score: d ? d.score : g.score, stars: d && !d.endless ? d.starsN : null, won: d && !d.endless ? d.starsN > 0 : null, boss: !!g.boss, world: g.world, shift: g.shift, endless: !!g.endless, wave: g.wave,
      players: g.players, chefs: (g.chefs || []).map((h) => (h.cook != null ? h.cook : h.id)), stats: st, taco: (st.tacos || 0) > 0 };
  }
  async function save() {
    if (busy) return; if (!armed) { if (ui.screen === 'results') toastNo(); return; }
    busy = true; flash = { t: 0, busy: true }; sfx('stamp');
    try {
      const pic = card(info(), R.snapshot), name = 'max-cooking-' + stamp();
      const clip = await R.save(pic).catch((e) => { console.warn('[clip]', e && e.message); return null; });
      const png = await new Promise((ok) => pic.toBlob(ok, 'image/png'));
      if (clip) download(clip.blob, name + '-clip.' + clip.ext);
      if (png) download(png, name + '-card.png');
      MAX.clip.last = { video: clip ? name + '-clip.' + clip.ext : null, card: name + '-card.png', seconds: clip ? +clip.seconds.toFixed(2) : 0, audio: !!(clip && clip.audio), bytes: clip ? clip.blob.size : 0 };
      flash = { t: 0, pic, ok: !!clip, secs: clip ? Math.round(clip.seconds) : 0 };
      MAX.emit && MAX.emit('clip', { ok: !!clip });
    } finally { busy = false; if (flash && flash.busy) flash = null; }
  }
  const toastNo = () => { flash = { t: 0, none: true }; };

  // ---- input: C, or a pad's Select / Share / View button (9 is Start) ----
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyC' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (ui.screen === 'results' && ui.data.name && !ui.data.saved) return; // typing initials on the wall
    if ((MAX.vn && MAX.vn.active) || (MAX.modes && MAX.modes.running)) return;
    save();
  });
  function pad() {
    const l = navigator.getGamepads ? navigator.getGamepads() : []; let down = false;
    for (const p of l) if (p && p.connected && p.buttons[8] && p.buttons[8].pressed) down = true;
    if (down && !padWas) save(); padWas = down;
  }

  // ---- what the player sees ----
  const baseDraw = ui.draw;
  ui.draw = function (c) { baseDraw.apply(this, arguments); if (flash) drawFlash(c); };
  /** A polaroid of the card in the bottom left corner, away from the pass and the tickets, for three seconds. */
  function drawFlash(c) {
    const f = flash, life = f.busy ? 99 : f.none ? 2 : 3.2, now = performance.now(); if (f.at == null) f.at = now; f.t = (now - f.at) / 1000; if (f.t > life) { flash = null; return; }
    const k = backOut(f.t / 0.3), out = Math.max(0, (f.t - life + 0.35) / 0.35);
    at(c, 150, 790 + out * 220, -0.05, Math.max(0.01, k), () => {
      if (f.pic) { rr(c, -128, -86, 256, 172, 8, '#fffaf0', 5); c.drawImage(f.pic, -118, -76, 236, 133); }
      else rr(c, -128, -50, 256, 100, 14, f.none ? C.grey : C.cream, 5);
      const s = f.busy ? 'SAVING CLIP...' : f.none ? 'NO CLIP HERE' : f.ok ? 'CLIP SAVED! ' + f.secs + ' s' : 'CARD SAVED!';
      at(c, 0, f.pic ? 80 : 0, 0.04, 1, () => { rr(c, -122, -22, 244, 44, 12, f.none ? C.grey : C.pink, 4); txt(c, s, 0, 1, 22, { max: 222 }); });
      if (f.pic) txt(c, f.ok ? 'in your Downloads' : 'this browser cannot film', 0, -100, 18, { body: true, max: 250, fill: '#fff' });
    });
  }
  // CLIP IT on the results, bottom left, clear of RETRY, the map and the difficulty buttons. Only when there is a buffer to save.
  const baseResults = SCREENS.results;
  if (baseResults) SCREENS.results = function (c) {
    baseResults.apply(this, arguments); const d = ui.data; if (!armed || (d.name && !d.saved)) return;
    const x = d.endless ? 200 : 118, y = d.endless ? 780 : 850, k = backOut((ui.age - 1) / 0.35); if (k <= 0) return;
    K.button(c, 'clip', 'CLIP IT!', x, y, 196, 80, C.cyan, { delay: 1, sub: 'or press C', fn: save });
  };

  MAX.on('shiftstart', () => { if (!MAX.headless) arm(); });
  MAX.clip = { save, stats: R.stats, last: null, get on() { return armed && !!R.way; }, get way() { return R.way; }, get seconds() { return R.seconds; }, get bytes() { return R.bytes; } };
}
