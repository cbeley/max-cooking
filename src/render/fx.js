// FX: pooled particles, punchy text, shake, hit-stop, MAX MODE overlay. Reacts only to events + read-only MAX.game.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const OUT = '#2b1030', TAU = Math.PI * 2, W = 1600, H = 900;
  const FONT = '"Archivo Black","Arial Black","Helvetica Neue",Impact,sans-serif';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const settings = () => (MAX.save && MAX.save.get('settings')) || {};
  function reduced() { const r = settings().reduced; return r == null ? !!(mq && mq.matches) : !!r; }
  function shakeAmt() { const s = settings().shake; return (s == null ? 1 : +s) * (reduced() ? 0.15 : 1); }

  // ---------- particles ----------
  // shape: 0 soft puff, 1 chunk, 2 spark streak, 3 star, 4 coin, 5 flame, 6 confetti, 7 drop
  const KINDS = {
    steam:    { n: 5, shape: 0, cols: ['#ffffff'], a: 0.42, sp: [10, 45], up: 55, g: -35, drag: 1.5, size: [9, 18], grow: 26, life: [0.6, 1.2] },
    smoke:    { n: 7, shape: 0, cols: ['#4a3a50', '#6a5a70', '#2e2436'], a: 0.55, sp: [10, 60], up: 70, g: -50, drag: 1.2, size: [12, 24], grow: 34, life: [0.8, 1.6] },
    dust:     { n: 6, shape: 0, cols: ['#fff3dc', '#e9d6c0'], a: 0.6, sp: [30, 110], up: 12, g: -10, drag: 4, size: [6, 12], grow: 18, life: [0.25, 0.5] },
    foam:     { n: 5, shape: 0, cols: ['#ffffff', '#dff4ff'], a: 0.9, sp: [30, 130], up: 20, g: 20, drag: 3, size: [8, 15], grow: 20, life: [0.35, 0.8] },
    sparks:   { n: 12, shape: 2, cols: ['#fff6b0', '#ffd23f', '#ff8a1f'], a: 1, sp: [160, 460], up: 120, g: 700, drag: 1, size: [3, 5], grow: 0, life: [0.25, 0.6], add: 1 },
    crumbs:   { n: 9, shape: 1, cols: ['#e8b26a', '#c98a45', '#ffe0a8'], a: 1, sp: [60, 220], up: 150, g: 800, drag: 1, size: [3, 6], grow: 0, life: [0.35, 0.7] },
    veg:      { n: 8, shape: 1, cols: ['#7ed957', '#4caf50', '#ff6b57', '#ffd166'], a: 1, sp: [80, 260], up: 190, g: 900, drag: 1, size: [4, 8], grow: 0, life: [0.35, 0.7], line: 1 },
    oil:      { n: 8, shape: 7, cols: ['#ffd54a', '#ffb300'], a: 1, sp: [60, 200], up: 220, g: 950, drag: 0.6, size: [3, 6], grow: 0, life: [0.35, 0.6] },
    flames:   { n: 6, shape: 5, cols: ['#ff5a1f', '#ff9a1f', '#ffd23f'], a: 0.95, sp: [10, 50], up: 110, g: -120, drag: 1, size: [12, 22], grow: -16, life: [0.35, 0.75], add: 1 },
    confetti: { n: 34, shape: 6, cols: ['#ff3d7f', '#ffd23f', '#3ddcff', '#7ed957', '#b06bff', '#ffffff'], a: 1, sp: [140, 560], up: 320, g: 620, drag: 1.7, size: [6, 11], grow: 0, life: [0.9, 1.8] },
    coins:    { n: 8, shape: 4, cols: ['#ffd23f'], a: 1, sp: [80, 240], up: 360, g: 1050, drag: 0.5, size: [8, 12], grow: 0, life: [0.6, 0.95], line: 1 },
    stars:    { n: 9, shape: 3, cols: ['#ffe14d', '#ffffff', '#ff8adf'], a: 1, sp: [120, 360], up: 60, g: 120, drag: 2.4, size: [8, 15], grow: -6, life: [0.45, 0.9], line: 1 },
    tacos:    { n: 30, shape: 8, cols: ['#ffc83d', '#ffdf6b'], a: 1, sp: [140, 560], up: 360, g: 640, drag: 1.4, size: [13, 22], grow: 0, life: [1.1, 2.1] },
    water:    { n: 8, shape: 7, cols: ['#6fd3ff', '#c9f1ff'], a: 1, sp: [60, 200], up: 180, g: 900, drag: 0.6, size: [3, 6], grow: 0, life: [0.3, 0.6] },
  };
  const CAP = 900, pool = [], live = [];
  for (let i = 0; i < CAP; i++) pool.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, s: 0, grow: 0, life: 0, max: 0, col: '', shape: 0, a: 1, rot: 0, vr: 0, add: 0, line: 0 });
  function burst(kind, x, y, o) {
    const k = KINDS[kind]; if (!k) return; o = o || {};
    let n = Math.round((o.n == null ? k.n : o.n) * (reduced() ? 0.5 : 1)); if (n < 1) n = 1;
    const pw = o.power || 1, sz = o.size || 1, sx = o.spread || 0;
    while (n-- > 0 && pool.length) {
      const p = pool.pop(), a = o.angle == null ? rnd(0, TAU) : o.angle + rnd(-0.5, 0.5), v = rnd(k.sp[0], k.sp[1]) * pw;
      p.x = x + rnd(-sx, sx); p.y = y + rnd(-sx, sx) * 0.5;
      p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v * 0.7 - k.up * pw;
      p.g = k.g; p.drag = k.drag; p.s = rnd(k.size[0], k.size[1]) * sz; p.grow = k.grow * sz;
      p.life = p.max = rnd(k.life[0], k.life[1]) * (o.life || 1);
      p.col = o.color ? (Math.random() < 0.7 ? o.color : pick(k.cols)) : pick(k.cols);
      p.shape = k.shape; p.a = k.a; p.rot = rnd(0, TAU); p.vr = rnd(-9, 9); p.add = k.add || 0; p.line = k.line || 0;
      live.push(p);
    }
  }
  // Tinted soft puffs are cached: gradients per particle would be slow.
  const puffs = new Map();
  function puff(col) {
    let c = puffs.get(col);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      r.addColorStop(0, col); r.addColorStop(0.45, col + 'cc'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); puffs.set(col, c);
    }
    return c;
  }
  function starPath(c, r, n, inner) {
    c.beginPath(); n = n || 5; inner = inner || 0.46;
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  }
  function drawParticles(c) {
    const base = c.getTransform();
    for (let pass = 0; pass < 2; pass++) {
      c.globalCompositeOperation = pass ? 'lighter' : 'source-over';
      for (let i = 0; i < live.length; i++) {
        const p = live[i]; if (p.add !== pass) continue;
        const t = p.life / p.max, s = p.s; if (s <= 0.4) continue;
        c.globalAlpha = p.a * (p.shape === 0 ? t : Math.min(1, t * 2.5));
        if (p.shape === 0 || p.shape === 5) { const r = p.shape === 5 ? s * 1.5 : s; c.drawImage(puff(p.col), p.x - r, p.y - r * (p.shape === 5 ? 1.35 : 1), r * 2, r * 2 * (p.shape === 5 ? 1.35 : 1)); continue; }
        if (p.shape === 2) { c.strokeStyle = p.col; c.lineWidth = s * t; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); c.stroke(); continue; }
        c.fillStyle = p.col;
        if (p.shape === 7) { c.beginPath(); c.arc(p.x, p.y, s * (0.5 + t * 0.5), 0, TAU); c.fill(); continue; }
        c.translate(p.x, p.y); c.rotate(p.shape === 4 ? 0 : p.rot);
        if (p.shape === 4) c.scale(Math.max(0.15, Math.abs(Math.cos(p.rot * 1.4))), 1);
        if (p.shape === 6) c.scale(1, Math.cos(p.rot * 1.7));
        if (p.shape === 8) { // mini taco: filling, then shell
          c.lineWidth = 3; c.strokeStyle = OUT; c.lineJoin = 'round'; c.fillStyle = '#6cc83a'; c.beginPath(); c.ellipse(0, -s * 0.12, s * 0.95, s * 0.8, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f0433a'; c.fillRect(-s * 0.5, -s * 0.72, s * 0.3, s * 0.3); c.fillRect(s * 0.15, -s * 0.76, s * 0.3, s * 0.3);
          c.fillStyle = p.col; c.beginPath(); c.arc(0, s * 0.2, s * 0.9, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.setTransform(base); continue;
        }
        if (p.shape === 3) starPath(c, s); else if (p.shape === 4) { c.beginPath(); c.arc(0, 0, s, 0, TAU); } else { c.beginPath(); c.rect(-s / 2, -s / 2, s, p.shape === 6 ? s * 0.6 : s); }
        if (p.line) { c.strokeStyle = OUT; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke(); }
        c.fill();
        c.setTransform(base);
      }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }

  // ---------- text + shockwaves ----------
  const texts = [], waves = []; let ruler = null;
  function widthOf(s, size) { if (!ruler) ruler = document.createElement('canvas').getContext('2d'); ruler.font = '900 100px ' + FONT; return ruler.measureText(String(s)).width * size / 100 + size * 0.3; }
  function text(str, x, y, o) {
    o = o || {};
    if (texts.length > 26) texts.shift();
    // Callouts from the same moment stack upwards; older ones in the way bow out quickly.
    let size = o.size || 34, wide = widthOf(str, size); if (wide > W - 80) { size *= (W - 80) / wide; wide = W - 80; } const half = wide / 2; x = clamp(x, half + 20, W - half - 20); // never off the screen, whatever the font
    for (const q of texts) {
      const qy = q.y - q.rise * Math.min(1, q.t / q.life); if (!!o.screen !== q.screen || Math.abs(q.x - x) > half + q.half || Math.abs(qy - y) > (size + q.size) * 0.55) continue;
      if (q.t < 0.12 && !o.screen) y = qy - (size + q.size) * 0.56; else q.t = Math.max(q.t, q.life - 0.14);
    }
    texts.push({ s: String(str), x, half, y: clamp(y, 175, H - 30), t: 0, life: o.life || 1, size, col: o.color || '#fff', rot: o.rot == null ? rnd(-0.09, 0.09) : o.rot, rise: o.rise == null ? 70 : o.rise, rainbow: !!o.rainbow, screen: !!o.screen });
  }
  function wave(x, y, o) { o = o || {}; if (waves.length > 16) waves.shift(); waves.push({ x, y, t: 0, life: o.life || 0.45, r: o.r || 130, col: o.color || '#fff', w: o.w || 14 }); }
  const backOut = (t) => { t = clamp(t, 0, 1) - 1; return 1 + t * t * (2.9 * t + 1.9); };
  function drawText(c, q) {
    const pop = backOut(q.t / 0.16), out = clamp((q.life - q.t) / 0.22, 0, 1);
    c.save(); c.translate(q.x, q.y - q.rise * (1 - Math.pow(1 - q.t / q.life, 2))); c.rotate(q.rot); c.scale(pop * (0.6 + out * 0.4), pop * out);
    c.globalAlpha = out; c.font = '900 ' + q.size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = q.size * 0.3; c.strokeStyle = OUT; c.strokeText(q.s, 0, q.size * 0.06);
    c.fillStyle = q.rainbow ? (reduced() ? '#ffe14d' : 'hsl(' + ((q.t * 900) % 360) + ' 100% 66%)') : q.col; c.fillText(q.s, 0, 0);
    c.restore();
  }

  // ---------- time, shake, flash ----------
  let trauma = 0, stop = 0, slow = 0, slowTo = 1, flashA = 0, flashCol = '#fff', time = 0, maxOn = 0, isMax = false, comboHeat = 0, amb = 0;
  const fx = (MAX.fx = {
    timeScale: 1, KINDS, reduced, burst, text, wave, starPath,
    shake(n) { trauma = clamp(trauma + n, 0, 1); },
    hitstop(sec) { if (!reduced()) stop = Math.max(stop, sec); },
    slowmo(sec, scale) { if (!reduced()) { slow = Math.max(slow, sec); slowTo = scale || 0.35; } },
    flash(col, a) { flashCol = col; flashA = Math.max(flashA, (a == null ? 0.5 : a) * (reduced() ? 0.2 : 1)); },
    /** World-space transform for screen shake; call inside save/restore. */
    apply(c) {
      const k = trauma * trauma * shakeAmt(); if (k < 0.002) return;
      const t = time * 34, n = (o) => Math.sin(t * 1.1 + o) * 0.6 + Math.sin(t * 2.3 + o * 2.7) * 0.4;
      c.translate(W / 2 + n(0) * 26 * k, H / 2 + n(9) * 22 * k); c.rotate(n(21) * 0.028 * k); c.translate(-W / 2, -H / 2);
    },
    reset() { while (live.length) pool.push(live.pop()); texts.length = waves.length = 0; trauma = stop = slow = flashA = maxOn = comboHeat = 0; isMax = false; fx.timeScale = 1; },
    update(dt) {
      dt = Math.min(dt, 0.05); time += dt;
      trauma = Math.max(0, trauma - dt * 1.7); flashA = Math.max(0, flashA - dt * 2.6);
      if (stop > 0) stop -= dt; else if (slow > 0) slow -= dt;
      fx.timeScale = stop > 0 ? 0.02 : slow > 0 ? slowTo : 1;
      const g = MAX.game, play = g && g.mode === 'play';
      const pdt = g && g.mode === 'pause' ? 0 : dt * (stop > 0 ? 0.25 : slow > 0 ? 0.6 : 1);
      isMax = !!(g && g.maxT > 0 && (play || g.mode === 'pause'));
      maxOn += ((isMax ? 1 : 0) - maxOn) * Math.min(1, dt * 7);
      const ch = play ? clamp(((g.streak || 0) - 4) / 10, 0, 1) : 0; comboHeat += (ch - comboHeat) * Math.min(1, dt * 4);
      for (let i = live.length - 1; i >= 0; i--) {
        const p = live[i]; p.life -= pdt;
        if (p.life <= 0) { live[i] = live[live.length - 1]; live.pop(); pool.push(p); continue; }
        const d = Math.max(0, 1 - p.drag * pdt); p.vx *= d; p.vy = p.vy * d + p.g * pdt; p.x += p.vx * pdt; p.y += p.vy * pdt; p.rot += p.vr * pdt; p.s += p.grow * pdt;
      }
      for (let i = texts.length - 1; i >= 0; i--) if ((texts[i].t += pdt) >= texts[i].life) texts.splice(i, 1);
      for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].t += pdt) >= waves[i].life) waves.splice(i, 1);
      if (play && g.tacoTime > 0 && Math.random() < dt * 9) burst('tacos', rnd(60, W - 60), 120, { n: 1, power: 0.3 });
      if (play && g.taco && Math.random() < dt * 40) burst('stars', g.taco.x, g.taco.y, { n: 1, spread: 20, size: 0.7, power: 0.4 });
      if (play && g.stations && (amb += pdt) > 0.11) { amb = 0; ambient(g); }
    },
    drawUnder(c) {
      const g = MAX.game; if (!g || !g.stations) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const s of g.stations) if (s.fire) { const r = 125 + Math.sin(time * 13 + s.x) * 10; c.globalAlpha = 0.5; c.drawImage(puff('#ff7a1f'), s.x - r, s.y - r * 0.85, r * 2, r * 1.7); }
      if (maxOn > 0.02 && g.chefs) { c.globalAlpha = 0.55 * maxOn; for (const h of g.chefs) c.drawImage(puff('#ff3dbb'), h.x - 85, h.y - 60, 170, 120); }
      c.restore();
    },
    drawOver(c) {
      c.save();
      for (const w of waves) { const t = w.t / w.life, r = w.r * (1 - Math.pow(1 - t, 3)); c.globalAlpha = 1 - t; c.strokeStyle = w.col; c.lineWidth = w.w * (1 - t) + 1; c.beginPath(); c.ellipse(w.x, w.y, r, r * 0.72, 0, 0, TAU); c.stroke(); }
      drawParticles(c); c.globalAlpha = 1;
      for (const q of texts) if (!q.screen) drawText(c, q);
      c.restore();
    },
    /** Screen-space layer (no shake): MAX overlay, combo heat, flashes. ui.js calls this before the HUD. */
    drawScreen(c) {
      c.save();
      if (comboHeat > 0.02) edge(c, '#ff7a1f', comboHeat * (0.38 + 0.08 * Math.sin(time * 8)));
      if (maxOn > 0.02) drawMax(c);
      if (flashA > 0.01) { c.globalAlpha = flashA; c.fillStyle = flashCol; c.fillRect(0, 0, W, H); }
      c.restore();
    },
    drawScreenText(c) { for (const q of texts) if (q.screen) drawText(c, q); },
  });
  // Screen-edge glow (MAX MODE, combo heat). Stretching a small image over the whole canvas with smoothing cost ~10 ms a frame
  // in software raster at 3200x1800 (MAX-117). So: a half-resolution copy, nearest-neighbour (a soft gradient shows no blocks
  // at 2x), and the fully transparent middle is skipped. ~3 ms there; the same picture to the eye.
  const edges = new Map(), STRIPS = [[0, 0, 1600, 241], [0, 659, 1600, 241], [0, 241, 429, 418], [1171, 241, 429, 418]]; // outside the inner ellipse's box
  function edge(c, col, a) {
    const pr = Math.min(2, MAX.pixelRatio || 1), key = col + '@' + pr; let v = edges.get(key);
    if (!v) {
      for (const k of edges.keys()) if (k.startsWith(col + '@')) edges.delete(k);
      v = document.createElement('canvas'); v.width = Math.round(800 * pr); v.height = Math.round(450 * pr); const g = v.getContext('2d');
      g.setTransform(v.width / 320, 0, 0, v.height / 320, 0, 0); const r = g.createRadialGradient(160, 160, 105, 160, 160, 215);
      r.addColorStop(0, col + '00'); r.addColorStop(1, col); g.fillStyle = r; g.fillRect(0, 0, 320, 320); edges.set(key, v);
    }
    const k = v.width / W; c.globalAlpha = clamp(a, 0, 1); c.imageSmoothingEnabled = false;
    for (const [x, y, w, h] of STRIPS) c.drawImage(v, x * k, y * k, w * k, h * k, x, y, w, h);
    c.imageSmoothingEnabled = true; c.globalAlpha = 1;
  }
  function drawMax(c) {
    const red = reduced(), pulse = red ? 0.5 : 0.5 + 0.5 * Math.sin(time * 11);
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.26 * maxOn; c.fillStyle = '#ff2fa0'; c.fillRect(0, 130, W, H - 130); c.globalCompositeOperation = 'source-over';
    edge(c, '#ff2fa0', maxOn * (0.6 + pulse * 0.3));
    if (!red) {
      c.globalAlpha = 0.5 * maxOn; c.fillStyle = '#fff'; c.beginPath();
      const f = Math.floor(time * 18);
      for (let i = 0; i < 46; i++) {
        const h = Math.sin(i * 91.7 + f * 37.3) * 43758.5, r = h - Math.floor(h), a = (i / 46) * TAU + r * 0.12, wd = 0.006 + r * 0.011, r0 = 610 + r * 190;
        const ca = Math.cos(a), sa = Math.sin(a);
        c.moveTo(800 + ca * r0, 480 + sa * r0 * 0.62); c.lineTo(800 + Math.cos(a - wd) * 1150, 480 + Math.sin(a - wd) * 1150); c.lineTo(800 + Math.cos(a + wd) * 1150, 480 + Math.sin(a + wd) * 1150); c.closePath();
      }
      c.fill();
    }
    c.globalAlpha = maxOn; c.lineWidth = 10 + pulse * 8; c.strokeStyle = red ? '#ffd23f' : 'hsl(' + ((time * 260) % 360) + ' 100% 60%)'; c.strokeRect(0, 0, W, H); c.globalAlpha = 1;
  }
  const COOK = { pan: 'steam', pot: 'steam', grill: 'smoke', fryer: 'oil', oven: 'steam' };
  function ambient(g) {
    for (const s of g.stations) {
      if (s.fire) { burst('flames', s.x, s.y - 24, { n: 3, spread: 26 }); if (Math.random() < 0.5) burst('smoke', s.x, s.y - 60, { n: 1, spread: 16 }); continue; }
      const it = s.item, p = it && (it.p != null ? it.p : s.p); if (!COOK[s.type] || !it || !(p > 0.05)) continue;
      const u = s.y - 38;
      if (p < 1) { if (Math.random() < 0.35) burst('steam', s.x, u, { n: 1, spread: 14, size: 0.8 }); if (s.type === 'fryer' && Math.random() < 0.3) burst('oil', s.x, u, { n: 1, power: 0.6 }); }
      else if (p < 1.35) { if (Math.random() < 0.4) burst('steam', s.x, u, { n: 1, spread: 14 }); }
      else if (p < 1.6) burst('stars', s.x, u, { n: 1, spread: 22, size: 0.55, power: 0.5 });
      else if (Math.random() < 0.8) { burst('sparks', s.x, u, { n: 2, power: 0.55 }); burst('smoke', s.x, u - 8, { n: 1, spread: 12, size: 0.6 }); }
    }
  }

  // ---------- event wiring ----------
  const XY = (d) => d && typeof d.x === 'number';
  const SIZZLE = { grill: 'SIZZLE!', pan: 'SIZZLE!', fryer: 'FSSSH!', pot: 'BLOOP!', oven: 'WHUMP!' }; let firsts = {}; // what has already had its big moment this shift
  const CHOPS = ['CHOP!', 'SNIK!', 'THWAK!'], PRAISE = { good: 'GOOD!', perfect: 'PERFECT!', max: 'MAX!!!' }, QCOL = { good: '#9dff7a', perfect: '#ffe14d', max: '#ff4fc3' };
  const H_ = {
    grab(d) { if (XY(d)) burst('dust', d.x, d.y - 10, { n: 2, size: 0.6 }); },
    drop(d) { if (XY(d)) { burst('dust', d.x, d.y, { n: 3, size: 0.7 }); } },
    throw(d) { if (XY(d)) { burst('dust', d.x, d.y, { n: 5 }); wave(d.x, d.y - 30, { r: 46, w: 6, life: 0.25 }); } },
    catch(d) { if (XY(d)) { burst('stars', d.x, d.y - 40, { n: 6 }); text('CATCH!', d.x, d.y - 90, { size: 30, color: '#7fe9ff' }); fx.shake(0.12); } },
    chop(d) { if (!XY(d)) return; const c = d.ing && MAX.INGREDIENTS && MAX.INGREDIENTS[d.ing]; burst('veg', d.x, d.y - 30, { n: d.crit ? 10 : 4, color: c && c.color }); if (d.crit) { burst('sparks', d.x, d.y - 30, { n: 6 }); text('CRIT!', d.x, d.y - 84, { size: 32, color: '#ffe14d', life: 0.6 }); fx.shake(0.16); fx.hitstop(0.025); } else { fx.shake(0.05); } },
    chopdone(d) { if (XY(d)) { burst('veg', d.x, d.y - 30, { n: 12, power: 1.2 }); text(pick(CHOPS), d.x, d.y - 78, { size: 28, color: '#b8ff9a', life: 0.65 }); } },
    cookstart(d) { // MAX-057: every cooker answers with a noise word; the first of a shift is a proper payoff
      if (!XY(d)) return; const big = !firsts.cook, w = SIZZLE[d.cooker] || 'SIZZLE!'; firsts.cook = 1;
      burst('steam', d.x, d.y - 36, { n: big ? 16 : 6, power: big ? 1.3 : 1 }); burst(d.cooker === 'fryer' ? 'oil' : 'sparks', d.x, d.y - 30, { n: big ? 14 : 4, power: big ? 0.9 : 0.5 });
      text(w, d.x, d.y - (big ? 36 : 50), { size: big ? 50 : 26, color: '#ffb347', life: big ? 1 : 0.55, rot: big ? -0.08 : 0, rise: big ? 8 : 20 }); // low, on the hood: the next arrow sits above
      if (big) { wave(d.x, d.y - 30, { r: 110, w: 12, color: '#ffb347', life: 0.35 }); fx.shake(0.22); fx.hitstop(0.03); }
    },
    cookstage(d) {
      if (!XY(d)) return; const s = d.stage;
      if (s === 'good') { wave(d.x, d.y - 24, { r: 56, w: 7, color: '#9dff7a', life: 0.3 }); burst('steam', d.x, d.y - 36, { n: 4 }); }
      else if (s === 'perfect') { wave(d.x, d.y - 24, { r: 72, w: 9, color: '#ffe14d', life: 0.35 }); burst('stars', d.x, d.y - 40, { n: 5, size: 0.8 }); }
      else if (s === 'max') { wave(d.x, d.y - 24, { r: 96, w: 13, color: '#ff4fc3', life: 0.4 }); burst('sparks', d.x, d.y - 36, { n: 12 }); fx.shake(0.14); text('NOW!', d.x, d.y - 96, { size: 34, color: '#ff4fc3', life: 0.6 }); }
    },
    pull(d) {
      if (!XY(d) || !PRAISE[d.q]) return; const m = d.q === 'max', p = d.q === 'perfect';
      text(PRAISE[d.q], d.x, d.y - 88, { size: m ? 60 : p ? 44 : 30, color: QCOL[d.q], rainbow: m, life: m ? 1.2 : 0.9 });
      burst('stars', d.x, d.y - 36, { n: m ? 18 : p ? 10 : 4 });
      if (m) { burst('sparks', d.x, d.y - 36, { n: 22 }); wave(d.x, d.y - 24, { r: 210, w: 22, color: '#ff4fc3' }); wave(d.x, d.y - 24, { r: 130, w: 12 }); fx.shake(0.45); fx.hitstop(0.08); fx.flash('#ff8adf', 0.22); }
      else if (p) { wave(d.x, d.y - 24, { r: 120, w: 12, color: '#ffe14d' }); fx.shake(0.2); fx.hitstop(0.035); }
    },
    burnt(d) { if (XY(d)) { burst('smoke', d.x, d.y - 36, { n: 16, size: 1.3 }); text('BURNT!', d.x, d.y - 88, { size: 40, color: '#ff6b3d' }); fx.shake(0.3); } },
    fire(d) { if (XY(d)) { burst('flames', d.x, d.y - 30, { n: 20, power: 1.6 }); wave(d.x, d.y - 24, { r: 150, w: 16, color: '#ff7a1f' }); text('FIRE!', d.x, d.y - 122, { size: 44, color: '#ff9a1f' }); fx.shake(0.4); } },
    extinguish(d) { if (XY(d)) { burst('foam', d.x, d.y - 24, { n: 12 }); burst('steam', d.x, d.y - 30, { n: 8 }); if (d.done !== false) text('PHEW!', d.x, d.y - 84, { size: 32, color: '#bdf0ff' }); } },
    plate(d) { if (!XY(d)) return; burst('stars', d.x, d.y - 24, { n: d.done ? 10 : 3, size: 0.7 }); if (d.done || d.recipe) { wave(d.x, d.y - 16, { r: 80, w: 9, color: '#7fe9ff' }); text('ORDER UP!', d.x, d.y - 74, { size: 30, color: '#7fe9ff' }); } },
    serve(d) {
      if (!XY(d)) return; const m = d.q === 'max', p = d.q === 'perfect', n = Math.min(12, d.streak || d.combo || 1);
      if (!firsts.serve && !d.allMax && !(MAX.game && MAX.game.boss)) { // MAX-057: the first plate of a shift gets the party
        text('FIRST DISH!', 800, 590, { size: 120, rainbow: true, life: 1.5, rise: 20, screen: true, rot: -0.05 }); fx.flash('#fff6b0', 0.35); fx.slowmo(0.3, 0.4);
        for (let i = 0; i < 4; i++) burst('confetti', 280 + i * 350, 300, { n: 30, power: 1.4 });
      }
      firsts.serve = 1;
      burst('coins', d.x, d.y - 40, { n: m ? 16 : p ? 10 : 6 }); burst('confetti', d.x, d.y - 60, { n: Math.min(70, (m ? 46 : p ? 26 : 12) + n * 2) });
      text('+' + (d.score || 0), d.x, d.y - 24, { size: Math.min(62, 36 + n * 2 + (m ? 12 : 0)), color: '#ffe14d', life: 1.3 });
      if (PRAISE[d.q] && d.q !== 'good') text(PRAISE[d.q], d.x, d.y - 84, { size: m ? 56 : 40, color: QCOL[d.q], rainbow: m, life: 1.2 });
      wave(d.x, d.y - 40, { r: m ? 260 : 150, w: m ? 24 : 14, color: QCOL[d.q] || '#fff' }); fx.shake(m ? 0.5 : p ? 0.3 : 0.18); fx.hitstop(m ? 0.09 : 0.04);
      if (d.allMax) {
        text('ALL MAX!!!', 800, 400, { size: 150, rainbow: true, life: 1.9, rise: 20, screen: true, rot: -0.06 }); fx.flash('#ffe14d', 0.6); fx.shake(0.9); fx.hitstop(0.14); fx.slowmo(0.5, 0.3);
        for (let i = 0; i < 4; i++) wave(d.x, d.y - 40, { r: 300 + i * 190, w: 34 - i * 5, life: 0.5 + i * 0.14, color: ['#ffe14d', '#ff4fc3', '#7fe9ff', '#ffffff'][i] });
        burst('coins', d.x, d.y - 40, { n: 40, power: 1.5 }); burst('stars', d.x, d.y - 40, { n: 40, power: 2 }); burst('sparks', d.x, d.y - 40, { n: 50, power: 1.7 }); for (let i = 0; i < 4; i++) burst('confetti', 280 + i * 350, 300, { n: 40, power: 1.5 });
      }
      if (d.dare) { text(d.allMax ? 'DARE WON! x3' : 'DARE MISSED', d.x, d.y - 20, { size: d.allMax ? 60 : 30, color: d.allMax ? '#ffe14d' : '#c9b6d8', life: 1.6 }); }
      if (d.trick) { text('TRICK SHOT!', d.x, d.y + 46, { size: 52, color: '#7fe9ff', life: 1.5, rainbow: true }); burst('stars', d.x, d.y - 40, { n: 20, power: 1.4 }); fx.slowmo(0.35, 0.35); fx.flash('#7fe9ff', 0.25); }
    },
    wrong(d) { if (XY(d)) { text('WRONG DISH!', d.x, d.y - 30, { size: 38, color: '#ff5a5a' }); burst('smoke', d.x, d.y - 40, { n: 6 }); } fx.shake(0.3); },
    customer_lost(d) { if (XY(d)) { text('I\'M LEAVING!', d.x, d.y - 60, { size: 32, color: '#ff5a5a', life: 1.2 }); burst('smoke', d.x, d.y - 30, { n: 8 }); } fx.shake(0.3); fx.flash('#ff2030', 0.2); },
    reorder(d) { if (XY(d)) burst('steam', d.x, d.y - 60, { n: 8 }); },
    boss_hungry(d) { fx.shake(0.45); text('HUNGRIER!', 800, 330, { size: 60, color: '#ff8a3d', life: 1.4, rise: 20, screen: true }); if (XY(d)) burst('steam', d.x, d.y, { n: 14 }); },
    combo(d) {
      const n = (d && d.n) || 0;
      if (n === 5 || n === 10 || n === 15 || (n >= 20 && n % 10 === 0)) {
        text(n >= 15 ? 'UNSTOPPABLE! x' + n : n >= 10 ? 'ON A ROLL! x' + n : 'COMBO x' + n + '!', 800, 400, { size: Math.min(96, 54 + n * 2), color: '#ffb300', life: 1.3, rise: 40, screen: true, rainbow: n >= 10 });
        burst('confetti', 800, 400, { n: 60, power: 1.4 }); fx.shake(0.3);
      }
    },
    combosave(d) { if (XY(d)) { burst('stars', d.x, d.y, { n: 14 }); wave(d.x, d.y, { r: 120, color: '#7fe9ff' }); } },
    singe(d) { if (XY(d)) { burst('flames', d.x, d.y - 20, { n: 8 }); fx.shake(0.15); } },
    stun(d) { if (XY(d)) { burst('stars', d.x, d.y - 80, { n: 10 }); text('OOF!', d.x, d.y - 110, { size: 36, color: '#ff8a3d' }); fx.shake(0.35); } },
    deny(d) { if (XY(d)) burst('dust', d.x, d.y - 20, { n: 3 }); },
    newrecipe(d) { const r = d && MAX.RECIPES && MAX.RECIPES[d.recipe]; if (r) text('NEW ORDER: ' + r.name.toUpperCase(), 800, 330, { size: 40, color: '#7fe9ff', life: 1.6, screen: true, rise: 20 }); },
    combobreak(d) { if (!d || d.n > 2 || d.n == null) text('COMBO LOST', 800, 330, { size: 46, color: '#c9b6d8', life: 0.9, screen: true }); fx.shake(0.15); },
    maxready() { const h = MAX.game && MAX.game.chefs && MAX.game.chefs[0]; if (h) { text('MAX READY!', h.x, h.y - 130, { size: 44, rainbow: true, life: 1.5 }); wave(h.x, h.y - 40, { r: 160, color: '#ff4fc3' }); burst('stars', h.x, h.y - 50, { n: 16 }); } },
    maxstart() { text('MAX MODE!!!', 800, 450, { size: 140, rainbow: true, life: 1.1, rise: 20, screen: true, rot: -0.07 }); fx.flash('#ffffff', 0.7); fx.shake(0.8); fx.slowmo(0.45, 0.25); const a = (MAX.game && MAX.game.chefs) || []; for (const h of a) { burst('sparks', h.x, h.y - 50, { n: 40, power: 1.6 }); burst('stars', h.x, h.y - 50, { n: 26, power: 1.6 }); wave(h.x, h.y - 40, { r: 520, w: 40, life: 0.7, color: '#ff4fc3' }); wave(h.x, h.y - 40, { r: 320, w: 24, life: 0.6 }); } },
    maxend() { fx.flash('#ff4fc3', 0.2); text('whew.', 800, 450, { size: 44, color: '#fff', life: 0.8, screen: true }); },
    boss_in() { fx.shake(0.9); fx.flash('#ff2030', 0.35); burst('dust', 800, 250, { n: 40, power: 4, size: 2 }); },
    boss_hit(d) { const x = XY(d) ? d.x : 800, y = XY(d) ? d.y : 200; burst('sparks', x, y, { n: 24 }); burst('crumbs', x, y, { n: 26, power: 1.5, size: 1.5 }); wave(x, y, { r: 240, w: 22, color: '#ffe14d' }); if (d && d.dmg) text('CHOMP! -' + Math.round(d.dmg), x, y - 10, { size: 46, color: '#ff8a3d' }); fx.shake(0.5); fx.hitstop(0.09); },
    boss_attack(d) { fx.shake(0.5); if (XY(d)) { wave(d.x, d.y, { r: 220, w: 20, color: '#ff3d3d' }); burst('smoke', d.x, d.y, { n: 12 }); } },
    boss_defeat() { fx.shake(1); fx.flash('#fff', 0.8); fx.slowmo(1.2, 0.2); text('FULL! K.O.!', 800, 420, { size: 130, rainbow: true, life: 2, rise: 20, screen: true }); for (let i = 0; i < 5; i++) burst('confetti', 260 + i * 270, 260, { n: 44, power: 1.5 }); burst('coins', 800, 220, { n: 50, power: 1.5 }); },
    gimmick(d) { const k = d && d.kind; if (k === 'quake') { fx.shake(0.95); for (let i = 0; i < 8; i++) burst('dust', rnd(180, 1420), rnd(280, 880), { n: 5 }); } if (k === 'flare') { fx.shake(0.2); if (XY(d)) { burst('flames', d.x, d.y - 30, { n: 14, power: 1.4 }); text('FLARE!', d.x, d.y - 90, { size: 34, color: '#ff9a1f' }); } } },
    tick(d) { if (MAX.game && MAX.game.cd) return; /* a COUNTDOWN SHIFT counts in the clock corner instead (MAX-174) */ if (d && d.left <= 10 && d.left > 0) text(Math.ceil(d.left), 800, 480, { size: 130, color: d.left <= 3 ? '#ff3d3d' : '#ffffff', life: 0.7, rise: 0, screen: true, rot: 0 }); },
    shiftstart() { fx.reset(); firsts = {}; },
    shiftend(d) { if (d && d.stars > 0) for (let i = 0; i < 5; i++) burst('confetti', 200 + i * 300, 320, { n: 34, power: 1.3 }); fx.shake(0.3); },
    dash(d) { if (XY(d)) { burst('dust', d.x, d.y, { n: 9, size: 1.2 }); } },
    taco_in(d) { if (XY(d)) { wave(d.x, d.y, { r: 200, color: '#ffd23f', w: 18 }); burst('stars', d.x, d.y, { n: 14 }); } },
    taco_catch(d) {
      text('TACO TIME!!!', 800, 430, { size: 165, rainbow: true, life: 1.6, rise: 20, screen: true, rot: -0.07 }); text('DOUBLE SCORE', 800, 590, { size: 56, color: '#ffe14d', life: 1.6, rise: 20, screen: true, rot: 0.03 });
      fx.flash('#ffd23f', 0.7); fx.shake(0.9); fx.hitstop(0.12); fx.slowmo(0.5, 0.3); const x = XY(d) ? d.x : 800, y = XY(d) ? d.y : 450; burst('tacos', x, y, { n: 44, power: 1.5 }); burst('sparks', x, y, { n: 40, power: 1.7 }); for (let i = 0; i < 3; i++) wave(x, y, { r: 280 + i * 220, w: 34 - i * 6, life: 0.5 + i * 0.15, color: ['#ffd23f', '#ff5a1f', '#ffffff'][i] });
      for (let i = 0; i < 5; i++) { burst('tacos', 180 + i * 310, 250, { n: 16, power: 1.3 }); burst('confetti', 180 + i * 310, 250, { n: 18, power: 1.3 }); }
    },
    taco_miss(d) { if (XY(d)) text('adios, taco', clamp(d.x, 200, 1400), d.y, { size: 28, color: '#ffe9b0', life: 1 }); },
    taco_end() { text('taco time over', 800, 450, { size: 44, color: '#ffe9b0', life: 0.9, screen: true }); },
    bump(d) { if (XY(d)) { burst('stars', d.x, d.y - 50, { n: 8 }); text('BONK!', d.x, d.y - 100, { size: 32, color: '#ffd166' }); fx.shake(0.25); } },
    step(d) { if (XY(d) && Math.random() < 0.3) burst('dust', d.x, d.y, { n: 1, size: 0.45 }); },
  };
  // The emitter lives in an engine file that may load after this one.
  let wired = false;
  fx.wire = function () { if (wired || !MAX.on) return; wired = true; for (const e in H_) MAX.on(e, (d) => { if (MAX.headless) return; try { H_[e](d); } catch (err) { console.error('[fx]', e, err); } }); };
  fx.wire(); if (!wired) window.addEventListener('DOMContentLoaded', fx.wire);
})();
