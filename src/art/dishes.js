// Plated hero dishes: every recipe including its vessel. Owner: Agent 5.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, poly, shine, shade, rng } = A, D = A.dish;

  // ---------- primitives ----------
  /** Run fn in a local transform. */
  const at = (c, x, y, s, r, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s, s); fn(c); c.restore(); };
  /** Fat line with a plum outline. */
  const tube = (c, path, w, col, o) => {
    c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(c); c.strokeStyle = OUT; c.lineWidth = w + (o == null ? 5 : o); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  };
  const line = (c, path, w, col, a) => { c.save(); if (a != null) c.globalAlpha *= a; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(c); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); };
  const el = (c, x, y, rx, ry, col, a, rot) => { c.save(); if (a != null) c.globalAlpha *= a; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); c.restore(); };
  const clip = (c, path, fn) => { c.save(); c.beginPath(); path(c); c.clip(); fn(c); c.restore(); };
  const oval = (x, y, rx, ry) => (c) => c.ellipse(x, y, rx, ry, 0, 0, TAU);
  /** Wobbly closed blob around an ellipse. */
  const wob = (c, x, y, rx, ry, n, k, seed, col, lw) => {
    const r = rng(seed * 7919 + 13), p = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, m = 1 + (i % 2 ? k : -k) * (0.6 + r() * 0.8); p.push([x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]); }
    c.beginPath(); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n], o = p[i], m = [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2]; if (!i) { const z = p[n - 1]; c.moveTo((z[0] + o[0]) / 2, (z[1] + o[1]) / 2); } c.quadraticCurveTo(o[0], o[1], m[0], m[1]); }
    c.closePath(); ink(c, col, lw);
  };
  /** Seeded scatter inside an ellipse. */
  const scatter = (seed, n, x, y, rx, ry, fn) => { const r = rng(seed * 104729 + 7); r(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()); fn(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, r() * TAU, i, r); } };
  const star = (c, x, y, r, col, lw, n, k, rot) => { n = n || 5; const p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2 + (rot || 0), d = i % 2 ? r * (k || 0.48) : r; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } poly(c, p, col, lw); };
  const glint = (c, x, y, r) => star(c, x, y, r, '#fff', 0, 4, 0.2);
  const steam = (c, x, y, h, a) => [-13, 0, 13].forEach((dx, i) => line(c, (q) => { const t = y - (i === 1 ? 5 : 0); q.moveTo(x + dx, t); q.bezierCurveTo(x + dx - 7, t - h * 0.35, x + dx + 7, t - h * 0.6, x + dx, t - h); }, 3.6, '#fff', a == null ? 0.75 : a));

  // ---------- vessels ----------
  /** Flat 3/4 plate; food sits around y. */
  const plate = (c, y, rx, ry, col, rim, well) => {
    blob(c, 0, y + 5, rx, ry, shade(rim || col, -0.28), 4); blob(c, 0, y, rx, ry, col, 3.5);
    if (rim) line(c, oval(0, y, rx - 4.5, ry - 3.5), 3.5, rim);
    el(c, 0, y + 1, rx * 0.74, ry * 0.7, well || shade(col, -0.1)); line(c, (q) => q.ellipse(0, y, rx - 5, ry - 4, 0, 3.5, 4.5), 2.6, '#fff', 0.9);
  };
  const dinerPlate = (c, y, rx, ry) => { plate(c, y || 32, rx || 55, ry || 22, '#fdf6ee', '#e8384f', '#e9dde0'); };
  const basket = (c, col) => { // red diner basket with checked paper; call before food, then basketFront
    poly(c, [[-50, 10], [-30, -4], [0, 4], [28, -6], [50, 10], [42, 30], [-42, 30]], '#fff7ec', 3.5);
    for (let i = -4; i < 5; i++) el(c, i * 10.5, 7 + (i % 2 ? 3 : 0), 2.6, 2.6, '#f0526a');
  };
  const basketFront = (c, col) => {
    c.beginPath(); c.moveTo(-54, 14); c.lineTo(54, 14); c.lineTo(43, 48); c.quadraticCurveTo(0, 56, -43, 48); c.closePath(); ink(c, col || '#e8384f', 4);
    clip(c, (q) => { q.moveTo(-52, 14); q.lineTo(52, 14); q.lineTo(42, 47); q.quadraticCurveTo(0, 54, -42, 47); q.closePath(); }, () => {
      for (let i = -5; i <= 5; i++) rr(c, i * 10 - 2.6, 25, 5.2, 18, 2.6, shade(col || '#e8384f', -0.42), 0); c.fillStyle = 'rgba(43,16,48,.18)'; c.fillRect(-60, 41, 120, 14);
    });
    rr(c, -56, 10, 112, 10, 5, shade(col || '#e8384f', 0.16), 3.5); line(c, (q) => { q.moveTo(-48, 13.5); q.lineTo(-18, 13.5); }, 2.4, '#fff', 0.85);
  };
  /** Deep bowl. Rim ellipse centred (0,y). Contents are painted afterwards. */
  const bowl = (c, o) => {
    o = Object.assign({ y: 2, rx: 54, ry: 24, h: 46, col: '#e23b4e', liquid: '#e9a24a', rim: null, band: null }, o); const { y, rx, ry, h, col } = o;
    const body = (q) => { q.moveTo(-rx, y); q.bezierCurveTo(-rx + 2, y + h * 0.62, -rx * 0.55, y + h * 0.95, -rx * 0.42, y + h); q.quadraticCurveTo(0, y + h + 7, rx * 0.42, y + h); q.bezierCurveTo(rx * 0.55, y + h * 0.95, rx - 2, y + h * 0.62, rx, y); q.closePath(); };
    c.beginPath(); body(c); ink(c, col, 4);
    clip(c, body, () => {
      el(c, rx * 0.5, y + h * 0.75, rx * 0.75, h * 0.8, OUT, 0.17); if (o.band) o.band(c, y, rx, ry, h);
      line(c, (q) => { q.moveTo(-rx + 9, y + h * 0.4); q.quadraticCurveTo(-rx + 14, y + h * 0.62, -rx + 23, y + h * 0.78); }, 4.5, '#fff', 0.6);
    });
    blob(c, 0, y, rx, ry, o.rim || shade(col, 0.2), 3.5); line(c, (q) => q.ellipse(0, y, rx - 3, ry - 3, 0, 3.4, 4.6), 2.4, '#fff', 0.85);
    blob(c, 0, y + 1, rx - 6.5, ry - 5.5, o.liquid, 2.5); clip(c, oval(0, y + 1, rx - 7.5, ry - 6.5), () => el(c, 0, y - 7, rx, ry * 0.62, shade(o.liquid, 0.18), 0.6));
  };
  /** Ramen meander band for bowls. */
  const meander = (col) => (c, y, rx, ry, h) => { for (let i = -5; i <= 5; i++) at(c, i * 11.5, y + ry + 8 - Math.abs(i) * Math.abs(i) * 0.75, 1, -i * 0.07, () => line(c, (q) => { q.moveTo(-4.5, 4.5); q.lineTo(-4.5, -4); q.lineTo(4, -4); q.lineTo(4, 3); q.lineTo(-0.5, 3); q.lineTo(-0.5, 0); }, 2, col)); };
  const chopsticks = (c, x, y, r, col) => at(c, x, y, 1, r, () => { tube(c, (q) => { q.moveTo(-34, -3); q.lineTo(34, -1); }, 3.2, col || '#c8323c', 4); tube(c, (q) => { q.moveTo(-34, 4); q.lineTo(34, 2); }, 3.2, shade(col || '#c8323c', 0.12), 4); });
  const slab = (c, y, rx, ry) => { // marble board
    blob(c, 0, y + 6, rx, ry, '#a9a3b8', 4); blob(c, 0, y, rx, ry, '#f4f1f7', 3.5);
    clip(c, oval(0, y, rx - 2, ry - 2), () => [[-50, -6, -20, 8], [10, 12, 48, -4], [-30, 18, 0, 26], [20, -22, 50, -14]].forEach((v) => line(c, (q) => { q.moveTo(v[0], y + v[1]); q.quadraticCurveTo((v[0] + v[2]) / 2 + 4, y + v[1] - 4, v[2], y + v[3]); }, 1.8, '#b9b1cc')));
  };
  /** Hovering space dish with glow ring. */
  const spaceDish = (c, y, rx, ry, glow) => {
    y = y || 30; rx = rx || 55; ry = ry || 20; glow = glow || '#4df3ff';
    [[0.62, 22, 0.28], [0.4, 26.5, 0.5]].forEach((v) => el(c, 0, y + v[1], rx * v[0], 4, glow, v[2]));
    c.beginPath(); c.moveTo(-rx, y); c.quadraticCurveTo(-rx * 0.5, y + 22, 0, y + 22); c.quadraticCurveTo(rx * 0.5, y + 22, rx, y); c.closePath(); ink(c, '#6b62b8', 4);
    [-0.52, 0, 0.52].forEach((k) => el(c, rx * k, y + ry * 0.86 - Math.abs(k) * 5 + 1, 3.4, 2.4, glow));
    blob(c, 0, y, rx, ry, '#dfe3ff', 3.5); line(c, oval(0, y, rx - 5, ry - 4), 3, glow); el(c, 0, y + 1, rx * 0.78, ry * 0.68, '#aeb2e8'); line(c, (q) => q.ellipse(0, y, rx - 2, ry - 1.5, 0, 3.5, 4.5), 2, '#fff', 0.9);
  };
  // legendary: rays behind, gold vessels, glints in front
  const rays = (c, col, y) => {
    [[58.5, 47, 0, col], [50, 40, 0.5, '#fffbe0']].forEach((s) => { const n = 14, p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2, d = i % 2 ? s[1] * 0.72 : (i % 4 ? s[1] : s[0]); p.push([Math.cos(a) * d, (y || 0) * 0.3 + Math.sin(a) * d * 0.98]); } c.save(); c.globalAlpha *= 0.9; poly(c, p, s[3], 0); c.restore(); });
  };
  const GOLD = '#ffc531';
  const gems = (c, y, rx) => [-0.5, 0, 0.5].forEach((k, i) => at(c, rx * k, y - Math.abs(k) * 5, 1, 0, () => poly(c, [[-3.6, 0], [0, -3.8], [3.6, 0], [0, 3.8]], ['#ff3d7f', '#37e0ff', '#ff3d7f'][i], 2)));
  const glints = (c, list) => list.forEach((g) => glint(c, g[0], g[1], g[2] || 7));

  // ---------- food bits ----------
  const bunBottom = (c, y, w) => { rr(c, -w, y, w * 2, 12, [4, 4, 10, 10], '#e39a45', 3.8); line(c, (q) => { q.moveTo(-w + 5, y + 3.4); q.lineTo(w - 6, y + 3.4); }, 3, '#f9dba0'); };
  const bunTop = (c, y, w, h, col, seeds) => {
    col = col || '#eba04a'; const dome = (q) => { q.moveTo(-w, y); q.bezierCurveTo(-w - 2, y - h * 1.28, w + 2, y - h * 1.28, w, y); q.quadraticCurveTo(w, y + 5, w - 6, y + 5); q.lineTo(-w + 6, y + 5); q.quadraticCurveTo(-w, y + 5, -w, y); q.closePath(); };
    c.beginPath(); dome(c); ink(c, col, 4); clip(c, dome, () => { el(c, w * 0.35, y + 4, w, h * 0.5, '#b85f22', 0.45); el(c, -w * 0.35, y - h * 0.72, w * 0.5, h * 0.2, '#fff', 0.5, -0.2); });
    if (seeds !== false) [[-0.55, 0.42], [-0.2, 0.72], [0.18, 0.5], [0.5, 0.62], [0.68, 0.28], [-0.12, 0.3], [0.3, 0.8]].forEach((s, i) => el(c, w * s[0], y - h * s[1], 3, 1.9, '#fff3cf', 1, i * 0.8));
  };
  const patty = (c, y, w, h, col) => {
    col = col || '#7a3a20'; rr(c, -w, y, w * 2, h, h / 2, col, 3.8); clip(c, (q) => q.roundRect(-w + 1, y + 1, w * 2 - 2, h - 2, h / 2), () => { scatter(w + h | 0, 12, 0, y + h * 0.6, w, h * 0.4, (x, Y) => el(c, x, Y, 2.6, 1.7, shade(col, -0.35))); });
    line(c, (q) => { q.moveTo(-w + 8, y + 3.5); q.lineTo(w * 0.2, y + 3.5); }, 2.6, shade(col, 0.4), 0.9);
  };
  const cheeseDrape = (c, y, w, col, seed) => {
    const r = rng((seed || 3) * 99), n = 5, s = (w * 2) / n; c.beginPath(); c.moveTo(-w, y); for (let i = 0; i < n; i++) { const x = -w + i * s, d = 6 + (i % 2 ? 9 : 2) + r() * 3; c.bezierCurveTo(x + s * 0.1, y + d + 3, x + s * 0.8, y + d + 3, x + s, y + (i === n - 1 ? 0 : 4)); } c.lineTo(w - 2, y - 4); c.lineTo(-w + 2, y - 4); c.closePath(); ink(c, col || '#ffc22e', 3.4); line(c, (q) => { q.moveTo(-w + 7, y - 0.5); q.lineTo(w * 0.3, y - 0.5); }, 2.4, '#fff3b5');
  };
  const fries = (c, x, y, n, spread, len, seed) => { const r = rng(seed || 5); for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) - 0.5 : 0, l = len * (0.78 + r() * 0.35); at(c, x + k * spread, y + (i % 2) * 3, 1, k * 0.75 + (r() - 0.5) * 0.22, () => { rr(c, -4.2, -l, 8.4, l, 2, i % 3 ? '#ffc93c' : '#ffdb66', 3); line(c, (q) => { q.moveTo(-1.6, -l + 4); q.lineTo(-1.6, -4); }, 2, '#fff2ae'); }); } };
  const eggHalf = (c, x, y, s, r) => at(c, x, y, s, r, () => { blob(c, 0, 0, 12.5, 10, '#fff8ea', 3.2); line(c, (q) => q.ellipse(0, 0, 11, 8.5, 0, 0.3, 2.6), 2.2, '#d9a56a'); blob(c, 0.6, 0.4, 6.6, 5.4, '#ff9d1c', 0); el(c, 1.6, 1.6, 4, 3, '#f4780f'); shine(c, -2, -2.2, 2.2, 1.4, -0.4, 0.95); });
  const nori = (c, x, y, w, h, r) => at(c, x, y, 1, r, () => { rr(c, -w / 2, -h, w, h, 2, '#1f4a3a', 3.4); line(c, (q) => { q.moveTo(-w / 2 + 4, -h + 5); q.lineTo(-w / 2 + 4, -5); }, 2.4, '#4f9a75', 0.9); line(c, (q) => { for (let i = 1; i < 4; i++) { q.moveTo(-w / 2 + 8, (-h * i) / 4); q.lineTo(w / 2 - 4, (-h * i) / 4 - 2); } }, 1.2, '#39755a'); });
  const scallion = (c, x, y, s) => { blob(c, x, y, 3.8 * s, 2.9 * s, '#7ed348', 2); el(c, x, y, 1.6 * s, 1.1 * s, '#e9ffd0'); };
  const scallions = (c, seed, n, x, y, rx, ry, s) => scatter(seed, n, x, y, rx, ry, (X, Y) => scallion(c, X, Y, s || 1));
  /** Folded noodle mound with visible strands. */
  const noodles = (c, x, y, rx, ry, col, seed, w) => {
    col = col || '#ffe08a'; w = w || 4; wob(c, x, y, rx, ry, 12, 0.05, seed || 1, shade(col, -0.3), 3.6); const r = rng((seed || 1) * 31 + 5);
    clip(c, oval(x, y, rx + 0.5, ry + 0.5), () => { for (let k = 0; k < 3; k++) { const cx = x + (k - 1) * rx * 0.52, cy = y + (k === 1 ? -ry * 0.22 : ry * 0.2); for (let i = 5; i >= 1; i--) { const q = i / 5, a0 = r() * 1.2 - 0.6 + (k - 1) * 0.3; line(c, oval2(cx, cy, rx * 0.64 * q, ry * 0.86 * q, a0 * 0.3), w + 1.7, shade(col, -0.36)); line(c, oval2(cx, cy, rx * 0.64 * q, ry * 0.86 * q, a0 * 0.3), w, i % 2 ? col : shade(col, 0.24)); } } });
  };
  const oval2 = (x, y, rx, ry, rot) => (c) => { c.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
  const leaf = (c, x, y, s, r, col) => at(c, x, y, s, r, () => { col = col || '#3fae3c'; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(-3, -9.5, 11, 0); c.quadraticCurveTo(-3, 9.5, -11, 0); c.closePath(); ink(c, col, 3); line(c, (q) => { q.moveTo(-8, 0); q.lineTo(7, 0); }, 1.7, shade(col, 0.5)); });
  const avocado = (c, x, y, s, r, n) => at(c, x, y, s, r, () => { for (let i = 0; i < (n || 4); i++) at(c, i * 6.5, i * 1.2, 1, 0.12 * i, () => { tube(c, (q) => q.arc(-4, 0, 11, -1.15, 1.15), 6, '#c9e86a', 5); line(c, (q) => q.arc(-4, 0, 13.6, -1.1, 1.1), 2, '#4e9a35'); }); });
  const chiliRing = (c, x, y, s, r, col) => at(c, x, y, s, r, () => { blob(c, 0, 0, 4.8, 3.6, col || '#ee2f2b', 2.2); el(c, 0, 0, 2.2, 1.5, '#ffd9b0'); });
  const shrimp = (c, x, y, s, r, col) => at(c, x, y, s, r, () => { col = col || '#ff8a5c'; poly(c, [[9, 9], [20, 6], [19, 16], [9, 14]], '#f0533a', 3); tube(c, (q) => q.arc(0, 0, 10.5, 0.95, 5.2, false), 9.5, col, 6); line(c, (q) => { for (let i = 0; i < 4; i++) { const a = 1.5 + i * 0.82; q.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); q.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); } }, 2.1, '#ffe0cc'); line(c, (q) => q.arc(0, 0, 12.5, 3.4, 4.6), 2, '#fff', 0.8); });
  const ball = (c, x, y, r, col) => { blob(c, x, y, r, r * 0.94, col, 3.4); clip(c, oval(x, y, r - 1, r * 0.94 - 1), () => el(c, x + r * 0.3, y + r * 0.62, r * 0.95, r * 0.6, shade(col, -0.4), 0.55)); shine(c, x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.17, -0.5, 0.9); };
  // ---------- shared cooked components ----------
  /** Craggy fried chicken slab. */
  const crag = (c, x, y, rx, ry, seed, col) => { col = col || '#d97a22'; wob(c, x, y, rx, ry, 18, 0.07, seed, col, 3.8); clip(c, oval(x, y, rx - 1, ry - 1), () => { el(c, x + rx * 0.25, y + ry * 0.8, rx, ry * 0.6, shade(col, -0.4), 0.5); scatter(seed + 2, Math.round(rx * 0.6), x, y - 1, rx * 0.9, ry * 0.8, (X, Y, a, i) => el(c, X, Y, 3.2, 2, i % 2 ? shade(col, 0.42) : shade(col, -0.28), 0.95, a)); }); line(c, (q) => { q.moveTo(x - rx * 0.72, y - ry * 0.35); q.quadraticCurveTo(x - rx * 0.4, y - ry * 0.75, x, y - ry * 0.74); }, 2.8, '#fff1c2', 0.85); };
  const flame = (c, x, y, s, cols) => at(c, x, y, s, 0, () => { const f = (k, col, lw) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-11 * k, -1, -10 * k, -11 * k, -4 * k, -14 * k); c.quadraticCurveTo(-3 * k, -11 * k, -1 * k, -11 * k); c.quadraticCurveTo(-1 * k, -18 * k, 3 * k, -23 * k); c.bezierCurveTo(3 * k, -15 * k, 11 * k, -11 * k, 8 * k, -4 * k); c.quadraticCurveTo(6 * k, 0, 0, 0); c.closePath(); ink(c, col, lw); }; cols = cols || ['#ff5a1f', '#ffc928', '#fff3b0']; f(1, cols[0], 3); f(0.66, cols[1], 0); f(0.34, cols[2], 0); });
  const tomRound = (c, x, y, rx, ry) => { blob(c, x, y, rx, ry, '#ff4631', 2.8); el(c, x, y, rx * 0.74, ry * 0.72, '#e02a1c'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; el(c, x + Math.cos(a) * rx * 0.45, y + Math.sin(a) * ry * 0.45, rx * 0.16, ry * 0.15, '#ffe19a'); } line(c, (q) => q.ellipse(x, y, rx * 0.84, ry * 0.82, 0, 3.5, 4.7), 2, '#fff', 0.9); };
  const chashu = (c, x, y, s, r) => at(c, x, y, s, r, () => { blob(c, 0, 0, 14, 11, '#9c4d24', 3.2); blob(c, 0.4, 0.3, 10.8, 8, '#eeb08c', 0); line(c, (q) => { q.moveTo(-6, 2); q.bezierCurveTo(-7, -7, 7, -7, 6, 1); q.bezierCurveTo(5, 6, -3, 5, -2, 0); q.quadraticCurveTo(0, -2, 2, 0); }, 2.6, '#a85a34'); line(c, (q) => q.ellipse(0, 0, 12, 9, 0, 3.5, 4.8), 2.2, '#ffd2a0', 0.95); });
  /** Straight tempura shrimp: body base at 0,0, tail pointing up (-y). */
  const tempura = (c, x, y, s, r) => at(c, x, y, s, r, () => {
    poly(c, [[0, -40], [-10, -54], [-2, -51], [0, -56], [3, -51], [11, -53]], '#ff6f4a', 3); const w = [[-7, 0], [-8, -8], [-10, -13], [-7, -18], [-9, -25], [-6, -30], [-6, -37], [0, -42], [6, -37], [6, -30], [9, -25], [7, -18], [10, -12], [8, -6], [7, 0]]; poly(c, w, '#f7bd4f', 3.4);
    line(c, (q) => { q.moveTo(-3.5, -33); q.lineTo(-4.5, -22); q.moveTo(-5, -16); q.lineTo(-4, -8); }, 2.8, '#fff0b8'); [[3, -30], [3, -20], [-1, -14], [4, -9], [0, -25]].forEach((p) => el(c, p[0], p[1], 2, 1.6, '#d98a25'));
  });
  const porkBits = (c, seed, n, x, y, rx, ry) => scatter(seed, n, x, y, rx, ry, (X, Y, a, i) => at(c, X, Y, 1, (a % 1.4) - 0.7, () => { rr(c, -7.5, -3.6, 15, 7.2, 2.4, i % 3 ? '#e2502a' : '#c43a22', 2.5); line(c, (q) => { q.moveTo(-4.5, -1.3); q.lineTo(3, -1.3); }, 1.8, '#ffa666'); if (i % 3 === 0) el(c, 5.4, 0, 1.6, 2.4, '#4a1a18'); }));
  const pastry = '#eda643';
  const berry = (c, x, y, s, r) => at(c, x, y, s, r, () => { const h = (k) => { c.beginPath(); c.moveTo(0, 11 * k); c.bezierCurveTo(-13 * k, 2 * k, -12 * k, -10 * k, -4.5 * k, -9.5 * k); c.quadraticCurveTo(-1 * k, -9 * k, 0, -6 * k); c.quadraticCurveTo(1 * k, -9 * k, 4.5 * k, -9.5 * k); c.bezierCurveTo(12 * k, -10 * k, 13 * k, 2 * k, 0, 11 * k); c.closePath(); }; h(1); ink(c, '#ff2f5e', 3); h(0.66); c.fillStyle = '#ffb0c0'; c.fill(); el(c, 0, 0, 2, 4, '#fff2ee'); line(c, (q) => q.arc(-3, -2, 6.4, 2.9, 4.3), 1.9, '#fff', 0.9); });
  const berryWhole = (c, x, y, s, r) => at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-14, 3, -12, -9, 0, -8); c.bezierCurveTo(12, -9, 14, 3, 0, 12); c.closePath(); ink(c, '#ff2f5e', 3); [[-5, -1], [0, 3], [5, -1], [0, -4]].forEach((p) => el(c, p[0], p[1], 1.1, 1.6, '#ffe27a')); star(c, 0, -8, 6.5, '#4fc24a', 2, 5, 0.45, 0.3); });
  const scoop = (c, x, y, r, col) => { wob(c, x, y + r * 0.62, r * 1.12, r * 0.38, 10, 0.1, 3, col, 3.4); c.beginPath(); c.arc(x, y, r, Math.PI * 0.93, Math.PI * 2.07); c.quadraticCurveTo(x + r * 0.5, y + r * 0.85, x, y + r * 0.8); c.quadraticCurveTo(x - r * 0.5, y + r * 0.85, x - r, y + r * 0.2); c.closePath(); ink(c, col, 3.4); el(c, x + r * 0.3, y + r * 0.35, r * 0.55, r * 0.32, shade(col, -0.2), 0.45); shine(c, x - r * 0.35, y - r * 0.42, r * 0.3, r * 0.17, -0.6, 0.95); };
  /** Piped meringue/cream kiss with toasted tip. base centre x,y */
  const kiss = (c, x, y, w, h, toast) => { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.15, y - h * 0.5, x - w * 0.25, y - h * 0.5, x + w * 0.1, y - h); c.bezierCurveTo(x + w * 0.3, y - h * 0.5, x + w * 1.15, y - h * 0.5, x + w, y); c.quadraticCurveTo(x, y + h * 0.18, x - w, y); c.closePath(); ink(c, '#fff8ee', 3.2); if (toast !== false) { c.beginPath(); c.moveTo(x + w * 0.1, y - h + 1.5); c.quadraticCurveTo(x - w * 0.1, y - h * 0.66, x - w * 0.34, y - h * 0.56); c.quadraticCurveTo(x + w * 0.1, y - h * 0.42, x + w * 0.5, y - h * 0.54); c.quadraticCurveTo(x + w * 0.2, y - h * 0.7, x + w * 0.1, y - h + 1.5); c.fillStyle = '#d98a35'; c.fill(); } el(c, x + w * 0.4, y - h * 0.18, w * 0.4, h * 0.13, '#e3cfe0', 0.8); line(c, (q) => { q.moveTo(x - w * 0.66, y - h * 0.18); q.quadraticCurveTo(x - w * 0.6, y - h * 0.36, x - w * 0.35, y - h * 0.42); }, 2, '#fff'); };
  /** Scarlet lobster claw, wrist at 0,0 pointing up. */
  const claw = (c, x, y, s, r) => at(c, x, y, s, r, () => {
    tube(c, (q) => { q.moveTo(0, 3); q.lineTo(0, -7); }, 9, '#e8301f', 6); line(c, (q) => { q.moveTo(-3.5, -2); q.lineTo(3.5, -2); }, 2, '#8e1418');
    c.beginPath(); c.moveTo(-5, -7); c.bezierCurveTo(-24, -12, -25, -36, -8, -47); c.quadraticCurveTo(-1, -50, 1, -46); c.bezierCurveTo(-5, -40, -6, -33, -2, -25); c.quadraticCurveTo(1, -20, 5, -24); c.bezierCurveTo(9, -29, 10, -34, 8, -41); c.bezierCurveTo(10, -44, 14, -42, 16, -38); c.bezierCurveTo(22, -26, 18, -11, 5, -7); c.closePath(); ink(c, '#ff4526', 3.8);
    el(c, 6, -13, 8, 4, '#b81d1c', 0.6, -0.5); line(c, (q) => { q.moveTo(-15, -19); q.quadraticCurveTo(-17, -32, -9, -40); }, 3.6, '#ffc9ae'); [[-7, -15], [1, -14], [12, -22]].forEach((p) => el(c, p[0], p[1], 1.7, 1.4, '#ffb08c'));
  });
  const mush = (c, x, y, s, r) => at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-11, -12, 11, -12, 10, 0); c.quadraticCurveTo(7, 3, 3.5, 1.5); c.lineTo(4, 8); c.quadraticCurveTo(0, 10, -4, 8); c.lineTo(-3.5, 1.5); c.quadraticCurveTo(-7, 3, -10, 0); c.closePath(); ink(c, '#a3622f', 3); line(c, (q) => { q.moveTo(-6, -3); q.quadraticCurveTo(-3, -7, 2, -7); }, 2.2, '#f0bd72'); el(c, 0, 4, 2, 3, '#d69a5a'); });
  /** Vertical cheese/sauce curtain between x0..x1 with uneven drips. */
  const drips = (c, x0, x1, y, list, col, lw, hi) => { const n = list.length, s = (x1 - x0) / n; c.beginPath(); c.moveTo(x0, y); list.forEach((d, i) => { const x = x0 + i * s; c.bezierCurveTo(x - 0.5, y + d * 1.25, x + s + 0.5, y + d * 1.25, x + s, y + (i === n - 1 ? 0 : 3)); }); c.quadraticCurveTo((x0 + x1) / 2, y - 7, x0, y); c.closePath(); ink(c, col, lw == null ? 3.2 : lw); if (hi) line(c, (q) => { q.moveTo(x0 + 5, y); q.quadraticCurveTo((x0 * 2 + x1) / 3, y - 3.5, (x0 + x1) / 2, y - 3.5); }, 2.6, hi, 0.95); };
  const board = (c, y, rx, ry, col) => { blob(c, 0, y + 5, rx, ry, shade(col, -0.35), 4); blob(c, 0, y, rx, ry, col, 3.5); clip(c, oval(0, y, rx - 2, ry - 2), () => line(c, (q) => { for (let i = -2; i < 3; i++) { q.moveTo(-60, y + i * 9 + 3); q.quadraticCurveTo(0, y + i * 9 - 5, 60, y + i * 9 + 3); } }, 1.8, shade(col, -0.22))); };
  const slate = (c, x, y, w, h, col, rim) => { rr(c, x, y + 5, w, h, 7, shade(col, -0.4), 4); rr(c, x, y, w, h, 7, col, 3.5); if (rim) { c.beginPath(); c.roundRect(x + 4, y + 3.5, w - 8, h - 7, 5); c.strokeStyle = rim; c.lineWidth = 2.6; c.stroke(); } line(c, (q) => { q.moveTo(x + 9, y + 3); q.lineTo(x + w * 0.4, y + 3); }, 2, '#fff', 0.55); };

  // ---------- DINER ----------
  D.smash = (c) => {
    dinerPlate(c, 34); bunBottom(c, 24, 35);
    wob(c, 0, 18, 48, 10, 26, 0.1, 5, '#4a1f14', 3.8); clip(c, oval(0, 18, 47, 9), () => scatter(4, 26, 0, 20, 46, 8, (x, y) => el(c, x, y, 3, 1.8, '#7d3b20'))); line(c, (q) => { q.moveTo(-40, 14); q.quadraticCurveTo(-20, 9, 4, 10); }, 2.8, '#c9733a'); [[-36, 24], [30, 25], [8, 26]].forEach((p) => el(c, p[0], p[1], 3.4, 2, '#ffb55a'));
    bunTop(c, 9, 38, 41, '#f0a03c'); steam(c, 0, -31, 22, 0.6);
  };
  D.cheesefries = (c) => {
    fries(c, 0, 18, 9, 62, 56, 4); fries(c, 0, 20, 8, 66, 41, 9); fries(c, 0, 24, 7, 60, 28, 2);
    paperBoat(c); cheeseSlide(c);
  };
  const paperBoat = (c) => { basketFront(c, '#f23b4c'); clip(c, (q) => { q.moveTo(-52, 20); q.lineTo(52, 20); q.lineTo(42, 47); q.quadraticCurveTo(0, 54, -42, 47); q.closePath(); }, () => { for (let j = 0; j < 4; j++) for (let i = -6; i < 6; i++) { c.fillStyle = (i + j) % 2 ? '#fff7ee' : '#f23b4c'; c.fillRect(i * 9.5, 20 + j * 8.5, 9.5, 8.5); } el(c, 34, 42, 40, 20, OUT, 0.2); }); };
  const cheeseSlide = (c) => {
    c.beginPath(); c.moveTo(-25, -13); c.bezierCurveTo(-17, -33, 13, -36, 24, -16); c.bezierCurveTo(31, -4, 33, 16, 29, 25); c.bezierCurveTo(27, 31, 20, 30, 19, 23); c.bezierCurveTo(18, 11, 12, 8, 10, 17); c.bezierCurveTo(9, 34, 8, 42, 1, 42); c.bezierCurveTo(-7, 42, -7, 32, -8, 19); c.bezierCurveTo(-10, 8, -16, 10, -17, 19); c.bezierCurveTo(-18, 32, -29, 32, -30, 21); c.bezierCurveTo(-31, 8, -30, 0, -25, -13); c.closePath(); ink(c, '#ffb81f', 3.8);
    line(c, (q) => { q.moveTo(-22, -4); q.bezierCurveTo(-17, -20, -6, -24, 4, -24); }, 4.5, '#fff0a8'); line(c, (q) => { q.moveTo(-25, 10); q.lineTo(-25, 19); q.moveTo(-3, 18); q.lineTo(-2, 30); q.moveTo(23, 8); q.lineTo(24, 17); }, 3, '#ffe27a');
  };
  D.lucy = (c) => {
    plate(c, 34, 56, 22, '#22b8b0', '#c8fff2', '#17928f');
    bunTop(c, -5, 44, 43, '#f0a03c'); rr(c, -42, -4, 84, 7, 3, '#ffe3ad', 3);
    rr(c, -45, 2, 90, 23, 11, '#6b3018', 4); clip(c, (q) => q.roundRect(-44, 3, 88, 21, 10), () => scatter(3, 30, 0, 15, 44, 12, (x, y, a, i) => el(c, x, y, 2.8, 2, i % 2 ? '#8f4a28' : '#4d1f12'))); line(c, (q) => { q.moveTo(-36, 6.5); q.lineTo(-12, 6.5); }, 2.6, '#c07a48');
    rr(c, -39, 25, 78, 11, [3, 3, 9, 9], '#e39a45', 3.8); line(c, (q) => { q.moveTo(-34, 28); q.lineTo(34, 28); }, 3, '#ffe3ad');
    c.beginPath(); c.moveTo(-24, 13); c.bezierCurveTo(-20, 3, 20, 3, 24, 13); c.bezierCurveTo(23, 20, 18, 22, 17, 30); c.bezierCurveTo(18, 38, 36, 38, 35, 45); c.bezierCurveTo(30, 54, -30, 54, -35, 45); c.bezierCurveTo(-36, 38, -18, 39, -16, 30); c.bezierCurveTo(-16, 22, -23, 20, -24, 13); c.closePath(); ink(c, '#ffc41f', 3.8);
    el(c, 0, 13, 15, 4.5, '#ff9d14'); line(c, (q) => { q.moveTo(-9, 21); q.bezierCurveTo(-8, 34, -16, 40, -25, 44); }, 4, '#fff2a0'); el(c, 14, 46, 8, 2.4, '#fff2a0');
  };
  D.hotchicken = (c) => {
    plate(c, 36, 56, 20, '#39304f', '#ff5a3c', '#251c38'); bunBottom(c, 26, 30);
    crag(c, 0, 13, 55, 17, 8, '#e2491d'); bunTop(c, -2, 29, 31, '#f0a03c');
    [[-40, 4, -0.2], [-24, 15, 0.3], [38, 5, 0.2], [22, 17, -0.2], [0, 20, 0]].forEach((p) => chiliRing(c, p[0], p[1], 1.5, p[2]));
    tube(c, (q) => { q.moveTo(2, -28); q.lineTo(2, -39); }, 2.6, '#f2d39a', 3.4); flame(c, 2, -35, 0.98);
  };
  D.horseshoe = (c) => {
    blob(c, 0, 25, 58, 33, '#7d86a3', 4); blob(c, 0, 20, 58, 33, '#cfd6ea', 3.5); line(c, oval(0, 20, 53, 28.5), 2.5, '#fff'); el(c, 0, 21, 47, 24, '#a9b2cc');
    const n = 17; for (let i = 0; i < n; i++) { const k = i % 2 ? n - 1 - (i >> 1) : i >> 1, t = Math.PI * (-0.28 + (k / (n - 1)) * 1.56); at(c, -Math.cos(t) * 42, 12 - Math.sin(t) * 24, 1, -Math.cos(t) * 1.1 + (i % 3) * 0.22 - 0.2, () => { rr(c, -4.6, -15, 9.2, 27, 2, i % 3 ? '#ffc42e' : '#ffdd6b', 3); line(c, (q) => { q.moveTo(-1.6, -11); q.lineTo(-1.6, 6); }, 2, '#fff2ae'); }); }
    blob(c, 0, 29, 33, 18, '#e39a45', 3.8); blob(c, 0, 25, 31.5, 16, '#ffe3ad', 2.6); blob(c, 0, 20, 27, 15, '#4a1f14', 3.5); blob(c, 0, 15, 27, 14, '#7a3a20', 3.2); scatter(8, 14, 0, 15, 24, 11, (x, y) => el(c, x, y, 2.6, 1.7, '#4a1f14')); line(c, (q) => q.ellipse(0, 15, 23, 10.5, 0, 3.4, 4.2), 2.4, '#c9733a');
    c.beginPath(); c.moveTo(-15, 8); c.bezierCurveTo(-9, 0, 12, 0, 16, 8); c.bezierCurveTo(21, 13, 24, 25, 19, 28); c.bezierCurveTo(13, 30, 14, 20, 9, 20); c.bezierCurveTo(4, 20, 8, 45, 0, 46); c.bezierCurveTo(-8, 46, -3, 22, -8, 21); c.bezierCurveTo(-13, 20, -12, 33, -18, 32); c.bezierCurveTo(-24, 29, -20, 14, -15, 8); c.closePath(); ink(c, '#ff9a1a', 3.6); line(c, (q) => { q.moveTo(-10, 10); q.quadraticCurveTo(-3, 5, 6, 6); }, 4, '#ffe08a'); line(c, (q) => { q.moveTo(0, 27); q.lineTo(0, 37); }, 2.6, '#ffe08a');
  };
  D.skyscraper = (c) => {
    rays(c, '#ffd23e', 0);
    poly(c, [[-8, 44], [8, 44], [12, 55], [-12, 55]], '#d7dcef', 3.5); blob(c, 0, 55, 19, 3.4, GOLD, 3); blob(c, 0, 43, 45, 7.5, GOLD, 3.8); blob(c, 0, 40.5, 45, 6.5, '#eef1ff', 3); line(c, (q) => q.ellipse(0, 40.5, 40, 4, 0, 2.9, 4.2), 2.2, '#fff');
    at(c, -2, 38, 1, 0.055, () => {
      bunBottom(c, -11, 31); patty(c, -30, 35, 20, '#5e2a18'); at(c, 0, -29, [1, 0.72], 0, () => cheeseDrape(c, 0, 34, '#ffc928', 3)); crag(c, 0, -41, 38, 11, 6, '#d97a22');
      wob(c, 0, -54, 38, 7.5, 16, 0.06, 3, '#fffaf0', 3.4); c.beginPath(); c.moveTo(-10, -57); c.bezierCurveTo(2, -62, 18, -60, 21, -55); c.bezierCurveTo(22, -46, 20, -30, 15.5, -30); c.bezierCurveTo(10, -30, 12, -44, 8, -47); c.bezierCurveTo(2, -49, -11, -50, -10, -57); c.closePath(); ink(c, '#ff9d1c', 2.8); line(c, (q) => { q.moveTo(15.5, -52); q.lineTo(16, -39); }, 2.6, '#ffe08a');
      bunTop(c, -61, 31, 25, '#f0a03c');
    });
    tube(c, (q) => { q.moveTo(3, -43); q.lineTo(4, -56); }, 2, '#fff', 3); poly(c, [[4, -57], [31, -51], [5, -43]], '#f2263c', 2.8); c.fillStyle = '#fff'; c.font = '900 7.5px sans-serif'; c.textAlign = 'center'; c.fillText('MAX', 13.5, -48);
    glints(c, [[-48, -32, 9], [49, -14, 8], [-51, 20, 6], [50, 26, 6]]);
  };
  // ---------- NEON ----------
  D.onigiri = (c) => {
    slate(c, -52, 26, 104, 22, '#2e2740', '#ff4fb0');
    c.beginPath(); c.moveTo(-9, -46); c.quadraticCurveTo(0, -55, 9, -46); c.quadraticCurveTo(34, -10, 45, 22); c.quadraticCurveTo(48, 37, 34, 38); c.lineTo(-34, 38); c.quadraticCurveTo(-48, 37, -45, 22); c.quadraticCurveTo(-34, -10, -9, -46); c.closePath(); ink(c, '#fffdf6', 4.2);
    el(c, 24, 28, 14, 7, '#d9d3e2', 0.8, -0.2); [[-8, -32], [6, -38], [10, -20], [-16, -12], [0, -14], [20, -2], [-26, 6], [-6, -24], [28, 14], [-34, 22], [14, -8], [-12, 0], [34, 28], [-28, 30]].forEach((p, i) => el(c, p[0], p[1], 3.6, 2, '#d8d2de', 1, i * 1.3));
    rr(c, -17, 8, 34, 35, 2, '#1f5a45', 3.8); line(c, (q) => { q.moveTo(-11, 14); q.lineTo(-11, 34); }, 3.2, '#5fb592'); line(c, (q) => { q.moveTo(-4, 18); q.lineTo(11, 16); q.moveTo(-4, 27); q.lineTo(11, 25); q.moveTo(-4, 36); q.lineTo(11, 34); }, 1.6, '#3b8468'); steam(c, 41, -18, 24, 0.75);
  };
  D.soba = (c) => {
    rr(c, -56, 0, 112, 46, 5, '#8e1526', 4); rr(c, -56, -6, 112, 46, 5, '#d9263c', 3.5); rr(c, -49, 0, 98, 34, 2, '#d9b25c', 3); line(c, (q) => { for (let i = 1; i < 7; i++) { q.moveTo(-47, i * 4.9); q.lineTo(47, i * 4.9); } }, 1.7, '#9c7430'); line(c, (q) => { q.moveTo(-50, -3); q.lineTo(-10, -3); }, 2.2, '#ff9aa0');
    noodles(c, -8, 9, 39, 20, '#ffe08a', 3, 4.2);
    const r = rng(77); for (let i = 0; i < 17; i++) { const x = -8 + (r() - 0.5) * 34, y = -9 + (r() - 0.5) * 13 + Math.abs(x + 8) * 0.25; at(c, x, y, 1, (r() - 0.5) * 2.4, () => { rr(c, -8.5, -2.3, 17, 4.6, 1.5, i % 3 ? '#1f5a45' : '#2f7a5e', 2.2); }); }
    c.beginPath(); c.moveTo(22, 26); c.lineTo(26, 47); c.quadraticCurveTo(38, 53, 50, 47); c.lineTo(54, 26); c.closePath(); ink(c, '#2e2740', 3.8); blob(c, 38, 26, 16, 7, '#4d4468', 3.2); el(c, 38, 27, 11.5, 4.4, '#8a3d1c'); scallion(c, 35, 27, 0.9); scallion(c, 42, 26.5, 0.8); line(c, (q) => { q.moveTo(28, 34); q.lineTo(30, 44); }, 2.6, '#fff', 0.6);
  };
  D.tonkotsu = (c) => {
    bowl(c, { y: -2, rx: 55, ry: 27, h: 48, col: '#e5283c', rim: '#ff6a66', liquid: '#f8ead0', band: meander('#fff') });
    noodles(c, 0, 4, 22, 13, '#ffdc78', 4, 3.8); chashu(c, -30, -8, 1.08, -0.2); chashu(c, -24, 8, 1.12, 0.15); eggHalf(c, 27, -9, 1.06, 0.2); eggHalf(c, 27, 9, 1.1, -0.15); scallions(c, 4, 8, 1, 2, 15, 9, 1);
    at(c, 4, -25, 1, 0, () => chopsticks(c, 12, 0, -0.22, '#3b2a5a')); steam(c, -16, -30, 25, 0.8);
  };
  D.tempuraudon = (c) => {
    bowl(c, { y: 5, rx: 54, ry: 24, h: 43, col: '#2743b8', rim: '#5f86f2', liquid: '#e8952e', band: (q, y, rx, ry) => { for (let i = -4; i <= 4; i++) line(q, (p) => { const Y = y + ry + 15 - i * i * 0.9; p.arc(i * 13, Y, 7, Math.PI, TAU); p.moveTo(i * 13 - 3.4, Y); p.arc(i * 13, Y, 3.4, Math.PI, TAU); }, 1.8, '#a9c4ff'); } });
    nori(c, 0, -2, 38, 46, 0); noodles(c, 0, 12, 41, 14, '#fff0c4', 6, 6); tempura(c, -31, 18, [0.92, 1.42], 0.87); tempura(c, 31, 18, [0.92, 1.42], -0.87); scallions(c, 9, 7, 0, 23, 22, 3, 1.1);
  };
  D.dragonroll = (c) => {
    slate(c, -57, 31, 114, 18, '#2e2740', '#37e7ff');
    const P = [[46, 8], [44, 24], [30, 34], [13, 32], [1, 20], [-8, 6], [-21, -5]];
    P.forEach((p, i) => at(c, p[0], p[1], 0.72 + i * 0.05, 0, () => { blob(c, 0, 4, 15, 12.5, '#1f5a45', 3.6); blob(c, 0, 4, 11.3, 8.8, '#fffaf0', 0); blob(c, 0, 5.4, 4.8, 3.6, '#ff8a5c', 0); c.beginPath(); c.moveTo(-15.5, 1); c.bezierCurveTo(-16, -18, 16, -18, 15.5, 1); c.quadraticCurveTo(8, -5, 0, -2); c.quadraticCurveTo(-8, -5, -15.5, 1); c.closePath(); ink(c, i % 2 ? '#8fd13e' : '#c4ec62', 3.2); line(c, (q) => { q.moveTo(-9, -6); q.quadraticCurveTo(-3, -11, 5, -10); }, 2.4, '#f4ffc4'); }));
    tempura(c, -27, -14, 0.7, -0.5); tempura(c, -18, -15, 0.7, 0.35);
    at(c, -34, -7, 1, 0, () => { c.beginPath(); c.moveTo(16, -14); c.bezierCurveTo(4, -24, -10, -16, -13, -6); c.bezierCurveTo(-23, -4, -24, 8, -14, 10); c.bezierCurveTo(-2, 14, 14, 14, 18, 4); c.closePath(); ink(c, '#f7bd4f', 3.8); c.beginPath(); c.moveTo(16, -13); c.bezierCurveTo(4, -23, -8, -15, -11, -7); c.quadraticCurveTo(4, -7, 17, 1); c.closePath(); ink(c, '#8fd13e', 3); [[-5, -9], [7, -8]].forEach((p) => { blob(c, p[0], p[1], 5.2, 5.4, '#fff', 2.4); el(c, p[0] - 1, p[1] + 0.6, 2.4, 3.2, OUT); }); el(c, -17, 1, 1.6, 1.3, OUT); line(c, (q) => { q.moveTo(-15, 7); q.quadraticCurveTo(-4, 9, 4, 4); }, 2.4, OUT); tube(c, (q) => { q.moveTo(-14, 10); q.quadraticCurveTo(-17, 17, -14, 21); }, 2.2, '#ff4f5e', 3); });
  };
  D.dragonramen = (c) => {
    rays(c, '#ff7ae0', 0); nori(c, -20, 2, 27, 50, -0.42); nori(c, 20, 2, 27, 50, 0.42); nori(c, 0, 0, 29, 54, 0);
    bowl(c, { y: 6, rx: 56, ry: 22, h: 43, col: '#251c38', rim: '#37e7ff', liquid: '#a65bd0', band: (q, y, rx, ry) => { line(q, (p) => p.ellipse(0, y + 5, rx - 1, ry + 3, 0, 0.1, Math.PI - 0.1), 4, '#ff3fb4'); line(q, (p) => p.ellipse(0, y + 5, rx - 1, ry + 3, 0, 0.3, Math.PI - 0.3), 1.6, '#ffc6ee'); gems(q, y + ry + 12, rx); } });
    tempura(c, -24, 0, 0.98, -0.5); tempura(c, 24, 0, 0.98, 0.5); noodles(c, 0, 1, 36, 20, '#ffdc78', 9, 4.4);
    eggHalf(c, -15, -3, 1.05, 0.15); eggHalf(c, 15, -3, 1.05, -0.15); chashu(c, -9, 14, 0.86, 0.1); chashu(c, 9, 14, 0.86, -0.1); scallions(c, 3, 5, 0, -13, 9, 3, 0.9);
    glints(c, [[-50, -28, 9], [50, -30, 8], [-47, 33, 6], [44, 38, 6]]);
  };

  // ---------- INFERNO ----------
  D.guac = (c) => {
    const chip = (x, y, r) => at(c, x, y, 1, r, () => { poly(c, [[-13, 10], [0, -23], [13, 10]], '#f79a2b', 3.4); line(c, (q) => { q.moveTo(-6, 1); q.lineTo(0, -14); }, 2.4, '#ffdc86'); el(c, 3, 0, 2.4, 1.7, '#c9641a'); el(c, 1, -8, 1.6, 1.2, '#fff6d6'); });
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI; chip(Math.cos(a) * 34, 8 + Math.sin(a) * 33, a + Math.PI / 2); }
    bowl(c, { y: 14, rx: 51, ry: 20, h: 36, col: '#5a5068', rim: '#8a7f9c', liquid: '#5c9a26', band: (q) => scatter(6, 18, 0, 40, 44, 13, (x, y) => el(q, x, y, 2.4, 1.8, '#3b3148')) });
    c.beginPath(); c.moveTo(-42, 17); c.bezierCurveTo(-33, 4, -24, -14, -16, -25); c.quadraticCurveTo(-8, -31, 0, -28); c.quadraticCurveTo(10, -31, 17, -24); c.bezierCurveTo(24, -13, 34, 5, 42, 17); c.bezierCurveTo(24, 32, -24, 32, -42, 17); c.closePath(); ink(c, '#8fd13e', 4);
    scatter(12, 17, 3, 8, 27, 14, (x, y, a, i) => el(c, x, y, 4.4, 3, i % 2 ? '#c9ec72' : '#62a52b', 1, a)); blob(c, 0, -23, 13, 5, '#3f7a1c', 3); line(c, (q) => { q.moveTo(-32, 10); q.quadraticCurveTo(-23, -6, -16, -16); }, 4, '#eaffac');
    c.beginPath(); c.moveTo(-10, -22); c.bezierCurveTo(-13, -35, 11, -35, 10, -22); c.bezierCurveTo(10, -12, 14, 0, 8, 2); c.bezierCurveTo(3, 3, 5, -12, 0, -13); c.bezierCurveTo(-4, -13, -2, 12, -8, 12); c.bezierCurveTo(-13, 11, -9, -12, -10, -22); c.closePath(); ink(c, '#d4f06a', 2.8); el(c, -1, -26, 5.4, 2.2, '#fbffd0');
  };
  D.elote = (c) => {
    plate(c, 26, 57, 27, '#1fb5ad', '#ffd24a', '#148a88');
    at(c, 0, 4, 1, -0.5, () => {
      [[-0.45, '#d8b45c'], [0.45, '#d8b45c'], [0, '#f0d688']].forEach((h) => at(c, -34, 0, 1, h[0], () => { c.beginPath(); c.moveTo(4, -9); c.quadraticCurveTo(-16, -15, -26, -4); c.quadraticCurveTo(-22, 2, -25, 8); c.quadraticCurveTo(-8, 13, 4, 8); c.closePath(); ink(c, h[1], 3.4); line(c, (q) => { q.moveTo(0, -2); q.lineTo(-19, 0); }, 2, '#a97a2e'); }));
      const cob = (q) => { q.moveTo(-36, -13); q.bezierCurveTo(-10, -21, 30, -20, 50, -8); q.quadraticCurveTo(58, 0, 50, 8); q.bezierCurveTo(30, 20, -10, 21, -36, 13); q.quadraticCurveTo(-41, 0, -36, -13); q.closePath(); };
      c.beginPath(); cob(c); ink(c, '#b36a10', 4.2); clip(c, cob, () => { for (let j = -2; j <= 2; j++) for (let i = 0; i < 13; i++) { const x = -34 + i * 7.6 + (j & 1) * 3.6, y = j * 7.4; rr(c, x - 3.2, y - 3.2, 6.6, 6.6, 2.6, (i * 7 + j * 5 + 20) % 9 === 0 ? '#5a2a12' : (i + j) % 3 ? '#ffc81c' : '#f5a313', 0); el(c, x - 1, y - 1.3, 1.5, 1, '#fff2a0'); } });
      wob(c, 10, -8, 37, 11.5, 15, 0.12, 5, '#fff3cf', 3.4); scatter(5, 16, 10, -9, 33, 8, (x, y, a, i) => el(c, x, y, 3, 2.2, i % 2 ? '#ffffff' : '#f3d58a', 1, a)); scatter(15, 20, 8, -5, 36, 13, (x, y) => el(c, x, y, 1.7, 1.4, '#ee2f2b')); [[-24, 4], [-8, 8], [16, 7], [34, 6], [44, 0]].forEach((p) => wob(c, p[0], p[1], 4.2, 3.6, 7, 0.1, 3, '#fffaf0', 2.2));
    });
  };
  const uTaco = (c, x, y, s, r) => at(c, x, y, s, r, () => {
    at(c, 3, -5, 1, 0.05, () => { c.beginPath(); shell(c, 35, 29); ink(c, '#f0cf8a', 3.8); });
    const chunk = (X, Y, a, k) => at(c, X, Y, k, a, () => { c.beginPath(); c.moveTo(-9, 8); c.lineTo(-6, -12); c.quadraticCurveTo(1, -17, 8, -12); c.lineTo(9, 8); c.closePath(); ink(c, '#ffdf24', 3.2); c.beginPath(); c.moveTo(-6, -11); c.quadraticCurveTo(1, -17, 8, -11); c.lineTo(7.6, -8); c.quadraticCurveTo(1, -12.5, -5.6, -8); c.closePath(); ink(c, '#b8651a', 1.8); line(c, (q) => { q.moveTo(-3, -5); q.lineTo(-4, 4); }, 2.6, '#fffab8'); });
    arc(10, 30, 24, (X, Y, a, i) => { if (i !== 3 && i !== 6) at(c, X, Y, 1, a + ((i % 3) - 1) * 0.5, () => { rr(c, -8, -6, 16, 12, 3.6, i % 3 ? '#f0562c' : '#c93a22', 3); line(c, (q) => { q.moveTo(-4, -2.6); q.lineTo(3, -2.6); }, 2.4, '#ffab70'); }); });
    chunk(-10, -22, -0.3, 1.1); chunk(13, -21, 0.35, 1.1);
    arc(9, 25, 17, (X, Y, a, i) => at(c, X, Y, 1, a + (((i * 2) % 3) - 1) * 0.5, () => { rr(c, -7, -5, 14, 10, 3.4, i % 4 ? '#f0562c' : '#c93a22', 2.8); line(c, (q) => { q.moveTo(-3.5, -2); q.lineTo(3, -2); }, 2.2, '#ffab70'); }));
    c.beginPath(); shell(c, 33, 10); ink(c, '#fdebbb', 4); clip(c, (q) => shell(q, 32, 9), () => { [[-17, 5, 4, 2.4], [4, -1, 4.4, 2.4], [19, 7, 3.6, 2.2], [-3, 10, 3.4, 2]].forEach((p) => el(c, p[0], p[1], p[2], p[3], '#d6a052')); line(c, (q) => { q.moveTo(-26, 8); q.quadraticCurveTo(-20, -4, -6, -6); }, 3.2, '#fff'); });
  });
  D.alpastor = (c) => { plate(c, 34, 57, 22, '#ff3f9a', '#ffd24a', '#cc2476'); uTaco(c, 22, 6, 0.96, 0.14); uTaco(c, -20, 25, 0.98, -0.1); };
  D.quesabirria = (c) => {
    plate(c, 33, 57, 23, '#ffd23e', '#fff3b0', '#e5a81c');
    const t = (x, y, r) => at(c, x, y, 1, r, () => {
      arc(10, 35, 27, (X, Y, a, i) => blob(c, X, Y, 6.4 + (i % 3), 5.4 + (i % 2) * 1.6, '#ff9a1a', 3.4)); arc(10, 34, 26, (X, Y, a, i) => { el(c, X, Y, 5.4 + (i % 3), 4.4 + (i % 2) * 1.6, i % 3 ? '#ffb02e' : '#ff9a1a'); });
      c.beginPath(); shell(c, 35, 25); ink(c, '#8e2a16', 3.6);
      arc(11, 31, 20, (X, Y, a, i) => at(c, X, Y, 1, a + (i % 3 - 1) * 0.45, () => { rr(c, -6, -4, 12, 8, 2.8, i % 2 ? '#6a2818' : '#7d3320', 2.6); line(c, (q) => { q.moveTo(-3, -1.4); q.lineTo(2, -1.4); }, 1.8, '#c9663a'); }));
      c.beginPath(); shell(c, 34, 15); ink(c, '#e0512a', 4); clip(c, (q) => shell(q, 33, 14), () => { [[-18, 4, 8, 4.5], [5, -4, 9, 4.5], [20, 6, 7, 4], [-2, 11, 8, 3]].forEach((p) => el(c, p[0], p[1], p[2], p[3], '#a82c18')); line(c, (q) => { q.moveTo(-27, 7); q.quadraticCurveTo(-21, -8, -4, -10); }, 3.6, '#ffb88a'); });
    });
    t(16, -14, 0.16); [[0, 0], [11, 1], [22, 0], [31, -1]].forEach((p, i) => tube(c, (q) => { q.moveTo(p[0], p[1] - 4); q.quadraticCurveTo(p[0] + 2, p[1] + 8, p[0] - 9 - i, p[1] + 12 + i * 3); }, 4 - (i % 2), '#ffc53a', 3.4)); t(-18, 26, -0.1);
    c.beginPath(); c.moveTo(23, 27); c.lineTo(26, 46); c.quadraticCurveTo(39, 52, 52, 46); c.lineTo(56, 27); c.closePath(); ink(c, '#fff3e0', 3.8); blob(c, 39.5, 27, 16.5, 7.6, '#fffaf0', 3.4); blob(c, 39.5, 28, 12.4, 5, '#a81b16', 2); el(c, 36, 27, 4, 1.4, '#ff8a5a'); line(c, (q) => { q.moveTo(28.5, 38); q.quadraticCurveTo(39, 43, 50, 38); }, 2.6, '#e0512a');
  };
  D.tlayuda = (c) => {
    board(c, 14, 58, 41, '#a8652f'); wob(c, 0, 7, 56, 42, 22, 0.018, 4, '#eeb04a', 4.2); for (let i = 0; i < 16; i++) { const a = i * 0.393 + (i % 3) * 0.09; el(c, Math.cos(a) * 50, 7 + Math.sin(a) * 36.5, 3.8, 2.4, i % 2 ? '#8a4a18' : '#5a2a12', 1, a + 1.57); } line(c, (q) => q.ellipse(0, 7, 52, 38.5, 0, 3.4, 4.6), 2.8, '#ffe6a3');
    wob(c, 0, 7, 44, 32, 16, 0.03, 8, '#5a2824', 3); const r = rng(51); for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 0.3 + r() * 0.72, x = Math.cos(a) * 38 * d, y = 7 + Math.sin(a) * 27 * d, b = r() * 3; line(c, (q) => { q.moveTo(x - Math.cos(b) * 8, y - Math.sin(b) * 5); q.quadraticCurveTo(x + 2, y + 3, x + Math.cos(b) * 8, y + Math.sin(b) * 5); }, 3.4, i % 3 ? '#fff0b4' : '#ffcf45'); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; at(c, Math.cos(a) * 35, 7 + Math.sin(a) * 25.5, 1, a + 1.57, () => { [-4, 4].forEach((y, j) => { rr(c, -10 + j * 3, y - 4, 19, 8, 3, j ? '#f0592e' : '#d23f22', 2.6); line(c, (q) => { q.moveTo(-5 + j * 3, y - 1.4); q.lineTo(3 + j * 3, y - 1.4); }, 2, '#ffb47a'); }); }); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; at(c, 0, 7, 1, 0, () => { c.scale(1, 0.78); c.rotate(a); c.beginPath(); c.moveTo(3, 2); c.bezierCurveTo(7, -17, 24, -19, 33, -5); c.bezierCurveTo(25, -5, 16, 1, 3, 2); c.closePath(); ink(c, '#c4ec62', 3); line(c, (q) => { q.moveTo(9, -9.5); q.quadraticCurveTo(19, -15.5, 29, -6.5); }, 3, '#4f9a2c'); }); }
  };
  D.molcajete = (c) => {
    rays(c, '#ff9a2e', -4); [[-46, 46, 0.85], [46, 46, 0.85], [-28, 54, 0.75], [28, 54, 0.75], [0, 56, 0.9]].forEach((f) => flame(c, f[0], f[1], f[2] * 1.25));
    [[-18, -6, -0.28], [0, -9, 0], [18, -6, 0.28]].forEach((p) => at(c, p[0], p[1], 1, p[2], () => { rr(c, -8, -32, 16, 44, 7, '#f6dc9a', 3.6); blob(c, 0, -30, 7.6, 4, '#ffefc0', 3); line(c, (q) => q.arc(0, -30, 2.4, 0, 4.4), 1.8, '#b98642'); line(c, (q) => { q.moveTo(-3.5, -22); q.lineTo(-3.5, -4); }, 2.4, '#fff', 0.8); el(c, 3, -14, 2, 2.6, '#c98d45'); }));
    [-1, 1].forEach((k) => at(c, k * 35, 0, [k, 1], 0, () => { c.beginPath(); c.moveTo(-8, 8); c.bezierCurveTo(8, 2, 13, -18, 8, -38); c.bezierCurveTo(24, -22, 24, 2, 8, 14); c.closePath(); ink(c, '#b31a26', 3.6); line(c, (q) => { q.moveTo(9, 3); q.quadraticCurveTo(16, -8, 14, -22); }, 2.6, '#ff8a70'); el(c, 11, -2, 2, 3, '#3a0f1a', 1, 0.4); el(c, 14, -14, 1.8, 2.6, '#3a0f1a'); }));
    [[-30, 50], [30, 50], [0, 54]].forEach((p) => rr(c, p[0] - 6, p[1] - 12, 12, 15, 5, '#2c2436', 3.4));
    bowl(c, { y: 8, rx: 51, ry: 19, h: 34, col: '#3d3349', rim: GOLD, liquid: '#ff9a1a', band: (q) => [[-34, 32, -24, 40, -28, 50], [-6, 30, 2, 38, -4, 48], [22, 32, 30, 36, 24, 46], [8, 38, 14, 42, 22, 40]].forEach((p) => { line(q, (z) => { z.moveTo(p[0], p[1]); z.lineTo(p[2], p[3]); z.lineTo(p[4], p[5]); }, 4.4, '#ff5a1f'); line(q, (z) => { z.moveTo(p[0], p[1]); z.lineTo(p[2], p[3]); z.lineTo(p[4], p[5]); }, 1.8, '#ffe27a'); }) });
    porkBits(c, 12, 15, -16, 5, 18, 8); avocado(c, 14, 4, 0.86, -0.12, 4); [[0, 15, 5], [-9, 18, 3], [12, 18, 3.6]].forEach((p) => { blob(c, p[0], p[1], p[2], p[2] * 0.75, '#ffc53a', 2.2); shine(c, p[0] - 1.2, p[1] - 1.2, 1.4, 0.9, 0, 0.95); });
    drips(c, -20, 12, 24, [10, 17, 8], '#ffb02a', 3, '#fff0a8'); glints(c, [[-52, -22, 8], [52, -24, 8], [1, -52, 6]]);
  };

  // ---------- VOLCANO ----------
  D.cacio = (c) => {
    const body = (q) => { q.moveTo(-54, 14); q.lineTo(-52, 37); q.bezierCurveTo(-42, 57, 42, 57, 52, 37); q.lineTo(54, 14); q.closePath(); };
    c.beginPath(); body(c); ink(c, '#c98a3a', 4); clip(c, body, () => { el(c, 34, 44, 34, 24, OUT, 0.18); for (let i = -5; i < 6; i++) for (let j = 0; j < 3; j++) el(c, i * 10 + (j % 2) * 5, 39 + j * 6 - i * i * 0.35, 1.5, 1.2, '#8c5a20'); line(c, (q) => { q.moveTo(-47, 28); q.lineTo(-44, 38); }, 4, '#f5cf86'); });
    blob(c, 0, 14, 54, 23, '#ffd65c', 3.8); line(c, (q) => q.ellipse(0, 14, 49, 19, 0, 3.3, 4.5), 3, '#fff4bd'); blob(c, 0, 16, 40, 15, '#d99a2c', 3);
    const L = [[0, 13, 38, 14], [2, 2, 32, 12.5], [-2, -9, 26, 10.5], [2, -20, 20, 8.6], [-1, -30, 14, 6.8], [3, -39, 8.6, 5]];
    L.forEach((l, i) => { blob(c, l[0], l[1], l[2], l[3], '#ffedb4', 3.8); clip(c, oval(l[0], l[1], l[2] - 1, l[3] - 1), () => { for (let k = -1; k < 4; k++) { line(c, (q) => q.ellipse(l[0] + 3, l[1] - 5 + k * 4.4, l[2] * 1.02, l[3] * 0.85, i % 2 ? -0.08 : 0.08, 0.1, Math.PI - 0.1), 1.8, '#c99a4c'); } line(c, (q) => q.ellipse(l[0], l[1] - 1, l[2] * 0.82, l[3] * 0.62, 0, 1.9, 3.5), 3, '#fffbe6'); }); });
    tube(c, (q) => { q.moveTo(1, -43); q.bezierCurveTo(0, -54, 14, -55, 14, -46); }, 3.8, '#f9e6b0', 4.4); const r = rng(40); L.forEach((l) => { for (let i = 0; i < 4; i++) poly(c, at3(l[0] + (r() - 0.5) * l[2] * 1.5, l[1] + (r() - 0.2) * l[3] * 0.8, 2 + r()), '#2b1a20', 0); });
  };
  const at3 = (x, y, s) => [[x - s, y], [x, y - s], [x + s, y + s * 0.2], [x, y + s]];
  D.focaccia = (c) => {
    rr(c, -57, 18, 114, 31, 11, '#7a4420', 4); rr(c, -57, 13, 114, 31, 11, '#b9713a', 3.5); line(c, (q) => { q.moveTo(-50, 37); q.quadraticCurveTo(0, 32, 50, 39); }, 2, '#8d5226');
    const top = (q) => { q.moveTo(-42, -30); q.quadraticCurveTo(0, -37, 22, -32); q.lineTo(26, -25); q.lineTo(34, -24); q.lineTo(35, -16); q.lineTo(45, -13); q.quadraticCurveTo(52, 6, 49, 17); q.quadraticCurveTo(0, 25, -49, 17); q.quadraticCurveTo(-53, -6, -42, -30); q.closePath(); };
    c.beginPath(); c.moveTo(-50, 6); c.lineTo(-49, 28); c.quadraticCurveTo(0, 38, 49, 28); c.lineTo(50, 4); c.closePath(); ink(c, '#b8681f', 4); line(c, (q) => { q.moveTo(-43, 26); q.quadraticCurveTo(0, 34, 43, 26); }, 3, '#f7d28a');
    c.beginPath(); top(c); ink(c, '#f5b54c', 4); clip(c, top, () => { el(c, 12, 18, 52, 10, '#cf7a24', 0.45); poly(c, [[22, -34], [26, -25], [34, -24], [35, -16], [47, -13], [46, -5], [31, -8], [27, -16], [18, -18], [14, -33]], '#fff0c4', 0); line(c, (q) => { q.moveTo(14, -31); q.lineTo(18, -18); q.lineTo(27, -16); q.lineTo(31, -8); q.lineTo(47, -5); }, 2, '#c87a24'); [[-40, -12], [-12, -23], [-14, 5], [22, 4], [42, 5], [-40, 13], [8, 15]].forEach((p) => { el(c, p[0], p[1], 5.4, 3.4, '#c06f1e'); el(c, p[0] + 0.6, p[1] + 1, 3.6, 1.9, '#ffea5a'); }); line(c, (q) => { q.moveTo(-44, -4); q.quadraticCurveTo(-43, -20, -38, -26); }, 3.2, '#ffefc0'); });
    [[-26, -16], [4, -14], [-28, 6], [2, 9], [33, 8]].forEach((p) => tomRound(c, p[0], p[1], 11.5, 8.2));
    steam(c, -8, -38, 18, 0.65);
  };
  D.arrabbiata = (c) => {
    [-1, 1].forEach((k) => { puff(c, [[k * 46, -20, 8], [k * 39, -24, 7], [k * 49, -28, 7], [k * 42, -32, 6]], '#ffffff', '#d9cfe6'); puff(c, [[k * 36, -43, 4.5], [k * 40, -46, 4]], '#ffffff', '#d9cfe6'); });
    bowl(c, { y: 6, rx: 55, ry: 24, h: 43, col: '#f1edf5', rim: '#fff', liquid: '#c4231b', band: (q) => [[-38, 30, -20, 48], [10, 36, 30, 50], [-6, 40, 4, 52]].forEach((p) => line(q, (z) => { z.moveTo(p[0], p[1]); z.quadraticCurveTo(p[0] + 12, p[1] + 2, p[2], p[3]); }, 2.2, '#b5aac6')) });
    noodles(c, 0, -1, 44, 25, '#ff8a3d', 5, 4.8);
    c.beginPath(); c.moveTo(-29, -13); c.bezierCurveTo(-20, -31, 20, -31, 29, -13); c.bezierCurveTo(37, -6, 37, 12, 30, 12); c.bezierCurveTo(24, 12, 25, 8, 18, 9); c.bezierCurveTo(8, 11, -8, 11, -18, 9); c.bezierCurveTo(-25, 8, -24, 12, -30, 12); c.bezierCurveTo(-37, 12, -37, -6, -29, -13); c.closePath(); ink(c, '#f5301f', 3.6); line(c, (q) => { q.moveTo(-15, -21); q.quadraticCurveTo(-3, -25, 10, -23.5); }, 3.4, '#ffc0aa');
    [-1, 1].forEach((k) => { chiliRing(c, k * 14, -1, 1.85, 0); c.beginPath(); c.moveTo(k * 29, -19); c.quadraticCurveTo(k * 15, -16, k * 3, -6); c.quadraticCurveTo(k * 4, -1, k * 8, -2.5); c.quadraticCurveTo(k * 18, -9, k * 29, -10); c.closePath(); ink(c, '#a80f18', 2.8); }); [[-24, 16], [25, 15], [4, 18]].forEach((p, i) => chiliRing(c, p[0], p[1], 1.05, i - 1));
  };
  D.parm = (c) => {
    plate(c, 28, 57, 28, '#fdf8ee', '#2f9e4c', '#e6dfe2'); wob(c, 0, 12, 50, 26, 26, 0.045, 5, '#a85a1c', 4); wob(c, 0, 7, 50, 25, 26, 0.05, 5, '#eba03a', 3.6); scatter(11, 44, 0, 7, 45, 21, (x, y, a, i) => el(c, x, y, 2.8, 1.8, i % 2 ? '#ffd07a' : '#b8681f', 1, a)); line(c, (q) => q.ellipse(0, 7, 45, 21, 0, 3.3, 4.1), 2.8, '#fff1c2', 0.9);
    c.beginPath(); c.moveTo(-28, -9); c.bezierCurveTo(-12, -24, 24, -20, 33, -6); c.bezierCurveTo(42, 6, 38, 22, 20, 24); c.bezierCurveTo(2, 28, -22, 26, -31, 16); c.bezierCurveTo(-39, 8, -36, -3, -28, -9); c.closePath(); ink(c, '#ee2d1d', 3.6); line(c, (q) => { q.moveTo(-30, 3); q.quadraticCurveTo(-28, 12, -19, 17); }, 3, '#ff9a80');
    c.beginPath(); c.moveTo(-17, -10); c.bezierCurveTo(-8, -20, 20, -18, 29, -7); c.bezierCurveTo(37, 2, 47, 14, 48, 26); c.bezierCurveTo(49, 38, 37, 38, 36, 29); c.bezierCurveTo(34, 23, 29, 25, 29, 33); c.bezierCurveTo(29, 47, 15, 47, 15, 34); c.bezierCurveTo(15, 20, 8, 15, 1, 15); c.bezierCurveTo(-11, 15, -20, 0, -17, -10); c.closePath(); ink(c, '#ffeaa4', 3.8);
    el(c, 12, 8, 16, 5, '#ffcf4a', 0.6, 0.4); line(c, (q) => { q.moveTo(-11, -7); q.quadraticCurveTo(0, -13.5, 13, -11); }, 4, '#fffdf0'); line(c, (q) => { q.moveTo(22, 30); q.lineTo(22, 37); q.moveTo(42, 24); q.lineTo(42, 30); }, 3, '#fffdf0'); [[-3, 1, 4.6], [13, -3, 3.8], [22, 8, 5], [8, 9, 3.2], [33, 16, 3.6]].forEach((p) => { el(c, p[0], p[1], p[2], p[2] * 0.65, '#d98a2c'); el(c, p[0] + 0.5, p[1] + 0.4, p[2] * 0.5, p[2] * 0.3, '#8f4a18'); }); steam(c, -2, -22, 24, 0.7);
  };
  const slice = (c) => { // wedge, tip at origin, crust along +x
    c.beginPath(); c.moveTo(0, 0); c.lineTo(34, -13); c.quadraticCurveTo(40, 2, 33, 16); c.closePath(); ink(c, '#ee2d1d', 3.4); tube(c, (q) => { q.moveTo(35, -13); q.quadraticCurveTo(41, 2, 34, 16); }, 8.5, '#f0ab48', 6); line(c, (q) => { q.moveTo(34, -12); q.quadraticCurveTo(39, 0, 36, 5); }, 2.4, '#ffe6ae'); el(c, 38, 7, 1.8, 2.6, '#8a4a18'); mozz(c, 20, 1, 9, 6.6, 0);
  };
  D.margherita = (c) => {
    board(c, 14, 57, 42, '#c98a4c');
    const X = -6, Y = 1, RX = 50, RY = 39, a0 = 0.16, a1 = 0.98; const sect = (q, rx, ry) => { q.moveTo(X, Y); q.ellipse(X, Y, rx, ry, 0, a1, a0 + TAU); q.closePath(); };
    c.beginPath(); sect(c, RX, RY); ink(c, '#f0ab48', 4.2); clip(c, (q) => sect(q, RX, RY), () => { for (let i = 0; i < 13; i++) { const a = a1 + 0.2 + i * 0.41; el(c, X + Math.cos(a) * (RX - 5), Y + Math.sin(a) * (RY - 5), 3.8, 2.4, i % 3 ? '#a85a1e' : '#4a2014', 1, a + 1.57); } line(c, (q) => q.ellipse(X, Y, RX - 4, RY - 4, 0, 3.4, 4.6), 3, '#ffedc0'); });
    c.beginPath(); sect(c, RX - 10.5, RY - 9.5); ink(c, '#ee2d1d', 3); clip(c, (q) => sect(q, RX - 11, RY - 10), () => scatter(6, 14, X, Y, 38, 28, (x, y) => el(c, x, y, 3.4, 2, '#ff7a55')));
    [[-28, -9, 10.5, 8], [-1, -17, 10.5, 7.4], [24, -9, 9.4, 7], [-25, 13, 9.6, 7.4], [0, 19, 9, 6]].forEach((m, i) => mozz(c, m[0], m[1], m[2], m[3], i % 3 - 1));
    [[-14, -11, 0.5], [12, -12, -0.7], [-11, 12, 0.9], [-9, 2, -0.3]].forEach((b) => leaf(c, b[0], b[1], 1.02, b[2], '#2fae4a'));
    [[24, 5, 37, 16], [16, 14, 25, 24]].forEach((p) => tube(c, (q) => { q.moveTo(p[0] - 8, p[1] - 5); q.quadraticCurveTo(p[0], p[1] + 8, p[2], p[3]); }, 2.8, '#fff3cf', 2.8)); at(c, 16, 14, [1, 0.94], 0.5, () => slice(c));
  };
  D.timpano = (c) => {
    rays(c, '#ffd23e', -4); poly(c, [[-10, 44], [10, 44], [16, 55], [-16, 55]], '#e79a1c', 3.5); blob(c, 0, 55, 23, 3.4, GOLD, 3); blob(c, 0, 43, 55, 10, '#e79a1c', 4); blob(c, 0, 39.5, 55, 9.5, GOLD, 3.4); line(c, (q) => q.ellipse(0, 39.5, 50, 6.6, 0, 2.8, 4.4), 2.6, '#fff6c0');
    const dr = (q) => { q.moveTo(-47, 35); q.bezierCurveTo(-45, 6, -38, -14, -27, -24); q.quadraticCurveTo(0, -31, 27, -24); q.bezierCurveTo(38, -14, 45, 6, 47, 35); q.quadraticCurveTo(0, 50, -47, 35); q.closePath(); };
    c.beginPath(); dr(c); ink(c, '#eda643', 4.2); clip(c, dr, () => { el(c, 42, 24, 12, 40, '#b8661c', 0.5); line(c, (q) => { [-38, -30, 36].forEach((x) => { q.moveTo(x * 0.6, -28); q.quadraticCurveTo(x * 0.95, 0, x * 1.05, 44); }); }, 2.4, '#c47722'); line(c, (q) => { q.moveTo(-42, 24); q.quadraticCurveTo(-39, 0, -29, -16); }, 3.6, '#ffedc0'); });
    const cut = (q) => { q.moveTo(-13, -22); q.lineTo(17, -22); q.lineTo(33, 38); q.quadraticCurveTo(2, 47, -27, 41); q.closePath(); };
    c.beginPath(); cut(c); ink(c, '#ffdc78', 4.4); clip(c, cut, () => {
      const band = (y, h, col) => { c.beginPath(); c.moveTo(-40, y); c.quadraticCurveTo(3, y + 5, 44, y - 1); c.lineTo(44, y + h); c.lineTo(-40, y + h); c.closePath(); ink(c, col, 2.2); };
      band(-30, 80, '#ffc928'); band(-7, 80, '#ee2d1d'); band(0, 60, '#ffe08a'); band(16, 40, '#ee2d1d'); band(22, 40, '#c9661c'); band(37, 20, '#f0ab48');
      line(c, (q) => { for (let i = -4; i < 6; i++) { q.moveTo(i * 7 - 3, 12); q.arc(i * 7, 9.5, 3.4, 2.6, TAU - 0.2); } }, 2, '#b98224'); [[-16, 30], [-1, 31], [15, 30], [28, 29]].forEach((p, i) => { wob(c, p[0], p[1], 7.6, 5.4, 12, 0.07, i + 2, '#eb9a3c', 2.4); el(c, p[0] - 2, p[1] - 1.4, 2.6, 1.4, '#ffe0a0'); });
    });
    c.beginPath(); cut(c); ink(c, null, 4); c.beginPath(); c.moveTo(-10, -13); c.bezierCurveTo(-9, -4, -6, 4, -8, 14); c.bezierCurveTo(-8, 20, -1, 20, -1, 14); c.bezierCurveTo(-2, 5, 2, -1, 6, -1); c.bezierCurveTo(10, 0, 8, 12, 9, 22); c.bezierCurveTo(10, 28, 17, 27, 16, 20); c.bezierCurveTo(14, 8, 18, -4, 17, -13); c.closePath(); ink(c, '#fff0b0', 2.8); 
    drips(c, -29, 29, -23, [26, 9, 11, 8, 22], '#f0301f', 3.6, '#ffb39c'); blob(c, 0, -25, 22, 5.4, '#f0301f', 3.2); el(c, 0, -25, 13, 2.6, '#ff9a4a');
    c.beginPath(); c.moveTo(-8, -26); c.bezierCurveTo(-9, -38, -20, -36, -18, -44); c.bezierCurveTo(-14, -46, -8, -44, -5, -38); c.bezierCurveTo(-6, -48, -4, -57, 1, -57); c.bezierCurveTo(6, -56, 5, -46, 5, -38); c.bezierCurveTo(8, -46, 15, -49, 18, -45); c.bezierCurveTo(20, -38, 9, -38, 9, -26); c.closePath(); ink(c, '#f0301f', 3.4); line(c, (q) => { q.moveTo(0, -50); q.lineTo(-1, -33); }, 3, '#ffb03a'); [[-28, -42, 3.4], [27, -40, 3.8], [12, -55, 2.6]].forEach((p) => blob(c, p[0], p[1], p[2], p[2], '#f0301f', 2.4)); glints(c, [[-46, -24, 9], [48, -16, 8], [-51, 30, 6], [51, 28, 6]]);
  };
  // ---------- ORBIT ----------
  D.lavacake = (c) => {
    spaceDish(c, 30, 53, 19, '#c77dff'); blob(c, 0, 30, 44, 14, '#6a3bd0', 0); const orb = (a, b) => { tube(c, (q) => q.ellipse(0, 24, 56, 13, -0.14, a, b), 2.6, '#e9c8ff', 4); }; orb(Math.PI, TAU);
    const b = (q) => { q.moveTo(-33, 2); q.lineTo(-36, 29); q.bezierCurveTo(-24, 42, 24, 42, 36, 29); q.lineTo(33, 2); q.closePath(); }; c.beginPath(); b(c); ink(c, '#5a2a1c', 4); clip(c, b, () => { el(c, 28, 26, 16, 24, '#2a1016', 0.5); line(c, (q) => { q.moveTo(-28, 10); q.lineTo(-30, 25); }, 4, '#a8664a'); }); blob(c, 0, 1, 33.5, 12.5, '#7d4029', 3.6); line(c, (q) => { q.moveTo(-26, -1); q.lineTo(-19, 3); q.lineTo(-21, 8); q.moveTo(22, -5); q.lineTo(27, 0); }, 2.4, '#3b1810');
    c.beginPath(); c.moveTo(-15, 4); c.bezierCurveTo(-6, -4, 16, -3, 19, 5); c.bezierCurveTo(22, 16, 18, 22, 22, 30); c.bezierCurveTo(28, 36, 34, 39, 24, 44); c.bezierCurveTo(8, 49, -18, 48, -28, 43); c.bezierCurveTo(-34, 37, -18, 34, -14, 27); c.bezierCurveTo(-11, 19, -18, 12, -15, 4); c.closePath(); ink(c, '#ff7a1a', 3.8); c.beginPath(); c.moveTo(-7, 6); c.bezierCurveTo(0, 2, 10, 3, 12, 8); c.bezierCurveTo(13, 22, 10, 30, 14, 37); c.bezierCurveTo(4, 43, -10, 42, -16, 40); c.bezierCurveTo(-5, 34, -4, 20, -7, 6); c.closePath(); c.fillStyle = '#ffc928'; c.fill(); line(c, (q) => { q.moveTo(-1, 12); q.bezierCurveTo(1, 22, 0, 30, -4, 37); }, 3.4, '#fff6b8');
    at(c, 4, -20, 1, 0.2, () => { scoop(c, 0, 0, 21, '#ff9fc6'); [[-6, -2], [6, -8], [4, 4], [-10, 5]].forEach((p) => el(c, p[0], p[1], 1.8, 1.4, '#ee4f86')); }); orb(0.12, 0.85); orb(2.2, 3); blob(c, -52, 28, 4.4, 4.4, '#ffd23e', 2.6);
  };
  D.pavlova = (c) => {
    spaceDish(c, 32, 56, 19, '#37e7ff'); wob(c, 0, 18, 46, 17, 14, 0.07, 6, '#fff8ee', 4); el(c, 12, 27, 34, 6.5, '#dccbe4', 0.85); [[-38, 15, 11, 19], [38, 15, 11, 19], [-24, 22, 12, 20], [24, 22, 12, 20], [0, 25, 13, 20]].forEach((k) => kiss(c, k[0], k[1], k[2], k[3]));
    wob(c, 0, 0, 31, 11, 12, 0.08, 2, '#fffdf8', 3.6); el(c, 4, 3, 22, 5, '#ffe0e8'); [[-20, -3, -0.6], [20, -3, 0.6], [-11, 2, -0.25], [11, 2, 0.25], [0, -5, 0]].forEach((b) => berry(c, b[0], b[1], 1.02, b[2]));
    [[-28, -33, 0.98, -0.35], [1, -42, 1.1, 0.1], [29, -32, 0.98, 0.4]].forEach((b) => { berryWhole(c, b[0], b[1], b[2], b[3]); line(c, (q) => { q.moveTo(b[0] - 5, b[1] + 16); q.lineTo(b[0] - 5, b[1] + 20); q.moveTo(b[0] + 5, b[1] + 16); q.lineTo(b[0] + 5, b[1] + 20); }, 2.6, '#37d7f2'); });
  };
  D.croquembouche = (c) => {
    plate(c, 42, 54, 12, '#dfe4f5', '#8f97b8', '#aab1cf'); [-13, 13].forEach((x) => flame(c, x, 58, 0.8, ['#ff7a1a', '#ffd23e', '#fff6c8'])); [-1, 1].forEach((k) => { c.beginPath(); c.moveTo(k * 30, 13); c.quadraticCurveTo(k * 48, 20, k * 50, 46); c.lineTo(k * 34, 38); c.closePath(); ink(c, '#f2364c', 3.8); line(c, (q) => { q.moveTo(k * 39, 24); q.quadraticCurveTo(k * 43, 29, k * 45, 36); }, 2.6, '#ffa0a8'); });
    poly(c, [[-30, 42], [0, -44], [30, 42]], '#8a4a1c', 0);
    const ic = ['#ff8fbe', '#86f0c6'], rows = [[4, 36, 10.4], [3, 18, 10.6], [2, 1, 10.4], [1, -16, 12]];
    rows.forEach((r) => { const n = r[0], g = r[2] * 2, w = (n - 1) * g; for (let i = 0; i < n; i++) ball(c, -w / 2 + g * i, r[1], r[2], '#f7b34c'); });
    [[-10.5, 28, 0], [10.5, 28, 1], [-21, 25, 1], [21, 25, 0], [0, 9.5, 0], [-15, 8.5, 1], [15, 8.5, 0], [0, 31, 1], [-11, -8, 0], [11, -8, 1]].forEach((p) => { if (p[0] === 0 && p[1] === 31) return; blob(c, p[0], p[1], 6.6, 6, ic[p[2]], 2.8); shine(c, p[0] - 2, p[1] - 2.2, 2, 1.3, -0.4, 0.95); });
    c.beginPath(); c.moveTo(0, -57); c.bezierCurveTo(8, -50, 13, -38, 15, -26); c.bezierCurveTo(18, -12, 10, -10, 9, -18); c.bezierCurveTo(8, -24, 5, -23, 5, -16); c.bezierCurveTo(6, -2, 2, 2, -2, 2); c.bezierCurveTo(-6, 1, -4, -10, -5, -18); c.bezierCurveTo(-7, -25, -10, -22, -10, -16); c.bezierCurveTo(-12, -8, -18, -12, -16, -24); c.bezierCurveTo(-13, -38, -8, -50, 0, -57); c.closePath(); ink(c, '#6b3524', 3.8); line(c, (q) => { q.moveTo(-9, -29); q.quadraticCurveTo(-6, -42, -1, -48); }, 3.2, '#e0a383');
    line(c, (q) => { q.moveTo(-27, 14); q.bezierCurveTo(-14, 30, 14, 20, 24, 6); q.moveTo(-38, 34); q.bezierCurveTo(-14, 50, 16, 42, 35, 26); }, 1.9, '#fff6c8');
  };
  D.volauvent = (c) => {
    plate(c, 36, 56, 19, '#fdf8ff', '#ffc531', '#e6ddee'); for (let i = 0; i < 9; i++) { const a = 0.3 + (i / 8) * 2.54; star(c, Math.cos(a) * 50.5, 36 + Math.sin(a) * 15.2, 4.2, '#ffc531', 1.6); }
    at(c, -37, 13, 1, -0.6, () => { blob(c, 0, 6, 19, 8, '#b8681f', 3.8); blob(c, 0, 1, 19, 9, pastry, 3.6); line(c, (q) => { q.moveTo(-10, 4); q.lineTo(4, -5); q.moveTo(-2, 7); q.lineTo(11, -2); }, 2.2, '#b8681f'); line(c, (q) => q.ellipse(0, 1, 14, 6, 0, 3.4, 4.6), 2.4, '#ffe6ae'); });
    claw(c, 10, 4, 1.22, 0.2);
    const b = (q) => { q.moveTo(-29, 2); q.lineTo(-29, 34); q.bezierCurveTo(-20, 45, 24, 45, 33, 34); q.lineTo(33, 2); q.closePath(); }; c.beginPath(); b(c); ink(c, pastry, 4); clip(c, b, () => { el(c, 30, 26, 14, 30, '#b8661c', 0.5); line(c, (q) => { [14, 21, 28, 35].forEach((y) => { q.moveTo(-30, y); q.quadraticCurveTo(2, y + 9, 34, y); }); }, 2.2, '#c47722'); line(c, (q) => { q.moveTo(-23, 12); q.lineTo(-23, 32); }, 4, '#ffe6ae'); });
    c.beginPath(); c.ellipse(2, 2, 31.5, 11, 0, 0, TAU); ink(c, '#f7c56a', 3.6); c.beginPath(); c.moveTo(-23, 2); c.bezierCurveTo(-16, -8, 22, -8, 27, 2); c.bezierCurveTo(30, 12, 27, 25, 21, 25); c.bezierCurveTo(15, 25, 18, 14, 11, 14); c.bezierCurveTo(4, 14, 8, 35, 0, 35); c.bezierCurveTo(-8, 35, -4, 14, -11, 14); c.bezierCurveTo(-16, 14, -14, 21, -19, 20); c.bezierCurveTo(-25, 18, -25, 8, -23, 2); c.closePath(); ink(c, '#fff3d6', 3.4);
    mush(c, -12, 2, 1.12, -0.35); mush(c, 22, 5, 1.12, 0.4); mush(c, 3, 8, 1.16, 0.05); mush(c, 33, 37, 0.95, 0.7); mush(c, 0, 37, 0.9, -0.9);
  };
  D.wellington = (c) => {
    slate(c, -58, 28, 116, 21, '#3b3554', '#8fa0ff'); // tail fan + claws
    [[-0.95, 0.9], [-0.5, 1], [0, 1]].forEach((t) => at(c, -34, 22, t[1], t[0] + 0.25, () => { c.beginPath(); c.moveTo(0, -5); c.bezierCurveTo(-12, -14, -25, -11, -25, 0); c.bezierCurveTo(-25, 10, -12, 12, 0, 5); c.closePath(); ink(c, '#ff4526', 3.4); line(c, (q) => { q.moveTo(-5, -2); q.lineTo(-18, -3); q.moveTo(-5, 2); q.lineTo(-18, 4); }, 2, '#b81d1c'); line(c, (q) => { q.moveTo(-12, -8); q.quadraticCurveTo(-19, -8, -21, -3); }, 2, '#ffc0a4'); }));
    claw(c, -33, 2, 0.98, -0.42); claw(c, -17, -5, 0.95, 0.12);
    const b = (q) => { q.moveTo(-37, 38); q.bezierCurveTo(-45, 22, -42, -8, -24, -12); q.lineTo(28, -12); q.lineTo(28, 40); q.closePath(); };
    c.beginPath(); b(c); ink(c, pastry, 4.2); clip(c, b, () => { el(c, 0, 40, 46, 13, '#b8661c', 0.6); line(c, (q) => { for (let i = -6; i < 7; i++) { q.moveTo(i * 13 - 20, -16); q.lineTo(i * 13 + 16, 42); q.moveTo(i * 13 + 16, -16); q.lineTo(i * 13 - 20, 42); } }, 5, '#b8681f'); line(c, (q) => { for (let i = -6; i < 7; i++) { q.moveTo(i * 13 - 21, -16); q.lineTo(i * 13 + 15, 42); q.moveTo(i * 13 + 15, -16); q.lineTo(i * 13 - 21, 42); } }, 2.4, '#ffd88a'); el(c, -10, -9, 30, 4, '#fff', 0.45); });
    blob(c, 30, 14, 24.5, 26.5, pastry, 4.2); line(c, (q) => q.ellipse(30, 14, 21.6, 23.6, 0, 3.2, 4.7), 2.4, '#ffe6ae'); blob(c, 30, 14, 18.6, 20.4, '#5a3320', 2.8); for (let i = 0; i < 12; i++) el(c, 30 + Math.cos(i * 0.524) * 16, 14 + Math.sin(i * 0.524) * 17.8, 2, 1.5, '#a3622f'); blob(c, 30, 14, 13, 14.6, '#c93a4a', 0); el(c, 30, 14, 10.4, 12, '#ff6f86'); el(c, 29, 12, 6, 7, '#ff9aa8'); line(c, (q) => { q.moveTo(24, 7); q.quadraticCurveTo(26, 4, 30, 3.6); }, 2.6, '#fff', 0.9);
  };
  D.supernova = (c) => {
    rays(c, '#b9a4ff', -4); spaceDish(c, 36, 54, 14, '#4d9dff'); line(c, oval(0, 36, 52, 12.5), 2.8, GOLD);
    const ring = (a, b) => { tube(c, (q) => q.ellipse(0, 25, 53, 13, 0, a, b), 7.5, '#7a3d29', 5.5); line(c, (q) => q.ellipse(0, 23.6, 53, 13, 0, a + 0.15, b - 0.25), 2.2, '#f0b898'); }; ring(Math.PI, TAU);
    [[-33, -12, 1], [0, -34, 1.02], [33, -12, 1], [-20, -27, 1], [20, -27, 1]].forEach((f) => flame(c, f[0], f[1], f[2], ['#5b4bff', '#4db8ff', '#e8fbff']));
    blob(c, 0, 29, 38, 7, pastry, 4); c.beginPath(); c.moveTo(-38, 25); c.bezierCurveTo(-42, -36, 42, -36, 38, 25); c.quadraticCurveTo(0, 33, -38, 25); c.closePath(); ink(c, '#fff8ee', 4);
    [[-33, 3, 10, 20, -0.8], [33, 3, 10, 20, 0.8], [-24, -10, 11, 21, -0.5], [24, -10, 11, 21, 0.5], [0, -16, 13, 21, 0]].forEach((k) => at(c, k[0], k[1], 1, k[4], () => kiss(c, 0, 0, k[2], k[3])));
    const cut = (q) => { q.moveTo(-4, -15); q.quadraticCurveTo(0, -17, 4, -15); q.bezierCurveTo(21, -10, 26, 10, 27, 30); q.quadraticCurveTo(0, 36, -27, 30); q.bezierCurveTo(-26, 10, -21, -10, -4, -15); q.closePath(); }; c.beginPath(); cut(c); ink(c, '#fff3c9', 3.8); clip(c, cut, () => { [['#ff8fbe', -22], ['#86f0c6', -3], ['#fff0b5', 8], [pastry, 18]].forEach((l, i) => { c.beginPath(); c.moveTo(-32, l[1]); c.quadraticCurveTo(0, l[1] + 4, 32, l[1]); c.lineTo(32, 50); c.lineTo(-32, 50); c.closePath(); ink(c, l[0], i ? 2.2 : 0); }); line(c, (q) => { q.moveTo(-10, -7); q.quadraticCurveTo(-17, 0, -19, 10); }, 3, '#fff', 0.8); }); c.beginPath(); cut(c); ink(c, null, 3.8);
    ring(0, Math.PI); berry(c, -45, 14, 1.05, -0.35); berry(c, 45, 14, 1.05, 0.35); berry(c, -24, 39, 0.85, -0.2); berry(c, 24, 39, 0.85, 0.2); glints(c, [[-48, -32, 9], [48, -34, 9]]);
  };
  /** Lumpy puff made of merged circles: [[x,y,r],...] */
  const puff = (c, list, col, sh) => { list.forEach((p) => blob(c, p[0], p[1], p[2] + 1.4, (p[2] + 1.4) * 0.9, OUT, 0)); list.forEach((p) => el(c, p[0], p[1], p[2] - 1, (p[2] - 1) * 0.9, sh || shade(col, -0.14))); list.forEach((p) => el(c, p[0] - 0.8, p[1] - 1, p[2] - 2, (p[2] - 2) * 0.86, col)); };
  const mozz = (c, x, y, rx, ry, k) => { const o = rx / 10; at(c, x, y, [o, (ry / 8) * 1], k * 0.7, () => { puff(c, [[-3.5, 0.5, 7.6], [4, -1.8, 7], [2.5, 3, 6.4]], '#fffaf0', '#e9d9cf'); el(c, -3, -2.4, 3.4, 1.8, '#fff'); }); };
  /** Half-moon taco shell path, fold flat along the bottom. */
  const shell = (q, w, h) => { q.moveTo(-w + 4, 14); q.bezierCurveTo(-w - 4, 8, -w * 0.95, -h, 0, -h); q.bezierCurveTo(w * 0.95, -h, w + 4, 8, w - 4, 14); q.quadraticCurveTo(0, 19, -w + 4, 14); q.closePath(); };
  /** Points along the taco's open arc. */
  const arc = (n, w, h, fn) => { for (let i = 0; i < n; i++) { const a = Math.PI * (1.04 + (i / (n - 1)) * 0.92); fn(Math.cos(a) * w, 12 + Math.sin(a) * (h + 12), a + Math.PI / 2, i); } };
  /** Soft taco: thin pale half-moon folded at the bottom, pork and pineapple bursting from the curved open edge. */
  // keep every plate inside the 120 box: [id, scale, dy, dx]
  [['smash', 0.96, -1.2], ['croquembouche', 0.97, -1], ['lucy', 0.97, -2], ['hotchicken', 0.95, -1], ['tonkotsu', 0.98, 3], ['guac', 0.96, 1], ['alpastor', 0.97, -2.5], ['quesabirria', 0.97, -1.5], ['tlayuda', 0.97, -1], ['focaccia', 0.97, 3], ['parm', 0.96, -1.5], ['margherita', 0.97, -2], ['lavacake', 0.98, 0.5], ['pavlova', 0.96, -1], ['volauvent', 0.97, -1], ['supernova', 0.93, -2], ['wellington', 0.91, 1, 2]].forEach((f) => { const g = D[f[0]]; D[f[0]] = (c) => at(c, f[3] || 0, f[2], f[1], 0, g); });
})();
