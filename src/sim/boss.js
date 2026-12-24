// Bosses (five telegraphed attack sets), hazards, and world gimmicks. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), S = MAX.sim;
  const T = 80, OX = 160, OY = 260, hyp = Math.hypot, clamp = S.clamp;
  const VEC = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  const pick = (g, a) => a[(g.rng() * a.length) | 0];
  const say = (t, x, y, c) => S.say(t, x, y, c);

  // ---- Hazards: every one has a visible 'warn' phase, then a 'live' phase ---------------------------------
  // shape circle {x,y,r} | lane {axis:'row'|'col', x,y, w (half width), from, to, roll} | ring {x,y,r grows} | beam {col lane hits at once} | all
  function hazard(g, o) {
    const h = Object.assign({ uid: S.uid(), t: 0, warn: 1.3, live: 0.35, phase: 'warn', hit: {} }, o); h.warn *= g.mods.bossWarn; g.hazards.push(h);
    MAX.emit('boss_warn', { kind: h.kind, x: h.x, y: h.y }); return h;
  }
  const inside = (h, x, y, pad) => (h.shape === 'circle' ? hyp(x - h.x, (y - h.y) * 1.15) < h.r + pad : h.shape === 'lane' || h.shape === 'beam' ? Math.abs(h.axis === 'row' ? y - h.y : x - h.x) < h.w + pad : false);
  function strike(g, h) {
    h.phase = 'live'; h.lt = 0; MAX.emit('boss_attack', { kind: h.kind, x: h.x, y: h.shape === 'ring' ? 300 : h.y });
    if (h.onStrike) h.onStrike(g, h);
    if (h.shape === 'circle' || h.shape === 'beam') {
      if (!h.soft) for (const ch of g.chefs) if (inside(h, ch.x, ch.y, 4)) S.stunChef(ch, 0.85, (ch.x - h.x) * 2, (ch.y - h.y) * 2);
      if (!h.soft) for (const l of g.items) if (!l.fly && inside(h, l.x, l.y, 10)) { l.vx += (g.rng() - 0.5) * 500; l.vy += (g.rng() - 0.5) * 500; }
      if (h.ignite) { const cs = g.stations.filter((s) => S.COOKERS[s.type] && inside(h, s.x, s.y, 10) && s.fire <= 0); if (cs.length) S.ignite(pick(g, cs)); }
    }
  }
  function stepHazards(g, dt) {
    for (const h of g.hazards.slice()) {
      h.t += dt; if (h.track && h.phase === 'warn') { const ch = g.chefs[h.track - 1]; if (ch && h.t < h.warn - 0.45) { const k = 1 - Math.exp(-3.2 * dt); h.x += (ch.x - h.x) * k; h.y += (ch.y - h.y) * k; } }
      if (h.phase === 'warn') { if (h.t >= h.warn) strike(g, h); continue; }
      h.lt += dt; const k = h.lt / h.live;
      if (h.shape === 'ring') {
        h.r = h.lt * h.speed;
        for (const ch of g.chefs) if (!h.hit[ch.id] && Math.abs(hyp(ch.x - h.x, ch.y - h.y) - h.r) < 26) { const dx = ch.x - h.x, dy = ch.y - h.y, l = hyp(dx, dy) || 1; if (S.stunChef(ch, 0.4, (dx / l) * 560, (dy / l) * 560)) h.hit[ch.id] = 1; }
        for (const l of g.items) if (!l.fly && Math.abs(hyp(l.x - h.x, l.y - h.y) - h.r) < 22) { const dx = l.x - h.x, dy = l.y - h.y, q = hyp(dx, dy) || 1; l.vx = (dx / q) * 330; l.vy = (dy / q) * 330; }
      } else if (h.shape === 'lane') {
        const p = h.from + (h.to - h.from) * k; h.pos = p; const rx = h.axis === 'row' ? p : h.x, ry = h.axis === 'row' ? h.y : p;
        for (const ch of g.chefs) if (!h.hit[ch.id] && Math.abs(ch.x - rx) < 48 && Math.abs(ch.y - ry) < 48) { if (S.stunChef(ch, 0.9, h.axis === 'row' ? Math.sign(h.to - h.from) * 500 : 0, h.axis === 'col' ? Math.sign(h.to - h.from) * 500 : 0)) h.hit[ch.id] = 1; }
        for (const l of g.items) if (!l.fly && Math.abs(l.x - rx) < 44 && Math.abs(l.y - ry) < 40) { if (h.axis === 'row') l.vx = Math.sign(h.to - h.from) * 420; else l.vy = Math.sign(h.to - h.from) * 420; }
      } else if (h.puddle) { for (const ch of g.chefs) if (!ch.dashing && !g.mods.fireProof && inside(h, ch.x, ch.y, 0)) ch.slow = 0.12; }
      else if (h.pull) {
        for (const ch of g.chefs) { const dx = h.x - ch.x, dy = h.y - ch.y, d = hyp(dx, dy) || 1; if (d < h.r * 2.6) { const f = 95 * dt * (1 - d / (h.r * 4)); ch.x += (dx / d) * Math.min(f, d); ch.y += (dy / d) * Math.min(f, d); S.push(ch, 25); if (d < 34) S.stunChef(ch, 0.7, -dx * 14, -dy * 14); } }
        for (const l of g.items) if (!l.fly) { const dx = h.x - l.x, dy = h.y - l.y, d = hyp(dx, dy) || 1; if (d > 30 && d < h.r * 3) { l.vx += (dx / d) * 700 * dt; l.vy += (dy / d) * 700 * dt; } }
      }
      if (h.lt >= h.live) g.hazards.splice(g.hazards.indexOf(h), 1);
    }
  }
  const aimSpot = (g, i, jitter) => { const ch = g.chefs[i % g.chefs.length], p = S.freeSpot(clamp(ch.x + (g.rng() - 0.5) * jitter, OX + 50, OX + 1230), clamp(ch.y + (g.rng() - 0.5) * jitter, OY + 110, OY + 600), ch.x, ch.y); return p; };
  const circles = (g, kind, n, r, o) => { for (let i = 0; i < n; i++) { const p = i < g.chefs.length ? aimSpot(g, i, 30) : aimSpot(g, i, 620); hazard(g, Object.assign({ kind, shape: 'circle', x: p.x, y: p.y, r, warn: 1.25 + i * 0.22 }, o)); } };
  function lanes(g, kind, axis, n, o) {
    const used = {}; for (let i = 0; i < n; i++) {
      const ch = g.chefs[i % g.chefs.length]; let k = axis === 'row' ? clamp(Math.floor((ch.y - OY) / T), 1, 7) : clamp(Math.floor((ch.x - OX) / T), 0, 15);
      if (i >= g.chefs.length || used[k]) k = axis === 'row' ? 1 + ((g.rng() * 7) | 0) : (g.rng() * 16) | 0; if (used[k]) continue; used[k] = 1;
      const flip = g.rng() < 0.5, a = axis === 'row' ? [40, 1560] : [200, 940];
      hazard(g, Object.assign({ kind, shape: 'lane', axis, x: axis === 'row' ? 800 : OX + k * T + 40, y: axis === 'row' ? OY + k * T + 40 : 580, w: 36, from: flip ? a[1] : a[0], to: flip ? a[0] : a[1], warn: 1.4 + i * 0.35, live: axis === 'row' ? 1.5 : 1 }, o));
    }
  }
  const allHazard = (g, kind, warn, live, onStrike) => hazard(g, { kind, shape: 'all', x: 800, y: 520, warn, live, onStrike });

  /** Shake loose things off plain counters and slide everything on the floor. */
  function rattle(g, chance, sec) {
    const a = g.rng() * Math.PI * 2; g.sliding = sec; g.slideX = Math.cos(a); g.slideY = Math.sin(a);
    for (const st of g.stations) if (st.type === 'counter' && st.item && g.rng() < chance) {
      const opts = []; for (const k in VEC) { const v = VEC[k]; if (!S.isSolid(st.col + v[0], st.row + v[1])) opts.push(v); } if (!opts.length) continue;
      const v = pick(g, opts), it = st.item; st.item = null; S.launch(it, st.x, st.y, st.x + v[0] * 78, st.y + v[1] * 78, null, null).z = 20;
    }
  }
  const flareAll = (g, sec) => { for (const s of g.stations) if (S.COOKERS[s.type]) s.flare = sec; };

  // ---- Attack sets: three each, the third only when the boss is under half health -----------------------------
  const ATTACKS = {
    diner: [
      { kind: 'slam', text: 'FORK SLAM!', run: (g) => circles(g, 'slam', 2 + g.chefs.length, 92) },
      { kind: 'truck', text: 'TRUCK COMING THROUGH!', run: (g) => lanes(g, 'truck', 'row', 1 + (rage(g) ? 1 : 0)) },
      { kind: 'burp', text: 'SHE IS GONNA BURP!', run: (g) => hazard(g, { kind: 'burp', shape: 'ring', x: 800, y: 240, r: 0, speed: 560, warn: 1.5, live: 1.7 }) },
    ],
    neon: [
      { kind: 'laser', text: 'LASER SHOW!', run: (g) => { const o = (g.rng() * 4) | 0; for (let i = 0; i < 4; i++) hazard(g, { kind: 'laser', shape: 'beam', axis: 'col', x: OX + (o + i * 4) * T + 40, y: 580, w: 34, warn: 1.5, live: 0.4 }); for (let i = 0; i < 4 && rage(g); i++) hazard(g, { kind: 'laser', shape: 'beam', axis: 'col', x: OX + (((o + 2) % 4) + i * 4) * T + 40, y: 580, w: 34, warn: 2.3, live: 0.4 }); } },
      { kind: 'bassdrop', text: 'BASS DROP!', run: (g) => { for (let i = 0; i < 2; i++) hazard(g, { kind: 'bassdrop', shape: 'ring', x: 800, y: 240, r: 0, speed: 520, warn: 1.4 + i * 0.75, live: 1.8 }); } },
      { kind: 'blackout', text: 'LIGHTS OUT!', run: (g) => allHazard(g, 'blackout', 1.2, 6) },
    ],
    inferno: [
      { kind: 'firebreath', text: 'DRAGON BREATH!', run: (g) => hazard(g, { kind: 'firebreath', shape: 'beam', axis: 'col', x: aimSpot(g, (g.rng() * g.chefs.length) | 0, 60).x, y: 580, w: 78, warn: 1.6, live: 0.6, ignite: true }) },
      { kind: 'lava', text: 'SALSA PUDDLES!', run: (g) => circles(g, 'lava', 4, 72, { live: 6, puddle: true }) },
      { kind: 'heat', text: 'HEATWAVE! WATCH THE PANS!', run: (g) => allHazard(g, 'heat', 1.6, 5, () => flareAll(g, 5)) },
    ],
    volcano: [
      { kind: 'meatball', text: 'MEATBALL AVALANCHE!', run: (g) => lanes(g, 'meatball', 'col', 2 + g.chefs.length) },
      { kind: 'quake', text: 'NONNA STOMPS!', run: (g) => allHazard(g, 'quake', 1.3, 1.2, () => { rattle(g, 0.6, 1.2); for (const ch of g.chefs) if (!ch.dashing) { ch.vx += g.slideX * 420; ch.vy += g.slideY * 420; } MAX.emit('gimmick', { kind: 'quake', x: 800, y: 500 }); }) },
      { kind: 'lavabomb', text: 'LAVA BOMBS!', run: (g) => circles(g, 'lavabomb', 5 + g.chefs.length, 66) },
    ],
    orbit: [
      { kind: 'tractor', text: 'TRACTOR BEAM! RUN!', run: (g) => g.chefs.forEach((c, i) => hazard(g, { kind: 'tractor', shape: 'circle', x: c.x, y: c.y, r: 62, warn: 2.2, track: i + 1 })) },
      { kind: 'blackhole', text: 'BLACK HOLE!', run: (g) => { const p = aimSpot(g, 0, 500); hazard(g, { kind: 'blackhole', shape: 'circle', x: p.x, y: p.y, r: 110, warn: 1.4, live: 4.5, soft: true, pull: true }); } },
      { kind: 'meteor', text: 'MOON CRUMBS!', run: (g) => { circles(g, 'meteor', 4 + g.chefs.length, 70); } },
    ],
  };
  const rage = (g) => g.boss && g.boss.hp < 0.5;

  // ---- The boss itself ---------------------------------------------------------------------------------------
  const DMG = { good: 0.8, perfect: 1.15, max: 1.7 }, HUNGRY = { from: 60, every: 25, bite: 0.25 }; // seconds, and extra damage each time
  const hungry = (g) => (g.diff.story && g.diff.story.hungry) || HUNGRY;
  MAX.bossSim = {
    ATTACKS, hazard, rattle,
    init(g) {
      const hpMax = g.level.boss.hp[g.players - 1] * g.diff.boss * (1 - 0.1 * clamp(g.bossLosses || 0, 0, 3)); // fail forward: losing streaks shrink the appetite
      g.boss = { world: g.worldId, hp: 1, hpMax, hpLeft: hpMax, state: 'enter', t: 0, hunger: 0, attack: 0, hurt: 0, eat: 0, x: 800, y: 256, rise: 0, kind: null, atkT: 9, orderT: 0, last: -1, legend: false };
      if (g.bossHp < 1) { g.boss.hp = Math.max(0.05, g.bossHp); g.boss.hpLeft = hpMax * g.boss.hp; } // carrying on after a loss: what was eaten stays eaten
      MAX.emit('boss_in', { x: 800, y: 200, world: g.worldId });
    },
    step(g, dt) {
      const b = g.boss; b.t += dt; b.hurt = Math.max(0, b.hurt - dt * 2.2); b.eat = Math.max(0, b.eat - dt * 1.2); b.attack = Math.max(0, b.attack - dt * 0.7);
      if (b.state === 'enter') { b.rise = Math.min(1, b.t / 1.1); if (b.t > 1.6) b.state = 'idle'; else return; }
      if (b.state === 'defeat') { b.defT += dt; g.hazards.length = 0; if (b.defT > 2.4) S.endShift(); return; }
      // orders: the boss always wants several things at once
      const want = Math.min(g.players === 1 ? g.level.maxSolo : g.level.maxDuo, g.dishGoal ? Math.min(g.diff.story.orders, g.dishGoal - g.dishes.length) : 9), mine = g.customers.filter((c) => c.boss);
      b.orderT -= dt;
      if (mine.length < want && b.orderT <= 0) {
        b.orderT = 0.9; const recs = g.level.recipes; let id; const leg = recs.find((r) => MAX.RECIPES[r].legendary);
        const easy = g.diff.story; // STORY: no legendary dish, and only the simple ones
        if (leg && !easy && b.hp < 0.5 && !b.legend) { id = leg; b.legend = true; MAX.emit('boss_legend', { recipe: id }); }
        else { const early = b.t < 25, open = recs.filter((r) => r !== leg && (MAX.RECIPES[r].tier < 3 || (!early && !easy)) && !mine.some((c) => c.recipe === r)), quick = g.dishGoal ? open.filter((r) => MAX.RECIPES[r].tier === 1) : null; id = pick(g, quick && quick.length ? quick : open); } // STORY: three quick dishes (MAX-144)
        if (g.menu.indexOf(id) < 0) g.menu.push(id);
        const slots = [1, 4, 0, 5].filter((s) => !mine.some((c) => c.slot === s)), slot = slots[0], p = S.patienceFor(id) * (id === leg ? 1.3 : 1);
        const c = { uid: S.uid(), type: 'boss', recipe: id, slot, x: S.slotX(slot), y: 254, tx: S.slotX(slot), state: 'wait', patience: 1, patienceLeft: p, maxPatience: p, mood: 1, eat: 0, eatT: 0, t: 0, walk: 0, boss: true }; g.customers.push(c);
        MAX.emit('customer_in', { x: c.x, y: 200, recipe: id, uid: c.uid, boss: true });
      }
      // no clock on this boss? Then it only gets hungrier: every bite counts for more, until it is fed
      const H = hungry(g); if (S.noClock() && b.t > H.from + b.hunger * H.every) { b.hunger++; MAX.emit('boss_hungry', { x: 800, y: 190, n: b.hunger, world: b.world }); }
      // attacks
      b.atkT -= dt; if (b.atkT <= 0 && !g.hazards.length && g.timeLeft > 5) this.attack(g);
    },
    attack(g) {
      const b = g.boss, set = ATTACKS[b.world], n = rage(g) ? 3 : 2; let i = (g.rng() * n) | 0; if (i === b.last) i = (i + 1) % n; b.last = i; const a = set[i];
      b.kind = a.kind; b.attack = 1; b.atkT = (rage(g) ? 10 : 13) + g.rng() * 3; say(a.text, 800, 330, '#ff8a6b'); a.run(g);
    },
    hit(g, rec, q, trick, burnt) {
      const b = g.boss; if (b.state === 'defeat') return;
      const dmg = g.dishGoal ? b.hpMax / MAX.dishGoal.N + 1e-9 : (rec.price / 10) * DMG[q] * (trick ? 1.25 : 1) * (1 + 0.06 * (g.combo - 1)) * (g.maxT > 0 ? 1.4 : 1) * (burnt ? 0.5 : 1) * g.mods.bossDmg * (S.noClock() ? 1 + hungry(g).bite * b.hunger : 1);
      b.hpLeft = Math.max(0, b.hpLeft - dmg); b.hp = b.hpLeft / b.hpMax; b.hurt = 1; b.eat = 1; b.orderT = Math.max(b.orderT, 0.7);
      MAX.emit('boss_hit', { x: 800, y: 190, dmg: Math.round(dmg), hp: b.hp, q });
      if (b.hp <= 0) { b.state = 'defeat'; b.defT = 0; g.hazards.length = 0; g.customers = g.customers.filter((c) => !c.boss); const bonus = Math.round(g.timeLeft) * 10; g.score += bonus; b.bonus = bonus; MAX.emit('boss_defeat', { x: 800, y: 190, world: b.world, bonus }); }
    },
    missed(g, c) {
      g.stats.lost++; const b = g.boss; b.hpLeft = Math.min(b.hpMax, b.hpLeft + b.hpMax * 0.04); b.hp = b.hpLeft / b.hpMax;
      MAX.emit('customer_lost', { x: c.x, y: 210, recipe: c.recipe, boss: true }); S.breakCombo(c.x, 260); b.atkT = Math.min(b.atkT, 0.5); if (MAX.RECIPES[c.recipe].legendary) b.legend = false;
    },
  };

  // ---- World gimmicks --------------------------------------------------------------------------------------------
  MAX.gimmicks = {
    init(g) { g.gimT = 18; g.gimLive = 0; g.hazards = []; },
    step(g, dt) {
      stepHazards(g, dt); for (const s of g.stations) if (s.flare > 0) s.flare -= dt;
      if (g.sliding > 0) {
        g.sliding -= dt; const a = 900 * dt; for (const l of g.items) if (!l.fly) { l.vx += g.slideX * a; l.vy += g.slideY * a; }
        for (const ch of g.chefs) { ch.x += (g.slideX * 70 * dt) / g.mods.grip; ch.y += (g.slideY * 70 * dt) / g.mods.grip; S.push(ch, 25); }
      }
      const kind = g.level.gimmick; if (!kind || kind === 'lowgrav' || g.boss) return;
      g.gimT -= dt; const WARN = 1.8;
      if (g.gimT < WARN && !g.gimmick) {
        g.gimmick = { kind, warn: 0, live: 0, st: null }; if (kind === 'flare') { const cs = g.stations.filter((s) => S.COOKERS[s.type] && s.fire <= 0), hot = cs.filter((s) => s.item); g.gimmick.st = pick(g, hot.length ? hot : cs) || null; }
        MAX.emit('gimmick_warn', { kind, x: g.gimmick.st ? g.gimmick.st.x : 800, y: g.gimmick.st ? g.gimmick.st.y : 500 });
      }
      const q = g.gimmick; if (!q) return;
      if (!q.on) {
        q.warn = clamp(1 - g.gimT / WARN, 0, 1); if (q.st) q.st.warn = q.warn;
        if (g.gimT <= 0) {
          q.on = true; q.live = 1; q.left = q.dur = kind === 'flare' ? 6 : 1.3;
          if (kind === 'quake') rattle(g, 0.4, 1.2);
          else if (kind === 'flare' && q.st) { q.st.warn = 0; q.st.flare = 6; }
          else if (kind === 'conveyor') for (const s of g.stations) if (s.type === 'belt') s.dir = s.dir === s.fwd ? s.rev : s.fwd;
          MAX.emit('gimmick', { kind, x: q.st ? q.st.x : 800, y: q.st ? q.st.y : 500 });
        }
      } else { q.left -= dt; q.live = clamp(q.left / q.dur, 0, 1); if (q.left <= 0) { g.gimmick = null; g.gimT = (kind === 'conveyor' ? 24 : 18) + g.rng() * 6; } }
    },
  };
})();
