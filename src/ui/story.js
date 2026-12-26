// The campaign's story: which scene plays when, what the player is trying to do, the STORY screen, and the friends who react during shifts.
// Owner: story engineer. The words are src/content/story.js, the stage is src/ui/vn.js, the reasons are docs/story/bible.md.
//
// ui.js calls: begin (PLAY pressed), before (a shift is about to start), after (leaving the results of a cleared shift: the boss's last word, the scene
// after the shift and the one before the next, all before the upgrade draft; MAX-120). down (a boss is full, before its results) is no longer used by ui.js.
// Each plays its scene only once, marks it in the save under `story.seen`, and is silent for bots, for the attract mode and after a lost shift.
// Everything this file adds to other screens is drawn on top of them from here (see SCREENS below), so ui.js does not have to know about it.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, vn = MAX.vn, K = ui.kit, { W, H, TAU, OUT, C, WORLDS, SCREENS, BACK, BODY, backOut, clamp, reduced, sfx, measure, txt, wrap, rr, panel, at, button, hit, beat } = K;
  const S = MAX.STORY, P = MAX.progress, BOSS = ['brenda', 'dj', 'scorchard', 'nonna', 'glorbulon'], isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  // ================= PROGRESS =================
  /** { seen: { key: 1 }, met: { who: 1 } }. Works with a save that has never heard of it, or a damaged one. */
  function book() { let b = MAX.save.get('story'); if (!isObj(b)) MAX.save.set('story', (b = {})); if (!b._ok) { for (const k of ['seen', 'met', 'picks', 'found', 'endings', 'cook', 'duels']) if (!isObj(b[k])) b[k] = {}; if (MAX.plot) MAX.plot.tidy(b); Object.defineProperty(b, '_ok', { value: 1 }); } return b; }
  /** This save's road through the story (MAX-123): flags derived from its picks, src/sim/plot.js. */
  const road = () => MAX.plot.state(book()), baseOf = (key) => String(key).split('~')[0];
  const seen = (key) => !!book().seen[key], silent = () => !!(MAX.headless || K.bot()), due = (key) => !!S.scenes[key] && !seen(key) && !silent();
  const mark = (key) => { const b = book(); b.seen[key] = 1; b.seen[baseOf(key)] = 1; if (key.includes('~')) b.found[key] = 1; for (const l of S.scenes[key]) if (l.who) b.met[l.who] = 1; MAX.save.commit(); };
  const at_ = (key) => S.order.indexOf(key), worldOf = (key) => { const m = /^(?:boss-)?(\d)-/.exec(key); return m ? +m[1] : key === 'intro' ? 0 : 4; };
  const ended = () => Object.keys(book().endings).some((id) => S.endings.some((e) => e.id === id)) || seen('ending');
  const over = () => ended() || (P.stars(4, 2) > 0 && seen('4-2-post') && !due('ending'));

  // ================= THE GOAL =================
  /** The one line that always says what the player is doing here: { text, sub, knobs (won so far), lost }. */
  function goalAt(w, s) {
    const name = S.cast[BOSS[w]].name; if (w === 4 && seen('4-0-pre')) return { text: 'Minnie has the knobs! Feed ' + name + ' to reach her', sub: ['2 more shifts, then the Great Stove', '1 more shift, then the Great Stove', 'This is it. Save every flame there is!'][s], knobs: 0, lost: true };
    return { text: `Knob ${w + 1} of 5: feed ${name}`, sub: ['2 more shifts, then a monster comes to dinner', '1 more shift, then a monster comes to dinner', 'Tonight is the night!'][s], knobs: w };
  }
  function goal() { if (over()) return { text: 'All 5 knobs are home. WHO WANTS SECONDS?', sub: 'Chase every star, or open the Endless shift', knobs: 5 }; const n = P.next(); return goalAt(n.world, n.shift); }
  /** The card after a scene. */
  function cardFor(key) {
    key = baseOf(key) === key || /^ending/.test(key) ? key : baseOf(key); const w = worldOf(key), m = /^(\d)-(\d)-(pre|post)$/.exec(key);
    if (key === 'intro') return { head: 'YOU ARE MAX. YOUR GOAL:', text: 'Win back the 5 stove knobs, and save every flame in the world!', sub: 'Start cooking! The smell will bring the monster with the first knob.', knobs: 0, time: 4.2 };
    if (key === finalKey) return { family, knobs: 5, time: 600 }; if (/^(ending|stinger)/.test(key)) return null; if (key === 'endless') return { head: 'ENDLESS SHIFT', text: 'Feed the whole galaxy. Last as long as you can!', knobs: 5 };
    if (/down$/.test(key)) return w === 4 ? { head: 'ONE LAST THING', text: 'Minnie Mum is at the Great Stove. Stop her!', knobs: 0, lost: true, time: 2.4 } : { head: 'BOSS FED!', text: `${S.cast[BOSS[w]].name} is full. Knob ${w + 1} is yours!`, knobs: w, time: 2.4 };
    if (/^4-2-post/.test(key)) return null; if (/in$/.test(key)) return goalAt(w, 2); if (m[3] === 'pre') return goalAt(w, +m[2]);
    if (m[2] === '2') return Object.assign(goalAt(w + 1, 0), { head: 'YOU GOT KNOB ' + (w + 1) + '!', gain: w, time: 4 }); return goalAt(w, +m[2] + 1);
  }
  /** The last picture of the campaign: everybody at one table. */
  function family(c, t) {
    const all = Object.keys(S.cast), back = all.filter((_, i) => i % 2), front = all.filter((_, i) => !(i % 2)), row = (list, y, s, d) => list.forEach((who, i) => { const k = reduced() ? 1 : backOut((t - d - i * 0.05) / 0.4); if (k <= 0) return; const hop = reduced() ? 0 : Math.abs(Math.sin(ui.t * 4 + i)) * 10; at(c, 800 + (i - (list.length - 1) / 2) * (1560 / list.length), y + (1 - k) * 400 - hop, 0, s, () => vn.person(c, who, { t: ui.t + i, mood: i % 3 ? 'happy' : 'love', talk: 0, look: who === 'encora' ? 'apron' : undefined })); });
    c.fillStyle = 'rgba(255,200,90,.22)'; c.fillRect(0, 0, W, H); row(back, 690, 0.66, 0.5); row(front, 912, 0.74, 0.1);
    at(c, 800, 92, -0.015, Math.max(0.01, backOut((t - 0.9) / 0.4)), () => { panel(c, -640, -68, 1280, 136, C.pink, { r: 30 }); const e = lastEnding || {}, n = Object.keys(book().endings).filter((id) => S.endings.some((x) => x.id === id)).length; txt(c, e.title ? 'ENDING: ' + e.title.toUpperCase() : 'EVERYBODY DESERVES SECONDS', 0, -16, 60, { fill: C.yellow, max: 1180 }); txt(c, e.after || (n ? `Endings found: ${n} of ${S.endings.length}. Your choices made this one. The kitchen never closes.` : 'Thank you for playing. The kitchen never closes.'), 0, 38, 28, { body: true, fill: '#fff', max: 1180 }); });
  }

  // ================= PLAYING SCENES =================
  const NIGHT = new Set(['2-2-post', '3-1-pre', '3-1-post', '4-0-post', '4-1-pre', '4-2-post']);
  const SHOW = new Set(['1-2-post', 'endless']); // Encora is still dressed for the show
  function stage(key) {
    const b = /^ending|^stinger/.test(key) ? 'ending' : baseOf(key), w = worldOf(b); return { key, bg: WORLDS[w].id, world: w, tone: NIGHT.has(b) ? 'night' : /^boss-\d-in$/.test(b) ? 'boss' : /down$|^ending/.test(b) ? 'warm' : 'day', place: WORLDS[w].name, title: S.titles[key] || S.titles[b], looks: { encora: SHOW.has(b) ? 'stage' : at_(b) > at_('4-1-post') || b === 'ending' ? 'apron' : undefined },
      keep: (lines, i) => MAX.plot.visible(lines, i, road()), choose: pick, autopick: (node) => MAX.story.autopick && MAX.story.autopick(node, road()) };
  }
  /** Plays scenes one after the other, marks each as seen, then calls fn while the last picture is still up. */
  let finalKey = null, lastEnding = null, rival = null;
  /** The router (choices.md 5.1): the ending this road earned, recorded, and the scenes that play it, then any stinger. */
  function routed() {
    const st = road(), e = MAX.plot.ending(st), b = book(); lastEnding = e; b.endings[e.id] = 1; const keys = e.scenes.slice(1); finalKey = keys[keys.length - 1];
    for (const sg of MAX.plot.stingers(st)) { b.endings[sg.id] = 1; keys.push(sg.scene); } MAX.save.commit(); MAX.emit('story_ending', { id: e.id }); return keys;
  }
  function run(keys, fn) {
    if (keys[0] === '@ending') keys = routed().concat(keys.slice(1)); if (!keys.length) { fn(); return; }
    const key = MAX.plot.resolve(keys[0], road()), rest = keys.slice(1), had = Object.assign({}, book().met); // whoever is new in this scene gets a name card
    const card = cardFor(key), then = rest.length && rest[0][0] !== '@' && cardFor(MAX.plot.resolve(rest[0], road())), same = then && card && (card.text === then.text || /down$/.test(key)); // a card the next scene repeats, or tops, is left out
    vn.play(S.scenes[key], Object.assign(stage(key), { hold: true, goal: same ? null : card, met: (who) => !had[who] && (had[who] = 1) }), () => {
      mark(key); const on = () => (rest.length ? run(rest, fn) : fn()), who = rival; rival = null;
      if (who && MAX.showdown) MAX.showdown.rematch(who, stage(key), on); else on(); // a rival pick asks for a rematch, straight after its scene (MAX-132)
    });
  }
  const open = (keys, fn) => { K.go(null, null, () => { ui.show('scene'); run(keys, fn); }); return true; };

  /** A ticket was picked (MAX-123): the road changes, the option is found for good, friendship points are paid the first time only (choices.md 8.2). */
  function pick(node, o) {
    const b = book(), f = node.choice + '.' + o.id, first = !b.found[f]; b.picks[node.choice] = o.id; b.found[f] = 1; rival = o.duel || null;
    if (first && o.bond && MAX.bonds) { const st = MAX.save.get('bonds'); if (st && st.pts) for (const [who, n] of Object.entries(o.bond)) if (MAX.BONDS && MAX.BONDS[who]) st.pts[who] = (st.pts[who] || 0) + n; }
    MAX.save.commit(); if (o.toast && MAX.choiceUI) MAX.choiceUI.toast(o.toast);
  }
  /** PLAY on the title. The very first time: the opening, then straight into the first shift, no menus. */
  function begin() { if (!due('intro')) return false; const first = P.total() === 0; return open(['intro'], () => (first ? K.play({ world: 0, shift: 0 }) : K.go('players', { next: 'map' }))); }
  /** A shift is about to start. True = a scene plays first and then calls start. */
  function before(cfg, start) {
    if (cfg.endless || cfg.daily || silent()) return false; const key = cfg.shift === 2 ? `boss-${cfg.world}-in` : cfg.world || cfg.shift ? `${cfg.world}-${cfg.shift}-pre` : 'intro'; if (!due(key)) return false;
    if (ui.screen === 'scene') { K.go('map'); return true; } // never two scenes in a row: look at the map in between
    return open([key], start);
  }
  /** A boss shift has ended. True = the boss has something to say before the results; ask again when it is over. */
  function down(d) { const g = MAX.game, key = `boss-${g.world}-down`; if (g.endless || g.shift !== 2 || !(d.stars > 0) || !due(key)) return false; try { MAX.audio.music('results'); } catch (e) { /* audio is optional */ } return open([key], () => {}); }
  const preOf = (cfg) => (cfg.shift === 2 ? `boss-${cfg.world}-in` : cfg.world || cfg.shift ? `${cfg.world}-${cfg.shift}-pre` : 'intro');
  /** Leaving the results screen (MAX-120): all the story there is, in one go, before the upgrade draft. Scenes belong to cleared shifts only.
   *  A boss has its last word first; `next` (the shift the player goes on to) adds the scene that leads into it, so nothing interrupts the draft or the shift card.
   *  Friendship scenes (MAX-082) belong in this same slot. */
  function after(d, fn, next) {
    if (d.endless || !(d.starsN > 0)) return fn(); const key = `${d.world}-${d.shift}-post`, list = (d.shift === 2 ? [`boss-${d.world}-down`] : []).concat(key === '4-2-post' ? ['4-2-post', '@ending'] : [key]);
    if (next && !next.endless) list.push(preOf(next)); const keys = list.filter((k, i) => list.indexOf(k) === i && (k === '@ending' ? due('4-2-post') : due(k)));
    if (keys.length && d.shift === 2) try { MAX.audio.music('results'); } catch (e) { /* audio is optional */ }
    const on = () => (keys.length ? open(keys, fn) : fn());
    if (d.shift === 2 && keys.includes(`boss-${d.world}-down`) && MAX.showdown) { MAX.showdown.finisher(d.world, on); return true; } // the finishing move, before the boss's last word (MAX-132)
    return on();
  }
  /** Something on the map has to come before the next shift (the dare): then leaving the results goes to the map. */
  const mapFirst = [], toMap = (d) => mapFirst.some((f) => f(d));
  /** Watching one scene again from the STORY screen: its choices can be tried, but the road does not change (chapter replay does that). */
  function replay(key) { K.go(null, null, () => vn.play(S.scenes[key], Object.assign(stage(key), { choose: (node, o) => { book().found[node.choice + '.' + o.id] = 1; MAX.save.commit(); if (o.toast && MAX.choiceUI) MAX.choiceUI.toast(o.toast); } }))); }

  // ================= WHAT THIS FILE ADDS TO THE SCREENS =================
  const on = (name, fn) => { const base = SCREENS[name]; SCREENS[name] = (c) => { base(c); fn(c); }; };
  function goalStrip(c) {
    // k: smaller in PAPER TOWN's first person, where the town needs the screen (MAX-167)
    const g = goal(), k = MAX.overworld && MAX.overworld.slim ? 0.72 : 1, z = 30 * k, w = Math.min(980 * k, measure(c, g.text, 'bold ' + z + 'px ' + BODY) + 290 * k), x = 800 - w / 2, y = k < 1 ? 62 : 112, h = 46 * k;
    const s = hit('story', x, y, w, h, { fn: () => K.push('story') }), lit = K.focus() === 'story';
    at(c, 800, y + h / 2, 0, 1 + s.f * 0.02, () => {
      c.translate(-800, -y - h / 2); rr(c, x + 3, y + 5 * k, w, h, 22 * k, 'rgba(30,8,36,.45)'); rr(c, x, y, w, h, 22 * k, lit ? C.yellow : C.cream, 6 * k); txt(c, 'GOAL', x + 56 * k, y + h / 2 + 1, 25 * k, { fill: C.yellow, max: 80 * k }); txt(c, g.text, x + 104 * k, y + h / 2 + 1, z, { body: true, align: 'left', max: w - 262 * k });
      rr(c, x + w - 146 * k, y + 5 * k, 140 * k, 36 * k, 17 * k, C.purple, 3.5 * k); txt(c, 'STORY', x + w - 76 * k, y + h / 2 + 1, 24 * k, { max: 110 * k });
    });
  }
  on('map', (c) => { if (!(MAX.overworld && MAX.overworld.noTown)) goalStrip(c); }); // no goal over NO 3D, NO TOWN (MAX-189)
  on('title', (c) => { if (book().seen.intro) button(c, 'story', 'STORY', 1452, 782, 180, 66, C.red, { size: 30, delay: 0.5, fn: () => K.push('story') }); });
  on('endless', () => { if (ui.age > 0.5 && !K.wiping() && !vn.active && over() && due('endless')) K.go(null, null, () => { ui.show('scene'); run(['endless'], () => K.go('endless')); }); });
  // A lost shift gets no scene, only somebody who is kind about it.
  on('results', (c) => {
    const d = ui.data; if (d.endless || d.starsN > 0 || ui.age < 1.2) return; if (!d.kind) d.kind = choose('lose') || { who: 'max', text: 'Again! We were so close!' }; const k = backOut((ui.age - 1.2) / 0.35), z = 30, w = Math.min(520, measure(c, d.kind.text, 'bold ' + z + 'px ' + BODY) + 60);
    at(c, 98, 820, 0, Math.max(0.01, k), () => { rr(c, 50, 8, w, 60, 24, '#fff', 6); txt(c, d.kind.text, 50 + w / 2 + 10, 39, z, { body: true, max: w - 44 }); vn.face(c, d.kind.who, 0, 0, 72, { mood: 'happy', look: wears(d.kind.who) }); });
  });

  // ----- STORY: every scene so far, to watch again -----
  const reached = (key) => { if (seen(key)) return true; const m = /^(?:boss-(\d)-(?:in|down)|(\d)-(\d)-(?:pre|post))$/.exec(key); return m ? P.stars(+(m[1] || m[2]), m[1] ? 2 : +m[3]) > 0 : key === 'endless' ? false : key === 'intro' ? P.total() > 0 : P.stars(4, 2) > 0; };
  const TW = 204, TH = 106;
  function tile(g, key, ok) {
    const w = worldOf(key); rr(g, 6, 6, TW, TH, 16, ok ? WORLDS[w].a : '#4d2a68', 5); if (!ok) { txt(g, '?', 6 + TW / 2, 6 + TH / 2, 52, { fill: '#8a62a8' }); return; }
    g.save(); g.beginPath(); g.roundRect(9, 9, TW - 6, 70, 13); g.clip(); g.translate(9, 9); K.thumb(g, w, TW - 6, 112); g.fillStyle = 'rgba(43,16,48,.28)'; g.fillRect(0, 0, TW, 70); g.restore();
    const who = [...new Set(S.scenes[key].map((l) => l.who))], star = [...new Set(S.scenes[key].slice().reverse().map((l) => l.who))][0], two = [who[0] === star ? who[1] : who[0], star].filter(Boolean); two.forEach((p, i) => vn.face(g, p, 6 + TW / 2 + (i * 2 - 1) * 42, 44, 33, { t: 1.2, mood: S.scenes[key].find((l) => l.who === p).mood }));
    txt(g, S.titles[key], 6 + TW / 2, 94, 20, { max: TW - 20, lw: 5 });
  }
  SCREENS.story = (c) => {
    K.rays(c, '#5a1f7c', '#6a2a92', 800, 460); const n = S.order.filter(reached).length; K.heading(c, 'THE STORY SO FAR'); txt(c, n + ' / ' + S.order.length, 1480, 74, 34, { max: 160 });
    let first = null; S.order.forEach((key) => { if (reached(key)) first = key; });
    S.order.forEach((key, i) => {
      const x = 800 + ((i % 7) - 3) * 218, y = 186 + ((i / 7) | 0) * 120, ok = reached(key), s = hit('s_' + key, x - TW / 2, y - TH / 2, TW, TH, { disabled: !ok, first: key === first, fn: () => replay(key) }), lit = K.focus() === 's_' + key;
      at(c, x, y, 0, backOut((ui.age - i * 0.012) / 0.3) * (1 + s.f * 0.08) || 0.01, () => { if (lit) rr(c, -TW / 2 - 7, -TH / 2 - 7, TW + 14, TH + 14, 21, C.yellow, 5); c.translate(-TW / 2 - 6, -TH / 2 - 6); K.cached(c, 'scene/' + key + ok, TW + 12, TH + 12, (g) => tile(g, key, ok)); });
    });
    button(c, 'back', 'BACK', 1382, 786, 240, 84, C.pink, { fn: K.pop }); txt(c, 'Pick a scene to watch it again', 800, 874, 24, { max: 900 });
  };
  BACK.story = K.pop;

  // ================= BARKS: a friend in the corner who watches you cook =================
  // how: chance that the event gets a comment; rank: a higher one may interrupt; gap: seconds since the last comment it needs
  const REACT = {
    shiftstart: { mood: 'happy', how: 1, rank: 1, gap: 0 }, max: { mood: 'love', how: 0.75, rank: 2, gap: 4 }, trick: { mood: 'smug', how: 0.8, rank: 2, gap: 3 }, burnt: { mood: 'sad', how: 0.9, rank: 2, gap: 2.5 }, fire: { mood: 'shocked', how: 1, rank: 3, gap: 1.2 }, extinguish: { mood: 'smug', how: 0.6, rank: 1, gap: 4 },
    combo: { mood: 'happy', how: 1, rank: 2, gap: 4 }, combobreak: { mood: 'sad', how: 0.5, rank: 1, gap: 6 }, customer_lost: { mood: 'sad', how: 0.9, rank: 2, gap: 3 }, wrong: { mood: 'angry', how: 0.8, rank: 2, gap: 4 }, catch: { mood: 'smug', how: 0.4, rank: 1, gap: 7 }, bump: { mood: 'angry', how: 0.3, rank: 1, gap: 9 },
    taco_in: { mood: 'shocked', how: 1, rank: 3, gap: 1 }, taco_catch: { mood: 'happy', how: 1, rank: 4, gap: 0.3 }, taco_miss: { mood: 'sad', how: 1, rank: 2, gap: 1 }, maxready: { mood: 'smug', how: 0.9, rank: 2, gap: 3 }, maxstart: { mood: 'happy', how: 1, rank: 4, gap: 0.3 },
    boss_warn: { mood: 'shocked', how: 0.6, rank: 3, gap: 7 }, boss_hit: { mood: 'happy', how: 0.4, rank: 1, gap: 7 }, gimmick: { mood: 'shocked', how: 0.5, rank: 1, gap: 8 }, hurry: { mood: 'shocked', how: 1, rank: 3, gap: 1 }, win: { mood: 'love', how: 1, rank: 5, gap: 0 }, lose: { mood: 'happy', how: 1, rank: 5, gap: 0 },
  };
  const JOINS = { encora: 'intro', brenda: '0-2-post', dj: '1-2-post', scorchard: '2-2-post', nonna: '3-2-post', minnie: '4-2-post', glorbulon: '4-2-post' }, FACE = { x: 80, y: 206, r: 60 };
  /** Who is around by now. Encora walks out after 5-1 and comes back after 5-2, and nobody cheers for a fight against themselves. */
  const around = (who) => { const j = JOINS[who]; if (j && !seen(j)) return false; return !(who === 'encora' && seen('4-0-post') && (!seen('4-1-post') || (!ended() && road().flags.plate === 'none'))); };
  const wears = (who) => (who === 'encora' && seen('4-1-post') ? 'apron' : undefined);
  let pal = { who: 'rosa', mood: 'neutral', t: 0 }, say = null, quiet = 0, hush = 0, bossTalk = 0, waiting = null, recent = [];
  function choose(ev) {
    const all = Object.keys(S.barks).filter((w) => S.barks[w][ev] && around(w)); if (!all.length) return null; const wt = (w) => (w === 'encora' ? 2.4 : 1) * (pal && pal.who === w ? 0.5 : 1); let r = Math.random() * all.reduce((n, w) => n + wt(w), 0), who = all[0]; for (const w of all) if ((r -= wt(w)) <= 0) { who = w; break; }
    const fresh = S.barks[who][ev].filter((s) => !recent.includes(s)), text = K.pick(fresh.length ? fresh : S.barks[who][ev]); recent.push(text); if (recent.length > 10) recent.shift(); return { who, text };
  }
  const wanted = () => MAX.save.get('settings').barks !== false && !MAX.headless && !ui.demo;
  function bark(ev) {
    const r = REACT[ev]; if (!r || !wanted()) return; if (MAX.game.frozen || ui.countdown > 0) { waiting = ev; return; } pal.mood = r.mood; pal.t = 0; // the face always reacts, even when there is nothing to say
    if (hush > 0 && ev !== 'boss_warn') return; if (say ? r.rank <= say.rank : quiet < r.gap) return; if (Math.random() > r.how) return; const b = choose(ev); if (!b) return;
    if (b.who === 'encora' && MAX.encora && MAX.encora.live()) { MAX.encora.say(b.text, r.mood); quiet = 0; return; } // she is in the kitchen and says it herself (MAX-089)
    pal = { who: b.who, mood: r.mood, t: 0, swap: pal.who === b.who ? 1 : 0 }; say = { text: b.text, t: 0, rank: r.rank, life: Math.max(2.4, b.text.length * 0.075, b.text.split(/\s+/).length / 4 + 1) }; quiet = 0;
  }
  /** Nobody is standing, ordering or shouting where the words would go. */
  const roomToTalk = () => { const g = MAX.game, n = (g.customers || []).filter((u) => u.state === 'wait' || u.state === 'enter'); return !n.some((u) => u.slot === 0) && !(g.boss && bossTalk > 0 && n.length > 2); };
  function update(dt) {
    const g = MAX.game; if (ui.screen || vn.active || !g || g.mode === 'pause') return; hush = Math.max(0, hush - dt); bossTalk = Math.max(0, bossTalk - dt); if (g.frozen || ui.countdown > 0) return;
    if (waiting) { const ev = waiting; waiting = null; bark(ev); } pal.t += dt; if (pal.swap != null && pal.swap < 1) pal.swap = Math.min(1, pal.swap + dt * 4); if (pal.t > 4.5) pal.mood = 'neutral'; if (say) { if ((say.t += dt) > say.life) say = null; } else quiet += dt;
  }
  let box = null; // where the bubble is this frame, so others keep out of it (MAX-149)
  function draw(c) {
    box = null; const g = MAX.game; if (ui.screen || !wanted() || !g || !g.level || !(g.mode === 'play' || g.mode === 'results')) return; const { x, y, r } = FACE, k = pal.swap == null ? 1 : backOut(pal.swap), hop = reduced() || pal.t > 0.5 ? 0 : -Math.abs(Math.sin(pal.t * 12)) * 8, talk = say && say.t < say.text.length / 22 ? 0.5 + 0.5 * Math.sin(say.t * 24) : 0;
    at(c, x, y + hop, 0, Math.max(0.2, k) * (1 + beat() * 0.015), () => vn.face(c, pal.who, 0, 0, r, { mood: pal.mood, talk, look: wears(pal.who) }));
    if (!say || !roomToTalk()) return; const room = 262; let z = 25, ln = wrap(c, say.text, z, room - 34, true); while ((ln.length > 3 || ln.some((s) => measure(c, s, 'bold ' + z + 'px ' + BODY) > room - 30)) && z > 16) { z--; ln = wrap(c, say.text, z, room - 34, true); }
    const bw = Math.min(room, Math.max(...ln.map((s) => measure(c, s, 'bold ' + z + 'px ' + BODY))) + 36), bh = ln.length * z * 1.14 + 20, bx = 160, by = 188, a = Math.max(0.01, backOut(say.t / 0.22) * clamp((say.life - say.t) / 0.15, 0, 1)); box = { x0: bx - 20, y0: by - bh / 2, x1: bx + bw, y1: by + bh / 2 };
    at(c, bx - 14, by, 0, a, () => { c.translate(14, 0); const tail = () => { c.beginPath(); c.moveTo(4, -10); c.lineTo(-18, 6); c.lineTo(4, 14); c.closePath(); }; tail(); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); rr(c, 0, -bh / 2, bw, bh, 18, '#fff', 5); tail(); c.fillStyle = '#fff'; c.fill(); ln.forEach((s, i) => txt(c, s, bw / 2, (i - (ln.length - 1) / 2) * z * 1.14 + 1, z, { body: true })); });
  }
  const hear = (ev, when) => MAX.on(ev, (d) => { if (!when || when(d || {})) bark(ev); });
  MAX.on('shiftstart', () => { say = null; waiting = null; quiet = 9; hush = bossTalk = 0; const who = around('encora') && !(MAX.encora && MAX.encora.wanted()) ? 'encora' : 'rosa'; pal = { who, mood: 'neutral', t: 0 }; bark('shiftstart'); });
  MAX.on('serve', (d) => { if (d.trick) bark('trick'); else if (d.q === 'max') bark('max'); }); MAX.on('tick', (d) => { if (d.left === 10) bark('hurry'); }); MAX.on('shiftend', (d) => { if (d.stars > 0) { say = null; bark('win'); } });
  MAX.on('boss_attack', () => { bossTalk = 3.6; }); MAX.on('boss_in', () => { bossTalk = 3.6; }); MAX.on('boss_warn', () => { hush = 1.5; bark('boss_warn'); });
  hear('combo', (d) => d.n > 0 && d.n % 5 === 0); hear('combobreak', (d) => d.n >= 4); hear('extinguish', (d) => d.done); hear('catch', (d) => d.hand !== false);
  for (const ev of ['burnt', 'fire', 'customer_lost', 'wrong', 'bump', 'maxready', 'maxstart', 'taco_in', 'taco_catch', 'taco_miss', 'boss_hit', 'gimmick']) hear(ev);

  /** One of who's lines for ev, not one of the last ten said. */
  const lineOf = (who, ev) => { const all = (S.barks[who] || {})[ev]; if (!all) return null; const fresh = all.filter((s) => !recent.includes(s)), text = K.pick(fresh.length ? fresh : all); recent.push(text); if (recent.length > 10) recent.shift(); return text; };
  MAX.story = { road, pick, run, routed, ended, stage, worldOf, autopick: null, get lastEnding() { return lastEnding; }, around, lineOf, begin, before, down, after, mapFirst, toMap, replay, goal, seen, book, silent, on, update, draw, bark, get barking() { return say && Object.assign({ who: pal.who }, say); }, get bubble() { return box; } };
})();
