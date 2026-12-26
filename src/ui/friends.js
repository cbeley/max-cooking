// The Regulars on screen (MAX-082): three friends at the counter, a heart that fills while you cook, "X wants a word" after the shift,
// the heart scene on the VN stage, the reward, and the FRIENDS book. Rules: src/sim/bonds.js. Words: src/content/bonds.js. Design: docs/story/regulars.md.
// The band (MAX-133): a Five Courses member who may join first knocks. After a cleared shift "Somebody new" offers her meet scene
// (before any heart), and FRIENDS shows her card with LET HER IN. Once it has played she is met (story.met) and sits like anybody else.
// Owner: gameplay engineer. Everything here is drawn on top of other screens through MAX.story.on, and the order after a shift is
// results -> campaign scene (story.js) -> heart scene (here) -> upgrades, by wrapping MAX.story.after. ui.js only asks perks() for startShift.
(function () {
  'use strict';
  const MAX = window.MAX, E = MAX.bonds, ui = MAX.ui, vn = MAX.vn, S = MAX.story;
  if (!E || !ui || !vn || !S) return;
  const K = ui.kit, { W, H, TAU, OUT, C, WORLDS, SCREENS, BACK, clamp, backOut, easeOut, reduced, sfx, txt, para, rr, panel, at, button, hit, dish, heading, rays } = K;
  const B = E.all, G = MAX.PANTHEON || { cast: {}, scenes: {} }, R = E.rules, P = MAX.progress, N = R.need.length;
  /** Outfits the portraits can already draw. The rest are shown as a card until their art lands. */
  const DRAWN = { encora: ['apron'] };

  // ================= STATE =================
  function st() { let b = MAX.save.get('bonds'); if (!b || typeof b !== 'object' || Array.isArray(b)) MAX.save.set('bonds', (b = E.fresh())); if (!b._ok) { E.tidy(b); Object.defineProperty(b, '_ok', { value: 1 }); if (!b.seat) b.seat = 'encora'; } return b; }
  const save = () => MAX.save.commit();
  const silent = () => !!(MAX.headless || K.bot() || ui.demo);
  const castOf = (who) => MAX.STORY.cast[who] || G.cast[who] || {};
  const nameOf = (who) => (who === 'ethel' ? 'Ethel & Gerald' : castOf(who).name || who);
  const her = (who) => ({ baron: 'him', bandit: 'him', dennis: 'him', dj: 'him', scorchard: 'him', glorbulon: 'him', ethel: 'them' }[who] || 'her');
  const colorOf = (who) => castOf(who).color || C.purple;
  const lookOf = (who) => { const l = st().looks[who]; if (l) return l; return who === 'encora' && E.ctx.cleared('4-1') ? 'apron' : undefined; };

  // ================= DURING A SHIFT =================
  let ses = null, last = null; // this shift; the last one, for the results
  const fx = {}; // who -> { bump, add: [{n, t}], pop }
  const seatFx = (who) => fx[who] || (fx[who] = { bump: 0, adds: [], pop: 0, shown: 0 });
  MAX.on('shiftstart', (d) => {
    if (silent()) { ses = null; return; }
    const g = MAX.game, seats = E.seats(st(), E.ctx, E.menuOf(g.world, g.shift, g.endless)); ses = E.session(seats); ses.hint = 6.5; ses.t = 0;
    last = { seats, gain: {}, from: {}, filled: [], endless: !!g.endless };
    for (const who of seats) if (who) { last.from[who] = st().pts[who] || 0; seatFx(who).shown = progress(who); seatFx(who).adds = []; seatFx(who).pop = 0; }
  });
  function took(list) {
    if (!list.length) return; save();
    for (const r of list) { last.gain[r.who] = (last.gain[r.who] || 0) + r.add; const f = seatFx(r.who); f.bump = 1; f.adds.push({ n: r.add, t: 0, found: r.found }); if (r.heart >= 0) { f.pop = 0.001; last.filled.push(r.who); } }
  }
  MAX.on('serve', (d) => { if (ses && !silent() && d.recipe) took(E.serve(st(), ses, d.recipe, d.q)); });
  MAX.on('wave', (d) => { if (ses && !silent()) took(E.wave(st(), ses, d.n)); });
  MAX.on('shiftend', () => { if (ses && !silent()) { took(E.end(st(), ses)); ses = null; } });

  /** 0..1 of the way from the last heart to the next. */
  function progress(who) { const h = E.heart(st(), who, E.ctx); if (h.state === 'done') return 1; return clamp((h.have - h.prev) / Math.max(1, h.need - h.prev), 0, 1); }
  function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.95); c.bezierCurveTo(x - s * 1.35, y + s * 0.05, x - s * 0.95, y - s * 0.95, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.95, y - s * 0.95, x + s * 1.35, y + s * 0.05, x, y + s * 0.95); c.closePath(); }
  /** A heart that fills from the bottom. full: 0..1 */
  function heartMeter(c, x, y, s, full, o) {
    o = o || {}; heartPath(c, x, y, s); c.lineJoin = 'round'; c.lineWidth = Math.max(4, s * 0.3); c.strokeStyle = OUT; c.stroke(); c.fillStyle = o.empty || '#5b2f6b'; c.fill();
    if (full > 0) { c.save(); heartPath(c, x, y, s); c.clip(); const top = y + s * 0.95 - full * s * 1.9; c.fillStyle = o.fill || C.pink; c.fillRect(x - s * 1.5, top, s * 3, s * 3); c.fillStyle = 'rgba(255,255,255,.45)'; if (full < 1) c.fillRect(x - s * 1.5, top, s * 3, Math.max(2, s * 0.12)); c.restore(); }
    if (o.shine !== false) { c.beginPath(); c.arc(x - s * 0.45, y - s * 0.3, s * 0.18, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
  }
  const SEAT = { x: 1464, y: 160, gap: 50, r: 22 }; // a row under the score, clear of the combo badge and the upgrade icons
  const seatAt = (i) => ({ x: SEAT.x + i * SEAT.gap, y: SEAT.y });
  function update(dt) {
    if (!ses && !last) return; if (ses) { ses.t += dt; ses.hint -= dt; }
    for (const who in fx) { const f = fx[who], want = progress(who); f.bump = Math.max(0, f.bump - dt * 3); f.shown += (want - f.shown) * Math.min(1, dt * 5); if (want < f.shown - 0.5) f.shown = want; for (const a of f.adds) a.t += dt; f.adds = f.adds.filter((a) => a.t < 1.3);
      if (f.pop) { if (f.pop < 0.02) { sfx('star'); if (MAX.fx) MAX.fx.burst('stars', seatAt(ses_i(who)).x, SEAT.y, {}); } f.pop += dt; if (f.pop > 2.6) f.pop = 0; } }
  }
  const ses_i = (who) => Math.max(0, (last ? last.seats : []).indexOf(who));
  /** The counter in the right margin: three faces, a heart each that fills as plates go out. */
  function drawSeats(c) {
    const g = MAX.game; if (!last || !g || !g.level || ui.screen || g.mode !== 'play' && g.mode !== 'play:scene') return;
    last.seats.forEach((who, i) => {
      const { x, y } = seatAt(i); if (!who) { c.beginPath(); c.arc(x, y, SEAT.r, 0, TAU); c.fillStyle = 'rgba(43,16,48,.35)'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); return; }
      const f = seatFx(who), b = f.bump, pop = f.pop;
      at(c, x, y, 0, 1 + b * 0.16, () => vn.face(c, who, 0, 0, SEAT.r, { mood: pop ? 'love' : b > 0.3 ? 'happy' : 'neutral', look: lookOf(who) }));
      if (i === 0) { rr(c, x - 24, y + SEAT.r - 2, 48, 16, 7, C.yellow, 2.5); txt(c, 'SAVED', x, y + SEAT.r + 6, 11, { fill: OUT, lw: 0 }); }
      const hs = 10 * (1 + (pop ? Math.max(0, 1 - pop * 1.2) * 1.6 : 0) + b * 0.15); heartMeter(c, x + 17, y + 15, hs, pop ? 1 : f.shown);
      for (const a of f.adds) { const k = a.t / 1.3; c.globalAlpha = 1 - k * k; txt(c, '+' + a.n, x, y + 40 + k * 40, a.found ? 30 : 24, { fill: a.found ? C.yellow : C.pink }); c.globalAlpha = 1; }
      if (pop && pop < 2.6) { const k = backOut(pop / 0.3) * clamp((2.6 - pop) / 0.25, 0, 1); at(c, 1440, 238, -0.04, Math.max(0.01, k), () => { panel(c, -150, -36, 300, 72, C.pink, { r: 22, drop: 6 }); txt(c, 'HEART FILLED!', 0, -10, 26, { fill: C.yellow, max: 270 }); txt(c, nameOf(who) + ' wants a word', 0, 18, 18, { body: true, fill: '#fff', max: 270 }); }); }
    });
    // The saved friend's hint, for a few seconds at the start
    const who = last.seats[0]; if (ses && who && ses.hint > 0 && !st().found[who] && !ui.countdown) {
      const k = clamp(ses.hint / 0.3, 0, 1) * backOut((6.5 - ses.hint) / 0.3); at(c, SEAT.x - 46, SEAT.y + 2, 0, Math.max(0.01, k), () => { // a clear gap before the portraits (MAX-170)
        const w = 380; rr(c, -w, -44, w, 88, 20, '#fff', 5); c.beginPath(); c.moveTo(-6, -12); c.lineTo(16, 0); c.lineTo(-6, 12); c.fillStyle = '#fff'; c.fill();
        txt(c, 'FAVOURITE?', -w / 2, -26, 17, { fill: C.pink, lw: 0 }); para(c, B[who].hint, -w / 2, 6, 19, w - 30, { fill: OUT, lines: 2, middle: true });
      });
    }
  }
  const draw0 = S.draw, update0 = S.update;
  S.draw = (c) => { draw0(c); drawSeats(c); };
  S.update = (dt) => { update0(dt); update(dt); };

  // ================= AFTER THE SHIFT: X wants a word =================
  const next = () => E.ready(st(), E.ctx).sort((a, b) => (last && last.seats.includes(b) ? 1 : 0) - (last && last.seats.includes(a) ? 1 : 0))[0] || null;
  const after0 = S.after;
  /** After the campaign scene, before the upgrades: one heart scene, if one is ready. Always by a press. */
  // then: the shift the player goes on to (MAX-120), so its opening scene comes before the draft. Only after a cleared campaign shift:
  // RETRY after a loss and the endless kitchen go straight on (MAX-120); a waiting heart stays in FRIENDS.
  S.after = (d, fn, then) => after0(d, () => (d.endless || !(d.starsN > 0) ? fn() : offer(fn)), then);
  /** Somebody new at the door (a band member to meet), first in meeting order. */
  const knock = () => E.due(E.ctx)[0] || null;
  function offer(fn, who) {
    if (silent()) return fn(); const k = !who && knock(); if (k) return K.go('word', { who: k, meet: true, then: fn });
    who = who || next(); if (!who) return fn(); K.go('word', { who, then: fn });
  }
  /** Her meet scene, at her own kitchen after hours. Playing it to the end (or skipping it) is meeting her. */
  function meet(who, then) {
    const key = 'meet-' + who, lines = G.scenes[key]; if (!lines || !E.due(E.ctx).includes(who)) return then();
    const w = Math.min(4, +String(B[who].joins)[0] || 0), book = S.book(), had = Object.assign({}, book.met);
    K.go(null, null, () => { ui.show('scene'); vn.play(lines, { key, bg: WORLDS[w].id, world: w, tone: 'night', place: 'After hours', title: 'Somebody new', hold: true, met: (x) => !had[x] && (had[x] = 1) }, () => {
      book.seen[key] = 1; for (const l of lines) if (l.who) book.met[l.who] = 1; save(); K.go('word', { who, joined: true, then });
    }); });
  }
  function stage(who, n) {
    const w = Math.min(4, P.next().world), h = B[who].hearts[n], later = E.ctx.cleared('4-1');
    const lines = h.scene.map((l) => (later && l.who === 'encora' && l.mood === 'tipsy' ? Object.assign({}, l, { mood: 'happy' }) : l));
    return { lines, o: { key: 'heart-' + who + '-' + n, bg: WORLDS[w].id, world: w, tone: n === N - 1 ? 'night' : 'warm', place: 'After closing', title: nameOf(who) + ' - heart ' + (n + 1), looks: Object.assign({}, lookOf('encora') ? { encora: lookOf('encora') } : {}, st().looks) } };
  }
  function listen(who, then) {
    const h = E.heart(st(), who, E.ctx); if (h.state !== 'ready') return then();
    const s = stage(who, h.n); K.go(null, null, () => { ui.show('scene'); vn.play(s.lines, Object.assign(s.o, { hold: true }), () => { E.open(st(), who, E.ctx); save(); K.go('word', { who, gift: h.n, then }); }); });
  }
  function replay(who, n) { const s = stage(who, n); K.go(null, null, () => vn.play(s.lines, s.o)); }

  const REWARD = { recipeNote: 'A RECIPE NOTE', title: 'A TITLE TO WEAR', perk: 'A PERK', outfit: 'A NEW OUTFIT', photo: 'A PHOTO FOR THE FRIDGE' };
  function rewardLine(r) {
    if (r.type === 'recipeNote') return { head: (MAX.RECIPES[r.recipe] || {}).name + ': ' + r.name, body: '"' + r.desc + '"' };
    if (r.type === 'perk') return { head: r.name, body: r.desc + ' Works while ' + 'this friend has your SAVED seat.' };
    if (r.type === 'outfit') return { head: r.name, body: (DRAWN[r.id.split('-')[0]] || []).includes(r.look) ? 'Switch it on in FRIENDS.' : 'Art on the way: ' + r.desc };
    if (r.type === 'photo') return { head: '"' + r.name + '"', body: r.desc };
    return { head: r.name, body: r.desc };
  }
  SCREENS.word = (c) => {
    const d = ui.data, who = d.who, t = ui.age, gift = d.gift != null; if (!who || !B[who]) return;
    rays(c, colorOf(who), '#ff6f9a', 800, 470);
    const k = backOut(t / 0.45); if (d.meet) { at(c, 470, 900, 0, Math.max(0.01, k), () => shadow(c, who)); return newcomer(c, d, who, t); }
    at(c, 470, 900, 0, Math.max(0.01, k), () => { c.scale(1.25, 1.25); vn.person(c, who, { t: ui.t, mood: gift || d.joined ? 'love' : d.meet ? 'smug' : 'happy', talk: 0, look: lookOf(who) }); if (who === 'ethel') { c.translate(-230, 10); vn.person(c, 'gerald', { t: ui.t + 1, mood: 'happy', talk: 0 }); } });
    if (d.meet || d.joined) return newcomer(c, d, who, t);
    if (!gift) {
      const h = E.heart(st(), who, E.ctx), n = h.n;
      at(c, 1130, 210, -0.03, Math.max(0.01, backOut((t - 0.15) / 0.35)), () => { txt(c, nameOf(who).toUpperCase(), 0, -40, 70, { fill: C.yellow, lw: 18, max: 760 }); txt(c, 'WANTS A WORD', 0, 40, 64, { lw: 16, max: 760 }); });
      for (let i = 0; i < N; i++) { const x = 1130 + (i - 2) * 92, open = i < n, now = i === n, s = now ? 34 * (1 + (reduced() ? 0 : Math.sin(ui.t * 6) * 0.06)) : 28; heartMeter(c, x, 370, s, open || now ? 1 : 0, { fill: now ? C.yellow : C.pink }); }
      txt(c, 'Heart ' + (n + 1) + ' of ' + N + ' is full', 1130, 446, 28, { body: true, fill: '#fff', max: 700 });
      button(c, 'listen', 'LISTEN', 1130, 590, 420, 120, C.pink, { first: true, size: 56, delay: 0.3, sub: 'Watch the scene, get the reward', fn: () => listen(who, d.then) });
      button(c, 'later', 'LATER', 1130, 746, 300, 84, C.purple, { delay: 0.4, sub: 'It waits in FRIENDS', fn: () => { sfx('ui_back'); d.then(); } });
      return;
    }
    const r = B[who].hearts[d.gift].reward, L = rewardLine(r), q = backOut((t - 0.1) / 0.4);
    if (t < 0.05 && !d.rang) { d.rang = 1; sfx('star'); if (MAX.fx) MAX.fx.burst('confetti', 1130, 220, {}); }
    at(c, 1130, 190, 0, Math.max(0.01, q * (1 + Math.max(0, 0.6 - t) * 0.8)), () => heartMeter(c, 0, 0, 70, 1));
    txt(c, 'HEART ' + (d.gift + 1) + '!', 1130, 196, 44, { fill: C.yellow, max: 300 });
    at(c, 1130, 470, 0.015, Math.max(0.01, backOut((t - 0.35) / 0.35)), () => {
      panel(c, -400, -150, 800, 300, C.cream, { r: 30, drop: 12 }); txt(c, 'YOU GOT ' + REWARD[r.type], 0, -112, 30, { fill: C.pink, max: 740 });
      if (r.type === 'recipeNote' && MAX.RECIPES[r.recipe]) dish(c, r.recipe, -310, 10, 130); if (r.type === 'perk') K.icon(c, r.icon, -320, 10, 96);
      const x0 = r.type === 'recipeNote' || r.type === 'perk' ? 60 : 0; txt(c, L.head, x0, -58, 36, { fill: C.yellow, max: 700 - Math.abs(x0) * 2 }); para(c, L.body, x0, 30, 25, 720 - Math.abs(x0) * 2, { fill: OUT, lines: 4, middle: true });
    });
    if (r.type === 'title') button(c, 'wear', st().title === r.id ? 'WEARING IT' : 'WEAR IT', 920, 730, 300, 84, C.orange, { delay: 0.6, fn: () => { st().title = st().title === r.id ? '' : r.id; save(); sfx('stamp'); } });
    if (r.type === 'perk') button(c, 'seat', st().seat === who ? 'IN YOUR SAVED SEAT' : 'SAVE ' + her(who).toUpperCase() + ' A SEAT', 900, 730, 380, 84, C.orange, { delay: 0.6, fn: () => { st().seat = who; save(); sfx('stamp'); } });
    button(c, 'go', 'CONTINUE', 1330, 730, 330, 100, C.pink, { first: true, delay: 0.5, size: 44, fn: () => d.then() });
  };
  BACK.word = () => { const d = ui.data; if (d.then) d.then(); };
  /** Who is it? Her shape in plum, with a question mark. Drawn on its own canvas, so that only she goes dark. */
  let dark = null;
  function shadow(c, who) {
    const w = 700, h = 760; dark = dark || document.createElement('canvas'); dark.width = w; dark.height = h; const g = dark.getContext('2d');
    g.save(); g.translate(w / 2, h); g.scale(1.25, 1.25); vn.person(g, who, { t: ui.t, mood: 'neutral', talk: 0 }); g.restore();
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a1446'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    c.drawImage(dark, -w / 2, -h); const bob = reduced() ? 0 : Math.sin(ui.t * 3) * 8; txt(c, '?', 0, -400 + bob, 190, { fill: C.yellow, lw: 22 });
  }
  /** "Somebody new": her teaser and LET HER IN. Then, after her scene, "joins the Regulars" with SAVE HER A SEAT. */
  function newcomer(c, d, who, t) {
    const b = B[who], k = castOf(who);
    at(c, 1130, 196, -0.03, Math.max(0.01, backOut((t - 0.15) / 0.35)), () => { txt(c, d.joined ? nameOf(who).toUpperCase() : 'SOMEBODY NEW', 0, -40, 70, { fill: C.yellow, lw: 18, max: 760 }); txt(c, d.joined ? 'JOINS THE REGULARS!' : 'IS HERE AFTER HOURS', 0, 40, d.joined ? 56 : 52, { lw: 16, max: 760 }); });
    at(c, 1130, 400, 0.012, Math.max(0.01, backOut((t - 0.3) / 0.35)), () => {
      panel(c, -390, -86, 780, 172, C.cream, { r: 28, drop: 10 });
      if (d.joined) { txt(c, k.title || '', 0, -44, 28, { fill: C.pink, lw: 0, max: 720 }); para(c, '"' + (b.chat[0] || '') + '"', 0, 22, 27, 700, { fill: OUT, lines: 3, middle: true }); }
      else para(c, b.knock || '', 0, 0, 30, 700, { fill: OUT, lines: 3, middle: true });
    });
    if (d.joined) {
      button(c, 'seat', st().seat === who ? 'IN YOUR SAVED SEAT' : 'SAVE HER A SEAT', 1130, 604, 420, 96, C.orange, { delay: 0.5, fn: () => { st().seat = who; save(); sfx('stamp'); } });
      button(c, 'go', 'CONTINUE', 1130, 746, 330, 96, C.pink, { first: true, delay: 0.6, size: 44, fn: () => d.then() });
      return;
    }
    button(c, 'listen', 'LET HER IN', 1130, 600, 420, 120, C.pink, { first: true, size: 52, delay: 0.3, sub: 'Watch the scene, make a friend', fn: () => meet(who, d.then) });
    button(c, 'later', 'LATER', 1130, 756, 300, 84, C.purple, { delay: 0.4, sub: 'She waits in FRIENDS', fn: () => { sfx('ui_back'); d.then(); } });
  }

  // ================= THE COUNTER on the map and the Endless card =================
  /** Three small faces; a press opens FRIENDS. Says "X wants a word" when a heart is waiting. */
  function counter(c, x, y, world, shift, endless, z = 1) { // z: smaller (PAPER TOWN's slim bottom row, MAX-155)
    const seats = E.seats(st(), E.ctx, E.menuOf(world, shift, endless)), word = next(), door = !word && knock(), w = 300, h = 96;
    const s = hit('friends', x - (w * z) / 2, y - (h * z) / 2, w * z, h * z, { fn: () => (word ? offer(() => K.go('map'), word) : door ? K.go('word', { who: door, meet: true, then: () => K.go('map') }) : K.push('friends')) }), on = K.focus() === 'friends';
    at(c, x, y, -0.01 + s.f * -0.02, z * (1 + s.f * 0.06), () => {
      panel(c, -w / 2, -h / 2, w, h, on ? C.yellow : word ? C.pink : C.purple, { r: 24, drop: 8 });
      if (word) { const k = reduced() ? 1 : 1 + Math.sin(ui.t * 6) * 0.06; vn.face(c, word, -w / 2 + 48, 0, 32, { mood: 'happy', look: lookOf(word) }); at(c, -w / 2 + 74, 24, 0, k, () => heartMeter(c, 0, 0, 13, 1, { fill: C.yellow })); txt(c, nameOf(word).toUpperCase(), 40, -16, 26, { fill: on ? OUT : C.yellow, lw: on ? 0 : undefined, max: 196 }); txt(c, 'WANTS A WORD!', 40, 16, 24, { max: 196 }); return; }
      if (door) { vn.face(c, door, -w / 2 + 48, 0, 32, { mood: 'smug' }); txt(c, 'SOMEBODY NEW', 40, -16, 26, { fill: on ? OUT : C.yellow, lw: on ? 0 : undefined, max: 196 }); txt(c, 'IS HERE!', 40, 16, 24, { max: 196 }); return; }
      txt(c, 'AT THE COUNTER', 0, -32, 16, { fill: on ? OUT : C.yellow, lw: on ? 0 : undefined, max: 260 });
      seats.forEach((who, i) => { const fx0 = -90 + i * 90; if (!who) { c.beginPath(); c.arc(fx0, 10, 26, 0, TAU); c.fillStyle = 'rgba(43,16,48,.35)'; c.fill(); return; } vn.face(c, who, fx0, 10, 26, { mood: 'neutral', look: lookOf(who) }); heartMeter(c, fx0 + 24, 28, 10, progress(who)); });
    });
  }
  S.on('map', (c) => { if (MAX.overworld && MAX.overworld.noTown) return; /* nothing over NO 3D, NO TOWN (MAX-189) */ const d = ui.data, q = d.sel || P.next(), slim = MAX.overworld && MAX.overworld.slim; counter(c, 955, slim ? 853 : 829, q.w != null ? q.w : q.world, q.s != null ? q.s : q.shift, false, slim ? 0.56 : 1); });
  S.on('endless', (c) => counter(c, 1180, 846, ui.data.w || 0, 1, true));
  // On FIVE STOVE STREET (MAX-126) a friend with a full heart, or somebody new at the door, stands in the park below the next kitchen. Walk up to hear them.
  if (MAX.overworld) MAX.overworld.people.push(() => {
    if (silent()) return null; const word = next(), door = !word && knock(), who = word || door; if (!who) return null;
    return Object.assign(MAX.overworld.inThePark(), { id: 'word-' + who, who, look: lookOf(who), mood: 'happy', shade: !!door, badge: word ? '♥' : '?', badgeCol: word ? C.pink : C.yellow, say: word ? nameOf(who) + ' wants a word!' : 'Somebody new is here!',
      fn: () => (word ? offer(() => K.go('map'), word) : K.go('word', { who: door, meet: true, then: () => K.go('map') })) });
  });
  // ...and the friends who will sit at the counter for the next shift hang about in the park. Bump into one for a line of chat.
  if (MAX.overworld) MAX.overworld.people.push(() => {
    if (silent()) return null; const n = P.next(), busy = next() || knock(), out = [];
    E.seats(st(), E.ctx, E.menuOf(n.world, n.shift, false)).forEach((who, i) => { if (who && who !== busy && B[who].chat.length) out.push(Object.assign(MAX.overworld.inThePark(i + 1), { id: 'seat-' + who, who, look: lookOf(who), mood: 'neutral', lines: B[who].chat, r: 40 })); });
    return out;
  });
  S.on('title', (c) => button(c, 'friends', 'FRIENDS', 1196, 64, 276, 76, /* shares the row with TODAY'S SPECIAL, src/ui/onemore.js */ '#e0458f', { delay: 0.5, size: 32, rot: 0.02, sub: next() ? nameOf(next()) + ' wants a word!' : knock() ? 'Somebody new is here!' : null, fn: () => K.push('friends') }));

  // ================= RESULTS: the three bars =================
  S.on('results', (c) => {
    const d = ui.data; if (!last || ui.age < 0.8) return; const seats = last.seats, k = easeOut((ui.age - 0.8) / 0.5);
    const box = d.endless ? { x: 30, y: 200, w: 300, h: 420, col: true } : { x: 112, y: 626, w: 656, h: 88 };
    c.save(); c.globalAlpha = clamp((ui.age - 0.8) / 0.3, 0, 1); panel(c, box.x, box.y, box.w, box.h, '#4a1c5c', { r: 22, drop: 6 });
    seats.forEach((who, i) => {
      const x = box.col ? box.x + 70 : box.x + 72 + i * 210, y = box.col ? box.y + 80 + i * 130 : box.y + box.h / 2; if (!who) { txt(c, '-', x, y, 30); return; }
      vn.face(c, who, x, y, box.col ? 38 : 32, { mood: last.gain[who] ? 'happy' : 'neutral', look: lookOf(who) });
      const p = progress(who), full = last.filled.includes(who), bx = x + 48, bw = 110; rr(c, bx, y + 2, bw, 16, 8, '#2b1030', 3); if (p > 0) rr(c, bx, y + 2, Math.max(16, bw * p * k), 16, 8, full ? C.yellow : C.pink);
      txt(c, '+' + (last.gain[who] || 0), bx + bw / 2, y - 18, 28, { fill: C.yellow, max: bw });
      if (full && ui.age > 1.4) at(c, bx + bw + 8, y + 10, 0, backOut((ui.age - 1.4) / 0.3) * (reduced() ? 1 : 1 + Math.sin(ui.t * 6) * 0.08), () => heartMeter(c, 0, 0, 14, 1, { fill: C.yellow }));
    });
    c.restore();
    const t = MAX.bonds.titles(st()).find((r) => r.id === st().title); if (t && !d.endless) txt(c, 'MAX, ' + t.name, 1200, 168, 22, { body: true, max: 620 });
    if (t && d.endless) txt(c, 'MAX, ' + t.name, 800, 380, 22, { body: true, max: 800 });
  });

  // ================= FRIENDS: the book =================
  const ORDER = E.ids, COLS = ORDER.length > 15 ? 4 : 3, GAP = COLS > 3 ? 125 : 170; // with the band (MAX-133) there are 18: four to a row
  const status = (who) => { if (!E.joined(who, E.ctx)) return E.due(E.ctx).includes(who) ? 'knock' : 'later'; if (E.away(who, E.ctx)) return 'away'; return E.heart(st(), who, E.ctx).state; };
  const joinsAt = (k) => { const m = /^(\d)-(\d)$/.exec(k); return m ? 'Joins after ' + (+m[1] + 1) + '-' + (+m[2] + 1) : ''; };
  SCREENS.friends = (c) => {
    rays(c, '#c23a7a', '#d84a8c', 800, 460); heading(c, 'FRIENDS'); const d = ui.data; if (!d.sel || !B[d.sel]) d.sel = st().seat || ORDER[0];
    // the grid of faces
    panel(c, 40, 140, 520, 720, '#4a1c5c', { r: 28 });
    ORDER.forEach((who, i) => {
      const x = 300 - ((COLS - 1) * GAP) / 2 + (i % COLS) * GAP, y = 214 + ((i / COLS) | 0) * 128, id = 'f_' + who, s = hit(id, x - GAP / 2 + 6, y - 60, GAP - 12, 122, { first: who === d.sel, fn() { d.sel = who; } }), on = K.focus() === id, stt = status(who);
      if (on) d.sel = who; const sel = d.sel === who;
      at(c, x, y, 0, backOut((ui.age - i * 0.02) / 0.3) * (1 + s.f * 0.1) || 0.01, () => {
        if (sel) { c.beginPath(); c.arc(0, -6, 52, 0, TAU); c.fillStyle = on ? C.yellow : '#fff'; c.fill(); }
        if (stt === 'knock') { c.beginPath(); c.arc(0, -6, 44, 0, TAU); c.fillStyle = colorOf(who); c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); txt(c, '?', 0, -6, 52, { fill: C.yellow }); txt(c, 'Is here!', 0, 52, 17, { fill: C.yellow, max: GAP - 14 }); return; }
        if (stt === 'later') { c.beginPath(); c.arc(0, -6, 44, 0, TAU); c.fillStyle = '#6d4a80'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); txt(c, '?', 0, -6, 48, { fill: '#a585b8' }); txt(c, joinsAt(B[who].joins), 0, 52, 15, { body: true, fill: '#d9c7ef', max: GAP - 14 }); return; }
        vn.face(c, who, 0, -6, 44, { mood: stt === 'ready' ? 'happy' : 'neutral', look: lookOf(who) }); if (stt === 'away') { c.fillStyle = 'rgba(43,16,48,.55)'; c.beginPath(); c.arc(0, -6, 46, 0, TAU); c.fill(); }
        for (let h = 0; h < N; h++) heartMeter(c, (h - 2) * 21, 50, 8, h < (st().opened[who] || 0) ? 1 : h === (st().opened[who] || 0) ? progress(who) : 0, { shine: false });
        if (stt === 'ready') { at(c, 34, -40, 0, reduced() ? 1 : 1 + Math.sin(ui.t * 6) * 0.1, () => { c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, '!', 0, 1, 20, { lw: 0, fill: OUT }); }); }
        if (st().seat === who) { rr(c, -30, -64, 60, 18, 8, C.yellow, 3); txt(c, 'SAVED', 0, -55, 12, { fill: OUT, lw: 0 }); }
      });
    });
    card(c, d.sel, d);
    button(c, 'back', 'BACK', 1440, 846, 200, 70, C.purple, { fn: K.pop });
  };
  BACK.friends = () => K.pop();
  function card(c, who, d) {
    const b = B[who], stt = status(who), x0 = 590, y0 = 140, n = st().opened[who] || 0, h = E.heart(st(), who, E.ctx);
    panel(c, x0, y0, 970, 640, C.cream, { r: 30 });
    if (stt === 'later') { txt(c, '???', x0 + 485, y0 + 260, 80, { fill: '#a585b8' }); txt(c, (E.band(who) ? joinsAt(b.joins).replace('Joins', 'Somebody new') : joinsAt(b.joins)) + '. Keep cooking!', x0 + 485, y0 + 360, 30, { body: true, fill: OUT, max: 800 }); return; }
    if (stt === 'knock') {
      txt(c, 'SOMEBODY NEW', x0 + 485, y0 + 200, 70, { fill: C.yellow, max: 800 }); para(c, b.knock, x0 + 485, y0 + 320, 32, 760, { fill: OUT, lines: 3, middle: true });
      button(c, 'listen', 'LET HER IN', 1075, 836, 330, 76, C.pink, { sub: 'Meet her, then save her a seat', fn: () => meet(who, () => K.go('friends', { sel: who })) }); return;
    }
    c.save(); rr(c, x0 + 16, y0 + 16, 330, 608, 22); c.clip(); c.fillStyle = colorOf(who); c.fillRect(x0, y0, 360, 640); at(c, x0 + 190, y0 + 680, 0, 1.05, () => vn.person(c, who, { t: ui.t, mood: stt === 'ready' ? 'happy' : 'neutral', talk: 0, look: lookOf(who) })); if (who === 'ethel') at(c, x0 + 100, y0 + 690, 0, 0.8, () => vn.person(c, 'gerald', { t: ui.t + 1, mood: 'neutral', talk: 0 })); c.restore();
    const X = x0 + 380, R0 = x0 + 950;
    txt(c, nameOf(who).toUpperCase(), X, y0 + 48, 44, { align: 'left', fill: C.yellow, max: 350 });
    for (let i = 0; i < N; i++) { const hx = X + 380 + i * 46, open = i < n, id = 'h_' + i, s = hit(id, hx - 22, y0 + 26, 44, 44, { disabled: !open || (E.away(who, E.ctx) && B[who].hearts[i].scene.some((l) => l.who === 'encora')), fn: () => replay(who, i) }), on = K.focus() === id;
      if (on) { c.beginPath(); c.arc(hx, y0 + 48, 24, 0, TAU); c.fillStyle = C.yellow; c.fill(); } heartMeter(c, hx, y0 + 48, 16 * (1 + s.f * 0.15), open ? 1 : i === n ? progress(who) : 0, { fill: open ? C.pink : '#ff9cc4' }); }
    txt(c, h.state === 'done' ? 'Every heart is open' : h.have + ' / ' + h.need + ' points to heart ' + (h.n + 1), X, y0 + 92, 22, { align: 'left', body: true, fill: OUT, max: 420 });
    txt(c, n ? 'Press an open heart to watch it again' : '', R0, y0 + 92, 18, { align: 'right', body: true, fill: '#8a6a7a', max: 420 });
    const say = stt === 'ready' ? 'Wants a word with you!' : stt === 'story' ? 'Something is on ' + (her(who) === 'him' ? 'his' : her(who) === 'them' ? 'their' : 'her') + ' mind. Cook on.' : stt === 'away' ? 'Away for now. Back soon.' : stt === 'done' ? 'Old friends now.' : 'Serve dishes ' + (her(who) === 'them' ? 'they like' : her(who) === 'him' ? 'he likes' : 'she likes') + ' while ' + ({ him: 'he is', them: 'they are' }[her(who)] || 'she is') + ' at the counter';
    rr(c, X, y0 + 112, 570, 48, 16, stt === 'ready' ? C.pink : '#f2dcc2'); txt(c, say, X + 285, y0 + 136, 23, { fill: stt === 'ready' ? '#fff' : OUT, lw: stt === 'ready' ? undefined : 0, max: 540 });
    // favourite and likes
    txt(c, 'FAVOURITE', X, y0 + 190, 20, { align: 'left', fill: C.pink, lw: 0 });
    if (st().found[who]) { dish(c, b.favourite, X + 50, y0 + 250, 84); txt(c, (MAX.RECIPES[b.favourite] || {}).name, X + 104, y0 + 236, 26, { align: 'left', fill: OUT, lw: 0, max: 460 }); para(c, '"' + b.found + '"', X + 104, y0 + 266, 18, 460, { align: 'left', fill: '#6a4a5a', lines: 2 }); }
    else { c.beginPath(); c.arc(X + 50, y0 + 250, 38, 0, TAU); c.fillStyle = '#e6cdb4'; c.fill(); txt(c, '?', X + 50, y0 + 250, 44, { fill: '#fff' }); para(c, '"' + b.hint + '"', X + 104, y0 + 250, 21, 460, { align: 'left', fill: OUT, lines: 3, middle: true }); }
    txt(c, 'LIKES', X, y0 + 318, 20, { align: 'left', fill: C.pink, lw: 0 }); b.likes.forEach((r, i) => { dish(c, r, X + 60 + i * 132, y0 + 370, 80); txt(c, (MAX.RECIPES[r] || {}).name, X + 60 + i * 132, y0 + 420, 14, { body: true, fill: OUT, max: 126 }); });
    // rewards
    txt(c, 'GIFTS', X, y0 + 456, 20, { align: 'left', fill: C.pink, lw: 0 });
    const got = E.rewards(st(), who); if (!got.length) para(c, 'Fill a heart to hear ' + her(who) + ' out. Every heart has a gift.', X, y0 + 490, 20, 560, { align: 'left', fill: '#8a6a7a' });
    let ry = y0 + 486; for (const r of got.slice(-3)) { const L = rewardLine(r); txt(c, L.head, X, ry, 19, { align: 'left', fill: C.orange, max: 560, lw: 4 }); const one = K.wrap(c, L.body, 15, 560, true); txt(c, one[0] + (one.length > 1 ? '...' : ''), X, ry + 22, 15, { align: 'left', body: true, fill: OUT, lw: 0, max: 580 }); ry += 46; }
    // actions
    const bx = x0 + 180;
    const can = E.joined(who, E.ctx) && !E.away(who, E.ctx);
    button(c, 'seat', st().seat === who ? 'IN YOUR SAVED SEAT' : 'SAVE A SEAT', 760, 836, 330, 76, st().seat === who ? C.lime : C.orange, { disabled: !can, sub: E.perkOf(who, st()) ? 'Perk: ' + E.perkOf(who, st()).name : 'Sits with you every shift', fn: () => { st().seat = who; save(); sfx('stamp'); } });
    if (stt === 'ready') button(c, 'listen', 'LISTEN', 1080, 836, 260, 76, C.pink, { sub: nameOf(who) + ' wants a word', fn: () => listen(who, () => K.go('friends', { sel: who })) });
    const myTitle = got.find((r) => r.type === 'title'); if (myTitle && stt !== 'ready') button(c, 'title', st().title === myTitle.id ? 'TITLE: ON' : 'TITLE: OFF', 1080, 836, 260, 76, '#22a7d8', { sub: myTitle.name, fn: () => { st().title = st().title === myTitle.id ? '' : myTitle.id; save(); sfx('stamp'); } });
    const fit = got.find((r) => r.type === 'outfit' && (DRAWN[who] || []).includes(r.look)); if (fit) button(c, 'look', st().looks[who] === fit.look ? 'OUTFIT: ON' : 'OUTFIT: OFF', 1270, 760 - 0, 220, 60, C.purple, { fn: () => { if (st().looks[who] === fit.look) delete st().looks[who]; else st().looks[who] = fit.look; save(); sfx('stamp'); } });
    void bx;
  }

  /** The saved friend's perk for the next shift, as an upgrade id list for startShift. Never stored in run.upgrades. */
  function perks() { if (silent()) return []; const id = E.perk(st(), E.ctx); return id && MAX.UPGRADES[id] ? [id] : []; }
  MAX.friends = { perks, offer, listen, replay, meet, knock, state: st, get session() { return ses; }, get last() { return last; }, heartMeter };
})();
