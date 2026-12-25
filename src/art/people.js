// Chefs, customers, bosses. Live vector drawing, no allocation-heavy work. Owner: agent 6.
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2, C = A.customer, B = A.boss;
  const { ink, blob, rr, poly, shine, shade } = A;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ---------------------------------------------------------------- helpers
  const mixMemo = new Map();
  /** Blend two #rrggbb colours; quantised + memoised so it is free per frame. */
  function mix(a, b, k) {
    k = Math.round(clamp(k, 0, 1) * 12); if (!k) return a; const key = a + b + k; let v = mixMemo.get(key);
    if (!v) { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), t = k / 12, f = (s) => Math.round(((n >> s) & 255) * (1 - t) + ((m >> s) & 255) * t); v = '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1); mixMemo.set(key, v); }
    return v;
  }
  function line(c, pts, col, w) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
  function curve(c, x1, y1, cx, cy, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
  /** Outlined tube limb. */
  function limb(c, x1, y1, cx, cy, x2, y2, w, col, o) { curve(c, x1, y1, cx, cy, x2, y2, OUT, w + (o || 6)); curve(c, x1, y1, cx, cy, x2, y2, col, w); }
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  /** Smooth closed shape through points (midpoint quadratics). */
  function soft(c, p, fill, lw) {
    const n = p.length; c.beginPath(); c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    c.closePath(); ink(c, fill, lw);
  }
  function star(c, x, y, n, r1, r2, rot, fill, lw) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1; c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.closePath(); ink(c, fill, lw); }
  function flame(c, x, y, w, h, s, col) { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.25, y - h * 0.45, x + s * 0.4, y - h * 0.5, x + s, y - h); c.bezierCurveTo(x + w * 0.4 + s * 0.5, y - h * 0.6, x + w * 1.3, y - h * 0.4, x + w, y); c.quadraticCurveTo(x, y + w * 0.5, x - w, y); c.fillStyle = col; c.fill(); }
  function shadow(c, r) { c.fillStyle = 'rgba(43,16,48,.28)'; c.beginPath(); c.ellipse(0, 0, r, r * 0.3, 0, 0, TAU); c.fill(); }
  A.mix = mix; A.star = star; A.flame = flame;

  // ---------------------------------------------------------------- chefs
  // Four loud silhouettes: cocky kid, mighty aunt, sleepy baron, rose-red fox.
  const CH = [
    { name: 'Max', skin: '#ffcf9e', main: '#f03a36', coat: '#ffffff', hair: '#ff7a1a', bw: 19, bh: 30, hrx: 26, hry: 22, leg: 11 },
    { name: 'Rosa', skin: '#a9643c', main: '#12b5a6', coat: '#ffe9f2', hair: '#3a1c3a', bw: 27, bh: 33, hrx: 23, hry: 20, leg: 10 },
    { name: 'Baron', skin: '#ffd9c4', main: '#f5b81f', coat: '#fffbe8', hair: '#f4f1ff', bw: 14.5, bh: 36, hrx: 19, hry: 20, leg: 13 },
    { name: 'Bandit', skin: '#e5627c', main: '#5b5cf0', coat: '#eef0ff', hair: '#b94266', bw: 20, bh: 27, hrx: 29, hry: 21, leg: 8, fur: true },
  ];
  A.chefNames = CH.map((d) => d.name); A.chefColors = CH.map((d) => d.main);

  /** Big pointed ear, tip up, outer edge to the right. inner: show the soft inside. */
  function foxEar(c, D, inner) {
    c.beginPath(); c.moveTo(-11, 4); c.quadraticCurveTo(-11, -20, 4, -38); c.quadraticCurveTo(17, -18, 14, 6); c.closePath(); ink(c, D.skin, 3.8);
    c.save(); c.clip(); if (inner) poly(c, [[-5, 6], [-4, -13], [4, -27], [10, -12], [9, 6]], '#fff0e2', 0); c.fillStyle = '#6e2a52'; c.fillRect(-12, -42, 32, 14); c.restore(); c.beginPath(); c.moveTo(-11, 4); c.quadraticCurveTo(-11, -20, 4, -38); c.quadraticCurveTo(17, -18, 14, 6); c.lineWidth = 3.8; c.strokeStyle = OUT; c.stroke();
  }
  /** Huge plume of a tail with one solid cream tip. Base at 0,0, curling up to the right. */
  function foxTail(c, D) {
    const p = () => { c.beginPath(); c.moveTo(-4, 5); c.bezierCurveTo(22, 17, 50, 4, 50, -24); c.bezierCurveTo(50, -46, 36, -54, 35, -76); c.bezierCurveTo(17, -66, 9, -50, 12, -32); c.bezierCurveTo(13, -20, 6, -12, -4, -9); c.closePath(); };
    p(); c.fillStyle = D.skin; c.fill(); c.save(); c.clip(); blob(c, 40, -4, 26, 24, D.hair, 0); blob(c, 22, -18, 14, 26, D.skin, 0); poly(c, [[0, -44], [14, -42], [22, -50], [30, -40], [38, -48], [60, -38], [60, -90], [0, -90]], '#fff0e2', 0); c.restore(); p(); ink(c, null, 4);
  }
  /** Head with white cheek ruffs coming to a slim chin. */
  const foxHead = (c, f, back) => [[-19 + f * 0.3, -21], [f * 0.3, -23], [19 + f * 0.3, -21], [29, -4], [back ? 32 : 43, 9], [26, 14], [13 + f * 0.6, 24], [f, 29], [-13 + f * 0.6, 24], [-26, 14], [back || f ? -34 : -43, 9], [-29, -4]];

  const HATS = [
    // Max: colossal wobbling mushroom toque
    (c, w, D, sq) => { const h = 46 * sq; soft(c, [[-20, 4], [-26, -6], [-46, -8 - h * 0.25], [-44 + w, -h * 0.85], [-18 + w, -h * 0.98], [w, -h * 1.22], [22 + w, -h], [46 + w, -h * 0.8], [44, -8 - h * 0.2], [26, -6], [20, 4]], '#fff', 4); curve(c, -9, -8, -13 + w * 0.4, -h * 0.5, -10 + w * 0.7, -h * 0.62, '#d9cfe8', 3.5); curve(c, 10, -8, 13 + w * 0.4, -h * 0.5, 12 + w * 0.7, -h * 0.66, '#d9cfe8', 3.5); rr(c, -23, -9, 46, 14, 5, D.main, 3.5); shine(c, -25 + w, -h * 0.68, 7, 4, -0.6, 1); },
    // Rosa: wide cloud beret flopped to one side
    (c, w, D, sq) => { const h = 34 * sq; soft(c, [[-20, 3], [-38, -6], [-46 + w, -h * 0.8], [-24 + w, -h * 1.25], [10 + w, -h * 1.2], [40 + w, -h * 1.15], [58 + w, -h * 0.4], [46, 2], [22, 2]], '#fff', 4); curve(c, 14, -8, 26 + w, -h * 0.4, 40 + w * 0.8, -h * 0.35, '#e6cfe0', 3.5); curve(c, -10, -8, -18 + w * 0.5, -h * 0.5, -20 + w, -h * 0.7, '#e6cfe0', 3.5); rr(c, -23, -8, 46, 12, 5, D.main, 3.5); blob(c, -14, -6, 7, 6, '#ff5fa2', 3); dot(c, -14, -6, 2.2, '#ffe14d'); },
    // Baron: absurd stovepipe that bends
    (c, w, D, sq) => { const h = 68 * sq; c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-18, -h * 0.4, -20 + w * 0.6, -h * 0.6, -22 + w * 1.9, -h * 0.94); c.quadraticCurveTo(w * 2, -h * 1.22, 22 + w * 2.1, -h * 0.94); c.bezierCurveTo(20 + w * 0.6, -h * 0.6, 18, -h * 0.4, 17, 3); c.closePath(); ink(c, '#fff', 4); for (const x of [-7, 5]) curve(c, x, -10, x * 1.1, -h * 0.5, x * 1.3 + w * 1.5, -h * 0.8, '#ddd3e8', 3); rr(c, -20, -8, 40, 13, 4, D.main, 3.5); },
    // Bandit: stolen hat, patched, wedged between two enormous fox ears
    (c, w, D, sq, back) => { const h = 38 * sq, flop = sq > 0.6 && sq < 0.85 ? 0.75 : sq < 0.6 ? 0.3 : 0; soft(c, [[-18, 4], [-25, -8], [-30 + w, -h * 0.75], [-15 + w, -h * 1.14], [2 + w, -h * 0.98], [17 + w, -h * 1.22], [32 + w, -h * 0.78], [26, -8], [18, 4]], '#fff', 4);
      c.save(); c.translate(3 + w * 0.6, -h * 0.62); c.rotate(0.22); rr(c, -7, -7, 14, 13, 2, '#ffd23e', 2.5); c.restore();
      for (const d of [-1, 1]) { c.save(); c.translate(d * 23, 0); c.scale(d, 1); c.rotate(0.3 + flop + w * d * 0.012); foxEar(c, D, !back); c.restore(); }
      rr(c, -25, -8, 50, 12, 5, D.main, 3.5); },
  ];

  function chefFace(c, id, D, o, fx, side) {
    const t = o.t || 0, blink = (t + id * 1.3) % 3.4 < 0.11 && !o.max, sad = o.sad, act = o.act > 0.02, mad = o.max;
    const ex = id === 3 ? 12.5 : id === 2 ? 8.5 : 10, er = [7.2, 6.6, 5.6, 6.6][id], far = side ? 0.72 : 1;
    if (D.fur) { c.save(); soft(c, foxHead(c, side ? 9 : 0), D.skin, 0); c.clip(); soft(c, [[fx - 52, 2], [fx - 28, 7], [fx - 13, 7], [fx - 5, 1], [fx, 11], [fx + 5, 1], [fx + 13, 7], [fx + 28, 7], [fx + 52, 2], [fx + 44, 34], [fx - 44, 34]], '#fff4e8', 0); c.restore(); }
    if (!sad) { c.globalAlpha = 0.55; blob(c, fx - ex - 7 + (side ? 4 : 0), 6, 4.5, 3, '#ff6b6b', 0); blob(c, fx + ex + 6, 6, 4.5, 3, '#ff6b6b', 0); c.globalAlpha = 1; }
    for (const d of [-1, 1]) {
      const x = fx + d * ex * (d < 0 ? (side ? 0.75 : 1) : 1), k = d < 0 ? far : 1;
      if (blink) { curve(c, x - er * k, -2, x, 2, x + er * k, -2, OUT, 3); continue; }
      blob(c, x, -2, er * k, er * 1.15, '#fff', 2.6);
      if (mad) { star(c, x, -2, 5, er * 0.95 * k, er * 0.42, t * 3, '#ff8a00', 0); continue; }
      const px = x + (side ? 2 : 0) + (act ? 0 : sin(t * 0.8) * 1), py = act ? 1.5 : sad ? 1 : -1.5;
      dot(c, px, py, er * 0.56, OUT); dot(c, px - 1.3, py - 1.8, er * 0.24, '#fff');
      if (id === 2) { c.beginPath(); c.ellipse(x, -2, er * k, er * 1.15, 0, Math.PI, TAU); c.closePath(); c.fillStyle = D.skin; c.fill(); line(c, [x - er * k, -2, x + er * k, -2], OUT, 2.6); } // sleepy lids
      if (id === 1) { line(c, [x + d * er * 0.7, -7, x + d * (er + 4), -10], OUT, 2.6); line(c, [x + d * er, -4, x + d * (er + 4.5), -5], OUT, 2.6); }
    }
    // brows
    const by = [-13, -12.5, -11.5, -13][id], bw = [5.5, 4, 6.5, 0][id], bc = id === 2 ? '#fff' : D.hair;
    if (bw) for (const d of [-1, 1]) { const x = fx + d * ex * (d < 0 && side ? 0.75 : 1), tilt = sad ? -d * 4 : mad || act ? d * 4 : id === 0 ? (d > 0 ? 1 : -3) : 0, up = id === 0 && d < 0 && !sad && !mad ? -3 : 0; line(c, [x - 6, by + up - tilt * d * d * (d < 0 ? 1 : 1) * 0.6, x + 6, by + up + tilt * 0.6], OUT, bw + 3); line(c, [x - 6, by + up - tilt * 0.6, x + 6, by + up + tilt * 0.6], bc, bw); }
    // nose
    if (D.fur) { blob(c, fx + (side ? 3 : 0), 9, 4, 3, OUT, 0); shine(c, fx - 1 + (side ? 3 : 0), 8, 1.4, 0.9, 0, 0.9); } else blob(c, fx + (side ? 3 : 0), 4, id === 2 ? 6 : 4, id === 2 ? 5 : 3.2, mix(D.skin, '#f0605a', 0.4), 2.4);
    // mouth
    const mx = fx + (side ? 2 : 0), my = D.fur ? 14.5 : 11;
    if (id === 2) { // moustache first, mouth peeks beneath
      if (sad) curve(c, mx - 5, 18, mx, 14, mx + 5, 18, OUT, 3); else blob(c, mx, 14.5, 5, mad ? 6 : 3.4, '#8e2338', 2.4);
      const m = sad ? 7 : mad ? -5 : sin(t * 2.2) * 1.5; c.beginPath(); c.moveTo(mx, 7); c.bezierCurveTo(mx + 9, 4, mx + 18, 9, mx + 27, 5 + m); c.bezierCurveTo(mx + 24, 17 + m * 0.5, mx + 9, 18, mx, 11); c.bezierCurveTo(mx - 9, 18, mx - 24, 17 + m * 0.5, mx - 27, 5 + m); c.bezierCurveTo(mx - 18, 9, mx - 9, 4, mx, 7); ink(c, '#fff', 3); return;
    }
    if (sad) { curve(c, mx - 7, my + 5, mx, my - 3, mx + 7, my + 5, OUT, 3.2); const q = (t * 0.8) % 1; c.globalAlpha = 1 - q; blob(c, fx + ex + 4, 4 + q * 18, 3, 4.5, '#6fd0ff', 2); c.globalAlpha = 1; return; }
    const w = mad ? (D.fur ? 10 : 13) : [10, 8.5, 0, 8][id], h = mad ? (D.fur ? 10 : 13) : [9, 7, 0, 7][id];
    c.beginPath(); c.moveTo(mx - w, my - 2); c.quadraticCurveTo(mx, my + 1, mx + w, my - (id === 0 ? 5 : 2)); c.bezierCurveTo(mx + w * 0.9, my + h, mx - w * 0.9, my + h, mx - w, my - 2); c.closePath(); ink(c, '#8e2338', 2.8);
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(mx - w, my - 5, w * 2, 5.5 + (mad ? 2 : 0)); blob(c, mx + 1, my + h * 0.82, w * 0.6, h * 0.4, '#ff7288', 0); if (id === 0) { c.fillStyle = OUT; c.fillRect(mx - 1, my - 5, 2.4, 6); } c.restore();
    if (act && !mad) blob(c, mx + w * 0.7, my + 4, 3.6, 3.2, '#ff7288', 2.2);
    if (D.fur) poly(c, [[mx + 4, my], [mx + 8, my - 1], [mx + 6.5, my + 4]], '#fff', 0);
  }

  function chefHairBack(c, id, D) {
    if (id === 0) for (const [x, y, r] of [[-27, -8, -2.5], [-29, 3, -2.9], [27, -8, -0.65], [29, 3, -0.25]]) { c.save(); c.translate(x * 0.82, y); c.rotate(r); poly(c, [[-2, -7], [15, 0], [-2, 7]], D.hair, 3.5); c.restore(); }
    if (id === 1) for (const d of [-1, 1]) { blob(c, d * 25, 2, 13, 13, D.hair, 3.5); blob(c, d * 22, 15, 10, 10, D.hair, 3.5); dot(c, d * 26 - 3, -3, 3, '#7a4a78'); }
    if (id === 2) for (const d of [-1, 1]) { blob(c, d * 19, 0, 8, 9, D.hair, 3.5); blob(c, d * 19, 9, 6, 6, D.hair, 3); }
  }

  A.chef = function (c, o) {
    const id = (o.id | 0) & 3, D = CH[id], t = o.t || 0, dir = o.dir || 'down', side = dir === 'left' || dir === 'right', back = dir === 'up';
    const ph = o.walk || 0, mv = ph !== 0, s = mv ? sin(ph) : 0, hop = mv ? abs(cos(ph)) : 0, chop = clamp(o.act || 0, 0, 1), chopY = chop > 0.02 ? abs(sin(t * 22)) : 0;
    shadow(c, 25 + D.bw * 0.2 - hop * 3);
    if (o.max) { // aura: two counter-rotating bursts plus rising sparks
      c.save(); c.translate(0, -58); c.globalAlpha = 0.85; star(c, 0, 0, 14, 74 + sin(t * 12) * 5, 50, t * 1.6, '#ff8a00', 0); star(c, 0, 0, 12, 62 + cos(t * 14) * 5, 44, -t * 2.1, '#ffe14d', 0); c.globalAlpha = 1; dot(c, 0, 0, 43, '#fff6c2'); c.restore();
    }
    if (o.dash) { const dx = dir === 'left' ? 1 : dir === 'right' ? -1 : 0, dy = dir === 'up' ? 1 : dir === 'down' ? -1 : 0; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 18; c.globalAlpha = 0.8; line(c, dx ? [dx * 30, -50 + a, dx * (58 + (i * 37) % 22), -50 + a] : dy > 0 ? [a * 1.3, 4, a * 1.3, 18 + (i * 37) % 16] : [a * 1.9, -112, a * 1.9, -134 - (i * 37) % 20], '#fff', 5); } c.globalAlpha = 1; }
    if (dir === 'left') c.scale(-1, 1);
    const br = sin(t * 3.2 + id) * 0.018, sq = mv ? 0.05 * cos(ph * 2) : br; // squash & stretch
    if (o.dash) c.transform(side ? 1.1 : 0.95, 0, side ? -0.22 : 0, side ? 0.93 : 1.06, 0, 0); else if (o.sad) c.scale(1.04, 0.94); else c.scale(1 - sq, 1 + sq);
    if (mv && !side) c.rotate(s * 0.05);
    // tail
    if (id === 3) { const tail = () => { c.save(); c.translate(side ? -8 : back ? -6 : 10, -15); if (side) c.scale(-1, 1); c.rotate((back ? 0.5 : side ? 0.2 : 0.34) + sin(t * 4 + ph) * 0.1 + (o.sad ? 0.3 : 0)); if (o.sad) c.scale(0.92, 0.85); foxTail(c, D); c.restore(); }; if (back) A._tail = tail; else { A._tail = null; tail(); } }
    // legs
    const L = D.leg, lx = D.bw * 0.5;
    for (const d of [-1, 1]) { const lift = mv ? Math.max(0, d * s) * 7 : 0, fwd = side ? d * s * 11 : 0, x = side ? fwd + d * 3 : d * lx; limb(c, side ? d * 2 : x, -L - 6, x, -L, x, -5 - lift, 7, '#4a3a5e', 5); blob(c, x + (side ? 4 : back ? 0 : d * 1.5), -4 - lift, 9.5, 5.5, id === 1 ? '#ff5fa2' : id === 2 ? '#6b3a2a' : D.main, 3.2); }
    c.translate(0, -hop * 5);
    const by = -L - 4, top = by - D.bh, bw = side ? D.bw * 0.86 : D.bw, sh = top + 8;
    // arm targets
    let hl, hr; const aw = id === 1 ? 11 : id === 2 ? 6.5 : 8, sleeve = D.fur ? D.skin : D.coat;
    const cy = -98; // the engine draws the held item centred at about y=-114
    if (o.carry) { hl = [-28, cy + s * 1.5]; hr = [28, cy - s * 1.5]; }
    else if (chop > 0.02) { hl = [side ? 8 : -15, top + D.bh * 0.65]; hr = [side ? 24 : 17, top + D.bh * 0.55 - (1 - chopY) * 15]; }
    else if (o.max) { hl = [-bw - 14, top - 6 + sin(t * 18) * 4]; hr = [bw + 14, top - 6 + cos(t * 18) * 4]; }
    else if (o.sad) { hl = [-bw - 2, by + 3]; hr = [bw + 2, by + 3]; }
    else if (side) { hl = [-s * 14 - 2, by - 5]; hr = [s * 14 + 3, by - 5]; }
    else { hl = [-bw - 7, by - 9 - s * 5]; hr = [bw + 7, by - 9 + s * 5]; if (id === 1 && !mv) { hl = [-bw + 3, by - 8]; hr = [bw - 3, by - 8]; } }
    const hand = (h) => blob(c, h[0], h[1], id === 1 ? 7.5 : 6.5, id === 1 ? 7.5 : 6.5, D.fur ? '#6e2a52' : D.skin, 3);
    const arm = (d, h) => {
      const x = d * (bw - 3) * (side ? 0.35 : 1), ox = o.carry ? d * (bw + 22) : id === 1 && !mv && !o.max && !chop && !side ? d * (bw + 17) : x + d * 8;
      limb(c, x, sh, ox, (sh + h[1]) / 2 + 3, h[0], h[1], aw, sleeve); if (id === 1) { blob(c, (x + ox) / 2 + d * 1.5, sh + 4, 7.5, 7, D.coat, 0); }
      if (!o.carry) hand(h);
    };
    const knife = () => { if (chop > 0.02) { c.save(); c.translate(hr[0], hr[1]); c.rotate(-0.5 + chopY * 0.7); rr(c, -3, -4, 14, 8, 3, '#3a2440', 2.5); poly(c, [[10, -6], [35, -5], [37, 4], [30, 9], [10, 7]], '#eef3fa', 3); line(c, [14, -2, 31, -1.5], '#fff', 2); c.restore(); } };
    if (back || side || o.carry) { if (back || o.carry || (side && o.max && !(chop > 0.02))) { arm(-1, hl); arm(1, hr); knife(); } else if (side) arm(-1, hl); }
    // body
    c.beginPath(); c.moveTo(-bw * 0.78, top); c.quadraticCurveTo(-bw * 1.12, by - D.bh * 0.4, -bw, by); c.quadraticCurveTo(0, by + 7, bw, by); c.quadraticCurveTo(bw * 1.12, by - D.bh * 0.4, bw * 0.78, top); c.closePath(); ink(c, D.coat, 4);
    c.save(); c.clip(); c.fillStyle = 'rgba(90,40,110,.14)'; c.beginPath(); c.ellipse(bw * 0.95, by - 10, bw * 0.55, D.bh, 0, 0, TAU); c.fill();
    if (!back) { rr(c, (side ? 4 : 0) - bw * 0.72, by - D.bh * 0.52, bw * 1.44, D.bh, 6, D.main, 3); rr(c, (side ? 4 : 0) - bw * 0.36, by - D.bh * 0.3, bw * 0.72, 9, 3, shade(D.main, -0.18), 0); }
    else { c.fillStyle = D.main; c.fillRect(-40, by - D.bh * 0.5, 80, 5.5); }
    c.restore();
    if (back) { for (const d of [-1, 1]) { blob(c, d * 7, by - D.bh * 0.43, 6.5, 4.5, D.main, 2.5, d * 0.4); line(c, [0, by - D.bh * 0.4, d * 5, by - 2], D.main, 4); } if (A._tail) A._tail(); }
    else { const f = side ? 5 : 0; if (id === 1) for (const y of [0.16, 0.36]) { dot(c, f - 6, top + D.bh * y + 2, 2, D.main); dot(c, f + 6, top + D.bh * y + 2, 2, D.main); } if (id === 2) { poly(c, [[f, top + 7], [f - 9, top + 2], [f - 9, top + 13]], '#d8345f', 2.8); poly(c, [[f, top + 7], [f + 9, top + 2], [f + 9, top + 13]], '#d8345f', 2.8); } if (id === 0 || id === 3) { poly(c, [[f - 4, top + 5], [f - 10, top + 15], [f - 1, top + 12]], D.main, 2.8); poly(c, [[f + 3, top + 5], [f + 8, top + 16], [f, top + 12]], D.main, 2.8); rr(c, f - bw * 0.72, top - 2, bw * 1.44, 8, 4, D.main, 3); } }
    if (!back && !side) { if (!o.carry) { arm(-1, hl); arm(1, hr); knife(); } }
    // head
    const hy = top - D.hry + 5 + (chop ? chopY * 2 : 0) + (o.sad ? 4 : 0), lag = mv ? -s * 4 : sin(t * 2.4 + id) * 2; // hat lags behind the body
    c.save(); c.translate(side ? 3 : 0, hy); c.rotate((o.sad ? 0.08 : 0) + (mv ? s * 0.03 : sin(t * 1.6 + id) * 0.02));
    chefHairBack(c, id, D);
    if (D.fur) soft(c, foxHead(c, side ? 9 : 0, back), D.skin, 4); else blob(c, 0, 0, D.hrx, D.hry, back ? D.hair : D.skin, 4);
    if (!back) {
      if (!D.fur) { c.save(); c.beginPath(); c.ellipse(0, 0, D.hrx - 2, D.hry - 2, 0, 0, TAU); c.clip(); c.globalAlpha = 0.16; blob(c, D.hrx * 0.5, D.hry * 0.55, D.hrx * 0.9, D.hry * 0.8, '#7a1c5a', 0); c.globalAlpha = 1; blob(c, 2, 5, D.hrx * 0.86, D.hry * 0.78, D.skin, 0); c.restore(); }
      if (!side && id !== 3) for (const d of [-1, 1]) if (id === 0) blob(c, d * (D.hrx - 0.5), 3, 4.5, 5.5, D.skin, 3);
      if (id === 1) for (const d of [-1, 1]) if (!(side && d > 0)) { c.beginPath(); c.arc(d * 23, 13, 5, 0, TAU); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#ffd23e'; c.stroke(); }
      if (id === 0) poly(c, [[-18, -14], [-10, -17], [-2, -8], [2, -17], [12, -9], [16, -16], [-4, -21]], D.hair, 0);
      c.save(); c.translate(0, 2); chefFace(c, id, D, o, side ? 7 : 0, side); c.restore();
    } else if (!D.fur) { c.globalAlpha = 0.5; curve(c, -10, 4, 0, 12, 10, 4, shade(D.hair, -0.25), 3); c.globalAlpha = 1; }
    c.save(); c.translate(side ? -3 : 0, -D.hry + 4); c.rotate(o.sad ? -0.22 : side ? -0.07 : 0); HATS[id](c, lag * 1.6 + (o.dash ? -10 : 0), D, (o.carry ? 0.5 : o.sad ? 0.72 : 1) * (1 + (mv ? hop * 0.1 : 0)), back); c.restore();
    c.restore();
    if (o.carry) { hand(hl); hand(hr); } else if (side && !(o.max && !(chop > 0.02))) { arm(1, hr); knife(); }
    if (o.max) for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i / 6) % 1; star(c, sin(i * 2.4) * 48, 4 - q * 120, 4, 7 * (1 - q), 2.4 * (1 - q), t * 4, '#fff', 0); }
  };

  // ---------------------------------------------------------------- customers
  /** Derive everything emotional once per draw. */
  function feel(o) {
    const m = o.angry ? Math.min(o.mood == null ? 0 : o.mood, 0.12) : o.mood == null ? 1 : o.mood, t = o.t || 0;
    const rage = clamp((0.4 - m) / 0.32, 0, 1), happy = clamp((m - 0.55) / 0.3, 0, 1);
    return { m, t, rage, happy, stage: m > 0.62 ? 0 : m > 0.3 ? 1 : 2, eat: o.eat || 0 };
  }
  /**
   * Shared acting rig. k: {dx eye spacing, r eye radius, skin, iris, mw mouth width, my mouth y, brow colour|false, by, one (cyclops), mouth:false, teeth:'fang', glow}
   */
  function eyes(c, f, k) {
    const { t, stage, rage, eat } = f, r = k.r || 7, n = k.one ? [0] : [-1, 1], blink = (t * 1.1 + (k.seed || 0)) % 3.3 < 0.1;
    for (const d of n) {
      const x = d * (k.dx || 10);
      if (eat > 0.05 && stage < 2 || blink) { curve(c, x - r, 1, x, eat > 0.05 ? -r : 4, x + r, 1, k.line || OUT, 3.4); continue; }
      blob(c, x, 0, r, r * 1.12, k.white || '#fff', 3);
      const look = stage === 1 ? sin(t * 1.3) * r * 0.35 : stage === 0 ? 0 : 0, pr = r * (stage === 0 ? 0.64 : stage === 1 ? 0.46 : 0.28);
      if (k.iris && stage < 2) dot(c, x + look, 0.5, pr * 1.28, k.iris); dot(c, x + look, 0.5, pr, OUT); if (stage < 2) { dot(c, x + look - pr * 0.4, -pr * 0.5, pr * 0.42, '#fff'); if (stage === 0) dot(c, x + look + pr * 0.4, pr * 0.5, pr * 0.22, '#fff'); }
      if (stage === 1) { c.save(); c.beginPath(); c.ellipse(x, 0, r, r * 1.12, 0, 0, TAU); c.clip(); c.fillStyle = k.skin; c.fillRect(x - r, -r * 1.2, r * 2, r * 1.05); c.restore(); line(c, [x - r, -r * 0.15, x + r, -r * 0.15], k.line || OUT, 3); }
      if (stage === 2) { c.save(); c.beginPath(); c.ellipse(x, 0, r, r * 1.12, 0, 0, TAU); c.clip(); const s = d || 1; poly(c, [[x - s * r * 1.3, -r * 0.15], [x + s * r * 1.3, -r * 1.2], [x + s * r * 1.3, -r * 2], [x - s * r * 1.3, -r * 2]], k.skin, 0); if (k.one) poly(c, [[x + r * 1.3, -r * 0.15], [x - r * 1.3, -r * 1.2], [x - r * 1.3, -r * 2], [x + r * 1.3, -r * 2]], k.skin, 0); c.restore(); }
    }
    if (k.brow !== false) {
      const by = k.by || -r - 6, bw = k.bw || 4.5, L = r * 1.05;
      for (const d of [-1, 1]) {
        const x = d * (k.dx || 10); let a, b; // inner, outer offset
        if (stage === 0) { a = -2 - f.happy * 2; b = 0; } else if (stage === 1) { a = 2; b = d > 0 ? -5 : 2; } else { a = 7 + rage * 2; b = -4; }
        const xi = x - d * L, xo = x + d * L; if (bw > 5) line(c, [xi, by + a, xo, by + b], OUT, bw + 4); line(c, [xi, by + a, xo, by + b], k.brow || OUT, bw);
      }
    }
  }
  function mouth(c, f, x, y, w, k) {
    k = k || {}; const { t, stage, eat } = f;
    if (eat > 0.05) { const j = abs(sin(t * 13)); blob(c, x - w * 0.75, y - 1, w * 0.42, w * (0.36 + j * 0.08), k.cheek || '#ff9a8a', 2.5); blob(c, x + w * 0.75, y - 1, w * 0.42, w * (0.36 + (1 - j) * 0.08), k.cheek || '#ff9a8a', 2.5); curve(c, x - w * 0.4, y + j * 2, x, y + 5 - j * 3, x + w * 0.4, y + j * 2, k.line || OUT, 3.2); for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; dot(c, x + sin(i * 3 + 1) * w * (0.5 + q), y + 2 + q * 14 - 10 * q * (1 - q), 2.2 * (1 - q), '#ffcf6a'); } return; }
    if (stage === 0) { const h = w * (0.95 + sin(t * 5) * 0.08) * (0.65 + 0.35 * f.happy); c.beginPath(); c.moveTo(x - w, y - 2); c.quadraticCurveTo(x, y + 2, x + w, y - 2); c.bezierCurveTo(x + w * 0.85, y + h, x - w * 0.85, y + h, x - w, y - 2); c.closePath(); ink(c, '#8e2338', 3); c.save(); c.clip(); blob(c, x, y + h * 0.72, w * 0.6, h * 0.36, '#ff7288', 0); c.fillStyle = '#fff'; if (k.teeth === 'fang') { poly(c, [[x - w * 0.6, y - 2], [x - w * 0.25, y], [x - w * 0.42, y + 6]], '#fff', 0); poly(c, [[x + w * 0.6, y - 2], [x + w * 0.25, y], [x + w * 0.42, y + 6]], '#fff', 0); } else c.fillRect(x - w, y - 4, w * 2, 5.5); c.restore(); }
    else if (stage === 1) { c.beginPath(); c.moveTo(x - w * 0.8, y + 4); c.quadraticCurveTo(x - w * 0.4, y - 1, x, y + 3); c.quadraticCurveTo(x + w * 0.4, y + 7, x + w * 0.8, y + 1); c.lineWidth = 3.4; c.strokeStyle = k.line || OUT; c.lineCap = 'round'; c.stroke(); }
    else { const j = sin(t * 34) * 1.2, h = w * 0.82; c.beginPath(); c.moveTo(x - w * 0.7, y - 2); c.quadraticCurveTo(x, y - 7, x + w * 0.7, y - 2); c.lineTo(x + w * 1.08 + j, y + h * 0.9); c.quadraticCurveTo(x, y + h * 0.5, x - w * 1.08 + j, y + h * 0.9); c.closePath(); ink(c, '#fff', 3.2); c.save(); c.clip(); line(c, [x - w, y + h * 0.16, x + w, y + h * 0.16], OUT, 2.2); for (let i = -2; i <= 2; i++) line(c, [x + i * w * 0.36, y - 8, x + i * w * 0.4, y + h], OUT, 1.8); if (k.teeth === 'fang') { c.fillStyle = OUT; } c.restore(); }
  }
  /** Steam jets + vein: the unmistakable FURIOUS read. headY = centre of head, hw = half width. */
  function fume(c, f, headY, hw, vx) {
    if (f.stage !== 2) return; const t = f.t;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 1.9 + i / 3) % 1; c.globalAlpha = (1 - q) * 0.95; blob(c, d * (hw + 5 + q * 22), headY - 4 - q * 13, 4 + q * 7, 4 + q * 6, '#fff', 2); }
    c.globalAlpha = 1; const p = 1 + abs(sin(t * 10)) * 0.25, x = vx == null ? hw * 0.72 : vx, y = headY - hw * 0.72; c.save(); c.translate(x, y); c.scale(p, p); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); curve(c, 2.2, 8, 2.2, 2.2, 8, 2.2, '#fff', 6); } for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); curve(c, 2.2, 8, 2.2, 2.2, 8, 2.2, '#ff2440', 3.4); } c.restore();
  }
  const FLUSH = '#f5303a', HOT = '#ff5136';
  /** Anger rising like a thermometer over the shape just inked (its path must still be current). Keeps the base colour below. */
  function hot(c, f, y0, y1, lw) {
    if (f.rage < 0.05) return; const g = c.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * (0.35 + 0.65 * f.rage)); g.addColorStop(0, '#ff2a35'); g.addColorStop(0.5, '#ff5136'); g.addColorStop(0.78, 'rgba(255,190,40,.85)'); g.addColorStop(1, 'rgba(255,225,70,0)');
    c.save(); c.clip(); c.fillStyle = g; c.fillRect(-60, y0, 120, y1 - y0); c.restore(); c.lineWidth = lw || 4; c.strokeStyle = OUT; c.stroke();
  }
  /** Register a customer. fn(c, f, o) draws with feet at 0,0. */
  function cust(id, r, fn) {
    C[id] = (c, o) => { const f = feel(o), t = f.t; shadow(c, r); const b = f.stage === 0 ? abs(sin(t * 3.6)) * 4 * f.happy : 0, q = f.stage === 2 ? 0 : sin(t * 2.6) * 0.014, j = f.stage === 2 ? sin(t * 43) * 1.8 * f.rage : 0; c.translate(j, -b); c.scale(1 + q + (f.eat ? sin(t * 13) * 0.02 : 0), 1 - q + (f.stage === 2 ? 0.02 : 0)); if (f.stage === 1) c.rotate(0.025); fn(c, f, o); };
  }
  const feet = (c, f, dx, col, w) => { for (const d of [-1, 1]) { const tap = f.stage === 1 && d > 0 ? Math.max(0, sin(f.t * 12)) * 5 : 0; blob(c, d * dx + d * 2, -5 - tap, w || 10, 6, col, 3.5); } };
  const body = (c, w1, w2, y0, y1, col) => { c.beginPath(); c.moveTo(-w1, y1); c.quadraticCurveTo(-w2 * 1.12, (y0 + y1) / 2, -w2, y0); c.quadraticCurveTo(0, y0 + 7, w2, y0); c.quadraticCurveTo(w2 * 1.12, (y0 + y1) / 2, w1, y1); c.closePath(); ink(c, col, 4); };
  /** Arms by mood: cheer / crossed-ish hips / fists shaking. */
  function arms(c, f, x, y, w, col, hand, len) {
    const L = len || 26, t = f.t;
    for (const d of [-1, 1]) {
      let hx, hy, ex, ey;
      if (f.eat > 0.05) { hx = d * (x - 4); hy = y - 4 + sin(t * 13 + d) * 3; ex = d * (x + 13); ey = y + 12; }
      else if (f.stage === 0) { hx = d * (x + 15); hy = y - 13 + sin(t * 7 + d) * 5 * f.happy + (1 - f.happy) * 26; ex = d * (x + 14); ey = y + 6; }
      else if (f.stage === 1) { hx = d * (x - 1); hy = y + L * 0.8; ex = d * (x + 18); ey = y + L * 0.45; }
      else { hx = d * (x + 13); hy = y - 12 + sin(t * 26 + d * 2) * 5; ex = d * (x + 20); ey = y + 10; }
      limb(c, d * x, y, ex, ey, hx, hy, w, col); blob(c, hx, hy, w * 0.78, w * 0.78, hand, 3);
    }
  }
  const blush = (c, f, dx, y) => { if (f.stage) return; c.globalAlpha = 0.5; blob(c, -dx, y, 5, 3.2, '#ff5a6e', 0); blob(c, dx, y, 5, 3.2, '#ff5a6e', 0); c.globalAlpha = 1; };

  cust('grandma', 28, (c, f) => {
    const sk = mix('#ffd9bd', FLUSH, f.rage * 0.6); feet(c, f, 10, '#7a4a8a');
    body(c, 18, 28, -10, -52, '#b06be0'); for (let i = 0; i < 5; i++) dot(c, -18 + i * 9, -18 - (i % 2) * 9, 2.6, '#ffd6f2');
    arms(c, f, 18, -45, 8, '#b06be0', sk); c.save(); c.translate(26, -10); rr(c, -11, -12, 22, 18, 5, '#e5383b', 3.5); c.beginPath(); c.arc(0, -12, 7, Math.PI, 0); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke(); dot(c, 0, -5, 2.6, '#ffd23e'); c.restore();
    poly(c, [[-22, -50], [0, -30], [22, -50], [14, -58], [-14, -58]], '#ff8fc0', 3.5);
    c.save(); c.translate(0, -78); blob(c, 0, -30, 15, 13, '#dcd8ee', 4); blob(c, 0, -7, 31, 25, '#dcd8ee', 4); for (const [x, y] of [[-27, 4], [27, 4], [-28, -9], [28, -9]]) blob(c, x, y, 8, 8, '#dcd8ee', 3.5);
    blob(c, 0, 2, 25, 22, sk, 4); for (const x of [-16, -5, 6, 16]) blob(c, x, -17 - (abs(x) < 8 ? 3 : 0), 8.5, 7, '#efecfa', 3); line(c, [-12, -41, 14, -27], '#ff5fa2', 4);
    blush(c, f, 18, 9); eyes(c, f, { dx: 10, r: 6, skin: sk, brow: '#b9b2d4', by: -14, seed: 1 });
    for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 10.5, 0.5, 10, 0, TAU); c.lineWidth = 3; c.strokeStyle = '#e8891a'; c.stroke(); } line(c, [-1.5, 0, 1.5, 0], '#e8891a', 3);
    blob(c, 0, 7, 3.5, 3, mix(sk, FLUSH, 0.3), 2); mouth(c, f, 0, 14, 8, { cheek: sk }); c.restore(); fume(c, f, -80, 30);
  });

  cust('robot', 28, (c, f) => {
    const m = '#8fd4e8', d2 = shade(m, -0.22); for (const d of [-1, 1]) { limb(c, d * 11, -20, d * 13, -14, d * 12, -8, 6, '#6b7694'); rr(c, d * 12 - 11, -11, 22, 11, 5, d2, 3.5); }
    rr(c, -24, -56, 48, 40, 9, m, 4); rr(c, 10, -53, 12, 34, 6, d2, 0); rr(c, -16, -49, 28, 18, 4, '#2b2545', 3); for (let i = 0; i < 4; i++) { const h = 3 + abs(sin(f.t * 6 + i * 1.4)) * 10; c.fillStyle = ['#4dffb0', '#ffd23e', '#ff4a5c'][f.stage]; c.fillRect(-13 + i * 6, -33 - h, 4, h); }
    arms(c, f, 23, -47, 6, '#6b7694', '#ffd23e');
    c.save(); c.translate(0, -84); if (f.stage === 2) c.translate(0, -4 + sin(f.t * 30) * 2);
    line(c, [0, -24, sin(f.t * 5) * 4, -38], OUT, 5); blob(c, sin(f.t * 5) * 4, -41, 6.5, 6.5, f.stage === 2 ? '#ff2440' : f.stage ? '#ffd23e' : '#4dffb0', 3.5);
    for (const d of [-1, 1]) rr(c, d * 33 - 5, -9, 10, 18, 4, '#ffd23e', 3.5); rr(c, -31, -25, 62, 47, 13, m, 4); hot(c, f, -25, 26); c.save(); c.beginPath(); c.roundRect(-29, -23, 58, 43, 11); c.clip(); c.fillStyle = d2; if (f.stage !== 2) c.fillRect(-31, 14, 62, 10); c.restore(); shine(c, -15, -19, 9, 2.6, -0.1, 0.9);
    rr(c, -25, -16, 50, 32, 9, '#2b2545', 3); const g = ['#5dffc0', '#ffe14d', '#ff4a5c'][f.stage]; // LED face
    if (f.stage === 2) { poly(c, [[-18, -11], [-6, -3], [-18, 0]], g, 0); poly(c, [[18, -11], [6, -3], [18, 0]], g, 0); c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(-13 + i * 4.3, i % 2 ? 5 : 11); c.strokeStyle = g; c.lineWidth = 3.4; c.stroke(); }
    else if (f.stage === 1) { rr(c, -18, -6, 11, 4.5, 2, g, 0); rr(c, 7, -6, 11, 4.5, 2, g, 0); line(c, [-8, 9, 8, 9], g, 3.5); }
    else { curve(c, -18, -2, -12.5, -13, -7, -2, g, 4.5); curve(c, 7, -2, 12.5, -13, 18, -2, g, 4.5); if (f.eat > 0.05) blob(c, 0, 7, 6, 2 + abs(sin(f.t * 13)) * 5, g, 0); else { c.beginPath(); c.moveTo(-10, 3); c.quadraticCurveTo(0, 18, 10, 3); c.closePath(); c.fillStyle = g; c.fill(); } }
    c.restore(); fume(c, f, -86, 36, 22);
  });

  cust('alien', 25, (c, f) => {
    const g = '#8fe04a'; feet(c, f, 9, '#5a3ad0'); body(c, 13, 19, -9, -48, '#7a5cff'); line(c, [-15, -24, 15, -24], '#ffd23e', 5); blob(c, 0, -24, 6, 5, '#ff5fa2', 3); arms(c, f, 13, -42, 6, g, g);
    c.save(); c.translate(0, -76); for (const d of [-1, 1]) { const w = sin(f.t * 4 + d) * 4 + (f.stage === 1 ? d * 8 : 0); limb(c, d * 12, -22, d * 18, -38, d * 20 + w, -42 + (f.stage === 1 ? 12 : 0), 3.5, g, 5); blob(c, d * 20 + w, -45 + (f.stage === 1 ? 12 : 0), 6.5, 6.5, f.stage === 2 ? '#ffe14d' : '#ff8fd0', 3.5); }
    c.beginPath(); c.moveTo(0, 29); c.bezierCurveTo(-18, 27, -38, 2, -34, -14); c.bezierCurveTo(-29, -36, 29, -36, 34, -14); c.bezierCurveTo(38, 2, 18, 27, 0, 29); c.closePath(); ink(c, g, 4); hot(c, f, -32, 24); shine(c, -18, -21, 8, 4, -0.5); for (const [x, y, r] of [[20, -22, 3.5], [27, -14, 2.4], [14, -26, 2]]) dot(c, x, y, r, shade(g, -0.2));
    for (const d of [-1, 1]) { const squ = f.eat > 0.05 ? 0.25 : f.stage === 1 ? 0.55 : 1; c.save(); c.translate(d * 14.5, -2); c.rotate(d * -0.42 + (f.stage === 2 ? d * -0.2 : 0)); c.scale(1, squ); blob(c, 0, 0, 10.5, 13.5, OUT, 0); if (f.stage === 2) blob(c, 0, 1, 4, 5, '#ff4a5c', 0); dot(c, -3.5, -5, 3.8, '#fff'); dot(c, 3, 5, 1.8, '#b9a6ff'); c.restore(); if (f.stage === 2) line(c, [d * 4, -11, d * 25, -21], OUT, 5); if (f.stage === 1) line(c, [d * 6, -10, d * 24, -10], OUT, 4.5); }
    blob(c, 0, -18, 5, f.stage === 1 ? 2 : 5.5, '#fff', 3); dot(c, 0, -18, 2.4, OUT); mouth(c, f, 0, 16, 7.5, { cheek: g }); c.restore(); fume(c, f, -78, 34);
  });

  cust('punk', 26, (c, f) => {
    const sk = mix('#f2b98f', FLUSH, f.rage * 0.6); feet(c, f, 11, '#3a2d45', 12); rr(c, -16, -24, 32, 17, 5, '#3f6fd0', 3.5); line(c, [0, -18, 0, -8], OUT, 3); body(c, 20, 20, -20, -54, '#3a2d45'); poly(c, [[-8, -53], [8, -53], [4, -24], [-4, -24]], '#fff', 2.5); star(c, 0, -38, 5, 5, 2.2, -1.57, '#ff2f6a', 0); for (const d of [-1, 1]) { poly(c, [[d * 8, -55], [d * 18, -55], [d * 8, -36]], '#5a4870', 2.5); for (let i = 0; i < 3; i++) poly(c, [[d * (12 + i * 5), -53], [d * (16 + i * 5), -53 + i], [d * (15 + i * 6), -62 + i * 2]], '#e0e6f0', 2); }
    arms(c, f, 20, -46, 8, '#3a2d45', sk);
    c.save(); c.translate(0, -79); const sp = f.stage === 2 ? 1.22 : f.stage === 1 ? 0.8 : 1; [[-18, -18, -2.35], [-9, -23, -1.95], [0, -25, -1.57], [9, -23, -1.2], [18, -18, -0.8]].forEach(([x, y, a], i) => { c.save(); c.translate(x * 0.75, y * 0.75); c.rotate(a + sin(f.t * 5 + i) * 0.04); poly(c, [[-6, -8], [(i === 2 ? 34 : 29) * sp, 0], [-6, 8]], i % 2 ? '#ff2f9a' : '#b6ff2f', 3.6); c.restore(); });
    for (const d of [-1, 1]) blob(c, d * 24, 3, 5, 6, sk, 3.5); blob(c, 0, 0, 25, 23, sk, 4); c.globalAlpha = 0.5; blob(c, 0, 16, 14, 6, shade(sk, -0.25), 0); c.globalAlpha = 1; for (const d of [-1, 1]) { c.globalAlpha = 0.85; poly(c, [[d * 3, -6], [d * 20, -10], [d * 22, 3], [d * 6, 6]], '#4a2a6a', 0); c.globalAlpha = 1; }
    eyes(c, f, { dx: 10, r: 6.4, skin: '#4a2a6a', brow: '#3a1c3a', bw: 5 }); dot(c, 25, 10, 2.5, '#ffd23e'); dot(c, 18, -14, 2, '#ffd23e'); blob(c, 0, 6, 3.4, 2.8, mix(sk, FLUSH, 0.25), 2.2); c.beginPath(); c.arc(0, 9.5, 2.8, 0, Math.PI); c.lineWidth = 2; c.strokeStyle = '#ffd23e'; c.stroke(); mouth(c, f, 0, 14, 8, { cheek: sk }); c.restore(); fume(c, f, -78, 26);
  });

  cust('astronaut', 30, (c, f) => {
    const sk = mix('#8a5534', FLUSH, f.rage * 0.55), w = '#f4f6ff'; c.save(); if (f.stage === 0) c.translate(0, sin(f.t * 1.7) * 3 - 3); rr(c, -24, -58, 48, 40, 9, '#b9c2e0', 4); for (const d of [-1, 1]) { rr(c, d * 11 - 10, -20, 20, 19, 7, w, 4); rr(c, d * 11 - 11, -8, 22, 9, 4, '#ff7a1a', 3.5); }
    body(c, 20, 23, -15, -54, w); rr(c, -13, -42, 26, 16, 4, '#4a5a9a', 3); dot(c, -6, -34, 3, '#ff4a5c'); dot(c, 1, -34, 3, '#ffd23e'); dot(c, 8, -34, 3, '#4dffb0'); arms(c, f, 21, -46, 10, w, '#ff7a1a');
    c.save(); c.translate(0, -82); blob(c, 0, 0, 36, 33, w, 4); for (const d of [-1, 1]) rr(c, d * 34 - 5, -8, 10, 17, 5, '#ff7a1a', 3.5); blob(c, 0, 2, 28, 24.5, '#6ac6ff', 3.5); c.save(); c.beginPath(); c.ellipse(0, 2, 26.5, 23, 0, 0, TAU); c.clip(); for (const [x, y] of [[-15, -15], [-5, -20], [6, -20], [16, -14], [-20, -6], [21, -5]]) blob(c, x, y + 3, 8, 8, '#33182c', 0); blob(c, 0, 5, 21, 19, sk, 3); if (f.stage === 2) { c.globalAlpha = 0.5; for (let i = 0; i < 3; i++) blob(c, -16 + i * 16, 24, 12, 7 + sin(f.t * 9 + i) * 3, '#fff', 0); c.globalAlpha = 1; } blush(c, f, 15, 10);
    c.save(); c.translate(0, 3); eyes(c, f, { dx: 9, r: 6, skin: sk, brow: '#33182c' }); mouth(c, f, 0, 12, 7.5, { cheek: sk }); c.restore(); c.restore(); c.globalAlpha = 0.75; curve(c, -22, -3, -20, -15, -10, -18, '#fff', 4.5); c.globalAlpha = 1; c.restore(); c.restore(); fume(c, f, -84, 38);
  });

  cust('knight', 28, (c, f) => {
    const m = '#b9c4d8', dk = '#8896b4', sk = mix('#ffd2ac', FLUSH, f.rage * 0.7); for (const d of [-1, 1]) { rr(c, d * 11 - 9, -22, 18, 20, 5, dk, 3.5); blob(c, d * 13, -4, 11, 6, m, 3.5); } body(c, 21, 21, -16, -54, '#e5383b'); c.save(); c.beginPath(); c.rect(0, -56, 30, 44); c.clip(); body(c, 21, 21, -16, -54, '#ffd23e'); c.restore(); star(c, 0, -34, 4, 9, 4, 0.78, '#fff', 3); for (const d of [-1, 1]) blob(c, d * 21, -50, 10, 9, m, 3.5); arms(c, f, 22, -46, 8, dk, m);
    c.save(); c.translate(0, -80); const pl = sin(f.t * 4) * 4; soft(c, [[-2, -24], [-8, -44], [6, -56], [30 + pl, -52], [44 + pl, -34], [34 + pl, -30], [22, -36], [6, -24]], '#ff4a6a', 4); c.beginPath(); c.moveTo(-28, 24); c.lineTo(-30, -6); c.bezierCurveTo(-30, -36, 30, -36, 30, -6); c.lineTo(28, 24); c.quadraticCurveTo(0, 32, -28, 24); c.closePath(); ink(c, m, 4); rr(c, -23, -12, 46, 34, 10, sk, 3.5);
    c.save(); c.translate(0, 1); eyes(c, f, { dx: 10, r: 6.4, skin: sk, brow: '#c9762a', bw: 5.5, by: -10 }); blob(c, 0, 5, 3.4, 3, mix(sk, FLUSH, 0.3), 2); mouth(c, f, 0, 11, 8, { cheek: sk }); c.restore();
    const v = f.stage === 2 ? 6 : f.stage === 1 ? 2 : -3; c.save(); c.translate(0, v); c.beginPath(); c.moveTo(-32, -13); c.quadraticCurveTo(0, -6, 32, -13); c.lineTo(27, -27); c.quadraticCurveTo(0, -37, -27, -27); c.closePath(); ink(c, dk, 3.5); for (const x of [-15, -5, 5, 15]) line(c, [x, -24, x, -17], OUT, 3); dot(c, -30, -14, 4, '#ffd23e'); dot(c, 30, -14, 4, '#ffd23e'); c.restore(); shine(c, -24, 12, 2.5, 7, 0, 0.9); c.restore(); fume(c, f, -80, 30, 26);
  });

  cust('cat', 25, (c, f) => {
    const fu = mix('#ff9f43', FLUSH, f.rage * 0.55), t = f.t, tw = f.stage === 2 ? sin(t * 20) * 3 : sin(t * 2.5) * 9; limb(c, 14, -14, 42, -8, 36 + tw, -42, f.stage === 2 ? 13 : 8, fu); feet(c, f, 9, '#2b2b3d'); body(c, 16, 18, -9, -50, '#3c4a80'); poly(c, [[-8, -50], [8, -50], [0, -24]], '#fff', 2.8); poly(c, [[-3.5, -47], [3.5, -47], [5, -30], [0, -24], [-5, -30]], '#e5383b', 2.6); for (const d of [-1, 1]) poly(c, [[d * 7, -51], [d * 16, -50], [d * 3, -22]], '#55659e', 2.8); arms(c, f, 16, -43, 7, '#3c4a80', fu);
    c.save(); c.translate(0, -76); for (const d of [-1, 1]) { c.save(); c.translate(d * 20, -17); c.rotate(d * (f.stage === 2 ? 0.95 : f.stage === 1 ? 0.45 : 0.15)); poly(c, [[-11, 6], [0, -22], [11, 6]], fu, 4); poly(c, [[-5, 3], [0, -11], [5, 3]], '#ffb3c8', 0); c.restore(); }
    blob(c, 0, 0, 32, 25, fu, 4); for (const x of [-8, 0, 8]) line(c, [x, -22, x * 0.7, -14], '#c9601f', 4); for (const d of [-1, 1]) { line(c, [d * 30, 0, d * 23, 1], '#c9601f', 4); line(c, [d * 29, 8, d * 22, 7], '#c9601f', 4); }
    blob(c, -6, 10, 8.5, 7, '#fff3e0', 0); blob(c, 6, 10, 8.5, 7, '#fff3e0', 0); c.save(); c.translate(0, -2); eyes(c, f, { dx: 12.5, r: 7.4, skin: fu, iris: '#6fe04a', by: -12, brow: '#8a3d12', white: '#f6ffd8' }); c.restore(); poly(c, [[-4, 4], [4, 4], [0, 8.5]], '#ff5f8a', 2); mouth(c, f, 0, 12.5, 6.5, { cheek: '#fff3e0', teeth: 'fang' }); for (const d of [-1, 1]) { line(c, [d * 18, 9, d * 40, 6], OUT, 2); line(c, [d * 18, 12, d * 39, 14], OUT, 2); } c.restore(); fume(c, f, -80, 32);
  });

  cust('wizard', 28, (c, f) => {
    const sk = mix('#ffd9bd', FLUSH, f.rage * 0.6), ro = '#4b3fd6', t = f.t; body(c, 14, 29, -4, -54, ro); star(c, -14, -18, 5, 5, 2.2, 0, '#ffe14d', 0); star(c, 15, -13, 5, 4, 1.8, 1, '#ffe14d', 0); line(c, [33, 0, 31, -86], OUT, 9); line(c, [33, 0, 31, -86], '#a5673a', 4.5); blob(c, 31, -92, 9, 9, f.stage === 2 ? '#ff4a3a' : f.stage ? '#ffd23e' : '#4de8ff', 3.5); shine(c, 28, -95, 3, 2.4, 0, 1); if (f.stage !== 1) star(c, 31, -92, 4, 15 + sin(t * 9) * 3, 2.5, t, 'rgba(255,255,255,.85)', 0); arms(c, f, 15, -44, 9, ro, sk);
    c.save(); c.translate(0, -70); blob(c, 0, 0, 22, 19, sk, 4);
    const b = sin(t * 3) * 2; soft(c, [[-23, 2], [-12, 5], [0, 4], [12, 5], [23, 2], [25, 20], [13 + b, 34], [2 + b * 2, 54], [-12 + b, 34], [-25, 20]], '#f1eeff', 4); curve(c, -10, 20, -8, 30, -3 + b, 38, '#cfc8ea', 3); curve(c, 10, 20, 9, 28, 5 + b, 36, '#cfc8ea', 3);
    c.save(); c.translate(0, -3); eyes(c, f, { dx: 9, r: 6, skin: sk, brow: '#f1eeff', bw: 6, by: -8 }); blob(c, 0, 6, 5, 4.5, mix(sk, FLUSH, 0.45), 2.6); c.restore(); mouth(c, f, 0, 14, 8, { cheek: '#f1eeff' });
    const dr = f.stage === 1 ? 14 : 0, up = f.stage === 2 ? -8 : 0; soft(c, [[-34, -8], [-14, -14], [-10, -34], [-4, -56 + up], [20 + dr, -66 + up + dr * 1.5], [30 + dr, -56 + up + dr * 2], [14, -46], [13, -30], [16, -14], [36, -8], [20, -4], [0, -8], [-20, -4]], ro, 4); line(c, [-12, -17, 0, -15, 14, -17], '#ffd23e', 5); star(c, 1, -33, 5, 6.5, 2.8, t * 0.6, '#ffe14d', 2.4); c.restore(); fume(c, f, -74, 26);
  });

  cust('critic', 23, (c, f) => {
    const sk = mix('#f3d3c0', FLUSH, f.rage * 0.65), t = f.t; feet(c, f, 7, '#2b2b3d'); body(c, 15, 13, -9, -58, '#4d3b62'); poly(c, [[-6, -57], [6, -57], [0, -34]], '#fff', 2.5); limb(c, -13, -55, 0, -44, 13, -55, 9, '#e5383b'); limb(c, 9, -50, 13, -38, 10, -28, 8, '#e5383b'); line(c, [7, -27, 13, -27], '#fff', 2);
    arms(c, f, 14, -48, 6.5, '#4d3b62', sk); { const x = f.stage === 1 ? -14 : -29, y = f.stage === 1 ? -27 : f.stage ? -60 : -62 + (1 - f.happy) * 26; c.save(); c.translate(x, y); c.rotate(-0.2 + (f.stage === 2 ? sin(t * 26) * 0.3 : 0)); rr(c, -9, -12, 18, 22, 2.5, '#fff6dc', 3.2); line(c, [-5, -6, 5, -6], '#8a7d9c', 2); line(c, [-5, -1, 5, -1], '#8a7d9c', 2); if (f.stage === 2) { line(c, [-6, -8, 6, 6], '#ff2440', 3); line(c, [6, -8, -6, 6], '#ff2440', 3); } else star(c, 0, 5, 5, 4, 1.8, -1.57, '#ffb81f', 0); c.restore(); }
    c.save(); c.translate(0, -85); for (const d of [-1, 1]) blob(c, d * 19, 5, 6, 10, '#33283f', 3.5); c.beginPath(); c.moveTo(-18, -16); c.bezierCurveTo(-22, 8, -15, 30, 0, 31); c.bezierCurveTo(15, 30, 22, 8, 18, -16); c.closePath(); ink(c, sk, 4); soft(c, [[-30, -12], [-26, -27], [0, -32], [26, -30], [32, -18], [10, -12]], '#e5383b', 4); line(c, [-2, -29, 0, -36], OUT, 5); shine(c, -14, -23, 7, 2.6, -0.2);
    eyes(c, f, { dx: 8.5, r: 5.6, skin: sk, brow: '#33283f', bw: 3.6, by: -9 }); poly(c, [[-3, 2], [4, 2], [9, 12], [-2, 12]], mix(sk, FLUSH, 0.2), 2.8); for (const d of [-1, 1]) curve(c, 1, 14.5, d * 11, 11, d * 17, f.stage === 2 ? 4 : f.stage ? 18 : 8, OUT, 4); mouth(c, f, 0, 19.5, 6, { cheek: sk }); c.restore(); fume(c, f, -88, 24);
  });

  cust('yeti', 36, (c, f) => {
    const fu = mix('#e6f6ff', '#ff6a6a', f.rage * 0.6), sk = mix('#7fb8f0', FLUSH, f.rage * 0.65), t = f.t; for (const d of [-1, 1]) { blob(c, d * 17, -5, 16, 8, sk, 4); for (const i of [-1, 0, 1]) dot(c, d * 17 + i * 7, -2, 2.4, '#fff'); }
    for (const d of [-1, 1]) { const up = f.stage !== 1, hx = d * (up ? 50 : 36), hy = up ? -84 + sin(t * (f.stage ? 26 : 6) + d) * 5 : -24; limb(c, d * 30, -62, d * 52, -56, hx, hy, 15, fu, 8); blob(c, hx, hy, 11, 11, sk, 4); }
    const P = []; for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + i / 22 * TAU, r = i % 2 ? 1 : 1.13; P.push([cos(a) * 40 * r * (sin(a) > 0 ? 1.04 : 0.92), -62 + sin(a) * 54 * r]); } c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); ink(c, fu, 4.5);
    blob(c, 2, -32, 20, 18, mix('#ffffff', fu, 0.3), 0); for (const [x, y] of [[-27, -40], [27, -38], [-24, -20], [24, -20]]) curve(c, x - 5, y, x, y + 6, x + 5, y, '#a9cbe6', 3); limb(c, -28, -51, 0, -38, 28, -51, 9, '#ff5f4a'); limb(c, -17, -46, -20, -36, -18, -26, 9, '#ff5f4a'); line(c, [-22, -32, -14, -31], '#ffe14d', 3);
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 20, -106); c.quadraticCurveTo(d * 40, -106, d * 38, -124); c.quadraticCurveTo(d * 24, -120, d * 12, -113); c.closePath(); ink(c, '#ffd98a', 3.8); }
    c.save(); c.translate(0, -78); soft(c, [[-27, 2], [-20, -18], [0, -15], [20, -18], [27, 2], [20, 22], [0, 24], [-20, 22]], sk, 4); blush(c, f, 20, 8); eyes(c, f, { dx: 11, r: 7, skin: sk, brow: '#fff', bw: 7, by: -10 }); blob(c, 0, 6, 5.5, 4, '#3d5a94', 2.4); mouth(c, f, 0, 13, 9.5, { cheek: sk, teeth: 'fang' }); if (f.stage !== 2 && f.eat < 0.05) for (const d of [-1, 1]) poly(c, [[d * 5, 15], [d * 10, 14], [d * 8, 7]], '#fff', 2); c.restore(); fume(c, f, -86, 42);
  });

  cust('pirate', 28, (c, f) => {
    const sk = mix('#eaa878', FLUSH, f.rage * 0.6), t = f.t; line(c, [-11, -18, -11, -4], OUT, 10); line(c, [-11, -18, -11, -4], '#b9763f', 5); blob(c, 13, -5, 11, 6, '#3a2440', 3.5); body(c, 20, 22, -12, -54, '#1f3f8a'); poly(c, [[-9, -53], [9, -53], [7, -14], [-7, -14]], '#fff', 2.5); for (let i = 0; i < 4; i++) line(c, [-6, -47 + i * 9, 6, -47 + i * 9], '#e5383b', 3.5); rr(c, -22, -24, 44, 7, 2, '#6b3a2a', 3); rr(c, -6, -26, 12, 11, 2, '#ffd23e', 3); arms(c, f, 20, -46, 8, '#1f3f8a', sk);
    c.save(); c.translate(27, -60); c.rotate(sin(t * 5) * 0.08 + (f.stage === 2 ? sin(t * 30) * 0.1 : 0)); blob(c, 0, 0, 8, 11, '#39c458', 3.2); blob(c, 2, -13, 7, 7, '#39c458', 3.2); poly(c, [[7, -16], [14, -12], [6, -9]], '#ffb81f', 2.4); dot(c, 3, -15, 2.2, '#fff'); dot(c, 3.4, -15, 1.2, OUT); blob(c, -3, 2, 4, 7, '#e5383b', 2.2); c.restore();
    c.save(); c.translate(0, -78); blob(c, 0, 2, 25, 22, sk, 4); soft(c, [[-25, 2], [-12, 8], [0, 5], [12, 8], [25, 2], [24, 20], [12, 30], [0, 37], [-12, 30], [-24, 20]], '#c9511f', 4); eyes(c, f, { dx: 10, r: 6.8, skin: sk, brow: '#c9511f', bw: 5.5, by: -10 }); blob(c, 10.5, 0, 9, 9.5, OUT, 0); line(c, [-22, -13, 24, 4], OUT, 3); shine(c, 8, -3, 2.4, 1.8, 0, 0.6); blob(c, 0, 7, 5, 4.2, mix(sk, FLUSH, 0.4), 2.5); mouth(c, f, 0, 15.5, 9, { cheek: '#c9511f' });
    soft(c, [[-42, -10], [-34, -32], [-14, -38], [0, -48], [14, -38], [34, -32], [42, -10], [20, -14], [0, -17], [-20, -14]], '#3a2440', 4); curve(c, -36, -13, 0, -22, 36, -13, '#ffd23e', 3.5); blob(c, 0, -29, 6.5, 6, '#fff', 0); dot(c, -2.4, -29, 1.7, OUT); dot(c, 2.4, -29, 1.7, OUT); c.fillStyle = '#fff'; c.fillRect(-3, -25, 6, 4); c.restore(); fume(c, f, -78, 26);
  });

  cust('vampire', 26, (c, f) => {
    const sk = mix('#d3cdf2', FLUSH, f.rage * 0.6), t = f.t, w = f.stage === 2 ? 12 : 0; soft(c, [[-12, -56], [-34 - w, -66], [-34 - w, -30], [-32, -4], [-12, -7], [0, -4], [12, -7], [32, -4], [34 + w, -30], [34 + w, -66], [12, -56]], '#b81c3a', 4); feet(c, f, 8, '#2b2b3d'); body(c, 14, 15, -9, -54, '#2f2742'); poly(c, [[-7, -53], [7, -53], [0, -26]], '#fff', 2.5); poly(c, [[0, -50], [-8, -55], [-8, -45]], '#e5383b', 2.4); poly(c, [[0, -50], [8, -55], [8, -45]], '#e5383b', 2.4); arms(c, f, 14, -45, 7, '#2f2742', sk);
    c.save(); c.translate(0, -80); for (const d of [-1, 1]) poly(c, [[d * 20, -3], [d * 37, -14], [d * 22, 11]], sk, 3.5); c.beginPath(); c.moveTo(-24, -10); c.bezierCurveTo(-26, 14, -12, 27, 0, 28); c.bezierCurveTo(12, 27, 26, 14, 24, -10); c.bezierCurveTo(20, -30, -20, -30, -24, -10); c.closePath(); ink(c, sk, 4); c.beginPath(); c.moveTo(-25, -2); c.bezierCurveTo(-32, -38, 32, -38, 25, -2); c.quadraticCurveTo(20, -14, 12, -16); c.lineTo(0, -5); c.lineTo(-12, -16); c.quadraticCurveTo(-20, -14, -25, -2); c.closePath(); ink(c, '#2f2742', 4); curve(c, -15, -22, -6, -28, 4, -27, '#7a68a8', 3.5);
    c.save(); c.translate(0, 3); eyes(c, f, { dx: 10, r: 6.4, skin: sk, iris: '#ff3a5c', by: -10 }); c.restore(); blob(c, 0, 10, 3, 2.4, shade(sk, -0.15), 2); mouth(c, f, 0, 15, 8, { cheek: sk, teeth: 'fang' }); if (f.stage === 1) { poly(c, [[-6, 17], [-2, 18], [-4, 23]], '#fff', 1.8); poly(c, [[6, 18], [2, 18], [4, 23]], '#fff', 1.8); } c.restore(); fume(c, f, -82, 30);
  });

  cust('octopus', 32, (c, f) => {
    const p = mix('#ff7ac0', FLUSH, f.rage * 0.7), t = f.t; for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1, k = i % 3, x = d * (9 + k * 12), w = sin(t * (f.stage === 2 ? 14 : 3.5) + i * 1.3) * 6, up = k === 2 && f.stage !== 1; limb(c, x * 0.7, -34, x + d * 6, -6, up ? d * 46 + w : x + d * 9 + w * 0.6, up ? -42 + w : -5, 10, p); if (up) blob(c, d * 46 + w, -44 + w, 6, 6, p, 3); }
    c.beginPath(); c.moveTo(-25, -22); c.bezierCurveTo(-24, -46, -42, -60, -38, -84); c.bezierCurveTo(-33, -122, 33, -122, 38, -84); c.bezierCurveTo(42, -60, 24, -46, 25, -22); c.quadraticCurveTo(0, -12, -25, -22); c.closePath(); ink(c, p, 4.5); c.globalAlpha = 0.5; for (const [x, y, r] of [[20, -98, 6], [28, -84, 4], [10, -106, 4]]) blob(c, x, y, r, r * 0.8, '#fff', 0); c.globalAlpha = 1; shine(c, -20, -97, 7, 11, 0.6, 0.8);
    poly(c, [[0, -27], [-13, -34], [-13, -20]], '#2f6ff0', 3); poly(c, [[0, -27], [13, -34], [13, -20]], '#2f6ff0', 3); blob(c, 0, -27, 4, 4.5, '#ffd23e', 2.5);
    c.save(); c.translate(0, -70); blush(c, f, 25, 10); eyes(c, f, { dx: 13, r: 8.6, skin: p, by: -14, brow: '#8e1f5c' }); mouth(c, f, 0, 14, 9, { cheek: p }); c.restore(); c.save(); c.translate(-5, -112); c.rotate(-0.16); rr(c, -16, -5, 32, 7, 3, '#3a2d45', 3.5); rr(c, -11, -27, 22, 23, 3, '#3a2d45', 3.5); c.fillStyle = '#ff4a6a'; c.fillRect(-9.5, -11, 19, 5); c.restore(); fume(c, f, -80, 38);
  });

  cust('cactus', 26, (c, f) => {
    const g = '#3fae5a', l = shade(g, 0.3), t = f.t, w = sin(t * 4) * 3; poly(c, [[-21, -22], [21, -22], [16, 0], [-16, 0]], '#d9703a', 4); rr(c, -25, -30, 50, 11, 4, '#ee8a4e', 4);
    for (const d of [-1, 1]) { const y = f.stage === 1 ? -50 : -82 + (f.stage === 2 ? sin(t * 26 + d) * 5 : w * d); limb(c, d * 24, -56, d * 42, -54, d * 40, y, 13, g, 8); dot(c, d * 40, y + 1, 2, '#fff'); }
    c.beginPath(); c.moveTo(-25, -28); c.lineTo(-28, -82); c.bezierCurveTo(-28, -122, 28, -122, 28, -82); c.lineTo(25, -28); c.closePath(); ink(c, g, 4.5); hot(c, f, -112, -46, 4.5); for (const x of [-15, 0, 15]) curve(c, x, -34, x * 1.15, -46, x * 1.15, -52, shade(g, -0.2), 3); for (const [x, y] of [[-21, -96], [21, -96], [-22, -58], [22, -58], [-8, -104], [8, -104]]) { line(c, [x - 3, y - 3, x + 3, y + 3], '#fff8d0', 2); line(c, [x + 3, y - 3, x - 3, y + 3], '#fff8d0', 2); } shine(c, -19, -82, 3, 11, 0.1, 0.6);
    c.save(); c.translate(6, -114); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.4 * (f.stage ? 0 : 1); blob(c, cos(a) * 8, sin(a) * 7, 6, 6, f.stage === 1 ? '#d88aa6' : '#ff4fa0', 3); } blob(c, 0, 0, 5, 5, '#ffe14d', 2.5); c.restore();
    c.save(); c.translate(0, -78); blush(c, f, 20, 9); eyes(c, f, { dx: 11, r: 7.2, skin: f.stage === 2 ? HOT : g, brow: '#1f5a34' }); mouth(c, f, 0, 12, 8.5, { cheek: l }); c.restore(); fume(c, f, -84, 30);
  });

  cust('frog', 30, (c, f) => {
    const g = '#7bd23c', y = '#ffd21f', t = f.t; for (const d of [-1, 1]) { blob(c, d * 14, -5, 13, 6.5, g, 4); } body(c, 20, 29, -9, -54, y); line(c, [0, -50, 0, -8], '#d99a0e', 3); dot(c, 6, -40, 2.8, '#e5383b'); dot(c, 6, -27, 2.8, '#e5383b'); arms(c, f, 21, -46, 10, y, g);
    c.save(); c.translate(0, -74); blob(c, 0, 0, 39, 29, y, 4.5); for (const d of [-1, 1]) blob(c, d * 18, -21, 15, 14, y, 4.5); blob(c, 0, 0, 34, 24, y, 0); const top = f.stage === 2 ? '#ff3a36' : g; for (const d of [-1, 1]) blob(c, d * 18, -19, 11.5, 11, top, 3); c.beginPath(); c.ellipse(0, 4, 31, 20, 0, 0, TAU); ink(c, g, 3.5); hot(c, f, -16, 18, 3.5); for (const d of [-1, 1]) blob(c, d * 18, -17, 10, 10, top, 0); blob(c, 0, 13, 22, 9, shade(g, 0.4), 0);
    blush(c, f, 24, 6); c.save(); c.translate(0, -18); eyes(c, f, { dx: 18, r: 8.4, skin: top, brow: f.stage === 2 ? '#2e6a1a' : false, by: -13 }); c.restore(); dot(c, -3, 0, 1.6, OUT); dot(c, 3, 0, 1.6, OUT); mouth(c, f, 0, 8, f.stage === 0 ? 15 : 12, { cheek: shade(g, 0.3) }); if (f.stage === 2) { const q = 1 + sin(t * 18) * 0.12; blob(c, 0, 29, 15 * q, 9 * q, '#ff9a8a', 3.5); } c.restore(); fume(c, f, -78, 40);
  });

  cust('ghost', 20, (c, f) => {
    const g = mix('#f2f3ff', '#ff7a7a', f.rage * 0.8), t = f.t; c.translate(0, -8 + sin(t * 2.4) * 4); c.beginPath(); c.moveTo(-29, -12); c.bezierCurveTo(-32, -60, -36, -108, 0, -110); c.bezierCurveTo(36, -108, 32, -60, 29, -12); for (let i = 0; i < 4; i++) { const x = 29 - i * 14.5, w = sin(t * 6 + i) * 3; c.quadraticCurveTo(x - 3, 2 + w, x - 7.25, -6 + w); c.quadraticCurveTo(x - 11, -14, x - 14.5, -12); } c.closePath(); ink(c, g, 4.5); c.save(); c.clip(); c.globalAlpha = 0.3; blob(c, 30, -50, 16, 60, '#8a7ae0', 0); c.globalAlpha = 1; c.restore(); shine(c, -17, -92, 5, 9, 0.5, 1);
    for (const d of [-1, 1]) { const y = f.stage === 1 ? -42 : -64 + sin(t * (f.stage ? 28 : 5) + d) * 5; limb(c, d * 26, -50, d * 36, -50, d * 42, y, 9, g); } c.save(); c.translate(0, -72); blush(c, f, 20, 10); eyes(c, f, { dx: 11, r: 7.8, skin: g, by: -13, brow: '#6a5ac0' }); mouth(c, f, 0, 13, 9, { cheek: '#ffd9ee' }); c.restore(); rr(c, -22, -44, 44, 22, 8, '#fff', 3.5); c.save(); c.beginPath(); c.roundRect(-21, -43, 42, 20, 7); c.clip(); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { c.fillStyle = '#ff6f86'; c.fillRect(-22 + i * 7.5, -44 + j * 7.5, 7.5, 7.5); } c.restore(); fume(c, f, -80, 32);
  });
  A.customerIds = Object.keys(C);
  /** Shared acting rig, so other cast files (cast-memes.js) emote exactly like these customers. */
  A.rig = { feel, eyes, mouth, fume, hot, cust, feet, body, arms, blush, line, curve, limb, dot, soft, shadow, clamp };

  /** TACO TIME bonus: ~80px, centred, flies in place (the engine moves it). */
  A.goldenTaco = function (c, o) {
    const t = (o && o.t) || 0, fl = sin(t * 26), blink = t % 2.3 < 0.1;
    c.save(); c.globalAlpha = 0.5; star(c, 0, 0, 10, 47 + sin(t * 6) * 3, 25, t * 0.9, '#fff3a0', 0); c.globalAlpha = 1; c.translate(0, fl * 1.6); c.rotate(sin(t * 3.4) * 0.09);
    for (const d of [-1, 1]) { c.save(); c.translate(d * 25, -8); c.scale(d, 1); c.rotate(-0.35 - fl * 0.5); c.beginPath(); c.moveTo(0, 5); c.quadraticCurveTo(4, -20, 25, -21); c.quadraticCurveTo(27, -12, 20, -8); c.quadraticCurveTo(24, -3, 16, 1); c.quadraticCurveTo(15, 7, 0, 5); ink(c, '#fff', 3.5); curve(c, 7, -2, 11, -10, 18, -14, '#cfdcf5', 2.5); c.restore(); }
    // back shell, fillings, front shell
    c.beginPath(); c.arc(3, 12, 31, Math.PI, 0); c.closePath(); ink(c, '#d98a10', 4);
    for (const [x, y, r, f] of [[-22, -5, 7, '#6fd048'], [-11, -14, 8, '#ff5a4a'], [1, -18, 8, '#6fd048'], [13, -15, 8, '#fff2a8'], [23, -6, 7, '#ff5a4a']]) blob(c, x, y, r, r * 0.85, f, 3.2);
    c.beginPath(); c.moveTo(-33, 17); c.bezierCurveTo(-33, -24, 31, -24, 31, 17); c.quadraticCurveTo(29, 23, 23, 23); c.lineTo(-25, 23); c.quadraticCurveTo(-32, 23, -33, 17); c.closePath(); ink(c, '#ffc81e', 4.5);
    c.save(); c.clip(); blob(c, 21, 19, 17, 24, '#f0a010', 0, 0.3); const gx = ((t * 55) % 150) - 70; c.globalAlpha = 0.75; poly(c, [[gx, -20], [gx + 11, -20], [gx - 5, 26], [gx - 16, 26]], '#fffbe0', 0); c.restore(); curve(c, -26, 8, -22, -8, -8, -11, '#fff6b8', 4);
    for (const d of [-1, 1]) { if (blink || d > 0) curve(c, d * 10 - 5, 5, d * 10, -2, d * 10 + 5, 5, OUT, 3.2); else { blob(c, -10, 2, 5.5, 6.5, '#fff', 2.6); dot(c, -9, 2.5, 3.2, OUT); dot(c, -10, 1, 1.3, '#fff'); } c.globalAlpha = 0.6; blob(c, d * 18 - 1, 10, 3.8, 2.6, '#ff5a5a', 0); c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(-6, 8); c.quadraticCurveTo(0, 11, 7, 7); c.quadraticCurveTo(6, 18, 0, 17); c.quadraticCurveTo(-5, 17, -6, 8); ink(c, '#8e2338', 2.6); blob(c, 2, 15, 3.4, 3.2, '#ff7288', 1.8);
    c.restore(); for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i / 5) % 1, a = i * 2.4; star(c, cos(a) * (30 + q * 14), sin(a) * (27 + q * 10), 4, 9 * sin(q * 3.14), 2.4 * sin(q * 3.14), 0, '#fff', 0); }
  };

  // ---------------------------------------------------------------- bosses
  /** Common boss motion: breathing, wind-up stretch, hurt squash + flash shake. */
  function bossy(world, fn) {
    B[world] = (c, o) => {
      const t = o.t || 0, at = clamp(o.attack || 0, 0, 1), hu = clamp(o.hurt || 0, 0, 1), hp = o.hp == null ? 1 : o.hp, eat = o.eat || 0; shadow(c, 135);
      const b = sin(t * 2) * 0.012; c.translate(sin(t * 47) * hu * 7 + (at > 0.5 ? sin(t * 60) * (at - 0.5) * 4 : 0), 0); c.scale(1 + b + hu * 0.1 - at * 0.03, 1 - b - hu * 0.12 + at * 0.06); if (hu) c.rotate(hu * 0.05);
      fn(c, { t, at, hu, hp, eat, rage: clamp((0.5 - hp) * 2, 0, 1), chew: eat > 0.05 ? abs(sin(t * 12)) : 0 });
      if (hu > 0.05) for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; star(c, cos(a) * 95, -232 + sin(a) * 16, 5, 12, 5.5, t * 4, '#ffe14d', 3); }
    };
  }
  /** Big expressive eye. mood: aim of lid, hurt => X or swirl. */
  function bossEye(c, x, y, r, d, b, k) {
    if (b.hu > 0.3) { line(c, [x - d * r * 0.7, y - r * 0.6, x + d * r * 0.3, y, x - d * r * 0.7, y + r * 0.6], k.line || OUT, 7); return; }
    blob(c, x, y, r, r * 1.05, k.white || '#fff', 4.5); const lk = sin(b.t * 0.9) * r * 0.22, pr = r * (b.at > 0.3 ? 0.3 : 0.46); if (k.iris) dot(c, x + lk, y + r * 0.1, pr * 1.45, k.iris); dot(c, x + lk, y + r * 0.1, pr, k.pupil || OUT); dot(c, x + lk - pr * 0.4, y - pr * 0.3, pr * 0.38, '#fff');
    const dr = -0.5 + b.at * 0.25 + b.rage * 0.2 + (k.lid || 0); c.save(); c.beginPath(); c.ellipse(x, y, r + 0.5, r * 1.05 + 0.5, 0, 0, TAU); c.clip(); poly(c, [[x - d * r * 1.4, y + r * (dr + 0.45)], [x + d * r * 1.4, y + r * (dr - 0.35)], [x + d * r * 1.4, y - r * 2], [x - d * r * 1.4, y - r * 2]], k.skin, 4.5); c.restore();
    c.beginPath(); c.ellipse(x, y, r, r * 1.05, 0, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke();
  }
  const bandage = (c, x, y, r, s) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s || 1, s || 1); rr(c, -17, -6, 34, 12, 6, '#ffd9b0', 3.5); rr(c, -6, -6, 12, 12, 0, '#f0b98a', 0); dot(c, -2, -2, 1.3, '#b9764a'); dot(c, 2, 2, 1.3, '#b9764a'); c.restore(); };

  // 1. BIG EARL: colossal trucker-hat burger beast
  bossy('diner', (c, b) => {
    const { t, at, hu, rage } = b, open = 10 + at * 34 + b.chew * 16 + (hu ? 8 : 0), bun = mix('#e89a3c', '#f2503a', rage * 0.45), bd = shade(bun, -0.2);
    // arms with fists
    for (const d of [-1, 1]) { const hx = d * (138 - at * 8), hy = -78 - at * 120 + sin(t * 3 + d) * 5 + hu * 40, ex = d * 160, ey = -50 - at * 60; limb(c, d * 92, -86, ex, ey, hx, hy, 30, '#f2b27c', 9); c.save(); c.translate(hx, hy); blob(c, 0, 0, 27, 25, '#f2b27c', 5); for (let i = -1; i <= 1; i++) line(c, [i * 11, -19, i * 10, -8], OUT, 4); blob(c, -d * 16, 8, 10, 8, '#f2b27c', 4); c.restore(); if (d < 0) { const mx = d * 139, my = (ey - 80) / 2 + 2; c.save(); c.translate(mx, my); poly(c, [[0, 9], [-9, -1], [-5, -7], [0, -3], [5, -7], [9, -1]], '#e5383b', 2.5); c.restore(); } }
    for (const d of [-1, 1]) { rr(c, d * 52 - 34, -20, 68, 22, 10, '#8a4a2a', 5); rr(c, d * 52 - 34, -6, 68, 9, 4, '#4a2a35', 4); }
    // bottom bun + fillings
    c.beginPath(); c.moveTo(-112, -62); c.bezierCurveTo(-118, -8, 118, -8, 112, -62); c.closePath(); ink(c, bun, 5.5); c.save(); c.clip(); blob(c, 50, -18, 90, 22, bd, 0); c.restore();
    rr(c, -120, -86, 240, 34, 17, '#7a3b24', 5.5); for (let i = 0; i < 9; i++) blob(c, -100 + i * 25, -70 + (i % 2) * 5, 6, 4, '#5c2a1e', 0); shine(c, -60, -80, 34, 3, 0, 0.35);
    c.beginPath(); c.moveTo(-124, -92); for (let i = 0; i < 10; i++) c.quadraticCurveTo(-112 + i * 24.8, -66 + (i % 2) * 8 + sin(t * 3 + i) * 2, -99 + i * 24.8, -90); c.lineTo(124, -100); c.lineTo(-124, -100); c.closePath(); ink(c, '#7ed348', 5);
    // mouth cavity
    const ty = -96 - open; c.beginPath(); c.moveTo(-108, -96); c.lineTo(-110, ty - 8); c.lineTo(110, ty - 8); c.lineTo(108, -96); c.closePath(); ink(c, '#5c1230', 5); c.save(); c.clip(); soft(c, [[-60, -78], [-52, -112 - at * 6], [0, -104], [52, -114 - at * 6], [62, -78]], '#ff6f86', 4); line(c, [0, -100, 0, -84], '#d8425f', 4); for (let i = 0; i < 8; i++) poly(c, [[-94 + i * 24, -92], [-72 + i * 24, -92], [-83 + i * 24, -112]], '#fff8e4', 3.5); c.restore();
    c.save(); c.translate(0, ty + 96); c.rotate(-at * 0.04);
    // cheese teeth
    c.beginPath(); c.moveTo(-120, -116); c.lineTo(120, -116); c.lineTo(112, -98); for (let i = 0; i < 6; i++) { const x = 112 - i * 37; c.lineTo(x - 8, -98); c.quadraticCurveTo(x - 18, -66 - (i % 2) * 12 - sin(t * 2 + i) * 3, x - 29, -98); } c.lineTo(-112, -98); c.closePath(); ink(c, '#ffc928', 5);
    rr(c, -116, -118, 232, 14, 7, '#e5432f', 4.5);
    // top bun head
    c.beginPath(); c.moveTo(-124, -112); c.bezierCurveTo(-136, -216, -70, -240, 0, -240); c.bezierCurveTo(70, -240, 136, -216, 124, -112); c.quadraticCurveTo(0, -98, -124, -112); c.closePath(); ink(c, bun, 6); c.save(); c.clip(); blob(c, 96, -124, 60, 80, bd, 0, 0.3); blob(c, 10, -160, 100, 62, bun, 0); c.restore(); shine(c, -96, -160, 8, 22, 0.35, 0.6);
    for (const [x, y, r] of [[-96, -190, 0.6], [100, -186, -0.6], [108, -146, -0.3], [-72, -126, 0.2], [80, -124, 0.4]]) blob(c, x, y, 7, 4.5, '#fff0c8', 2.5, r);
    bossEye(c, -36, -152, 25, -1, b, { skin: bun }); bossEye(c, 36, -152, 25, 1, b, { skin: bun });
    for (const d of [-1, 1]) line(c, [d * 10, -172 + at * 5 + rage * 4, d * 66, -190 - at * 7], OUT, 15); for (const d of [-1, 1]) line(c, [d * 10, -172 + at * 5 + rage * 4, d * 66, -190 - at * 7], '#6b3a1e', 8);
    // moustache
    blob(c, 0, -128, 15, 11, mix(bun, '#e5383b', 0.45), 4.5); shine(c, -5, -132, 4, 2.6, 0, 0.8); const mo = sin(t * 3) * 3 - at * 8 + hu * 12; c.beginPath(); c.moveTo(0, -119); c.bezierCurveTo(24, -128, 46, -118, 76, -124 + mo); c.bezierCurveTo(66, -94 + mo * 0.4, 22, -94, 0, -108); c.bezierCurveTo(-22, -94, -66, -94 + mo * 0.4, -76, -124 + mo); c.bezierCurveTo(-46, -118, -24, -128, 0, -119); ink(c, '#6b3a1e', 4.5);
    // trucker hat
    c.beginPath(); c.moveTo(-84, -196); c.bezierCurveTo(-82, -272, 82, -272, 84, -196); c.quadraticCurveTo(0, -212, -84, -196); c.closePath(); ink(c, '#f4f1ea', 5.5); c.save(); c.clip(); for (let i = 0; i < 12; i++) { line(c, [-90 + i * 16, -270, -110 + i * 16, -190], '#cfc6da', 2); line(c, [-90 + i * 16, -190, -110 + i * 16, -270], '#cfc6da', 2); } c.restore(); c.beginPath(); c.moveTo(-50, -204); c.bezierCurveTo(-52, -266, 52, -266, 50, -204); c.quadraticCurveTo(0, -210, -50, -204); c.closePath(); ink(c, '#e5383b', 4.5); c.fillStyle = '#fff'; c.strokeStyle = OUT; c.lineWidth = 5; c.font = '900 27px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.strokeText('HUNGRY', 0, -221); c.fillText('HUNGRY', 0, -221);
    c.beginPath(); c.moveTo(-90, -194); c.quadraticCurveTo(0, -216, 90, -194); c.quadraticCurveTo(84, -176, 58, -180); c.quadraticCurveTo(0, -194, -58, -180); c.quadraticCurveTo(-84, -176, -90, -194); c.closePath(); ink(c, '#b81c2a', 5);
    if (b.hp < 0.66) bandage(c, 88, -206, 0.5, 1.2); if (b.hp < 0.33) { bandage(c, -94, -140, -0.9, 1.2); } c.restore();
  });

  // 2. RAMENZILLA: cyber kaiju
  bossy('neon', (c, b) => {
    const { t, at, hu, rage } = b, sk = mix('#2f8f9a', '#c9306a', rage * 0.4), dk = shade(sk, -0.3), be = mix('#b8f0c8', '#ffb3c0', rage * 0.4), gl = at > 0.2 ? (sin(t * 24) > 0 ? '#ffffff' : '#ff4fd8') : '#2ff0ff', glow = rage > 0.5 ? '#ff4f8a' : gl, open = 8 + at * 34 + b.chew * 16;
    // tail
    limb(c, 60, -34, 150, 6, 140 + sin(t * 2) * 8, -74, 28, sk, 9); blob(c, 140 + sin(t * 2) * 8, -82, 13, 17, glow, 5, 0.3);
    // dorsal plates
    for (const [x, y, s, r] of [[-64, -186, 30, -0.8], [64, -186, 30, 0.8], [-84, -140, 34, -1.1], [84, -140, 34, 1.1], [-92, -88, 28, -1.3], [92, -88, 28, 1.3], [0, -234, 36, 0]]) { c.save(); c.translate(x, y); c.rotate(r); const k = 1 + at * 0.35 + sin(t * 4 + x) * 0.03; c.scale(k, k); poly(c, [[-s * 0.7, 10], [-s * 0.5, -s * 0.5], [0, -s * 1.2], [s * 0.5, -s * 0.5], [s * 0.7, 10]], glow, 5); poly(c, [[-s * 0.3, 8], [0, -s * 0.7], [s * 0.3, 8]], '#e8ffff', 0); c.restore(); }
    // legs
    for (const d of [-1, 1]) { blob(c, d * 58, -26, 40, 32, sk, 5.5); blob(c, d * 64, -8, 42, 13, dk, 5); for (const i of [-1, 0, 1]) poly(c, [[d * 66 + i * 24 - 9, -2], [d * 66 + i * 24 + 9, -2], [d * 66 + i * 24, -18]], '#fff', 3.5); }
    c.beginPath(); c.moveTo(-58, -150); c.bezierCurveTo(-104, -100, -92, -20, -50, -14); c.lineTo(50, -14); c.bezierCurveTo(92, -20, 104, -100, 58, -150); c.closePath(); ink(c, sk, 5.5); soft(c, [[-34, -140], [-56, -80], [-44, -14], [0, -8], [44, -14], [56, -80], [34, -140]], be, 4.5); for (let i = 0; i < 4; i++) curve(c, -42 + i * 2, -100 + i * 22, 0, -88 + i * 22, 42 - i * 2, -100 + i * 22, shade(be, -0.25), 4);
    // reactor
    blob(c, 0, -78, 20, 20, '#3a2d5a', 5); blob(c, 0, -78, 12 + sin(t * 8) * 2 + at * 4, 12 + sin(t * 8) * 2 + at * 4, glow, 0); dot(c, -3, -81, 4, '#fff');
    // left flesh arm, right cyber arm
    { const hy = -92 - at * 70 + sin(t * 3) * 4 + hu * 30; limb(c, -72, -126, -126, -110, -124, hy, 24, sk, 9); blob(c, -124, hy, 20, 18, sk, 5); for (const i of [-1, 0, 1]) poly(c, [[-136 + i * 13 + 4, hy - 10], [-124 + i * 13 + 4, hy - 10], [-131 + i * 15 + 4, hy - 30]], '#fff', 3.5); }
    { const hy = -92 - at * 70 - sin(t * 3) * 4 + hu * 30; limb(c, 72, -126, 126, -110, 124, hy + 14, 20, '#9aa4d0', 9); blob(c, 104, -116, 15, 15, '#6a5cc0', 5); dot(c, 104, -116, 5, glow); rr(c, 104, hy - 8, 40, 26, 8, '#6a5cc0', 5); const g = 8 + at * 10; for (const d of [-1, 1]) { c.save(); c.translate(124 + d * 10, hy - 6); c.rotate(d * g * 0.03); line(c, [0, 0, d * 3, -38], OUT, 14); line(c, [0, 0, d * 3, -38], '#ffb84a', 7); c.restore(); } }
    // head
    c.save(); c.translate(0, -168 - at * 6);
    c.beginPath(); c.moveTo(-70, 18); c.quadraticCurveTo(-60, 40 + open, 0, 44 + open); c.quadraticCurveTo(60, 40 + open, 70, 18); c.closePath(); ink(c, '#8d98c8', 5.5); c.beginPath(); c.moveTo(-60, 14); c.quadraticCurveTo(-50, 26 + open, 0, 28 + open); c.quadraticCurveTo(50, 26 + open, 60, 14); c.closePath(); ink(c, '#4a1040', 4.5); c.save(); c.clip(); if (at > 0.2) { blob(c, 0, 24 + open * 0.5, 36 * at, 24 * at, '#ff4fd8', 0); blob(c, 0, 24 + open * 0.5, 22 * at, 15 * at, '#fff', 0); } else { blob(c, 0, 30 + open, 30, 14, '#ff6f9a', 0); } c.restore(); for (let i = 0; i < 5; i++) { const x = -40 + i * 20, y = 24 + open - abs(x) * 0.12; poly(c, [[x - 8, y + 2], [x + 8, y + 2], [x, y - 12]], '#e8ecff', 3.5); }
    c.beginPath(); c.moveTo(-78, 12); c.bezierCurveTo(-92, -40, -52, -66, 0, -66); c.bezierCurveTo(52, -66, 92, -40, 78, 12); c.quadraticCurveTo(62, 30, 0, 24); c.quadraticCurveTo(-62, 30, -78, 12); c.closePath(); ink(c, sk, 5.5); c.save(); c.clip(); blob(c, 60, 10, 34, 50, dk, 0, 0.4); c.restore(); shine(c, -50, -42, 13, 6, -0.6, 0.5); for (const d of [-1, 1]) blob(c, d * 10, 6, 4, 5.5, OUT, 0);
    for (let i = 0; i < 6; i++) { const x = -55 + i * 22; poly(c, [[x - 8, 22], [x + 8, 22], [x, 37]], '#fff', 3.5); }
    // noodles from the mouth corners
    if (at < 0.3) for (let i = 0; i < 4; i++) { const x = 26 + i * 8, w = sin(t * 4 + i) * 4; limb(c, x, 24, x + w, 44, x + w * 1.5 + 2, 60 + (i % 2) * 12, 4, '#ffe08a', 4); }
    // visor
    if (hu > 0.3) { bossEye(c, -30, -24, 20, -1, b, { line: '#2ff0ff' }); bossEye(c, 30, -24, 20, 1, b, { line: '#2ff0ff' }); } else { poly(c, [[-74, -38], [-14, -20], [14, -20], [74, -38], [66, -6], [18, 0], [-18, 0], [-66, -6]], '#2b1a48', 5); poly(c, [[-64, -29], [-20, -15], [-24, -5], [-58, -11]], '#ff3fa4', 0); poly(c, [[64, -29], [20, -15], [24, -5], [58, -11]], '#ff3fa4', 0); const lx = sin(t * 1.4) * 10; blob(c, -42 + lx, -15, 7, 5, '#fff', 0); blob(c, 42 + lx, -15, 7, 5, '#fff', 0); line(c, [-74, -38, -14, -20], '#5a4aa0', 4); line(c, [74, -38, 14, -20], '#5a4aa0', 4); }
    // headphones/antenna
    for (const d of [-1, 1]) { rr(c, d * 82 - 11, -30, 22, 36, 8, '#ff3fa4', 5); } line(c, [84, -30, 96, -66], OUT, 8); line(c, [84, -30, 96, -66], '#9aa4d0', 3.5); dot(c, 96, -68, 8, OUT); dot(c, 96, -68, 5, sin(t * 8) > 0 ? '#ff4a5c' : '#ffd23e'); c.restore();
    if (b.hp < 0.66) bandage(c, -50, -210, -0.6, 1.2); if (b.hp < 0.33) for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; star(c, 104 + sin(i * 4) * 20, -116 + cos(i * 4) * 20, 4, 14 * (1 - q), 3, i, '#ffe14d', 0); }
  });

  // 3. EL CHILE DIABLO: chilli demon luchador
  bossy('inferno', (c, b) => {
    const { t, at, hu, rage } = b, red = mix('#f03a24', '#ff7a1a', rage * 0.5), dk = shade(red, -0.28), sk = red;
    // cape
    const cw = sin(t * 3) * 8; soft(c, [[-50, -150], [-112 - at * 26, -122], [-128 + cw, -30], [-104 + cw, -2], [-40, -10], [40, -10], [104 + cw, -2], [128 + cw, -30], [112 + at * 26, -122], [50, -150]], '#6a2bb0', 5.5); soft(c, [[-40, -130], [-90 - at * 20, -100], [-100 + cw, -14], [0, -20], [100 + cw, -14], [90 + at * 20, -100], [40, -130]], '#ffb81f', 0);
    // shoulder flames on attack
    if (at > 0.15 || rage > 0.5) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const h = (36 + at * 44) * (0.8 + 0.3 * sin(t * 13 + i * 2 + d)), x = d * (62 + i * 18); flame(c, x, -126 + i * 8, 14, h, sin(t * 9 + i) * 8, '#ff8a1f'); flame(c, x, -126 + i * 8, 8, h * 0.6, 0, '#ffe65a'); }
    // legs
    for (const d of [-1, 1]) { limb(c, d * 30, -46, d * 44, -30, d * 46, -16, 30, '#6a2bb0', 10); rr(c, d * 50 - 30, -22, 60, 23, 10, '#ffd23e', 5); line(c, [d * 40, -20, d * 40, -8], '#e5383b', 4); line(c, [d * 50, -20, d * 50, -8], '#e5383b', 4); }
    // torso
    soft(c, [[-40, -46], [-58, -90], [-92, -134], [-40, -152], [40, -152], [92, -134], [58, -90], [40, -46]], sk, 5.5); for (const d of [-1, 1]) { curve(c, d * 4, -100, d * 34, -86, d * 56, -114, dk, 5); } line(c, [0, -126, 0, -62], dk, 5); for (const y of [-86, -72]) { curve(c, -24, y, -12, y + 5, -3, y, dk, 4); curve(c, 24, y, 12, y + 5, 3, y, dk, 4); } shine(c, -42, -124, 16, 6, -0.3, 0.45);
    // belt
    rr(c, -50, -62, 100, 20, 8, '#4a2a35', 5); blob(c, 0, -52, 30, 21, '#ffcf2e', 5); blob(c, 0, -52, 22, 14, '#ffe88a', 0); c.fillStyle = '#e5383b'; c.font = '900 17px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.fillText('HOT!', 0, -46); for (const d of [-1, 1]) blob(c, d * 40, -52, 8, 8, '#ffcf2e', 4);
    // arms flexing
    for (const d of [-1, 1]) { const f = 0.35 + at * 0.65 - hu * 0.5, ex = d * 134, ey = -112 + (1 - f) * 16, hx = d * (118 - at * 12), hy = -112 - 70 * f + sin(t * 3 + d) * 4; limb(c, d * 84, -126, d * 112, -130, ex, ey, 34, sk, 10); limb(c, ex, ey, d * 144, (ey + hy) / 2, hx, hy, 24, sk, 10); blob(c, d * 106, -138 - f * 8, 21, 16 + f * 6, sk, 0); curve(c, d * 90, -146 - f * 8, d * 106, -160 - f * 10, d * 122, -144 - f * 4, OUT, 4.5); limb(c, d * 137, (ey + hy) / 2 + 8, d * 138, (ey + hy) / 2 + 2, d * 134, (ey + hy) / 2 - 4, 26, '#ffd23e', 8); blob(c, hx, hy, 21, 20, sk, 5); for (const i of [-1, 0, 1]) line(c, [hx + i * 9, hy - 15, hx + i * 8, hy - 6], OUT, 3.5); }
    // chilli head
    c.save(); c.translate(0, -176 - at * 5); c.rotate(sin(t * 1.5) * 0.02); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 40, -28); c.quadraticCurveTo(d * 84, -34, d * 80, -78); c.quadraticCurveTo(d * 58, -60, d * 24, -52); c.closePath(); ink(c, '#fff0c8', 5); curve(c, d * 60, -42, d * 66, -44, d * 68, -54, '#e0b070', 4); }
    c.beginPath(); c.moveTo(-58, -30); c.bezierCurveTo(-66, -72, 66, -72, 58, -30); c.bezierCurveTo(64, 10, 40, 46, 12, 64); c.quadraticCurveTo(0, 76, -2, 62); c.bezierCurveTo(-42, 46, -64, 10, -58, -30); c.closePath(); ink(c, red, 5.5); c.save(); c.clip(); blob(c, 60, 10, 26, 70, dk, 0, 0.2);
    // mask
    soft(c, [[-70, -20], [-30, -46], [0, -30], [30, -46], [70, -20], [56, 18], [22, 12], [0, 20], [-22, 12], [-56, 18]], '#2fb8a8', 0); for (const d of [-1, 1]) { poly(c, [[d * 70, -30], [d * 30, -34], [d * 46, -20], [d * 22, -16], [d * 60, 6]], '#ffd23e', 0); } poly(c, [[-8, -70], [8, -70], [4, -20], [0, -10], [-4, -20]], '#ffd23e', 0); c.restore(); shine(c, -42, -42, 6, 13, 0.6, 0.6);
    // stem
    c.beginPath(); c.moveTo(-30, -56); c.quadraticCurveTo(-22, -70, -6, -70); c.quadraticCurveTo(-8, -90, -24 + sin(t * 2) * 3, -96); c.lineTo(-14 + sin(t * 2) * 3, -106); c.quadraticCurveTo(10, -96, 10, -70); c.quadraticCurveTo(24, -70, 32, -56); c.quadraticCurveTo(16, -60, 8, -50); c.quadraticCurveTo(0, -60, -8, -50); c.quadraticCurveTo(-16, -60, -30, -56); c.closePath(); ink(c, '#4fae3c', 5);
    blob(c, -25, -12, 25, 20, '#fff6e0', 4.5, 0.2); blob(c, 25, -12, 25, 20, '#fff6e0', 4.5, -0.2); bossEye(c, -24, -11, 15, -1, b, { skin: '#2fb8a8', iris: '#ffb81f' }); bossEye(c, 24, -11, 15, 1, b, { skin: '#2fb8a8', iris: '#ffb81f' });
    const mo = 9 + at * 18 + b.chew * 8; c.beginPath(); c.moveTo(-28, 20); c.quadraticCurveTo(0, 25, 28, 20); c.quadraticCurveTo(24, 26 + mo, 0, 30 + mo); c.quadraticCurveTo(-24, 26 + mo, -28, 20); c.closePath(); ink(c, '#4a1020', 5); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-30, 16, 60, 11); blob(c, 2, 32 + mo, 14, 9, '#ffb81f', 0); poly(c, [[-18, 25], [-8, 25], [-13, 36]], '#fff', 0); poly(c, [[18, 25], [8, 25], [13, 36]], '#fff', 0); c.restore(); rr(c, -6, 20, 7, 8, 1, '#ffd23e', 2);
    for (const d of [-1, 1]) curve(c, d * 3, 15, d * 26, 8, d * 40, 22 - at * 14, OUT, 8); if (b.hp < 0.66) bandage(c, 34, -46, 0.7, 1); c.restore(); if (b.hp < 0.33) bandage(c, -56, -132, -0.4, 1.2);
  });

  // 4. NONNA VESUVIA: the volcano herself
  bossy('volcano', (c, b) => {
    const { t, at, hu, rage } = b, rk = mix('#8a5a6e', '#b83a3a', rage * 0.45 + at * 0.2), dk = shade(rk, -0.28), lt = shade(rk, 0.18), lava = sin(t * 5) > 0 ? '#ff8a1f' : '#ff7414', sk = mix('#e0a08a', '#ff4a3a', rage * 0.5 + at * 0.35);
    // eruption behind
    const er = 0.25 + at * 0.95 + rage * 0.3; for (let i = 0; i < 5; i++) { const q = (t * 0.45 + i / 5) % 1; c.globalAlpha = 1 - q; blob(c, sin(i * 3 + t) * 20 + (i - 2) * 10 * q, -246 - q * 60, 16 + q * 24, 14 + q * 20, at > 0.3 ? '#7a3a4a' : '#c9bcd0', 4); } c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const x = -36 + i * 18, h = 70 * er * (0.75 + 0.35 * sin(t * 10 + i * 2)); flame(c, x, -216, 15, h, sin(t * 7 + i) * 8, '#ff6a1a'); flame(c, x, -216, 8, h * 0.6, 0, '#ffe14d'); } if (at > 0.3) for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1; blob(c, sin(i * 2.2) * 130 * q, -226 - sin(q * 3.1) * 80 + q * 60, 9, 8, '#ff8a1f', 4); }
    // mountain dress
    c.beginPath(); c.moveTo(-52, -206); c.bezierCurveTo(-70, -150, -108, -110, -128, -54); c.quadraticCurveTo(-140, -20, -156, -2); c.quadraticCurveTo(0, 14, 156, -2); c.quadraticCurveTo(140, -20, 128, -54); c.bezierCurveTo(108, -110, 70, -150, 52, -206); c.closePath(); ink(c, rk, 6); c.save(); c.clip(); soft(c, [[60, -210], [84, -130], [100, -40], [96, 20], [180, 20], [160, -60], [90, -170]], dk, 0); soft(c, [[-140, 0], [-110, -70], [-84, -108], [-100, -50], [-112, 6]], lt, 0);
    // vines + foothills
    for (let i = 0; i < 9; i++) blob(c, -150 + i * 38, 2, 24, 15, i % 2 ? '#4fae4c' : '#3f9447', 4.5); c.restore();
    // lava streams
    for (const p of [[-46, -204, -62, -160, -92, -112, 10], [46, -204, 56, -170, 88, -128, 9], [-14, -206, -20, -196, -16, -186, 11], [18, -206, 24, -196, 20, -180, 9]]) { curve(c, p[0], p[1], p[2], p[3], p[4], p[5], OUT, p[6] + 8); } for (const p of [[-46, -204, -62, -160, -92, -112, 10], [46, -204, 56, -170, 88, -128, 9], [-14, -206, -20, -196, -16, -186, 11], [18, -206, 24, -196, 20, -180, 9]]) { curve(c, p[0], p[1], p[2], p[3], p[4], p[5], lava, p[6]); curve(c, p[0] - 2, p[1], p[2] - 2, p[3], p[4], p[5] - 4, '#ffe14d', p[6] * 0.35); }
    blob(c, 0, -208, 55, 13, '#5c2a3e', 5.5); blob(c, 0, -207, 44, 8, '#ffb02e', 0); blob(c, sin(t * 3) * 8, -208, 24, 4, '#fff07a', 0);
    // arms: spoon + rolling pin
    const arm = (d, fn) => { const hx = d * (138 - at * 20), hy = -70 - at * 110 + sin(t * 3 + d) * 5 + hu * 26; limb(c, d * 92, -86, d * 140, -60 - at * 40, hx, hy, 26, rk, 10); c.save(); c.translate(hx, hy); c.rotate(d * (0.25 - at * 0.45) + (at > 0.3 ? sin(t * 30) * 0.08 : 0)); fn(); c.restore(); blob(c, hx, hy, 19, 18, sk, 5); for (const i of [-1, 0, 1]) line(c, [hx + i * 8, hy - 6, hx + i * 8, hy + 5], OUT, 3); };
    arm(1, () => { line(c, [0, 30, 0, -54], OUT, 17); line(c, [0, 30, 0, -54], '#c9823f', 9); blob(c, 0, -74, 21, 27, '#c9823f', 5); blob(c, 1, -73, 13, 18, '#a05f2a', 0); blob(c, 3, -66, 8, 9, '#e5383b', 0); });
    arm(-1, () => { line(c, [0, 28, 0, -84], OUT, 16); line(c, [0, 28, 0, -84], '#a05f2a', 8); rr(c, -15, -74, 30, 58, 8, '#e6ab66', 5); line(c, [-7, -64, -7, -28], '#ffd9a0', 5); });
    // apron
    soft(c, [[-50, -62], [-66, -10], [0, 4], [66, -10], [50, -62], [0, -50]], '#fff6ea', 5); for (let i = 0; i < 6; i++) blob(c, -52 + i * 21, -5 + (i > 0 && i < 5 ? 4 : 0), 11, 8, '#fff6ea', 4); c.save(); c.translate(0, -27); poly(c, [[0, 15], [-17, -2], [-10, -13], [0, -6], [10, -13], [17, -2]], '#e5383b', 4); c.restore();
    // face
    c.save(); c.translate(0, -118); for (const d of [-1, 1]) { blob(c, d * 60, 10, 12, 15, sk, 5); blob(c, d * 63, 28, 6, 6, '#ffd23e', 3.5); }
    blob(c, 0, 4, 60, 53, sk, 5.5); c.save(); c.beginPath(); c.ellipse(0, 4, 57, 50, 0, 0, TAU); c.clip(); blob(c, 44, 40, 40, 44, shade(sk, -0.16), 0); c.restore();
    // kerchief-like grey rock hair
    c.beginPath(); c.moveTo(-64, 4); c.bezierCurveTo(-74, -66, 74, -66, 64, 4); c.bezierCurveTo(52, -20, 34, -34, 0, -24); c.bezierCurveTo(-34, -34, -52, -20, -64, 4); c.closePath(); ink(c, '#e2dcec', 5.5); curve(c, -46, -22, -30, -40, -4, -42, '#b9aece', 5); curve(c, 46, -22, 30, -40, 4, -42, '#b9aece', 5);
    blob(c, -40, 24, 11, 8, '#ff5a5a', 0); blob(c, 40, 24, 11, 8, '#ff5a5a', 0); bossEye(c, -23, 0, 16, -1, b, { skin: sk, iris: '#ff8a1f' }); bossEye(c, 23, 0, 16, 1, b, { skin: sk, iris: '#ff8a1f' });
    for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 24, 2, 22, 0, TAU); c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#ffd23e'; c.stroke(); line(c, [d * 8, -18 + at * 4, d * 44, -30 - at * 5], OUT, 12); line(c, [d * 8, -18 + at * 4, d * 44, -30 - at * 5], '#cfc6dc', 6); } line(c, [-4, 2, 4, 2], OUT, 8);
    blob(c, 0, 18, 12, 10, mix(sk, '#e5383b', 0.4), 4.5); shine(c, -4, 14, 3.5, 2.4, 0, 0.8); dot(c, 34, 33, 3.5, '#6a2a3a');
    const mh = 6 + at * 20 + b.chew * 9; if (at > 0.2 || b.eat > 0.05 || hu) { blob(c, 0, 37 + mh * 0.2, 22, mh * 0.8 + 3, '#6a1020', 4.5); c.save(); c.beginPath(); c.ellipse(0, 37 + mh * 0.2, 20, mh * 0.8 + 1, 0, 0, TAU); c.clip(); blob(c, 0, 46 + mh * 0.5, 16, 9, lava, 0); rr(c, -9, 26 - 0, 8, 10 + mh * 0.1, 1, '#fff', 0); rr(c, 3, 26, 8, 8 + mh * 0.1, 1, '#ffd23e', 0); c.restore(); } else { c.beginPath(); c.moveTo(-22, 43); c.quadraticCurveTo(-8, 31, 0, 36); c.quadraticCurveTo(8, 31, 22, 43); c.lineWidth = 6; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); } c.restore();
    if (b.hp < 0.66) bandage(c, 36, -146, 0.5, 1); if (b.hp < 0.33) bandage(c, -110, -40, -0.9, 1.3);
  });

  // 5. SIR GOBBLESWORTH VOID: black hole with a monocle
  bossy('orbit', (c, b) => {
    const { t, at, hu, rage } = b, cy = -128 + sin(t * 1.6) * 6, hot = rage > 0.4 ? '#ff5a3a' : '#ff9a2e', R = 92 + at * 6;
    c.save(); c.translate(0, cy);
    const RY = 44, ring = (front) => { c.save(); c.rotate(-0.14 + sin(t * 0.7) * 0.03); const L = [[160, 39, '#5a2bd0', 30], [156, 36, '#ff4fa0', 20], [150, 32, hot, 13], [143, 28, '#ffe89a', 5]]; c.lineCap = 'butt'; c.beginPath(); c.ellipse(0, RY, 155, 36, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.lineWidth = 42; c.strokeStyle = OUT; c.stroke(); for (const [rx, ry, col, w] of L) { c.beginPath(); c.ellipse(0, RY, rx, ry, 0, front ? -0.02 : Math.PI - 0.02, front ? Math.PI + 0.02 : TAU + 0.02); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < 9; i++) { const a = (t * (1.1 + at * 3) + i * 0.7) % TAU; if ((a < Math.PI) === front) { c.save(); c.translate(cos(a) * 154, RY + sin(a) * 35); star(c, 0, 0, 4, 9, 2.6, t * 3 + i, '#fff', 0); c.restore(); } } c.restore(); };
    // suction swirl
    if (at > 0.05) { c.globalAlpha = at * 0.8; for (let i = 0; i < 5; i++) { c.beginPath(); const a0 = -t * 5 + i * TAU / 5; for (let k = 0; k <= 9; k++) { const a = a0 + k * 0.2, r = 100 + k * 8; c.lineTo(cos(a) * r, sin(a) * r * 0.92); } c.strokeStyle = i % 2 ? '#b98aff' : '#ff8ad0'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); } c.globalAlpha = 1; }
    ring(false);
    c.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r = R + 10 + sin(t * 5 + a * 9) * 4; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); c.fillStyle = '#8a4dff'; c.fill(); blob(c, 0, 0, R, R, '#1d0f33', 5); c.save(); c.beginPath(); c.arc(0, 0, R - 3, 0, TAU); c.clip(); blob(c, 12, 14, R * 0.94, R * 0.94, '#120722', 0); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 24 + (i * 37) % 62; c.globalAlpha = 0.4 + 0.5 * abs(sin(t * 2 + i)); dot(c, cos(a) * r, sin(a) * r, 1.8, '#d8c4ff'); } c.globalAlpha = 1; c.restore(); c.beginPath(); c.arc(0, 0, R - 10, 3.5, 4.4); c.strokeStyle = '#b98aff'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
    // face
    const LID = '#4a2a80'; bossEye(c, -35, -26, 23, -1, b, { skin: LID, iris: '#ffd23e', lid: 0.06, line: '#fff' }); bossEye(c, 35, -26, 27, 1, b, { skin: LID, iris: '#ffd23e', lid: -0.2, line: '#fff' }); for (const d of [-1, 1]) { const y = d > 0 ? -66 - sin(t * 1.3) * 4 : -54 + at * 4; line(c, [d * 14, y + 10 + at * 4, d * 60, y - 2 - at * 5], OUT, 15); line(c, [d * 14, y + 10 + at * 4, d * 60, y - 2 - at * 5], '#b98aff', 8); }
    c.beginPath(); c.arc(35, -26, 32, 0, TAU); c.lineWidth = 12; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = '#ffd23e'; c.stroke(); c.globalAlpha = 0.6; line(c, [20, -32, 32, -46], '#fff', 5); c.globalAlpha = 1; if (b.hp < 0.5) { line(c, [22, -44, 34, -28, 28, -18, 46, -6], '#fff', 3.5); } curve(c, 66, -20, 92, 24 + sin(t * 3) * 6, 70, 62, OUT, 8); curve(c, 66, -20, 92, 24 + sin(t * 3) * 6, 70, 62, '#ffd23e', 3.5);
    const mw = 40 + at * 14, mh = 10 + at * 42 + b.chew * 22; c.beginPath(); c.moveTo(-mw, 16); c.quadraticCurveTo(0, 22 - at * 20, mw, 16); c.bezierCurveTo(mw * 0.95, 26 + mh, -mw * 0.95, 26 + mh, -mw, 16); c.closePath(); ink(c, '#ff4f8a', 5); c.save(); c.clip(); blob(c, 0, 20 + mh * 0.45, mw * 0.72, mh * 0.55 + 4, '#8a1f6a', 0); blob(c, 0, 22 + mh * 0.45, mw * 0.42, mh * 0.32 + 2, '#2a0838', 0); for (let i = 0; i < 7; i++) { const x = -mw + (i + 0.5) * mw * 2 / 7; poly(c, [[x - mw / 7, 8], [x + mw / 7, 8], [x, 31 - at * 4]], '#fff', 3); } c.restore();
    const mo = -at * 12 + sin(t * 2.4) * 3 + hu * 14; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(18, 0, 34, 20, 58, 6 + mo); c.quadraticCurveTo(68, -2 + mo, 60, -10 + mo); c.quadraticCurveTo(78, -4 + mo, 70, 12 + mo); c.bezierCurveTo(54, 32, 16, 28, 0, 17); c.bezierCurveTo(-16, 28, -54, 32, -70, 12 + mo); c.quadraticCurveTo(-78, -4 + mo, -60, -10 + mo); c.quadraticCurveTo(-68, -2 + mo, -58, 6 + mo); c.bezierCurveTo(-34, 20, -18, 0, 0, 8); ink(c, '#f4eaff', 4.5);
    ring(true); // bow tie over the ring
    for (const d of [-1, 1]) { const hx = d * (134 - at * 6), hy = 16 - at * 60 + sin(t * 2.4 + d) * 7 + hu * 20; c.save(); c.translate(hx, hy); c.scale(d, 1); c.rotate(at * -0.5); for (const i of [0, 1, 2]) limb(c, 4, -8 + i * 8, 16, -14 + i * 10, 23 + at * 5, -18 + i * 13, 8, '#fff', 7); limb(c, -4, -8, -6, -22, 2, -28, 8, '#fff', 7); blob(c, 0, 0, 17, 17, '#fff', 4.5); rr(c, -25, -13, 13, 26, 5, '#e5383b', 4.5); for (const i of [-1, 1]) line(c, [0, i * 5, 8, i * 6], '#c9bcd8', 3); c.restore(); }
    c.save(); c.translate(0, R + 10); poly(c, [[0, 0], [-32, -17], [-32, 17]], '#e5383b', 5); poly(c, [[0, 0], [32, -17], [32, 17]], '#e5383b', 5); blob(c, 0, 0, 10, 11, '#ffd23e', 4.5); c.restore();
    // top hat
    c.save(); c.translate(-18, -R + 4 - hu * 20); c.rotate(-0.17 + sin(t * 1.6) * 0.03 - hu * 0.2); rr(c, -33, -62, 66, 62, 6, '#4a2a80', 5.5); rr(c, 14, -58, 16, 54, 4, '#351c62', 0); c.fillStyle = '#ff4fa0'; c.fillRect(-30, -18, 60, 13); line(c, [-22, -52, -22, -28], '#a98ae0', 6); blob(c, 0, 0, 54, 11, '#4a2a80', 5.5); blob(c, -4, -2, 38, 4, '#6a44b0', 0); c.restore();
    if (b.hp < 0.66) bandage(c, -62, 40, 0.7, 1.1); if (b.hp < 0.33) bandage(c, 54, 52, -0.7, 1.1); c.restore();
  });
})();
