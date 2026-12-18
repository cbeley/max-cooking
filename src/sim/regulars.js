// The regulars (MAX-042): meme customers with their own rules, and Counter Cat. Owner: gameplay engineer.
// sim.js calls the hooks below; everything here is DOM-free, fixed step and seeded (its own random stream, so a shift
// without a regular plays exactly as before). Data and lines: src/content/regulars.js. Drawing: src/render/regulars.js.
// Rules of thumb: a regular only ever changes what a serve pays (about x1 on average for a player who ignores the quirk),
// never makes anybody leave sooner (except Any% Annie, whose joke is that she is in a hurry; not on STORY), never orders first,
// and on STORY and CHILL every quirk is softer. One at a time until the third kitchen.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2;
  const R = () => MAX.REGULARS || {};
  const HOT = /\.(pan|pot|grill|fryer|oven)$/;
  const hot = (id) => MAX.RECIPES[id].parts.some((k) => HOT.test(k));
  const rngOf = (seed) => { let s = (seed ^ 0x2f6b9d3) >>> 0 || 7; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };

  let g = null;
  const rnd = () => g.reg.rng(), pick = (a) => a[(rnd() * a.length) | 0];
  /** Say a line above a customer (drawn by the renderer as a speech bubble). */
  function talk(c, s, life) { if (!s) return; c.line = { s: String(s), t: 0, life: life || Math.max(2.2, s.split(' ').length * 0.32 + 1.2) }; }
  const line = (id, k) => { const L = R()[id] && R()[id][k]; return L && L.length ? pick(L) : ''; };
  const emit = (what, c, more) => MAX.emit('regular', Object.assign({ id: c.special || 'cat', what, x: c.x, y: c.y != null ? c.y - 120 : 200, uid: c.uid }, more || {}));
  const fires = () => g.stations.reduce((n, s) => n + (s.fire > 0 ? 1 : 0), 0);
  const bump = (k) => { g.stats[k] = (g.stats[k] || 0) + 1; }; // counted only once it happens, so a shift without regulars keeps its old stats
  const soft = () => !!g.diff.noLose; // STORY and CHILL

  // ---- Who may walk in ----------------------------------------------------------------------------------------------
  /** Regulars this shift may see: everybody introduced in this kitchen or an earlier one. */
  function roster() {
    const out = [];
    for (const id of MAX.REGULAR_IDS || []) {
      const d = R()[id]; if (!d) continue;
      if (d.world < g.world || (d.world === g.world && (g.endless || d.shift <= g.shift))) out.push(id);
    }
    return out;
  }
  const live = () => g.customers.filter((c) => c.special && c.state !== 'leave' && c.state !== 'angry');
  const capNow = () => (g.world >= 2 && !soft() && !g.diff.story ? 2 : 1);
  /** Recipes this regular would order now, best first. */
  function menuFor(id, wanted) {
    const m = g.menu.filter((r) => MAX.RECIPES[r] && !MAX.RECIPES[r].legendary); if (!m.length) return null;
    const P = (r) => MAX.RECIPES[r].price, N = (r) => MAX.RECIPES[r].parts.length;
    switch (id) {
      case 'chad': return m.slice().sort((a, b) => P(b) - P(a))[0];                               // the priciest position on the board
      case 'blogger': return m.slice().sort((a, b) => N(b) - N(a) || P(b) - P(a))[0];               // the dish with the longest ingredient list
      case 'gary': return m.slice().sort((a, b) => N(a) - N(b) || P(a) - P(b))[0];                  // something he can rep
      case 'purist': return g.level.recipes.find((r) => m.indexOf(r) >= 0) || m[0];                  // the classic: first on this kitchen's menu
      case 'wendell': case 'rita': case 'debate': case 'judge': return hot(wanted) ? wanted : m.find(hot) || null; // doneness needs a stove
      default: return wanted;
    }
  }

  function init(game, opts) {
    g = game; const s = (game.seed || 1) >>> 0;
    g.reg = { rng: rngOf(s), last: -99, seen: {}, n: 0, force: (opts && opts.regular) || null, catVisits: 0, catAt: Infinity, catFriend: false };
    g.cat = null;
    if (g.boss || g.level.boss) return;
    const force = g.reg.force;
    if (force === 'cat') g.reg.catAt = 4;
    else if (catOk()) g.reg.catAt = g.endless ? 50 + rnd() * 40 : g.duration * (0.3 + rnd() * 0.25);
  }
  const catOk = () => { const d = R().cat; return !!d && !g.boss && !g.level.boss && (g.world > d.world || (g.world === d.world && (g.endless || g.shift >= d.shift))); };

  /** A customer was just made by sim.js: maybe make them a regular. */
  function spawn(game, c) {
    g = game; const reg = g.reg; if (!reg || g.boss || g.level.boss) return;
    let id = null;
    if (reg.force && reg.force !== 'cat') { if (live().length) return; id = reg.force; } // a forced regular (tests, screenshots): every time there is room
    else {
      if (reg.force === 'cat') return;
      const r = roster(); if (!r.length || live().length >= capNow()) return;
      const first = g.world === 0 && g.shift === 0;
      if (first && (g.t < 30 || reg.n >= 1)) return;                                      // the very first shift: one, late, and only Pam
      if (g.t - reg.last < (g.world <= 1 ? 22 : 14) || g.timeLeft < 20 && !g.endless) return;
      if (g.t < 12 || !g.stats.served) return;                                             // never the first order of a shift: settle in first
      if (rnd() > (g.world === 0 ? 0.3 : 0.36)) return;
      const fresh = r.filter((k) => !reg.seen[k]), from = fresh.length && rnd() < 0.7 ? fresh : r, here = live().map((q) => q.special);
      const other = from.filter((k) => here.indexOf(k) < 0); id = pick(other.length ? other : from);
      if (!id) return;
      if ((id === 'wendell' || id === 'rita') && rnd() < 0.35) id = 'debate';           // sometimes they come in together, with one order
    }
    const recipe = menuFor(id, c.recipe); if (!recipe) return;
    become(c, id, recipe);
  }
  function become(c, id, recipe) {
    const S = MAX.sim, reg = g.reg;
    c.special = id; c.type = id === 'debate' ? 'wendell' : id; reg.last = g.t; reg.n++; reg.seen[id] = true; bump('regulars');
    if (recipe !== c.recipe) { c.recipe = recipe; c.maxPatience = c.patienceLeft = S.patienceFor(recipe); }
    c.dare = false; // one quirk per ticket
    const d = R()[id] || {};
    if (id === 'debate') { c.duo = 'rita'; const o = pick(d.order || [['', '']]); talk(c, o[0]); c.line2 = { s: o[1], t: -0.7, life: 2.6 }; }
    else if (id === 'blogger') { c.order = c.recipe; c.recipe = null; c.story = g.diff.story ? 6 : 9; c.storyLine = pick(d.story); } // 9 s: long enough to walk over and skip it
    else talk(c, line(id, 'order'));
    if (id === 'annie') { const k = g.diff.story ? 1 : soft() ? 0.85 : 0.72; c.maxPatience *= k; c.patienceLeft *= k; c.par = 0.6; }
    if (id === 'gary') { c.reps = g.diff.story ? 2 : 3; c.rep = 0; }
    if (id === 'chad') { c.ph = rnd() * TAU; c.ph2 = rnd() * TAU; c.tip = chart(c, 0); }
    if (id === 'inspector') { c.strikes = 0; c.look = 2.5; }
    if (id === 'pam') c.notes = 0;
    if (id === 'fred') c.fires = 0;
    MAX.emit('regular', { id, what: 'in', x: c.tx, y: 140, uid: c.uid, recipe: c.recipe || c.order });
  }

  // ---- While they wait ----------------------------------------------------------------------------------------------
  /** Chad's tip multiplier at time t: a readable wobble, one big swing about every 8 s and a small one on top. x0.2 to x1.5, centred below 1 because he always orders the priciest dish. */
  function chart(c, t) { const w = 0.68 * Math.sin((TAU * t) / 8 + c.ph) + 0.32 * Math.sin((TAU * t) / 2.9 + c.ph2); return 0.85 + 0.65 * clamp(w, -1, 1); }
  /** Called every step for a waiting regular. Returns how fast their patience drains (1 = normal). */
  function step(game, c, dt) {
    g = game; if (c.line) { c.line.t += dt; if (c.line.t > c.line.life) c.line = null; } if (c.line2) { c.line2.t += dt; if (c.line2.t > c.line2.life) c.line2 = null; }
    const id = c.special;
    if (id === 'blogger' && c.story > 0) { c.story -= dt; if (c.story <= 0) reveal(c, false); return 0; } // she is still talking: nobody is waiting yet
    if (id === 'pam') {
      const n = c.patience < 0.33 ? 2 : c.patience < 0.66 ? 1 : 0;
      if (n > c.notes) { c.notes = n; talk(c, R().pam.notes[n - 1], 2.4); emit('note', c, { n }); }
    } else if (id === 'fred') {
      const f = fires(); if (f > c.fires) talk(c, line('fred', 'fire')); c.fires = f;
      return f > 0 ? 0.5 : 1;                                                                // calm: the fire is "ambience"
    } else if (id === 'chad') c.tip = chart(c, c.t);
    else if (id === 'inspector' && c.state === 'wait') {
      if ((c.look -= dt) <= 0) {
        c.look = 3; const mess = fires() + g.items.filter((l) => !l.fly && l.item.kind !== 'ext').length;
        if (mess > 0 && c.strikes < 3) { c.strikes++; talk(c, line('inspector', 'strike'), 1.4); emit('strike', c, { n: c.strikes }); }
      }
    }
    return 1;
  }
  function reveal(c, skipped) {
    c.story = 0; c.recipe = c.order; c.skipped = skipped; c.patienceLeft = c.maxPatience; c.patience = 1;
    if (skipped) { talk(c, line('blogger', 'skip')); emit('skip', c); } else { c.line = null; emit('reveal', c); }
  }

  // ---- Paying -------------------------------------------------------------------------------------------------------------
  /** sim.js serve(): what this regular does to the price of the plate. o: {q, trick, allMax}. */
  function serve(game, c, o) {
    g = game; const id = c.special, q = o.q; let k = 1, s = '', big = false;
    switch (id) {
      case 'pam': k = [1.1, 0.95, 0.75][c.notes || 0]; s = line('pam', c.notes ? 'late' : 'fast'); break;
      case 'wendell': k = { good: 0.7, perfect: 1, max: 1.5 }[q]; s = line('wendell', q); big = q === 'max'; break;
      case 'rita': k = { good: 1.4, perfect: 1, max: 0.7 }[q]; s = line('rita', q); big = q === 'good'; break;
      case 'debate': k = q === 'perfect' ? 1.3 : 1; s = line('debate', q); big = q === 'perfect'; c.winner = q === 'good' ? 'rita' : q === 'max' ? 'wendell' : 'both'; break;
      case 'fred': { const f = Math.min(4, fires()); k = 1 + 0.25 * f; s = line('fred', 'happy'); big = f > 0; break; }
      case 'chad': if (q === 'max') { k = 1.8; s = line('chad', 'max'); big = true; } else { k = c.tip; s = line('chad', k >= 1.3 ? 'peak' : k <= 0.75 ? 'dip' : 'peak'); big = k >= 1.3; } break;
      case 'blogger': k = c.skipped ? 0.9 : 1.1; s = line('blogger', q === 'max' ? 'max' : 'happy'); big = !c.skipped; break;
      case 'annie': { const pb = c.patience >= (c.par || 0.5); k = pb ? 1.4 : 0.8; s = line('annie', pb ? 'pb' : 'slow'); big = pb; break; }
      case 'gary': k = 1 + 0.1 * (c.rep || 0); break;
      case 'inspector': k = [1.3, 1, 0.8, 0.6][c.strikes || 0]; if (soft()) k = Math.max(0.85, k); s = line('inspector', !c.strikes ? 'clean' : c.strikes < 2 ? 'ok' : 'dirty'); big = !c.strikes; break;
      case 'purist': k = o.trick ? 0.5 : 1.15; s = line('purist', o.trick ? 'thrown' : q === 'max' ? 'max' : 'hand'); big = !o.trick; break;
      case 'judge': k = { good: 0.8, perfect: 1, max: 1.6 }[q]; s = line('judge', q === 'max' ? 'burst' : q); big = q === 'max'; if (big) bump('tasteburst'); break;
      default: return 1;
    }
    if (s) talk(c, s);
    c.paid = k; MAX.emit('regular', { id, what: 'serve', x: c.x, y: 140, uid: c.uid, k, q, big, trick: !!o.trick, text: s, burst: id === 'judge' && q === 'max' });
    return k;
  }
  /** After eating: Gary goes again until his set is done. Returns true when the customer stays. */
  function eaten(game, c) {
    g = game; if (c.special !== 'gary') return false;
    c.rep = (c.rep || 0) + 1;
    if (c.rep < c.reps) { c.state = 'wait'; c.eat = 0; c.patienceLeft = c.maxPatience; c.patience = c.mood = 1; c.sighs = 0; talk(c, line('gary', 'rep').replace('{n}', c.rep + 1), 1.8); emit('rep', c, { n: c.rep, of: c.reps }); return true; }
    talk(c, line('gary', 'done')); MAX.sim.addMeter(0.15); emit('set', c, { n: c.rep }); return false;
  }
  function lost(game, c) { g = game; if (c.special) { talk(c, line(c.special === 'debate' ? 'wendell' : c.special, 'angry')); if (c.special === 'gary') emit('failrep', c, { n: c.rep }); } }

  // ---- ACTION with nothing else to do: JUMP TO RECIPE, shoo or bribe the cat ------------------------------------------------
  function action(game, ch) {
    g = game; const S = MAX.sim, cat = g.cat;
    if (cat && (cat.phase === 'stare' || cat.phase === 'loaf') && S.rectGap(cat.st, ch.x, ch.y) < 62 && (ch.target === cat.st || Math.hypot(ch.x - cat.st.x, ch.y - cat.st.y) < 120)) {
      const f = ch.item;
      if (f && f.kind === 'food' && !f.burnt) { ch.item = null; catLeave('bribe'); g.reg.catFriend = true; bump('catBribe'); S.addMeter(0.25); return true; }
      if (!f || f.kind !== 'food') { catLeave('shoo'); bump('catShoo'); return true; }
    }
    const pass = ch.target && ch.target.type === 'pass' ? ch.target : g.stations.find((s) => s.type === 'pass' && S.rectGap(s, ch.x, ch.y) < 50);
    if (pass) for (const c of g.customers) if (c.special === 'blogger' && c.story > 0 && Math.abs(c.x - ch.x) < 150) { reveal(c, true); return true; }
    return false;
  }

  // ---- Counter Cat ---------------------------------------------------------------------------------------------------------
  const STARE = { story: 9, chill: 7, cook: 4.5, max: 3.6 };
  function kitchen(game, dt) {
    g = game; const reg = g.reg; if (!reg) return; const cat = g.cat;
    if (!cat) {
      if (g.t < reg.catAt || reg.catFriend || g.over) return;
      if (!g.endless && g.timeLeft < 18 && reg.force !== 'cat') { reg.catAt = Infinity; return; }
      const st = chooseCounter(); if (!st) { reg.catAt = g.t + 6; return; }
      g.cat = { st, phase: 'hop', t: 0, item: st.item ? st.item.uid : 0, stack: st.type === 'plates', push: 0, x: st.x, y: st.y }; st.cat = true; reg.catVisits++;
      const more = g.endless || (reg.force === 'cat') || (g.world >= 2 && !soft() && reg.catVisits < 2);
      reg.catAt = more ? g.t + (g.endless ? 70 + rnd() * 40 : 35 + rnd() * 25) : Infinity;
      say(line('cat', 'arrive')); MAX.emit('regular', { id: 'cat', what: 'in', x: st.x, y: st.y - 60 }); return;
    }
    cat.t += dt; const st = cat.st;
    if (st.fire > 0 && cat.phase !== 'leave') { catLeave('shoo'); return; }
    if (cat.phase === 'hop') { if (cat.t > 0.6) { cat.phase = st.item || cat.stack ? 'stare' : 'loaf'; cat.t = 0; } return; }
    if (cat.phase === 'stare') {
      if (!cat.stack && (!st.item || st.item.uid !== cat.item)) { cat.phase = 'loaf'; cat.t = 0; cat.bored = true; return; } // you took it: no fun any more
      const T = STARE[g.difficulty] || 4.5; cat.push = clamp(cat.t / T, 0, 1);
      if (cat.t >= T) { if (g.diff.story) { say(line('cat', 'bored')); catLeave(); } else knock(); }
      return;
    }
    if (cat.phase === 'push') { if (cat.t > 0.9) { cat.phase = 'loaf'; cat.t = 0; cat.smug = true; } return; }
    if (cat.phase === 'loaf') { if (cat.t > (cat.smug || cat.bored ? 2.2 : g.diff.story ? 6 : 8)) catLeave(); return; }
    if (cat.phase === 'leave' && cat.t > 0.6) { st.cat = false; g.cat = null; }
  }
  function say(s) { const c = g.cat; if (c) c.line = { s, t: 0, life: 1.8 }; else if (s && MAX.sim) MAX.sim.say(s, 800, 300); }
  /** A counter or board with one loose thing on it (never a dish in progress); else the plate stack, where she nudges off a clean plate. */
  function chooseCounter() {
    const S = MAX.sim, open = (s) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => !S.isSolid(s.col + dx, s.row + dy)), free = (s) => !(s.fire > 0) && open(s);
    const tempting = g.stations.filter((s) => (s.type === 'counter' || s.type === 'board') && free(s) && s.item && (s.item.kind === 'food' || (s.item.kind === 'plate' && !s.item.parts.length)));
    if (tempting.length) return pick(tempting);
    const stack = g.stations.filter((s) => s.type === 'plates' && free(s)); if (stack.length) return pick(stack);
    const empty = g.stations.filter((s) => s.type === 'counter' && free(s) && !s.item); return empty.length ? pick(empty) : null;
  }
  function knock() {
    const S = MAX.sim, cat = g.cat, st = cat.st, it = cat.stack ? S.newPlate() : st.item; cat.phase = 'push'; cat.t = 0; cat.push = 1; if (!it) return;
    let best = null; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!S.isSolid(st.col + dx, st.row + dy)) { best = [dx, dy]; break; }
    if (!cat.stack) st.item = null; const [dx, dy] = best || [0, 1]; S.launch(it, st.x, st.y - 20, st.x + dx * 74, st.y + dy * 74, null, null); // it arcs off the edge: a quick chef can still catch it
    bump('catPush'); cat.line = { s: line('cat', 'push'), t: 0, life: 1.4 }; MAX.emit('regular', { id: 'cat', what: 'push', x: st.x + dx * 62, y: st.y + dy * 62 });
  }
  function catLeave(why) {
    const cat = g.cat; if (!cat || cat.phase === 'leave') return; cat.phase = 'leave'; cat.t = 0; cat.why = why || 'bored';
    if (why) { cat.line = { s: line('cat', why), t: 0, life: 1.6 }; MAX.emit('regular', { id: 'cat', what: why, x: cat.st.x, y: cat.st.y - 60 }); }
  }
  /** Is the cat sitting on this station? Nothing can be put there while she is. */
  const blocks = (st) => !!st.cat;

  MAX.regulars = { init, spawn, step, serve, eaten, lost, action, kitchen, blocks, chart, become: (game, c, id) => { g = game; become(c, id, menuFor(id, c.recipe) || c.recipe); }, roster: (game) => { g = game; return roster(); } };
})();
