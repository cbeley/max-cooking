// PICK YOUR CHEF (MAX-085): Max, Rosa, Baron or Bandit, after WHO'S COOKING and from SETTINGS (also in the pause menu, where it takes effect at once).
//   SCREENS.chefs { next }   in the flow: next is the screen after it ('map' or 'endless'). Without next it was pushed, and goes back.
//   MAX.chefPick.ids()       the saved picks, [player 1, player 2]; ui.js hands them to startShift. Rules and perks: src/sim/chefs.js.
// Solo: any arrows or WASD choose, Space, Enter or E cooks. Two players: P1 A/D and Space or E, P2 the arrows and Enter or /, a pad is P2
// (as in the kitchen); each says READY, and the two may pick the same chef. Mouse: click a card, or LET'S COOK.
// The picks live in the save under `chefs`, a key of this module's own that save.js keeps as it is; cleanChefs checks it on every read.
// Owner: gameplay engineer. Also here: the chefs' barks in the kitchen when a perk fires, drawn with MAX.fx.text.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, R = MAX.CHEFS;
  if (!ui || !ui.kit || !R) return;
  const K = ui.kit, { OUT, C, SCREENS, BACK, KEYS_OF, backOut, reduced, sfx, txt, para, rr, panel, at, button, hit, heading, rays } = K;
  const PCOL = ['#37c8ff', '#ff6bd0'];
  /** Two lines each: one when you land on them, one the time after. */
  const BARKS = [
    ['LET\'S GOOO!', 'Greed is good. MAX is better.', 'Hat on. Brain off. COOK!'],
    ['La Cuchara is back in the ring.', 'Aprons on. Elbows in.', 'I lift ovens, mijo. Pans are a snack.'],
    ['Madam. Sir. Dinner is served.', 'I was not asleep. I was resting my monocle.', 'Close enough is PERFECT, sir.'],
    ['I was never here.', 'Your till looks... suspiciously full. You\'re welcome.', 'Taco? What taco?'],
  ];
  const KITCHEN = { roundup: ['CLOSE ENOUGH, SIR', 'ROUNDED UP. DISCREETLY.', 'PERFECTLY ADEQUATE'], heist: ['YOINK! +3s', 'NOBODY SAW THAT +3s', 'THE TACO JOB +3s'] };
  const saved = () => MAX.cleanChefs(MAX.save.get('chefs'), 2);
  MAX.chefPick = { ids: saved, BARKS };

  const solo = () => ui.players !== 2;
  const X = (i) => 230 + i * 380, CARD = { w: 340, h: 548, y: 168 };
  function state() {
    const d = ui.data; if (d.cur) return d;
    d.cur = saved(); d.ready = [false, false]; d.since = [ui.t, ui.t]; d.bark = null; d.n = 0; d.done = 0; return d;
  }
  function move(p, k) { const d = state(); if (d.ready[p]) d.ready[p] = false; d.cur[p] = (d.cur[p] + k + R.length) % R.length; d.since[p] = ui.t; say(p); sfx('ui_move'); }
  function say(p) { const d = state(), id = d.cur[p], L = BARKS[id]; d.bark = { id, p, text: L[d.n++ % L.length], t: ui.t }; }
  function ready(p) {
    const d = state(); if (d.done) return; d.ready[p] = !d.ready[p]; sfx(d.ready[p] ? 'ui_ok' : 'ui_back'); if (d.ready[p]) say(p);
    if (d.ready[0] && (solo() || d.ready[1])) d.done = ui.t;
  }
  function finish() {
    const d = state(), ids = d.cur.slice(); if (solo()) ids[1] = saved()[1]; MAX.save.set('chefs', ids);
    if (d.next) { K.go(d.next); return; }
    const g = MAX.game; if (g && g.level && !ui.demo && (g.mode === 'pause' || g.mode === 'play') && MAX.setChefs && MAX.setChefs(ids)) K.toast('COSTUME CHANGE!', 'New chef, same shift');
    K.pop();
  }
  /** P1: A/D + Space/E. P2: arrows + Enter or /. Solo: all of them for player 1. */
  const KEY = { KeyA: [0, -1], KeyD: [0, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1], Space: [0, 0], KeyE: [0, 0], Enter: [1, 0], NumpadEnter: [1, 0], Slash: [1, 0] };
  KEYS_OF.chefs = (code) => {
    const k = KEY[code]; if (!k) return false; const d = state(); if (d.done) return true;
    const p = solo() ? 0 : k[0]; if (k[1]) move(p, k[1]); else ready(p); return true;
  };
  BACK.chefs = () => { const d = state(); if (d.next) K.go('players', { next: d.next }); else K.pop(); };

  /** What the chef on a card is doing: a little show that runs while somebody is looking at them. */
  function show(id, t, on) {
    if (!on) return { t, id, dir: 'down', walk: 0, act: 0 };
    const q = t % 6.4, o = { t, id, dir: 'down', walk: 0, act: 0 };
    if (q < 1.6) return o;
    if (q < 2.8) return Object.assign(o, { dir: q < 2.2 ? 'right' : 'left', walk: t * 9 });
    if (q < 3.8) return Object.assign(o, { act: 0.6, dir: 'right' });
    if (q < 4.3) return Object.assign(o, { dash: true, dir: 'right', walk: 1 });
    if (q < 5.2) return Object.assign(o, { carry: true, walk: t * 9 });
    return Object.assign(o, { max: true });
  }

  SCREENS.chefs = (c) => {
    const d = state(), two = !solo(), t = ui.t;
    rays(c, '#2fb5a6', '#3cc8b8', 800, 440); heading(c, two ? 'PICK YOUR CHEFS' : 'PICK YOUR CHEF', two ? 'Same chef twice? Allowed. Confusing. Allowed.' : 'Everyone plays the same game. Each one cheats a little differently.');
    if (d.done && ui.t - d.done > 0.45 && !K.wiping()) { d.done = 0; finish(); return; }
    R.forEach((ch, i) => {
      const x = X(i), on = d.cur.slice(0, two ? 2 : 1).map((v, p) => (v === i ? p : -1)).filter((p) => p >= 0), s = hit('chef' + i, x - CARD.w / 2, CARD.y, CARD.w, CARD.h, { fn: () => click(i) });
      const lift = on.length ? 1 : 0, k = backOut((ui.age - 0.05 - i * 0.06) / 0.35);
      at(c, x, CARD.y + CARD.h / 2, (i % 2 ? 0.012 : -0.012) * (1 - lift), k * (1 + s.f * 0.025 + lift * 0.03), () => {
        const top = -CARD.h / 2;
        on.forEach((p, n) => rr(c, -CARD.w / 2 - 12 - n * 10, top - 12 - n * 10, CARD.w + 24 + n * 20, CARD.h + 24 + n * 20, 40 + n * 6, null, 9, PCOL[p]));
        panel(c, -CARD.w / 2, top, CARD.w, CARD.h, on.length ? C.cream : '#ead9c2', { r: 34, drop: 12 });
        rr(c, -CARD.w / 2 + 14, top + 14, CARD.w - 28, 270, 24, on.length ? ch.col : '#a89aa8');
        c.save(); c.beginPath(); c.roundRect(-CARD.w / 2 + 14, top + 14, CARD.w - 28, 270, 24); c.clip(); c.globalAlpha = 0.22; for (let r = 0; r < 6; r++) { c.beginPath(); c.arc(0, top + 300, 60 + r * 48, 0, Math.PI * 2); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1;
        at(c, 0, top + 262, 0, 1.8, () => MAX.drawChef(c, i, show(i, reduced() ? 1 : t - (on.length ? d.since[on[0]] : 0) + i * 0.7, on.length > 0)));
        c.restore();
        txt(c, ch.name, 0, top + 322, 54, { fill: on.length ? C.yellow : '#fff', max: CARD.w - 40 });
        txt(c, ch.title, 0, top + 368, 26, { fill: ch.col, stroke: OUT, max: CARD.w - 40 });
        para(c, ch.perk, 0, top + 408, 22, CARD.w - 46, { lines: 3 });
        para(c, ch.quirk, 0, top + 494, 19, CARD.w - 46, { lines: 2, fill: '#7a6284' });
        on.forEach((p, n) => { const bx = two ? (p ? 80 : -80) : 0, r = d.ready[p];
          at(c, bx, top - 6, 0, 1 + (r ? 0.08 * Math.max(0, 1 - (t - d.since[p]) * 4) : 0), () => { rr(c, r ? -78 : -54, -24, r ? 156 : 108, 48, 22, r ? C.lime : PCOL[p], 5); txt(c, (two ? 'P' + (p + 1) : 'YOU') + (r ? ' READY' : ''), 0, 0, 26, { max: 110 }); }); });
      });
    });
    // the bark of whoever was picked last, in a bubble over their card
    const b = d.bark; if (b && t - b.t < 2.6) { const x = Math.min(1400, Math.max(200, X(b.id))), a = Math.min(1, (t - b.t) * 8) * Math.min(1, (2.6 - (t - b.t)) * 4); c.globalAlpha = Math.max(0, a); at(c, x, CARD.y + CARD.h + 40, 0, 0.9 + 0.1 * a, () => { rr(c, -190, -30, 380, 60, 28, '#fff', 5); c.beginPath(); c.moveTo(-14, -28); c.lineTo(0, -50); c.lineTo(14, -28); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#fff'; c.fillRect(-16, -32, 32, 8); para(c, b.text, 0, 0, 24, 350, { lines: 2, middle: true }); }); c.globalAlpha = 1; }
    const hint = two ? 'P1: A / D, then SPACE      P2: ← / →, then ENTER' : 'Arrows to choose, ENTER to cook';
    if (!(b && t - b.t < 2.6)) txt(c, hint, 800, 752, 26, { max: 1000 }); // the bark below its card takes the hint's place for a moment
    button(c, 'back', 'BACK', 190, 830, 220, 72, C.purple, { fn: BACK.chefs });
    button(c, 'go', d.next ? "LET'S COOK!" : 'DONE', 800, 830, 380, 86, C.pink, { first: true, fn: () => { d.ready[0] = d.ready[1] = true; sfx('ui_ok'); d.done = ui.t - 1; } });
  };
  /** A click picks that chef for the first player who is not ready yet. */
  function click(i) { const d = state(); const p = solo() || !d.ready[0] ? 0 : 1; if (d.cur[p] !== i) { d.cur[p] = i; d.since[p] = ui.t; } d.ready[p] = false; ready(p); }

  // ---- in the kitchen: a perk says so, out loud ----
  if (MAX.on) {
    let n = 0;
    MAX.on('perk', (e) => {
      if (MAX.headless || !MAX.fx || !MAX.fx.text) return; const L = KITCHEN[e.kind]; if (!L) return;
      const h = MAX.game.chefs[e.id], x = e.kind === 'heist' || !h ? e.x : h.x + (h.x > 1150 ? -175 : 175), y = e.kind === 'heist' || !h ? e.y - 70 : h.y - 50; // beside him: the PERFECT! sits over the cooker and the help arrow over his head
      MAX.fx.text(L[n++ % L.length], Math.min(1450, Math.max(150, x)), y, { size: e.kind === 'heist' ? 46 : 28, color: '#ffffff', life: 1.3, rise: 26, rot: e.kind === 'heist' ? -0.06 : 0.04 });
      if (MAX.audio && MAX.audio.sfx) { try { MAX.audio.sfx(e.kind === 'heist' ? 'trick' : 'combosave'); } catch (err) { /* audio is optional */ } }
    });
    MAX.on('chefswap', (e) => { if (!MAX.headless && MAX.fx && MAX.fx.burst) MAX.fx.burst('confetti', e.x, e.y - 60, { n: 24 }); });
  }
})();
