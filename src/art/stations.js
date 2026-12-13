// Stations: per-world skins, cached static bodies + tiny live animation. Owner: agent 6.
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, S = A.station, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, poly, shine, shade } = A;
  // Vertical layout of a unit: top surface T..F, front face F..B. Work spot = (0,-14).
  const T = -60, F = 20, B = 40;

  const line = (c, pts, col, w) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };

  const SK = {
    diner: {
      top: '#fff0d8', lip: '#dfe8f0', front: '#e5383b', acc: '#1fb8b0', metal: '#cfdae6', pot: '#f2c230', dome: '#dfe6ee', crate: '#e0a458',
      topDeco(c) { const r = A.rng(7); for (let i = 0; i < 9; i++) dot(c, -34 + r() * 68, T + 10 + r() * 58, 1.3, '#f1dcbc'); },
      frontDeco(c) { rect(c, -40, F + 7, 80, 3, '#fff'); rect(c, -40, F + 12, 80, 2, '#fff'); rect(c, -40, B - 4, 80, 4, '#8f1d2c'); },
    },
    neon: {
      top: '#4a4280', lip: '#ff4fb0', front: '#231c4a', acc: '#2ff0ff', metal: '#7d82b8', pot: '#8a4dff', dome: '#5b4fa0', crate: '#2a9fc4',
      topDeco(c) { rect(c, -40, T + 12, 80, 1.5, '#554c90'); rect(c, -40, F - 14, 80, 1.5, '#554c90'); },
      frontDeco(c) { rect(c, -40, F + 8, 80, 6, 'rgba(47,240,255,.28)'); rect(c, -40, F + 9.5, 80, 3, '#2ff0ff'); rect(c, -40, F + 10.3, 80, 1.2, '#e8ffff'); },
    },
    inferno: {
      top: '#efae62', lip: '#a5512a', front: '#f7ecd4', acc: '#ff7a1a', metal: '#a98f86', pot: '#d9542b', dome: '#d9794a', crate: '#c9793a',
      topDeco(c) { for (const y of [T + 26, T + 52]) rect(c, -40, y, 80, 1.5, '#e3a056'); },
      frontDeco(c) { for (let i = 0; i < 4; i++) { const x = -30 + i * 20; poly(c, [[x, F + 3], [x + 8, F + 11], [x, F + 19], [x - 8, F + 11]], i % 2 ? '#1f6fc0' : '#e8452f', 0); dot(c, x, F + 11, 3.2, '#ffd23e'); dot(c, x + 10, F + 4, 2, '#2a9d62'); dot(c, x + 10, F + 18, 2, '#2a9d62'); } },
    },
    volcano: {
      top: '#f8f3f0', lip: '#e3d2c0', front: '#c95f3f', acc: '#3f9b4f', metal: '#c5bdb8', pot: '#c8703a', dome: '#e9d8c4', crate: '#d0a05c',
      topDeco(c) { line(c, [[-28, T + 40], [-8, T + 33], [12, T + 44], [30, T + 40]], '#efe7e6', 2); },
      frontDeco(c) { rect(c, -40, B - 4, 80, 4, '#8f3a2a'); line(c, [[-40, F + 10], [-20, F + 7], [0, F + 11], [20, F + 7], [40, F + 10]], '#2e7a3e', 2.4); [[-28, 5], [-10, 13], [10, 5], [28, 13]].forEach(([x, y], i) => blob(c, x, F + y, 5, 3, i % 2 ? '#6cc356' : '#4fae4c', 0, i % 2 ? 0.6 : -0.6)); },
    },
    orbit: {
      top: '#e8eefb', lip: '#6a7cf0', front: '#9aa7d4', acc: '#8a5cff', metal: '#b9c4e6', pot: '#5d6ff0', dome: '#dbe3fa', crate: '#7484c8',
      topDeco(c) { rect(c, -40, T + 11, 80, 2, '#d3dcf3'); rect(c, -40, F - 13, 80, 2, '#d3dcf3'); },
      frontDeco(c) { rr(c, -33, F + 6, 30, 9, 4, '#5a6699', 0); rect(c, 3, F + 6, 2, 10, '#7684b8'); dot(c, 14, F + 11, 3, '#4dffb0'); dot(c, 23, F + 11, 3, '#ffd23e'); dot(c, 32, F + 11, 3, '#ff5c8a'); rect(c, -40, B - 4, 80, 4, '#6c79ad'); },
    },
  };
  const skin = (o) => SK[o.world] || SK.diner, wid = (o) => (SK[o.world] ? o.world : 'diner');

  /** Cabinet body: outlined top/front/bottom only, so runs read as one long counter. Run ends get `cap`. */
  function base(c, s, top) {
    rect(c, -40, F, 80, B - F, s.front); s.frontDeco(c);
    rect(c, -40, F, 80, 4, 'rgba(43,16,48,.28)');
    rect(c, -40, T, 80, F - T, top || s.top);
    if (!top) { c.save(); c.beginPath(); c.rect(-40, T, 80, F - T); c.clip(); s.topDeco(c); c.restore(); }
    rect(c, -40, T + 1.5, 80, 3, 'rgba(255,255,255,.5)');
    rect(c, -40, F - 5, 80, 5, s.lip); rect(c, -40, F - 5, 80, 1.6, 'rgba(255,255,255,.55)');
    c.strokeStyle = OUT; c.lineWidth = 3; c.lineJoin = 'miter';
    for (const y of [T, F, B]) { c.beginPath(); c.moveTo(-40.5, y); c.lineTo(40.5, y); c.stroke(); }
    c.fillStyle = 'rgba(43,16,48,.1)'; c.fillRect(-40, T + 2, 1, B - T - 2); c.fillRect(39, T + 2, 1, B - T - 2); // whisper of a seam between neighbours
  }
  /** Static part, cached: 160 box covering y -100..60. */
  function still(c, key, fn) { c.translate(0, -20); MAX.sprite(c, 'st/' + key, 160, 160, (k) => { k.translate(0, 20); fn(k); }); c.translate(0, 20); }

  // ---- live bits ------------------------------------------------------------
  function tongue(c, x, y, w, h, sway, col) {
    c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.25, y - h * 0.45, x - w * 0.1 + sway * 0.4, y - h * 0.55, x + sway, y - h);
    c.bezierCurveTo(x + w * 0.35 + sway * 0.5, y - h * 0.6, x + w * 1.3, y - h * 0.4, x + w, y); c.quadraticCurveTo(x, y + w * 0.55, x - w, y); c.fillStyle = col; c.fill();
  }
  function burner(c, t, y, xs, h) {
    for (let i = 0; i < xs.length; i++) { const k = h * (0.8 + 0.3 * Math.sin(t * 17 + i * 2.4)), s = Math.sin(t * 11 + i) * 2; tongue(c, xs[i], y, 5, k, s, '#ff8a1f'); tongue(c, xs[i], y, 2.8, k * 0.6, s * 0.6, '#ffe65a'); }
  }
  function steam(c, t, x, y, n, a) {
    c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; c.globalAlpha = a * Math.sin(k * Math.PI); c.beginPath(); c.arc(x + Math.sin(k * 6 + i * 2) * 5 + (i - (n - 1) / 2) * 13, y - k * 30, 4 + k * 6, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  function bubbles(c, t, cx, cy, rx, ry, n, col, sp) {
    for (let i = 0; i < n; i++) {
      const k = (t * sp + i * 0.377) % 1, a = i * 2.4 + Math.floor(t * sp + i * 0.377) * 1.7, d = 0.35 + 0.6 * ((i * 0.618) % 1), r = 1.5 + k * 4.2;
      c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1; c.beginPath(); c.arc(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, r, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    }
    c.globalAlpha = 1;
  }
  /** Full station blaze, drawn over the unit (also reusable by FX). */
  A.blaze = function (c, t, s) {
    s = s || 1; c.save(); c.scale(s, s);
    const L = [[-25, 14, 46], [23, 14, 50], [0, 17, 66], [-13, 10, 34], [14, 10, 32]];
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < L.length; i++) {
      const [x, w, h] = L[i], hh = h * (0.82 + 0.22 * Math.sin(t * 13 + i * 1.9)), sw = Math.sin(t * 8 + i * 2.3) * 8, y = 16 + (i > 2 ? 6 : 0);
      if (pass === 0) tongue(c, x, y + 2, w + 3.5, hh + 7, sw, OUT); else if (pass === 1) tongue(c, x, y, w, hh, sw, i % 2 ? '#ff5a1f' : '#ff7a1f'); else tongue(c, x, y, w * 0.55, hh * 0.58, sw * 0.6, '#ffe14d');
    }
    for (let i = 0; i < 5; i++) { const k = (t * 0.9 + i * 0.21) % 1; dot(c, Math.sin(i * 2.6 + t * 3) * 26, 4 - k * 92, 3.2 * (1 - k), '#ffd23e'); }
    c.restore();
  };
  /** o.l / o.r === false: nothing beside this tile, so close the end of the run with a full outline. */
  const cap = (c, o) => { c.fillStyle = OUT; if (o.l === false) c.fillRect(-41.5, T - 1.5, 3, B - T + 3); if (o.r === false) c.fillRect(38.5, T - 1.5, 3, B - T + 3); };
  const reg = (type, fn) => { S[type] = (c, o) => { fn(c, o || {}, (o && o.t) || 0, skin(o || {}), wid(o || {})); if (o && type !== 'belt') cap(c, o); if (o && o.fire) A.blaze(c, o.t || 0); }; };

  // ---- dead simple units ----------------------------------------------------
  reg('counter', (c, o, t, s, w) => still(c, 'counter/' + w, (k) => base(k, s)));

  reg('board', (c, o, t, s, w) => {
    still(c, 'board/' + w, (k) => {
      base(k, s);
      blob(k, 2, -9, 35, 25, 'rgba(43,16,48,.2)', 0);
      rr(k, -33, -42, 58, 50, 8, '#b9703a', 3.5); rr(k, -33, -44, 58, 46, 8, '#efba76', 3.5);
      line(k, [[-26, -33], [18, -33]], '#dc9f58', 2.5); line(k, [[-26, -21], [10, -21]], '#dc9f58', 2.5); line(k, [[-20, -8], [18, -8]], '#dc9f58', 2.5);
      dot(k, -26, -37, 3, OUT); shine(k, -8, -40, 12, 1.8, 0, 0.7);
    });
    c.save(); const a = o.active ? Math.abs(Math.sin(t * 16)) : 0;
    c.translate(32, -20 - a * 12); c.rotate(o.active ? -0.12 - a * 0.35 : 0.06);
    MAX.sprite(c, 'st/knife', 70, 70, (k) => { rr(k, -5, 8, 10, 22, 4.5, '#e5383b', 3); dot(k, 0, 15, 1.5, '#fff'); dot(k, 0, 23, 1.5, '#fff'); k.beginPath(); k.moveTo(-6, 8); k.lineTo(6, 8); k.lineTo(6, -24); k.quadraticCurveTo(-7, -18, -6, 8); ink(k, '#e6eef7', 3); line(k, [[2.5, 3], [2.5, -16]], '#fff', 2); });
    c.restore();
  });

  // ---- crate ----------------------------------------------------------------
  reg('crate', (c, o, t, s, w) => still(c, 'crate/' + w + '/' + o.ing, (k) => {
    const b = s.crate, d = shade(b, -0.28), l = shade(b, 0.28);
    rect(k, -40, T, 80, B - T, shade(s.front, -0.25));
    rr(k, -38, -57, 76, 68, 7, d, 3.5); rr(k, -31, -50, 62, 56, 5, '#3b1a35', 3);
    if (o.ing) {
      for (const [x, y, z, r] of [[-15, -38, 36, -0.4], [15, -38, 36, 0.4], [-18, -14, 38, 0.3], [18, -14, 38, -0.3], [0, -24, 46, 0]]) { k.save(); k.translate(x, y); k.rotate(r); MAX.drawFood(k, o.ing, 'raw', z); k.restore(); }
    }
    // front wall
    rr(k, -38, 0, 76, 39, 5, b, 3.5);
    if (w === 'diner' || w === 'inferno') { line(k, [[-36, 13], [36, 13]], d, 2.5); line(k, [[-36, 26], [36, 26]], d, 2.5); [[-32, 7], [32, 7], [-32, 33], [32, 33]].forEach(([x, y]) => dot(k, x, y, 1.8, OUT)); }
    if (w === 'neon') { for (let x = -31; x < 32; x += 9) rr(k, x, 6, 5, 27, 2.5, d, 0); rect(k, -36, 34, 72, 2.5, '#2ff0ff'); }
    if (w === 'volcano') for (let y = 5; y < 37; y += 8) for (let x = -34 + ((y - 5) / 8 % 2) * 6; x < 34; x += 12) blob(k, x + 2, y + 2, 5.5, 3, l, 0, 0.35);
    if (w === 'orbit') { rr(k, -34, 5, 12, 29, 4, d, 0); rr(k, 22, 5, 12, 29, 4, d, 0); dot(k, -28, 11, 2.4, '#4dffb0'); dot(k, 28, 11, 2.4, '#4dffb0'); }
    rect(k, -34, 2, 68, 2.6, 'rgba(255,255,255,.5)');
    // label
    rr(k, -17, 5, 34, 31, 6, '#fff8e8', 3);
    if (o.ing) { k.save(); k.translate(0, 20.5); MAX.drawFood(k, o.ing, 'raw', 28); k.restore(); }
  }));

  // ---- cookers --------------------------------------------------------------
  const hob = (k, s) => { base(k, s); rr(k, -35, -53, 70, 64, 8, '#4a3a55', 3.5); rr(k, -35, -53, 70, 6, 3, '#6f5c7c', 0); [-24, 24].forEach((x) => { blob(k, x, 30, 5.5, 5.5, '#fff0d8', 2.5); line(k, [[x, 30], [x + 2, 26.5]], OUT, 2); }); };

  reg('pan', (c, o, t, s, w) => {
    still(c, 'hob/' + w, (k) => { hob(k, s); blob(k, 0, -17, 31, 25, '#2d2036', 3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(k, [[Math.cos(a) * 22, -17 + Math.sin(a) * 17], [Math.cos(a) * 32, -17 + Math.sin(a) * 26]], '#857494', 3.5); } });
    if (o.active) burner(c, t, 11, [-25, -13, 0, 13, 25], 17);
    c.save(); if (o.active) c.translate(Math.sin(t * 31) * 0.7, Math.sin(t * 23) * 0.6);
    still(c, 'pan', (k) => {
      k.save(); k.translate(17, 0); k.rotate(-0.5); rr(k, -6, 4, 12, 31, 6, '#e5383b', 3.5); rr(k, -3, 10, 3, 18, 1.5, '#ff8a7a', 0); dot(k, 0, 30, 2, OUT); k.restore();
      blob(k, 0, -12, 32, 23, '#37304a', 3.5); blob(k, 0, -17, 32, 23, '#7b7494', 3.5); blob(k, 0, -15, 25.5, 17, '#433a56', 2); k.beginPath(); k.ellipse(0, -17, 28.5, 20, 0, 3.4, 4.6); k.strokeStyle = '#fff'; k.lineWidth = 2.5; k.stroke(); blob(k, -9, -22, 8, 3.5, 'rgba(255,255,255,.16)', 0, -0.4);
    });
    if (o.active) { for (let i = 0; i < 5; i++) { const q = (t * 2.6 + i * 0.23) % 1, a = i * 1.35 + Math.floor(t * 2.6 + i * 0.23); dot(c, Math.cos(a) * (20 + q * 14), -16 - Math.sin(q * 3.14) * 14 + Math.sin(a) * 12, 2.2 * (1 - q) + 0.6, '#ffe27a'); } steam(c, t, 0, -36, 2, 0.35); }
    c.restore();
  });

  reg('pot', (c, o, t, s, w) => {
    still(c, 'hob/' + w, (k) => hob(k, s));
    if (o.active) burner(c, t, 19, [-26, -13, 0, 13, 26], 15);
    c.save(); if (o.active) c.rotate(Math.sin(t * 24) * 0.008);
    still(c, 'pot/' + w, (k) => {
      const p = s.pot;
      k.save(); k.translate(21, -55); k.rotate(0.5); blob(k, 0, 0, 24, 17, shade(p, -0.12), 3.5); blob(k, -2, -3, 17, 10, shade(p, 0.18), 0); blob(k, 0, -4, 5.5, 5.5, '#3a2440', 3); k.restore();
      [-1, 1].forEach((d) => { k.beginPath(); k.ellipse(d * 34, -5, 6.5, 8, 0, 0, TAU); k.lineWidth = 9; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 3.5; k.strokeStyle = '#cfc6da'; k.stroke(); });
      k.beginPath(); k.moveTo(-33, -20); k.lineTo(-30, 10); k.quadraticCurveTo(0, 31, 30, 10); k.lineTo(33, -20); k.closePath(); ink(k, p, 3.5);
      k.beginPath(); k.moveTo(12, 16); k.quadraticCurveTo(25, 14, 28, 9); k.lineTo(31, -14); k.lineTo(18, -4); k.closePath(); k.fillStyle = shade(p, -0.25); k.fill();
      line(k, [[-26, -3], [-24, 8]], 'rgba(255,255,255,.75)', 4);
      blob(k, 0, -20, 33, 20, shade(p, 0.3), 3.5); blob(k, 0, -18, 27, 15, '#ffb84a', 3); k.beginPath(); k.ellipse(0, -16, 25, 12, 0, 0.2, 2.9); k.strokeStyle = '#ffd98a'; k.lineWidth = 2; k.stroke();
    });
    if (o.active) { bubbles(c, t, 0, -18, 24, 12, 9, '#ffdf95', 1.7); steam(c, t, -4, -34, 4, 0.6); }
    c.restore();
  });

  reg('grill', (c, o, t, s, w) => {
    still(c, 'grill/' + w, (k) => {
      base(k, s);
      // raised lid
      k.beginPath(); k.moveTo(-36, -44); k.bezierCurveTo(-38, -104, 38, -104, 36, -44); k.closePath(); ink(k, '#c9302f', 3.5);
      k.beginPath(); k.moveTo(-28, -46); k.bezierCurveTo(-29, -84, 29, -84, 28, -46); k.closePath(); ink(k, '#4a2036', 2.5);
      k.beginPath(); k.moveTo(-31, -60); k.quadraticCurveTo(-27, -80, -10, -84); k.strokeStyle = '#ff9d8c'; k.lineWidth = 3.5; k.stroke(); rr(k, -13, -95, 26, 7, 3.5, '#f0e4d0', 3);
      rr(k, -37, -49, 74, 64, 7, '#3a2d45', 3.5); rr(k, -31, -43, 62, 51, 4, '#5a1f24', 2.5);
      const r = A.rng(5); for (let i = 0; i < 22; i++) blob(k, -26 + r() * 52, -38 + r() * 41, 5, 4, ['#7a2c22', '#a33d22', '#5a2a30'][i % 3], 0, r() * 3);
      [-22, 0, 22].forEach((x) => { blob(k, x, 31, 4.5, 4.5, '#ffcf3f', 2.5); });
    });
    if (o.active) {
      c.globalAlpha = 0.6 + 0.25 * Math.sin(t * 9); rect(c, -29, -41, 58, 47, '#ff5a1f'); c.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const h = 17 + 9 * Math.sin(t * 14 + i * 2.1), x = -24 + i * 9.6, y = i % 2 ? 5 : -14; tongue(c, x, y, 6, h, Math.sin(t * 9 + i) * 3, '#ffa21f'); tongue(c, x, y, 3, h * 0.55, 0, '#fff07a'); }
    }
    still(c, 'grate', (k) => { for (let x = -24; x <= 24; x += 12) { line(k, [[x, -42], [x, 7]], OUT, 6.5); line(k, [[x, -42], [x, 7]], '#a79bb8', 3.2); line(k, [[x - 0.8, -40], [x - 0.8, -22]], '#f0eaff', 1.3); } line(k, [[-30, -43], [30, -43]], '#8a7d9c', 3.5); line(k, [[-30, 8], [30, 8]], '#b9adca', 3.5); });
    if (o.active) steam(c, t, 0, -56, 3, 0.4);
  });

  reg('fryer', (c, o, t, s, w) => {
    still(c, 'fryer/' + w, (k) => {
      base(k, s); const m = '#d4dde8';
      rr(k, -36, -92, 72, 48, 6, m, 3.5); rect(k, -33, -89, 66, 4, '#fff'); rr(k, -28, -82, 35, 18, 4, '#3a2440', 2.5); k.fillStyle = '#ffcf3f'; k.font = 'bold 13px sans-serif'; k.textAlign = 'center'; k.fillText('FRY', -10.5, -68.5); blob(k, 21, -73, 8.5, 8.5, '#fff', 2.5); line(k, [[21, -73], [25, -78]], '#e5383b', 2.5);
      rr(k, -37, -55, 74, 70, 7, m, 3.5); rr(k, -31, -48, 62, 54, 8, '#8a5312', 3); rr(k, -28, -42, 56, 45, 7, '#f7b01e', 0); rr(k, -28, -42, 56, 6, 4, '#c97c10', 0); blob(k, -12, -28, 10, 3, 'rgba(255,255,255,.4)', 0, -0.2);
    });
    if (o.active) { c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 10); rr(c, -28, -42, 56, 45, 7, '#ffe65a', 0); c.globalAlpha = 1; bubbles(c, t, 0, -19, 24, 18, 15, '#fff0a0', 3); }
    c.save(); if (o.active) c.translate(0, Math.sin(t * 19) * 1.2);
    still(c, 'basket', (k) => {
      k.globalAlpha = 0.55; for (let i = -20; i <= 20; i += 10) { line(k, [[i, -38], [i, 0]], '#7a6a80', 1.6); line(k, [[-25, -19 + i * 0.85], [25, -19 + i * 0.85]], '#7a6a80', 1.6); } k.globalAlpha = 1;
      k.beginPath(); k.roundRect(-26, -40, 52, 42, 7); k.lineWidth = 6; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 2.6; k.strokeStyle = '#e8eef6'; k.stroke();
      line(k, [[0, 2], [0, 16]], OUT, 8); line(k, [[0, 2], [0, 16]], '#e8eef6', 3.5); rr(k, -6.5, 13, 13, 22, 6, '#2b2b3d', 3); rr(k, -3, 17, 3, 12, 1.5, '#8a8aa8', 0);
    });
    c.restore(); if (o.active) steam(c, t, 0, -48, 3, 0.4);
  });

  const mouth = (k) => { k.beginPath(); k.moveTo(-27, 9); k.lineTo(-27, -18); k.bezierCurveTo(-27, -54, 27, -54, 27, -18); k.lineTo(27, 9); k.closePath(); };
  reg('oven', (c, o, t, s, w) => {
    still(c, 'oven/' + w, (k) => {
      base(k, s); const d = s.dome, dk = shade(d, -0.22);
      rr(k, 10, -97, 17, 30, 4, dk, 3.5); rr(k, 7, -99, 23, 9, 4, d, 3);
      k.beginPath(); k.moveTo(-38, 14); k.lineTo(-38, -28); k.bezierCurveTo(-38, -100, 38, -100, 38, -28); k.lineTo(38, 14); k.closePath(); ink(k, d, 3.5);
      k.save(); k.clip();
      k.beginPath(); k.moveTo(38, 14); k.lineTo(38, -30); k.quadraticCurveTo(36, -66, 14, -80); k.quadraticCurveTo(30, -50, 28, 14); k.closePath(); k.fillStyle = dk; k.fill();
      if (w === 'volcano' || w === 'inferno') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; line(k, [[Math.cos(a) * 28, -18 + Math.sin(a) * 28], [Math.cos(a) * 40, -20 + Math.sin(a) * 56]], shade(d, -0.35), 2); } }
      else { k.beginPath(); k.moveTo(-38, -40); k.quadraticCurveTo(0, -86, 38, -40); k.strokeStyle = s.acc; k.lineWidth = 6; k.stroke(); }
      k.restore();
      k.beginPath(); k.moveTo(-31, -36); k.quadraticCurveTo(-27, -62, -8, -71); k.strokeStyle = 'rgba(255,255,255,.9)'; k.lineWidth = 4; k.stroke();
      mouth(k); k.lineWidth = 11; k.strokeStyle = OUT; k.stroke(); k.lineWidth = 5.5; k.strokeStyle = w === 'volcano' || w === 'inferno' ? '#b5472f' : s.acc; k.stroke();
      mouth(k); k.fillStyle = '#3a1626'; k.fill(); k.beginPath(); k.ellipse(0, 5, 26, 9, 0, 0, TAU); k.save(); mouth(k); k.clip(); k.beginPath(); k.ellipse(0, 6, 34, 16, 0, 0, TAU); k.fillStyle = '#6a3430'; k.fill(); k.restore();
      rr(k, -34, 8, 68, 8, 3.5, shade(s.metal, 0.2), 3);
    });
    if (o.active) {
      c.save(); mouth(c); c.clip(); c.globalAlpha = 0.85 + 0.15 * Math.sin(t * 8); rect(c, -28, -50, 56, 60, '#ff6a1a'); c.globalAlpha = 1;
      blob(c, 0, 4, 32, 25 + Math.sin(t * 7) * 2, '#ffb02e', 0); blob(c, 0, 8, 25, 14, '#ffe07a', 0);
      for (let i = 0; i < 5; i++) tongue(c, -22 + i * 11, -14, 7, 21 + 7 * Math.sin(t * 12 + i * 2), Math.sin(t * 8 + i) * 4, i % 2 ? '#fff07a' : '#ffd23e');
      c.restore(); steam(c, t, 18, -97, 2, 0.6);
    }
  });

  // ---- service --------------------------------------------------------------
  reg('plates', (c, o, t, s, w) => still(c, 'plates/' + w, (k) => {
    base(k, s); blob(k, 2, 0, 35, 15, 'rgba(43,16,48,.22)', 0);
    for (let i = 0; i < 6; i++) { const y = -2 - i * 6, x = [0, 1.5, -1, 1, -1.5, 0][i]; blob(k, x, y, 32, 18, i % 2 ? '#ffffff' : '#e9e2f0', 3); if (i < 5) { k.beginPath(); k.ellipse(x, y, 29, 15, 0, 0.5, 2.6); k.strokeStyle = s.acc; k.lineWidth = 1.8; k.stroke(); } }
    blob(k, 0, -33, 24, 12.5, '#fff', 2); k.beginPath(); k.ellipse(0, -32, 28, 15, 0, 0, TAU); k.strokeStyle = s.acc; k.lineWidth = 2.4; k.stroke(); blob(k, 0, -31, 19, 9, '#ece6f4', 0); shine(k, -11, -36, 8, 2.6, -0.4, 1);
  }));

  reg('pass', (c, o, t, s, w) => {
    still(c, 'pass/' + w, (k) => {
      base(k, s, '#ffd24a');
      k.save(); k.beginPath(); k.rect(-38.5, T + 5, 77, F - T - 11); k.clip(); rect(k, -40, T, 80, 80, '#ffd24a'); rect(k, -40, T + 4, 80, 5, '#fff0b0');
      for (let i = 0; i < 3; i++) { const y = -2 - i * 20; poly(k, [[-24, y + 8], [0, y - 8], [24, y + 8], [24, y + 16], [0, y], [-24, y + 16]], '#f7b01e', 0); } k.restore();
      // scalloped cloth on the front
      for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(-40 + i * 20, F); k.lineTo(-20 + i * 20, F); k.lineTo(-20 + i * 20, F + 8); k.arc(-30 + i * 20, F + 8, 10, 0, Math.PI); k.closePath(); ink(k, i % 2 ? '#fff6e6' : s.acc, 2.5); }
      line(k, [[-40, F], [40, F]], OUT, 3);
    });
    // pulsing light strip = "serve here"
    for (let i = 0; i < 4; i++) { const on = Math.floor(t * 5) % 4 === i; dot(c, -30 + i * 20, F - 2.5, on ? 3 : 2, on ? '#fff' : '#ff7a4a'); }
  });

  reg('trash', (c, o, t, s, w) => {
    const g = o.active ? 1 : 0, bite = g ? Math.abs(Math.sin(t * 12)) : 0;
    still(c, 'trash/' + w, (k) => {
      rect(k, -40, T, 80, B - T, shade(s.front, -0.3)); k.strokeStyle = OUT; k.lineWidth = 3; k.strokeRect(-40, T, 80, B - T);
      k.beginPath(); k.moveTo(-34, -30); k.lineTo(-29, 36); k.quadraticCurveTo(0, 43, 29, 36); k.lineTo(34, -30); k.closePath(); ink(k, '#5fae6a', 3.5);
      k.beginPath(); k.moveTo(18, 38); k.lineTo(29, 35); k.lineTo(33, -20); k.lineTo(22, -10); k.closePath(); k.fillStyle = '#458a58'; k.fill(); line(k, [[-27, 0], [-25, 26]], '#b5ecb0', 3.5);
      blob(k, 0, -24, 36, 20, '#7fd085', 3.5); blob(k, 0, -22, 29, 14.5, '#3b1a35', 3); k.save(); k.beginPath(); k.ellipse(0, -22, 29, 14.5, 0, 0, TAU); k.clip(); blob(k, 0, -10, 18, 9, '#ff6f86', 0); for (let i = 0; i < 6; i++) poly(k, [[-27 + i * 9.5, -38], [-17.5 + i * 9.5, -38], [-22 + i * 9.5, -26]], '#fff', 0); k.restore();
    });
    const look = Math.sin(t * 0.9) * 3, blink = t % 3.7 < 0.12 ? 0.15 : 1; [-12, 12].forEach((x) => { c.save(); c.translate(x, 9); c.scale(1, blink); blob(c, 0, 0, 8, 9, '#fff', 3); dot(c, look, 0.5 - bite * 3, 4, OUT); dot(c, look - 1.4, -1.5, 1.4, '#fff'); c.restore(); });
    c.beginPath(); c.moveTo(-7, 25); c.quadraticCurveTo(0, 31 + bite * 4, 7, 25); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  });

  /** Reusable: the red extinguisher itself, centred, ~60 tall. */
  A.extinguisher = function (k) {
    k.beginPath(); k.moveTo(5, -21); k.bezierCurveTo(26, -28, 28, 4, 20, 18); k.lineWidth = 8; k.strokeStyle = OUT; k.lineCap = 'round'; k.stroke(); k.lineWidth = 3.6; k.strokeStyle = '#6a5a78'; k.stroke(); poly(k, [[15, 15], [25, 15], [28, 27], [12, 27]], '#3a2d45', 3);
    k.beginPath(); k.moveTo(-15, 30); k.lineTo(-15, -6); k.quadraticCurveTo(-15, -16, -5, -17); k.lineTo(5, -17); k.quadraticCurveTo(15, -16, 15, -6); k.lineTo(15, 30); k.closePath(); ink(k, '#f0332f', 3.5); rect(k, 8, -6, 5, 34, '#b81c2a');
    rr(k, -15, 4, 30, 14, 0, '#fff', 2.5); tongue(k, 0, 15, 4, 10, 0, '#ff8a1f'); line(k, [[-9.5, -5], [-9.5, 0]], '#ffb0a6', 3.5); rr(k, -6, -24, 12, 8, 2, '#d8cfe4', 3); line(k, [[-13, -31], [2, -27], [9, -27]], OUT, 8); line(k, [[-13, -31], [2, -27], [9, -27]], '#4d3d5c', 3.5);
  };
  reg('extinguisher', (c, o, t, s, w) => {
    const gone = o.empty || o.taken;
    still(c, 'ext/' + w + (gone ? 0 : 1), (k) => { base(k, s); rr(k, -27, -47, 54, 58, 8, '#ffe14d', 3.5); for (let i = 0; i < 4; i++) { k.save(); k.beginPath(); k.roundRect(-25, -45, 50, 54, 6); k.clip(); poly(k, [[-40 + i * 24, 12], [-28 + i * 24, 12], [4 + i * 24, -50], [-8 + i * 24, -50]], '#3a2440', 0); k.restore(); } rr(k, -19, -39, 38, 42, 6, '#fff3df', 3); if (!gone) { k.save(); k.translate(0, -27); k.scale(1.12, 1.12); A.extinguisher(k); k.restore(); } });
  });

  // ---- belt: floor-level, chefs can stand on it -----------------------------
  reg('belt', (c, o, t, s, w) => {
    const a = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[o.dir] || 0;
    c.save(); c.rotate(a);
    MAX.sprite(c, 'st/belt/' + w, 96, 96, (k) => { rect(k, -40.5, -40, 81, 80, '#8d90bd'); rect(k, -40.5, -32, 81, 64, '#3a3058'); line(k, [[-40.5, -32], [40.5, -32]], OUT, 3); line(k, [[-40.5, 32], [40.5, 32]], OUT, 3); line(k, [[-40.5, -39], [40.5, -39]], OUT, 3); line(k, [[-40.5, 39], [40.5, 39]], OUT, 3); for (let x = -30; x < 40; x += 20) { dot(k, x, -35.5, 2, s.acc); dot(k, x, 35.5, 2, s.acc); } });
    c.beginPath(); c.rect(-40.5, -30.5, 81, 61); c.clip(); const off = (t * 60) % 40;
    for (let i = -2; i < 2; i++) { const x = i * 40 + off; c.beginPath(); c.moveTo(x + 8, -22); c.lineTo(x + 26, 0); c.lineTo(x + 8, 22); c.strokeStyle = '#ff4fb0'; c.lineWidth = 8; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#ffc2e4'; c.lineWidth = 2.5; c.stroke(); rect(c, x - 7, -30, 2.5, 60, '#524680'); }
    c.restore();
  });
  A.stationTypes = Object.keys(S);
})();
