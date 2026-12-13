// Food art, artist A. Every ingredient draws centred in a 100x100 box.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, poly, shine, shade, rng } = A;

  // ---------- helpers ----------
  /** Path from a [x,y] list, smoothed through midpoints (closed). */
  const smooth = (c, p) => {
    const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(p[n - 1], p[0]);
    c.beginPath(); c.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); }
    c.closePath();
  };
  const at = (c, x, y, r, s, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); fn(c); c.restore(); };
  /** Fill a shape, paint details clipped inside it, then outline on top. path(c) must begin its own path. */
  const body = (c, path, fill, inner, lw) => {
    c.save(); path(c); c.fillStyle = fill; c.fill(); c.clip(); if (inner) inner(c); c.restore();
    if (lw !== 0) { path(c); ink(c, null, lw || 4); }
  };
  const ell = (x, y, rx, ry, rot) => (c) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
  const line = (c, pts, col, w) => {
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
  };
  const curve = (c, a, b, d, col, w) => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  /** Bottom-right soft shade: call while clipped. */
  const under = (c, col, dx, dy, rx, ry) => { c.beginPath(); c.rect(-60, -60, 120, 120); c.ellipse(dx, dy, rx, ry, 0, 0, TAU, true); c.fillStyle = col; c.fill('evenodd'); };
  /** Diagonal bar marks: call while clipped. */
  const grillMarks = (c, o) => {
    const { ang = -0.6, gap = 16, w = 6, col = '#3a1512', cross = false } = o || {};
    const bars = (a) => { c.save(); c.rotate(a); for (let x = -64; x <= 64; x += gap) { c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, -70, w, 140, 3); c.fill(); } c.restore(); };
    bars(ang); if (cross) { c.globalAlpha *= 0.6; bars(ang + Math.PI / 2); c.globalAlpha /= 0.6; }
  };
  /** Random specks inside an ellipse. */
  const specks = (c, seed, n, rx, ry, cols, s0, s1, x0, y0) => {
    const r = rng(seed); r(); r();
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), s = s0 + r() * (s1 - s0);
      c.fillStyle = cols[(r() * cols.length) | 0]; c.beginPath();
      c.ellipse((x0 || 0) + Math.cos(a) * d * rx, (y0 || 0) + Math.sin(a) * d * ry, s, s * 0.75, r() * 3, 0, TAU); c.fill();
    }
  };
  /** Bumpy closed outline for fried crust / clumps. */
  const bumpy = (seed, rx, ry, n, amp) => {
    const r = rng(seed); r(); const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = 1 + (r() - 0.5) * amp; pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
    return (c) => smooth(c, pts);
  };
  const drip = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y - s * 1.6); c.quadraticCurveTo(x + s * 1.3, y, x, y + s); c.quadraticCurveTo(x - s * 1.3, y, x, y - s * 1.6); c.fillStyle = '#bfeaff'; c.fill(); };

  // ---------- registration: nearest-state fallback ----------
  // [scale, dx, dy] nudges that keep wide silhouettes inside the 100x100 box.
  const FIT = { 'potato/chopped': [0.98, -3, -3], 'potato/chopped.fryer': [0.91, 0, 0], 'chicken/fryer': [0.94, 3, -3], 'egg/pot': [0.97, 0, -2], 'egg/oven': [0.97, 0, 3], 'tortilla/fryer': [0.93, 3, -2], 'pineapple/chopped': [0.84, 0, -1], 'avocado/chopped': [0.97, -2, -2], 'lobster/raw': [0.95, 0, 0], 'lobster/pot': [0.95, 0, 0] };
  const reg = (id, states) => {
    const keys = Object.keys(states);
    const pick = (s) => {
      if (states[s]) return s;
      const p = String(s || 'raw').split('.'), last = p[p.length - 1], chopped = p[0] === 'chopped';
      return keys.find((k) => k.split('.').pop() === last)
        || (chopped && last !== 'chopped' && keys.find((k) => k.startsWith('chopped.')))
        || (chopped && states.chopped ? 'chopped' : null)
        || (last !== 'raw' && !chopped && keys.find((k) => k !== 'raw' && k !== 'chopped'))
        || keys[0];
    };
    A.food[id] = (c, state, o) => {
      const s = pick(state); c.save(); c.lineCap = c.lineJoin = 'round';
      const f = FIT[id + '/' + s]; if (f) { c.translate(f[1], f[2]); c.scale(f[0], f[0]); }
      try { states[s](c, o || {}); } finally { c.restore(); }
    };
  };

  const steam = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const [w, col] of [[8, 'rgba(120,90,130,.45)'], [5, '#ffffff']]) {
      c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-11, 5, 11, -3, 0, -12); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
    }
    c.restore();
  };
  const salt = (c, pts) => { for (const [x, y] of pts) { c.save(); c.translate(x, y); c.rotate(0.5); c.fillStyle = '#fff'; c.fillRect(-1.9, -1.9, 3.8, 3.8); c.restore(); } };

  // ---------- bun ----------
  reg('bun', {
    raw(c) {
      const base = (k) => { k.beginPath(); k.roundRect(-41, 14, 82, 28, [8, 8, 19, 19]); };
      body(c, base, '#e0a35c', (k) => { k.fillStyle = '#c47f3c'; k.fillRect(-50, 32, 100, 14); k.fillStyle = '#f2c383'; k.fillRect(-50, 14, 100, 5); });
      rr(c, -42, 6, 84, 13, 6, '#fff0cd', 3.5);
      const dome = (k) => { k.beginPath(); k.moveTo(-45, 4); k.bezierCurveTo(-46, -30, -24, -44, 0, -44); k.bezierCurveTo(24, -44, 46, -30, 45, 4); k.quadraticCurveTo(44, 11, 35, 11); k.lineTo(-35, 11); k.quadraticCurveTo(-44, 11, -45, 4); k.closePath(); };
      body(c, dome, grad(c, -44, 12, '#ffb441', '#ef8420'), (k) => {
        under(k, '#cf6215', -6, -10, 47, 34);
        curve(k, [-36, -8], [-31, -31], [-9, -36], 'rgba(255,255,255,.8)', 6.5);
        shine(k, -37, 1, 3, 3.6, 0, 0.75);
      });
      for (const [x, y, r] of [[-13, -20, 0.5], [6, -32, -0.2], [24, -22, -0.7], [5, -11, 0.2], [-27, -4, 0.9], [31, -3, -0.5]]) {
        c.beginPath(); c.ellipse(x, y + 1.6, 5, 3.4, r, 0, TAU); c.fillStyle = '#a84a10'; c.fill();
        c.beginPath(); c.ellipse(x, y, 4.8, 3.1, r, 0, TAU); c.fillStyle = '#fff3cf'; c.fill();
      }
    },
  });

  // ---------- beef ----------
  const STEAK = [[-40, -8], [-34, -32], [-8, -36], [14, -30], [40, -32], [47, -8], [34, 16], [10, 22], [-12, 32], [-36, 24]];
  const strands = (c, seed, n, rx, ry, cols, y0) => {
    const r = rng(seed); r();
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * 0.85, x = Math.cos(a) * d * rx, y = y0 + Math.sin(a) * d * ry, l = 9 + r() * 9, t = (r() - 0.5) * 2.2;
      const p = [x - Math.cos(t) * l, y - Math.sin(t) * l], q = [x + Math.cos(t) * l, y + Math.sin(t) * l], m = [x + (r() - 0.5) * 9, y - 7 - r() * 5];
      curve(c, p, m, q, '#4a1512', 9); curve(c, p, m, q, cols[(r() * cols.length) | 0], 5.5);
    }
  };
  reg('beef', {
    raw(c) {
      at(c, 0, 10, 0, 1, (k) => { smooth(k, STEAK); ink(k, '#a8182f'); });
      body(c, (k) => smooth(k, STEAK), '#ffeccd');
      const inner = (k) => { k.save(); k.translate(1, -3); k.scale(0.82, 0.78); smooth(k, STEAK); k.restore(); };
      body(c, inner, '#ea2c48', (k) => {
        under(k, '#c81a39', -5, -10, 42, 27);
        for (const s of [[[-25, -14], [-15, -27], [-8, -12], [2, -20]], [[6, -8], [14, -20], [21, -6], [31, -15]], [[-22, 9], [-10, -2], [-3, 12], [8, 5]]]) {
          k.beginPath(); k.moveTo(s[0][0], s[0][1]); k.bezierCurveTo(s[1][0], s[1][1], s[2][0], s[2][1], s[3][0], s[3][1]); k.strokeStyle = '#ffd9d0'; k.lineWidth = 4.2; k.stroke();
        }
      }, 0);
      curve(c, [-32, -18], [-30, -29], [-17, -30], '#fff', 4);
    },
    grill(c) {
      body(c, bumpy(5, 46, 35, 24, 0.13), '#4a2012', null);
      at(c, 0, 4, 0, 1, (k) => specks(k, 9, 26, 42, 30, ['#6b3018', '#351309'], 2, 4));
      body(c, (k) => { k.save(); k.translate(0, -6); bumpy(8, 41, 26, 22, 0.1)(k); k.restore(); }, '#9a4f26', (k) => {
        under(k, '#7c3a1a', -4, -11, 40, 23);
        specks(k, 3, 34, 38, 24, ['#b8652f', '#74351a', '#c8773c'], 1.6, 3.4, 0, -6);
        k.save(); k.translate(0, -6); grillMarks(k, { ang: 0.62, gap: 21, w: 8, col: '#240b0c' }); k.restore();
      }, 2.5);
      for (const [x, y, s] of [[-29, -13, 5], [13, -22, 4], [21, 5, 4.5], [-9, 11, 4]]) { blob(c, x, y, s, s * 0.7, '#ffa726', 0, -0.4); shine(c, x - 1, y - 1, s * 0.45, s * 0.3, -0.4, 0.95); }
    },
    pot(c) {
      const pool = [[-46, 24], [-34, 12], [0, 8], [34, 12], [47, 24], [38, 36], [30, 34], [26, 46], [18, 46], [15, 38], [-12, 40], [-16, 47], [-25, 46], [-27, 36], [-40, 35]];
      body(c, (k) => smooth(k, pool), '#c93a1a', (k) => { curve(k, [-36, 30], [-10, 38], [10, 34], '#ff7a3a', 4); });
      body(c, (k) => smooth(k, [[-40, 22], [-36, -4], [-18, -18], [-8, -36], [12, -34], [22, -16], [38, -4], [40, 22], [14, 31], [-16, 31]]), '#5a1a14', null);
      strands(c, 21, 34, 30, 22, ['#9a3a24', '#7d2a1c', '#b54d2c', '#a8412a'], 6);
      strands(c, 4, 7, 12, 8, ['#c25a34', '#b54d2c'], -20);
      for (const [x, y, l] of [[-18, -8, 9], [8, -26, 8], [16, 4, 10], [-6, 14, 9]]) curve(c, [x - l / 2, y], [x, y - 4], [x + l / 2, y - 1], '#ffc19a', 2.6);
      drip(c, 31, 8, 0.1);
    },
    pan(c) {
      const drum = (k) => { k.beginPath(); k.moveTo(-45, -12); k.lineTo(-42, 18); k.bezierCurveTo(-38, 48, 38, 48, 42, 18); k.lineTo(45, -12); k.closePath(); };
      body(c, drum, '#9c4a26', (k) => {
        k.fillStyle = '#74301a'; k.beginPath(); k.moveTo(16, -20); k.lineTo(50, -20); k.lineTo(50, 50); k.lineTo(8, 50); k.closePath(); k.fill();
        k.save(); k.translate(0, 20); specks(k, 12, 18, 42, 22, ['#5a2012', '#c06a34'], 1.8, 3.4); k.restore();
        curve(k, [-37, 2], [-37, 14], [-31, 25], '#e0935a', 4);
        curve(k, [-47, 6], [0, 36], [47, 6], OUT, 10); curve(k, [-47, 6], [0, 36], [47, 6], '#f7e6bf', 5.4);
      });
      blob(c, 0, -13, 45, 28, '#8a3d1e');
      blob(c, 0, -13, 39, 23, '#d98068', 0); blob(c, 0, -13, 34, 19, '#f4566d', 0); blob(c, -1, -13, 23, 11.5, '#ff8391', 0);
      for (const x of [-15, 1, 16]) curve(c, [x - 6, -7], [x, -14], [x + 5, -18], '#ffc4c2', 2.8);
      curve(c, [-31, -19], [-21, -31], [-3, -33], '#fff0e6', 4.5);
      for (const x of [-6, 6]) blob(c, 17 + x, 23 - x * 0.35, 6.6, 4, '#f7e6bf', 2.8, x < 0 ? 0.5 : -0.9);
    },
  });

  // ---------- cheese ----------
  reg('cheese', {
    raw(c) {
      const top = [[-45, 0], [22, -36], [46, -10]], front = [[-45, 0], [46, -10], [45, 30], [-43, 36]];
      c.beginPath(); c.moveTo(-45, 0); c.lineTo(22, -36); c.quadraticCurveTo(44, -32, 46, -10); c.lineTo(45, 30); c.lineTo(-43, 36); c.closePath(); ink(c, '#ffc400');
      body(c, (k) => { k.beginPath(); front.forEach((p, i) => (i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); k.closePath(); }, '#ffe468', (k) => {
        k.fillStyle = '#f7c93a'; k.beginPath(); k.moveTo(-50, 30); k.lineTo(50, 22); k.lineTo(50, 45); k.lineTo(-50, 45); k.fill();
        for (const [x, y, r] of [[-14, 16, 9], [18, 4, 7], [29, 24, 8]]) { blob(k, x, y, r, r, '#c77a06', 0); blob(k, x + 1.5, y + 2, r - 2, r - 2.2, '#e89d12', 0); }
      }, 3.5);
      blob(c, 17, -21, 8, 4.2, '#d48808', 0, -0.2);
      line(c, [[-28, -5], [12, -27]], '#fff6bf', 4.5); line(c, [[-38, 6], [-37, 24]], '#fff9d8', 4);
      c.beginPath(); c.moveTo(-45, 0); c.lineTo(22, -36); c.quadraticCurveTo(44, -32, 46, -10); c.lineTo(45, 30); c.lineTo(-43, 36); c.closePath(); ink(c, null);
    },
    pan(c) {
      const P = [[-47, 10], [-42, -3], [-24, -9], [-10, -12], [4, -10], [12, -18], [11, -34], [16, -46], [27, -46], [29, -36], [22, -30], [22, -18], [30, -9], [44, -4], [48, 10], [42, 20], [39, 36], [31, 37], [28, 24], [18, 25], [13, 46], [2, 47], [-2, 28], [-14, 25], [-20, 35], [-28, 35], [-31, 23], [-42, 21]];
      body(c, (k) => smooth(k, P), '#ffb01f', (k) => {
        smooth(k, P); k.strokeStyle = '#d0680f'; k.lineWidth = 11; k.stroke();
        specks(k, 6, 24, 44, 17, ['#a8480c', '#e8831a'], 1.4, 2.8, 0, 9);
        blob(k, 0, 7, 36, 12, '#ffcb35', 0); blob(k, 7, 34, 4.5, 10, '#ffcb35', 0); blob(k, 34, 26, 3, 7, '#ffcb35', 0); blob(k, 17, -16, 3.6, 20, '#ffd960', 0, 0.08);
        curve(k, [-30, 5], [-18, -4], [-4, -2], '#fff6c4', 5.5); shine(k, 17, 9, 9, 3, -0.1, 0.8); shine(k, 7, 37, 2, 4, 0, 0.8);
      });
      specks(c, 2, 4, 22, 6, ['#ef9a1c'], 2.2, 3.6, 2, 12);
    },
  });

  // ---------- potato ----------
  const POT = [[-44, 6], [-38, -20], [-12, -32], [8, -27], [30, -34], [46, -12], [43, 14], [22, 34], [-6, 31], [-30, 36]];
  const fry = (c, x, y, ang, len, w, tone) => at(c, x, y, ang, 1, (k) => {
    k.beginPath(); k.roundRect(-w / 2, -len, w, len, 2.5); ink(k, tone || '#ffc727', 3);
    k.fillStyle = '#f08f16'; k.fillRect(w / 2 - 4.6, -len + 2, 3.2, len - 4);
    k.fillStyle = '#d9701a'; k.fillRect(-w / 2 + 1.6, -len + 1.6, w - 3.2, 4.6);
    k.fillStyle = '#ffe98a'; k.fillRect(-w / 2 + 2, -len + 9, 3, len - 17);
  });
  reg('potato', {
    raw(c) {
      body(c, (k) => smooth(k, POT), '#bd8043', (k) => {
        under(k, '#935a2a', -6, -9, 45, 34);
        blob(k, -17, -10, 15, 9, '#e6bd81', 0, -0.4); blob(k, -12, -7, 7, 3.5, '#f3d7a4', 0, -0.4);
        specks(k, 7, 16, 38, 26, ['#8a5326'], 1, 1.8);
      });
      for (const [x, y, r] of [[14, -14, 0.3], [27, 6, -0.3], [-4, 15, 0.1], [-29, 13, 0.4]]) at(c, x, y, r, 1, (k) => { blob(k, 0, 0, 5, 3.2, '#6b3a1a', 0); curve(k, [-7, -3], [0, -7], [7, -3], '#7d4820', 2.4); });
      shine(c, 18, -24, 8, 3, -0.2, 0.45);
    },
    chopped(c) {
      const s = 17, r = rng(5); r();
      for (let row = 2; row >= 0; row--) for (let i = 0; i < (row ? 3 : 2); i++) {
        const j = (r() - 0.5) * 7, x = -43 + i * s + j + (row ? 0 : 8), y = -12 + row * s - j * 0.62, a = 38, b = -23, z = s;
        poly(c, [[x, y], [x + a, y + b], [x + a + z, y + b], [x + a + z, y + b + z], [x + z, y + z], [x, y + z]], '#e2bd6a', 3.6);
        poly(c, [[x, y], [x + a, y + b], [x + a + z, y + b], [x + z, y]], '#fff0b4', 0);
        poly(c, [[x, y], [x + z, y], [x + z, y + z], [x, y + z]], '#fffdf0', 0);
        poly(c, [[x, y], [x + a, y + b], [x + a + z, y + b], [x + a + z, y + b + z], [x + z, y + z], [x, y + z]], null, 2.8);
        line(c, [[x + z, y + 1], [x + z, y + z - 1]], '#c79a4a', 1.6);
      }
    },
    'chopped.fryer'(c) {
      for (const f of [[-14, 38, -0.52, 66], [15, 38, 0.5, 68], [-6, 36, -0.26, 78], [8, 36, 0.28, 76], [0, 36, 0.03, 82], [-19, 42, -0.66, 46], [20, 42, 0.68, 44], [-12, 43, -0.16, 66], [12, 43, 0.14, 62], [-3, 45, -0.36, 56], [6, 45, 0.4, 54], [1, 46, -0.04, 48]]) fry(c, f[0], f[1], f[2], f[3], 12.5);
      salt(c, [[-28, 2], [-12, -8], [5, -18], [22, -2], [0, 12], [14, 22], [-14, 24], [31, -14], [-20, -26]]);
    },
  });

  // ---------- chicken ----------
  const LEG = [[-38, -6], [-30, -26], [-8, -32], [12, -22], [26, -9], [32, 0], [26, 9], [12, 22], [-8, 32], [-30, 26], [-38, 6]];
  const bone = (c) => {
    c.beginPath(); c.moveTo(18, -6); c.lineTo(40, -5.5); c.arc(46, -7, 7, 2.6, 5.9); c.arc(46, 7, 7, 0.4, 3.7); c.lineTo(18, 6); c.closePath(); ink(c, '#fffaf0');
    c.beginPath(); c.roundRect(26, 1.5, 17, 3.5, 1.5); c.fillStyle = '#d9c7c4'; c.fill();
  };
  reg('chicken', {
    raw(c) {
      at(c, -5, 5, -0.785, 1.04, (k) => {
        bone(k);
        body(k, (q) => smooth(q, LEG), '#ffb5ae', (q) => {
          q.save(); q.rotate(0.785); under(q, '#f08a8c', -7, -9, 34, 33); q.restore();
          curve(q, [14, -15], [21, 0], [14, 15], '#ffd9d0', 4); curve(q, [-20, 17], [-6, 24], [6, 18], '#d96f78', 3);
        });
      });
      shine(c, -24, -10, 5, 11, 0.5, 0.8); shine(c, -30, 8, 3, 4, 0.2, 0.7);
    },
    fryer(c) {
      at(c, -5, 5, -0.785, 1.04, (k) => {
        bone(k);
        const r = rng(31); r(); const pts = [];
        for (let i = 0; i < LEG.length; i++) { const a = LEG[i], b = LEG[(i + 1) % LEG.length]; for (let t = 0; t < 1; t += 0.5) { const z = 1 + r() * 0.1; pts.push([(a[0] + (b[0] - a[0]) * t) * z, (a[1] + (b[1] - a[1]) * t) * z]); } }
        body(k, (q) => {
          q.beginPath(); q.moveTo(pts[0][0], pts[0][1]);
          for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx, my) || 1, o = i % 3 ? 7 : 11; q.quadraticCurveTo(mx + (mx / d) * o, my + (my / d) * o, b[0], b[1]); }
          q.closePath();
        }, '#df7c14', (q) => {
          q.save(); q.rotate(0.785); under(q, '#a84c0c', -6, -8, 33, 32);
          const s = rng(8); s();
          for (let i = 0; i < 30; i++) { const x = (s() - 0.5) * 66, y = (s() - 0.5) * 66, z = 4 + s() * 4; curve(q, [x - z, y + 2], [x, y + z + 2], [x + z, y], '#8a3a08', 2.8); curve(q, [x - z, y], [x - 1, y - z], [x + z * 0.6, y - 2], i % 3 ? '#f7a62e' : '#ffd873', 3.6); }
          q.restore();
        });
      });
    },
  });

  // ---------- chili ----------
  const horn = (c) => { c.beginPath(); c.moveTo(-38, -12); c.bezierCurveTo(-38, 30, 8, 54, 32, 18); c.bezierCurveTo(43, 2, 46, -18, 42, -42); c.bezierCurveTo(34, -20, 24, -8, 12, -5); c.bezierCurveTo(0, -3, -6, -12, -12, -24); c.closePath(); };
  const chiliCap = (c, g, g2) => {
    c.beginPath(); c.moveTo(-28, -24); c.quadraticCurveTo(-30, -38, -42, -42); c.lineTo(-36, -47); c.quadraticCurveTo(-22, -42, -19, -28); c.closePath(); ink(c, g2);
    smooth(c, [[-44, -14], [-40, -27], [-24, -33], [-8, -28], [-4, -17], [-14, -18], [-18, -9], [-26, -15], [-36, -4]]); ink(c, g);
  };
  reg('chili', {
    raw(c) {
      body(c, horn, '#f51d2d', (k) => {
        k.beginPath(); k.moveTo(-44, 0); k.bezierCurveTo(-30, 40, 24, 42, 40, -40); k.lineTo(60, -40); k.lineTo(60, 60); k.lineTo(-50, 60); k.closePath(); k.fillStyle = '#b90d2b'; k.fill();
        k.beginPath(); k.moveTo(-25, 0); k.bezierCurveTo(-16, 18, 10, 18, 23, 3); k.strokeStyle = '#fff'; k.lineWidth = 5.5; k.globalAlpha = 0.85; k.stroke();
      });
      chiliCap(c, '#3ecb3a', '#259a35');
    },
    chopped(c) {
      const ring = (k, s) => {
        k.scale(s, s);
        k.beginPath(); k.moveTo(-16, 0); k.lineTo(-15, 10); k.bezierCurveTo(-12, 24, 12, 24, 15, 10); k.lineTo(16, 0); k.closePath(); ink(k, '#b00c2a', 4 / s);
        blob(k, 0, 0, 16, 12.5, '#ff2233', 4 / s); blob(k, 0, 0, 9.5, 6.8, '#ffe9bd', 0); blob(k, 0, 1, 5.5, 3.4, '#8f0f24', 0);
        for (const [x, y] of [[-5.5, -1.5], [4.5, -3], [2, 4.2]]) blob(k, x, y, 2.6, 2, '#ffc43a', 0);
        curve(k, [-12.5, -3], [-10, -8], [-3, -9.8], '#ffc0ba', 2.8);
      };
      for (const [x, y, r, s] of [[-13, -32, 0.15, 0.92], [18, -28, -0.2, 0.8], [-29, -5, -0.15, 1.04], [5, -3, 0.1, 1.1], [34, 2, 0.25, 0.78], [-12, 26, -0.1, 1]]) at(c, x, y, r, 1, (k) => ring(k, s));
      body(c, (k) => { k.beginPath(); k.moveTo(12, 24); k.quadraticCurveTo(28, 22, 46, 38); k.quadraticCurveTo(24, 48, 12, 38); k.quadraticCurveTo(7, 31, 12, 24); k.closePath(); }, '#ff2233', (k) => { blob(k, 13, 31, 4, 7, '#ffe9bd', 0); curve(k, [19, 43], [32, 43], [42, 38], '#b00c2a', 5); });
      for (const [x, y] of [[39, -14], [-38, 24], [-40, -28]]) blob(c, x, y, 3.4, 2.7, '#ffd76a', 2);
    },
    grill(c) {
      body(c, horn, '#8a1220', (k) => {
        k.beginPath(); k.moveTo(-44, 4); k.bezierCurveTo(-30, 42, 24, 44, 41, -36); k.lineTo(60, -40); k.lineTo(60, 60); k.lineTo(-50, 60); k.closePath(); k.fillStyle = '#560a1c'; k.fill();
        horn(k); k.strokeStyle = '#ff7a1a'; k.lineWidth = 10; k.stroke();
        for (const [x, y, a, b, r] of [[-20, 9, 8, 6, 0.6], [2, 21, 9, 6, 0], [25, 5, 6, 9, 0.4], [38, -19, 3.5, 6, 0.1], [-3, 4, 5, 3, 0.4]]) { blob(k, x, y, a + 1.6, b + 1.6, '#c2301c', 0, r); blob(k, x, y, a, b, '#1d070f', 0, r); }
        curve(k, [-29, -4], [-26, 6], [-30, 16], '#d8453a', 2.8); curve(k, [10, 7], [15, 12], [12, 20], '#d8453a', 2.8);
      });
      chiliCap(c, '#6f7a2c', '#4d5220'); steam(c, 14, -30, 1);
    },
  });

  // ---------- egg ----------
  const oval = (c, k) => { k = k || 1; c.beginPath(); c.moveTo(0, -46 * k); c.bezierCurveTo(22 * k, -46 * k, 36 * k, -10 * k, 36 * k, 10 * k); c.bezierCurveTo(36 * k, 32 * k, 20 * k, 46 * k, 0, 46 * k); c.bezierCurveTo(-20 * k, 46 * k, -36 * k, 32 * k, -36 * k, 10 * k); c.bezierCurveTo(-36 * k, -10 * k, -22 * k, -46 * k, 0, -46 * k); c.closePath(); };
  reg('egg', {
    raw(c) {
      body(c, (k) => oval(k), '#fff1d8', (k) => { under(k, '#f6c79c', -7, -7, 37, 47); specks(k, 14, 9, 26, 32, ['#e2a877'], 1.1, 2, 2, 8); });
      shine(c, -14, -19, 6, 12, 0.45, 1);
    },
    pan(c) {
      const W = [[-46, 2], [-40, -20], [-24, -22], [-14, -40], [8, -36], [20, -26], [40, -28], [47, -6], [38, 10], [42, 28], [22, 38], [6, 30], [-12, 42], [-30, 34], [-32, 18]];
      body(c, (k) => smooth(k, W), '#fffdf6', (k) => {
        smooth(k, W); k.strokeStyle = '#c8782a'; k.lineWidth = 10; k.stroke(); k.strokeStyle = '#f0c078'; k.lineWidth = 3; k.setLineDash([2, 7]); k.stroke(); k.setLineDash([]);
        blob(k, 4, 8, 28, 22, '#e3dcea', 0);
      });
      body(c, ell(1, -1, 23, 22), '#ffa200', (k) => { under(k, '#f07800', -3, -6, 23, 20); }, 3.5);
      shine(c, -7, -11, 7, 4.5, -0.6, 1); shine(c, 10, 8, 2.6, 2, 0, 0.7); shine(c, -27, -8, 5, 2.5, -0.5, 1);
    },
    pot(c) {
      const half = (k) => {
        at(k, 3, 6, 0, 1, (q) => { oval(q, 0.78); ink(q, '#d8cfe0'); });
        body(k, (q) => oval(q, 0.78), '#ffffff', (q) => under(q, '#efe6ee', -3, -3, 27, 36));
        blob(k, 0, 5, 17.5, 18, '#ff9a12', 0); blob(k, 0, 6, 12.5, 13, '#f26a06', 0); blob(k, 0, 7, 7, 7, '#ff8a1a', 0);
        shine(k, -6, -2, 5, 3.2, -0.6, 0.95);
      };
      at(c, 19, -9, 0.42, 0.97, half); at(c, -19, 9, -0.3, 0.97, half);
    },
    oven(c) {
      // Star-piped tiers: fluted sides and a scalloped hem, toasted on the crests.
      const tier = (y0, y1, w0, w1, n, lean) => {
        const X = (t, w) => -w + 2 * w * t, p = (k) => {
          k.beginPath(); k.moveTo(-w1 + lean, y1); k.bezierCurveTo(-w1 - 4 + lean, y1 + (y0 - y1) * 0.3, -w0 - 3, y0 - (y0 - y1) * 0.5, -w0, y0);
          for (let i = 0; i < n; i++) k.quadraticCurveTo(X((i + 0.5) / n, w0), y0 + 17 - Math.abs(i - (n - 1) / 2) * 1.5, X((i + 1) / n, w0), y0 + (i === n - 1 ? 0 : 5));
          k.bezierCurveTo(w0 + 3, y0 - (y0 - y1) * 0.5, w1 + 4 + lean, y1 + (y0 - y1) * 0.3, w1 + lean, y1); k.quadraticCurveTo(lean, y1 - 6, -w1 + lean, y1); k.closePath();
        };
        body(c, p, '#fffdf8', (k) => {
          for (let i = 0; i < n; i++) {
            const a = X((i + 1) / n, w0), b = X((i + 1) / n, w1) + lean;
            if (i < n - 1) curve(k, [a, y0 + 8], [a * 1.08, (y0 + y1) / 2], [b, y1], '#dcbccb', 3.4);
          }
          const hem = () => { k.beginPath(); k.moveTo(-w0, y0); for (let i = 0; i < n; i++) k.quadraticCurveTo(X((i + 0.5) / n, w0), y0 + 17 - Math.abs(i - (n - 1) / 2) * 1.5, X((i + 1) / n, w0), y0 + (i === n - 1 ? 0 : 5)); };
          hem(); k.strokeStyle = '#f6c47c'; k.lineWidth = 15; k.stroke(); hem(); k.strokeStyle = '#d08232'; k.lineWidth = 9; k.stroke();
          k.fillStyle = 'rgba(214,170,196,.38)'; k.fillRect(w0 * 0.45, y1 - 8, 60, 80);
        }, 3.8);
      };
      tier(28, 4, 44, 33, 6, 0); tier(5, -17, 32, 20, 5, 0);
      body(c, (k) => { k.beginPath(); k.moveTo(-21, -14); k.bezierCurveTo(-21, -30, -4, -32, 4, -48); k.bezierCurveTo(10, -32, 22, -28, 21, -14); k.quadraticCurveTo(14, -5, 7, -11); k.quadraticCurveTo(0, -2, -7, -11); k.quadraticCurveTo(-14, -5, -21, -14); k.closePath(); }, '#fffdf8', (k) => {
        k.fillStyle = '#f3b866'; k.beginPath(); k.ellipse(4, -46, 17, 25, 0, 0, TAU); k.fill(); k.fillStyle = '#b8601c'; k.beginPath(); k.ellipse(4, -47, 13, 17, 0, 0, TAU); k.fill();
        curve(k, [-7, -11], [-6, -22], [2, -32], '#dcbccb', 3); curve(k, [7, -11], [10, -22], [5, -32], '#dcbccb', 3);
      });
      shine(c, -33, 16, 3, 6, 0.3, 1);
    },
  });

  // ---------- tortilla ----------
  const chip = (c, ang, x, y, s) => at(c, x, y, ang, s, (k) => {
    const p = (q) => { q.beginPath(); q.moveTo(-3, -24); q.quadraticCurveTo(0, -28, 3, -24); q.quadraticCurveTo(13, -4, 27, 14); q.quadraticCurveTo(29, 20, 23, 19); q.quadraticCurveTo(0, 12, -23, 19); q.quadraticCurveTo(-29, 20, -27, 14); q.quadraticCurveTo(-13, -4, -3, -24); q.closePath(); };
    at(k, 2, 4, 0, 1, (q) => { p(q); ink(q, '#b85d0c', 3.4); });
    body(k, p, '#ffae2b', (q) => {
      p(q); q.strokeStyle = '#e57f14'; q.lineWidth = 8; q.stroke();
      for (const [a, b, r] of [[-5, 3, 4.5], [8, 7, 3.6], [0, -10, 3]]) { blob(q, a, b, r, r * 0.8, '#d87413', 0); blob(q, a - 1, b - 1.2, r * 0.75, r * 0.5, '#ffd06a', 0); }
    }, 3.4);
    salt(k, [[-13, 11], [4, -2], [15, 13]]);
  });
  /** Thin folded-over disc shared by the raw and grilled tortilla. */
  const tortilla = (c, grilled) => {
    const disc = (k) => { k.beginPath(); k.moveTo(-1, -42); k.bezierCurveTo(-28, -42, -47, -22, -47, 1); k.bezierCurveTo(-47, 26, -26, 42, 1, 42); k.bezierCurveTo(26, 42, 45, 25, 46, 5); k.closePath(); };
    const flap = (k) => { k.beginPath(); k.moveTo(-1, -42); k.bezierCurveTo(-6, -14, 16, 8, 46, 5); k.quadraticCurveTo(26, -22, -1, -42); k.closePath(); };
    const freckles = grilled
      ? [[-34, 3, 2.8], [-9, 3, 3], [-24, -24, 2.4], [8, 31, 2.8], [31, 21, 2.6], [-21, 30, 2.4]]
      : [[-29, -7, 4.4], [-13, 21, 5.4], [-33, 15, 3], [-19, -24, 3.6], [13, 27, 4], [-5, 7, 2.6], [-20, 5, 2], [29, 22, 2.8]];
    at(c, 0, 4, 0, 1, (k) => { disc(k); ink(k, grilled ? '#c98f45' : '#dcae60', 3.6); });
    body(c, disc, '#fbe3a0', (k) => {
      if (grilled) { disc(k); k.strokeStyle = '#dda253'; k.lineWidth = 13; k.stroke(); }
      blob(k, grilled ? -4 : -7, grilled ? 1 : 3, grilled ? 38 : 35, grilled ? 36 : 33, '#fdedbc', 0);
      for (const [x, y, r] of freckles) blob(k, x, y, r, r * 0.72, grilled ? '#c98a45' : '#d99c4c', 0, x);
      if (grilled) for (const [p, q] of [[[-39, -13], [2, 37]], [[-25, -31], [23, 28]], [[-39, 14], [-19, 38]]]) { line(k, [p, q], '#d9a055', 10.5); line(k, [p, q], '#5a2a16', 6.5); }
      k.save(); k.translate(-5, 5); k.beginPath(); k.moveTo(-1, -42); k.bezierCurveTo(-6, -14, 16, 8, 46, 5); k.closePath(); k.fillStyle = '#dba955'; k.fill(); k.restore();
    });
    body(c, flap, '#fffae4', (k) => { line(k, [[2, -41], [47, 3]], grilled ? '#dda253' : '#f0d08a', 12); blob(k, 8, -18, 2.6, 2, '#e3b878', 0); });
    if (!grilled) curve(c, [-38, -2], [-35, -23], [-18, -32], '#fffdf0', 4.5);
  };
  reg('tortilla', {
    raw(c) { tortilla(c, false); },
    grill(c) { tortilla(c, true); },
    fryer(c) { chip(c, -0.35, -18, -18, 0.96); chip(c, 0.5, 20, -17, 0.96); chip(c, 2.75, -19, 19, 0.98); chip(c, 0.12, 17, 19, 1.05); },
  });

  // ---------- corn ----------
  const cob = (c, cols, seed) => {
    const p = (k) => { k.beginPath(); k.moveTo(-19, 30); k.bezierCurveTo(-23, 0, -20, -50, 0, -51); k.bezierCurveTo(20, -50, 23, 0, 19, 30); k.closePath(); };
    body(c, p, cols[0], (k) => {
      const r = rng(seed); r(); k.fillStyle = cols[3]; k.fillRect(-30, -60, 60, 100);
      const X = [-22, -13.5, -4.2, 5.2, 14], W = [8, 8.6, 8.8, 8.2, 8];
      for (let y = -54; y < 32; y += 9.6) for (let i = 0; i < 5; i++) {
        const yy = y + (i % 2 ? 4.6 : 0); k.beginPath(); k.roundRect(X[i], yy, W[i], 8.6, 3.4); k.fillStyle = i > 3 ? cols[2] : r() < 0.2 ? cols[2] : cols[1]; k.fill();
        k.beginPath(); k.ellipse(X[i] + 3, yy + 2.8, 1.8, 1.4, 0, 0, TAU); k.fillStyle = cols[4]; k.fill();
      }
    });
    return p;
  };
  reg('corn', {
    raw(c) {
      at(c, 2, 1, 0.62, 1, (k) => {
        const leaf = (s) => body(k, (q) => { q.beginPath(); q.moveTo(0, 50); q.bezierCurveTo(s * 18, 48, s * 26, 24, s * 35, -14); q.bezierCurveTo(s * 18, -6, s * 4, 10, 0, 34); q.closePath(); }, s < 0 ? '#5cc93f' : '#3aa53a', (q) => { curve(q, [s * 4, 42], [s * 18, 26], [s * 28, -4], s < 0 ? '#a5ee74' : '#6fd154', 3); });
        cob(k, ['#ffdc1f', '#ffe02e', '#ffc40f', '#d98a00', '#fffbd0'], 3);
        leaf(1); leaf(-1);
        rr(k, -5, 42, 10, 10, 4, '#8fd86a', 3.5);
      });
    },
    grill(c) {
      at(c, 5, -4, 0.62, 0.92, (k) => {
        for (const [a, b] of [[-1.35, '#c99a55'], [1.35, '#a87838'], [-0.75, '#e3bd7c'], [0.75, '#c99a55'], [0, '#f2d59c']]) at(k, 0, 26, a, 1, (q) => { q.beginPath(); q.moveTo(-9, 0); q.quadraticCurveTo(-13, 18, 0, 31); q.quadraticCurveTo(13, 18, 9, 0); q.closePath(); ink(q, b, 3.4); });
        const p = cob(k, ['#f0a010', '#ffb31a', '#ee9410', '#a85a08', '#ffe9a0'], 7);
        k.save(); p(k); k.clip();
        for (const [x, y, a, b, r] of [[-11, -31, 6, 5, 0.4], [10, -12, 6.5, 5, -0.3], [-10, 6, 6, 5, 0.2], [13, 18, 5, 4, 0.1]]) { k.globalAlpha = 0.5; blob(k, x, y, a + 4, b + 4, '#8a3a08', 0, r); k.globalAlpha = 0.9; blob(k, x, y, a, b, '#2a0f0c', 0, r); }
        k.restore(); p(k); ink(k, null);
        rr(k, -18, 26, 36, 8, 4, '#b98544', 3.4);
      });
    },
  });

  // ---------- pineapple ----------
  reg('pineapple', {
    raw(c) {
      const sp = (x, y, a, l, w, f) => at(c, x, y, a, 1, (k) => { k.beginPath(); k.moveTo(-w, 0); k.quadraticCurveTo(-w, -l * 0.55, 0, -l); k.quadraticCurveTo(w, -l * 0.55, w, 0); k.closePath(); ink(k, f, 3.4); });
      for (const s of [[-6, -5, -0.95, 34, 7, '#117a5c'], [6, -5, 0.95, 34, 7, '#0e6c55'], [-4, -6, -0.5, 39, 8, '#19a374'], [4, -6, 0.5, 39, 8, '#158f68'], [0, -6, 0, 42, 8, '#23bd84'], [-8, -3, -0.62, 22, 7, '#3ad69a'], [8, -3, 0.62, 22, 7, '#2cc68b'], [0, -2, 0.02, 24, 7, '#55e6ad']]) sp(...s);
      const b = (k) => { k.beginPath(); k.ellipse(0, 20, 30, 28, 0, 0, TAU); };
      body(c, b, '#ffba1c', (k) => {
        under(k, '#e8860f', -6, 13, 31, 28);
        for (let i = -6; i < 7; i++) { curve(k, [i * 13 - 30, -12], [i * 13 - 2, 18], [i * 13 + 30, 52], '#b35a08', 2.8); curve(k, [i * 13 + 30, -12], [i * 13 + 2, 18], [i * 13 - 30, 52], '#b35a08', 2.8); }
        for (const [x, y] of [[-14, 5], [0, 4], [13, 6], [-19, 20], [-6, 20], [7, 20], [20, 20], [-12, 35], [1, 35], [14, 34]]) blob(k, x, y, 2.2, 2.2, '#fff0a0', 0);
        curve(k, [-23, 18], [-22, 4], [-11, -1], '#fff6c4', 4);
      });
    },
    chopped(c) {
      const w = (a, i) => at(c, (i - 1.5) * 5, 40 + (i % 2) * 4, a, 1, (k) => {
        const h = 0.27, R = 70, tri = (rr0) => { k.beginPath(); k.moveTo(-5, -8); k.quadraticCurveTo(0, -3, 5, -8); k.lineTo(Math.sin(h) * rr0, -Math.cos(h) * rr0); k.quadraticCurveTo(0, -rr0 * 1.13, -Math.sin(h) * rr0, -Math.cos(h) * rr0); k.closePath(); };
        tri(R); ink(k, '#b8620f'); tri(R - 8); ink(k, '#ffe13a', 0);
        k.save(); tri(R - 8); k.clip(); k.fillStyle = '#ffc91c'; k.beginPath(); k.moveTo(2, 0); k.lineTo(40, -80); k.lineTo(12, -80); k.closePath(); k.fill();
        for (const [x, y, l] of [[-7, -40, 9], [0, -31, 11], [7, -42, 8], [0, -48, 6]]) line(k, [[x, y], [x * 1.22, y - l]], '#e8a008', 2.8);
        blob(k, 0, -12, 8, 8, '#fff3a6', 0); k.restore();
        line(k, [[-6, -26], [-11, -47]], '#fffbd6', 4); for (const x of [-10, 0, 10]) blob(k, x, -R * 1.015 + Math.abs(x) * 0.22, 2, 2, '#7a3a08', 0);
      });
      [[0, -0.51], [3, 0.51], [1, -0.17], [2, 0.17]].forEach((q) => w(q[1], q[0]));
      drip(c, -27, 34, 5.5); drip(c, 28, 35, 5);
    },
  });

  // ---------- avocado ----------
  const pear = (c, s) => { c.beginPath(); c.moveTo(0, -47 * s); c.bezierCurveTo(17 * s, -47 * s, 18 * s, -24 * s, 28 * s, -8 * s); c.bezierCurveTo(44 * s, 18 * s, 28 * s, 47 * s, 0, 47 * s); c.bezierCurveTo(-28 * s, 47 * s, -44 * s, 18 * s, -28 * s, -8 * s); c.bezierCurveTo(-18 * s, -24 * s, -17 * s, -47 * s, 0, -47 * s); c.closePath(); };
  reg('avocado', {
    raw(c) {
      at(c, 0, 0, 0.3, 0.98, (k) => {
        pear(k, 1); ink(k, '#23632f');
        at(k, 0, 1, 0, 1, (q) => { pear(q, 0.86); ink(q, '#86cf35', 0); pear(q, 0.73); ink(q, '#e9f09a', 0); });
        body(k, ell(0, 15, 17.5, 18), '#8a4a1f', (q) => under(q, '#5f2c12', -4, 10, 17, 17), 3.5);
        shine(k, -6, 7, 5, 3.6, -0.6, 0.95); curve(k, [-11, -18], [-9, -30], [-3, -33], '#ffffe0', 4);
      });
    },
    chopped(c) {
      for (let i = 0; i < 5; i++) at(c, -23 + i * 12.5, 2 + Math.abs(i - 2) * 2.5, -0.5 + i * 0.22, 0.95, (k) => {
        const p = (q) => { q.beginPath(); q.moveTo(4, -42); q.bezierCurveTo(-24, -34, -26, 28, 2, 40); q.bezierCurveTo(12, 38, 12, 30, 7, 24); q.bezierCurveTo(-2, 8, 0, -14, 11, -32); q.quadraticCurveTo(12, -42, 4, -42); q.closePath(); };
        body(k, p, '#eef2a0', (q) => { p(q); q.strokeStyle = '#8fd43a'; q.lineWidth = 13; q.stroke(); q.beginPath(); q.moveTo(4, -42); q.bezierCurveTo(-24, -34, -26, 28, 2, 40); q.strokeStyle = '#2f7a30'; q.lineWidth = 8; q.stroke(); });
      });
    },
  });

  // ---------- lobster ----------
  const lobster = (c, a, d, l, hi) => {
    const both = (fn) => { fn(c); c.save(); c.scale(-1, 1); fn(c); c.restore(); };
    both((k) => { for (const [y, e] of [[4, 10], [12, 20], [20, 30]]) { line(k, [[8, y], [23, y - 1], [30, e]], OUT, 8); line(k, [[8, y], [23, y - 1], [30, e]], d, 4); } });
    both((k) => curve(k, [5, -16], [10, -34], [4, -47], OUT, 3));
    both((k) => { curve(k, [8, -4], [25, 2], [28, -14], OUT, 14); curve(k, [8, -4], [25, 2], [28, -14], a, 7); });
    both((k) => at(k, 29, -27, 0.12, 1, (q) => {
      const claw = (z) => { z.beginPath(); z.moveTo(-5, 15); z.bezierCurveTo(-18, 8, -18, -12, -8, -21); z.bezierCurveTo(-7, -13, -4, -9, 0, -6); z.bezierCurveTo(0, -14, 3, -19, 8, -22); z.bezierCurveTo(21, -10, 18, 10, 6, 15); z.closePath(); };
      body(q, claw, a, (z) => { z.beginPath(); z.ellipse(10, 6, 9, 16, 0.2, 0, TAU); z.fillStyle = d; z.fill(); }); curve(q, [-11, -8], [-13, 0], [-8, 7], hi, 4);
    }));
    for (const r of [-1.25, 1.25, -0.65, 0.65, 0]) at(c, 0, 33, r, 1, (k) => { k.beginPath(); k.ellipse(0, 8, 6.2, 9.5, 0, 0, TAU); ink(k, r ? d : a, 3.2); });
    for (const [y, w] of [[33, 9], [26, 11.5], [18, 13.5]]) { body(c, ell(0, y, w, 7), a, (k) => { k.fillStyle = d; k.fillRect(3, y - 9, 20, 20); }, 3.4); curve(c, [-w * 0.6, y - 1], [-3, y - 4], [0, y - 4], l, 2.4); }
    body(c, (k) => smooth(k, [[0, -25], [13, -17], [17, 0], [12, 16], [0, 20], [-12, 16], [-17, 0], [-13, -17]]), a, (k) => { under(k, d, -4, -4, 15, 20); curve(k, [-11, 8], [0, 14], [11, 8], d, 3); curve(k, [-9, 4], [-11, -2], [-8, -7], hi, 4); });
    both((k) => { blob(k, 7.5, -17, 7, 7.5, '#fff', 3); blob(k, 7, -16.5, 2.8, 3.2, OUT, 0); });
    blob(c, 0, -4, 2.6, 3.2, OUT, 0);
  };
  reg('lobster', {
    raw(c) { lobster(c, '#34599f', '#1f3a78', '#6f97dc', '#8fb6f2'); },
    pot(c) { lobster(c, '#ff4218', '#cf1f12', '#ff9a5c', '#ffffff'); steam(c, -37, 30, 0.85); steam(c, 37, 32, 0.7); },
  });
})();
