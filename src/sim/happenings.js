// Walk-in chatter and HAPPENINGS (MAX-029). Owner: lead writer (words in src/content/flavor.js, drawing in src/render/happenings.js).
// Walk-ins: now and then an everyday customer says a line in a small bubble with their name (MAX.WALKINS). Pure words: nothing changes.
// Happenings: at most one small surprise a shift, and never in a shift that already has a TWIST! card. Every one only gives:
//   bday     one waiting customer has a birthday; they get more patience, and serving them pays +50% and the room sings
//   pigeon   the Pigeon Inspector struts along the pass for 14 s; every serve meanwhile adds a little MAX meter
//   samples  a tray of free samples: every waiting customer gets 6 seconds of patience back
// Both only run in the real game: they wake up with the same switch as TWIST! cards (startShift({ twists })), which only ui.js passes,
// so replays, golden runs and tests without it play exactly as before. Own random stream, DOM-free, fixed step.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const rngOf = (seed) => { let s = (seed ^ 0x51ce7a3) >>> 0 || 13; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };
  const KINDS = ['bday', 'pigeon', 'samples'];
  const CHANCE = 0.6, GAP = 7, PIGEON = 14, SAMPLE = 6, BDAY_PAY = 0.5, PIGEON_METER = 0.05;
  const TALK = { order: 0.45, happy: 0.25, max: 0.5, angry: 0.6 }; // how often a walk-in speaks up
  let g = null;
  const W = () => MAX.WALKINS || {}, H = () => MAX.HAPPEN_LINES || {}, F = () => MAX.FLAVOR || {};
  const rnd = () => g.hap.rng(), pick = (a) => (a && a.length ? a[(rnd() * a.length) | 0] : '');
  const bump = (k, n) => { g.stats[k] = (g.stats[k] || 0) + (n == null ? 1 : n); };
  const plain = (c) => !!c && !c.boss && !c.special;
  const waiting = (c) => c.state === 'wait' || c.state === 'enter';
  const life = (s) => Math.max(2.4, s.split(' ').length * 0.3 + 1.4);
  const say = (s, x, y, col) => { if (s && MAX.sim && MAX.sim.say) MAX.sim.say(s, x, y, col); };
  const emit = (what, more) => MAX.emit('happening', Object.assign({ what, kind: g.happening ? g.happening.kind : null }, more || {}));

  function init(game, opts) {
    g = game; const o = opts || {}, on = !!(g.twx && g.twx.on);
    g.hap = { on, rng: rngOf(((g.seed || 1) * 31 + 7) >>> 0), quiet: 4, kind: null, at: Infinity, done: 0 };
    g.happening = null;
    if (!on || g.boss || g.level.boss) return;
    if (!g.endless && g.world === 0 && g.shift === 0) return; // the first shift is for learning the kitchen
    const forced = KINDS.indexOf(o.happening) >= 0 ? o.happening : null;
    if (!forced && (g.twx.def || rnd() >= CHANCE)) return; // a TWIST! shift has its surprise already
    arm(forced);
    if (o.happenAt != null) g.hap.at = o.happenAt;
  }
  function arm(kind) {
    const h = g.hap; h.kind = kind || pick(KINDS);
    h.at = g.endless ? g.t + 40 + rnd() * 50 : Math.min(g.duration * (0.25 + rnd() * 0.35), g.duration - 35);
  }
  /** Not now: Mom on the phone, a TWIST! card, the last stretch of the shift, or nobody to surprise. */
  const busy = () => g.over || (g.call && g.call.state !== 'gone') || g.twist || (!g.endless && !g.dishGoal && g.timeLeft < 22);
  const find = (uid) => g.customers.find((c) => c.uid === uid);

  // ---- Walk-ins ---------------------------------------------------------------------------------------------------------------------
  /** A walk-in says something, if the room is quiet enough to hear it. kind: order | happy | max | angry | burnt. */
  function chat(c, kind, force) {
    const h = g.hap; if (!h || !h.on || !plain(c)) return false;
    if (!force && (h.quiet > 0 || g.t < 6 || g.customers.some((q) => q.chat || q.line) || rnd() >= (TALK[kind] || 0.3))) return false;
    const P = W()[c.type], own = P && P[kind === 'max' ? 'happy' : kind], gen = F()[kind];
    const s = own && own.length && (!gen || !gen.length || rnd() < 0.7) ? pick(own) : pick(gen || own);
    if (!s) return false;
    c.chat = { s, who: P ? P.name : '', t: 0, life: life(s) }; h.quiet = GAP;
    MAX.emit('walkin', { type: c.type, kind, x: c.x, y: 150, uid: c.uid }); return true;
  }
  function onArrive(e) { g = MAX.game; if (!g || !g.hap || !g.hap.on || e.boss || e.special) return; const c = find(e.uid); if (c) chat(c, 'order'); }
  function onLost(e) {
    g = MAX.game; if (!g || !g.hap || !g.hap.on || e.boss) return;
    const c = g.customers.find((q) => q.state === 'angry' && !q.chatGone && plain(q) && Math.abs(q.x - e.x) < 2); if (!c) return;
    c.chatGone = true; const ev = g.happening; if (ev && ev.kind === 'bday' && ev.uid === c.uid) { finish(); c.chat = null; }
    chat(c, 'angry');
  }

  // ---- Happenings -------------------------------------------------------------------------------------------------------------------
  function start(kind) {
    const L = H()[kind] || {}, mid = g.passX || 800;
    if (kind === 'bday') {
      const list = g.customers.filter((c) => plain(c) && c.state === 'wait').sort((a, b) => b.patienceLeft / b.maxPatience - a.patienceLeft / a.maxPatience);
      const c = list[0]; if (!c) return false; // nobody here yet: try again in a moment
      c.bday = true; c.patienceLeft = Math.min(c.maxPatience, c.patienceLeft + c.maxPatience * 0.3); c.chat = null;
      g.happening = { kind, t: 0, uid: c.uid, x: c.x }; const s = pick(L.ask);
      c.chat = { s, who: (W()[c.type] || {}).name || '', t: 0, life: life(s) + 1 }; g.hap.quiet = GAP;
      say(pick(L.shout), c.x, 300, '#ffd21f');
    } else if (kind === 'pigeon') {
      const left = rnd() < 0.5; g.happening = { kind, t: 0, x: left ? 120 : 1480, dir: left ? 1 : -1, ok: 0, line: { s: pick(L.walk), t: 0, life: 2.4 }, nod: 0 };
      say(pick(L.shout), mid, 300, '#bfe8ff');
    } else if (kind === 'samples') {
      const list = g.customers.filter((c) => !c.boss && waiting(c));
      for (const c of list) c.patienceLeft = Math.min(c.maxPatience, c.patienceLeft + SAMPLE);
      g.happening = { kind, t: 0, x: mid }; const c = list.filter(plain)[0];
      if (c) { c.chat = { s: pick(L.say), who: (W()[c.type] || {}).name || '', t: 0, life: 3 }; g.hap.quiet = GAP; }
      say(pick(L.shout), mid, 300, '#ffe9a8');
    }
    bump('happenings'); emit('start', { x: g.happening.x, y: 200 }); return true;
  }
  function finish() {
    const e = g.happening; if (!e) return; g.happening = null; g.hap.done++;
    emit('end', { kind: e.kind, x: e.x, y: 200 });
    if (g.endless && g.hap.done < 4) arm(); else g.hap.kind = null;
  }
  /** Every serve (the 'serve' event): the birthday pays, the pigeon approves, the walk-ins react. */
  function onServe(e) {
    g = MAX.game; const h = g && g.hap; if (!h || !h.on || e.boss) return;
    const c = find(e.uid), ev = g.happening, L = H();
    if (ev && ev.kind === 'bday' && ev.uid === e.uid) {
      const bonus = Math.round((e.score * BDAY_PAY) / 5) * 5; g.score += bonus; bump('birthdays');
      if (c) { c.chat = { s: pick(L.bday.served), who: (W()[c.type] || {}).name || '', t: 0, life: 3 }; h.quiet = GAP; }
      say(pick(L.bday.sing), e.x, 330, '#ffd21f'); MAX.emit('happening', { what: 'pay', kind: 'bday', bonus, x: e.x, y: 190 }); finish(); return;
    }
    if (ev && ev.kind === 'pigeon') {
      MAX.sim.addMeter(PIGEON_METER); ev.ok++; ev.nod = 0.6; bump('pigeonOk');
      ev.line = { s: pick(L.pigeon.ok), t: 0, life: 2 }; MAX.emit('happening', { what: 'pay', kind: 'pigeon', n: ev.ok, x: ev.x, y: 240 });
    }
    if (c && plain(c) && !c.chat) chat(c, e.burnt ? 'burnt' : e.q === 'max' ? 'max' : 'happy');
  }

  function step(game, dt) {
    g = game; const h = g.hap; if (!h || !h.on) return;
    if (h.quiet > 0) h.quiet -= dt;
    for (const c of g.customers) if (c.chat && (c.chat.t += dt) > c.chat.life) c.chat = null;
    const e = g.happening;
    if (!e) { if (h.kind && g.t >= h.at && !busy() && !start(h.kind)) h.at = g.t + 2; return; }
    e.t += dt;
    if (e.kind === 'pigeon') {
      e.x += e.dir * (1360 / PIGEON) * dt; if (e.nod > 0) e.nod -= dt;
      if (e.line && (e.line.t += dt) > e.line.life) e.line = e.t < PIGEON - 3 ? { s: pick(H().pigeon.walk), t: -1.5 - rnd() * 2, life: 2.2 } : null;
      if (e.t >= PIGEON - 2.5 && !e.bye) { e.bye = true; e.line = { s: pick(H().pigeon.bye), t: 0, life: 2.5 }; }
      if (e.t >= PIGEON) finish();
    } else if (e.kind === 'bday') {
      const c = find(e.uid); if (!c || !waiting(c)) finish(); else e.x = c.x;
    } else if (e.kind === 'samples' && e.t > 3) finish();
  }

  MAX.on('customer_in', onArrive);
  MAX.on('serve', onServe);
  MAX.on('customer_lost', onLost);
  MAX.happenings = { init, step, chat, KINDS, CHANCE, PIGEON, SAMPLE, BDAY_PAY, PIGEON_METER };
})();
