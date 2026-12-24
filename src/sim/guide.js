// The planner (what should this chef do next?) and the words for the help arrows. DOM-free, and it never changes the game.
// MAX.sim.plan feeds bots and tests; MAX.nextStep feeds the arrows on the screen.
(function () {
  'use strict';
  const MAX = window.MAX, S = MAX.sim, { T, OX, OY, COLS, ROWS, COOKERS, VERB, WIN, key, after, choppable, isSolid, clamp } = S, g = MAX.game, hyp = Math.hypot;
  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]], tileOf = (x, y) => clamp(Math.floor((y - OY) / T), 0, ROWS - 1) * COLS + clamp(Math.floor((x - OX) / T), 0, COLS - 1);

  // ---- Walking distance -----------------------------------------------------------------------------
  const FAR = 1e6;
  /** Steps from x,y to every floor tile. Returns {steps (-1: cannot get there), order: tiles, nearest first}. */
  function walkFrom(x, y) {
    const steps = new Int16Array(COLS * ROWS).fill(-1), order = [tileOf(x, y)]; steps[order[0]] = 0;
    for (let i = 0; i < order.length; i++) {
      const c = order[i] % COLS, r = (order[i] / COLS) | 0;
      for (const [dc, dr] of SIDES) { const k = (r + dr) * COLS + c + dc; if (!isSolid(c + dc, r + dr) && steps[k] < 0) { steps[k] = steps[order[i]] + 1; order.push(k); } }
    }
    return { steps, order };
  }
  /** How far a chef has to walk to use a station: FAR if no side of it touches floor (some counters only meet the floor at a corner). */
  function walkTo(way, ch, s) {
    let n = FAR; for (const [dc, dr] of SIDES) { const c = s.col + dc, r = s.row + dr; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; const k = way.steps[r * COLS + c]; if (k >= 0 && k < n) n = k; }
    return n === FAR ? FAR : n * T + 0.25 * hyp(s.x - ch.x, s.y - ch.y);
  }

  // ---- Planner ----------------------------------------------------------------------------------------
  const split = (k) => { const i = k.indexOf('.'); return { ing: k.slice(0, i), steps: k.slice(i + 1) === 'raw' ? [] : k.slice(i + 1).split('.') }; };
  const name = (ing) => (MAX.INGREDIENTS[ing].name || ing).toUpperCase();
  /**
   * The next job for a chef: {st | loose, act: 'grab'|'action'|'wait'|'serve', text, want} or null. `greed` is the p at which to pull food.
   * `help` is for people following the arrows, not for bots: {mine: the order they are on, mates: [{uid, want, item}]}. With it the plan sticks to one order,
   * waits beside the stove instead of walking off, saves food before it burns, and shares the work when two chefs cook for the same customer.
   */
  function plan(ch, greed, help) {
    greed = greed || 1.02; const it = ch.item, way = walkFrom(ch.x, ch.y), dist = new Map(), far = (s) => { let d = dist.get(s); if (d == null) dist.set(s, (d = walkTo(way, ch, s))); return d; };
    const all = g.stations.filter((s) => s.type !== 'belt' && far(s) < FAR), near = (f) => { let b = null, bd = FAR; for (const s of all) if (far(s) < bd && f(s)) { bd = far(s); b = s; } return b; };
    const lying = (f) => { let b = null, bd = FAR; for (const l of g.items) if (!l.fly && f(l.item)) { const d = way.steps[tileOf(l.x, l.y)]; if (d >= 0 && d * T + hyp(l.x - ch.x, l.y - ch.y) < bd) { bd = d * T + hyp(l.x - ch.x, l.y - ch.y); b = l; } } return b; };
    const go = (st, text, act, want) => (st ? { st, act: act || 'grab', text, want } : null), free = (type) => (s) => s.type === type && !s.item && s.fire <= 0, trash = () => near((s) => s.type === 'trash');
    const counter = () => near(free('counter')) || near(free('board')), setDown = () => go(counter() || (it.kind === 'plate' && !it.parts.length ? near((s) => s.type === 'plates') : null) || (help || it.kind !== 'plate' ? trash() : null), 'SET IT DOWN');

    // Trouble first
    const fire = near((s) => s.fire > 0);
    if (fire) {
      if (it && it.kind === 'ext') return go(fire, 'HOLD ACTION', 'action');
      if (!it) {
        const ext = near((s) => s.item && s.item.kind === 'ext' && s.fire <= 0), l = lying((q) => q.kind === 'ext'), big = all.filter((s) => s.fire > 0).length > 1 || fire.fire > 0.6;
        if (big && !(help && g.diff.noLose)) { if (l) return { loose: l, act: 'grab', text: 'GRAB THE EXTINGUISHER' }; if (ext) return go(ext, 'GRAB THE EXTINGUISHER'); } // where fire dies down by itself a tea towel will do
        return go(fire, 'PUT IT OUT', 'action');
      }
    }
    if (it && it.kind === 'ext') return go(near((s) => s.type === 'extinguisher' && !s.item) || counter(), 'PUT IT BACK');
    if (it && it.burnt) return go(trash(), 'TRASH IT');

    // Finished dishes
    const orders = g.customers.filter((c) => c.recipe && (c.state === 'wait' || c.state === 'enter')) // a regular still telling her life story has not ordered yet.sort((a, b) => a.patienceLeft - b.patienceLeft);
    if (it && it.dish && orders.some((o) => o.recipe === it.dish)) return go(near((s) => s.type === 'pass'), 'SERVE IT!', 'serve');
    const mates = help ? help.mates : [], hot = help && !it && near((s) => COOKERS[s.type] && s.item && !s.item.burnt && s.fire <= 0 && s.item.p >= greed + 0.06 && !mates.some((m) => m.want === 's' + s.id));
    if (hot) return go(hot, 'SAVE IT', 'grab', 's' + hot.id);
    const ready = !it && near((s) => s.item && s.item.dish && s.fire <= 0 && orders.some((o) => o.recipe === s.item.dish) && !mates.some((m) => m.want === 's' + s.id)); if (ready) return go(ready, 'GRAB THE DISH', 'grab', 's' + ready.id);
    const fell = help && !it && lying((q) => q.kind === 'plate' && q.dish && orders.some((o) => o.recipe === q.dish)); if (fell) return { loose: fell, act: 'grab', text: 'PICK IT UP' };
    const rescue = !it && near((s) => COOKERS[s.type] && s.item && s.item.burnt && s.fire <= 0); if (rescue) return go(rescue, 'CLEAR IT');

    // Pick an order: one nobody else is on
    const others = new Set(); for (const o of g.chefs) if (o !== ch && o.goal) others.add(o.goal);
    const fits = (p, o) => p.parts.every((f) => MAX.RECIPES[o.recipe].parts.indexOf(key(f)) >= 0), open = orders.filter((o) => !others.has(o.uid));
    const shared = help && help.mates.some((m) => m.uid && m.uid === help.mine); // both on one order: the first with free hands moves to a new one
    const order = (help && ((shared && !it && open[0]) || orders.find((o) => o.uid === help.mine) || (it && it.kind === 'plate' && it.parts.length && open.find((o) => fits(it, o))))) || open[0] || orders[0]; ch.goal = order ? order.uid : 0;
    if (!order) return it ? setDown() : null;

    const R = MAX.RECIPES[order.recipe].parts, sub = (p) => fits(p, order), team = mates.filter((m) => m.uid === order.uid), theirs = team.find((m) => m.item && m.item.kind === 'plate' && m.item.parts.length && sub(m.item));
    let wp = it && it.kind === 'plate' ? (sub(it) ? it : null) : null, wpSt = null, wpL = null;
    // Equally full plates: always the same one, never the nearest, or walking would change the plan and the chef would pace for ever
    if (!wp) { wp = theirs ? theirs.item : null; if (!wp) for (const s of all) if (s.item && s.item.kind === 'plate' && s.fire <= 0 && sub(s.item) && (!wp || s.item.parts.length > wp.parts.length)) { wp = s.item; wpSt = s; }
      const l = help && !theirs && lying((q) => q.kind === 'plate' && q.parts.length && sub(q) && (!wp || q.parts.length > wp.parts.length)); if (l) { wp = l.item; wpSt = null; wpL = l; } }
    const missing = R.filter((k) => !wp || !wp.parts.some((f) => key(f) === k)), taken = (k) => team.some((m) => m.want === k || (m.item && m.item.kind === 'food' && !m.item.burnt && m.item.ing === split(k).ing));
    const doneKey = (s) => (s.item && s.item.kind === 'food' && !s.item.burnt && s.fire <= 0 && !(s.item.cooker && s.item.p < 1) ? key(s.item) : null);
    const cooking = (k) => near((s) => COOKERS[s.type] && s.item && s.item.cooker && !s.item.burnt && s.item.ing + '.' + (s.item.q ? s.item.state : after(s.item, s.type)) === k && !(s.item.p >= 1 && s.fire > 0));

    // Holding a plate: fill it
    if (it && it.kind === 'plate') {
      if (!wp || wp !== it) return setDown();
      let wait = null, idle = false, mate = null;
      for (const k of missing) {
        const c = cooking(k); if (c) { if (c.item.p >= greed) return go(c, 'PULL IT!'); if (c.item.p > 0.6 || help || g.dishGoal) wait = wait || { st: c, act: 'wait', text: 'WAIT FOR IT...' }; continue; }
        const s = near((q) => doneKey(q) === k && !COOKERS[q.type]); if (s) return go(s, 'ADD ' + name(s.item.ing), 'grab', k);
        const w = split(k); if (!w.steps.length) return go(near((q) => q.type === 'crate' && q.ing === w.ing), 'ADD ' + name(w.ing), 'grab', k);
        if (taken(k)) mate = mate || near((q) => q.type === (w.steps[w.steps.length - 1] === 'chopped' ? 'board' : w.steps[w.steps.length - 1])); else idle = true;
      }
      if (help && idle && !(wait && wait.st.item.p > 0.85)) return setDown(); // something else still has to be started: hands free
      return wait || (mate ? { st: mate, act: 'wait', text: 'WAIT FOR YOUR FRIEND' } : setDown());
    }
    // Holding food: take it to its next step
    if (it) {
      if (missing.indexOf(key(it)) >= 0 && !(it.cooker && it.p < 1)) return (theirs && wp === theirs.item) || wpL ? setDown() : wpSt ? go(wpSt, 'ADD TO PLATE') : go(near((s) => s.type === 'plates'), 'PLATE IT');
      for (const k of missing) {
        const w = split(k); if (w.ing !== it.ing) continue; const done = it.state === 'raw' ? 0 : it.state.split('.').length, nx = w.steps[done]; if (!nx || w.steps.slice(0, done).join('.') !== (it.state === 'raw' ? '' : it.state)) continue;
        if (nx === 'chopped') return go(near(free('board')) || counter(), VERB.chopped, 'grab', k);
        const c = near(free(nx)); if (c) return go(c, VERB[nx], 'grab', k); return setDown();
      }
      return setDown();
    }
    // Empty-handed: start whatever is still missing, longest job first
    const todo = missing.filter((k) => !cooking(k) && !taken(k)).sort((a, b) => split(b).steps.length - split(a).steps.length);
    for (const k of todo) {
      const w = split(k); if (all.some((s) => doneKey(s) === k) || (!w.steps.length && (missing.length > 1 || wp))) continue;
      const b = near((s) => s.type === 'board' && choppable(s.item) && s.item.ing === w.ing && w.steps[0] === 'chopped' && s.fire <= 0); if (b) return go(b, 'CHOP! CHOP!', 'action', k);
      const nx = w.steps[w.steps.length - 1];
      if (COOKERS[nx]) {
        const jam = !all.some(free(nx));
        if (jam) { const j = near((s) => s.type === nx && s.item && s.item.p >= 1 && s.fire <= 0 && !orders.some((o) => MAX.RECIPES[o.recipe].parts.indexOf(key(s.item)) >= 0)); if (j) return go(j, 'CLEAR IT'); continue; }
        if (w.steps.length > 1) { const c = near((s) => s.item && s.item.kind === 'food' && !s.item.burnt && s.fire <= 0 && !COOKERS[s.type] && key(s.item) === w.ing + '.' + w.steps.slice(0, -1).join('.')); if (c) return go(c, 'GRAB IT', 'grab', k); }
      }
      const l = lying((q) => q.kind === 'food' && q.ing === w.ing && !q.burnt); if (l) return { loose: l, act: 'grab', text: 'PICK IT UP', want: k };
      const raw = near((s) => s.type === 'counter' && s.item && s.item.kind === 'food' && s.item.ing === w.ing && s.item.state === 'raw' && !s.item.burnt); if (raw) return go(raw, 'GRAB IT', 'grab', k);
      return go(near((s) => s.type === 'crate' && s.ing === w.ing), 'GRAB ' + name(w.ing), 'grab', k);
    }
    if (theirs || team.some((m) => m.want === 'plate' || (m.item && m.item.kind === 'plate'))) return null; // a friend has this one covered
    if (wpL) return { loose: wpL, act: 'grab', text: 'PICK IT UP', want: 'plate' };
    return wpSt ? go(wpSt, 'GRAB THE PLATE', 'grab', 'plate') : go(near((s) => s.type === 'plates'), 'GRAB A PLATE', 'grab', 'plate');
  }

  // ---- Arrows ---------------------------------------------------------------------------------------------
  const PUT = { pan: 'PUT IT IN THE PAN', pot: 'PUT IT IN THE POT', grill: 'PUT IT ON THE GRILL', fryer: 'PUT IT IN THE FRYER', oven: 'PUT IT IN THE OVEN', board: 'PUT IT ON THE BOARD', trash: 'PUT IT IN THE TRASH', plates: 'PUT IT ON A PLATE' };
  const what = (it) => (it.kind === 'plate' ? (it.dish ? 'DISH' : 'PLATE') : it.kind === 'ext' ? 'EXTINGUISHER' : name(it.ing));
  /** The arrow's words: plain, short, and true for this very spot. */
  function words(p, ch, greed) {
    const s = p.st, at = s && s.item;
    if (p.act === 'wait') return !at || !at.cooker ? p.text : at.p < 1 ? 'WAIT... COOKING' : greed >= WIN.max ? 'WAIT... MAX!' : 'WAIT... PERFECT!';
    if (p.act === 'action') return s.fire > 0 ? 'PUT THE FIRE OUT' : g.t - (s.chopBy == null ? -9 : s.chopBy) < 0.5 ? 'KEEP CHOPPING!' : 'CHOP IT!';
    if (p.act === 'serve') return 'SERVE IT!';
    if (p.loose) return 'PICK UP THE ' + what(p.loose.item);
    if (p.text === 'PULL IT!' || p.text === 'SAVE IT') return 'GRAB IT NOW!';
    if (p.text === 'ADD TO PLATE') return 'PUT IT ON THE PLATE';
    if (ch.item && ch.item.kind === 'ext') return 'PUT IT BACK';
    if (ch.item && !/^ADD /.test(p.text)) return PUT[s.type] || 'PUT IT DOWN HERE';
    if (p.text === 'GRAB IT') return 'GRAB THE ' + what(at);
    return p.text === 'CLEAR IT' ? (at.burnt ? 'TAKE THE BURNT ONE OFF' : 'TAKE IT OFF') : p.text;
  }
  /** About to be hit? Then the next thing to do is move: the nearest floor tile that is out of the way. */
  function wayOut(ch) {
    const hits = (h, x, y, pad) => (h.puddle || h.soft || h.shape === 'all' || h.shape === 'ring' ? false : h.shape === 'circle' ? hyp(x - h.x, (y - h.y) * 1.15) < h.r * (h.track ? 2.2 : 1) + pad : Math.abs(h.axis === 'row' ? y - h.y : x - h.x) < Math.max(h.w, 48) + pad);
    if (ch.stun > 0 || !g.hazards.some((h) => hits(h, ch.x, ch.y, 4))) return null;
    for (const k of walkFrom(ch.x, ch.y).order) { const x = OX + ((k % COLS) + 0.5) * T, y = OY + (((k / COLS) | 0) + 0.5) * T; if (!g.hazards.some((h) => hits(h, x, y, 12))) return { x, y }; }
    return null;
  }
  const memo = [{}, {}]; MAX.on('shiftstart', () => { memo[0] = {}; memo[1] = {}; });
  /**
   * The arrow for chef i: the one next thing to do. {x, y, verb, label, station, loose}, or null when the shift is over.
   * Each chef gets an order of their own. Only reads the game; what it remembers (which order each chef is on) lives here.
   */
  MAX.nextStep = function (i) {
    const ch = g.chefs[i || 0]; if (!ch || g.over || !g.level) return null;
    const run = wayOut(ch); if (run) return { x: run.x, y: run.y, verb: 'run', label: 'RUN HERE!', station: null, loose: null };
    const greed = g.diff.noLose ? WIN.max : WIN.perfect, goals = g.chefs.map((c) => c.goal); for (const c of g.chefs) c.goal = memo[c.id].uid;
    const p = plan(ch, greed, { mine: memo[ch.id].uid, mates: g.chefs.filter((c) => c !== ch).map((c) => ({ uid: memo[c.id].uid, want: memo[c.id].want, item: c.item })) });
    memo[ch.id] = { uid: ch.goal, want: p ? p.want : null }; g.chefs.forEach((c, k) => { c.goal = goals[k]; });
    if (!p) { const s = g.stations.filter((q) => q.type === 'pass').sort((a, b) => Math.abs(a.x - g.passX) - Math.abs(b.x - g.passX))[0]; return s ? { x: s.x, y: s.y, verb: 'wait', label: g.customers.length && g.chefs.length > 1 ? 'WAIT FOR YOUR FRIEND' : 'WAIT... NEXT ORDER!', station: s, loose: null } : null; }
    const o = p.st || p.loose, verb = p.act === 'action' ? (o.fire > 0 ? 'extinguish' : 'chop') : p.act === 'serve' ? 'serve' : p.act === 'wait' ? 'wait' : ch.item ? (p.st && p.st.type === 'trash' ? 'trash' : 'place') : 'grab';
    return { x: o.x, y: o.y, verb, label: words(p, ch, greed), station: p.st || null, loose: p.loose || null };
  };
  S.plan = plan;
})();
