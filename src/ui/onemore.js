// JUST ONE MORE SHIFT (MAX-048): a reason to play again, always in sight, and no wait to do it.
//   TODAY'S SPECIAL: the title's top button. One shift a day, the same for everybody (rules: src/sim/daily.js), played on your own difficulty.
//     Its best try and a stamp per day played are kept (MAX.progress.daily/recordDaily). Missing a day costs nothing.
//   NEXT: on the results of a campaign shift, one line about the nearest goal (more stars here, the next kitchen, ENDLESS, secret facts).
//   Instant retry: R (or a pad's SELECT) on any results or the pause menu (ui.js), and holding R for half a second in a shift (here).
// ui.js calls MAX.oneMore.finish(game, shiftend) when a daily shift ends. Everything else hangs on SCREENS and KEYS_OF from here.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, D = MAX.daily, P = MAX.progress;
  if (!ui || !ui.kit || !D || !P) return;
  const K = ui.kit, { C, OUT, WORLDS, SCREENS, BACK, KEYS_OF, backOut, easeOut, clamp, sfx, txt, para, rr, panel, at, star, icon, button, heading, rays, diffButton, measure, go, play } = K;
  const BODY = K.BODY;
  const on = (name, fn) => { const base = SCREENS[name]; SCREENS[name] = (c) => { base(c); fn(c); }; };
  const today = () => D.of(D.key());
  const shiftOf = (d) => ({ world: d.world, shift: d.shift, seed: d.seed, upgrades: d.specials.slice(), daily: d.key });
  const DNAME = { story: 'STORY', chill: 'CHILL', cook: 'COOK', max: 'MAX' };

  // ================= TODAY'S SPECIAL =================
  on('title', (c) => {
    if (MAX.story && !MAX.story.seen('intro')) return; // the very first visit is for the story
    const d = today(), best = P.daily(d.key);
    button(c, 'daily', "TODAY'S SPECIAL", 1462, 64, 260, 76, C.yellow, { rot: -0.02, delay: 0.45, size: 27, sub: best ? 'Best today: ' + best.s.toLocaleString() : 'New every day!', fn: () => go('daily') });
  });
  BACK.daily = () => go('title');
  /** The stamp card: one stamp a day played, seven to a card. Gaps are fine. */
  function stamps(c, x, y, n, fresh) {
    const full = Math.floor(n / 7), on7 = n % 7 || (n && fresh ? 7 : 0);
    rr(c, x - 330, y - 62, 660, 124, 18, '#fff7e6', 5);
    txt(c, 'STAMP CARD', x - 300, y - 38, 22, { align: 'left', fill: OUT, lw: 0 }); txt(c, full ? full + ' full card' + (full > 1 ? 's' : '') : 'a stamp for every day you cook', x + 300, y - 38, 20, { align: 'right', body: true, fill: OUT, lw: 0 });
    for (let i = 0; i < 7; i++) {
      const sx = x - 270 + i * 90, got = i < on7, pop = fresh && i === on7 - 1 ? backOut(clamp((ui.age - 1.2) / 0.3, 0, 1)) : 1;
      c.save(); c.translate(sx, y + 18); c.strokeStyle = '#d9c7b0'; c.lineWidth = 4; c.setLineDash([6, 6]); c.beginPath(); c.arc(0, 0, 32, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.restore();
      if (got && pop > 0.01) at(c, sx, y + 18, -0.2 + i * 0.07, pop, () => { c.fillStyle = C.pink; c.beginPath(); c.arc(0, 0, 32, 0, Math.PI * 2); c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); star(c, 0, 0, 18, C.yellow, 4); });
    }
  }
  SCREENS.daily = (c) => {
    const d = today(), w = WORLDS[d.world], best = P.daily(d.key);
    rays(c, w.a, w.b, 800, 450); heading(c, "TODAY'S SPECIAL", d.name + ' - the same shift for everybody today');
    panel(c, 250, 170, 1100, 500, C.cream, { r: 34, drop: 14 });
    txt(c, w.name.toUpperCase(), 800, 225, 46, { fill: OUT, lw: 0, max: 1000 });
    txt(c, 'On the house today:', 800, 278, 24, { body: true, fill: OUT, lw: 0 });
    d.specials.forEach((id, i) => {
      const u = MAX.UPGRADES[id], x = 525 + i * 550; if (!u) return;
      rr(c, x - 255, 300, 510, 150, 18, '#fff', 4); icon(c, u.icon, x - 190, 375, 80);
      txt(c, u.name, x - 130, 340, 28, { align: 'left', fill: OUT, lw: 0, max: 370 }); para(c, u.desc, x - 130, 372, 20, 370, { align: 'left', fill: OUT, lw: 0, lines: 3 });
    });
    txt(c, best ? 'Your best today: ' + best.s.toLocaleString() + ' on ' + DNAME[best.d] : 'Not cooked yet today. Any result earns a stamp.', 800, 486, 26, { body: true, fill: OUT, lw: 0, max: 1000 });
    if (best) for (let i = 0; i < 3; i++) star(c, 1150 + i * 40, 486, 15, i < best.n ? C.yellow : '#d9c7b0', 4);
    stamps(c, 800, 590, P.stamps(), false);
    button(c, 'cook', "COOK TODAY'S SPECIAL", 1100, 786, 500, 110, C.pink, { first: true, size: 36, fn: () => play(shiftOf(d)) });
    button(c, 'back', 'BACK', 380, 786, 200, 84, C.purple, { fn: () => go('title') });
    diffButton(c, 680, 786, 320, 92);
  };

  /** A daily shift is over: keep its best, stamp the card, show how it went. Never counts for the campaign. */
  function finish(g, end) {
    const bot = K.bot(), d = D.of(g.daily), rec = bot ? { newBest: false, stamp: false } : P.recordDaily(d.key, end.score || 0, end.stars || 0, g.difficulty);
    go('dailyres', { day: d.key, score: end.score || 0, stars: end.stars || 0, stats: end.stats || {}, newBest: rec.newBest, stamp: rec.stamp, best: P.daily(d.key), cfg: shiftOf(d) });
  }
  BACK.dailyres = () => go('title');
  KEYS_OF.dailyres = (code) => { if (code !== 'KeyR' || ui.age < 0.4) return false; play(ui.data.cfg, { quick: true }); return true; };
  SCREENS.dailyres = (c) => {
    const r = ui.data, d = D.of(r.day), w = WORLDS[d.world], t = ui.age;
    rays(c, w.a, w.b, 800, 450); heading(c, r.newBest && r.score > 0 ? 'NEW BEST TODAY!' : "TODAY'S SPECIAL", d.name);
    panel(c, 300, 160, 1000, 520, C.cream, { r: 34, drop: 14 });
    txt(c, Math.round(r.score * easeOut(t / 1.1)).toLocaleString(), 800, 250, 104, { fill: C.yellow, max: 800 });
    for (let i = 0; i < 3; i++) { const x = 800 + (i - 1) * 110, got = i < r.stars && t > 0.9 + i * 0.25; star(c, x, 350, 40, got ? C.yellow : '#d9c7b0', 8); }
    txt(c, r.best ? 'Best today: ' + r.best.s.toLocaleString() + '. A new special tomorrow.' : 'A new special tomorrow.', 800, 420, 26, { body: true, fill: OUT, lw: 0, max: 900 });
    stamps(c, 800, 540, P.stamps(), r.stamp);
    if (r.stamp && t > 1.3) at(c, 1180, 470, 0.12, backOut(clamp((t - 1.3) / 0.3, 0, 1)), () => { rr(c, -86, -24, 172, 48, 12, C.pink, 5); txt(c, 'STAMPED!', 0, 0, 24, { max: 160 }); });
    button(c, 'again', 'AGAIN', 1000, 776, 380, 110, C.pink, { first: true, sub: 'or press R', size: 46, fn: () => play(r.cfg, { quick: true }) });
    button(c, 'title', 'TITLE', 560, 776, 260, 90, C.purple, { fn: () => go('title') });
  };

  // ================= NEXT: the nearest goal, on the results of a campaign shift =================
  /** The goals in reach after results data `d`, nearest first. Plain words, no pressure. */
  function goals(d) {
    const out = [], g = MAX.game || {}, diff = MAX.save.get('difficulty'), R = MAX.RECIPES || {};
    if (!d.boss && d.starsN < 3) {
      if (g.dishGoal) out.push(d.starsN === 0 ? 'Serve 3 dishes here for a star' : d.starsN === 1 ? 'No burnt dishes here = 2 stars' : 'A PERFECT or MAX dish here = 3 stars');
      else { const need = d.goals && d.goals[d.starsN]; if (need > d.score) out.push((need - d.score).toLocaleString() + ' more points here = ' + (d.starsN + 1) + (d.starsN ? ' stars' : ' star')); }
    }
    if (!P.endlessUnlocked()) out.push('Feed the first boss to open ENDLESS');
    for (let w = 1; w < 5; w++) if (!P.unlocked(w, 0)) { out.push('Feed boss ' + w + ' to open ' + WORLDS[w].name.toUpperCase()); break; }
    const facts = Object.keys(R).filter((id) => !(MAX.save.get('facts') || {})[id]).length; if (facts) out.push(facts + ' secret facts left: serve all-MAX dishes');
    if (!P.daily(D.key())) out.push("Today's special is waiting on the title");
    if (diff === 'max' && d.starsN === 3 && !P.crown(d.world, d.shift)) out.push('3 stars on MAX difficulty earn a crown');
    return out;
  }
  on('results', (c) => {
    const d = ui.data; if (!d || d.endless || d.world == null || K.bot()) return;
    const t = ui.age - 3.2; if (t <= 0) return; const list = goals(d); if (!list.length) return;
    const s = 'NEXT: ' + list[0], w = Math.min(1100, measure(c, s, 'bold 28px ' + BODY) + 90);
    at(c, 800, 30, 0, backOut(clamp(t / 0.3, 0, 1)), () => { rr(c, -w / 2, -24, w, 48, 16, C.yellow, 5); txt(c, s, 0, 0, 26, { fill: OUT, lw: 0, body: true, max: w - 40 }); });
  });

  // ================= Hold R in a shift: start it again =================
  const HOLD = 0.5; let held = 0, down = false, padDown = false, last = 0, told = false;
  window.addEventListener('keydown', (e) => { if (e.code === 'KeyR' && !e.repeat) down = true; }, true);
  window.addEventListener('keyup', (e) => { if (e.code === 'KeyR') down = false; }, true);
  window.addEventListener('blur', () => { down = false; });
  function tick(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; padDown = false; for (const p of pads) if (p && p.buttons[8] && p.buttons[8].pressed) padDown = true;
    const g = MAX.game, live = !ui.screen && !ui.demo && g && g.mode === 'play' && !g.over && ui.last && !(MAX.vn && MAX.vn.active) && !K.wiping() && !K.bot();
    if (live && (down || padDown)) {
      if (!told && MAX.fx && MAX.fx.text) { told = true; MAX.fx.text('KEEP HOLDING: START AGAIN', 800, 420, { size: 34, color: '#ffd42e', life: 0.8, screen: true }); }
      held += dt; if (held >= HOLD) { held = 0; down = false; told = false; sfx('ui_ok'); play(ui.last, { quick: true }); }
    } else { held = 0; told = false; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  MAX.oneMore = { finish, goals, today };
})();
