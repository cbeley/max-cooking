// The kitchen simulation: chefs, hands, stations, cooking, fire, customers, scoring. DOM-free and fixed step. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const T = 80, OX = 160, OY = 260, COLS = 16, ROWS = 8, STEP = 1 / 60, TAU = Math.PI * 2;
  const COOKERS = { pan: 5, pot: 7.5, grill: 6, fryer: 4.5, oven: 8.5 }; // seconds until GOOD
  const WIN = { good: 1, perfect: 1.35, max: 1.6, burn: 1.78 };          // p at which each stage begins
  const DWELL = { good: 4, perfect: 2.8, max: 2.1 };                     // seconds spent in each stage
  const BASE_Q = { good: 1, perfect: 1.5, max: 2.25, burnt: 1 }, Q_VAL = { good: 0, perfect: 1, max: 2, burnt: -1 };
  const TAP = 0.22, HOLD = 0.34, BUF = 0.16; // grab: shorter than TAP is a tap, longer winds up a throw (HOLD when it just placed something); early presses wait BUF
  const BEAT = 0.42, CHEF_R = 25, FLAMMABLE = { counter: 1, board: 1, pan: 1, pot: 1, grill: 1, fryer: 1, oven: 1 };
  // patience / win (seconds in each doneness stage) / fire (spread) / boss (appetite) / score are multipliers.
  // rush (MAX-061): x patience of customers in normal shifts on top of patience in world 1 (easing to x1 by world 5), so the first minute on COOK and MAX has something at stake.
  // noLose (chill): customers sigh and order again instead of leaving, a finished shift is always worth a star, and bosses have no clock.
  // Chill reaches MAX sooner and holds it far longer, so waiting for MAX is exciting and safe.
  // story (MAX-116): for reading the story. One-minute shifts, at most two simple orders at once, food that takes ages to burn,
  // bosses fed in about a minute, and MAX MODE that fires by itself when the meter is full so every shift has its big moment.
  // MAX-144: no clock on STORY. A shift ends when three dishes are served (src/sim/goal.js); duration only paces the menu, the taco and the visitors.
  const DIFFICULTY = {
    story: { patience: 2.6, win: { good: 0.7, perfect: 0.7, max: 9 }, fire: 0, boss: 0.45, score: 1, spawn: 0.8, noLose: true, story: { duration: 60, cook: 1.6, orders: 2, tier: 2, meter: 2, autoMax: 1.2, hungry: { from: 25, every: 10, bite: 0.35 } } },
    chill: { patience: 1.7, win: { good: 0.7, perfect: 0.7, max: 4.5 }, fire: 0, boss: 0.6, score: 1, spawn: 1.1, noLose: true },
    cook: { patience: 1, win: { good: 1, perfect: 1, max: 1 }, fire: 1, boss: 1, score: 1, spawn: 1, rush: 0.55 },
    max: { patience: 0.8, win: { good: 0.85, perfect: 0.85, max: 0.85 }, fire: 1.6, boss: 1.25, score: 1.5, spawn: 0.95, rush: 0.55 },
  }, EASIEST_FIRST = ['story', 'chill', 'cook', 'max'];
  const BOSS_CLOCK = 31; // with noLose the boss clock stops here: above every last-seconds alarm, so nothing ever says hurry
  const VERB = { pan: 'FRY IT', pot: 'BOIL IT', grill: 'GRILL IT', fryer: 'DEEP-FRY IT', oven: 'BAKE IT', chopped: 'CHOP IT' };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = Math.hypot;
  const approach = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));
  let uid = 1, acc = 0;
  let g = MAX.game;
  const rnd = () => g.rng();
  const pick = (a) => a[(rnd() * a.length) | 0];
  const say = (text, x, y, color) => { if (MAX.fx && MAX.fx.text) MAX.fx.text(text, x, y, { size: 24, color: color || '#ffffff', life: Math.max(0.9, text.split(' ').length / 4 + 0.4) }); }; // readable at 4 words a second (MAX-119)
  const makeRng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

  // ---- Food and plates ---------------------------------------------------------------------------
  const legal = (ing, state) => g.level.states.has(ing + '.' + state); // only steps this shift's menu needs
  const after = (f, step) => (f.state === 'raw' ? step : f.state + '.' + step);
  const key = (f) => f.ing + '.' + f.state;
  const newFood = (ing, state) => ({ uid: uid++, kind: 'food', ing, state: state || 'raw', q: null, p: 0, cooker: null, chop: 0, crits: 0, burnt: false });
  const newPlate = () => ({ uid: uid++, kind: 'plate', parts: [], dish: null });
  const choppable = (f) => !!f && f.kind === 'food' && !f.burnt && f.state === 'raw' && legal(f.ing, 'chopped') && !f.cooker;
  /** The knife moves only while somebody is really chopping (or a Robo-Chop arm is): no phantom knife (MAX-121). */
  const boardBusy = (st) => !!st && st.type === 'board' && st.fire <= 0 && choppable(st.item) && ((st.chopBy != null && g.t - st.chopBy < 0.25) || g.mods.autoChop > 0);
  const cookable = (f, type) => f.kind === 'food' && !f.burnt && !!COOKERS[type] && (f.cooker ? f.cooker === type && f.p < 1 : legal(f.ing, after(f, type)));
  function dishFor(keys) {
    for (const id of g.level.recipes) { const parts = MAX.RECIPES[id].parts; if (parts.length === keys.length && parts.every((k) => keys.indexOf(k) >= 0)) return id; }
    return null;
  }
  const subsetOfMenu = (keys) => new Set(keys).size === keys.length && g.level.recipes.some((id) => keys.every((k) => MAX.RECIPES[id].parts.indexOf(k) >= 0));
  const plateFits = (plate, f) => f.kind === 'food' && !(f.cooker && f.p < 1) && (!f.burnt || g.mods.burntServe > 0) && subsetOfMenu(plate.parts.map(key).concat(key(f)));
  function addToPlate(plate, f, x, y) {
    plate.parts.push(f); plate.dish = dishFor(plate.parts.map(key));
    MAX.emit('plate', { x, y, recipe: plate.dish, done: !!plate.dish, ing: f.ing });
  }
  /** What the food still needs, as a short shout ("CHOP IT"). */
  function needText(f) {
    if (f.burnt) return 'BURNT! TRASH IT';
    if (f.cooker && f.p < 1) return VERB[f.cooker];
    const d = MAX.INGREDIENTS[f.ing];
    for (const id of g.level.recipes) for (const k of MAX.RECIPES[id].parts) {
      const dot = k.indexOf('.'), st = k.slice(dot + 1);
      if (k.slice(0, dot) !== f.ing || st === f.state) continue;
      if (f.state === 'raw') return VERB[st.split('.')[0]];
      if (st.indexOf(f.state + '.') === 0) return VERB[st.slice(f.state.length + 1)];
    }
    return d ? 'DOES NOT FIT' : '?';
  }

  // ---- Stations ----------------------------------------------------------------------------------
  const at = (c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS ? null : g.grid[r * COLS + c]);
  const stationAt = (x, y) => at(Math.floor((x - OX) / T), Math.floor((y - OY) / T));
  const isSolid = (c, r) => { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true; const s = g.grid[r * COLS + c]; return !!s && s.type !== 'belt'; };

  /** How `st` would receive `item`, or null. kinds: put cook combine merge scoop pull crate plateup return trash serve */
  function accepts(st, item) {
    if (!st || !item || st.type === 'belt' || st.fire > 0 || st.cat) return null; // nothing goes under a sitting cat
    const has = st.item, t = st.type;
    if (item.kind === 'ext') return (t === 'extinguisher' || t === 'counter') && !has ? 'put' : null;
    if (t === 'trash') return item.kind === 'food' || item.parts.length ? 'trash' : null;
    if (t === 'counter' || t === 'board') {
      if (!has) return 'put';
      if (item.kind === 'food') return has.kind === 'plate' && plateFits(has, item) ? 'combine' : null;
      if (has.kind === 'food') return plateFits(item, has) ? 'scoop' : null;
      if (has.kind === 'plate') { const ks = has.parts.concat(item.parts).map(key); return has.parts.length && item.parts.length ? (subsetOfMenu(ks) ? 'merge' : null) : item.parts.length ? 'merge' : null; }
      return null;
    }
    if (COOKERS[t]) {
      if (item.kind === 'food') return !has && cookable(item, t) ? 'cook' : null;
      return has && plateFits(item, has) ? 'pull' : null;
    }
    if (item.kind === 'food') {
      if (t === 'plates') return plateFits({ parts: [] }, item) ? 'plateup' : null;
      return t === 'crate' && st.ing === item.ing && item.state === 'raw' && !item.burnt && !item.cooker && !item.chop ? 'return' : null;
    }
    if (t === 'plates') return item.parts.length ? null : 'return';
    if (t === 'crate') return plateFits(item, newFoodProbe(st.ing)) ? 'crate' : null;
    if (t === 'pass') return item.dish ? 'serve' : null;
    return null;
  }
  const probe = { kind: 'food', ing: '', state: 'raw', burnt: false, cooker: null, p: 0 };
  const newFoodProbe = (ing) => { probe.ing = ing; return probe; };

  /** Put `item` on `st`. Returns undefined if refused, else {hand: what is still held or null}. */
  function place(st, item, chef, thrown) {
    const kind = accepts(st, item); if (!kind) return undefined;
    const x = st.x, y = st.y, id = chef ? chef.id : -1;
    switch (kind) {
      case 'put': st.item = item; MAX.emit('drop', { x, y, id, station: st.type, kind: item.kind }); return { hand: null };
      case 'cook':
        st.item = item; item.cooker = st.type;
        if (thrown) { item.p = Math.min(0.99, item.p + g.mods.throwCook); g.stats.potShots++; addMeter(0.03); say('NICE THROW!', x, y - 70, '#7fe9ff'); }
        st.stage = null; MAX.emit('cookstart', { x, y, id, cooker: st.type, ing: item.ing, thrown: !!thrown }); return { hand: null };
      case 'combine': addToPlate(st.item, item, x, y); return { hand: null };
      case 'merge': for (const f of item.parts) st.item.parts.push(f); st.item.dish = dishFor(st.item.parts.map(key)); MAX.emit('plate', { x, y, recipe: st.item.dish, done: !!st.item.dish }); return { hand: null };
      case 'scoop': { const f = st.item; st.item = null; addToPlate(item, f, x, y); if (thrown) { st.item = item; return { hand: null }; } return { hand: item }; }
      case 'pull': if (thrown) return undefined; addToPlate(item, pullFrom(st, chef), x, y); return { hand: item };
      case 'crate': if (thrown) return undefined; addToPlate(item, newFood(st.ing), x, y); MAX.emit('grab', { x, y, id, ing: st.ing, kind: 'food' }); return { hand: item };
      case 'plateup': { if (thrown) return undefined; const p = newPlate(); addToPlate(p, item, x, y); return { hand: p }; }
      case 'return': MAX.emit('drop', { x, y, id, station: st.type, kind: item.kind }); return { hand: null };
      case 'trash':
        MAX.emit('drop', { x, y, id, station: 'trash', kind: item.kind });
        if (item.kind === 'plate') { item.parts = []; item.dish = null; return { hand: thrown ? null : item }; }
        return { hand: null };
      case 'serve': return serve(item, x, y, chef, thrown) ? { hand: null } : undefined;
    }
    return undefined;
  }
  function pullFrom(st, chef) {
    const f = st.item; st.item = null; st.p = 0; st.stage = null;
    if (f.p >= 1 && !f.burnt) { const up = MAX.chefRoundUp(chef, f.q, f.p); if (up !== f.q) { f.q = up; MAX.emit('perk', { kind: 'roundup', q: up, x: st.x, y: st.y, id: chef.id, cook: chef.cook }); } if (f.dare) f.dared = f.q === 'max' && f.p >= DARE_P; g.stats[f.q]++; MAX.emit('pull', { x: st.x, y: st.y, q: f.q, ing: f.ing, id: chef ? chef.id : -1, dare: !!f.dare, dared: !!f.dared }); if (f.q === 'max') addMeter(0.03); }
    return f;
  }
  /** The extinguisher stays on its hook until something burns, so a stray press never hands you one. */
  const hooked = (st) => st.type === 'extinguisher' && !!st.item && !g.stations.some((s) => s.fire > 0);
  function canTake(st) {
    if (!st || st.fire > 0 || hooked(st)) return false;
    return st.type === 'crate' || st.type === 'plates' || (!!st.item && st.type !== 'pass' && st.type !== 'trash');
  }
  function take(st, chef) {
    if (!canTake(st)) return null;
    const x = st.x, y = st.y; let it;
    if (st.type === 'crate') it = newFood(st.ing);
    else if (st.type === 'plates') it = newPlate();
    else if (COOKERS[st.type]) {
      const f = st.item; if (f.p >= 0.93 && f.p < 1) { f.p = 1; stage(st, f); } // a hair early still counts
      it = pullFrom(st, chef);
    } else { it = st.item; st.item = null; }
    MAX.emit('grab', { x, y, id: chef.id, kind: it.kind, ing: it.ing, from: st.type }); return it;
  }

  // ---- Scoring -----------------------------------------------------------------------------------
  function addMeter(n) {
    if (g.maxT > 0 || g.over) return;
    const was = g.meter; g.meter = clamp(g.meter + n * g.mods.meterGain * (g.diff.story ? g.diff.story.meter : 1), 0, 1);
    if (was < 1 && g.meter >= 1) MAX.emit('maxready', {});
  }
  const setCombo = () => { g.combo = Math.min(g.mods.comboCap, 1 + Math.floor((g.streak * g.mods.comboStep) / 2)); };
  function breakCombo(x, y) {
    if (g.streak <= 0) return;
    if (g.saves > 0) { g.saves--; MAX.emit('combosave', { x, y, left: g.saves }); say('COMBO SAVED!', x, y + 40, '#7fe9ff'); return; }
    const n = g.streak; g.streak = 0; setCombo(); MAX.emit('combobreak', { n, x, y });
  }
  function dishQuality(plate) {
    let sum = 0, n = 0, burnt = 0;
    for (const f of plate.parts) { if (f.burnt) burnt++; if (f.q) { sum += Q_VAL[f.burnt ? 'burnt' : f.q]; n++; } }
    if (!n) { for (const f of plate.parts) if (f.state === 'chopped') { sum += f.crits >= 2 ? 2 : 0.8; n++; } } // cold dishes live on knife work
    const v = n ? sum / n : 0.8;
    const hot = plate.parts.filter((f) => f.cooker), allMax = hot.length > 0 && hot.every((f) => f.q === 'max' && !f.burnt);
    return { q: v >= 1.6 ? 'max' : v >= 0.7 ? 'perfect' : 'good', burnt, allMax };
  }
  function serve(plate, x, y, chef, trick) {
    let who = null;
    for (const c of g.customers) if (c.recipe === plate.dish && (c.state === 'wait' || c.state === 'enter') && (!who || c.patienceLeft < who.patienceLeft)) who = c;
    if (!who) {
      if (g.t - g.lastWrong > 0.8) { g.lastWrong = g.t; g.stats.wrong++; MAX.emit('wrong', { x, y, recipe: plate.dish }); breakCombo(x, y); if (MAX.memeEvents) MAX.memeEvents.wrong(g, chef); } // the Bread Hat of Shame (MAX-043)
      return false;
    }
    const m = g.mods, rec = MAX.RECIPES[plate.dish], { q, burnt, allMax } = dishQuality(plate), dared = who.dare && allMax, qm = { good: m.qGood, perfect: m.qPerfect, max: m.qMax }[q];
    g.streak += 1 + (trick ? m.throwCombo : 0); setCombo();
    const fires = g.stations.reduce((n, s) => n + (s.fire > 0 ? 1 : 0), 0);
    let pts = rec.price * m.priceMult * BASE_Q[q] * qm * (burnt ? Math.min(1, m.burntServe) : 1);
    pts += rec.price * 0.4 * (who.sighs ? 0 : clamp(waits() ? 1 - (who.waited || 0) / who.maxPatience : who.patience, 0, 1)) * m.tipMult; // no speed tip from somebody who had to sigh
    pts *= g.combo * (trick ? 1.5 * m.trickMult : 1) * (g.maxT > 0 ? m.maxScore : 1) * (1 + m.fireBonus * fires) * g.diff.score * (g.tacoTime > 0 ? 2 : 1) * g.tw.score * (q === 'max' ? g.tw.maxPay : 1); // TWIST! (MAX-044)
    if (MAX.memeEvents) MAX.memeEvents.served(g, chef);
    if (g.twist && MAX.twists) { const say = MAX.twists.served(g, q); if (say) MAX.emit('twist', { what: 'pay', id: g.twist.id, text: say, x: who.boss ? x : who.x, y: 150 }); }
    if (who.special && MAX.regulars) pts *= MAX.regulars.serve(g, who, { q, trick: !!trick, allMax }); // the regulars' quirks (MAX-042)
    if (allMax) pts *= 1.5; if (dared) pts *= 3; const seconds = plate.parts.some((f) => f.dared); if (seconds) pts *= 2; // Encora's ONE MORE SECOND, taken (MAX-089)
    pts = Math.round(pts / 5) * 5; g.score += pts;
    if (g.twx && g.twx.on && MAX.judge && !who.boss) MAX.judge.served(g, q, pts, who.x); // the Tasteburst Judge may taste it (MAX-044)
    const s = g.stats; s.served++; s['dish_' + q]++; if (trick) s.tricks++; if (allMax) s.allMax++; s.bestCombo = Math.max(s.bestCombo, g.streak); if (chef) s.byChef[chef.id]++;
    if (m.serveTime) for (const c of g.customers) if (c !== who && c.state === 'wait') c.patienceLeft = Math.min(c.maxPatience, c.patienceLeft + m.serveTime);
    MAX.emit('serve', { x: who.boss ? x : who.x, y: who.boss ? y : y - 30, q, burnt: !!burnt, uid: who.uid, score: pts, combo: g.combo, streak: g.streak, trick: !!trick, recipe: plate.dish, id: chef ? chef.id : -1, boss: !!who.boss, allMax, dare: !!who.dare, dared: !!dared, seconds });
    if (dared) s.dares++;
    MAX.emit('combo', { n: g.streak, mult: g.combo });
    addMeter({ good: 0.12, perfect: 0.19, max: 0.28 }[q] + (trick ? 0.08 : 0));
    who.dishQ = q;
    if (g.dishGoal) g.dishes.push({ q, burnt: !!burnt, recipe: plate.dish }); // STORY's three plates (MAX-144)
    if (who.boss) { g.customers.splice(g.customers.indexOf(who), 1); MAX.bossSim.hit(g, rec, q, trick, burnt); }
    else { who.state = 'eat'; who.eatT = 0; who.mood = 1; }
    if (g.dishGoal && !who.boss && g.dishes.length >= g.dishGoal && !g.goalEnd) g.goalEnd = GOAL_BEAT; // the shift ends a beat after its last dish
    return true;
  }

  // ---- Chefs --------------------------------------------------------------------------------------
  const newChef = (id, x, y, cook) => ({
    id, cook, x, y, vx: 0, vy: 0, fx: 0, fy: 1, dir: 'down', walk: 0, moving: false, item: null, get carry() { return this.item; },
    target: null, targetOk: false, loose: null, actTarget: null, stun: 0, dashT: 0, dashCd: 0, dashing: false, chopT: 0, chopCd: 0, chopping: false,
    charging: false, chargeT: 0, charge: 0, aim: null, buf: 0, used: false, undo: null, spray: 0, stomp: 0, sad: 0, singe: 0, stepAcc: 0, prev: { grab: false, action: false, dash: false, max: false }, offBeat: -9,
  });
  const rectGap = (st, x, y) => hyp(Math.max(Math.abs(x - st.x) - T / 2, 0), Math.max(Math.abs(y - st.y) - T / 2, 0));

  function findTarget(ch) {
    const reach = 34 * g.mods.reach, px = ch.x + ch.fx * 46, py = ch.y + ch.fy * 46; let best = null, bs = 1e9, ok = false;
    ch.actTarget = null; let as = 1e9;
    const c0 = Math.floor((ch.x - OX) / T), r0 = Math.floor((ch.y - OY) / T);
    for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) {
      const st = at(c, r); if (!st || st.type === 'belt' || hooked(st)) continue;
      const gap = rectGap(st, px, py); if (gap > reach || rectGap(st, ch.x, ch.y) > 52 * g.mods.reach * (g.dishGoal ? REACH_STORY : 1)) continue;
      const usable = ch.item ? !!accepts(st, ch.item) : canTake(st), chop = st.type === 'board' && st.fire <= 0 && choppable(st.item);
      const s = gap + hyp(px - st.x, py - st.y) * 0.45 - (usable ? 24 : 0) - (st === ch.target ? 7 : 0);
      if (s < bs) { bs = s; best = st; ok = usable; }
      if ((chop || st.fire > 0) && s < as) { as = s; ch.actTarget = st; }
    }
    ch.loose = null;
    if (!ch.item) {
      let ls = ok ? bs + 10 : 60;
      for (const l of g.items) { if (l.fly) continue; const d = Math.min(hyp(l.x - px, l.y - py), hyp(l.x - ch.x, l.y - ch.y)); if (d < 54 * g.mods.reach && d < ls) { ls = d; ch.loose = l; } }
    }
    if (best) { ch.target = best; ch.targetOk = ok; ch.lost = 0; }
    else if (ch.target && (ch.lost = (ch.lost || 0) + STEP) > 0.1) { ch.target = null; ch.targetOk = false; } // coyote reach
    else if (ch.target) ch.targetOk = ch.item ? !!accepts(ch.target, ch.item) : canTake(ch.target);
  }

  function tryTake(ch) {
    if (ch.loose) {
      const l = ch.loose; g.items.splice(g.items.indexOf(l), 1); ch.item = l.item; ch.loose = null;
      MAX.emit('grab', { x: l.x, y: l.y, id: ch.id, kind: l.item.kind, ing: l.item.ing, from: 'floor' }); return true;
    }
    const st = ch.target && ch.targetOk ? ch.target : g.dishGoal ? beside(ch, (q) => canTake(q)) : null; // STORY: facing away still works (MAX-145)
    if (st) { const it = take(st, ch); if (it) { ch.item = it; return true; } }
    return false;
  }
  /** STORY (MAX-145): a station right beside the chef, in any direction, that ok(station) likes; the nearest. */
  function beside(ch, ok) {
    let best = null, bd = 52 * g.mods.reach * REACH_STORY;
    for (const st of g.stations) { if (st.type === 'belt' || hooked(st)) continue; const d = rectGap(st, ch.x, ch.y); if (d < bd && ok(st)) { bd = d; best = st; } }
    return best;
  }
  const USEFUL = { cook: 1, combine: 1, scoop: 1, pull: 1, crate: 1, plateup: 1, serve: 1, merge: 1 }; // never 'put' or 'trash' by accident
  function tryPlace(ch) {
    const st = ch.target && ch.targetOk ? ch.target : g.dishGoal ? beside(ch, (q) => USEFUL[accepts(q, ch.item)] && (accepts(q, ch.item) !== 'serve' || wants(ch.item.dish))) : null; if (!st) return false;
    const item = ch.item, res = place(st, item, ch, false); if (!res) return false;
    ch.item = res.hand;
    if (!res.hand && st.item === item && (st.type === 'counter' || st.type === 'board')) ch.undo = { st, item };
    return true;
  }
  /** The tap found no home: say why, or put it on the floor. */
  function setDown(ch) { if (ch.target && (ch.deny || !ch.targetOk)) deny(ch); else dropItem(ch); }
  /** Running at something that would take what we hold? Then a tap made a little early should wait for it. */
  function placeAhead(ch) { for (let d = 60; d <= 130; d += 14) { const st = stationAt(ch.x + ch.fx * d, ch.y + ch.fy * d); if (st && st.type !== 'belt') return !!accepts(st, ch.item); } return false; }
  function deny(ch) {
    const st = ch.target, it = ch.item, x = st.x, y = st.y - 66; let t = 'NO ROOM';
    if (st.fire > 0) t = 'FIRE!';
    else if (st.cat) t = 'THE CAT IS SITTING THERE';
    else if (it.kind === 'ext') t = 'HOLD ACTION TO SPRAY';
    else if (st.type === 'pass') t = it.kind === 'plate' ? (it.parts.length ? 'NOT FINISHED YET' : 'PLATE SOME FOOD') : 'PLATE IT FIRST';
    else if (it.kind === 'food' && (st.type === 'plates' || (st.item && st.item.kind === 'plate'))) t = needText(it);
    else if (it.kind === 'plate' && COOKERS[st.type] && st.item && st.item.p < 1) t = 'STILL COOKING';
    else if (COOKERS[st.type] && !st.item) t = it.kind === 'plate' ? 'NO PLATES IN THERE' : needText(it);
    say(t, x, y, '#ffd9d9'); MAX.emit('deny', { x, y: st.y, id: ch.id, text: t });
  }
  /** Nearest walkable point to x,y, searching back toward fromx,fromy. */
  function freeSpot(x, y, fx, fy) {
    for (let k = 0; k <= 10; k++) {
      const px = x + ((fx - x) * k) / 10, py = y + ((fy - y) * k) / 10;
      if (!isSolid(Math.floor((px - OX) / T), Math.floor((py - OY) / T))) return { x: px, y: py };
    }
    return { x: fx, y: fy };
  }
  function toFloor(item, x, y, vx, vy) {
    const l = { uid: uid++, item, x, y, z: 0, vx: vx || 0, vy: vy || 0, fly: null, age: 0, spin: rnd() * 0.6 - 0.3 }; g.items.push(l);
    if (g.items.length > 40) { const i = g.items.findIndex((q) => !q.fly && q.item.kind === 'food'); if (i >= 0) g.items.splice(i, 1); }
    return l;
  }
  function dropItem(ch) {
    for (const o of g.chefs) if (o !== ch && !o.item && !o.stun && hyp(o.x - ch.x - ch.fx * 40, o.y - ch.y - ch.fy * 40) < 62) { // hand over
      o.item = ch.item; ch.item = null; MAX.emit('catch', { x: o.x, y: o.y, id: o.id, hand: true }); return;
    }
    const p = freeSpot(ch.x + ch.fx * 46, ch.y + ch.fy * 40, ch.x, ch.y);
    toFloor(ch.item, p.x, p.y, ch.vx * 0.3, ch.vy * 0.3); ch.item = null; MAX.emit('drop', { x: p.x, y: p.y, id: ch.id, station: 'floor' });
  }
  const FLY_OK = { put: 1, cook: 1, combine: 1, merge: 1, scoop: 1, trash: 1, serve: 1 };
  const wants = (dish) => g.customers.some((c) => c.recipe === dish && (c.state === 'wait' || c.state === 'enter'));
  function flyOk(st, item) {
    const k = accepts(st, item); if (!k || !FLY_OK[k]) return false;
    return k !== 'serve' || wants(item.dish);
  }
  function throwRange(charge) { return (170 + charge * 420) * g.mods.throwRange * (g.worldId === 'orbit' ? 1.35 : 1) * g.tw.throw; }
  function aimAt(ch) {
    const rng = throwRange(ch.charge), x = clamp(ch.x + ch.fx * rng, OX + 40, OX + 1240), y = clamp(ch.y + ch.fy * rng, OY + 40, OY + 600);
    const assist = 74 + g.mods.magnet; let lock = null, bs = 1e9, who = null;
    const consider = (cx, cy, bonus, st, o) => {
      const d = hyp(cx - x, cy - y), dx = cx - ch.x, dy = cy - ch.y, l = hyp(dx, dy) || 1, dot = (dx * ch.fx + dy * ch.fy) / l;
      if (d > assist * (o ? 1.4 : 1) || dot < 0.86 || l < 60) return; const s = d - bonus; if (s < bs) { bs = s; lock = st; who = o; }
    };
    for (const st of g.stations) if (st !== ch.target && flyOk(st, ch.item)) { const k = accepts(st, ch.item); consider(st.x, st.y, k === 'serve' ? 60 : k === 'cook' || k === 'combine' ? 40 : k === 'trash' ? (ch.item.burnt ? 50 : -40) : 0, st, null); }
    for (const o of g.chefs) if (o !== ch && !o.item) consider(o.x, o.y, 50, null, o);
    ch.aim = lock ? { x: lock.x, y: lock.y, lock } : who ? { x: who.x, y: who.y, lock: who } : { x, y, lock: null };
  }
  function throwItem(ch) {
    aimAt(ch); const a = ch.aim, it = ch.item; ch.item = null; launch(it, ch.x + ch.fx * 14, ch.y + ch.fy * 10, a.x, a.y, ch, a.lock && a.lock.type ? a.lock : null);
    ch.vx -= ch.fx * 90; ch.vy -= ch.fy * 90; g.stats.throws++;
    MAX.emit('throw', { x: ch.x, y: ch.y, tx: a.x, ty: a.y, id: ch.id, kind: it.kind });
  }
  function launch(item, x, y, tx, ty, by, lock) {
    const d = hyp(tx - x, ty - y), slow = g.worldId === 'orbit' ? 1.45 : 1;
    const l = { uid: uid++, item, x, y, z: 50, vx: 0, vy: 0, age: 0, spin: 0, fly: { x0: x, y0: y, tx, ty, t: 0, T: (0.24 + d / 1050) * slow, h: (40 + d * 0.16) * slow, by, lock } };
    g.items.push(l); return l;
  }
  function land(l) {
    const f = l.fly; l.fly = null; l.x = f.tx; l.y = f.ty; l.z = 0;
    const st = stationAt(l.x, l.y), remove = () => g.items.splice(g.items.indexOf(l), 1);
    if (l.item.kind === 'ext') { // a lobbed extinguisher bursts
      let hit = 0; for (const s of g.stations) if (s.fire > 0 && hyp(s.x - l.x, s.y - l.y) < 150) { putOut(s, f.by); hit++; }
      if (hit) { MAX.emit('extinguish', { x: l.x, y: l.y, done: true }); say('FOAM BOMB!', l.x, l.y - 120, '#bdf0ff'); }
    }
    if (st && st.type !== 'belt') {
      if (FLY_OK[accepts(st, l.item)]) { const res = place(st, l.item, f.by, true); if (res && !res.hand) { remove(); return; } }
      // bounce off to the nearest open floor
      let best = null, bd = 1e9; const c0 = st.col, r0 = st.row;
      for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) if (!isSolid(c, r)) { const bx = OX + c * T + 40, by = OY + r * T + 40, d = hyp(bx - l.x, by - l.y) + hyp(bx - f.x0, by - f.y0) * 0.15; if (d < bd) { bd = d; best = { x: bx, y: by }; } }
      if (!best) { const p = freeSpot(l.x, l.y, f.x0, f.y0); best = { x: OX + Math.floor((p.x - OX) / T) * T + 40, y: OY + Math.floor((p.y - OY) / T) * T + 40 }; } // deep in a solid block (1-1's dining nook): back toward the thrower (MAX-059)
      remove(); launch(l.item, l.x, l.y, best.x + rnd() * 24 - 12, best.y + rnd() * 24 - 12, f.by, null).z = 20; return;
    }
    const sp = g.worldId === 'orbit' ? 150 : 70, d = hyp(f.tx - f.x0, f.ty - f.y0) || 1; l.vx = ((f.tx - f.x0) / d) * sp; l.vy = ((f.ty - f.y0) / d) * sp; l.spin = rnd() * 0.8 - 0.4;
    MAX.emit('drop', { x: l.x, y: l.y, id: f.by ? f.by.id : -1, station: 'floor' });
  }

  function chopHit(ch, st, tapped) {
    const f = st.item, ph = (g.t % BEAT) / BEAT, off = Math.min(ph, 1 - ph) * BEAT;
    const onBeat = tapped && off < 0.085 && g.t - ch.offBeat > BEAT * 0.72; // spamming never lands on the beat
    if (tapped && !onBeat) ch.offBeat = g.t;
    if (onBeat) ch.offBeat = g.t - BEAT * 0.2;
    const crit = onBeat || rnd() < g.mods.chopCrit;
    f.chop += (crit ? 0.36 : 0.1) * g.mods.chopSpeed * MAX.chefK(ch, 'chopSpeed') * (g.maxT > 0 ? 99 : 1); if (crit) { f.crits++; g.stats.crits++; addMeter(0.008); }
    g.stats.chops++; ch.chopT = 1; MAX.emit('chop', { x: st.x, y: st.y, crit, ing: f.ing, id: ch.id });
    if (f.chop >= 1) finishChop(st, ch);
  }
  function finishChop(st, ch) {
    const f = st.item; f.state = 'chopped'; f.chop = 0; if (g.mods.chopMeter) addMeter(g.mods.chopMeter);
    MAX.emit('chopdone', { x: st.x, y: st.y, ing: f.ing, id: ch ? ch.id : -1, crits: f.crits });
  }
  function putOut(st, by) { st.fire = 0; st.fireAge = 0; g.stats.putOut++; MAX.emit('extinguish', { x: st.x, y: st.y, done: true, id: by ? by.id : -1 }); }
  function spray(ch, dt) {
    const held = ch.item && ch.item.kind === 'ext';
    if (held) {
      ch.spray = 1; let any = null;
      for (const st of g.stations) if (st.fire > 0) { const dx = st.x - ch.x, dy = st.y - ch.y, d = hyp(dx, dy); if (d < 70 || (d < 190 && (dx * ch.fx + dy * ch.fy) / d > 0.6)) { st.fire -= 1.5 * g.mods.extSpeed * dt; st.tended = g.t; any = st; if (st.fire <= 0) putOut(st, ch); } }
      ch.sprayFx = (ch.sprayFx || 0) - dt; if (ch.sprayFx <= 0) { ch.sprayFx = 0.1; const p = any || { x: ch.x + ch.fx * 80, y: ch.y + ch.fy * 80 }; MAX.emit('extinguish', { x: p.x, y: p.y, done: false, id: ch.id }); }
      return true;
    }
    const st = ch.actTarget;
    if (st && st.fire > 0 && !ch.item) { // no extinguisher? flap at it with a tea towel
      st.fire -= (g.mods.fireProof ? 1.4 : 0.5) * g.mods.extSpeed * dt; st.tended = g.t; ch.singe = 0.8; ch.stomp += dt; ch.chopT = 0.5 + 0.5 * Math.sin(g.t * 22);
      if (st.fire <= 0) putOut(st, ch); return true;
    }
    return false;
  }

  /**
   * MAX-064: Roller Skates must never make a player worse. They hold their line like a skater on an edge: the part of the glide that
   * is not where you steer, and all of it when you let go or push back, brakes as hard as it takes to stop within the distance plain
   * shoes would need in this kitchen (so the Orbital Bistro's float never grows). Letting go while facing a station in reach stops
   * you on the spot. Pushing off is as in plain shoes; they just go 20% faster.
   * Sets ch.vx/vy itself and returns true.
   */
  function skate(ch, im, ix, iy, top, grip, dt) {
    if (im <= 0.2 && ch.target) { ch.vx = ch.vy = 0; return true; } // snap-stop by the station you face
    const plain = 345 * MAX.chefK(ch, 'speed'), stop = (plain * plain) / (2 * 3900 * grip), brake = () => Math.max(3900 * grip, (top * top) / (2 * stop)) * dt; // so that even top speed stops within plain shoes' distance
    const shed = (vx, vy) => { const v = hyp(vx, vy), b = brake(); return v <= b ? [0, 0] : [vx * (1 - b / v), vy * (1 - b / v)]; };
    if (im <= 0.2) { [ch.vx, ch.vy] = shed(ch.vx, ch.vy); return true; }
    const ux = ix / im, uy = iy / im, along = ch.vx * ux + ch.vy * uy, [lx, ly] = shed(ch.vx - along * ux, ch.vy - along * uy); // the sideways glide goes
    const want = top * im, a = 3600 * grip * dt, nAlong = along < 0 ? Math.min(0, along + brake()) : along < want ? Math.min(want, along + a) : Math.max(want, along - brake());
    ch.vx = lx + nAlong * ux; ch.vy = ly + nAlong * uy; return true;
  }
  /** How well a chef's shoes hold the floor: x acceleration and braking (the Orbital Bistro is 0.3). The bot brakes ahead by it (MAX-156). */
  const footing = (stunned) => g.mods.grip * (g.worldId === 'orbit' ? 0.3 : 1) * (stunned ? 0.3 : 1) * g.tw.grip;
  function stepChef(ch, inp, dt) {
    const m = g.mods, pv = ch.prev, orbit = g.worldId === 'orbit', pressGrab = inp.grab && !pv.grab, relGrab = !inp.grab && pv.grab, pressAct = inp.action && !pv.action, pressDash = inp.dash && !pv.dash, pressMax = inp.max && !pv.max;
    ch.chopT = Math.max(0, ch.chopT - dt * 7); ch.chopCd -= dt; ch.dashCd -= dt; ch.spray = 0; ch.chopping = false; ch.buf -= dt; ch.singe -= dt; ch.sad = Math.max(0, ch.sad - dt);
    if (pressMax && g.meter >= 1 && g.maxT <= 0 && !g.over) startMax(ch);
    if (pressDash) ch.dashBuf = 0.15; else ch.dashBuf = (ch.dashBuf || 0) - dt;
    let ix = inp.x || 0, iy = inp.y || 0; const il = hyp(ix, iy); if (il > 1) { ix /= il; iy /= il; } const im = Math.min(1, il);
    const stunned = ch.stun > 0;
    if (stunned) { ch.stun -= dt; ix = iy = 0; ch.charging = false; ch.charge = 0; ch.aim = null; }
    if (!stunned && im > 0.2) {
      const tx = ix / (im || 1), ty = iy / (im || 1), k = ch.charging ? 0.2 : 0.45; // aim turns smoothly while winding up
      ch.fx += (tx - ch.fx) * k; ch.fy += (ty - ch.fy) * k; const l = hyp(ch.fx, ch.fy); if (l < 0.05) { ch.fx = tx; ch.fy = ty; } else { ch.fx /= l; ch.fy /= l; }
      const horiz = ch.dir === 'left' || ch.dir === 'right', ax = Math.abs(tx) * (horiz ? 1.25 : 1), ay = Math.abs(ty) * (horiz ? 1 : 1.25);
      ch.dir = ax > ay ? (tx < 0 ? 'left' : 'right') : ty < 0 ? 'up' : 'down';
    }
    // movement: snappy acceleration, quick stop
    if (!stunned && ch.dashBuf > 0 && ch.dashCd <= 0 && !ch.charging) {
      ch.dashBuf = 0; ch.dashT = 0.17; ch.dashCd = 0.6 * m.dashCd * MAX.chefK(ch, 'dashCd') * g.tw.dashCd; const l = im > 0.2 ? im : 1, dx = im > 0.2 ? ix / l : ch.fx, dy = im > 0.2 ? iy / l : ch.fy; ch.dx = dx; ch.dy = dy;
      MAX.emit('dash', { x: ch.x, y: ch.y, id: ch.id });
    }
    const top = 345 * m.speed * MAX.chefK(ch, 'speed') * (g.maxT > 0 ? 1.2 : 1) * (ch.charging && ch.chargeT >= TAP ? 0.28 : 1) * (ch.slow > 0 ? 0.5 : 1) * (MAX.memeEvents ? MAX.memeEvents.speed(g, ch) : 1) * g.tw.speed; ch.slow = Math.max(0, (ch.slow || 0) - dt);
    if (ch.dashT > 0) { ch.dashT -= dt; const v = 880 * m.dashPower * (orbit ? 0.9 : 1); ch.vx = ch.dx * v; ch.vy = ch.dy * v; if (ch.dashT <= 0) { ch.vx = ch.dx * top * 1.15; ch.vy = ch.dy * top * 1.15; } }
    else {
      const grip = footing(stunned), tx = ix * top, ty = iy * top, dx = tx - ch.vx, dy = ty - ch.vy, d = hyp(dx, dy);
      const a = (im > 0.2 && !stunned ? 3600 : 3900) * grip * dt;
      if (m.skates && !stunned) skate(ch, im, ix, iy, top, grip, dt);
      else if (d <= a) { ch.vx = tx; ch.vy = ty; } else { ch.vx += (dx / d) * a; ch.vy += (dy / d) * a; }
    }
    ch.dashing = ch.dashT > 0;
    let mx = ch.vx * dt, my = ch.vy * dt; const under = stationAt(ch.x, ch.y);
    if (under && under.type === 'belt') { const b = BELT[under.dir], v = (105 / Math.max(1, m.grip)) * dt; mx += b[0] * v; my += b[1] * v; }
    const bx = ch.x, by = ch.y; ch.x += mx; ch.y += my; collide(ch);
    if (im > 0.2 && !stunned) cornerAssist(ch, ix, iy, dt);
    const moved = hyp(ch.x - bx, ch.y - by); ch.moving = moved > 0.6 && im > 0.2;
    if (moved < 0.4 * hyp(mx, my)) { ch.vx = clamp((ch.x - bx) / dt, -900, 900); ch.vy = clamp((ch.y - by) / dt, -900, 900); }
    if (ch.moving) { ch.walk += moved * 0.045; ch.stepAcc += moved; if (ch.stepAcc > 74) { ch.stepAcc = 0; MAX.emit('step', { x: ch.x, y: ch.y, id: ch.id }); } }

    if (pressGrab) { ch.buf = BUF; ch.used = false; ch.pend = 0; } // before the stun check: a press just before waking up counts
    if (pressAct) { ch.actBuf = BUF; ch.actArm = true; } else ch.actBuf = (ch.actBuf || 0) - dt;
    findTarget(ch); if (stunned) return;

    // GRAB: instant on press; keep holding to wind up a throw
    if (inp.grab && !ch.used && !ch.charging && ch.buf > 0) {
      if (!ch.item) { if (tryTake(ch)) { ch.used = true; ch.buf = 0; } }
      else if (tryPlace(ch)) { ch.used = true; ch.buf = 0; ch.holdT = 0; }
      else { ch.charging = true; ch.chargeT = 0; ch.deny = !!ch.target; }
    }
    if (ch.undo) { // still holding after setting it on a counter: we meant to throw it
      ch.holdT += dt;
      if (!inp.grab || ch.item || ch.undo.st.item !== ch.undo.item) ch.undo = null;
      else if (ch.holdT > HOLD) { ch.item = ch.undo.item; ch.undo.st.item = null; ch.undo = null; ch.charging = true; ch.chargeT = TAP; ch.deny = false; }
    }
    if (!inp.grab && ch.buf > 0 && !ch.item && !ch.used && tryTake(ch)) { ch.used = true; ch.buf = 0; }
    if (ch.charging) {
      if (!ch.item) ch.charging = false;
      else if (relGrab || !inp.grab) {
        if (ch.chargeT < TAP) { if (!tryPlace(ch)) { if (ch.moving && placeAhead(ch)) ch.pend = BUF; else setDown(ch); } ch.undo = null; } else throwItem(ch);
        ch.used = true; ch.buf = 0; // this press is spent: without this the still-open buffer grabbed the item straight back
        ch.charging = false;
      } else { ch.chargeT += dt; ch.charge = clamp((ch.chargeT - TAP) / (0.6 / m.throwCharge), 0, 1); if (ch.chargeT >= TAP) aimAt(ch); }
    }
    if (ch.pend > 0) { ch.pend -= dt; if (!ch.item) ch.pend = 0; else if (tryPlace(ch)) ch.pend = 0; else if (ch.pend <= 0) setDown(ch); }
    if (!ch.charging) { ch.charge = 0; ch.aim = null; }

    // ACTION: chop or fight fire
    if (!inp.action && ch.actBuf <= 0) ch.actArm = false;
    if (pressAct && !(ch.actTarget && (ch.actTarget.fire > 0 || ch.actTarget.type === 'board')) && !(ch.item && ch.item.kind === 'ext') && ((MAX.memeEvents && MAX.memeEvents.action(g, ch)) || (MAX.regulars && MAX.regulars.action(g, ch)))) { ch.actBuf = 0; ch.actArm = false; } // JUMP TO RECIPE, shoo or feed the cat
    else if ((inp.action || (ch.actBuf > 0 && ch.actArm)) && !(ch.item && ch.item.kind !== 'ext' && !choppable(ch.item))) {
      const st = ch.actTarget;
      if (ch.item && choppable(ch.item)) { const b = ch.target; if (ch.actArm && b && b.type === 'board' && !b.item && ch.targetOk) { place(b, ch.item, ch, false); ch.item = null; ch.actArm = false; findTarget(ch); } }
      else if (!inp.action) { /* a buffered tap only ever places */ }
      else if ((ch.item || (st && st.fire > 0)) && spray(ch, dt)) { /* sprayed */ }
      else if (st && st.type === 'board' && choppable(st.item)) {
        ch.chopping = true; st.chopBy = g.t;
        if (pressAct && ch.chopCd <= 0.1) { ch.chopCd = 0.2; chopHit(ch, st, true); } else if (ch.chopCd <= 0) { ch.chopCd = 0.2; chopHit(ch, st, false); }
      }
    }
    if (ch.singe <= 0 && !m.fireProof && !inp.action && !(ch.item && ch.item.kind === 'ext')) for (const st of g.stations) if (st.fire > 0.75 && rectGap(st, ch.x, ch.y) < CHEF_R + 2) {
      ch.singe = 2.5; const dx = ch.x - st.x, dy = ch.y - st.y, l = hyp(dx, dy) || 1; ch.vx = (dx / l) * 420; ch.vy = (dy / l) * 420; ch.stun = 0.16; say('HOT HOT HOT!', ch.x, ch.y - 110, '#ffb36b'); MAX.emit('singe', { x: ch.x, y: ch.y, id: ch.id }); break;
    }
  }
  const BELT = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };

  function collide(ch) { push(ch, CHEF_R); }
  /** Keep a circle out of solid tiles and inside the kitchen. Returns the last station touched. */
  function push(o, rad) {
    let hit = null;
    for (let k = 0; k < 2; k++) {
      const c0 = Math.floor((o.x - OX) / T), r0 = Math.floor((o.y - OY) / T);
      for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
        if (c < 0 || r < 0 || c >= COLS || r >= ROWS || !isSolid(c, r)) continue;
        const x0 = OX + c * T, y0 = OY + r * T, qx = clamp(o.x, x0, x0 + T), qy = clamp(o.y, y0, y0 + T); let dx = o.x - qx, dy = o.y - qy, d = hyp(dx, dy);
        if (d >= rad) continue; hit = at(c, r);
        if (d > 0.001) { o.x = qx + (dx / d) * rad; o.y = qy + (dy / d) * rad; }
        else { // centre is inside a tile: leave by the nearest open side
          const opts = [[-1, 0, o.x - x0], [1, 0, x0 + T - o.x], [0, -1, o.y - y0], [0, 1, y0 + T - o.y]].filter((q) => !isSolid(c + q[0], r + q[1])).sort((a, b) => a[2] - b[2]);
          const q = opts[0]; if (q) { o.x += q[0] * (q[2] + rad); o.y += q[1] * (q[2] + rad); }
        }
      }
    }
    o.x = clamp(o.x, OX + rad, OX + COLS * T - rad); o.y = clamp(o.y, OY + rad, OY + ROWS * T - 12); return hit;
  }
  /** Pushing straight at the very edge of a station slides you round it. */
  function cornerAssist(ch, ix, iy, dt) {
    const v = 210 * dt, E = CHEF_R + 5, N = ch.targetOk ? 14 : 30, // give way less when pushing at something usable
      c = Math.floor((ch.x - OX) / T), r = Math.floor((ch.y - OY) / T);
    if (Math.abs(ix) > 0.7 && Math.abs(iy) < 0.35) {
      const s = Math.sign(ix), cn = Math.floor((ch.x + s * E - OX) / T); if (cn === c) return; const o = ch.y - OY - r * T;
      if (isSolid(cn, r)) { if (o < N && !isSolid(cn, r - 1) && !isSolid(c, r - 1)) ch.y -= v; else if (o > T - N && !isSolid(cn, r + 1) && !isSolid(c, r + 1)) ch.y += v; }
      else if (o < E && isSolid(cn, r - 1)) ch.y += v; else if (o > T - E && isSolid(cn, r + 1)) ch.y -= v;
    } else if (Math.abs(iy) > 0.7 && Math.abs(ix) < 0.35) {
      const s = Math.sign(iy), rn = Math.floor((ch.y + s * E - OY) / T); if (rn === r) return; const o = ch.x - OX - c * T;
      if (isSolid(c, rn)) { if (o < N && !isSolid(c - 1, rn) && !isSolid(c - 1, r)) ch.x -= v; else if (o > T - N && !isSolid(c + 1, rn) && !isSolid(c + 1, r)) ch.x += v; }
      else if (o < E && isSolid(c - 1, rn)) ch.x += v; else if (o > T - E && isSolid(c + 1, rn)) ch.x -= v;
    }
  }
  function chefPairs() {
    for (let i = 0; i < g.chefs.length; i++) for (let j = i + 1; j < g.chefs.length; j++) {
      const a = g.chefs[i], b = g.chefs[j]; let dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d > 40) continue; if (d < 0.01) { dx = 1; dy = 0; d = 1; }
      const o = (40 - d) * 0.07; dx /= d; dy /= d; // soft: chefs jostle but can always squeeze past each other
      for (const [p, q, s] of [[a, b, 1], [b, a, -1]]) if (p.dashing && g.t - (g.bumpT || -9) > 2.5) { g.bumpT = g.t; // then a grace period, so a corridor never becomes a bumper-car standoff
        p.dashT = 0; q.vx = dx * s * 620; q.vy = dy * s * 620; p.vx *= -0.2; p.vy *= -0.2; MAX.emit('bump', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, id: p.id }); }
      a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o; collide(a); collide(b);
    }
  }
  function stunChef(ch, sec, kx, ky) {
    if (ch.dashing || ch.stun > 0 || g.t - (ch.hitT || -9) < 1.2) return false; // dashing dodges everything
    ch.hitT = g.t; ch.stun = sec * g.mods.stunTime; ch.sad = 1.5; ch.vx = kx || 0; ch.vy = ky || 0;
    if (ch.item && !g.diff.noLose) { const p = freeSpot(ch.x + (rnd() * 80 - 40), ch.y + (rnd() * 60 - 30), ch.x, ch.y); launch(ch.item, ch.x, ch.y, p.x, p.y, null, null); ch.item = null; }
    MAX.emit('stun', { x: ch.x, y: ch.y, id: ch.id }); return true;
  }

  // ---- MAX MODE ------------------------------------------------------------------------------------
  function startMax(ch) { g.maxT = g.maxDur = g.mods.maxTime; g.meter = 0; g.stats.maxModes++; MAX.emit('maxstart', { x: ch.x, y: ch.y, id: ch.id }); }
  function stepMax(dt) {
    const auto = g.diff.story && g.diff.story.autoMax; // STORY: a full meter goes off by itself, a beat after MAX READY
    if (auto && g.maxT <= 0 && g.meter >= 1 && !g.over && g.chefs.length) { if ((g.autoMaxT = (g.autoMaxT || 0) + dt) >= auto) { g.autoMaxT = 0; startMax(g.chefs[0]); } }
    if (g.maxT <= 0) return; g.maxT -= dt * g.tw.clock; g.meter = 0;
    if (g.maxT <= 0) { g.maxT = 0; for (const s of g.stations) if (s.item && COOKERS[s.type] && s.item.p > WIN.max) s.item.p = WIN.max; MAX.emit('maxend', {}); }
  }

  // ---- Cooking and fire ------------------------------------------------------------------------------
  function stage(st, f) {
    const s = f.p >= WIN.burn ? 'burnt' : f.p >= WIN.max ? 'max' : f.p >= WIN.perfect ? 'perfect' : f.p >= 1 ? 'good' : null;
    if (!s || s === st.stage) return;
    if (f.state !== f.done) { if (!f.q) f.state = after(f, f.cooker); f.done = f.state; }
    st.stage = s;
    if (s === 'burnt') { f.burnt = true; f.q = 'good'; g.stats.burnt++; MAX.emit('burnt', { x: st.x, y: st.y, ing: f.ing, dare: !!f.dare }); if (!(f.dare && g.diff.noLose)) ignite(st); } /* a dare lost on chill only chars the food */ else { f.q = s; MAX.emit('cookstage', { stage: s, x: st.x, y: st.y, ing: f.ing }); }
  }
  /** Encora's kitchen dare (MAX-089, decided by src/ui/encora): she dares the player to leave food at MAX until p >= DARE_P, which doubles its dish. on=false calls it off. */
  const DARE_P = 1.7; // above MAX MODE's cap of 1.69, so MAX MODE can never take a dare for you
  function dare(st, on = true) { const f = st && st.item; if (!f || f.kind !== 'food' || f.burnt || !f.cooker || !(f.p >= WIN.max) || g.maxT > 0 && on) return false; f.dare = on ? 1 : 0; return true; }
  function ignite(st) { if (st.fire > 0 || g.dishGoal) return; st.fire = 0.3; st.fireAge = 0; st.spread = 0; g.stats.fires++; MAX.emit('fire', { x: st.x, y: st.y }); } // STORY: nothing ever catches fire (MAX-144)
  function stepStations(dt) {
    const m = g.mods; let burning = 0; for (const s of g.stations) if (s.fire > 0) burning++;
    for (const st of g.stations) {
      if (st.fire > 0) {
        const tended = g.t - (st.tended || -9) < 0.3; st.fireAge += dt; if (!tended) { st.fire = Math.min(1, st.fire + dt * 0.1); st.spread += dt * m.fireSpread * g.diff.fire; } // fighting a fire holds it back
        const it = st.item; if (it && it.kind === 'food' && !it.burnt && st.fireAge > 4) { it.burnt = true; it.q = it.q || 'good'; }
        if (st.spread > 8.5) {
          st.spread = 0; const near = [];
          for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) { const n = at(st.col + c, st.row + r); if (n && n !== st && FLAMMABLE[n.type] && n.fire <= 0) near.push(n); }
          if (near.length && burning < 7) { ignite(pick(near)); burning++; }
        }
        if (st.fireAge > (g.diff.fire ? 26 : 9)) { st.fire = 0; st.fireAge = 0; } // it burns itself out eventually
        continue;
      }
      const f = st.item;
      if (st.type === 'board' && m.autoChop && choppable(f)) { f.chop += m.autoChop * dt; if (f.chop >= 1) finishChop(st, null); }
      const base = COOKERS[st.type]; if (!base) continue;
      st.p = f ? f.p : 0; if (!f || f.burnt) continue;
      const boost = (st.flare > 0 ? 2 : 1), max = g.maxT > 0;
      if (f.p < 1) f.p = Math.min(1, f.p + (dt / base) * (g.dishGoal ? g.diff.story.cook : 1) * m.cookSpeed * m.cookSpeedBy[st.type] * (1 + m.fireHeat * burning) * boost * (max ? 3.5 : 1) * g.tw.cook);
      else {
        const slow = (g.level.calm || 1) * g.diff.win[f.p < WIN.perfect ? 'good' : f.p < WIN.max ? 'perfect' : 'max']; let rate;
        if (f.p < WIN.perfect) rate = (WIN.perfect - 1) / (DWELL.good * m.winGood); else if (f.p < WIN.max) rate = (WIN.max - WIN.perfect) / (DWELL.perfect * m.winPerfect); else rate = (WIN.burn - WIN.max) / (DWELL.max * m.winMax);
        f.p += (rate / slow) * dt * boost * (max && f.p < WIN.max ? 4 : 1) * g.tw.dwell * (f.p >= WIN.max ? g.tw.maxDwell : 1); if (max) f.p = Math.min(f.p, 1.69);
      }
      st.p = f.p; stage(st, f);
    }
  }

  // ---- Loose items -----------------------------------------------------------------------------------
  function stepItems(dt) {
    const orbit = g.worldId === 'orbit', vac = g.mods.magnet;
    for (const l of g.items.slice()) {
      l.age += dt;
      if (l.fly) {
        const f = l.fly; f.t += dt; const k = Math.min(1, f.t / f.T); l.x = f.x0 + (f.tx - f.x0) * k; l.y = f.y0 + (f.ty - f.y0) * k; l.z = 50 * (1 - k) + 4 * f.h * k * (1 - k);
        for (const ch of g.chefs) {
          if (ch.item || ch.stun > 0 || (ch === f.by && (k < 0.6 || f.lock || hyp(ch.x - f.x0, ch.y - f.y0) < 60)) || (f.lock && k < 0.1)) continue;
          if (hyp(ch.x - l.x, ch.y - l.y) < 48 * g.mods.catchRadius * g.tw.catch && l.z < 110) { ch.item = l.item; g.items.splice(g.items.indexOf(l), 1); g.stats.catches++; addMeter(0.02); MAX.emit('catch', { x: ch.x, y: ch.y, id: ch.id }); break; }
        }
        if (k >= 1 && g.items.indexOf(l) >= 0) land(l); continue;
      }
      if (l.item.burnt && l.age > 9) { g.items.splice(g.items.indexOf(l), 1); continue; }
      const under = stationAt(l.x, l.y); let belt = null;
      if (under && under.type === 'belt') { belt = BELT[under.dir]; l.vx = approach(l.vx, belt[0] * 120 + (belt[0] ? 0 : (under.x - l.x) * 4), 900 * dt); l.vy = approach(l.vy, belt[1] * 120 + (belt[1] ? 0 : (under.y - l.y) * 4), 900 * dt); }
      else { const fr = Math.exp(-(orbit ? 0.9 : 5) * dt); l.vx *= fr; l.vy *= fr; }
      if (vac) for (const ch of g.chefs) if (!ch.item) { const d = hyp(ch.x - l.x, ch.y - l.y); if (d < vac && d > 30) { l.vx += ((ch.x - l.x) / d) * 900 * dt; l.vy += ((ch.y - l.y) / d) * 900 * dt; } }
      if (Math.abs(l.vx) + Math.abs(l.vy) < 2) continue;
      const vx = l.vx, vy = l.vy; l.x += vx * dt; l.y += vy * dt; const hit = push(l, 16);
      if (hit) {
        if (belt || g.sliding) { // a belt feeds whatever it runs into
          const c = Math.floor((l.x - OX) / T) + Math.sign(belt ? belt[0] : Math.abs(vx) > Math.abs(vy) ? vx : 0), r = Math.floor((l.y - OY) / T) + Math.sign(belt ? belt[1] : Math.abs(vy) >= Math.abs(vx) ? vy : 0), st = at(c, r), k = st && accepts(st, l.item);
          if (k && FLY_OK[k] && (belt || k !== 'trash') && (k !== 'serve' || wants(l.item.dish))) { const res = place(st, l.item, null, false); if (res) { if (res.hand && !st.item) st.item = res.hand; else if (res.hand) { l.item = res.hand; continue; } g.items.splice(g.items.indexOf(l), 1); continue; } } // what a chef would have picked up stays (MAX-087): a plate that scooped the food sits where the food was
        }
        if (!belt) { if (Math.abs(vx) > Math.abs(vy)) l.vx *= -0.35; else l.vy *= -0.35; }
      }
    }
  }

  // ---- Customers --------------------------------------------------------------------------------------
  const REACH_STORY = 1.25; // STORY (MAX-145): a press from a step away still reaches the station, instead of dropping what you hold
  const STORY_GAP = 2.5, GOAL_BEAT = 0.9; // GOAL_BEAT: the last dish gets its cheer before ALL SERVED! // STORY: the second order comes a moment after the first, and a free spot on the board fills at once
  const SLOTS = 6, slotX = (i) => OX + ((i + 0.5) * COLS * T) / SLOTS;
  const FALLBACK_FOLK = ['a', 'b', 'c', 'd'];
  function unlocked() {
    const st = g.diff.story, k = st && !g.endless && g.level.duration ? st.duration / g.level.duration : 1; // STORY: the menu opens up just as far, in a shorter shift
    const open = g.level.recipes.filter((id, i) => !MAX.RECIPES[id].legendary && (g.endless ? g.wave >= g.level.unlock[i] : g.t >= g.level.unlock[i] * k || (g.dishGoal && g.dishes.length > 0))); // STORY: or once the first dish is out, so a short shift still meets it
    if (!st) return open; const easy = open.filter((id) => MAX.RECIPES[id].tier <= st.tier); return easy.length ? easy : open;
  }
  function nextOrder() {
    const open = unlocked(); let fresh = null; for (const id of open) if (g.menu.indexOf(id) < 0) { g.menu.push(id); g.bag.push(id, id); if (g.t > 1) { MAX.emit('newrecipe', { recipe: id }); if (!fresh || MAX.RECIPES[id].parts.length < MAX.RECIPES[fresh].parts.length) fresh = id; } } // STORY orders the smallest new dish (MAX-145)
    if (fresh && g.dishGoal) { g.bag.splice(g.bag.indexOf(fresh), 1); return fresh; } // STORY: a dish that just joined the menu is the very next order
    if (!g.bag.length) g.bag = open.slice();
    const live = (id) => g.customers.reduce((n, c) => n + (c.recipe === id && c.state !== 'leave' && c.state !== 'angry' && c.state !== 'eat' ? 1 : 0), 0);
    let i = (rnd() * g.bag.length) | 0; for (let k = 0; k < 4 && live(g.bag[i]) > 0; k++) i = (i + 1) % g.bag.length;
    return g.bag.splice(i, 1)[0];
  }
  /** MAX-061: rush in world 1, easing to none by world 5, where patience is already tight (the early levels are generous on purpose). */
  const rushOf = (d) => (d.rush && !g.boss && !g.endless ? d.rush + ((1 - d.rush) * Math.min(4, g.world || 0)) / 4 : 1);
  /**
   * MAX-083: the star goals of this shift. STORY (dishes) and CHILL use the level's goals as they are.
   * MAX: the 2nd and 3rd star ask 3% more per upgrade carried (at most +30%), so a drafted build has to be used. (On COOK the
   * average bot scores no more with upgrades than without, so COOK's goals stay as they are.)
   * MAX: its score counts x1.5, so the 2nd and 3rd star ask x1.5; the 3rd also asks MAX3[world][shift] more: what an expert MAX run in
   * that kitchen really scores (the expert bot's 60th percentile over 20 runs, divided by 1.5x the goal, rounded down; never below 1),
   * so 3 stars on MAX come to fewer than half of an expert's shifts (DESIGN.md). Bosses are won by feeding them: 1. The 1st star never moves.
   */
  const MAX3 = [[2.5, 2.7, 1], [4, 3, 1], [2.6, 1.4, 1], [3.3, 1.5, 1], [1, 1.1, 1]]; // 1-1 re-measured after its tighter map (MAX-059, MAX-098): fewer long throws, so fewer trick bonuses
  function goalsFor(base) {
    if (g.endless || !(g.difficulty === 'cook' || g.difficulty === 'max')) return base;
    const n = (g.upgrades || []).filter((id) => MAX.UPGRADES && MAX.UPGRADES[id]).length, mx = g.difficulty === 'max', up = mx ? 1 + Math.min(0.3, 0.03 * n) : 1;
    return base.map((v, i) => (i === 0 ? v : Math.round((v * up * (mx ? 1.5 : 1) * (mx && i === 2 ? (MAX3[g.world] && MAX3[g.world][g.shift]) || 1 : 1)) / 50) * 50));
  }
  MAX.goalsFor = goalsFor;
  function patienceFor(id) { return MAX.RECIPES[id].time * g.level.patience * (g.players === 1 ? 1.25 : 1) * g.mods.patience * g.diff.patience * rushOf(g.diff) /* MAX-061: COOK and MAX customers in normal shifts mean it */ * (g.endless ? Math.max(0.55, Math.pow(0.965, g.wave - 1)) : 1); }
  /** DOUBLE DARE: from the second kitchen on, some customers pay x3 for an all-MAX plate. */
  const dareOk = (id) => (g.endless || g.world > 0 || g.shift > 0) && MAX.RECIPES[id].parts.some((k) => !/\.(raw|chopped)$/.test(k));
  function spawnCustomer() {
    const used = new Set(g.customers.filter((c) => c.state !== 'leave' && c.state !== 'angry').map((c) => c.slot)), free = []; for (let i = 0; i < SLOTS; i++) if (!used.has(i)) free.push(i);
    if (!free.length) return; const mid = g.passX, slot = free.sort((a, b) => Math.abs(slotX(a) - mid) - Math.abs(slotX(b) - mid))[free.length > 2 && rnd() < 0.35 ? 1 : 0], x = slotX(slot), fromL = slot < SLOTS / 2, folk = (MAX.art && MAX.art.customerIds) || [], p = patienceFor(g.forceOrder || (g.forceOrder = nextOrder())), recipe = g.forceOrder; g.forceOrder = null;
    const here = g.customers.map((c) => c.type), pool = folk.filter((f) => here.indexOf(f) < 0), c = { uid: uid++, type: pick(pool.length ? pool : folk.length ? folk : FALLBACK_FOLK), recipe, slot, x: fromL ? -70 : 1670, y: 254, tx: x, state: 'enter', patience: 1, patienceLeft: p, maxPatience: p, mood: 1, eat: 0, eatT: 0, t: rnd() * 9, walk: 0, boss: false, dare: dareOk(recipe) && rnd() < 0.1 };
    if (MAX.regulars) MAX.regulars.spawn(g, c); // maybe one of the regulars (MAX-042)
    g.customers.push(c); MAX.emit('customer_in', { x, y: 200, recipe: c.recipe || c.order, uid: c.uid, dare: c.dare, special: c.special || null });
  }
  const SIGHS = ['*SIGH* SAME AGAIN, PLEASE', '*SIGH* I LIVE HERE NOW', '*SIGH* NO RUSH. I BROUGHT A BOOK', '*SIGH* MY TUMMY IS SINGING'];
  /** MAX-061: on COOK and MAX a customer at half patience says so, once (the renderer makes them hop). Nothing changes but the warning. */
  const HUFFS = ['TICK TOCK!', 'HELLO? FOOD?', 'ANY DAY NOW...', 'MY STOMACH IS TALKING', 'IS THE CHEF ON BREAK?'];
  function huff(c) { c.huff = 1; say(HUFFS[c.uid % HUFFS.length], c.x, 300, '#ffd28a'); MAX.emit('impatient', { x: c.x, y: 210, uid: c.uid, recipe: c.recipe }); }
  /** MAX-038: ORDERS WAIT, a CHILL switch. Orders never run out (no bars going down, no sighs); the speed tip still counts the time waited (c.waited). */
  const waits = () => g.calm && g.difficulty === 'chill' && !g.endless;
  /** noLose: patience ran out, so they sigh and order the same thing again. Nothing is lost except the speed tip. */
  function reorder(c) {
    c.sighs = (c.sighs || 0) + 1; c.patienceLeft = c.maxPatience; c.patience = c.mood = 1; g.stats.sighs++;
    say(SIGHS[(c.slot + c.sighs) % SIGHS.length], c.x, 250, '#ffe9a8'); MAX.emit('reorder', { x: c.x, y: 210, recipe: c.recipe, uid: c.uid, boss: !!c.boss, n: c.sighs });
  }
  function lose(c) {
    g.stats.lost++; c.state = 'angry'; c.mood = 0; if (c.special && MAX.regulars) MAX.regulars.lost(g, c); MAX.emit('customer_lost', { x: c.x, y: 210, recipe: c.recipe, boss: c.boss }); breakCombo(c.x, 260);
    if (g.endless) { g.lives--; if (g.lives <= 0) endShift(); }
  }
  function stepCustomers(dt) {
    let active = 0; const max = g.maxT > 0;
    for (const c of g.customers.slice()) {
      c.t += dt; const k = c.special && MAX.regulars ? MAX.regulars.step(g, c, dt) : 1; // how fast a regular's patience drains
      if (c.boss) { if (!g.dishGoal && !waits()) c.patienceLeft -= dt * (max ? 0.4 : 1); c.patience = clamp(c.patienceLeft / c.maxPatience, 0, 1); c.mood = c.patience; if (c.patienceLeft <= 0) { if (g.diff.noLose) reorder(c); else { g.customers.splice(g.customers.indexOf(c), 1); MAX.bossSim.missed(g, c); } } continue; }
      if (c.state === 'enter') { c.x = approach(c.x, c.tx, 430 * dt); c.walk += dt * 10; active++; if (c.x === c.tx) c.state = 'wait'; }
      else if (c.state === 'wait') { active++; if (waits()) c.waited = (c.waited || 0) + dt * (max ? 0.4 : 1) * k * (g.hush ? 0 : 1) * g.tw.drain; else if (!g.dishGoal) c.patienceLeft -= dt * (max ? 0.4 : 1) * k * (g.hush ? 0 : 1) * g.tw.drain; c.patience = clamp(c.patienceLeft / c.maxPatience, 0, 1); c.mood = c.patience; if (c.patience < 0.5 && !c.huff && !g.diff.noLose && !c.special) huff(c); if (c.patienceLeft <= 0) { if (g.diff.noLose) reorder(c); else lose(c); } if (g.over) return; } // g.hush: Let It Cook, the room holds its breath
      else if (c.state === 'eat') { c.eatT += dt; c.eat = Math.min(1, c.eatT / 0.25); if (c.eatT > 1.1 && !(c.special && MAX.regulars && MAX.regulars.eaten(g, c))) { c.state = 'leave'; c.eat = 0; } }
      else { const out = c.tx < 800 ? -90 : 1690; c.x = approach(c.x, out, (c.state === 'angry' ? 380 : 300) * dt); c.walk += dt * 10; if (c.x === out) g.customers.splice(g.customers.indexOf(c), 1); }
    }
    if (g.boss) return;
    const L = g.level, solo = g.players === 1, k = g.endless ? 0 : g.t / g.duration, base0 = Math.min(SLOTS, (solo ? L.maxSolo : L.maxDuo) + (g.endless ? Math.floor(g.wave / 4) : 0)), cap = g.diff.story ? Math.min(g.diff.story.orders, base0, g.dishGoal ? g.dishGoal - g.dishes.length : 9) : base0; // STORY: never more orders than the shift still needs
    g.spawnT -= (dt * g.mods.spawnRate * (active === 1 && !g.diff.noLose ? 1.5 : 1) * g.tw.spawn) / g.diff.spawn; // fast cooks are never left idle
    if (active === 0) g.spawnT = Math.min(g.spawnT, 0.6);
    if (g.spawnT <= 0 && active < cap && (g.endless || g.timeLeft > 12)) {
      const base = solo ? L.spawnSolo : L.spawnDuo; g.spawnT = g.dishGoal ? STORY_GAP : g.endless ? Math.max(solo ? 6.5 : 3.6, base * Math.pow(0.94, g.wave - 1)) : base * (1.15 - 0.3 * k);
      spawnCustomer();
    }
  }

  // ---- Shift lifecycle -----------------------------------------------------------------------------------
  MAX.startShift = function (opts) {
    opts = opts || {}; const b = MAX.blankGame(); b.world = opts.world || 0; b.shift = opts.shift || 0; b.players = opts.players === 2 ? 2 : 1; b.endless = !!opts.endless; b.difficulty = DIFFICULTY[opts.difficulty] ? opts.difficulty : 'chill'; b.diff = DIFFICULTY[b.difficulty]; b.bossLosses = opts.bossLosses || 0; b.bossHp = opts.bossHp || 1; b.daily = opts.daily || null; b.calm = !!opts.calm; /* MAX-038: CHILL's ORDERS WAIT, see waits() */ /* TODAY'S SPECIAL (MAX-048): the day's key */ b.upgrades = (opts.upgrades || []).slice();
    for (const id of b.upgrades) { const u = MAX.UPGRADES && MAX.UPGRADES[id]; if (u) { try { u.apply(b.mods); } catch (e) { console.error('[upgrade ' + id + ']', e); } } }
    const lv = MAX.buildLevel(b.world, b.shift, b.endless, b.players); b.level = lv; b.worldId = lv.worldId; b.seed = opts.seed || ((Date.now() ^ (Math.random() * 1e9)) >>> 0); b.rng = makeRng(b.seed);
    for (const k in b) if (k !== 'rng') g[k] = b[k]; g.rng = b.rng; // keep the same object so nobody holds a stale MAX.game
    g.stations = lv.stations; g.grid = lv.grid; { const ps = lv.stations.filter((s) => s.type === 'pass'); g.passX = ps.reduce((a, s) => a + s.x, 0) / (ps.length || 1); } for (const s of g.stations) if (s.type === 'extinguisher') s.item = { uid: uid++, kind: 'ext' };
    const cooks = MAX.cleanChefs(opts.chefs, g.players); g.chefs = lv.spawns.slice(0, g.players).map((p, i) => newChef(i, p.x, p.y, cooks[i]));
    g.duration = g.timeLeft = g.endless ? 30 : (g.diff.story && !lv.boss ? g.diff.story.duration : lv.duration) + g.mods.extraTime; g.stars = goalsFor(lv.stars); g.meter = g.mods.startMeter; g.saves = g.mods.combosave; g.lives = 3; g.wave = g.endless ? 1 : 0;
    g.spawnT = 0.35; g.bag = []; g.forceOrder = null; g.lastWrong = -9; g.sliding = 0; g.bumpT = -9; g.lastTick = -1; g.autoMaxT = 0; g.mode = 'play'; acc = 0; g.served0 = 0;
    g.stats = { served: 0, lost: 0, sighs: 0, wrong: 0, good: 0, perfect: 0, max: 0, dish_good: 0, dish_perfect: 0, dish_max: 0, burnt: 0, fires: 0, putOut: 0, chops: 0, crits: 0, throws: 0, catches: 0, potShots: 0, tricks: 0, dares: 0, allMax: 0, tacos: 0, tacoThrow: 0, bestCombo: 0, maxModes: 0, byChef: [0, 0] };
    g.dishes = []; g.goalEnd = 0; g.dishGoal = g.diff.story && !g.endless ? (lv.boss ? MAX.dishGoal.bossNeed(Math.max(0.05, g.bossHp)) : MAX.dishGoal.N) : 0; // MAX-144
    setCombo(); g.taco = null; g.tacoTime = 0; g.tacoAt = tacoDue(); MAX.gimmicks.init(g); if (MAX.regulars) MAX.regulars.init(g, opts); if (MAX.memeEvents) MAX.memeEvents.init(g); g.twist = null; g.tw = MAX.TWIST_NONE; g.twx = null; if (MAX.twists) MAX.twists.init(g, opts); if (MAX.happenings) MAX.happenings.init(g, opts); if (MAX.countdown) MAX.countdown.init(g, opts); /* MAX NEW YEAR's COUNTDOWN SHIFT (MAX-174) */ /* walk-ins and happenings (MAX-029), after twists: they share its switch */ MAX.emit('shiftstart', { world: g.world, shift: g.shift, worldId: g.worldId, endless: g.endless, name: lv.name, difficulty: g.difficulty }); if (lv.boss) MAX.bossSim.init(g);
    if (g.meter >= 1) MAX.emit('maxready', {});
    return g;
  };
  function endShift() {
    if (g.over) return; if (MAX.countdown) MAX.countdown.end(g); /* the midnight dish's fireworks count for the stars */ g.over = true; let stars = 0; for (const s of g.stars) if (g.score >= s) stars++;
    if (g.dishGoal) stars = g.boss ? (g.boss.hp <= 0 ? Math.max(1, MAX.dishGoal.stars(g.dishes, g.dishes.length)) : 0) : MAX.dishGoal.stars(g.dishes, g.dishGoal); // STORY: stars from how the dishes were cooked
    else if (g.boss) stars = g.boss.hp <= 0 ? Math.max(1, stars) : 0;
    else if (g.diff.noLose) stars = Math.max(1, stars);
    if (g.endless) stars = 0;
    g.mode = 'results'; MAX.emit('shiftend', { stars, score: g.score, stats: g.stats, thresholds: g.stars, boss: g.boss ? g.boss.hp <= 0 : null, endless: g.endless, difficulty: g.difficulty, wave: g.wave, world: g.world, shift: g.shift });
  }
  const noClock = () => !!g.dishGoal || (!!g.boss && !!g.diff.noLose);
  /** MAX-038: switch ORDERS WAIT for the shift being played (it only acts on CHILL). */
  MAX.setCalm = function (v) { if (g) g.calm = !!v; };
  /** Change difficulty during a shift. Only an easier one is taken at once; a harder one waits for the next shift. Returns true when it was applied. */
  MAX.setDifficulty = function (id) {
    const d = DIFFICULTY[id], was = g.diff; if (!d || !was || g.over || EASIEST_FIRST.indexOf(id) >= EASIEST_FIRST.indexOf(g.difficulty)) return false;
    g.difficulty = id; g.diff = d;
    if (d.story && !g.endless && !g.dishGoal) { g.dishGoal = g.boss ? MAX.dishGoal.bossNeed(g.boss.hp) : MAX.dishGoal.N; g.dishes = []; } // the clock stops here; three more dishes
    const k = (d.patience * rushOf(d)) / (was.patience * rushOf(was)); for (const c of g.customers) { c.patienceLeft *= k; c.maxPatience *= k; } g.stars = goalsFor(g.level.stars); // MAX-061/083: an easier mode's patience and goals
    if (g.boss) { g.boss.hpMax *= d.boss / was.boss; g.boss.hpLeft *= d.boss / was.boss; }
    MAX.emit('difficulty', { difficulty: id }); return true;
  };
  function step(dt) {
    const players = MAX.input ? MAX.input.sample(g, dt) : [];
    g.t += dt; stepMax(dt);
    for (const ch of g.chefs) stepChef(ch, players[ch.id] || NO_INPUT, dt);
    for (const ch of g.chefs) { const i = players[ch.id] || NO_INPUT, p = ch.prev; p.grab = !!i.grab; p.action = !!i.action; p.dash = !!i.dash; p.max = !!i.max; }
    if (g.chefs.length > 1) chefPairs();
    stepStations(dt); stepItems(dt); if (MAX.regulars) MAX.regulars.kitchen(g, dt); if (MAX.memeEvents) MAX.memeEvents.step(g, dt); if (MAX.twists) MAX.twists.step(g, dt); if (MAX.happenings) MAX.happenings.step(g, dt); if (MAX.countdown) MAX.countdown.step(g); MAX.gimmicks.step(g, dt); if (g.boss) MAX.bossSim.step(g, dt); if (g.over) return; stepCustomers(dt); if (g.over) return;
    if (g.goalEnd > 0 && (g.goalEnd -= dt) <= 0) { endShift(); return; } // STORY (MAX-144)
    if (!g.dishGoal && !(g.boss && (g.boss.state === 'enter' || g.boss.state === 'defeat'))) g.timeLeft -= dt * g.tw.clock;
    if (noClock()) g.timeLeft = Math.max(g.timeLeft, BOSS_CLOCK);
    const s = Math.ceil(g.timeLeft); if (s !== g.lastTick) { g.lastTick = s; if (s > 0 && s <= 30 && !g.endless) MAX.emit('tick', { left: s }); }
    if (g.timeLeft <= 0) { if (g.endless) { g.wave++; g.timeLeft = g.duration; MAX.emit('wave', { n: g.wave }); } else { g.timeLeft = 0; endShift(); } }
    stepTaco(dt);
  }
  const NO_INPUT = { x: 0, y: 0, grab: false, action: false, dash: false, max: false };
  MAX.step = step;
  /** Advance the game by dt seconds in fixed 1/60 steps. Only runs in mode 'play' and when not frozen. */
  MAX.update = function (dt) {
    acc += dt; let n = 0;
    while (acc >= STEP - 1e-9) { acc -= STEP; if (g.mode !== 'play' || g.frozen) { acc = 0; if (g.frozen && MAX.input.settle) MAX.input.settle(); break; } step(STEP); if (++n > 36000) break; }
  };

  // ---- TACO TIME: once a shift a golden taco wobbles across the kitchen ------------------------------------------
  function tacoDue() { return g.boss || g.level.boss || (!g.endless && g.world === 0 && g.shift === 0) ? Infinity : g.endless ? g.t + 45 + rnd() * 50 : Math.min(g.duration - 23, g.duration * (0.25 + rnd() * 0.5)); }
  function stepTaco(dt) {
    if (g.tacoTime > 0) { g.tacoTime = Math.max(0, g.tacoTime - dt * g.tw.clock); if (g.tacoTime <= 0) MAX.emit('taco_end', {}); }
    const q = g.taco;
    if (!q) {
      if (g.t < g.tacoAt) return; const s = rnd() < 0.5 ? 1 : -1, mid = 480 + rnd() * 180;
      g.taco = { x: s > 0 ? 100 : 1500, y: mid, life: 1, t: 0, dir: s, mid, ph: rnd() * TAU }; g.tacoAt = Infinity; MAX.emit('taco_in', { x: g.taco.x, y: mid }); return;
    }
    q.t += dt; q.life = 1 - q.t / 7; q.x = q.dir > 0 ? 100 + 200 * q.t : 1500 - 200 * q.t; q.y = clamp(q.mid + Math.sin(q.t * 1.9 + q.ph) * 130 + Math.sin(q.t * 5.3) * 22, 370, 830);
    let who = g.chefs.find((c) => c.stun <= 0 && hyp(c.x - q.x, c.y - 45 - q.y) < 78), hit = !!who;
    for (const l of g.items) if (!hit && l.fly && hyp(l.x - q.x, l.y - l.z * 0.5 - q.y) < 74) { hit = true; who = l.fly.by; g.stats.tacoThrow++; }
    const heist = (who && MAX.CHEFS[who.cook] && MAX.CHEFS[who.cook].heist) || 0;
    if (hit) { g.taco = null; g.tacoTime = 10 + heist; g.stats.tacos++; if (g.endless) g.tacoAt = tacoDue(); MAX.emit('taco_catch', { x: q.x, y: q.y }); if (heist) MAX.emit('perk', { kind: 'heist', x: q.x, y: q.y, id: who.id, cook: who.cook, add: heist }); } else if (q.life <= 0) { g.taco = null; if (g.endless) g.tacoAt = tacoDue(); MAX.emit('taco_miss', { x: q.x, y: q.y }); }
  }

  /** Change who the players cook as, now (the chef picker in the pause menu). Returns true when anything changed. */
  MAX.setChefs = function (list) { const cooks = MAX.cleanChefs(list, g.chefs.length); let n = 0; g.chefs.forEach((ch, i) => { if (ch.cook !== cooks[i]) { ch.cook = cooks[i]; n++; MAX.emit('chefswap', { x: ch.x, y: ch.y, id: ch.id, cook: ch.cook }); } }); return n > 0; };
  MAX.DIFFICULTY = DIFFICULTY;
  MAX.sim = { footing, dare, DARE_P, T, OX, OY, COLS, ROWS, COOKERS, WIN, BEAT, at, stationAt, isSolid, accepts, canTake, choppable, boardBusy, cookable, key, newFood, newPlate, addToPlate, after, VERB, stunChef, launch, toFloor, freeSpot, ignite, addMeter, breakCombo, endShift, patienceFor, nextOrder, noClock, push, say, slotX, rectGap, beatPhase: () => (g.t % BEAT) / BEAT, uid: () => uid++, clamp, approach };
})();
