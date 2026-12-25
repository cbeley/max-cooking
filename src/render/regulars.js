// Draws what makes a regular readable at a glance (MAX-042): a quirk pill under the order bubble, their lines, Rita beside
// Wendell, the blogger's scrolling story, Counter Cat on her counter and the Tasteburst. Reads MAX.game only. Owner: gameplay engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), TAU = Math.PI * 2, OUT = '#2b1030';
  const FONT = '"Archivo Black","Arial Black","Helvetica Neue",Impact,sans-serif', BODY = 'Nunito,"Trebuchet MS","Helvetica Neue",Arial,sans-serif';
  const GOOD = '#37d67a', BAD = '#ff3b4e', GOLD = '#ffd21f', PINK = '#ff3d9e';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let now = 0;

  function txt(c, s, x, y, size, fill, o) {
    c.font = (o && o.body ? '700 ' : '900 ') + size + 'px ' + (o && o.body ? BODY : FONT); c.textAlign = (o && o.align) || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (!(o && o.flat)) { c.lineWidth = size * 0.3; c.strokeStyle = OUT; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y);
  }
  function pill(c, x, y, w, h, fill) { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = fill; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke(); }
  /** Wrap text to at most `lines` lines of width w (measured in the current font). */
  function wrap(c, s, w, lines) {
    const words = s.split(' '), out = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }
    if (cur) out.push(cur); if (out.length > lines) { out.length = lines; out[lines - 1] += '...'; } return out;
  }
  /** A speech bubble with a tail pointing down-left at (tx, ty). Pops in, fades out. */
  function speech(c, ln, tx, ty, o) {
    if (!ln || ln.t < 0) return; const k = Math.min(1, ln.t * 7), fade = clamp((ln.life - ln.t) * 4, 0, 1); if (fade <= 0) return;
    c.save(); c.globalAlpha = fade; c.font = '700 17px ' + BODY; const L = wrap(c, ln.s, 210, 3), w = Math.max(...L.map((s) => c.measureText(s).width)) + 26, h = L.length * 20 + 14;
    const left = o && o.left, x = clamp(left ? tx - w + 18 : tx - 18, 6, 1594 - w), y = Math.max(132, ty - h - 12);
    c.translate(tx, ty); c.scale(k, k); c.translate(-tx, -ty);
    c.beginPath(); c.roundRect(x, y, w, h, 12); c.moveTo(tx + (left ? -10 : 4), y + h - 1); c.lineTo(tx, ty); c.lineTo(tx + (left ? -22 : 18), y + h - 1);
    c.fillStyle = (o && o.fill) || '#fffdf4'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke(); c.fillStyle = (o && o.fill) || '#fffdf4'; c.fillRect(tx + (left ? -20 : 6), y + h - 4, 12, 5);
    L.forEach((s, i) => txt(c, s, x + w / 2, y + 17 + i * 20, 17, (o && o.ink) || OUT, { body: true, flat: true })); c.restore();
  }

  // ---- The quirk pill: one glance says what this regular wants -------------------------------------------------------------
  const PY = 236, look = () => MAX.custLook || { k: 1, feet: 254, bx: 68 }; // under the order bubble; render.js says where it is (MAX.custLook)
  const pills = {
    chad(c, o, x) {
      pill(c, x, PY, 108, 34, '#1d1233'); const k = o.tip || 1, up = MAX.regulars.chart(o, o.t) >= MAX.regulars.chart(o, o.t - 0.2);
      c.save(); c.beginPath(); c.rect(x - 48, PY - 15, 52, 30); c.clip(); c.beginPath();
      for (let i = 0; i <= 26; i++) { const v = MAX.regulars.chart(o, o.t - (26 - i) * 0.2), px = x - 48 + i * 2, py = PY + 12 - (v - 0.2) / 1.3 * 24; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      c.lineWidth = 3; c.strokeStyle = up ? GOOD : BAD; c.stroke(); c.restore();
      txt(c, 'x' + k.toFixed(1), x + 28, PY, 17, k >= 1.3 ? GOOD : k <= 0.75 ? BAD : '#fff');
      if (k >= 1.45) { c.globalAlpha = 0.5 + 0.5 * Math.sin(now * 14); txt(c, 'SERVE NOW!', x, PY - 26, 16, GOOD); c.globalAlpha = 1; }
    },
    pam(c, o, x) {
      pill(c, x, PY, 116, 30, o.notes ? '#ffe36a' : '#fffdf4'); txt(c, o.notes ? (o.notes > 1 ? 'TIP -25%' : 'REMINDED') : 'FAST = +10%', x, PY, 14, o.notes > 1 ? BAD : OUT, { flat: true });
      for (let i = 0; i < (o.notes || 0); i++) { c.save(); c.translate(x - 30 + i * 22, 154 + i * 6); c.rotate(-0.25 + i * 0.4 + Math.sin(now * 3 + i) * 0.04); c.fillStyle = i ? '#ff9ec7' : '#fff07a'; c.fillRect(-11, -11, 22, 22); c.lineWidth = 2.5; c.strokeStyle = OUT; c.strokeRect(-11, -11, 22, 22); txt(c, i ? '!!' : '!', 0, 1, 12, OUT, { flat: true }); c.restore(); }
    },
    wendell: (c, o, x) => stamp(c, x, 'WELL DONE', '#8a4a22', 'MAX'),
    rita: (c, o, x) => stamp(c, x, 'RARE', '#d0306a', 'GOOD'),
    debate(c, o, x) { pill(c, x, PY, 136, 30, '#fffdf4'); txt(c, 'PERFECT = PEACE', x, PY, 13, OUT, { flat: true }); },
    fred(c, o, x) { const f = o.fires || 0; pill(c, x, PY, 116, 30, f ? '#ff8a3d' : '#fffdf4'); txt(c, f ? 'TIP x' + (1 + 0.25 * Math.min(4, f)).toFixed(1) : 'FIRE = TIPS', x, PY, 14, f ? '#fff' : OUT, { flat: !f }); },
    blogger(c, o, x) { if (o.story > 0) { pill(c, x, PY, 136, 30, GOLD); txt(c, 'ACTION: SKIP', x, PY, 14, OUT, { flat: true }); } else { pill(c, x, PY, 116, 30, o.skipped ? '#ddd' : '#fff3b0'); txt(c, o.skipped ? 'SKIPPED' : 'LISTENED +10%', x, PY, 13, OUT, { flat: true }); } },
    annie(c, o, x) {
      const used = (1 - o.patience) * (o.maxPatience || 1), par = (1 - (o.par || 0.5)) * (o.maxPatience || 1), pb = used < par;
      pill(c, x, PY, 96, 28, '#1d1233'); c.fillStyle = pb ? GOOD : BAD; c.fillRect(x - 40, PY + 7, 80 * clamp(used / (par * 2), 0, 1), 4); c.fillStyle = '#fff'; c.fillRect(x - 1, PY + 4, 2, 9);
      txt(c, pb ? 'PB IN ' + (par - used).toFixed(1) : 'SLOW +' + (used - par).toFixed(1), x, PY - 3, 13, pb ? GOOD : BAD, { flat: true });
    },
    gary(c, o, x) { pill(c, x, PY, 100, 30, '#2f4fd0'); txt(c, 'REP ' + Math.min((o.rep || 0) + 1, o.reps) + '/' + o.reps, x, PY, 15, '#fff'); },
    inspector(c, o, x) { pill(c, x, PY, 116, 30, '#fffdf4'); for (let i = 0; i < 3; i++) { const on = i < (o.strikes || 0), bx = x - 26 + i * 26; c.lineWidth = 2.5; c.strokeStyle = OUT; c.strokeRect(bx - 8, PY - 8, 16, 16); if (on) txt(c, 'X', bx, PY + 1, 14, BAD, { flat: true }); } },
    purist(c, o, x) { pill(c, x, PY, 128, 30, '#3a2a5a'); txt(c, 'NO THROWING', x, PY, 14, '#ffe9a0', { flat: true }); },
    judge(c, o, x) { pill(c, x, PY, 122, 30, PINK); txt(c, 'MAX = BURST', x, PY, 14, '#fff', { flat: true }); },
  };
  function stamp(c, x, s, col, want) { c.save(); c.translate(x, PY); c.rotate(-0.06); pill(c, 0, 0, 116, 30, col); txt(c, s, 0, 0, 15, '#fff', { flat: true }); c.restore(); }

  /** The blogger before she orders: a scroll of story in place of the order bubble. */
  function story(c, o) {
    const x = o.x + look().bx, y = 172, w = 128, h = 64; c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 14); c.fillStyle = '#fff8e4'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.clip(); c.font = '700 13px ' + BODY; const L = wrap(c, o.storyLine || '...', w - 16, 6), off = ((6 - o.story) * 9) % (L.length * 16 + 40);
    L.forEach((s, i) => txt(c, s, x, y - h / 2 + 16 + i * 16 - off + 10, 13, '#5a4a6a', { body: true, flat: true })); c.restore();
    txt(c, '...', x + 40, y + 24 + Math.sin(now * 6) * 2, 18, OUT, { flat: true });
  }

  const ro = {};
  /** Behind the customer: Rita, when she came with Wendell. */
  function before(c, g, o) {
    if (o.duo !== 'rita' || !MAX.art.customer.rita) return; const walking = o.state === 'enter' || o.state === 'leave' || o.state === 'angry';
    const L = look(); c.save(); c.translate(o.x - 74 * L.k, L.feet + 4 + (walking ? -Math.abs(Math.sin(o.walk + 1.4)) * 9 : 0)); c.scale(0.92 * L.k, 0.92 * L.k);
    ro.t = now + o.uid * 1.7; ro.mood = o.winner === 'wendell' ? 0.15 : o.mood; ro.eat = o.eat; ro.angry = o.state === 'angry' || o.winner === 'wendell'; MAX.drawCustomer(c, 'rita', ro); c.restore();
  }
  /** On top: the pill, the story scroll and their lines. */
  function after(c, g, o) {
    if (!o.special) { if (o.line) speech(c, o.line, o.x - 4, 160, { left: true }); if (g.hush && o.state === 'wait') dots(c, o); return; }
    if (o.state === 'wait' && !o.recipe) story(c, o);
    if ((o.state === 'wait' || (o.state === 'enter' && o.x === o.tx)) && pills[o.special]) pills[o.special](c, o, o.x + look().bx);
    if (o.line) speech(c, o.line, o.x - 4, 160, { left: true }); // left of the head: the order bubble is on the right
    if (o.line2) speech(c, o.line2, o.x - 52, 168, { left: true, fill: '#ffe1ec' });
    if (g.hush && o.state === 'wait') dots(c, o);
  }
  /** Let It Cook: everybody waiting leans in with a held breath. */
  function dots(c, o) { for (let i = 0; i < 3; i++) { const k = Math.max(0, Math.sin(now * 5 - i * 0.7)); MAX.art.blob(c, o.x - 58 + i * 14, 150 - k * 6, 5 + k * 1.5, 5 + k * 1.5, '#fffdf4', 2.5); } }

  // ---- MAX-043: Mom's call, Let It Cook's banner, the Bread Hat ------------------------------------------------------------------
  function phone(c, g) {
    const q = g.call; if (!q) return; const x = 1522, y = 318, ring = q.state === 'ring';
    c.save(); c.translate(x, y); if (ring) c.rotate(Math.sin(now * 40) * 0.12);
    c.beginPath(); c.roundRect(-30, -48, 60, 96, 12); c.fillStyle = '#2f2a44'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.roundRect(-24, -38, 48, 70, 6); c.fillStyle = ring ? '#ffd6e8' : '#bfe6ff'; c.fill();
    MAX.art.blob(c, 0, -14, 13, 13, '#ffb88a', 2.5); MAX.art.blob(c, 0, -24, 14, 7, '#8a4a5a', 0); txt(c, '\u2665', 0, 14, 16, '#ff3d7a', { flat: true }); txt(c, 'MOM', 0, -56, 16, '#fff');
    c.restore();
    if (ring) {
      for (let i = 0; i < 2; i++) { c.globalAlpha = 0.6; c.beginPath(); c.arc(x, y, 50 + ((now * 70 + i * 30) % 60), -0.9, 0.9); c.lineWidth = 4; c.strokeStyle = '#ffd21f'; c.stroke(); c.beginPath(); c.arc(x, y, 50 + ((now * 70 + i * 30) % 60), Math.PI - 0.9, Math.PI + 0.9); c.stroke(); } c.globalAlpha = 1;
      c.save(); c.translate(x, y + 74); c.scale(1 + 0.08 * Math.sin(now * 12), 1 + 0.08 * Math.sin(now * 12)); pill(c, 0, 0, 132, 32, GOLD); txt(c, 'E: ANSWER', 0, 1, 16, OUT, { flat: true }); c.restore();
      if (q.ring > 1) txt(c, 'x' + q.ring, x + 36, y - 46, 18, BAD);
    } else if (q.line) speech(c, { s: q.line, t: q.t, life: 3 }, x - 20, y - 52, { left: true, fill: q.state === 'gone' ? '#e8e8f4' : '#ffe1ec' });
  }
  function hush(c, g) {
    const st = g.hush && g.ev && g.ev.at; if (!st) return; c.save(); c.translate(st.x, st.y - 186 + Math.sin(now * 3) * 3); pill(c, 0, 0, 176, 32, '#2b1030'); txt(c, 'LET IT COOK...', 0, 1, 17, '#fff3b0', { flat: true }); txt(c, 'ALL ORDERS WAIT', 0, 26, 12, '#fff'); c.restore();
  }
  /** A slice of bread on the head, drawn on the chef (feet at 0,0, head top near -118). */
  function hat(c, h) {
    if (!(h.hat > 0)) return; const k = h.hat < 1.5 && Math.sin(now * 20) > 0 ? 0.5 : 1; c.save(); c.globalAlpha = k; c.translate(0, -132); c.rotate(-0.12 + Math.sin(now * 3) * 0.04);
    c.beginPath(); c.moveTo(-24, 12); c.lineTo(-24, -6); c.bezierCurveTo(-34, -10, -30, -30, -14, -28); c.bezierCurveTo(-8, -38, 8, -38, 14, -28); c.bezierCurveTo(30, -30, 34, -10, 24, -6); c.lineTo(24, 12); c.closePath();
    c.fillStyle = '#c9803c'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(-17, 7); c.lineTo(-17, -6); c.bezierCurveTo(-24, -10, -20, -23, -10, -21); c.bezierCurveTo(-5, -29, 5, -29, 10, -21); c.bezierCurveTo(20, -23, 24, -10, 17, -6); c.lineTo(17, 7); c.closePath(); c.fillStyle = '#ffe6b0'; c.fill(); c.restore();
  }

  // ---- Counter Cat ------------------------------------------------------------------------------------------------------------
  const co = {};
  function cat(c, g, st) {
    const q = g.cat; if (!q || q.st !== st) return; const ph = q.phase;
    let y = -40, x = 0, a = 1;
    if (ph === 'hop') { const k = clamp(q.t / 0.6, 0, 1); y = -40 - Math.sin(k * Math.PI) * 70 - (1 - k) * 160; x = (1 - k) * -60; a = k; }
    else if (ph === 'leave') { const k = clamp(q.t / 0.6, 0, 1); y = -40 - Math.sin(k * Math.PI) * 60 - k * 140; x = k * 70; a = 1 - k; }
    c.save(); c.globalAlpha = a; c.translate(x, y + 30);
    co.t = now; co.mood = ph === 'leave' && q.why === 'bribe' ? 1 : ph === 'leave' && q.why === 'shoo' ? 0.1 : q.smug ? 0.9 : ph === 'stare' ? 0.5 : 0.8; co.eat = 0; co.angry = false;
    co.pose = ph === 'stare' || ph === 'push' ? 'push' : 'loaf'; co.push = ph === 'push' ? 0.7 + clamp(q.t / 0.9, 0, 1) * 0.3 : q.push * 0.7; co.stare = ph === 'stare';
    if (MAX.art.customer.countercat) MAX.art.customer.countercat(c, co); c.restore();
    if (ph === 'stare') { const k = q.push; c.save(); c.translate(0, -118 - k * 8); c.scale(1 + k * 0.35, 1 + k * 0.35); txt(c, k > 0.7 && Math.sin(now * 24) > 0 ? '!!' : '!', 0, 0, 30, k > 0.7 ? BAD : GOLD); c.restore(); }
    if (q.line) speech(c, q.line, 10, -96, { left: st.x > 800 });
  }

  // ---- The Tasteburst: an anime reaction that takes over the kitchen floor for a moment ---------------------------------------
  const bursts = [];
  MAX.on('regular', (d) => {
    if (!d || MAX.headless) return; const fx = MAX.fx;
    if (d.burst) { bursts.push({ x: d.x, t: 0, t0: null, hue: Math.random() * 360 }); if (fx) { fx.text(d.text || 'TASTEBURST!', 800, 470, { size: 72, rainbow: true, life: 2.2, rise: 30, screen: true, rot: -0.05 }); if (fx.flash) fx.flash('#ffffff', 0.5); fx.shake(0.8); fx.hitstop(0.16); if (fx.slowmo) fx.slowmo(0.45, 0.4); } return; }
    if (!fx) return;
    if (d.what === 'serve' && d.big) { fx.burst('confetti', d.x, d.y + 40, { n: 30 }); fx.text(d.k >= 1 ? 'x' + d.k.toFixed(1) + ' TIP!' : '', d.x + 68, 120, { size: 30, color: GOOD, life: 1.4 }); }
    else if (d.what === 'serve' && d.k < 1) fx.text('x' + d.k.toFixed(2).replace(/0$/, ''), d.x + 68, 120, { size: 24, color: '#ff9a9a', life: 1.1 });
    else if (d.what === 'note' || d.what === 'strike') fx.shake(0.12);
    else if (d.what === 'push') { fx.burst('dust', d.x, d.y, { n: 8 }); fx.text('CAT!', d.x, d.y - 60, { size: 34, color: GOLD }); fx.shake(0.2); }
    else if (d.what === 'bribe') { fx.burst('stars', d.x, d.y, { n: 14 }); fx.text('NEW FRIEND! +MAX', d.x, d.y - 40, { size: 30, color: '#ff8adf' }); }
    else if (d.what === 'shoo') fx.text('SHOO!', d.x, d.y - 40, { size: 32, color: '#fff' });
    else if (d.what === 'set') { fx.burst('confetti', d.x, d.y + 40, { n: 40 }); fx.text('SET COMPLETE!', d.x + 30, 120, { size: 34, color: GOLD, life: 1.6 }); fx.shake(0.3); }
    else if (d.what === 'skip') fx.text('JUMP TO RECIPE!', d.x + 60, 140, { size: 30, color: GOLD });
  });
  MAX.on('shiftstart', () => { bursts.length = 0; });
  function under(c, g) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; if (b.t0 == null) b.t0 = now; b.t = now - b.t0; if (b.t > 1.8) { bursts.splice(i, 1); continue; } const a = b.t < 0.15 ? b.t / 0.15 : 1 - clamp((b.t - 1.2) / 0.6, 0, 1);
      c.save(); c.globalAlpha = 0.55 * a; c.translate(800, 560); c.rotate(now * 0.6);
      for (let k = 0; k < 24; k++) { c.fillStyle = k % 2 ? 'hsl(' + ((b.hue + k * 15) % 360) + ' 100% 65%)' : '#fff7d0'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1100, (k * TAU) / 24, ((k + 1) * TAU) / 24); c.closePath(); c.fill(); }
      c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 90 + b.t * 260, 0, TAU); c.globalAlpha = 0.35 * a; c.fill(); c.restore();
    }
  }

  MAX.drawRegulars = { before, after, cat, under, phone, hush, hat, tick(t) { now = t; } };
})();
