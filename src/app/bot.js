// A competent chef that plays only through MAX.input.override. Used for attract mode, ?bot=1 and tools/playtest.mjs. Owner: Agent 7.
// MAX.sim.plan decides WHAT to do next; this file does the legwork: path-finding, facing, button timing, dodging.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const blank = () => ({ x: 0, y: 0, grab: false, action: false, dash: false, max: false });
  let brains = [], lastGame = -1;
  const bot = (MAX.bot = {
    active: false,
    skill: null,
    /** greed: p at which food is pulled (1 good, 1.35 perfect, 1.6 max). rhythm: share of chops on the beat. react: seconds between decisions.
     *  dodge: how early telegraphs are noticed. pause: hesitation after each job. slip: chance per job of a mistake (walks off, or presses early). */
    PROFILES: {
      novice: { greed: 1.04, rhythm: 0.1, react: 0.5, dash: false, dodge: 0.35, overlap: false, pause: [0.25, 0.9], slip: 0.08, throws: false, maxWait: 4 },
      average: { greed: 1.42, rhythm: 0.6, react: 0.12, dash: true, dodge: 0.8, overlap: true, pause: null, slip: 0, throws: false, maxWait: 0 },
      expert: { greed: 1.62, rhythm: 0.92, react: 0.05, dash: true, dodge: 1, overlap: true, pause: null, slip: 0, throws: true, maxWait: 0, bossGreed: 1.5, maxNeed: 2 },
    },
    start(o) { if (typeof o === 'string') o = { name: o }; const n = (o && o.name) || 'average'; bot.skill = Object.assign({ name: n }, bot.PROFILES[n] || bot.PROFILES.average, o || {}); if (o && o.greed) bot.skill.bossGreed = 0; /* an explicit greed means exactly that greed */ bot.active = true; brains = []; MAX.input.override = drive; },
    stop() { bot.active = false; if (MAX.input.override === drive) MAX.input.override = null; },
    stuck: 0, get debug() { return brains; }, route: (...a) => route(...a), // touch play walks with the same path-finding (MAX-076)
  });
  const brain = () => ({ idle: 0, full: 0, toss: 0, tossT: null, out: blank(), plan: null, think: 0, hold: 0, cool: 0, still: 0, lx: 0, ly: 0, wander: 0, wx: 0, wy: 0, dash: 0 });

  /** First step of the shortest walk from chef to any tile beside the goal tile (or onto it, for floor items). path: the cells from that first step to the end. */
  function route(ch, gc, gr, onto, avoid) {
    const S = MAX.sim, C = S.COLS, R = S.ROWS, c0 = Math.max(0, Math.min(C - 1, Math.floor((ch.x - S.OX) / S.T))), r0 = Math.max(0, Math.min(R - 1, Math.floor((ch.y - S.OY) / S.T)));
    const goal = (c, r) => (onto ? c === gc && r === gr : Math.abs(c - gc) + Math.abs(r - gr) === 1), from = new Int16Array(C * R).fill(-1), q = [r0 * C + c0]; from[q[0]] = q[0];
    for (let i = 0; i < q.length; i++) {
      const c = q[i] % C, r = (q[i] / C) | 0;
      if (goal(c, r)) { let n = q[i]; const path = [n]; while (from[n] !== q[0] && n !== q[0]) path.unshift((n = from[n])); return { here: q[i] === q[0], c: n % C, r: (n / C) | 0, end: q[i], len: i, path }; }
      for (const d of DIRS) { const a = c + d[0], b = r + d[1], k = b * C + a; if (a < 0 || b < 0 || a >= C || b >= R || from[k] >= 0 || k === avoid || S.isSolid(a, b)) continue; from[k] = q[i]; q.push(k); }
    }
    return null;
  }
  /** Momentum (MAX-156). On a low-grip floor (the Orbital Bistro, SOMEBODY MOPPED) a chef at full speed slides most of a tile, so the bot
   *  brakes ahead the way a person does. Returns dec, the braking the bot counts on (a little under what the floor gives), or 0 on a floor
   *  that grips (footing 0.6 and up: every kitchen but the Orbital Bistro, and every grip upgrade only adds), where the bot walks as it always has. */
  function slippery() {
    if (bot.skill.momentum === false) return 0; // playtest --no-momentum: the old bot, for A/B
    const grip = MAX.sim.footing(false); return grip < 0.6 ? 3600 * grip * 0.8 : 0;
  }
  /** Throttle (0..1) that leaves dist px to stop in, moving at v px/s towards it. */
  const throttle = (dist, v, dec, top) => (dist <= 0 || (v > 0 && v * v > 2 * dec * dist) ? 0 : Math.min(1, Math.max(0.35, Math.sqrt(2 * dec * Math.max(0, dist)) / top)));
  /** Is x,y inside a hazard that is live or about to be? */
  function unsafe(g, x, y, pad) {
    for (const h of g.hazards || []) {
      if (h.puddle || h.shape === 'all' || h.shape === 'ring') continue; if (h.phase === 'warn' && h.warn - h.t > bot.skill.dodge) continue;
      if (h.shape === 'circle' ? Math.hypot(x - h.x, (y - h.y) * 1.15) < h.r + pad : Math.abs(h.axis === 'row' ? y - h.y : x - h.x) < h.w + pad) return true;
    }
    return false;
  }
  /** Where to run, or null when standing safely. */
  function dodge(g, ch) {
    const S = MAX.sim; if (!unsafe(g, ch.x, ch.y, 18)) return null; let best = null, bd = 1e9;
    for (let i = 0; i < 16; i++) for (let l = 50; l <= 250; l += 50) {
      const a = (i / 16) * 6.283, x = ch.x + Math.cos(a) * l, y = ch.y + Math.sin(a) * l; if (S.isSolid(Math.floor((x - S.OX) / S.T), Math.floor((y - S.OY) / S.T))) break;
      if (l < bd && !unsafe(g, x, y, 24)) { bd = l; best = { x: Math.cos(a), y: Math.sin(a) }; }
    }
    return best;
  }
  const ringNear = (g, ch) => (g.hazards || []).some((h) => h.shape === 'ring' && h.phase === 'live' && Math.hypot(ch.x - h.x, ch.y - h.y) - h.r < 62 && Math.hypot(ch.x - h.x, ch.y - h.y) > h.r);
  const GOOD_RATE = 0.0875; // p per second while food sits at GOOD
  const secsTo = (s, greed) => (s.item.p < 1 ? (1 - s.item.p) * MAX.sim.COOKERS[s.type] + (greed - 1) / GOOD_RATE : (greed - s.item.p) / GOOD_RATE);
  /** The planner handles one order; overlap a second one while the first is still on the stove, and never let food burn. */
  function decide(ch, g, greed) {
    const S = MAX.sim, it = ch.item, first = S.plan(ch, greed), pots = g.stations.filter((s) => S.COOKERS[s.type] && s.item && s.item.cooker && !s.item.burnt && !(s.fire > 0));
    const fires = g.stations.filter((s) => s.fire > 0);
    if (fires.length && !it) { // bare hands barely outpace a grown fire, so fetch the extinguisher for anything serious
      const helper = g.chefs.some((c) => c !== ch && c.item && c.item.kind === 'ext'), ext = g.stations.find((s) => s.item && s.item.kind === 'ext') || null, lying = g.items.find((l) => !l.fly && l.item.kind === 'ext');
      if (!helper && (fires.length > 1 || fires[0].fire > 0.6)) { if (ext) return { st: ext, act: 'grab', text: 'EXTINGUISHER' }; if (lying) return { loose: lying, act: 'grab', text: 'EXTINGUISHER' }; }
    }
    const mine = (o) => g.chefs.every((c) => c === ch || !c.rescue || c.rescue !== o); ch.rescue = null;
    const hot = pots.filter((s) => s.item.p >= Math.max(1.5, greed + 0.04) && mine(s)).sort((a, b) => b.item.p - a.item.p)[0];
    if (hot && g.maxT <= 0 && !it) { ch.rescue = hot; return { st: hot, act: 'grab', text: 'RESCUE' }; } // only empty-handed: a plate would be spoiled
    if (slippery() && g.maxT <= 0 && (!it || (it.kind === 'food' && !it.burnt))) { // MAX-156: on a slippery floor the walk back takes longer than the food waits
      const top = 345 * g.mods.speed * MAX.chefK(ch, 'speed'), late = (s) => (S.WIN.burn - s.item.p) / GOOD_RATE < Math.hypot(s.x - ch.x, s.y - ch.y) / (top * 0.5) + 1.5;
      const near = pots.filter((s) => s.item.p >= 1 && mine(s) && late(s)).sort((a, b) => b.item.p - a.item.p)[0];
      if (near && !it) { ch.rescue = near; return { st: near, act: 'grab', text: 'RESCUE' }; }
      if (near && !(first && first.st && first.st === near)) { let best = null, bd = 1e9; for (const s of g.stations) if (s.type === 'counter' && !s.item && !(s.fire > 0)) { const d = Math.hypot(s.x - ch.x, s.y - ch.y); if (d < bd) { bd = d; best = s; } } if (best) return { st: best, act: 'grab', text: 'PARK' }; }
    }
    if (!first || first.act === 'serve' || first.text === 'PUT IT OUT' || first.text === 'HOLD ACTION' || first.text === 'PUT IT BACK' || first.text === 'PULL IT!' || first.text === 'CHOP! CHOP!') return first;
    if (!bot.skill.overlap) return first;
    const order = g.customers.find((c) => c.uid === ch.goal); if (!order || (it && it.burnt)) return first;
    const parts = MAX.RECIPES[order.recipe].parts, left = pots.filter((s) => parts.some((q) => q.indexOf(s.item.ing + '.') === 0 && q.slice(-s.type.length) === s.type)).map((s) => secsTo(s, greed));
    if (!left.length || Math.min(...left) < 2.2 || !/WAIT|PLATE|SET IT DOWN/.test(first.text) || (it && first.text === 'ADD TO PLATE') || (it && first.text === 'PLATE IT')) return first;
    // Asking as a stand-in chef makes the planner skip the order this chef already claimed.
    const ghost = Object.create(ch), plated = it && it.kind === 'plate'; if (plated) Object.defineProperty(ghost, 'item', { value: null });
    const second = S.plan(ghost, greed); if (!second || !ghost.goal || ghost.goal === ch.goal || second.act === 'wait' || second.act === 'serve') return first;
    if (!plated) return /^GRAB (A|THE) PLATE/.test(second.text) ? first : second;
    if (Math.min(...left) < 4 || /PLATE|DISH|PULL|DOWN/.test(second.text)) return first; // not worth putting the plate down
    let best = null, bd = 1e9; for (const s of g.stations) if (s.type === 'counter' && !s.item && !(s.fire > 0)) { const d = Math.hypot(s.x - ch.x, s.y - ch.y); if (d < bd) { bd = d; best = s; } }
    return best ? { st: best, act: 'grab', text: 'PARK' } : first;
  }
  function drive(p, g, dt) {
    if (g.t < lastGame) brains = []; lastGame = g.t;
    g.chefs.forEach((ch, i) => { const b = brains[i] || (brains[i] = brain()); p[i] = think(b, ch, g, dt); });
    return p;
  }
  /** Human pauses between jobs, and now and then a wrong turn. */
  function rest(b, g, k) {
    if (!k.pause) return; b.idle = k.pause[0] + g.rng() * (k.pause[1] - k.pause[0]);
    if (g.rng() < k.slip) { b.slip = true; b.idle = 1 + g.rng() * 0.8; const a = g.rng() * 6.28; b.wx = Math.cos(a); b.wy = Math.sin(a); }
  }
  /** Expert only: lob what we carry when the target is in a clear line. Hold GRAB to charge, release once the aim locks on. Returns true while busy. */
  function toss(b, ch, g, o, pl, t, dt) {
    const S = MAX.sim, it = ch.item; if (!it || it.kind === 'ext' || !pl.st) { b.toss = 0; return false; }
    const dx = t.x - ch.x, dy = t.y - ch.y, d = Math.hypot(dx, dy), kind = S.accepts(t, it);
    if (!b.toss) {
      // On a slippery floor, count from where the slide ends: a chef that slides into reach while winding up loses the lock (the sim never
      // throws at the station in front of you) and the throw goes astray (MAX-156).
      const dec = slippery(), near = dec ? d - Math.max(0, (ch.vx * dx + ch.vy * dy) / d) ** 2 / (2 * dec) : d;
      if (!(kind === 'cook' || kind === 'serve' || (kind === 'put' && t.type === 'board') || (it.kind === 'food' && kind === 'combine')) || near < 190 || d > 560 * g.mods.throwRange || ch.targetOk || b.cool > 0 || g.hazards.length) return false;
      b.toss = 0.001;
    }
    const lean = slippery() ? 0.21 : 1; // on a slippery floor: just enough to keep facing the target, so the chef brakes while winding up
    b.toss += dt; o.x = (dx / d) * lean; o.y = (dy / d) * lean; b.still = 0;
    if (b.toss > 1.1 || !kind) { b.toss = 0; b.cool = 0.8; return false; } // releasing with no lock just drops it at our feet
    o.grab = !(ch.aim && ch.aim.lock === t && ch.chargeT >= 0.2); /* under 0.19 s of holding, the sim treats a release as a drop at the feet, not a throw */ if (!o.grab) { b.toss = 0; b.cool = 0.25; b.think = 0.05; b.plan = null; } return true;
  }
  function think(b, ch, g, dt) {
    const o = b.out, S = MAX.sim, k = bot.skill; o.x = o.y = 0; o.action = o.dash = o.max = false; const wasGrab = o.grab; o.grab = false;
    if (ch.stun > 0) return o;
    if (g.meter >= 1 && g.maxT <= 0 && g.customers.length >= (k.maxNeed || 1)) { if ((b.full += dt) > k.maxWait) o.max = true; } else b.full = 0;
    if (b.idle > 0) { b.idle -= dt; b.still = 0; const d = dodge(g, ch); if (d) { o.x = d.x; o.y = d.y; } else if (b.slip) { o.x = b.wx * 0.8; o.y = b.wy * 0.8; } return o; }
    b.slip = false;
    b.cool -= dt; b.dash -= dt;
    // Unstick: same spot with somewhere to go for a while means jammed on something; shuffle away.
    const moved = Math.hypot(ch.x - b.lx, ch.y - b.ly); if (moved > 6) { b.lx = ch.x; b.ly = ch.y; b.still = 0; } else b.still += dt;
    if (b.wander > 0) { b.wander -= dt; o.x = b.wx; o.y = b.wy; return o; }
    if ((b.think -= dt) <= 0) { b.think = k.react; b.plan = decide(ch, g, g.boss && k.bossGreed ? k.bossGreed : k.greed); /* experts take the safe pull while a boss is throwing things */ }
    const pl = b.plan; if (!pl) { b.still = 0; const d0 = dodge(g, ch); if (d0) { o.x = d0.x; o.y = d0.y; } return o; }
    const busy = pl.act === 'action' || pl.act === 'wait'; if (busy && b.still > 1 && pl.act === 'wait') b.still = 0;
    if (b.still > (busy ? 12 : 2.2)) { bot.stuck++; b.still = 0; b.wander = 0.45; const a = g.rng() * 6.28; b.wx = Math.cos(a); b.wy = Math.sin(a); return o; }
    if (k.dash && b.dash <= 0 && ringNear(g, ch)) { o.dash = true; b.dash = 0.7; return o; }
    const d = dodge(g, ch); if (d) { o.x = d.x; o.y = d.y; if (k.dash && b.dash <= 0) { o.dash = true; b.dash = 0.9; } return o; }

    const t = pl.st || pl.loose, tc = pl.st ? pl.st.col : Math.floor((t.x - S.OX) / S.T), tr = pl.st ? pl.st.row : Math.floor((t.y - S.OY) / S.T), onto = !!pl.loose, mate = g.chefs.find((c) => c.id < ch.id && /* only the higher id steps aside */ Math.hypot(c.x - ch.x, c.y - ch.y) < 170), block = mate ? Math.floor((mate.y - S.OY) / S.T) * S.COLS + Math.floor((mate.x - S.OX) / S.T) : -1, rt = (mate && route(ch, tc, tr, onto, block)) || route(ch, tc, tr, onto);
    if (!rt) { b.wander = 0.3; const a = g.rng() * 6.28; b.wx = Math.cos(a); b.wy = Math.sin(a); return o; }
    if (pl.act === 'action' && t.fire > 0 && Math.hypot(t.x - ch.x, t.y - ch.y) < 150) o.action = true; // flapping keeps the flames off
    const dec = slippery(), top = 345 * g.mods.speed * MAX.chefK(ch, 'speed'), ahead = (v) => (v * Math.abs(v)) / (2 * dec); // ahead: where a slide at v ends
    const face = () => {
      const dx = t.x - ch.x, dy = t.y - ch.y, l = Math.hypot(dx, dy) || 1; o.x = dx / l; o.y = dy / l; if (!dec || !rt.here) return;
      // Sliding along the counter: settle on this tile's middle first, still leaning towards the station, or the slide carries the chef past it.
      const S = MAX.sim, side = Math.abs(dx) > Math.abs(dy), mid = side ? S.OY + (Math.floor((ch.y - S.OY) / S.T) + 0.5) * S.T : S.OX + (Math.floor((ch.x - S.OX) / S.T) + 0.5) * S.T;
      const off = side ? mid - ch.y - ahead(ch.vy) : mid - ch.x - ahead(ch.vx); if (Math.abs(off) < 10) return;
      const fix = Math.max(-1, Math.min(1, off / 14)), lean = 0.3 * Math.sign(side ? dx : dy); o.x = side ? lean : fix; o.y = side ? fix : lean;
    };
    if (!rt.here) {
      if (k.throws && toss(b, ch, g, o, pl, t, dt)) return o;
      const cx = S.OX + (rt.c + 0.5) * S.T, cy = S.OY + (rt.r + 0.5) * S.T; if (!dec && unsafe(g, cx, cy, 10)) { b.still = 0; return o; } const dx = cx - ch.x, dy = cy - ch.y;
      // Square up across the lane first so the chef never clips a corner.
      const c0 = Math.floor((ch.x - S.OX) / S.T), horiz = rt.c !== c0, off = horiz ? dy : dx, go = horiz ? Math.sign(dx) : Math.sign(dy), fix = Math.max(-1, Math.min(1, off / 14)), slow = Math.abs(off) > 22 ? 0.25 : 1;
      if (dec) { // brake ahead for the end of this straight run (a turn, or the tile by the station), and damp the drift across the lane
        const here = Math.floor((ch.y - S.OY) / S.T) * S.COLS + c0, p = rt.path, step = p[0] - here, mid = (n) => [S.OX + ((n % S.COLS) + 0.5) * S.T, S.OY + (((n / S.COLS) | 0) + 0.5) * S.T];
        let e = 0; while (e + 1 < p.length && p[e + 1] - p[e] === step) e++;
        for (let j = 0; j <= e; j++) if (unsafe(g, ...mid(p[j]), 10)) { e = j - 1; b.still = 0; break; } // a hazard ahead: stop short of it rather than slide in
        const [ex, ey] = mid(e < 0 ? here : p[e]), dist = horiz ? (ex - ch.x) * go : (ey - ch.y) * go, v = horiz ? ch.vx * go : ch.vy * go;
        const across = Math.max(-1, Math.min(1, (off - ahead(horiz ? ch.vy : ch.vx)) / 14)), gas = go * Math.min(slow, throttle(dist, v, dec, top));
        o.x = horiz ? gas : across; o.y = horiz ? across : gas;
        if (k.dash && b.dash <= 0 && dist > (top * top * 1.4) / (2 * dec) + 2 * S.T && Math.abs(off) < 8 && !g.hazards.length) { o.dash = true; b.dash = 1.1; }
        return o;
      }
      o.x = horiz ? go * slow : fix; o.y = horiz ? fix : go * slow; if (k.dash && b.dash <= 0 && rt.len > 18 && Math.abs(off) < 8 && !g.hazards.length) { o.dash = true; b.dash = 1.1; }
      return o;
    }
    if (pl.act === 'wait') { if (Math.hypot(t.x - ch.x, t.y - ch.y) > 74) face(); return o; }
    const ready = onto ? ch.loose === pl.loose : pl.act === 'action' ? ch.actTarget === t || (ch.item && ch.item.kind === 'ext') : ch.target === t && ch.targetOk;
    if (!ready) { if (k.throws && toss(b, ch, g, o, pl, t, dt)) return o; face(); return o; }
    if (pl.act === 'action') {
      const dx = t.x - ch.x, dy = t.y - ch.y, l = Math.hypot(dx, dy) || 1; o.x = (dx / l) * 0.25; o.y = (dy / l) * 0.25;
      if (t.fire > 0) { o.action = true; return o; }
      // Tap on the beat for crits when the skill roll allows, otherwise just hold.
      const ph = S.beatPhase(), n = Math.floor(g.t / S.BEAT); if (b.beat !== n) { b.beat = n; b.onBeat = g.rng() < k.rhythm; } o.action = b.onBeat ? ph < 0.12 : true; return o;
    }
    if (!wasGrab && b.cool <= 0) { o.grab = true; b.cool = 0.14; b.think = 0.05; b.plan = null; b.still = 0; rest(b, g, k); }
    return o;
  }
  if (/[?&]bot=1/.test(location.search)) window.addEventListener('load', () => { MAX.noSave = true; bot.start(); if (MAX.ui) MAX.ui.show(null); const q = new URLSearchParams(location.search); MAX.startShift({ world: +(q.get('world') || 0), shift: +(q.get('shift') || 0), players: +(q.get('players') || 1), endless: q.get('endless') === '1', upgrades: [] }); });
})();
