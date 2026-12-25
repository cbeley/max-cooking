// TROPHIES (MAX-029): when each one is earned, the toast that says so, and the shelf (title > TROPHIES). Words: src/content/trophies.js.
// Listens to game events only and never touches a shift. Toasts wait until the shift is over, so nothing ever covers the cooking.
// Saved as save.trophies = { got: { id: 1 }, met: { walkinType: 1 }, seen: n } (docs/SAVES.md; version 6). Bots, demos and replays earn nothing.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit;
  if (!K || !MAX.TROPHIES || !MAX.save) return;
  const { SCREENS, BACK, C, TAU, OUT, button, hit, txt, para, panel, rr, icon, at, rays, heading, toast, push, pop, backOut, sfx } = K;
  const LIST = MAX.TROPHIES, BY = {}; for (const t of LIST) BY[t.id] = t;
  const GOLD = '#ffd21f', DIM = '#8d7b99', WALKINS = 10;

  const box = () => { let b = MAX.save.get('trophies'); if (!b || typeof b !== 'object') { b = { got: {}, met: {}, seen: 0 }; MAX.save.set('trophies', b); } return b; };
  const has = (id) => !!box().got[id];
  const count = () => LIST.filter((t) => has(t.id)).length;
  const off = () => !!MAX.noSave || K.bot();
  const queue = [];
  /** Earn a trophy. quiet: no toast (progress that was already there when trophies arrived). */
  function give(id, quiet) {
    if (!BY[id] || has(id) || off()) return false;
    box().got[id] = 1; MAX.save.commit(); if (!quiet) queue.push(id);
    return true; // no event: replays hash every event, and a trophy must never change one
  }

  // ---- During a shift: counted from events ------------------------------------------------------------------------------------------
  let s = null; const fresh = () => ({ run: 0, maxes: 0, dash: 0, bump: 0 });
  const game = () => MAX.game || {};
  MAX.on('shiftstart', () => { s = fresh(); });
  MAX.on('serve', (e) => {
    if (!s) s = fresh(); const g = game();
    if (e.q === 'max' && !e.burnt) { s.run++; s.maxes++; } else s.run = 0;
    if (s.run >= 5) give('maxrun'); if (s.maxes >= 20) give('max20');
    if (g.stations && g.stations.reduce((n, st) => n + (st.fire > 0 ? 1 : 0), 0) >= 3) give('fine');
  });
  MAX.on('combo', (e) => { if (e.mult >= 5) give('combo5'); });
  MAX.on('dash', () => { if (!s) s = fresh(); if (++s.dash >= 40) give('legday'); });
  MAX.on('bump', () => { if (!s) s = fresh(); s.bump++; });
  MAX.on('taco_catch', () => give('taco'));
  MAX.on('momcall', (e) => { if (e.what === 'answer') give('mom'); });
  MAX.on('breadhat', (e) => { if (e.on) give('bread'); });
  MAX.on('happening', (e) => { if (e.what === 'pay' && e.kind === 'bday') give('bday'); if (e.what === 'pay' && e.kind === 'pigeon' && e.n >= 3) give('pigeon'); });
  MAX.on('midnight', () => give('newyear')); // MAX NEW YEAR's COUNTDOWN SHIFT (MAX-174)
  MAX.on('walkin', (e) => {
    const q = MAX.guests && MAX.guests.now; if (off() || !e.type || (q && e.uid != null && q.uid === e.uid)) return; const b = box(); // a story guest in the seat is not a walk-in
    if (!b.met[e.type]) { b.met[e.type] = 1; MAX.save.commit(); }
    if (Object.keys(b.met).length >= WALKINS) give('walkins');
  });

  // ---- At the end of a shift: from its stats ---------------------------------------------------------------------------------------
  MAX.on('shiftend', (d) => {
    const st = d.stats || {}, g = game(), two = g.players === 2; if (!s) s = fresh();
    give('first');
    if (d.stars >= 3) give('stars3');
    if ((st.putOut || 0) >= 5) give('smoke');
    if ((st.tricks || 0) >= 3) give('trick3');
    if ((st.maxModes || 0) >= 3) give('maxmode');
    if ((st.letCook || 0) >= 10) give('letcook');
    if (st.catBribe) give('cat');
    if ((st.heard || 0) >= 10) give('heard');
    if (st.tastebursts) give('judge');
    if (st.twists) give('twist');
    if (st.tacos) give('taco');
    if (st.tacoThrow) give('tacothrow');
    if ((st.served || 0) >= 8 && !st.wrong && !st.lost && !st.sighs) give('clean');
    if (two) { give('duo'); if (!s.bump) give('together'); }
    if (d.boss === true) give('boss');
    if (d.endless && (d.wave || 0) >= 3) give('endless');
    const h = new Date().getHours(); if (h >= 0 && h < 4) give('midnight');
  });

  // ---- Progress that lives in the save: checked whenever a menu opens, and quietly once at start --------------------------------------
  function progress(quiet) {
    const P = MAX.progress; if (!P) return;
    let bosses = 0, three = 0; for (let w = 0; w < 5; w++) { if (P.stars(w, 2) > 0) bosses++; for (let k = 0; k < 3; k++) if (P.stars(w, k) >= 3) three++; }
    if (bosses >= 1) give('boss', quiet); if (bosses >= 5) give('bosses', quiet); if (three >= 1) give('stars3', quiet); if (three >= 15) give('platinum', quiet);
    if (P.crownCount() > 0) give('crown', quiet);
    if ((MAX.save.get('totals') || {}).shifts > 0) give('first', quiet);
    const serves = (MAX.save.get('totals') || {}).serves || 0; if (serves >= 100) give('serve100', quiet); if (serves >= 1000) give('serve1000', quiet);
    const cook = MAX.save.get('cook') || {}, all = Object.keys(MAX.RECIPES || {}), n = all.filter((id) => cook[id]).length;
    if (n >= 10) give('book10', quiet); if (all.length && n >= all.length) give('book30', quiet);
  }
  progress(true);

  // ---- Toasts: one after another, only on a menu (results, map, title), never over a running shift --------------------------------
  let lastScreen = null;
  const baseUpdate = ui.update;
  ui.update = function () {
    const r = baseUpdate.apply(this, arguments), scr = ui.screen;
    if (scr !== lastScreen) { lastScreen = scr; if (scr && scr !== 'pause') progress(false); }
    if (queue.length && scr && scr !== 'pause' && !K.wiping() && !ui.inScene) { const id = queue.shift(); toast(BY[id].name, 'NEW TROPHY! On the shelf'); sfx('star'); }
    return r;
  };

  // ---- The shelf ----------------------------------------------------------------------------------------------------------------------
  const COLS = 7, ROWS = Math.ceil(LIST.length / COLS), CELL = Math.min(112, 616 / ROWS), R = CELL * 0.375, X0 = 470 - (CELL * (COLS - 1)) / 2, Y0 = 475 - (CELL * (ROWS - 1)) / 2; // the grid shrinks to fit when the shelf grows
  function medal(c, t, x, y, r, got, sel) {
    if (sel) { c.beginPath(); c.arc(x, y, r + 9, 0, TAU); c.fillStyle = C.yellow; c.fill(); }
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = got ? GOLD : DIM; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.fillStyle = got ? '#ffe98a' : '#a394ad'; c.fill();
    c.save(); if (!got) c.globalAlpha = 0.45; icon(c, t.icon, x, y, r * 1.1); c.restore();
    if (!got) icon(c, 'lock', x + r * 0.62, y + r * 0.62, r * 0.6);
  }
  SCREENS.trophies = (c) => {
    rays(c, '#b8860b', '#d19a14', 800, 460); const d = ui.data, n = count(); heading(c, 'TROPHIES'); txt(c, n + ' / ' + LIST.length, 1420, 74, 34, { max: 260 });
    if (!d.sel) d.sel = (LIST.find((t) => has(t.id)) || LIST[0]).id;
    panel(c, 60, 150, 820, 650, '#5a3a12', { r: 30 });
    LIST.forEach((t, i) => {
      const x = X0 + (i % COLS) * CELL, y = Y0 + Math.floor(i / COLS) * CELL, id = 'tr_' + t.id;
      const sp = hit(id, x - CELL * 0.45, y - CELL * 0.45, CELL * 0.9, CELL * 0.9, { first: t.id === d.sel, fn: () => { d.sel = t.id; sfx('ui_ok'); } });
      if (K.focus() === id) d.sel = t.id;
      at(c, x, y, 0, backOut((ui.age - i * 0.012) / 0.3) * (1 + sp.f * 0.1), () => medal(c, t, 0, 0, R, has(t.id), d.sel === t.id));
    });
    const t = BY[d.sel] || LIST[0], got = has(t.id);
    panel(c, 910, 150, 630, 650, C.cream, { r: 30 });
    at(c, 1225, 300, 0, 1, () => medal(c, t, 0, 0, 96, got, false));
    para(c, t.name, 1225, 452, 40, 560, { body: false, fill: got ? C.yellow : '#fff', lines: 2, lh: 1.1, middle: true });
    rr(c, 950, 524, 550, 92, 16, got ? '#ffe08a' : '#e6dbee'); para(c, t.how, 1225, 570, 25, 520, { middle: true, lines: 2 });
    if (got) para(c, '"' + t.joke + '"', 1225, 690, 27, 540, { middle: true, lines: 3, fill: C.pink });
    else para(c, 'Earn it to hear the joke.', 1225, 690, 25, 540, { middle: true, lines: 2, fill: '#8b7494' });
    button(c, 'back', 'BACK', 800, 846, 220, 68, C.purple, { fn: pop });
    const b = box(); if (b.seen !== n && !off()) { b.seen = n; MAX.save.commit(); }
  };
  BACK.trophies = pop;

  // On the title, beside the stars, once the story has begun (the very first visit is for the story).
  const baseTitle = SCREENS.title;
  SCREENS.title = (c) => {
    baseTitle(c);
    if (MAX.story && MAX.story.seen && !MAX.story.seen('intro')) return;
    const n = count(), fresh = Math.max(0, n - (box().seen || 0));
    button(c, 'trophies', 'TROPHIES', 1452, 782, 216, 60, '#d19a14', { size: 26, delay: 0.5, rot: 0.015, icon: 'trophy', fn: () => push('trophies') });
    if (fresh) at(c, 1548, 756, 0, 1 + Math.sin(ui.t * 6) * 0.06, () => { c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fillStyle = C.pink; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, fresh, 0, 1, 20, { max: 34 }); });
  };

  MAX.trophies = { give, has, count, list: () => LIST.slice(), progress };
})();
