// Touch play (MAX-076): one big-thumb scheme for people who are bad at games, shown and active only when a finger is used.
//   Tap a station: the chef walks there and uses it (the help arrows' own planner says what "use" means: chop, put out the fire, serve, or just grab).
//   Tap the PASS to serve. Tap a loose item to pick it up. Tap the floor to walk there. Tap MAX! when it lights up. Menus, the pause button and scenes already take taps.
// The chef is steered by writing into MAX.input.p[0] after the keyboard and pad were read (src/app/input.js), so the simulation never knows the difference.
// With no finger down nothing here changes the game, which is why the golden pictures and runs stay identical.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), W = 1600, MAXB = { x: 1490, y: 760, r: 78 };
  const S = () => MAX.sim, G = () => MAX.game;
  const touch = (MAX.touch = { used: false, tgt: null, hintT: 0, taps: 0 });
  let press = 0, holdT = 0, maxPulse = 0, sinceTap = 0, lastStep = 0, step = null, tapAt = null;
  const playing = () => { const g = G(); return g && g.mode === 'play' && g.chefs && g.chefs.length && MAX.ui && !MAX.ui.screen && !MAX.ui.demo && !(MAX.vn && MAX.vn.active) && !(MAX.ui.countdown > 0); };
  const tileOf = (x, y) => [Math.floor((x - S().OX) / S().T), Math.floor((y - S().OY) / S().T)];
  const centre = (c, r) => ({ x: S().OX + (c + 0.5) * S().T, y: S().OY + (r + 0.5) * S().T });
  const stationAtTile = (c, r) => G().stations.find((s) => s.col === c && s.row === r) || null;

  /** What did the finger land on? A station (the nearest within a thumb), a loose item, or a floor tile. */
  function pick(x, y) {
    const g = G(), s = S(); let best = null, bd = 78;
    for (const st of g.stations) { const d = Math.hypot(st.x - x, st.y - y); if (d < bd) { bd = d; best = st; } }
    if (best) return { st: best };
    let loose = null, ld = 56; for (const l of g.items) if (!l.fly) { const d = Math.hypot(l.x - x, l.y - y); if (d < ld) { ld = d; loose = l; } }
    if (loose) return { loose };
    const [c, r] = tileOf(x, y); if (c < 0 || r < 0 || c >= s.COLS || r >= s.ROWS) return null;
    if (s.isSolid(c, r)) { const st = stationAtTile(c, r); return st ? { st } : null; }
    return { pt: { c, r } };
  }

  /** Called by boot.js for every pointer event, in canvas units. True when the tap was ours (play), false when the menus should have it. */
  touch.pointer = function (type, e, x, y) {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') { if (!touch.used) { touch.used = true; touch.hintT = 0; } } else if (e.pointerType === 'mouse' && touch.used && type === 'move') touch.used = false;
    if (!touch.used || !playing() || type !== 'down') return false;
    if (MAX.ui.onPauseButton && MAX.ui.onPauseButton(x, y)) return false;
    if (maxReady() && Math.hypot(x - MAXB.x, y - MAXB.y) < MAXB.r + 14) { maxPulse = 2; return true; }
    const t = pick(x, y); if (!t) return true; touch.tgt = t; touch.age = 0; holdT = 0; press = 0; touch.taps++; sinceTap = 0; tapAt = { x, y, t: 0 };
    return true;
  };
  addEventListener('keydown', () => { if (touch.used) touch.used = false; touch.tgt = null; }); // a key means the keyboard is back: hide the buttons
  const maxReady = () => { const g = G(); return g.meter >= 1 && g.maxT <= 0 && g.customers.length > 0; };

  function steer(ch, rt, o) {
    const s = S(), cx = s.OX + (rt.c + 0.5) * s.T, cy = s.OY + (rt.r + 0.5) * s.T, dx = cx - ch.x, dy = cy - ch.y, c0 = Math.floor((ch.x - s.OX) / s.T), horiz = rt.c !== c0;
    const off = horiz ? dy : dx, go = horiz ? Math.sign(dx) : Math.sign(dy), fix = Math.max(-1, Math.min(1, off / 14)), slow = Math.abs(off) > 22 ? 0.25 : 1; // square up in the lane first
    o.x = horiz ? go * slow : fix; o.y = horiz ? fix : go * slow;
  }

  /** Called by input.sample after the keyboard and pads, once per fixed step. */
  touch.sample = function (p, g, dt) {
    if (press > 0) press -= dt; if (!touch.used || g.mode !== 'play') { touch.tgt = null; return; }
    const ch = g.chefs[0], o = p[0]; if (!ch || !o) return;
    if (maxPulse > 0) { maxPulse -= dt; if (maxPulse > 1.9) o.max = true; }
    const t = touch.tgt; if (!t) return; touch.age += dt; if (touch.age > 14 || ch.stun > 0) { if (ch.stun <= 0) touch.tgt = null; return; }
    const s = S(), tg = t.st || t.loose, onto = !!(t.loose || t.pt), [gc, gr] = t.pt ? [t.pt.c, t.pt.r] : t.st ? [t.st.col, t.st.row] : tileOf(t.loose.x, t.loose.y);
    if (t.st && !g.stations.includes(t.st)) { touch.tgt = null; return; }
    const rt = MAX.bot.route(ch, gc, gr, onto); if (!rt) { touch.tgt = null; return; }
    if (t.pt) { if (rt.here) { touch.tgt = null; return; } steer(ch, rt, o); return; }
    if (!rt.here) { steer(ch, rt, o); return; }
    const face = () => { const dx = tg.x - ch.x, dy = tg.y - ch.y, l = Math.hypot(dx, dy) || 1; o.x = dx / l; o.y = dy / l; };
    if (t.loose) { if (ch.loose === t.loose) { if (press <= 0) { o.grab = true; press = 0.2; touch.tgt = null; } } else face(); return; }
    // arrived at a station: the planner that draws the help arrows says what to do here
    lastStep -= dt; if (lastStep <= 0) { lastStep = 0.15; step = MAX.nextStep ? MAX.nextStep(0) : null; }
    const here = step && step.station === t.st, chopping = s.choppable && t.st.type === 'board' && t.st.fire <= 0 && s.choppable(t.st.item) && !ch.item, putOut = t.st.fire > 0;
    const act = putOut || chopping || (here && (step.verb === 'chop' || step.verb === 'extinguish'));
    if (act) {
      if (ch.actTarget === t.st || (ch.item && ch.item.kind === 'ext')) { const dx = tg.x - ch.x, dy = tg.y - ch.y, l = Math.hypot(dx, dy) || 1; o.x = (dx / l) * 0.25; o.y = (dy / l) * 0.25; o.action = true; holdT += dt; if (holdT > 9 || (!putOut && !chopping && !(here && (step.verb === 'chop' || step.verb === 'extinguish')))) touch.tgt = null; } else face();
      if (!putOut && !chopping && !(here && step.verb === 'chop')) touch.tgt = null;
      return;
    }
    if (!(ch.target === t.st && ch.targetOk)) { face(); if (touch.age > 4) touch.tgt = null; return; }
    if (press <= 0) { o.grab = true; press = 0.2; touch.tgt = null; }
  };

  /** The picture: a ring where the chef is going, the MAX! button, and one hint until the first tap. */
  touch.draw = function (c) {
    if (!touch.used || !playing()) return; const g = G(), t = touch.tgt, now = performance.now() / 1000, K = MAX.ui && MAX.ui.kit, LOUD = (K && K.LOUD) || '"Arial Black",Impact,sans-serif';
    if (t) { const tg = t.st || t.loose || centre(t.pt.c, t.pt.r), k = 1 + Math.sin(now * 8) * 0.06; c.save(); c.translate(tg.x, tg.y + (t.st ? 0 : 4)); c.scale(k, k * 0.62); c.lineWidth = 7; c.strokeStyle = '#2b1030'; c.beginPath(); c.arc(0, 0, 46, 0, 6.2832); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ffd23f'; c.stroke(); c.restore(); }
    if (maxReady()) { const k = 1 + Math.sin(now * 7) * 0.05; c.save(); c.translate(MAXB.x, MAXB.y); c.scale(k, k); c.beginPath(); c.arc(0, 6, MAXB.r, 0, 6.2832); c.fillStyle = '#2b1030'; c.fill(); c.beginPath(); c.arc(0, 0, MAXB.r, 0, 6.2832); c.fillStyle = '#ff3d8b'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); c.font = '900 38px ' + LOUD; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#2b1030'; c.strokeText('MAX!', 0, 2); c.fillStyle = '#fff'; c.fillText('MAX!', 0, 2); c.restore(); }
    if (touch.taps < 2 && g.t > 1.5 && g.t < 40) { touch.hintT += 1 / 60; const a = Math.min(1, touch.hintT), s = 'TAP A STATION TO GO AND USE IT. TAP THE PASS TO SERVE.'; c.save(); c.globalAlpha = a; c.font = '900 30px ' + LOUD; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#2b1030'; c.strokeText(s, W / 2, 852); c.fillStyle = '#fff'; c.fillText(s, W / 2, 852); c.restore(); }
  };
})();
