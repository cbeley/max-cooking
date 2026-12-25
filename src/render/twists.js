// TWIST! cards on screen (MAX-044): the card that flips in, the banner that counts the twist down, and what each twist looks like.
// Reads MAX.game only (g.twist, g.tw); reacts to the 'twist' event. render.js calls under(), dining(), over() and customer(). Owner: gameplay engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), TAU = Math.PI * 2, OUT = '#2b1030';
  const FONT = '"Archivo Black","Arial Black","Helvetica Neue",Impact,sans-serif', BODY = 'Nunito,"Trebuchet MS","Helvetica Neue",Arial,sans-serif';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const backOut = (k) => { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); };
  const A = () => MAX.art;
  let now = 0, flips = 0;

  function txt(c, s, x, y, size, fill, o) {
    c.font = (o && o.body ? '700 ' : '900 ') + size + 'px ' + (o && o.body ? BODY : FONT); c.textAlign = (o && o.align) || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (!(o && o.flat)) { c.lineWidth = (o && o.lw) || size * 0.28; c.strokeStyle = OUT; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y);
  }
  function wrap(c, s, w) { const out = []; let cur = ''; for (const wd of s.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; } if (cur) out.push(cur); return out; }
  function burstStar(c, r, n, inner, fill, lw, rot) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) - Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); A().ink(c, fill, lw); }

  // ---- Icons: one big picture per twist, read before the words are --------------------------------------------------------------------
  const ICON = {
    dogs(c, t) { c.save(); c.scale(1.5, 1.5); c.translate(0, 62); dog(c, { t, mood: 1, eat: 0, angry: false }, 0); c.restore(); },
    float(c, t) {
      const a = A(); c.save(); c.translate(0, Math.sin(t * 2.2) * 8); for (let i = 0; i < 3; i++) { c.save(); c.translate(-46 + i * 46, -10 + Math.sin(t * 2.6 + i * 2) * 14); c.rotate(Math.sin(t * 1.4 + i) * 0.5); if (MAX.drawFood) MAX.drawFood(c, ['bun', 'beef', 'tomato'][i], 'raw', 54); c.restore(); }
      c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-46 + i * 46, 56, 18, 5, 0, 0, TAU); c.fillStyle = 'rgba(43,16,48,.35)'; c.fill(); } c.restore();
      c.save(); c.translate(56, -52); c.rotate(-0.3); a.blob(c, 0, 0, 20, 20, '#ffe14d', 4); a.blob(c, 0, 0, 34, 9, null, 4, -0.2); c.restore();
    },
    fried(c, t) {
      const a = A(); c.save(); c.rotate(-0.25); a.blob(c, 0, -6, 36, 30, '#e8a33a', 5); for (let i = 0; i < 9; i++) { const g = (i / 9) * TAU; a.blob(c, Math.cos(g) * 26, -6 + Math.sin(g) * 21, 9, 7, '#f5c35a', 0); } a.shine(c, -14, -20, 10, 5, -0.5, 0.8);
      a.rr(c, 26, 12, 46, 14, 7, '#fff3dc', 4); a.blob(c, 74, 10, 9, 9, '#fff3dc', 4); a.blob(c, 74, 28, 9, 9, '#fff3dc', 4); c.restore();
      for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i / 5) % 1; c.globalAlpha = 1 - k; a.blob(c, -40 + i * 20, 40 - k * 50, 4 + k * 5, 4 + k * 5, '#fff7c8', 2.5); } c.globalAlpha = 1;
    },
    critics(c, t) {
      const a = A(); for (let i = -1; i <= 1; i++) { c.save(); c.translate(i * 52, i === 0 ? -8 : 6); a.blob(c, 0, 22, 24, 22, '#51465e', 4); a.blob(c, 0, -14, 22, 22, '#f2c7a0', 4); a.rr(c, -22, -22, 44, 12, 5, OUT, 0); a.blob(c, -10, -16, 9, 7, '#2b1030', 2); a.blob(c, 10, -16, 9, 7, '#2b1030', 2); a.blob(c, 0, -36, 20, 8, '#c8344a', 3.5); a.rr(c, 8, 8, 20, 26, 3, '#fff', 3); c.restore(); }
      if (Math.sin(t * 7) > 0.6) { c.globalAlpha = 0.85; burstStar(c, 30, 8, 0.4, '#fffbe0', 0, t); c.globalAlpha = 1; }
    },
    espresso(c, t) {
      const a = A(); for (let i = -1; i <= 1; i++) { c.save(); c.translate(i * 46 + Math.sin(t * 40 + i) * 2, 8); a.rr(c, -18, -18, 36, 36, 6, '#fffdf4', 4); a.blob(c, 0, -16, 16, 5, '#5a3218', 3); c.beginPath(); c.arc(20, 0, 9, -1.2, 1.2); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.restore(); }
      c.lineWidth = 4; c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = -46 + i * 46; c.beginPath(); c.moveTo(x, -16); c.bezierCurveTo(x - 10, -34 - Math.sin(t * 6 + i) * 4, x + 10, -44, x, -60); c.stroke(); }
    },
    drama(c, t) {
      const a = A(); c.save(); c.globalAlpha = 0.9; for (let i = 0; i < 16; i++) { const g = (i / 16) * TAU + t * 0.2; c.beginPath(); c.moveTo(Math.cos(g) * 30, Math.sin(g) * 30); c.lineTo(Math.cos(g + 0.05) * 90, Math.sin(g + 0.05) * 90); c.lineTo(Math.cos(g - 0.05) * 90, Math.sin(g - 0.05) * 90); c.closePath(); c.fillStyle = i % 2 ? '#d9c2ff' : '#fff'; c.fill(); } c.restore();
      a.blob(c, 0, 0, 34, 34, '#ff2f7e', 5); burstStar(c, 24, 8, 0.62, '#fff', 0, t * 0.6); txt(c, 'MAX', 0, 2, 17, '#ff2f7e', { lw: 0.01 });
    },
    rush(c, t) {
      const a = A(), x = Math.sin(t * 3) * 6; c.save(); c.translate(x, 0); a.rr(c, -78, -40, 156, 70, 16, '#7ee04a', 5); for (let i = 0; i < 4; i++) a.rr(c, -64 + i * 34, -30, 26, 24, 5, '#c9f3ff', 3.5); a.rr(c, 52, -30, 18, 44, 4, '#c9f3ff', 3.5); a.blob(c, -44, 32, 14, 14, '#51465e', 4); a.blob(c, 44, 32, 14, 14, '#51465e', 4); txt(c, 'TOUR', -6, 14, 16, '#fff'); c.restore();
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.6; A().rr(c, -120 - i * 16 + x, -20 + i * 16, 30 - i * 6, 6, 3, '#fff', 0); } c.globalAlpha = 1;
    },
    soap(c, t) {
      const a = A(); c.save(); c.rotate(0.15); a.rr(c, -10, -70, 20, 96, 8, '#c08a5a', 4); a.rr(c, -40, 20, 80, 30, 10, '#4fc3ff', 4); for (let i = -3; i <= 3; i++) a.rr(c, i * 11 - 4, 44, 8, 22, 4, '#9ff3ff', 3); c.restore();
      for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i / 5) % 1, x = -70 + i * 34, y = 30 - k * 90; c.globalAlpha = 1 - k * 0.7; c.beginPath(); c.arc(x, y, 9 + i % 2 * 5, 0, TAU); c.fillStyle = 'rgba(200,245,255,.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1;
    },
  };

  // ---- THE CUSTOMERS ARE DOGS NOW --------------------------------------------------------------------------------------------------------
  // feet at 0,0, chest-up behind the counter like the customers they replace. Five coats, by uid; mood wags the tail and the tongue.
  // Clearly dogs, never anything with a grey coat or a dark mask round the eyes (the client's first rule: dogs, never the masked grey animal):
  // golden retriever, dalmatian (spots on the crown, cheeks and chest only), chocolate lab, corgi with a white blaze, apricot poodle-ish.
  const COATS = [['#e7b35e', '#b07a32', '#fff0d0', 'golden'], ['#fbf6ee', '#e0d4c4', '#ffffff', 'dalmatian'], ['#8a4e2c', '#5e321a', '#b47448', 'lab'], ['#f08a2c', '#c45f12', '#ffffff', 'corgi'], ['#f6c58e', '#d9925a', '#fff3e0', 'apricot']];
  function dog(c, o, uid) {
    const a = A(), [fur, ear, muz, kind] = COATS[(uid >>> 0) % COATS.length], t = o.t || 0, happy = o.mood > 0.45 && !o.angry, wag = Math.sin(t * (happy ? 16 : 5)) * (happy ? 0.6 : 0.2), chomp = o.eat > 0 ? Math.abs(Math.sin(t * 18)) : 0;
    c.save(); c.translate(34, -48); c.rotate(-0.6 + wag); a.rr(c, -7, -46, 14, 48, 7, fur, 4); c.restore(); // tail
    a.blob(c, 0, -32, 36, 34, fur, 4); a.blob(c, 0, -22, 20, 22, muz, 0); // chest
    c.beginPath(); c.moveTo(-30, -58); c.quadraticCurveTo(0, -36, 30, -58); c.lineTo(22, -46); c.quadraticCurveTo(0, -28, -22, -46); c.closePath(); a.ink(c, '#e8344a', 3.5); a.blob(c, 0, -40, 6, 6, '#ffd21f', 3); // bandana and tag
    c.save(); c.translate(0, -92 + (happy ? Math.sin(t * 8) * 1.5 : 0)); c.rotate(o.angry ? Math.sin(t * 30) * 0.05 : Math.sin(t * 1.7) * 0.06);
    for (const d of [-1, 1]) { c.save(); if (kind === 'corgi') { c.translate(d * 18, -22); c.rotate(d * (0.35 + (happy ? Math.sin(t * 9 + d) * 0.08 : 0))); a.poly(c, [[-11, 4], [0, -30], [11, 4]], fur, 4); a.poly(c, [[-5, 0], [0, -18], [5, 0]], '#ffc9a8', 0); } else { c.translate(d * 31, -10); c.rotate(d * (0.5 + (happy ? Math.sin(t * 9 + d) * 0.12 : 0.05))); a.blob(c, 0, 22, 12, 28, ear, 4); } c.restore(); } // long floppy ears, or a corgi's points
    a.blob(c, 0, 0, 32, 30, fur, 4);
    if (kind === 'dalmatian') for (const [x, y, r] of [[-14, -20, 4], [10, -24, 3.5], [22, 6, 3.5], [-24, 8, 3]]) a.blob(c, x, y, r, r, OUT, 0); // spots on the crown and the cheeks, never round the eyes
    if (kind === 'corgi') { c.beginPath(); c.moveTo(-5, -30); c.lineTo(5, -30); c.lineTo(9, 8); c.lineTo(-9, 8); c.closePath(); c.fillStyle = muz; c.fill(); } // the white blaze down the middle
    a.blob(c, 0, 17, 20, 16, muz, 3.5); a.blob(c, 0, 26, 13, 8, muz, 0); // a long snout
    for (const d of [-1, 1]) { if (o.angry) { a.poly(c, [[d * 6, -10], [d * 22, -16], [d * 22, -11], [d * 8, -6]], OUT, 0); a.blob(c, d * 13, -3, 4.5, 4.5, OUT, 0); } else { a.blob(c, d * 13, -4, 6.5, 7.5, OUT, 0); a.blob(c, d * 11, -7, 2.4, 2.4, '#fff', 0); } }
    a.blob(c, 0, 12, 7.5, 5.5, OUT, 0); a.shine(c, -2, 10, 2.4, 1.4, 0, 0.9);
    if (chomp > 0) { a.blob(c, 0, 26 + chomp * 3, 8, 3 + chomp * 6, '#8e2338', 2.5); }
    else if (happy) { c.beginPath(); c.moveTo(-9, 21); c.quadraticCurveTo(0, 28, 9, 21); c.lineWidth = 2.6; c.strokeStyle = OUT; c.stroke(); a.rr(c, -5, 24, 10, 13 + Math.sin(t * 10) * 2, 5, '#ff7a9a', 2.5); }
    else { c.beginPath(); c.moveTo(-8, 26); c.quadraticCurveTo(0, 22, 8, 26); c.lineWidth = 2.6; c.strokeStyle = OUT; c.stroke(); }
    if (o.mood > 0.6 && !o.angry) { c.globalAlpha = 0.45; a.blob(c, -21, 9, 5, 3, '#ff6a8a', 0); a.blob(c, 21, 9, 5, 3, '#ff6a8a', 0); c.globalAlpha = 1; }
    c.restore();
  }
  const dogsOn = (g) => !!(g.twist && g.twist.id === 'dogs' && (g.twist.phase === 'live' || (g.twist.phase === 'card' && g.twist.t > 0.9)));
  /** render.js asks before it draws a customer: true when we drew it instead. */
  function customer(c, g, o, co) { if (!dogsOn(g) || o.boss) return false; dog(c, co, o.uid); return true; }

  // ---- The card ---------------------------------------------------------------------------------------------------------------------
  const W = 640, H = 360, CX = 800, CY = 520, BAN = { x: 76, y: 838, w: 138, h: 118 }; // the banner sits in the left margin, over the scenery, never over the kitchen
  function cardBack(c) {
    const a = A(); a.rr(c, -W / 2, -H / 2, W, H, 28, '#e8344a', 7); c.save(); c.beginPath(); c.roundRect(-W / 2 + 18, -H / 2 + 18, W - 36, H - 36, 18); c.clip();
    for (let i = -12; i < 12; i++) { c.fillStyle = i % 2 ? '#ff5a6a' : '#d42a40'; c.beginPath(); c.moveTo(i * 60, -H); c.lineTo(i * 60 + 30, -H); c.lineTo(i * 60 + 30 + H * 2, H); c.lineTo(i * 60 + H * 2, H); c.closePath(); c.fill(); } c.restore();
    burstStar(c, 110, 12, 0.7, '#ffd21f', 6, now * 0.8); txt(c, '?', 0, 8, 130, '#fff', { lw: 22 });
  }
  function cardFront(c, d, t) {
    const a = A(); a.rr(c, -W / 2, -H / 2, W, H, 28, '#fffaf0', 7); a.rr(c, -W / 2 + 14, -H / 2 + 14, W - 28, H - 28, 18, null, 3);
    c.save(); c.beginPath(); c.roundRect(-W / 2 + 14, -H / 2 + 14, W - 28, H - 28, 18); c.clip(); c.globalAlpha = 0.16; c.translate(-170, 20); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); c.fillStyle = d.color; c.fillRect(0, -16, 600, 32); } c.restore();
    c.save(); c.translate(-W / 2 + 156, 34); ICON[d.id](c, t); c.restore();
    c.save(); c.translate(0, -H / 2 + 4); c.rotate(-0.04); a.poly(c, [[-170, -38], [170, -38], [150, 0], [170, 38], [-170, 38], [-150, 0]], '#e8344a', 6); txt(c, 'TWIST!', 0, 2, 58, '#ffd21f', { lw: 14 }); c.restore();
    c.font = '900 40px ' + FONT; const L = wrap(c, d.title, 330), size = L.length > 2 ? 32 : 40; c.font = '900 ' + size + 'px ' + FONT; const L2 = wrap(c, d.title, 330);
    L2.forEach((s, i) => txt(c, s, 126, -64 + i * (size + 6) - (L2.length - 1) * 4, size, d.color, { lw: size * 0.3 }));
    c.font = '700 20px ' + BODY; const S = wrap(c, d.sub, 320); S.forEach((s, i) => txt(c, s, 126, 30 + (L2.length - 2) * 16 + i * 25, 20, OUT, { body: true, flat: true }));
    txt(c, d.spicy ? 'SPICY TWIST' : '16 SECONDS', 126, 136, 18, d.spicy ? '#ff5a1f' : '#9a86ad', { lw: 5 });
  }
  /** The card in the middle: drops in face down, flips, holds, then flies down into the banner. */
  function drawCard(c, q) {
    const d = q.def, t = q.phase === 'card' ? q.t : MAX.twists.CARD + q.t, drop = backOut(t / 0.4), flip = clamp((t - 0.42) / 0.3, 0, 1), leave = ease((t - 1.45) / 0.45);
    if (leave >= 1) return;
    c.save(); c.globalAlpha = 0.45 * (1 - leave) * clamp(t / 0.25, 0, 1); c.fillStyle = '#1a0820'; c.fillRect(0, 130, 1600, 770); c.restore();
    const x = CX + (BAN.x - CX) * leave, y = CY - (1 - drop) * 520 + (BAN.y - CY) * leave, s = (0.35 + 0.65 * drop) * (1 - leave * 0.85), rot = (1 - drop) * -0.5 + Math.sin(now * 3) * 0.02 * (1 - leave);
    c.save(); c.translate(x, y); c.rotate(rot); const sx = Math.abs(Math.cos(flip * Math.PI)) * s; c.scale(Math.max(0.02, sx), s * (1 + Math.sin(flip * Math.PI) * 0.06));
    if (flip < 0.5) cardBack(c); else cardFront(c, d, now); c.restore();
    if (flip >= 1 && t < 1.6) { c.save(); c.globalAlpha = clamp(1 - (t - 0.72) * 3, 0, 1); c.translate(CX, CY); burstStar(c, 380 + (t - 0.72) * 400, 16, 0.86, null, 6, 0); c.restore(); }
  }
  /** The small card in the bottom-left margin while it runs: picture, name, and the time left as a fuse. */
  function drawBanner(c, q) {
    const d = q.def, a = A(), live = q.phase === 'live', k = live ? backOut(q.t / 0.3) : 1 - ease(q.t / 0.5), left = live ? q.left / MAX.twists.LIVE : 0, w = BAN.w, h = BAN.h; if (k <= 0.01) return;
    const warn = live && q.left < 3, wob = warn ? Math.sin(now * 30) * 0.06 : Math.sin(now * 2) * 0.02;
    c.save(); c.translate(BAN.x, BAN.y); c.rotate(-0.05 + wob); c.scale(k, k); a.rr(c, -w / 2, -h / 2, w, h, 14, '#fffaf0', 5);
    c.save(); c.beginPath(); c.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 10); c.clip(); c.globalAlpha = 0.18; c.fillStyle = d.color; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1;
    c.save(); c.translate(0, -14); c.scale(0.46, 0.46); ICON[d.id](c, now); c.restore();
    c.fillStyle = OUT; c.fillRect(-w / 2, h / 2 - 16, w, 16); c.fillStyle = warn && Math.sin(now * 18) > 0 ? '#ff5a5a' : d.color; c.fillRect(-w / 2 + 4, h / 2 - 12, (w - 8) * left, 8); c.restore();
    a.rr(c, -w / 2, -h / 2, w, h, 14, null, 5);
    c.save(); c.translate(0, -h / 2 - 2); a.poly(c, [[-56, -14], [56, -14], [48, 0], [56, 14], [-56, 14], [-48, 0]], '#e8344a', 4); txt(c, 'TWIST!', 0, 1, 19, '#ffd21f', { lw: 5 }); c.restore();
    c.font = '900 13px ' + FONT; const L = wrap(c, d.title, w - 16); L.slice(0, 3).forEach((s, i) => txt(c, s, 0, h / 2 - 22 - (Math.min(3, L.length) - 1 - i) * 15, 13, '#fff', { lw: 4 }));
    c.restore();
  }
  /** Over the kitchen, under the card: what each twist does to the room. */
  function scenery(c, g, q) {
    const live = q.phase === 'live' ? clamp(Math.min(q.t * 3, (MAX.twists.LIVE - q.t) * 2), 0, 1) : 0; if (live <= 0) return; const a = A();
    if (q.id === 'drama') { c.save(); c.globalAlpha = 0.28 * live; c.lineWidth = 3; c.strokeStyle = '#fff'; for (let i = 0; i < 26; i++) { const g0 = (i / 26) * TAU + Math.floor(now * 8) * 0.37, r0 = 520 + (i % 3) * 40; c.beginPath(); c.moveTo(800 + Math.cos(g0) * r0, 580 + Math.sin(g0) * r0 * 0.6); c.lineTo(800 + Math.cos(g0) * 1100, 580 + Math.sin(g0) * 660); c.stroke(); } c.restore(); }
    else if (q.id === 'soap') { c.save(); c.globalAlpha = live; for (let i = 0; i < 14; i++) { const k = (now * 0.25 + i * 0.137) % 1, x = 200 + ((i * 389) % 1200), y = 860 - k * 560 + Math.sin(now * 2 + i) * 10; c.globalAlpha = live * (1 - k); c.beginPath(); c.arc(x, y, 8 + (i % 3) * 5, 0, TAU); c.fillStyle = 'rgba(200,245,255,.25)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); } c.restore(); }
    else if (q.id === 'fried') { for (const st of g.stations) if (st.item && MAX.sim.COOKERS[st.type] && st.fire <= 0) { c.save(); c.globalAlpha = live; for (let i = 0; i < 4; i++) { const k = (now * 1.6 + i / 4 + st.id * 0.31) % 1; a.blob(c, st.x - 24 + i * 16, st.y - 30 - k * 46, 3 + k * 4, 3 + k * 4, '#fff3b0', 2); } c.restore(); } }
    else if (q.id === 'espresso') { for (const h of g.chefs) if (h.moving) { c.save(); c.globalAlpha = 0.6 * live; c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const oy = -30 - i * 22; c.beginPath(); c.moveTo(h.x - h.fx * 40, h.y + oy); c.lineTo(h.x - h.fx * (80 + i * 12), h.y + oy - h.fy * 30); c.stroke(); } c.restore(); } }
    else if (q.id === 'critics' && Math.sin(now * 5.3) > 0.97) { const w = g.customers.filter((o) => o.state === 'wait'); if (w.length) { const o = w[(Math.floor(now * 2) % w.length)]; c.save(); c.globalAlpha = 0.8; c.translate(o.x + 30, 150); burstStar(c, 36, 8, 0.4, '#fffbe0', 0, 0); c.restore(); } }
  }

  // ---- Events ----------------------------------------------------------------------------------------------------------------------------
  MAX.on('twist', (d) => {
    if (!d || MAX.headless) return; const fx = MAX.fx, g = MAX.game, au = MAX.audio;
    if (d.what === 'card') { flips++; if (fx) { fx.shake(0.4); if (fx.flash) fx.flash('#ffd21f', 0.25); } if (au && au.sfx) au.sfx('maxready'); }
    else if (d.what === 'live') { if (fx) { fx.shake(0.3); if (d.id === 'dogs') for (const o of g.customers) if (!o.boss) { fx.burst('smoke', o.x, 200, { n: 10 }); fx.text('WOOF!', o.x + 20, 150, { size: 30, color: '#ffb347', life: 1.1 }); } } if (au && au.sfx) au.sfx('taco_in'); }
    else if (d.what === 'pay' && fx) fx.text(d.text, d.x + 60, 170, { size: 28, color: (MAX.twists.BY[d.id] || {}).color || '#fff', life: 1.3 });
    else if (d.what === 'end' && fx) { fx.text('TWIST OVER!' + (d.pays ? '  x' + d.pays : ''), 800, 820, { size: 40, color: '#fff', life: 1.4, screen: true, rise: 30 }); if (d.id === 'dogs') for (const o of g.customers) if (!o.boss) fx.burst('smoke', o.x, 200, { n: 8 }); }
  });

  /** Floating twists: how high a chef or a loose thing floats. */
  const lift = (g, i) => (g.tw && g.tw.float ? Math.sin(now * 2.4 + i * 2.1) * 6 - 16 : 0);
  function under(c, g) { const q = g.twist; if (q && q.phase !== 'done') scenery(c, g, q); }
  function over(c, g) { const q = g.twist; if (!q || q.phase === 'done') return; if (q.phase === 'live' || q.phase === 'bye') drawBanner(c, q); if (q.phase === 'card' || (q.phase === 'live' && q.t < 0.5)) drawCard(c, q); }

  MAX.drawTwists = { under, over, customer, lift, dog, ICON, tick(t) { now = t; }, flips: () => flips };
})();
