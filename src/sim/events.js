// Meme events, wave 1 (MAX-043): Mom Calls, Let It Cook, the Bread Hat of Shame and BEHIND! / HEARD. Owner: gameplay engineer.
// sim.js calls the hooks; DOM-free, fixed step, own random stream (like regulars.js) so shifts keep their old dice.
// None of them can cost a customer: the phone only ever gives, the hat is a hat (and on STORY and CHILL only a hat),
// Let It Cook holds everybody's patience, and a clean BEHIND! pays a sliver of meter. Lines: MAX.MEME_LINES in src/content/regulars.js.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const rngOf = (seed) => { let s = (seed ^ 0x6d0c411) >>> 0 || 11; return () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); };
  const RING = 5, GAP = 8, RINGS = 3, HAT = 10, NEAR = 130;
  let g = null;
  const L = () => MAX.MEME_LINES || {}, pick = (a) => (a && a.length ? a[(g.ev.rng() * a.length) | 0] : '');
  const bump = (k, n) => { g.stats[k] = (g.stats[k] || 0) + (n == null ? 1 : n); };

  function init(game) {
    g = game; g.ev = { rng: rngOf(g.seed || 1), callAt: Infinity, hush: false, hushT: 0 }; g.call = null; g.hush = false;
    if (g.boss || g.level.boss || (!g.endless && g.world === 0 && g.shift === 0)) return; // the first shift is for learning the kitchen
    g.ev.callAt = g.endless ? 40 + g.ev.rng() * 40 : g.duration * (0.35 + g.ev.rng() * 0.25);
  }

  // ---- Mom Calls ------------------------------------------------------------------------------------------------------------------
  function stepCall(dt) {
    const e = g.ev;
    if (!g.call) {
      if (g.t < e.callAt || g.over || (!g.endless && g.timeLeft < 15)) return;
      g.call = { ring: 1, t: 0, state: 'ring', line: null }; e.callAt = Infinity; MAX.emit('momcall', { what: 'ring', n: 1, x: 1520, y: 330 }); return;
    }
    const c = g.call; c.t += dt;
    if (c.state === 'ring' && c.t > RING) {
      if (c.ring >= RINGS) { c.state = 'gone'; c.t = 0; c.line = pick(L().momText); MAX.emit('momcall', { what: 'miss', x: 1520, y: 330 }); return; }
      c.state = 'quiet'; c.t = 0;
      if (c.ring === 2) { const w = g.customers.find((q) => q.state === 'wait' && !q.boss); if (w) w.line = { s: pick(L().momAsk), t: 0, life: 2.6 }; }
    } else if (c.state === 'quiet' && c.t > GAP) { c.state = 'ring'; c.t = 0; c.ring++; MAX.emit('momcall', { what: 'ring', n: c.ring, x: 1520, y: 330 }); }
    else if ((c.state === 'talk' || c.state === 'gone') && c.t > 3) { g.call = null; if (g.endless) e.callAt = g.t + 90 + e.rng() * 60; }
  }
  /** E with nothing better to do answers a ringing phone, wherever the chef stands. */
  function action(game, ch) {
    g = game; const c = g.call; if (!c || c.state !== 'ring') return false;
    c.state = 'talk'; c.t = 0; c.line = pick(L().momSays); MAX.sim.addMeter(0.2); bump('momAnswered');
    MAX.emit('momcall', { what: 'answer', n: c.ring, x: 1520, y: 330, id: ch.id, text: c.line }); return true;
  }

  // ---- Let It Cook: stand by food at MAX and the whole room holds its breath -------------------------------------------------------
  function stepHush(dt) {
    const S = MAX.sim, W = S.WIN; let at = null;
    for (const ch of g.chefs) {
      if (ch.stun > 0 || ch.moving || ch.dashing) continue;
      for (const st of g.stations) { const f = st.item; if (!S.COOKERS[st.type] || !f || f.kind !== 'food' || f.burnt || st.fire > 0 || f.cooker !== st.type || f.p < W.max || f.p >= W.burn) continue; if (S.rectGap(st, ch.x, ch.y) < 52) { at = st; break; } }
      if (at) break;
    }
    const on = !!at && !g.boss && !g.over, was = g.hush; g.hush = on; g.ev.at = on ? at : null;
    if (on) { g.ev.hushT += dt; bump('letCook', dt); }
    if (on && !was) MAX.emit('letcook', { on: true, x: at.x, y: at.y });
    else if (!on && was) { MAX.emit('letcook', { on: false, t: g.ev.hushT }); g.ev.hushT = 0; }
  }

  // ---- Bread Hat of Shame -------------------------------------------------------------------------------------------------------------
  function wrong(game, ch) {
    g = game; if (!ch) return; const fresh = !(ch.hat > 0); ch.hat = HAT; if (!fresh) return;
    bump('breadHats'); MAX.sim.say(pick(L().hatOn), ch.x, ch.y - 150, '#ffe0a0'); MAX.emit('breadhat', { on: true, x: ch.x, y: ch.y - 120, id: ch.id });
  }
  function served(game, ch) {
    g = game; if (!ch || !(ch.hat > 0)) return; ch.hat = 0; MAX.sim.say(pick(L().hatOff), ch.x, ch.y - 150, '#bfffb0'); MAX.emit('breadhat', { on: false, x: ch.x, y: ch.y - 120, id: ch.id });
  }
  /** How fast a chef walks under the hat: 10% slower on COOK and MAX, not at all on STORY and CHILL. */
  const speed = (game, ch) => (ch.hat > 0 && !game.diff.noLose ? 0.9 : 1);

  // ---- BEHIND! / HEARD ----------------------------------------------------------------------------------------------------------------
  function stepBehind() {
    if (g.chefs.length < 2) return;
    for (const a of g.chefs) {
      if (!a.dashing) { a.called = false; continue; } if (a.called) continue;
      const b = g.chefs.find((q) => q !== a && Math.hypot(q.x - a.x, q.y - a.y) < NEAR); if (!b) continue;
      a.called = true; g.ev.pass = { a, b, t: g.t, bump: g.bumpT || -9 };
      MAX.sim.say('BEHIND!', a.x, a.y - 140, '#ffd21f'); MAX.emit('behind', { what: 'call', x: a.x, y: a.y - 120, id: a.id });
    }
    const p = g.ev.pass;
    if (p && g.t - p.t > 0.25 && !p.heard) { p.heard = true; MAX.sim.say('HEARD!', p.b.x, p.b.y - 140, '#7fe9ff'); }
    if (p && g.t - p.t > 0.7) {
      g.ev.pass = null;
      if ((g.bumpT || -9) > p.bump) { MAX.sim.say('OOPS', p.a.x, p.a.y - 150, '#ff9a9a'); MAX.emit('behind', { what: 'oops', x: p.a.x, y: p.a.y - 120 }); }
      else { MAX.sim.addMeter(0.03); bump('heard'); MAX.emit('behind', { what: 'clean', x: p.a.x, y: p.a.y - 120, id: p.a.id }); }
    }
  }

  function step(game, dt) {
    g = game; if (!g.ev) return;
    for (const ch of g.chefs) if (ch.hat > 0) ch.hat = Math.max(0, ch.hat - dt);
    for (const c of g.customers) if (!c.special && c.line && (c.line.t += dt) > c.line.life) c.line = null; // regulars tick their own
    stepCall(dt); stepHush(dt); stepBehind();
  }

  MAX.memeEvents = { init, step, action, wrong, served, speed };
})();
