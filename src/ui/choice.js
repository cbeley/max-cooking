// The choice on the VN stage (MAX-123, docs/story/choices.md 8.3): 2 or 3 order tickets clip onto a rail above the text box.
// TAG tickets carry the speaker's face, BIG ones are gold and land with a stamp, a TIMED one has a lit fuse along the rail.
// Keys 1 2 3, arrows and Space or Enter, mouse, pad (stick and A). Nothing is pre-selected, and the first presses after the tickets land are
// ignored, so a held key never picks by accident. After the pick: ORDER UP!, the others slide away, and a toast says who noticed.
// src/ui/vn.js owns the scene and calls this. Owner: UI engineer.
//
// MAX.choiceUI = { start(node, o), update(dt) -> option once the flourish is over, draw(c), key(code), pointer(type, x, y), pad(dir), toast(text), drawToast(c), active }
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { W, TAU, OUT, C, LOUD, clamp, backOut, easeOut, reduced, sfx, measure, txt, wrap, rr, at, keycap } = K;
  // The rail hangs low, between the speaker's chin and the text box, so the face stays in view while you choose (MAX-137).
  const RAIL = { x: 110, y: 486, w: 1380 }, TH = 150, BOX = 694, LAND = 0.5, ARM = 0.3, FLOURISH = 0.8, TOAST = 2.5;
  let q = null, note = null, bits = [];

  const kindOf = (node) => String(node.kind || 'say').split(':')[0];
  const fuseOf = (node) => (kindOf(node) === 'timed' ? +String(node.kind).split(':')[1] || 5 : 0);
  /** Where ticket i of n hangs: { x, y, w, h } (x, y: top centre, at the clip). */
  function spot(i, n) { const w = n === 3 ? 420 : 520, gap = n === 3 ? 46 : 90, x0 = W / 2 - ((n - 1) * (w + gap)) / 2; return { x: x0 + i * (w + gap), y: RAIL.y + 10, w, h: TH }; }

  function start(node, o) {
    o = o || {}; const opts = node.options.filter((x) => x && x.label); q = { node, opts, kind: kindOf(node), fuse: fuseOf(node), t: 0, sel: -1, hover: -1, picked: -1, pt: 0, swing: opts.map((_, i) => (i % 2 ? -1 : 1) * 0.22), vs: opts.map(() => 0), o };
    sfx('card'); if (q.kind === 'big') sfx('boss_wind'); return q;
  }
  const ready = () => q && q.picked < 0 && q.t > LAND + ARM;
  function choose(i) {
    if (!q || q.picked >= 0 || i < 0 || i >= q.opts.length) return; q.picked = i; q.pt = 0; q.sel = i; sfx('stamp'); sfx('serve'); const s = spot(i, q.opts.length);
    if (!reduced()) for (let k = 0; k < 46; k++) { const a = Math.random() * TAU, v = 260 + Math.random() * 520; bits.push({ x: s.x, y: s.y + 80, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: Math.random() * TAU, life: 0.9 + Math.random() * 0.6, t: 0, col: ['#ff3d7f', '#ffd23f', '#3ddcff', '#7ed957', '#b06bff', '#fff'][k % 6] }); }
  }
  function update(dt) {
    for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.vx *= 1 - dt * 1.5; b.r += dt * 8; } bits = bits.filter((b) => b.t < b.life);
    if (note) { note.t += dt; if (note.t > TOAST + 0.6) note = null; }
    if (!q) return null; q.t += dt;
    for (let i = 0; i < q.swing.length; i++) { const k = reduced() ? 0 : 1; q.vs[i] += (-q.swing[i] * 70 - q.vs[i] * 5) * dt; q.swing[i] = (q.swing[i] + q.vs[i] * dt) * k; }
    if (q.picked < 0 && q.fuse && q.t > LAND && q.t - LAND >= q.fuse) { const i = q.opts.findIndex((x) => x.timeout); choose(i >= 0 ? i : q.opts.length - 1); }
    if (q.picked >= 0) { q.pt += dt; if (q.pt >= (reduced() ? 0.35 : FLOURISH)) { const o = q.opts[q.picked]; q = null; if (o.toast) toast(o.toast); return o; } }
    return null;
  }
  function toast(text) { note = { text, t: 0 }; sfx('trick'); }

  // ---- input ----
  function move(d) { if (!q || q.picked >= 0) return; q.sel = q.sel < 0 ? (d > 0 ? 0 : q.opts.length - 1) : (q.sel + d + q.opts.length) % q.opts.length; q.swing[q.sel] += reduced() ? 0 : 0.05 * d; sfx('ui_move'); }
  function key(code) {
    if (!q) return; const n = /^(?:Digit|Numpad)([1-3])$/.exec(code);
    if (n) { if (ready()) choose(+n[1] - 1); return; }
    if (code === 'ArrowLeft' || code === 'KeyA') return move(-1); if (code === 'ArrowRight' || code === 'KeyD') return move(1);
    if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter' || code === 'pad') { if (ready() && q.sel >= 0) choose(q.sel); else if (ready() && q.sel < 0) move(1); }
  }
  const under = (x, y) => { if (!q) return -1; for (let i = 0; i < q.opts.length; i++) { const s = spot(i, q.opts.length); if (x > s.x - s.w / 2 && x < s.x + s.w / 2 && y > s.y && y < s.y + s.h + 20) return i; } return -1; };
  function pointer(type, x, y) { if (!q) return; const i = under(x, y); if (type === 'move') { if (i >= 0 && i !== q.hover && q.picked < 0) { q.sel = i; sfx('ui_move'); } q.hover = i; return; } if (type === 'down' && i >= 0 && ready()) choose(i); }
  function pad(dir) { if (dir === 'Left') move(-1); else if (dir === 'Right') move(1); else if (dir === 'ok') key('pad'); }

  // ---- drawing ----
  const lines = (c, s, w) => { let z = 40, ln = wrap(c, s, z, w); while ((ln.length > 2 || (ln.length > 1 && z > 36) || ln.some((l) => measure(c, l, '900 ' + z + 'px ' + LOUD) > w)) && z > 24) { z -= 2; ln = wrap(c, s, z, w); } return { z, ln }; };
  function ticket(c, o, i, n) {
    const s = spot(i, n), big = q.kind === 'big', tag = q.kind === 'tag' && o.who, lit = q.sel === i && q.picked < 0, gone = q.picked >= 0 && q.picked !== i, chosen = q.picked === i;
    const drop = reduced() ? 1 : backOut(clamp((q.t - i * 0.08) / LAND, 0, 1)), out = gone ? easeOut(Math.min(1, q.pt / 0.35)) : 0, lift = lit ? -14 : 0;
    if (drop <= 0.01 || out >= 1) return;
    c.save(); c.globalAlpha *= 1 - out; c.translate(s.x, s.y - (1 - drop) * 520 + out * 320 + lift); c.rotate(reduced() ? 0 : q.swing[i] + (chosen ? -0.03 : 0)); if (chosen) { const k = 1 + 0.08 * Math.sin(Math.min(1, q.pt / 0.25) * Math.PI); c.scale(k, k); }
    // clip and string
    c.fillStyle = OUT; c.fillRect(-4, -14, 8, 26); rr(c, -30, -20, 60, 22, 6, '#c9ccd6', 4);
    const w = s.w, h = s.h, paper = big ? '#ffd54a' : '#fff8e6', head = big ? C.orange : C.red;
    // shadow, paper with a torn bottom edge
    const torn = (dx, dy) => { c.beginPath(); c.moveTo(-w / 2 + dx, 8 + dy); c.lineTo(w / 2 + dx, 8 + dy); c.lineTo(w / 2 + dx, h + dy); for (let k = 0, m = 14; k <= m; k++) c.lineTo(w / 2 - (k * w) / m + dx, h + dy - (k % 2 ? 12 : 0)); c.closePath(); };
    torn(8, 10); c.fillStyle = 'rgba(30,8,36,.4)'; c.fill(); torn(0, 0); c.fillStyle = paper; c.fill(); c.lineWidth = lit || chosen ? 9 : 6; c.lineJoin = 'round'; c.strokeStyle = lit || chosen ? C.yellow : OUT; c.stroke(); if (lit || chosen) { c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); }
    c.save(); torn(0, 0); c.clip(); c.fillStyle = head; c.fillRect(-w / 2, 8, w, 40); c.fillStyle = 'rgba(43,16,48,.12)'; for (let y = 78; y < h - 16; y += 30) c.fillRect(-w / 2 + 24, y, w - 48, 2); c.restore();
    keycap(c, String(i + 1), -w / 2 + 34, 28, 30);
    txt(c, big ? 'BIG ORDER' : q.kind === 'timed' ? 'QUICK!' : q.kind === 'tag' ? 'TAG IN' : q.kind === 'do' ? 'ORDER' : 'SAY', 18, 28, 22, { max: w - 120 });
    let tx = 0, tw = w - 56; if (tag) { MAX.vn.face(c, o.who, -w / 2 + 64, 93, 40, { mood: 'happy' }); tx = 58; tw = w - 170; }
    const { z, ln } = lines(c, o.label, tw), lh = z * 1.08, y0 = 93 - ((ln.length - 1) * lh) / 2; ln.forEach((l, j) => txt(c, l, tx, y0 + j * lh, z, { fill: OUT, lw: 0 }));
    if (chosen) { const k = clamp(q.pt / 0.16, 0, 1), sc = reduced() ? 1 : 2.4 - 1.4 * easeOut(k); c.globalAlpha *= Math.min(1, k * 3); at(c, w / 2 - 128, h - 44, -0.14, sc, () => { rr(c, -118, -32, 236, 64, 10, 'rgba(255,248,230,.85)', 7, C.red); rr(c, -110, -24, 220, 48, 6, null, 3, C.red); txt(c, 'ORDER UP!', 0, 2, 38, { fill: C.red, lw: 0, max: 200 }); }); }
    c.restore();
  }
  function fuse(c) {
    const left = clamp(1 - (q.t - LAND) / q.fuse, 0, 1), x0 = RAIL.x + 40, x1 = RAIL.x + RAIL.w - 40, xe = x0 + (x1 - x0) * left, y = RAIL.y, t = reduced() ? 0 : ui.t;
    c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#6b4a2a'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    c.strokeStyle = '#e8c27a'; c.beginPath(); c.moveTo(x0, y); c.lineTo(xe, y); c.stroke();
    if (q.picked < 0 && q.t > LAND) { at(c, xe, y, t * 9, 1 + 0.2 * Math.sin(t * 40), () => { MAX.fx.starPath(c, 22, 6, 0.45); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }); txt(c, Math.ceil(left * q.fuse), x1 + 30, y - 2, 40, { fill: C.yellow }); }
  }
  function draw(c) {
    if (q) {
      const a = clamp(q.t / 0.2, 0, 1), out = q.picked >= 0 ? easeOut(Math.min(1, q.pt / 0.5)) : 0; c.save(); c.globalAlpha *= a * (1 - out * 0.7);
      const sh = c.createLinearGradient(0, RAIL.y - 64, 0, RAIL.y); sh.addColorStop(0, 'rgba(30,8,36,0)'); sh.addColorStop(1, 'rgba(30,8,36,.38)'); c.fillStyle = sh; c.fillRect(0, RAIL.y - 64, W, BOX - RAIL.y + 64); // a shade so the tickets read over any portrait, fading out before the chin
      rr(c, RAIL.x, RAIL.y - 9, RAIL.w, 18, 9, '#d7dae3', 5); c.fillStyle = '#fff'; c.fillRect(RAIL.x + 14, RAIL.y - 5, RAIL.w - 28, 3);
      const ask = String(q.node.ask || 'Your call').toUpperCase(), aw = Math.min(760, measure(c, ask, '900 34px ' + LOUD) + 60); at(c, W / 2, RAIL.y - 42, -0.015, 1, () => { rr(c, -aw / 2, -27, aw, 54, 14, q.kind === 'big' ? C.orange : C.purple, 5); txt(c, ask, 0, 1, 34, { max: aw - 40 }); });
      if (q.fuse) fuse(c); c.restore();
      q.opts.forEach((o, i) => ticket(c, o, i, q.opts.length));
      if (ready()) { c.save(); c.globalAlpha *= clamp((q.t - LAND - ARM) / 0.3, 0, 1); const r = MAX.vn && MAX.vn.seat === 0; txt(c, MAX.touch && MAX.touch.used ? 'TAP A TICKET' : (q.opts.length > 2 ? 'PRESS 1, 2, 3' : 'PRESS 1, 2') + ' OR CLICK', r ? RAIL.x + RAIL.w - 4 : RAIL.x + 4, RAIL.y - 40, 24, { align: r ? 'right' : 'left', max: 290 }); /* away from the speaker's chin */ c.restore(); }
    }
    for (const b of bits) at(c, b.x, b.y, b.r, 1, () => { c.globalAlpha = clamp(1 - b.t / b.life, 0, 1) * 2; c.fillStyle = b.col; c.fillRect(-7, -4, 14, 8); });
  }
  /** "Encora will remember that." Centred just above the text box, where the eye already is, for 2.5 s (MAX-171: up by SKIP it sat on
   *  the dimmed portraits' hats and read as part of the faded scenery). A pink rim marks it as the game talking, not the art. */
  function drawToast(c) {
    if (!note) return; const k = reduced() ? 1 : backOut(clamp(note.t / 0.3, 0, 1)), a = clamp((TOAST + 0.6 - note.t) / 0.3, 0, 1); if (a <= 0) return;
    const z = 28, max = 520, ln = wrap(c, note.text, z, max, true), w = Math.min(max, Math.max(...ln.map((l) => measure(c, l, 'bold ' + z + 'px ' + K.BODY)))) + 96, h = ln.length * z * 1.2 + 34, x = 800 - w / 2, y = 694 - 58 - h; // the text box starts at 694; its name tag stands 45 px above it
    c.save(); c.globalAlpha *= a; at(c, x + w / 2, y + h / 2, 0.015, Math.max(0.01, k), () => {
      rr(c, -w / 2 + 6, -h / 2 + 8, w, h, 16, 'rgba(30,8,36,.45)'); rr(c, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 22, C.pink); rr(c, -w / 2, -h / 2, w, h, 16, '#fff8e6', 6); c.beginPath(); c.arc(-w / 2 + 40, 0, 22, 0, TAU); c.fillStyle = C.pink; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); txt(c, '!', -w / 2 + 40, 1, 30);
      ln.forEach((l, j) => txt(c, l, -w / 2 + 74, (j - (ln.length - 1) / 2) * z * 1.2, z, { body: true, align: 'left' }));
    }); c.restore();
  }
  MAX.choiceUI = { start, update, draw, drawToast, key, pointer, pad, toast, choose, get active() { return !!q; }, get state() { return q && { kind: q.kind, sel: q.sel, picked: q.picked, ready: ready(), n: q.opts.length, ids: q.opts.map((o) => o.id), fuse: q.fuse, id: q.node.choice }; } };
})();
