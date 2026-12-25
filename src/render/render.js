// Draws the world from MAX.game. No simulation state changes here. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), S = MAX.sim, TAU = Math.PI * 2, OUT = '#2b1030';
  const FONT = '"Archivo Black","Arial Black","Helvetica Neue",Impact,sans-serif', clamp = S.clamp;
  const COL = { raw: '#c9b6e0', good: '#63c93c', perfect: '#ffc21f', max: '#ff2f7e', burn: '#ff5a1f' }; // as How To Play shows them
  let now = 0; const anim = new Map(), arrive = new Map(); // anim: station id -> bounce time, so placed things pop; arrive: customer uid -> when they reached the counter (MAX-057)
  MAX.on('drop', (d) => bounce(d)); MAX.on('cookstart', (d) => bounce(d)); MAX.on('plate', (d) => bounce(d)); MAX.on('chop', (d) => bounce(d)); MAX.on('chopdone', (d) => bounce(d));
  MAX.on('shiftstart', () => { anim.clear(); arrive.clear(); });
  MAX.on('impatient', (d) => { if (d && arrive.size < 80) arrive.set(d.uid, now); }); // MAX-061: a hop when they start to lose patience
  function bounce(d) { const s = d && typeof d.x === 'number' && S.stationAt(d.x, d.y); if (s) anim.set(s.id, MAX.game.t); }
  const popScale = (st) => { const t = MAX.game.t - (anim.get(st.id) == null ? -9 : anim.get(st.id)); return t < 0.22 ? 1 + 0.28 * Math.sin((t / 0.22) * Math.PI) : 1; };

  function txt(c, s, x, y, size, fill, lw) { c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw == null ? size * 0.28 : lw; c.strokeStyle = OUT; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
  const backOut = (t) => { t = clamp(t, 0, 1) - 1; return 1 + t * t * (2.7 * t + 1.7); };
  function star(c, x, y, r, n, inner, fill, lw, rot) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) - Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); MAX.art.ink(c, fill, lw); }

  // ---- Items ---------------------------------------------------------------------------------------------
  function drawPlateBase(c, size) { MAX.sprite(c, 'eng/plate', 110, size * 1.1, (k) => { MAX.art.blob(k, 0, 4, 46, 40, '#ffffff', 4); MAX.art.blob(k, 0, 3, 31, 26, '#e6edf7', 0); k.beginPath(); k.ellipse(0, 3, 31, 26, 0, 0, TAU); k.strokeStyle = '#c3cfe2'; k.lineWidth = 2.5; k.stroke(); MAX.art.shine(k, -27, -14, 9, 4, -0.7, 0.9); }); }
  function drawExt(c, size) { MAX.sprite(c, 'eng/ext', 110, size * 1.1, (k) => { const A = MAX.art; A.rr(k, -18, -22, 36, 62, 11, '#ff3b3b', 4); A.rr(k, -18, 0, 36, 13, 2, '#fff3dc', 3); A.rr(k, -9, -38, 18, 16, 4, '#51465e', 4); k.beginPath(); k.moveTo(8, -32); k.quadraticCurveTo(38, -34, 32, 2); k.lineWidth = 9; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 4; k.strokeStyle = '#75697f'; k.stroke(); A.shine(k, -10, -10, 3, 9, 0, 0.8); }); }
  function pips(c, f, x, y, r) { if (!f.q || f.burnt || f.q === 'good') return; star(c, x, y, r, f.q === 'max' ? 8 : 5, f.q === 'max' ? 0.62 : 0.5, COL[f.q], 2.5); }
  function drawItem(c, it, size) {
    if (it.kind === 'ext') return drawExt(c, size * 1.1);
    if (it.kind === 'food') {
      MAX.drawFood(c, it.ing, it.state, size, it.burnt ? { burnt: true } : undefined); pips(c, it, size * 0.36, -size * 0.32, size * 0.17);
      if (it.chop > 0) { c.fillStyle = OUT; c.fillRect(-20, size * 0.46, 40, 8); c.fillStyle = '#b8ff9a'; c.fillRect(-18, size * 0.46 + 2, 36 * it.chop, 4); } return;
    }
    if (it.dish && !it.parts.some((f) => f.burnt)) { MAX.drawDish(c, it.dish, size * 1.3); const m = it.parts.filter((f) => f.q), all = m.length && m.every((f) => f.q === 'max'); if (all) star(c, size * 0.5, -size * 0.4, size * 0.22, 8, 0.62, COL.max, 2.5, now * 2); return; }
    drawPlateBase(c, size * 1.12); const n = it.parts.length, sp = [[0, 0]], s = n > 1 ? size * 0.56 : size * 0.7;
    it.parts.forEach((f, i) => { const a = n > 1 ? -Math.PI * 0.75 + (i * TAU) / n : 0, d = n > 1 ? size * 0.23 : 0; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.8 - 3); MAX.drawFood(c, f.ing, f.state, s, f.burnt ? { burnt: true } : undefined); pips(c, f, s * 0.3, -s * 0.3, s * 0.2); c.restore(); });
  }
  MAX.drawItem = drawItem; MAX.drawPlate = drawPlateBase;

  // ---- Doneness dial (MAX-060): one ring from the moment food goes on. COOKING, GOOD, PERFECT, MAX in the How To Play colours, ----
  // a needle sweeping clockwise towards the red fire notch, and the score multiplier of the band it is in: later = more points.
  const STOP = [[0, 0], [1, 0.34], [1.35, 0.6], [1.6, 0.78], [1.78, 0.95]], QX = { good: 1, perfect: 1.5, max: 2.25 }, stageAt = new Map();
  function dialFrac(p, W) { const s = STOP, v = [0, 1, W.perfect, W.max, W.burn]; for (let i = 1; i < s.length; i++) if (p <= v[i]) return s[i - 1][1] + ((s[i][1] - s[i - 1][1]) * (p - v[i - 1])) / (v[i] - v[i - 1]); return s[s.length - 1][1]; }
  function gauge(c, g, st, f, t) {
    const p = f.p, W = S.WIN, above = g.chefs.some((h) => Math.abs(h.x - st.x) < 62 && h.y < st.y - 30 && h.y > st.y - 130), x = st.x, y = st.y - (above ? 74 : 92);
    const stg = p >= W.max ? 'max' : p >= W.perfect ? 'perfect' : p >= 1 ? 'good' : 'raw', near = p > W.max + (W.burn - W.max) * 0.55, R = 28, a0 = -Math.PI / 2, fr = dialFrac(p, W);
    let ch = stageAt.get(st.id); if (!ch || ch.s !== stg || ch.f !== f) { if (stageAt.size > 64) stageAt.clear(); ch = { s: stg, f, t: ch && ch.f === f ? now : -9 }; stageAt.set(st.id, ch); } // pops when the needle crosses a line
    const pop = now - ch.t < 0.3 ? Math.sin(((now - ch.t) / 0.3) * Math.PI) * 0.3 : 0;
    const beat = stg === 'max' ? 1.1 + 0.1 * Math.sin(t * (near ? 34 : 20)) : stg === 'perfect' ? 1.03 + 0.04 * Math.sin(t * 10) : stg === 'good' ? 1 : 0.86;
    c.save(); c.translate(x, y); if (above) c.scale(0.82, 0.82); c.scale(beat + pop, beat + pop); if (near) c.translate(Math.sin(t * 70) * 2.5, 0); c.lineCap = 'butt';
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = 'rgba(43,16,48,.88)'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 16; c.stroke();
    const bands = [['raw', 0, 1], ['good', 1, 2], ['perfect', 2, 3], ['max', 3, 4]];
    for (const [k, i, j] of bands) {
      const s = a0 + STOP[i][1] * TAU + 0.05, e = a0 + STOP[j][1] * TAU - 0.05, q = clamp((fr - STOP[i][1]) / (STOP[j][1] - STOP[i][1]), 0, 1), col = k === 'raw' && st.flare > 0 ? '#ff9a3d' : COL[k];
      c.lineWidth = 8; c.globalAlpha = k === 'raw' ? 0.35 : 0.6; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, R, s, e); c.stroke();
      if (q > 0) { c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, R, s, s + (e - s) * q); c.stroke(); }
    }
    c.globalAlpha = 1; const fa = a0 + STOP[4][1] * TAU + 0.02, fe = a0 + TAU - 0.02; c.lineWidth = 8; c.strokeStyle = COL.burn; c.beginPath(); c.arc(0, 0, R, fa, fe); c.stroke(); // the fire notch
    // needle
    const na = a0 + fr * TAU, nx = Math.cos(na), ny = Math.sin(na); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(nx * (R + 7), ny * (R + 7)); c.strokeStyle = OUT; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.stroke();
    if (stg === 'raw') MAX.art.blob(c, 0, 0, 7, 7, '#fff', 3);
    else if (stg === 'good') { MAX.art.blob(c, 0, 0, 18, 18, COL.good, 3.5); c.beginPath(); c.moveTo(-8, 0); c.lineTo(-2, 6); c.lineTo(9, -6); c.strokeStyle = OUT; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.stroke(); }
    else if (stg === 'perfect') star(c, 0, 1, 22, 5, 0.52, COL.perfect, 3.5);
    else { const hot = near && Math.sin(t * 34) > 0; star(c, 0, 0, 30, 12, 0.74, hot ? '#fff' : near ? COL.burn : COL.max, 4, t * 3); if (near) txt(c, '!', 0, 1, 30, hot ? COL.burn : '#fff'); else txt(c, 'MAX', 0, 1, 15, '#fff', 4); }
    if (stg !== 'raw') { // what pulling it now is worth
      const m = g.mods || {}, v = QX[stg] * ({ good: m.qGood, perfect: m.qPerfect, max: m.qMax }[stg] || 1), s = 'x' + (Math.round(v * 100) / 100);
      c.save(); c.translate(0, R + 16); const k = 1 + pop * 1.4; c.scale(k, k); c.fillStyle = OUT; c.beginPath(); c.roundRect(-25, -12, 50, 24, 12); c.fill(); c.fillStyle = COL[stg]; c.beginPath(); c.roundRect(-22, -9, 44, 18, 9); c.fill(); txt(c, s, 0, 1, s.length > 3 ? 13 : 16, '#fff', 4); c.restore();
    }
    c.restore();
  }
  function beatRing(c, st, f) { // tap when the ring meets the circle
    const ph = S.beatPhase(), off = Math.min(ph, 1 - ph), x = st.x, y = st.y - 22, hot = off < 0.2, r = 30 + (1 - ph) * 34;
    c.save(); c.lineWidth = 8; c.strokeStyle = OUT; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); c.lineWidth = hot ? 6 : 3.5; c.strokeStyle = hot ? '#ffe14d' : '#fff'; c.stroke();
    c.globalAlpha = 0.25 + ph * 0.75; c.lineWidth = 4; c.strokeStyle = '#ffe14d'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = OUT; c.beginPath(); c.roundRect(x - 30, st.y - 94, 60, 14, 7); c.fill(); c.fillStyle = '#9dff7a'; c.beginPath(); c.roundRect(x - 27, st.y - 91, Math.max(6, 54 * clamp(f.chop, 0, 1)), 8, 4); c.fill(); c.restore();
  }

  // ---- Entities ------------------------------------------------------------------------------------------------
  const so = {}; // reused options object
  function drawStation(c, g, st) {
    const it = st.item, lit = g.chefs.some((h) => h.target === st && h.targetOk && !h.loose); c.save(); c.translate(st.x, st.y);
    so.t = now + st.id * 0.37; so.world = g.worldId; so.p = it && it.p ? it.p : st.p; so.active = !!(S.COOKERS[st.type] && it && !it.burnt && st.fire <= 0) || S.boardBusy(st); so.fire = st.fire; so.ing = st.ing; so.dir = st.dir; so.empty = st.type === 'extinguisher' && !it; so.taken = so.empty; so.l = st.joinL; so.r = st.joinR;
    if (st.warn > 0 || st.flare > 0) { c.globalAlpha = 0.4 + 0.3 * Math.sin(now * 16); c.fillStyle = st.flare > 0 ? '#ff6a1f' : '#ffd21f'; c.beginPath(); c.arc(0, -12, 62, 0, TAU); c.fill(); c.globalAlpha = 1; }
    MAX.drawStation(c, st.type, so);
    if (it && st.type !== 'extinguisher' && !(st.type === 'oven' && !it.burnt && st.fire <= 0)) { const k = popScale(st), y = st.type === 'pot' ? -26 : -18; c.save(); c.translate(0, y); c.scale(k, 2 - k); drawItem(c, it, st.type === 'counter' ? 56 : 50); c.restore(); }
    else if (it && st.type === 'oven') { c.save(); c.translate(0, -24); c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.fillStyle = 'rgba(43,16,48,.55)'; c.fill(); drawItem(c, it, 40); c.restore(); }
    if (st.warn > 0) txt(c, '!', 0, -100 + Math.sin(now * 18) * 5, 44, '#ffd21f'); else if (st.flare > 0) txt(c, 'x2', 34, -70, 20, '#ff9a3d');
    if (st.cat && MAX.drawRegulars) MAX.drawRegulars.cat(c, g, st); // Counter Cat sits on top of whatever is there
    if (lit) bracket(c, 1); c.restore();
  }
  function bracket(c, a) { const k = 3 + Math.sin(now * 9) * 2, x0 = -38 - k, x1 = 38 + k, y0 = -58 - k, y1 = 18 + k, l = 19; c.beginPath(); c.moveTo(x0, y0 + l); c.lineTo(x0, y0); c.lineTo(x0 + l, y0); c.moveTo(x1 - l, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + l); c.moveTo(x1, y1 - l); c.lineTo(x1, y1); c.lineTo(x1 - l, y1); c.moveTo(x0 + l, y1); c.lineTo(x0, y1); c.lineTo(x0, y1 - l); c.globalAlpha = a; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fffbe0'; c.stroke(); c.globalAlpha = 1; }
  let ghost = false;
  const co = {}, P_COL = ['#37c8ff', '#ff6bd0'];
  function drawChef(c, g, h) {
    c.save(); c.translate(h.x, h.y); if (!ghost) { c.fillStyle = 'rgba(30,8,36,.28)'; c.beginPath(); c.ellipse(0, 0, 30, 13, 0, 0, TAU); c.fill(); }
    if (g.players === 2 || g.maxT > 0) { c.strokeStyle = g.maxT > 0 ? 'hsl(' + ((now * 400) % 360) + ' 100% 60%)' : P_COL[h.id]; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 33, 15, 0, 0, TAU); c.stroke(); }
    const bob = (g.worldId === 'orbit' ? Math.sin(now * 2.4 + h.id * 2) * 4 - 5 : 0) + (MAX.drawTwists ? MAX.drawTwists.lift(g, h.id) : 0); /* GRAVITY IS OPTIONAL (MAX-044) */ c.translate(0, bob);
    if (h.stun > 0) { c.rotate(Math.sin(now * 30) * 0.12); }
    const side = h.dir === 'left' ? -1 : h.dir === 'right' ? 1 : 0, windup = h.charging && h.chargeT > 0.16 ? 1 : 0;
    const held = () => { if (!h.item) return; c.save(); c.translate(side * 5 - h.fx * 16 * windup * h.charge, -114 - windup * 8 * h.charge + (h.moving ? Math.abs(Math.sin(h.walk)) * -4 : 0)); if (windup) c.rotate(Math.sin(now * 40) * 0.07 * h.charge); drawItem(c, h.item, 50); c.restore(); };
    co.t = now; co.id = h.cook == null ? h.id : h.cook; co.player = h.id; co.charge = windup * h.charge; co.dir = h.dir; co.walk = h.moving ? h.walk : 0; co.carry = !!h.item; co.act = h.chopT; co.dash = h.dashing; co.max = g.maxT > 0; co.sad = h.sad > 0 || h.stun > 0;
    MAX.drawChef(c, co.id, co); if (MAX.oneMore && !ghost) MAX.oneMore.onChef(c, h, now); /* MAX-150: the topper won with a full stamp card */ if (MAX.drawRegulars && !h.item) MAX.drawRegulars.hat(c, h); held(); if (MAX.drawRegulars && h.item) MAX.drawRegulars.hat(c, h);
    if (h.stun > 0.2) for (let i = 0; i < 3; i++) { const a = now * 7 + (i * TAU) / 3; star(c, Math.cos(a) * 30, -112 + Math.sin(a) * 9, 9, 5, 0.5, '#ffd21f', 2.5); }
    if (h.spray) { c.globalAlpha = 0.8; for (let i = 0; i < 6; i++) { const d = 40 + ((now * 420 + i * 27) % 130); MAX.art.blob(c, h.fx * d + Math.sin(i * 9 + now * 20) * d * 0.14, h.fy * d - 36, 6 + d * 0.09, 6 + d * 0.08, '#f4fbff', 0); } }
    c.restore();
  }
  function drawLoose(c, l) {
    const s = 1 - clamp(l.z / 400, 0, 0.5); c.save(); c.translate(l.x, l.y); c.fillStyle = 'rgba(30,8,36,' + 0.3 * s + ')'; c.beginPath(); c.ellipse(0, 4, 22 * s, 10 * s, 0, 0, TAU); c.fill();
    if (!l.fly && l.item.burnt && l.age > 6.5 && Math.sin(now * 20) > 0) { c.restore(); return; }
    c.translate(0, -12 - l.z + (!l.fly && MAX.drawTwists ? MAX.drawTwists.lift(MAX.game, l.uid) : 0)); c.rotate(l.fly ? (l.item.kind === 'plate' ? Math.sin(l.fly.t * 9) * 0.25 : l.fly.t * 9) : l.spin); drawItem(c, l.item, l.fly ? 54 : 48); c.restore();
  }

  // ---- Dining side --------------------------------------------------------------------------------------------------
  // Customers are the cast: drawn big, chest-up behind the counter (MAX-058). Each seat has a colour and number shared with its ticket.
  // regulars.js reads MAX.custLook to put its pills and partners in the right place.
  const cu = {}, CUST_K = 1.35, CUST_FEET = 274, BUB = (MAX.custLook = { k: CUST_K, feet: CUST_FEET, bx: 96, by: 168, br: 38 });
  const SEAT = (MAX.SEAT_COLORS = ['#37c8ff', '#ff9a1f', '#7ee04a', '#ff5fb4', '#ffd21f', '#b07cff']);
  MAX.seatTag = function (c, slot, x, y, r) { if (slot == null) return; c.save(); c.translate(x, y); MAX.art.blob(c, 0, 0, r, r, SEAT[slot % SEAT.length], r * 0.22); txt(c, String(slot + 1), 0, r * 0.06, r * 1.25, '#fff', r * 0.3); c.restore(); };
  const carried = (g, id) => g.chefs.some((h) => h.item && h.item.dish === id);
  function bubble(c, o, x, y, r, hot) {
    const a = arrive.get(o.uid), p = o.patience, low = p < 0.28, shake = low ? Math.sin(now * 34) * 2.4 : 0, k = a == null ? Math.min(1, o.t * 5) : backOut((now - a) * 3.5), leg = MAX.RECIPES[o.recipe] && MAX.RECIPES[o.recipe].legendary; c.save(); c.translate(x + shake, y); c.scale(k, k);
    if (hot) { const q = 1 + 0.06 * Math.sin(now * 12); c.scale(q, q); MAX.art.blob(c, 0, 0, r + 9, r + 9, '#b6ff4a', 4); }
    if (!o.boss) { c.beginPath(); c.moveTo(-r * 0.95, r * 0.15); c.lineTo(-r * 1.35, r * 0.75); c.lineTo(-r * 0.45, r * 0.8); c.closePath(); MAX.art.ink(c, '#fffdf4', 4); }
    MAX.art.blob(c, 0, 0, r, r, leg ? '#fff0a8' : low ? '#ffe3dc' : '#fffdf4', 4);
    c.beginPath(); c.arc(0, 0, r - 5, -Math.PI / 2, -Math.PI / 2 + TAU * p); c.strokeStyle = p > 0.55 ? '#4cc94a' : p > 0.28 ? '#ffb31f' : '#ff3b2f'; c.lineWidth = 6.5; c.lineCap = 'round'; c.stroke();
    MAX.drawDish(c, o.recipe, r * 1.34); if (low) txt(c, '!', r * 0.8, -r * 0.75, 26, '#ff4a3a');
    if (!o.boss) MAX.seatTag(c, o.slot, r * 0.82, r * 0.72, 14);
    if (o.dare) { star(c, -r * 0.75, -r * 0.8, 17, 8, 0.66, COL.max, 3, now); txt(c, 'x3', -r * 0.75, -r * 0.8, 13, '#fff', 3); } c.restore();
  }
  // The bosses' art is drawn big (the story shows it full size); in the dining room each is scaled to fit above the pass (MAX-080, from ui.js).
  const BOSS_FIT = { diner: 0.74, neon: 0.755, inferno: 0.775, volcano: 0.715, orbit: 0.76 };
  /** A boss as the kitchen shows it: fitted to the dining side. MAX.drawBoss is the art at full size. */
  const bossFit = (MAX.bossFit = (c, id, o) => { const s = BOSS_FIT[id] || 0.715; c.save(); c.translate(0, id === 'volcano' ? -24 : -7); c.scale(s, s); MAX.drawBoss(c, id, o); c.restore(); });
  function drawDining(c, g) {
    const b = g.boss, R = MAX.drawRegulars;
    if (b) {
      c.save(); c.beginPath(); c.rect(0, 0, 1600, 262); c.clip(); const y = b.y + (1 - b.rise) * 270, d = b.state === 'defeat' ? b.defT : 0; c.translate(b.x + (b.hurt > 0 ? Math.sin(now * 50) * 7 * b.hurt : 0), y + (d > 1 ? (d - 1) * 260 : 0));
      bossFit(c, b.world, { t: now, hp: b.hp, attack: b.attack, hurt: b.hurt, eat: b.eat }); c.restore();
    }
    for (const o of g.customers) {
      if (o.boss) continue; if (R) R.before(c, g, o); c.save(); const walking = o.state === 'enter' || o.state === 'leave' || o.state === 'angry', wait = o.state === 'wait';
      // Impatient: leans over the counter at you and rocks on the spot. Carrying their dish: they bounce.
      const lean = wait ? clamp((0.4 - o.patience) / 0.3, 0, 1) : 0, hot = wait && !!o.recipe && carried(g, o.recipe), k = CUST_K * (1 + 0.12 * lean + (hot ? 0.04 : 0));
      c.translate(o.x + (lean ? Math.sin(now * 9 + o.uid) * 5 * lean : 0), CUST_FEET + 14 * lean + (walking ? -Math.abs(Math.sin(o.walk)) * 9 : hot ? -Math.abs(Math.sin(now * 7)) * 6 : 0));
      if (walking) c.rotate(Math.sin(o.walk) * 0.05); else if (lean) c.rotate(Math.sin(now * 14 + o.uid) * 0.05 * lean);
      c.scale(k, k);
      if (wait) { if (!arrive.has(o.uid)) { if (arrive.size > 80) arrive.clear(); arrive.set(o.uid, now); } const q0 = (now - arrive.get(o.uid)) / 0.5; if (q0 < 1) { const q = Math.sin(q0 * Math.PI * 3) * (1 - q0) * 0.17; c.scale(1 + q, 1 - q); } } // lands with a squash and a wobble
      cu.t = now + o.uid; cu.mood = o.mood; cu.eat = o.eat; cu.angry = o.state === 'angry' || o.patience < 0.2; if (!(MAX.drawTwists && MAX.drawTwists.customer(c, g, o, cu)) && !(MAX.guests && MAX.guests.figure(c, o, cu))) MAX.drawCustomer(c, o.type, cu); /* or a dog (MAX-044) */ c.restore();
      if (wait && o.recipe) bubble(c, o, o.x + BUB.bx, BUB.by, BUB.br, hot);
      else if (o.state === 'eat') { c.save(); c.translate(o.x + 4, 232); MAX.drawDish(c, o.recipe, 76 * (1 - clamp((o.eatT - 0.5) * 1.6, 0, 0.9))); c.restore(); txt(c, o.dishQ === 'max' ? '♥♥♥' : o.dishQ === 'perfect' ? '♥♥' : '♥', o.x + 70, 150 - o.eatT * 14, 30, '#ff5a8a'); }
    }
    if (b) for (const o of g.customers) if (o.boss) bubble(c, o, o.x, 196, MAX.RECIPES[o.recipe].legendary ? 52 : 45);
  }

  // ---- Dining nook (MAX-059) -------------------------------------------------------------------------------------------------------
  // 'x' tiles under a kitchen are a row of booths. Everyone you serve sits down there to finish their dish, so the room fills as you cook.
  const seated = [], sitC = {};
  MAX.on('shiftstart', () => (seated.length = 0));
  function nook(g) {
    const lv = g.level; if (!lv) return null; if (lv._nook !== undefined) return lv._nook;
    const ds = g.stations.filter((s) => s.type === 'decor'); if (!ds.length) return (lv._nook = null);
    const r0 = Math.min(...ds.map((s) => s.row)), r1 = Math.max(...ds.map((s) => s.row)), c0 = Math.min(...ds.map((s) => s.col)), c1 = Math.max(...ds.map((s) => s.col));
    const x0 = S.OX + c0 * S.T, x1 = S.OX + (c1 + 1) * S.T, y0 = S.OY + r0 * S.T, y1 = S.OY + (r1 + 1) * S.T, n = Math.max(1, Math.floor((x1 - x0 - 120) / 230)), step = (x1 - x0 - 120) / n;
    const sets = [], seats = []; for (let i = 0; i < n; i++) { const x = x0 + 60 + step * (i + 0.5); sets.push(x); seats.push(x - 30, x + 30); }
    return (lv._nook = { x0, x1, y0, y1, sets, seats });
  }
  MAX.on('serve', (d) => {
    const g = MAX.game; if (!d || d.boss || !g || !g.level) return; const n = nook(g), o = g.customers.find((q) => q.uid === d.uid); if (!n || !o) return;
    for (let i = seated.length - 1; i >= 0; i--) if (seated[i].t0 != null && now > seated[i].t0 + seated[i].life) seated.splice(i, 1);
    const busy = new Set(seated.map((q) => q.seat)), free = n.seats.map((_, i) => i).filter((i) => !busy.has(i)); if (!free.length) return; // full house
    seated.push({ uid: d.uid, seat: free[(d.uid * 7) % free.length], type: o.type, recipe: d.recipe, q: d.q, t0: null, life: 28 + (d.uid % 7) * 2 }); // sits once done at the pass
  });
  function drawNook(c, g) {
    const n = nook(g); if (!n) return; for (const q of seated) if (q.t0 == null && !g.customers.some((o) => o.uid === q.uid && (o.state === 'eat' || o.state === 'wait'))) q.t0 = now; // never in two places at once
    const A = MAX.art, w = n.x1 - n.x0, h = n.y1 - n.y0, by = n.y0 + 58; // the tutorial bar covers the strip's lower half
    c.fillStyle = 'rgba(43,16,48,.16)'; c.fillRect(n.x0, n.y0, w, h);
    const sh = c.createLinearGradient(0, n.y0, 0, n.y0 + 34); sh.addColorStop(0, 'rgba(43,16,48,.35)'); sh.addColorStop(1, 'rgba(43,16,48,0)'); c.fillStyle = sh; c.fillRect(n.x0, n.y0, w, 34);
    if (MAX.drawProp) { c.save(); c.translate(n.x0 + 40, n.y0 + 74); c.scale(0.8, 0.8); MAX.drawProp(c, 'plant', '#e5383b'); c.restore(); c.save(); c.translate(n.x1 - 40, n.y0 + 74); c.scale(0.8, 0.8); MAX.drawProp(c, 'plant', '#1fb8b0'); c.restore(); }
    n.sets.forEach((x, i) => {
      if (MAX.drawProp) { c.save(); c.translate(x, by); c.scale(1, 0.8); MAX.drawProp(c, 'booth', i % 2 ? '#e5383b' : '#1fb8b0'); c.restore(); }
      for (const q of seated) { // the diners at this table, on their own seat
        if (n.seats[q.seat] == null || Math.abs(n.seats[q.seat] - x) > 40) continue; const a = q.t0 == null ? -1 : now - q.t0; if (a < 0 || a > q.life) continue;
        const pop = a < 0.35 ? backOut(a / 0.35) : a > q.life - 0.4 ? clamp((q.life - a) / 0.4, 0, 1) : 1; c.save(); c.translate(n.seats[q.seat], by + 20 - Math.abs(Math.sin(now * 3 + q.seat)) * 3); c.scale(0.7 * pop, 0.7 * pop);
        sitC.t = now + q.seat; sitC.mood = 1; sitC.eat = Math.sin(now * 5 + q.seat) > 0.2 ? 1 : 0; sitC.angry = false; MAX.drawCustomer(c, q.type, sitC); c.restore();
      }
      A.rr(c, x - 74, by + 2, 148, 20, 9, '#fff6e6', 4);
      for (const q of seated) { if (n.seats[q.seat] == null || Math.abs(n.seats[q.seat] - x) > 40) continue; const a = q.t0 == null ? -1 : now - q.t0; if (a < 0 || a > q.life) continue;
        const left = 1 - clamp(a / (q.life - 1.5), 0, 0.85); c.save(); c.translate(n.seats[q.seat], by + 8); MAX.drawDish(c, q.recipe, 36 * left); c.restore();
        const hp = (a * 0.6 + q.seat * 0.37) % 2; if (hp < 1) { c.globalAlpha = Math.sin(hp * Math.PI); txt(c, q.q === 'max' ? '♥♥' : '♥', n.seats[q.seat] + 22, by - 44 - hp * 22, 20, '#ff5a8a'); c.globalAlpha = 1; } }
    });
  }

  // ---- Hazards ------------------------------------------------------------------------------------------------------------
  const THING = {
    slam(c) { const A = MAX.art; A.rr(c, -9, -190, 18, 110, 8, '#dfe6ee', 4); A.poly(c, [[-34, -84], [34, -84], [26, -52], [-26, -52]], '#dfe6ee', 4); for (let i = -1; i <= 1; i++) A.rr(c, i * 25 - 7, -60, 14, 58, 6, '#f4f8fc', 4); },
    lavabomb(c) { MAX.art.blob(c, 0, -26, 30, 28, '#5a2a2a', 5); MAX.art.blob(c, -4, -30, 15, 12, '#ff7a1f', 0); MAX.art.blob(c, 10, -16, 7, 6, '#ffd21f', 0); },
    meteor(c) { MAX.art.blob(c, 0, -28, 32, 30, '#b7b3d6', 5); MAX.art.blob(c, -9, -34, 8, 7, '#8d88b5', 0); MAX.art.blob(c, 11, -20, 6, 5, '#8d88b5', 0); MAX.art.shine(c, -14, -46, 8, 4, -0.6, 0.7); },
    lava(c) { MAX.art.blob(c, 0, -24, 22, 26, '#ff5a2f', 5); },
    meatball(c, roll) { c.translate(0, -34); c.rotate(roll); MAX.art.blob(c, 0, 0, 42, 42, '#9a4a2c', 5); for (const [x, y, r] of [[-14, -12, 8], [16, -6, 6], [-4, 18, 9], [12, 18, 5]]) MAX.art.blob(c, x, y, r, r * 0.8, '#c96a3c', 0); MAX.art.blob(c, -20, 6, 5, 3, '#4f9b46', 0); MAX.art.blob(c, 4, -24, 5, 3, '#4f9b46', 0); },
    truck(c, roll, s) { const A = MAX.art; c.scale(s, 1); A.rr(c, -72, -78, 88, 62, 8, '#e5383b', 5); A.rr(c, 14, -60, 46, 44, 10, '#ffd21f', 5); A.rr(c, 32, -52, 22, 18, 4, '#bfe6ff', 3.5); for (const x of [-48, -14, 38]) { A.blob(c, x, -12, 14, 14, '#3a2a44', 4); A.blob(c, x, -12, 5, 5, '#dfe6ee', 0); } A.rr(c, -62, -58, 66, 12, 4, '#fff3dc', 0); },
  };
  function hazardFloor(c, g, h) {
    const w = clamp(h.t / h.warn, 0, 1), live = h.phase === 'live', blink = 0.5 + 0.5 * Math.sin(now * (10 + w * 22)); c.save();
    if (h.shape === 'circle') {
      c.translate(h.x, h.y); c.scale(1, 0.87);
      if (h.puddle && live) { const a = Math.min(1, (h.live - h.lt) * 2); c.globalAlpha = a; MAX.art.blob(c, 0, 0, h.r, h.r, '#e8371f', 5); MAX.art.blob(c, Math.sin(now * 2) * 12, 6, h.r * 0.6, h.r * 0.5, '#ff8a1f', 0); MAX.art.blob(c, -h.r * 0.3, -h.r * 0.3, 9, 7, '#ffd21f', 0); }
      else if (h.pull && live) { for (let i = 0; i < 5; i++) { c.globalAlpha = 0.3 + i * 0.16; c.save(); c.rotate(now * (3 + i)); MAX.art.blob(c, 0, 0, h.r * (1.5 - i * 0.28), h.r * (1.2 - i * 0.24), ['#5a2fb0', '#7a3fe0', '#a85cff', '#3a1470', '#12041f'][i], 0); c.restore(); } }
      else if (!live) { c.globalAlpha = 0.28 + 0.2 * blink; c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(0, 0, h.r, 0, TAU); c.fill(); c.globalAlpha = 0.55; c.beginPath(); c.arc(0, 0, h.r * w, 0, TAU); c.fill(); c.globalAlpha = 1; c.setLineDash([18, 11]); c.lineDashOffset = -now * 60; c.lineWidth = 6; c.strokeStyle = blink > 0.5 ? '#fff' : '#ff2a2a'; c.beginPath(); c.arc(0, 0, h.r, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, '!', 0, 2, 46, '#fff'); }
      else { c.globalAlpha = 1 - h.lt / h.live; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, h.r * (1 + h.lt), 0, TAU); c.fill(); }
      if (h.kind === 'tractor' && !live) { c.globalAlpha = 0.3; c.fillStyle = '#8dff9a'; c.beginPath(); c.moveTo(-h.r, 0); c.lineTo(800 - h.x - 30, 190 - h.y); c.lineTo(800 - h.x + 30, 190 - h.y); c.lineTo(h.r, 0); c.fill(); }
    } else if (h.shape === 'lane' || h.shape === 'beam') {
      const row = h.axis === 'row', x = row ? 0 : h.x - h.w, y = row ? h.y - h.w : 260, W = row ? 1600 : h.w * 2, H = row ? h.w * 2 : 640;
      if (!live) { c.globalAlpha = 0.22 + 0.22 * blink; c.fillStyle = '#ff2a2a'; c.fillRect(x, y, W, H); c.globalAlpha = 0.9; c.fillStyle = blink > 0.5 ? '#fff' : '#ffd21f'; const n = row ? 12 : 6, s = Math.sign((h.to || 1) - (h.from || 0)); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; c.save(); c.translate(row ? x + W * q : h.x, row ? h.y : y + H * q); if (h.shape === 'lane') { c.rotate(row ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2); c.beginPath(); c.moveTo(-12, -14); c.lineTo(12, 0); c.lineTo(-12, 14); c.fill(); } else txt(c, '!', 0, 0, 34, '#fff'); c.restore(); } }
      else if (h.shape === 'beam') { const a = 1 - h.lt / h.live; c.globalAlpha = a; const fire = h.kind === 'firebreath'; c.fillStyle = fire ? '#ff5a1f' : '#ff2ff0'; c.fillRect(x, 130, W, 770); c.fillStyle = fire ? '#ffd21f' : '#ffffff'; c.fillRect(x + W * 0.28, 130, W * 0.44, 770); }
    }
    c.restore();
  }
  function hazardAir(c, g, h) {
    c.save();
    if (h.shape === 'circle' && THING[h.kind] && !(h.puddle && h.phase === 'live')) { const left = h.phase === 'warn' ? h.warn - h.t : 0; if (left < 0.4) { c.globalAlpha = h.phase === 'live' ? 1 - h.lt / h.live : 1; c.translate(h.x, h.y - left * 1700); THING[h.kind](c); } }
    else if (h.shape === 'lane' && h.phase === 'live') { const row = h.axis === 'row', s = Math.sign(h.to - h.from); c.translate(row ? h.pos || h.from : h.x, (row ? h.y : h.pos || h.from) + 20); THING[h.kind](c, ((h.pos || 0) / 42) * s, s); }
    else if (h.shape === 'ring' && h.phase === 'live') { c.beginPath(); c.rect(0, 255, 1600, 645); c.clip(); c.globalAlpha = clamp((h.live - h.lt) * 2, 0, 1) * 0.9; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.lineWidth = 40; c.strokeStyle = h.kind === 'burp' ? '#b7e84a' : '#2ff0ff'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); }
    else if (h.phase === 'warn' && (h.shape === 'ring' || h.shape === 'all')) { const r = 60 + 30 * Math.sin(now * 20); c.globalAlpha = 0.7; c.lineWidth = 12; c.strokeStyle = '#ff2a2a'; c.beginPath(); c.arc(800, 300, r + 60, 0, TAU); c.stroke(); }
    c.restore();
  }
  let dark = null;
  function blackout(c, g, a) {
    if (!dark) { dark = document.createElement('canvas'); dark.width = 400; dark.height = 225; } const k = dark.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, 400, 225); k.fillStyle = 'rgba(6,2,18,' + 0.93 * a + ')'; k.fillRect(0, 66, 400, 159); k.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const q = k.createRadialGradient(x / 4, y / 4, r / 10, x / 4, y / 4, r / 4); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = q; k.fillRect((x - r) / 4, (y - r) / 4, r / 2, r / 2); };
    for (const h of g.chefs) hole(h.x, h.y - 40, 240); for (const s of g.stations) if (s.fire > 0 || (S.COOKERS[s.type] && s.item)) hole(s.x, s.y - 30, 130); c.drawImage(dark, 0, 0, 1600, 900);
  }

  // ---- Overlays ----------------------------------------------------------------------------------------------------------------
  function drawAim(c, h) {
    const a = h.aim; if (!a) return; const n = 9, hgt = 60 + 60 * h.charge, col = a.lock ? '#9dff7a' : '#fff'; c.save();
    for (let i = 1; i <= n; i++) { const k = i / (n + 0.6), off = (now * 2.4) % (1 / n), q = Math.min(1, k + off); MAX.art.blob(c, h.x + (a.x - h.x) * q, h.y - 40 * (1 - q) + (a.y - h.y) * q - 4 * hgt * q * (1 - q) * 0.6, 6, 6, col, 2.5); }
    c.translate(a.x, a.y - (a.lock && a.lock.type ? 16 : 0)); const r = a.lock ? 40 + Math.sin(now * 14) * 4 : 27; c.scale(1, a.lock ? 1 : 0.7); c.lineWidth = 11; c.strokeStyle = OUT; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 5.5; c.strokeStyle = col; c.stroke();
    if (a.lock) for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(r - 8, 0); c.lineTo(r + 13, 0); c.lineWidth = 10; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); }
    c.restore();
    c.save(); c.fillStyle = OUT; c.beginPath(); c.roundRect(h.x - 32, h.y + 12, 64, 13, 6); c.fill(); c.fillStyle = h.charge > 0.98 ? '#ff3d9e' : '#ffd21f'; c.beginPath(); c.roundRect(h.x - 29, h.y + 15, Math.max(5, 58 * h.charge), 7, 3); c.fill(); c.restore();
  }
  function drawTaco(c, q) {
    c.save(); c.translate(q.x, q.y); c.globalAlpha = 0.3; c.fillStyle = '#2b1030'; c.beginPath(); c.ellipse(0, 62, 34, 11, 0, 0, TAU); c.fill(); c.globalAlpha = 0.4; star(c, 0, 0, 74 + Math.sin(now * 8) * 6, 12, 0.6, '#fff3a0', 0, now * 1.5); c.globalAlpha = 1; c.rotate(Math.sin(now * 6) * 0.22);
    if (q.life < 0.25 && Math.sin(now * 26) > 0.3) c.globalAlpha = 0.5;
    if (MAX.art.goldenTaco) MAX.art.goldenTaco(c, { t: now }); else { c.beginPath(); c.arc(0, 16, 40, Math.PI, 0); c.closePath(); MAX.art.ink(c, '#ffd21f', 5); txt(c, 'TACO', 0, 2, 17, '#fff'); } c.restore();
  }

  // ---- Frame ----------------------------------------------------------------------------------------------------------------------
  const order = [], TALL = { grill: 1, fryer: 1, oven: 1, pot: 1, crate: 1, extinguisher: 1, pan: 1 };
  const hidden = (g, h) => { for (const dx of [-20, 20]) { const s = S.stationAt(h.x + dx, h.y + 56); if (s && TALL[s.type]) return true; } return false; };
  function world(c, g) {
    if (MAX.drawTwists) MAX.drawTwists.tick(now); if (MAX.drawJudge) MAX.drawJudge.tick(now);
    MAX.drawBackdrop(c, g.worldId, now); c.save(); c.translate(160, 260); MAX.drawFloor(c, g.worldId); c.restore();
    for (const st of g.stations) if (st.type === 'belt') { c.save(); c.translate(st.x, st.y); so.t = now; so.world = g.worldId; so.dir = st.dir; so.p = 0; so.active = true; so.fire = 0; so.ing = null; MAX.drawStation(c, 'belt', so); c.restore(); }
    const q = g.gimmick; if (q && q.kind === 'conveyor' && !q.on && Math.sin(now * 16) > 0) { c.fillStyle = 'rgba(255,225,77,.35)'; for (const s of g.stations) if (s.type === 'belt') c.fillRect(s.x - 40, s.y - 40, 80, 80); }
    if (MAX.drawRegulars) { MAX.drawRegulars.tick(now); MAX.drawRegulars.under(c, g); } // the Tasteburst
    if (MAX.fx && MAX.fx.drawUnder) MAX.fx.drawUnder(c);
    for (const h of g.hazards) hazardFloor(c, g, h);
    drawDining(c, g);
    order.length = 0; for (const s of g.stations) if (s.type !== 'belt' && s.type !== 'decor') { s._y = s.y + 14; order.push(s); } for (const h of g.chefs) { h._y = h.y; order.push(h); } for (const l of g.items) { l._y = l.y + l.z * 0.8; order.push(l); }
    order.sort((a, b) => a._y - b._y);
    for (const o of order) { if (o.type) drawStation(c, g, o); else if (o.prev) drawChef(c, g, o); else drawLoose(c, o); }
    drawNook(c, g); // below the bottom counter, so in front of it; no chef or loose item can be down there
    for (const h of g.chefs) if (hidden(g, h)) { ghost = true; c.globalAlpha = 0.55; drawChef(c, g, h); c.globalAlpha = 1; ghost = false; } // never lose the player behind an appliance
    if (MAX.drawRegulars) { for (const o of g.customers) if (o.special || o.line || g.hush) MAX.drawRegulars.after(c, g, o); MAX.drawRegulars.hush(c, g); MAX.drawRegulars.phone(c, g); } // their pills and lines sit over the pass
    if (MAX.drawHappenings) MAX.drawHappenings.draw(c, g, now); // walk-in bubbles, the birthday hat, the Pigeon Inspector (MAX-029)
    for (const h of g.hazards) hazardAir(c, g, h);
    for (const h of g.chefs) if (h.loose && !h.item) { c.save(); c.translate(h.loose.x, h.loose.y - 8); c.lineWidth = 9; c.strokeStyle = OUT; c.beginPath(); c.arc(0, 0, 31 + Math.sin(now * 9) * 2, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fffbe0'; c.stroke(); c.restore(); }
    const bo = g.hazards.find((h) => h.kind === 'blackout' && h.phase === 'live'); if (bo) blackout(c, g, clamp(Math.min(bo.lt * 3, (bo.live - bo.lt) * 2), 0, 1));
    for (const st of g.stations) { const f = st.item; if (!f || f.kind !== 'food' || st.fire > 0 || f.burnt) continue; if (f.cooker && S.COOKERS[st.type]) gauge(c, g, st, f, now); else if (st.type === 'board' && S.choppable(f) && g.chefs.some((h) => h.actTarget === st && !h.item)) beatRing(c, st, f); }
    for (const st of g.stations) if (st.fire > 0) { c.fillStyle = OUT; c.beginPath(); c.roundRect(st.x - 30, st.y - 98, 60, 13, 6); c.fill(); c.fillStyle = '#ff6a1f'; c.beginPath(); c.roundRect(st.x - 27, st.y - 95, 54 * clamp(st.fire, 0.1, 1), 7, 3); c.fill(); }
    for (const h of g.chefs) if (h.charging && h.aim) drawAim(c, h);
    if (g.taco) drawTaco(c, g.taco); if (q && !q.on && q.kind === 'quake') txt(c, 'RUMBLE...', 800 + Math.sin(now * 60) * 4, 540, 54, '#ffd21f');
    if (MAX.drawTwists) MAX.drawTwists.under(c, g);
    if (MAX.fx && MAX.fx.drawOver) MAX.fx.drawOver(c);
    if (MAX.drawTwists) MAX.drawTwists.over(c, g); // the TWIST! card (MAX-044)
    if (MAX.drawJudge) MAX.drawJudge.over(c, g); // the Tasteburst Judge (MAX-044)
  }
  let lastT = 0;
  MAX.render = function (c) {
    const g = MAX.game, t = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; if (g.mode !== 'pause') now += clamp(t - lastT, 0, 0.1); lastT = t;
    c.save(); if (!g.level) { MAX.drawBackdrop(c, 'diner', now); c.restore(); return; }
    if (MAX.fx && MAX.fx.apply) MAX.fx.apply(c); world(c, g); c.restore();
  };
})();
