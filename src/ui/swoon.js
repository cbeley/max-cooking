// FULL HEART (MAX-177): when a goddess's friendship heart is full (all five hearts open), or Saffron has judged five of your dishes, she
// asks for a word after a cleared shift: one short scene with one choice (words: src/content/hearts.js). The choice picks a keepsake:
//   cameo   she drops in on the title screen, full figure, with a line from the scene
//   poke    a new line when you bump into her on Five Stove Street or in PAPER TOWN
//   trophy  a trophy on the shelf (src/content/trophies.js)
// Watch it again from FRIENDS (her card) once seen; ROADS TAKEN lists them with the scenes only some roads see.
// Save: `swoon` { seen: {who: 1}, pick: {who: option}, judged } (src/core/save.js v7). Silent for bots, the attract mode and headless runs.
//   MAX.swoon = { due(), full(who), play(who, then), keys(), seen(who), state() }
// Owner: lead writer.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit, vn = MAX.vn, St = MAX.story, SW = MAX.SWOON, E = MAX.bonds;
  if (!K || !vn || !St || !SW) return;
  const { C, OUT, TAU, WORLDS, SCREENS, BACK, txt, para, rr, at, button, backOut, clamp, reduced, sfx, panel } = K;
  const WORLD = { midnight: 0, umami: 1, hangry: 2, flambe: 3, mise: 4, saffron: 0 };
  const silent = () => !!(MAX.headless || K.bot() || ui.demo || MAX.noSave);
  function state() { let s = MAX.save.get('swoon'); if (!s || typeof s !== 'object' || Array.isArray(s)) MAX.save.set('swoon', (s = { seen: {}, pick: {}, judged: 0 })); for (const k of ['seen', 'pick']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; if (typeof s.judged !== 'number') s.judged = 0; return s; }
  const castOf = (who) => (MAX.STORY.cast[who] || (MAX.PANTHEON && MAX.PANTHEON.cast[who]) || { name: who, color: C.purple });
  const bonds = () => (MAX.friends ? MAX.friends.state() : MAX.save.get('bonds'));

  /** Her heart is full: every friendship heart open, or (Saffron) five dishes judged once she judges at all. */
  function full(who) {
    if (who === 'saffron') return state().judged >= SW.JUDGED && !!(MAX.progress && MAX.progress.stars(0, 1) > 0);
    return !!(E && E.all[who] && bonds() && E.heart(bonds(), who, E.ctx).state === 'done');
  }
  const ready = (who) => full(who) && St.seen(SW.scenes[who].after);
  const due = () => SW.order.filter((who) => ready(who) && !state().seen[who]);
  const seen = (who) => !!state().seen[who];

  // Saffron's heart fills with tastes. Only real kitchens: replays and bots never meet her (src/sim/judge.js).
  MAX.on('judge', (e) => { if (e && e.what === 'taste' && !silent()) { state().judged++; MAX.save.commit(); } });

  // ---- the scene ----------------------------------------------------------------------------------------------
  function play(who, then) {
    const s = SW.scenes[who], w = WORLD[who] || 0; let pick = null;
    K.go(null, null, () => {
      ui.show('scene');
      vn.play(s.lines, { key: 'swoon-' + who, bg: WORLDS[w].id, world: w, tone: 'night', place: s.place, title: s.title, hold: true,
        choose: (node, o) => { pick = o.id; if (o.toast && MAX.choiceUI) MAX.choiceUI.toast(o.toast); }, autopick: (node) => MAX.story.autopick && MAX.story.autopick(node) }, () => { // autopick: tools/story-campaign.mjs takes option 1
        const st = state(), first = !st.seen[who]; st.seen[who] = 1; if (pick) st.pick[who] = pick; MAX.save.commit(); keep(who);
        if (s.payoff.type === 'trophy' && MAX.trophies) MAX.trophies.give(s.payoff.id);
        K.go('swoon', { who, gift: true, first, then });
      });
    });
  }

  // ---- after a cleared shift: "X has a question" (after the heart scene, before the upgrades) ------------------------
  const after0 = St.after;
  St.after = (d, fn, then) => after0(d, () => { const who = !silent() && !d.endless && d.starsN > 0 && due()[0]; return who ? K.go('swoon', { who, then: fn }) : fn(); }, then);

  /** The line her keepsake shows, from the option picked. */
  const keepsake = (who) => { const p = SW.scenes[who].payoff, k = state().pick[who]; return (p.lines && (p.lines[k] || Object.values(p.lines)[0])) || ''; };
  function figure(c, who, s, mood) { c.save(); c.scale(s, s); if (!MAX.drawFigure(c, who, { t: ui.t, mood: mood == null ? 1 : mood })) { c.restore(); c.save(); c.scale(s / 4, s / 4); vn.person(c, who, { t: ui.t, mood: 'love', talk: 0 }); } c.restore(); }
  function heart(c, x, y, s) { if (MAX.friends && MAX.friends.heartMeter) MAX.friends.heartMeter(c, x, y, s, 1, { fill: C.yellow }); }

  SCREENS.swoon = (c) => {
    const d = ui.data, who = d.who, s = SW.scenes[who]; if (!s) return; const k = castOf(who), t = ui.age;
    K.rays(c, k.color || C.purple, '#ff6f9a', 800, 470);
    at(c, 430, 860, 0, Math.max(0.01, backOut(t / 0.45)), () => { c.save(); c.fillStyle = 'rgba(43,16,48,.28)'; c.beginPath(); c.ellipse(0, 0, 170, 34, 0, 0, TAU); c.fill(); c.restore(); figure(c, who, 5.6, 1); });
    at(c, 1110, 200, -0.03, Math.max(0.01, backOut((t - 0.15) / 0.35)), () => {
      txt(c, k.name.toUpperCase(), 0, -40, 66, { fill: C.yellow, lw: 18, max: 820 });
      txt(c, d.gift ? 'A KEEPSAKE' : 'HER HEART IS FULL', 0, 36, 54, { lw: 14, max: 820 });
    });
    const r = reduced() ? 1 : 1 + Math.sin(ui.t * 6) * 0.06; at(c, 1110, 330, 0, r, () => heart(c, 0, 0, 34));
    at(c, 1110, 470, 0.01, Math.max(0.01, backOut((t - 0.3) / 0.35)), () => {
      panel(c, -400, -78, 800, 156, C.cream, { r: 28, drop: 10 });
      if (!d.gift) { txt(c, s.title, 0, -36, 30, { fill: C.pink, lw: 0, max: 740 }); para(c, 'She is sweet on somebody, and she needs a wingman. Bring your clipboard.', 0, 18, 26, 720, { fill: OUT, lines: 2, middle: true }); return; }
      const p = s.payoff; txt(c, p.type === 'cameo' ? 'SHE DROPS IN ON THE TITLE SCREEN' : p.type === 'poke' ? 'BUMP INTO HER IN TOWN FOR A NEW LINE' : 'A NEW TROPHY ON THE SHELF', 0, -36, 26, { fill: C.pink, lw: 0, max: 740 });
      const T = p.type === 'trophy' && MAX.TROPHIES && MAX.TROPHIES.find((x) => x.id === p.id);
      para(c, T ? T.name.toUpperCase() + ': "' + T.joke + '"' : '"' + keepsake(who) + '"', 0, 18, 27, 720, { fill: OUT, lines: 2, middle: true });
    });
    if (d.gift) { button(c, 'go', 'CONTINUE', 1110, 700, 330, 96, C.pink, { first: true, delay: 0.5, size: 44, fn: () => (d.then ? d.then() : K.pop()) }); return; }
    button(c, 'listen', 'LISTEN', 1110, 660, 400, 110, C.pink, { first: true, size: 50, delay: 0.3, sub: 'One scene, one choice', fn: () => play(who, d.then) });
    button(c, 'later', 'LATER', 1110, 800, 300, 80, C.purple, { delay: 0.4, sub: 'She waits for the next shift', fn: () => { sfx('ui_back'); d.then(); } });
  };
  BACK.swoon = () => { const d = ui.data; if (d && d.then) d.then(); else K.pop(); };

  // ---- keepsakes ---------------------------------------------------------------------------------------------------
  /** Poke lines join her lines in town (the same array the street reads). Once each. */
  function keep(who) {
    const p = SW.scenes[who].payoff; if (p.type !== 'poke' || !seen(who)) return; const l = keepsake(who);
    const list = who === 'saffron' ? MAX.visitors && MAX.visitors.SAFFRON : E && E.all[who] && E.all[who].chat; if (list && !list.includes(l)) list.unshift(l);
  }
  let kept = false; const keepAll = () => { if (kept) return; kept = true; for (const who of SW.order) keep(who); }; // once the save is loaded

  // The cameo: on the title, one at a time (a different one each visit to the title), full figure in the bottom left corner by the chef.
  let cam = null, camAge = 0;
  St.on('title', (c) => {
    keepAll(); if (silent()) return; const all = SW.order.filter((w) => SW.scenes[w].payoff.type === 'cameo' && seen(w)); if (!all.length) return;
    if (cam == null || ui.age < camAge || !all.includes(cam)) cam = all[(Math.random() * all.length) | 0]; camAge = ui.age; // a new pick each time the title opens
    const k = clamp((ui.age - 0.6) / 0.5, 0, 1); if (k <= 0) return; const bob = reduced() ? 0 : Math.sin(ui.t * 2) * 3;
    at(c, 330, 868, 0, backOut(k), () => {
      figure(c, cam, 1.55, 1);
      at(c, 0, -230 + bob, -0.02, 1, () => { const L = keepsake(cam); rr(c, -150, -34, 300, 68, 18, '#fff', 5); c.beginPath(); c.moveTo(-10, 32); c.lineTo(0, 50); c.lineTo(12, 32); c.fillStyle = '#fff'; c.fill(); para(c, L, 0, 0, 17, 270, { fill: OUT, lines: 2, middle: true }); });
    });
  });

  // ---- FRIENDS: watch it again from her card -------------------------------------------------------------------------
  if (SCREENS.friends) {
    const base = SCREENS.friends;
    SCREENS.friends = (c) => { base(c); const d = ui.data, who = d && d.sel; if (!who || !SW.scenes[who] || !ready(who)) return;
      button(c, 'swoon', seen(who) ? 'FULL HEART: AGAIN' : 'FULL HEART!', 1255, 276, 380, 56, C.pink, { size: 24, delay: 0.3, fn: () => play(who, () => K.go('friends', { sel: who })) }); };
  }
  MAX.swoon = { due, full, ready, play, seen, state, keepsake, keys: () => SW.order.map((w) => 'swoon-' + w) };
})();
