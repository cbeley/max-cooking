// Food art, artist B. Every function draws centred at 0,0 inside a 100x100 box. Owner: Agent 4.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, shine, shade, rng } = A;

  // ---------- private helpers ----------
  /** Smooth closed path through points. */
  function smooth(c, pts) {
    const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.beginPath();
    const s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
    c.closePath();
  }
  /** Draw a path, fill it, run `inner` clipped to it, then outline on top. */
  function body(c, path, fill, inner, lw) {
    path(c); c.fillStyle = fill; c.fill();
    if (inner) { c.save(); path(c); c.clip(); inner(c); c.restore(); }
    path(c); ink(c, null, lw || 4);
  }
  const at = (c, x, y, r, f, s) => { c.save(); c.translate(x, y); c.rotate(r || 0); if (s) c.scale(s, s); f(c); c.restore(); };
  const line = (c, pts, col, w) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const curve = (c, a, col, w) => { c.beginPath(); c.moveTo(a[0], a[1]); a.length > 6 ? c.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]) : c.quadraticCurveTo(a[2], a[3], a[4], a[5]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const dot = (c, x, y, rx, ry, col, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); };
  /** Soft shade on the lower right of a clipped shape. */
  const under = (c, x, y, rx, ry, a) => { c.beginPath(); c.rect(-60, -60, 120, 120); c.ellipse(x, y, rx, ry, 0, 0, TAU, true); c.fillStyle = `rgba(60,10,60,${a || 0.22})`; c.fill('evenodd'); };
  /** Craggy golden crust outline around an ellipse. */
  function crustPts(seed, rx, ry, n, k) { const R = rng(seed), p = []; n = n || 18; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = 1 + (R() - 0.5) * (k || 0.2); p.push([Math.cos(a) * rx * r, Math.sin(a) * ry * r]); } return p; }
  const F = {}, reg = (id, map) => { F[id] = map; };
  /** Nearest known state: exact, then most shared steps, then raw. */
  function pick(map, state) {
    if (map[state]) return map[state];
    const want = String(state || 'raw').split('.'), keys = Object.keys(map);
    let best = keys[0], bs = -1;
    keys.forEach((k) => { const ks = k.split('.'); let s = ks.filter((v) => want.includes(v)).length * 4 - Math.abs(ks.length - want.length); if (ks[ks.length - 1] === want[want.length - 1]) s += 2; if (s > bs) { bs = s; best = k; } });
    return map[best];
  }
  function publish() { Object.keys(F).forEach((id) => { A.food[id] = (c, state, o) => { c.save(); try { pick(F[id], state)(c, o || {}); } finally { c.restore(); } }; }); }

  // ---------- more shared bits ----------
  /** Steam curl: white with a soft violet edge so it reads on light floors. */
  function steam(c, x, y, h) { const p = [x, y, x - h * 0.45, y - h * 0.35, x + h * 0.45, y - h * 0.6, x, y - h]; curve(c, p, 'rgba(120,80,150,.55)', 7); curve(c, p, '#fff', 4); }
  const grain = (c, x, y, r, s) => { s = s || 1; dot(c, x, y, 5.2 * s, 2.9 * s, '#8d7f9c', r); dot(c, x - 0.4, y - 0.5, 4.1 * s, 2 * s, '#fffdf4', r); };
  /** Noodle strand: dark edge, butter core, light glint. */
  function strand(c, a, w, edge) { curve(c, a, edge || '#c47a1c', w + 3.6); curve(c, a, '#ffd75e', w); c.save(); c.translate(-w * 0.14, -w * 0.2); curve(c, a, '#fff0a8', w * 0.34); c.restore(); }
  /** Fused shape: outline every blob, then fill every blob. */
  function cloud(c, bs, col, lw) { bs.forEach((b) => blob(c, b[0], b[1], b[2], b[3] || b[2], col, lw || 8)); bs.forEach((b) => blob(c, b[0], b[1], b[2], b[3] || b[2], col, 0)); }
  const cloudClip = (c, bs) => { c.beginPath(); bs.forEach((b) => { c.moveTo(b[0] + b[2], b[1]); c.ellipse(b[0], b[1], b[2], b[3] || b[2], 0, 0, TAU); }); c.clip(); };
  const heart = (k, s) => { k.beginPath(); k.moveTo(0, 20 * s); k.bezierCurveTo(-12 * s, 13 * s, -23 * s, 0, -19 * s, -11 * s); k.bezierCurveTo(-16 * s, -20 * s, -5 * s, -19 * s, 0, -12 * s); k.bezierCurveTo(5 * s, -19 * s, 16 * s, -20 * s, 19 * s, -11 * s); k.bezierCurveTo(23 * s, 0, 12 * s, 13 * s, 0, 20 * s); k.closePath(); };

  // ---------- RICE ----------
  reg('rice', {
    raw(c) {
      const heap = [[-13, -24, 12], [12, -25, 12], [0, -31, 13]];
      cloud(c, heap, '#fffdf4');
      [[-14, -28, 0.5], [-3, -36, -0.4], [11, -31, 0.8], [2, -26, 0.1], [-8, -22, -0.7], [18, -24, 0.3]].forEach((g) => grain(c, g[0], g[1], g[2], 0.95));
      const sack = (k) => { k.beginPath(); k.moveTo(-27, -18); k.bezierCurveTo(-24, -8, -40, 4, -38, 26); k.bezierCurveTo(-37, 44, -20, 43, 0, 43); k.bezierCurveTo(20, 43, 37, 44, 38, 26); k.bezierCurveTo(40, 4, 24, -8, 27, -18); k.closePath(); };
      body(c, sack, '#d9a563', (k) => {
        for (let i = -60; i < 60; i += 9) { line(k, [[i, -20], [i + 12, 50]], 'rgba(130,75,30,.28)', 1.8); line(k, [[-50, i], [50, i + 5]], 'rgba(130,75,30,.28)', 1.8); }
        under(k, -8, 4, 40, 40, 0.24);
      });
      rr(c, -31, -24, 62, 12, 6, '#efc78a'); shine(c, -14, -20, 11, 1.8, 0, 0.6);
      // rope
      curve(c, [-29, -3, 0, 6, 29, -3], OUT, 10); curve(c, [-29, -3, 0, 6, 29, -3], '#e2473f', 5);
      blob(c, 0, 20, 13, 13, '#fff6dd', 3); grain(c, -4, 19, 1.1, 1); grain(c, 4, 18, -0.9, 1); grain(c, 0, 26, 0.1, 1);
      grain(c, 35, 44, 0.3, 1.2); grain(c, 43, 39, -0.6, 1.2);
    },
    pot(c) {
      const bs = [[-29, 20, 17], [29, 20, 17], [0, 21, 24, 20], [-20, 3, 18], [20, 3, 18], [0, -8, 20], [-12, 24, 18, 17], [12, 24, 18, 17]];
      steam(c, -18, -22, 24); steam(c, 14, -27, 18);
      cloud(c, bs, '#ffffff');
      c.save(); cloudClip(c, bs); under(c, -7, -2, 46, 36, 0.13); c.restore();
      [[-24, 2, 0.5], [-8, -14, -0.5], [9, -8, 0.6], [24, 4, -0.7], [-33, 20, -0.3], [-14, 16, 0.9], [2, 8, 0.1], [13, 22, -0.6], [33, 22, 0.5], [-3, 30, 0.2], [-22, 31, -0.4], [22, 33, 0.2]].forEach((g) => { dot(c, g[0] + 0.6, g[1] + 1.3, 5.6, 3, '#c9c0d6', g[2]); dot(c, g[0], g[1], 5, 2.5, '#fffef8', g[2]); });
    },
  });

  // ---------- NORI ----------
  reg('seaweed', {
    raw(c) {
      const sq = (k) => { k.beginPath(); k.roundRect(-32, -32, 64, 64, 3); };
      at(c, 5, -2, 0.3, (k) => body(k, sq, '#174436', (j) => { for (let i = -28; i < 34; i += 9) line(j, [[i, -34], [i, 34]], 'rgba(60,170,130,.28)', 1.6); }));
      at(c, -4, 2, -0.12, (k) => {
        const p = (j) => { j.beginPath(); j.moveTo(-33, -33); j.lineTo(13, -33); j.lineTo(33, -13); j.lineTo(33, 33); j.lineTo(-33, 33); j.closePath(); };
        body(k, p, '#1f5a45', (j) => {
          const R = rng(9); for (let i = 0; i < 26; i++) dot(j, (R() - 0.5) * 64, (R() - 0.5) * 64, 2 + R() * 3, 1 + R() * 2, i % 2 ? '#174436' : '#2b7358', R() * 3);
          line(j, [[-26, 6], [4, -26]], '#57c9a0', 4); line(j, [[-22, 16], [14, -22]], '#57c9a0', 2.2); line(j, [[10, 30], [30, 8]], 'rgba(87,201,160,.6)', 2.5);
        });
        k.beginPath(); k.moveTo(13, -33); k.quadraticCurveTo(10, -12, 13, -8); k.quadraticCurveTo(20, -13, 33, -13); k.closePath(); ink(k, '#49a583', 3.5);
      });
    },
  });

  // ---------- NOODLES ----------
  reg('noodle', {
    raw(c) {
      const p = (k) => { k.beginPath(); k.moveTo(-29, -42); [-19, -9, 1, 11, 21, 29].forEach((x, i) => k.lineTo(x, i % 2 ? -42 : -46)); k.bezierCurveTo(18, -14, 14, -6, 14, 2); k.bezierCurveTo(14, 12, 20, 26, 28, 43); [19, 9, -1, -11, -21, -28].forEach((x, i) => k.lineTo(x, i % 2 ? 43 : 46)); k.bezierCurveTo(-20, 26, -14, 12, -14, 2); k.bezierCurveTo(-14, -6, -18, -14, -29, -42); k.closePath(); };
      body(c, p, '#ffe590', (k) => {
        for (let i = -3; i <= 3; i++) curve(k, [i * 9, -48, i * 3.2, -4, i * 3.2, 4, i * 9, 48], i > 0 ? '#c98a2c' : '#e0a843', 2.4);
        curve(k, [-19, -48, -8, -4, -8, 4, -19, 48], '#fffbe0', 2.6); curve(k, [8, -46, 12, -4, 12, 4, 24, 48], 'rgba(90,20,60,.14)', 14);
      });
      rr(c, -20, -10, 40, 21, 4, '#f03a3e'); c.fillStyle = '#c21f38'; c.fillRect(-18, 4.5, 36, 4.5); dot(c, 0, -0.5, 6, 6, '#fff4d8'); dot(c, 0, -0.5, 2.6, 2.6, '#f03a3e'); shine(c, -12, -5, 5, 1.8, 0, 0.7);
    },
    pot(c) {
      // loose ends and loops that break the silhouette
      strand(c, [10, -10, 30, -34, 54, -14, 34, 8], 7.5, OUT); strand(c, [-20, 32, -33, 45, -44, 42, -43, 33], 7.5, OUT);
      const bumps = [[-29, 16, 17, 15], [29, 16, 17, 15], [-13, 28, 20, 14], [14, 28, 20, 14], [0, 4, 34, 25], [0, -12, 18, 15]];
      cloud(c, bumps, '#c47a1c');
      c.save(); cloudClip(c, bumps);
      const N = (a) => strand(c, a, 7, '#b8701a');
      for (let i = 0; i < 4; i++) { N([-46, 2 + i * 9, -20, 24 + i * 9, 4, 22 + i * 9, 14, 8 + i * 9]); N([46, 0 + i * 9, 24, 26 + i * 9, 4, 30 + i * 8, -8, 18 + i * 9]); }
      N([-34, 4, -14, 20, 16, 20, 34, 2]); N([-30, -5, -12, 12, 14, 12, 30, -6]); N([-24, -14, -10, 4, 12, 4, 24, -14]);
      under(c, -6, 0, 46, 38, 0.15); c.restore();
      strand(c, [-18, -8, -22, -30, 18, -32, 17, -10], 7, OUT); strand(c, [17, -10, 14, 2, -10, 2, -9, -10], 7, '#b8701a'); strand(c, [-9, -10, -7, -19, 8, -19, 7, -10], 6, '#b8701a');
      strand(c, [2, -24, -6, -52, 22, -50, 14, -27], 6, OUT);
      shine(c, -28, 9, 5, 2, 0.6, 0.85); shine(c, 25, 10, 5, 2, -0.6, 0.7);
    },
  });

  // ---------- PORK ----------
  const rasher = (c, col) => {
    const p = (k) => { k.beginPath(); k.moveTo(-34, -11); k.bezierCurveTo(-18, -19, -10, -5, 4, -11); k.bezierCurveTo(16, -17, 26, -9, 35, -12); k.quadraticCurveTo(39, 0, 35, 11); k.bezierCurveTo(22, 15, 14, 7, 2, 12); k.bezierCurveTo(-12, 18, -20, 6, -35, 12); k.quadraticCurveTo(-39, 0, -34, -11); k.closePath(); };
    body(c, p, col, (k) => {
      const w = (y, h, cc) => { k.beginPath(); k.moveTo(-42, y); k.bezierCurveTo(-18, y - 9, -10, y + 6, 4, y); k.bezierCurveTo(16, y - 6, 26, y + 2, 42, y - 1); k.strokeStyle = cc; k.lineWidth = h; k.stroke(); };
      w(-10, 7, '#fff3ec'); w(3, 5.5, '#fff3ec'); w(12, 4, '#f0587e');
    });
  };
  const chashu = (c, r) => {
    const p = (k) => smooth(k, crustPts(21, r * 1.07, r * 0.98, 12, 0.08));
    body(c, p, '#8f3d12', (k) => {
      dot(k, 0.5, -0.5, r * 0.8, r * 0.73, '#fff0dc'); dot(k, 0.5, 0, r * 0.67, r * 0.6, '#f09a8c');
      // lean meat wrapped round one fat seam, so it reads as rolled pork and not pastry
      k.beginPath(); k.moveTo(r * 0.62, -r * 0.12); k.bezierCurveTo(r * 0.3, -r * 0.62, -r * 0.5, -r * 0.4, -r * 0.36, r * 0.06); k.bezierCurveTo(-r * 0.26, r * 0.36, r * 0.2, r * 0.3, r * 0.12, 0); k.strokeStyle = '#fff0dc'; k.lineWidth = r * 0.17; k.lineCap = 'round'; k.stroke();
      [[0.3, 0.3], [-0.12, 0.46], [0.36, -0.02], [-0.5, -0.12]].forEach((q) => dot(k, q[0] * r, q[1] * r, r * 0.1, r * 0.05, '#c8604f', 0.4));
    });
    k2(c, r);
  };
  const k2 = (c, r) => { c.beginPath(); c.ellipse(0, 0, r * 0.94, r * 0.87, 0, 3.4, 4.9); c.strokeStyle = '#ffc56b'; c.lineWidth = r * 0.12; c.lineCap = 'round'; c.stroke(); };
  reg('pork', {
    raw(c) {
      A.poly(c, [[-42, -10], [-24, -32], [44, -32], [42, 8], [28, 32], [-42, 32]], '#e8607f', 4);
      A.poly(c, [[-42, -10], [-24, -32], [44, -32], [28, -10]], '#ffb3c2', 3); A.poly(c, [[28, -10], [44, -32], [42, 10], [28, 32]], '#d24a6f', 3);
      const f = (k) => { k.beginPath(); k.roundRect(-43, -11, 72, 44, 5); };
      body(c, f, '#ff8fa8', (k) => {
        const w = (y, h, col) => { k.beginPath(); k.moveTo(-46, y); k.bezierCurveTo(-25, y - 7, -15, y + 7, 0, y); k.bezierCurveTo(12, y - 5, 20, y + 4, 34, y); k.strokeStyle = col; k.lineWidth = h; k.stroke(); };
        w(-7, 8, '#fff6ee'); w(8, 8, '#fff6ee'); w(16, 3.5, '#f0587e'); w(24, 6, '#fff6ee'); w(33, 5, '#f0b98f');
      });
      line(c, [[34, -8], [40, -16]], '#ffd9dd', 4); line(c, [[34, 12], [39, 4]], '#ffd9dd', 4); shine(c, -2, -25, 18, 2.6, 0, 0.8);
    },
    chopped(c) { at(c, 3, -24, -0.14, (k) => rasher(k, '#ff7f9d')); at(c, -2, 0, 0.06, (k) => rasher(k, '#ff8fa8')); at(c, 2, 25, -0.08, (k) => rasher(k, '#ff9db2')); },
    'chopped.pan'(c) { smooth(c, [[-44, 28], [-20, 36], [0, 32], [24, 37], [45, 28], [42, 43], [10, 45], [-14, 47], [-43, 43]]); ink(c, '#c25a14', 4); at(c, 18, -21, 0.3, (k) => chashu(k, 25)); at(c, -20, -5, -0.2, (k) => chashu(k, 26)); at(c, 14, 17, 0.15, (k) => chashu(k, 27)); shine(c, -24, 37, 8, 2, 0.1, 0.8); },
    grill(c) {
      c.scale(0.95, 0.97); const cols = ['#e2401c', '#f4652c', '#d23516', '#f88038'], R = rng(77);
      const heap = [[-6, -31, 0.2], [12, -25, -0.5], [-20, -18, -0.7], [4, -14, 0.5], [25, -10, 0.7], [-30, 0, 0.3], [-10, 0, -0.5], [14, 3, 0.1], [33, 8, -0.4], [-33, 19, -0.5], [-16, 16, 0.6], [3, 19, -0.3], [22, 20, 0.5], [35, 28, 0.1], [-25, 33, 0.2], [-3, 34, 0.1], [17, 35, -0.2]];
      smooth(c, [[-30, 8], [-12, -24], [8, -28], [26, -6], [38, 24], [26, 38], [-26, 38], [-38, 24]]); ink(c, '#8f1f12', 4);
      heap.forEach(([x, y, r], i) => at(c, x, y, r, (k) => {
        const w = 9 + R() * 6, h = 6.5 + R() * 3, b = (R() - 0.5) * 9, tip = i % 3;
        const p = (j) => { j.beginPath(); j.moveTo(-w, -h * 0.5); j.bezierCurveTo(-w * 0.4, -h * 1.5 + b, w * 0.4, -h * 0.6 + b, w, -h); j.quadraticCurveTo(w + 3, 0, w - 2, h * 0.8); j.bezierCurveTo(w * 0.3, h * 0.6 + b, -w * 0.3, h * 1.5 + b * 0.6, -w - 1, h * 0.7); j.closePath(); };
        body(k, p, cols[i % 4], (j) => { if (tip !== 1) dot(j, w + 1, 0, 5, 12, '#2e0f12'); if (tip !== 0) dot(j, -w, h * 0.6, 5.5, 6, '#4a1512'); curve(j, [-w * 0.7, -h * 0.3, 0, -h * 0.7 + b, w * 0.45, -h * 0.35], '#ffc07a', 2.2); }, 3);
      }));
      [[-28, -12], [20, -29], [39, 14]].forEach((q) => dot(c, q[0], q[1], 1.6, 1.6, '#ffb03a'));
    },
  });

  // ---------- SHRIMP ----------
  const tailFan = (c, a, b) => { [-0.75, 0.75, 0].forEach((r) => at(c, 0, 0, r, (k) => { k.beginPath(); k.moveTo(-3, 2); k.quadraticCurveTo(-10, -14, 0, -22); k.quadraticCurveTo(10, -14, 3, 2); k.closePath(); ink(k, r ? a : b, 3.5); })); };
  reg('shrimp', {
    raw(c) {
      const N = 24, cx = 2, cy = 4, pt = (t, o) => { const a = -2.35 + t * 4.5, w = 14.5 * (1 - t * 0.62), r = 25 + o * w; return [cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r]; };
      // whiskers, legs, tail
      curve(c, [-18, -28, -42, -46, -45, -14], OUT, 4); curve(c, [-18, -28, -42, -46, -45, -14], '#e8827a', 1.8);
      curve(c, [-16, -20, -40, -24, -37, 4], OUT, 4); curve(c, [-16, -20, -40, -24, -37, 4], '#e8827a', 1.8);
      for (let i = 0; i < 5; i++) { const a = pt(0.2 + i * 0.12, -0.8), b = pt(0.23 + i * 0.12, -1.55); line(c, [a, b], OUT, 6); line(c, [a, b], '#f2a99f', 2.6); }
      const e = pt(1, 0); at(c, e[0], e[1], -2.0, (k) => tailFan(k, '#e8827a', '#ffab9c'));
      const p = (k) => { k.beginPath(); const h = pt(0, 0); k.moveTo(h[0] - 10, h[1] + 5); for (let i = 0; i <= N; i++) k.lineTo(...pt(i / N, 1)); for (let i = N; i >= 0; i--) k.lineTo(...pt(i / N, -1)); k.closePath(); };
      body(c, p, '#9cc3cf', (k) => {
        k.beginPath(); for (let i = 0; i <= N; i++) k.lineTo(...pt(i / N, 0.95)); k.strokeStyle = '#6f97a8'; k.lineWidth = 8; k.stroke();
        k.beginPath(); for (let i = 1; i <= N; i++) k.lineTo(...pt(i / N, 0.2)); k.strokeStyle = 'rgba(232,247,250,.85)'; k.lineWidth = 4; k.stroke();
        for (let i = 1; i < 7; i++) { const t = 0.12 + i * 0.125, a = pt(t, 1.1), m = pt(t + 0.05, 0), b = pt(t, -1.1); curve(k, [a[0], a[1], m[0], m[1], b[0], b[1]], '#47708a', 2.8); }
      });
      const h = pt(0.09, 0.1); dot(c, h[0], h[1], 5.2, 5.6, OUT); shine(c, h[0] - 1.6, h[1] - 2, 1.9, 1.9, 0, 1);
    },
    fryer(c) {
      c.rotate(0.78); 
      at(c, 0, -27, 0, (k) => { k.scale(1.35, 1.2); tailFan(k, '#ff5338', '#ff8660'); });
      const R = rng(12), bs = []; for (let i = 0; i < 8; i++) { const y = -19 + i * 8, w = 12 + Math.sin((i + 1.4) / 8.6 * Math.PI) * 7; [-1, 1].forEach((s) => bs.push([s * (w - 5) + (R() - 0.5) * 4, y + (R() - 0.5) * 5, 6 + R() * 2.6, 5 + R() * 2])); bs.push([0, y, w - 4, 7]); }
      // crisp batter flicks
      const fl = [[-21, -8, -0.4], [22, -2, 0.5], [-23, 12, -0.2], [22, 18, 0.5], [-19, 31, -0.7], [17, 35, 0.9], [2, 45, 1.6]];
      const flick = (k, f, lw) => at(k, f[0], f[1], 0, (j) => { const s = f[0] > 5 ? 1 : f[0] < -5 ? -1 : 0; j.beginPath(); if (s) { j.moveTo(-s * 7, -5); j.lineTo(s * 5, f[2] * 5 - 2); j.lineTo(-s * 7, 5); } else { j.moveTo(-5, -8); j.lineTo(1, 2); j.lineTo(6, -8); } j.closePath(); j.lineJoin = 'round'; if (lw) { j.strokeStyle = OUT; j.lineWidth = lw; j.stroke(); } j.fillStyle = '#ffcf6b'; j.fill(); });
      fl.forEach((f) => flick(c, f, 8)); cloud(c, bs, '#ffcf6b'); fl.forEach((f) => flick(c, f, 0));
      c.save(); cloudClip(c, bs); dot(c, 17, 16, 10, 40, 'rgba(216,120,20,.45)');
      const Q = rng(5); for (let i = 0; i < 20; i++) { const x = (Q() - 0.5) * 30, y = -22 + i * 3.3; curve(c, [x - 5, y + 2, x, y - 5, x + 5, y + 1], i % 3 ? '#dd8c22' : '#fff6cf', 2.6); } c.restore();
      shine(c, -10, 4, 2.6, 11, 0.05, 0.85);
    },
  });

  // ---------- DOUGH ----------
  reg('dough', {
    raw(c) {
      [[-38, 34, 7], [38, 35, 8], [-27, 40, 6], [26, 41, 6]].forEach((b) => dot(c, b[0], b[1], b[2], b[2] * 0.6, 'rgba(255,255,255,.95)'));
      const p = (k) => smooth(k, [[-42, 16], [-40, -12], [-20, -32], [8, -35], [32, -22], [43, 4], [38, 30], [14, 38], [-22, 38]]);
      body(c, p, '#f8e9cd', (k) => { under(k, -7, -5, 44, 38, 0.15); });
      dot(c, 5, -8, 13, 10, '#c9a67c', -0.2); dot(c, 6, -5, 11.5, 7.5, '#e6cba4', -0.2); c.beginPath(); c.ellipse(5, -8, 13, 10, -0.2, 2.9, 6.1); c.strokeStyle = '#8f6a4c'; c.lineWidth = 2.6; c.stroke();
      shine(c, -22, -15, 9, 5, -0.7, 0.95); curve(c, [-28, 20, -20, 27, -9, 27], '#d6b78c', 3); curve(c, [22, 18, 27, 14, 28, 7], '#d6b78c', 3);
    },
    oven(c) {
      // Tall slashed loaf: the pale open slashes keep it apart from the burger bun and the spotted grilled tortilla.
      const foot = (k) => { k.beginPath(); k.moveTo(-42, 8); k.quadraticCurveTo(-52, 22, -44, 32); for (let i = 0; i < 7; i++) k.quadraticCurveTo(-44 + (i + 0.5) * 12.57, 43 + (i % 2) * 5, -44 + (i + 1) * 12.57, 34 - (i === 6 ? 2 : 0)); k.quadraticCurveTo(52, 22, 42, 8); k.closePath(); };
      body(c, foot, '#b9621f', (k) => { curve(k, [-48, 26, 0, 42, 48, 26], '#ffd48a', 3); curve(k, [-48, 34, 0, 50, 48, 34], '#ffd48a', 2.4); });
      const p = (k) => { k.beginPath(); k.moveTo(-46, 12); k.bezierCurveTo(-50, -20, -30, -44, -2, -44); k.bezierCurveTo(30, -44, 50, -20, 46, 12); k.bezierCurveTo(42, 27, 22, 30, 0, 30); k.bezierCurveTo(-22, 30, -42, 27, -46, 12); k.closePath(); };
      body(c, p, '#ee9a30', (k) => { under(k, -7, -8, 46, 38, 0.24); dot(k, -12, -16, 28, 20, 'rgba(255,205,95,.65)', -0.4); });
      [[-21, -2, 15], [2, -8, 19], [25, -4, 15]].forEach(([x, y, h]) => at(c, x, y, 0.42, (k) => {
        const s = (w, l) => { k.beginPath(); k.moveTo(0, -l); k.quadraticCurveTo(w, 0, 0, l); k.quadraticCurveTo(-w, 0, 0, -l); k.closePath(); };
        s(15, h + 4); k.fillStyle = '#a04a14'; k.fill(); s(11, h + 1); k.fillStyle = '#ffe9b8'; k.fill(); curve(k, [2, -h * 0.6, 5, 0, 2, h * 0.6], '#e9b768', 2.4);
      }));
      [[-34, 12, 3.2], [36, 14, 3], [-9, 22, 2.6], [13, 21, 3], [13, -34, 2.4]].forEach((b) => { dot(c, b[0], b[1], b[2], b[2] * 0.75, '#b4591c'); });
      shine(c, -30, -19, 4, 8.5, 0.65, 0.95); shine(c, -18, -33, 4, 2.2, -0.5, 0.9);
    },
  });

  // ---------- TOMATO ----------
  const tomSlice = (c, r) => {
    blob(c, 0, 0, r, r * 0.96, '#ff3d2b', 3.8); dot(c, 0, 0, r * 0.8, r * 0.76, '#ff8a6a');
    for (let i = 0; i < 5; i++) at(c, 0, 0, i * TAU / 5 + 0.3, (k) => { k.beginPath(); k.moveTo(0, -r * 0.2); k.quadraticCurveTo(-r * 0.42, -r * 0.5, -r * 0.18, -r * 0.68); k.quadraticCurveTo(0, -r * 0.76, r * 0.18, -r * 0.68); k.quadraticCurveTo(r * 0.42, -r * 0.5, 0, -r * 0.2); k.fillStyle = '#e0241f'; k.fill(); dot(k, -2.6, -r * 0.52, 1.7, 2.8, '#ffe9a0', 0.3); dot(k, 2.8, -r * 0.55, 1.7, 2.8, '#ffe9a0', -0.3); });
    c.beginPath(); c.ellipse(0, 0, r * 0.88, r * 0.84, 0, 3.4, 4.6); c.strokeStyle = '#ffd0c0'; c.lineWidth = 2.6; c.stroke();
  };
  reg('tomato', {
    raw(c) {
      const p = (k) => smooth(k, [[-45, 8], [-40, -20], [-20, -30], [0, -24], [20, -30], [40, -20], [45, 8], [34, 34], [8, 43], [-8, 43], [-34, 34]]);
      body(c, p, '#ff4631', (k) => { under(k, -9, -2, 46, 40, 0.25); });
      shine(c, -24, -5, 7, 12, 0.45, 0.9); shine(c, -16, 13, 3, 4, 0.4, 0.8);
      c.save(); c.translate(2, -22); line(c, [[0, 0], [4, -15]], OUT, 12); line(c, [[0, 0], [4, -15]], '#2f8f3a', 5.5);
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - 1.25, r = i % 2 ? 7 : 24; c.lineTo(Math.cos(a) * r, 1 + Math.sin(a) * r * 0.62); } c.closePath(); ink(c, '#43b649', 3.8); line(c, [[-12, 3], [-3, 1]], '#9be36f', 2.6); c.restore();
    },
    chopped(c) { at(c, 18, -17, 0.4, (k) => tomSlice(k, 25)); at(c, -19, -9, 0, (k) => tomSlice(k, 26)); at(c, 9, 19, 0.8, (k) => tomSlice(k, 27)); },
    pot(c) {
      const p = (k) => { k.beginPath(); k.moveTo(-44, 8); k.bezierCurveTo(-44, -4, -36, -8, -31, -10); k.bezierCurveTo(-29, -18, -39, -22, -37, -30); k.bezierCurveTo(-34, -38, -24, -35, -23, -27); k.bezierCurveTo(-22, -20, -19, -18, -15, -18); k.bezierCurveTo(-8, -20, -11, -30, -9, -37); k.bezierCurveTo(-7, -45, 4, -45, 5, -37); k.bezierCurveTo(6, -30, 4, -20, 12, -18); k.bezierCurveTo(19, -18, 18, -25, 22, -30); k.bezierCurveTo(27, -37, 37, -33, 36, -25); k.bezierCurveTo(35, -19, 29, -17, 31, -10); k.bezierCurveTo(40, -6, 45, 0, 44, 10); k.bezierCurveTo(43, 20, 34, 18, 31, 24); k.bezierCurveTo(30, 34, 28, 40, 22, 38); k.bezierCurveTo(16, 36, 19, 26, 12, 25); k.bezierCurveTo(5, 24, 4, 28, -4, 27); k.bezierCurveTo(-10, 27, -8, 45, -17, 45); k.bezierCurveTo(-26, 45, -22, 28, -29, 24); k.bezierCurveTo(-38, 22, -44, 18, -44, 8); k.closePath(); };
      body(c, p, '#e8201c', (k) => { dot(k, 0, 26, 50, 12, 'rgba(120,0,30,.32)'); dot(k, 0, -2, 28, 9, '#b3101c'); dot(k, 1, 1, 24, 6.5, '#ff4a30'); });
      shine(c, -33, 5, 3.5, 7, 0.5, 0.9); shine(c, -17, 36, 2, 5, 0, 0.8); shine(c, -3, -28, 1.8, 6, 0.15, 0.8); shine(c, 25, 29, 1.6, 4, 0, 0.7); shine(c, -8, 0, 8, 2, 0, 0.7);
      blob(c, 18, -41, 4, 4.6, '#ff4a30', 3); dot(c, 8, 13, 4, 2, '#3fae49', 0.5); dot(c, 28, 8, 4, 2, '#3fae49', -0.5); dot(c, -13, 17, 4, 2, '#3fae49', -0.3);
    },
  });

  // ---------- MUSHROOM ----------
  const mushSlice = (c, o) => {
    const p = (k) => { k.beginPath(); k.moveTo(-23, 3); k.bezierCurveTo(-25, -27, 25, -27, 23, 3); k.bezierCurveTo(22, 11, 11, 9, 8, 5); k.bezierCurveTo(7, 12, 11, 19, 8, 23); k.quadraticCurveTo(0, 27, -8, 23); k.bezierCurveTo(-11, 19, -7, 12, -8, 5); k.bezierCurveTo(-11, 9, -22, 11, -23, 3); k.closePath(); };
    body(c, p, o.fill, (k) => { p(k); k.strokeStyle = o.rim; k.lineWidth = o.rw; k.stroke(); curve(k, [-15, 0, -8, -5, -4, 4], o.gill, 3); curve(k, [15, 0, 8, -5, 4, 4], o.gill, 3); if (o.glaze) { dot(k, 5, -6, 7, 4, '#4a1d0c', 0.2); dot(k, 1, 16, 4, 5, '#4a1d0c'); } }, 3.8);
    shine(c, -9, -11, 5.5, 2.4, -0.5, o.glaze ? 0.95 : 0.8); if (o.glaze) shine(c, -3, 14, 1.6, 4, 0, 0.6);
  };
  const four = (c, o) => { at(c, -22, -17, -0.35, (k) => mushSlice(k, o)); at(c, 21, -18, 0.3, (k) => mushSlice(k, o)); at(c, -20, 19, -0.1, (k) => mushSlice(k, o)); at(c, 21, 20, 0.25, (k) => mushSlice(k, o)); };
  reg('mushroom', {
    raw(c) {
      const st = (k) => { k.beginPath(); k.moveTo(-14, 2); k.bezierCurveTo(-12, 18, -22, 28, -19, 38); k.quadraticCurveTo(0, 49, 19, 38); k.bezierCurveTo(22, 28, 12, 18, 14, 2); k.closePath(); };
      body(c, st, '#fff0d6', (k) => { dot(k, 15, 25, 9, 26, 'rgba(120,60,60,.22)'); });
      blob(c, 0, 5, 34, 9, '#8a5a48', 4); for (let i = -3; i <= 3; i++) line(c, [[i * 6, 4], [i * 9, 11]], '#e7c3a0', 2);
      const cap = (k) => { k.beginPath(); k.moveTo(-44, 0); k.bezierCurveTo(-46, -54, 46, -54, 44, 0); k.bezierCurveTo(42, 12, 24, 3, 0, 3); k.bezierCurveTo(-24, 3, -42, 12, -44, 0); k.closePath(); };
      body(c, cap, '#cf9a6c', (k) => { under(k, -8, -12, 44, 30, 0.22); dot(k, 14, -22, 7, 5, '#e6bd92', 0.4); dot(k, 29, -9, 4.5, 3.5, '#e6bd92'); dot(k, -3, -10, 5, 3.6, '#e6bd92'); });
      shine(c, -23, -22, 9, 5, -0.7, 0.9);
    },
    chopped(c) { four(c, { fill: '#fff3dd', rim: '#cf9a6c', rw: 8, gill: '#b98a6c' }); },
    'chopped.pan'(c) {
      smooth(c, [[-46, 24], [-30, 14], [0, 10], [30, 14], [46, 24], [42, 42], [14, 45], [-12, 42], [-40, 44]]); ink(c, '#ffb52e', 4); shine(c, -34, 33, 5, 2, 0.2, 0.9); shine(c, 35, 35, 4, 1.8, -0.2, 0.9);
      const o = { fill: '#8f4318', rim: '#e08a2a', rw: 5.5, gill: '#45180b', glaze: 1 };
      at(c, -23, -8, -0.45, (k) => mushSlice(k, o), 0.98); at(c, 23, -8, 0.45, (k) => mushSlice(k, o), 0.98); at(c, 0, -21, 0, (k) => mushSlice(k, o), 1.02); at(c, 1, 13, 0.06, (k) => mushSlice(k, o), 1.12);
    },
  });

  // ---------- BASIL ----------
  const cup = (c, l, w, col) => {
    const p = (k) => { k.beginPath(); k.moveTo(0, l / 2); k.bezierCurveTo(-w * 1.05, l * 0.36, -w * 0.95, -l * 0.3, 0, -l / 2); k.bezierCurveTo(w * 0.95, -l * 0.3, w * 1.05, l * 0.36, 0, l / 2); k.closePath(); };
    body(c, p, col, (k) => { k.beginPath(); k.moveTo(0, l / 2); k.quadraticCurveTo(w * 0.25, 0, 0, -l / 2); k.lineTo(l, -l); k.lineTo(l, l); k.closePath(); k.fillStyle = 'rgba(0,70,60,.3)'; k.fill(); curve(k, [0, l / 2, w * 0.25, 0, 0, -l / 2.3], '#c9f59a', 3); [-0.12, 0.14].forEach((t) => { curve(k, [2, l * t + 6, -w * 0.3, l * t, -w * 0.52, l * t - 5], '#a5e67c', 2); curve(k, [3, l * t + 6, w * 0.35, l * t, w * 0.55, l * t - 5], '#8bd672', 2); }); });
    shine(c, -w * 0.36, -l * 0.16, w * 0.12, l * 0.1, 0.35, 0.75);
  };
  reg('basil', {
    raw(c) {
      curve(c, [0, 8, 2, 30, 7, 43], OUT, 11); curve(c, [0, 8, 2, 30, 7, 43], '#7cc04b', 5);
      at(c, 0, -24, 0.05, (k) => cup(k, 44, 21, '#1f9146')); at(c, -25, -13, -0.95, (k) => cup(k, 40, 19, '#259c48')); at(c, 25, -13, 0.95, (k) => cup(k, 40, 19, '#1f9146'));
      at(c, -18, 15, -1.95, (k) => cup(k, 48, 25, '#34bb50')); at(c, 20, 14, 1.9, (k) => cup(k, 46, 25, '#2fae4a'));
    },
  });

  // ---------- CHOCOLATE ----------
  reg('chocolate', {
    raw(c) {
      c.rotate(0.14); c.scale(0.97, 0.97);
      const p = (k) => { k.beginPath(); k.moveTo(-29, -43); k.lineTo(8, -43); k.bezierCurveTo(8, -34, 15, -35, 15, -29); k.bezierCurveTo(22, -31, 22, -22, 29, -23); k.lineTo(29, 40); k.lineTo(-29, 40); k.closePath(); };
      body(c, p, '#5a2a1c', (k) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) { const X = -26 + x * 27, Y = -40 + y * 25; k.beginPath(); k.roundRect(X, Y, 25, 22, 3); k.fillStyle = '#7d4029'; k.fill(); k.beginPath(); k.roundRect(X + 5, Y + 5, 15, 12, 2); k.fillStyle = '#8f4d31'; k.fill(); line(k, [[X + 3, Y + 18], [X + 3, Y + 3], [X + 21, Y + 3]], '#c07a52', 2.4); } });
      const f = (k) => { k.beginPath(); k.moveTo(-34, 10); k.lineTo(-22, 17); k.lineTo(-11, 6); k.lineTo(2, 16); k.lineTo(14, 7); k.lineTo(24, 15); k.lineTo(34, 5); k.lineTo(33, 44); k.lineTo(-33, 44); k.closePath(); };
      body(c, f, '#8c4ff0', (k) => { A.poly(k, [[-34, 44], [-11, 6], [2, 16], [-12, 44]], '#b58bff', 0); A.poly(k, [[14, 7], [24, 15], [20, 44], [6, 44]], '#b58bff', 0); A.poly(k, [[24, 15], [34, 5], [34, 44], [20, 44]], '#6a32c9', 0); });
      shine(c, -21, 29, 2.2, 8, 0.4, 0.85);
    },
    oven(c) {
      const p = (k) => { k.beginPath(); k.moveTo(-36, -14); k.lineTo(-31, 30); k.quadraticCurveTo(0, 43, 31, 30); k.lineTo(36, -14); k.closePath(); };
      steam(c, 24, -27, 18);
      body(c, p, '#4c2118', (k) => { under(k, -10, 0, 38, 44, 0.3); for (let i = -2; i <= 2; i++) line(k, [[i * 15, 0], [i * 13, 44]], 'rgba(130,70,45,.6)', 3); });
      const top = (k) => smooth(k, crustPts(44, 41, 20, 13, 0.1).map((q) => [q[0], q[1] - 15]));
      body(c, top, '#6b3524', (k) => { line(k, [[-34, -20], [-24, -15], [-18, -20]], '#2e110c', 3); line(k, [[34, -14], [24, -18], [20, -26]], '#2e110c', 3); curve(k, [-32, -24, -18, -33, 2, -32], '#a5613f', 3.4); });
      const lava = (k) => { k.beginPath(); k.moveTo(-18, -16); k.bezierCurveTo(-18, -28, 18, -28, 19, -15); k.bezierCurveTo(20, -4, 16, 2, 17, 12); k.bezierCurveTo(17, 22, 9, 22, 8, 13); k.bezierCurveTo(7, 8, 4, 8, 3, 14); k.bezierCurveTo(3, 26, 10, 34, 22, 38); k.bezierCurveTo(18, 47, -24, 47, -26, 39); k.bezierCurveTo(-14, 34, -10, 22, -11, 10); k.bezierCurveTo(-12, 0, -18, -6, -18, -16); k.closePath(); };
      body(c, lava, '#a14a1c', (k) => { dot(k, 0, -15, 14, 5.5, '#6e2a10'); dot(k, 1, -13, 10, 3.5, '#d9742e'); dot(k, 12, 38, 22, 5, 'rgba(70,15,10,.35)'); });
      line(c, [[-6, 0], [-5, 18]], '#ffd9a8', 3.4); shine(c, -13, 39.5, 6, 1.8, -0.1, 0.85); shine(c, 13, 8, 1.6, 4, 0, 0.8);
    },
    pot(c) {
      const p = (k) => { k.beginPath(); k.moveTo(-45, 14); k.bezierCurveTo(-46, 0, -30, -6, -17, -8); k.bezierCurveTo(-13, -18, -13, -28, -2, -37); k.bezierCurveTo(8, -45, 22, -42, 22, -32); k.bezierCurveTo(22, -25, 13, -25, 12, -30); k.bezierCurveTo(5, -24, 11, -14, 17, -8); k.bezierCurveTo(32, -6, 46, 0, 45, 13); k.bezierCurveTo(44, 24, 34, 20, 32, 28); k.bezierCurveTo(31, 38, 20, 38, 19, 30); k.bezierCurveTo(17, 25, 8, 27, 4, 28); k.bezierCurveTo(-1, 30, 0, 45, -9, 45); k.bezierCurveTo(-18, 45, -14, 31, -21, 28); k.bezierCurveTo(-32, 25, -44, 24, -45, 14); k.closePath(); };
      body(c, p, '#6f3018', (k) => { dot(k, 0, 30, 52, 14, 'rgba(45,10,15,.4)'); k.lineWidth = 4; [[34, 12], [23, 7]].forEach((e, i) => { k.beginPath(); k.ellipse(0, 8, e[0], e[1], 0, i ? 0.3 : 3.3, i ? 3.4 : 6); k.strokeStyle = i ? '#4a1a10' : '#a8552c'; k.lineCap = 'round'; k.stroke(); }); dot(k, 14, -12, 5, 16, 'rgba(45,10,15,.35)', -0.3); });
      curve(c, [-8, -8, -8, -26, 4, -34], '#e9a877', 4); shine(c, -32, 9, 7, 3, -0.4, 0.85); shine(c, -8, 35, 1.9, 5, 0, 0.75); shine(c, 26, 29, 1.6, 3.4, 0, 0.7);
    },
  });

  // ---------- ICE CREAM ----------
  const scoop = (c, x, y, r, col) => at(c, x, y, 0, (k) => {
    const p = (j) => { j.beginPath(); j.arc(0, 0, r, Math.PI, 0); const n = 5, w = (r * 2 + 6) / n; j.lineTo(r + 3, 5); for (let i = 0; i < n; i++) j.quadraticCurveTo(r + 3 - (i + 0.5) * w, 5 + (i % 2 ? 13 : 17), r + 3 - (i + 1) * w, 5); j.closePath(); };
    body(k, p, col, (j) => { under(j, -5, -4, r * 1.02, r * 0.98, 0.16); curve(j, [-r, 3, 0, 9, r, 3], shade(col, -0.16), 3); });
    shine(k, -r * 0.42, -r * 0.5, r * 0.26, r * 0.15, -0.6, 0.95); dot(k, r * 0.3, -r * 0.35, 2, 1.4, shade(col, -0.18)); dot(k, r * 0.02, -r * 0.05, 2.2, 1.4, shade(col, -0.18)); dot(k, r * 0.5, 0, 1.8, 1.3, shade(col, -0.18));
  });
  const spark = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? r * 0.32 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); ink(c, '#e6fbff', 2.4); };
  reg('icecream', {
    raw(c) {
      scoop(c, -20, 17, 22, '#ff9ec4'); scoop(c, 20, 17, 22, '#8eeac2'); scoop(c, 0, -15, 24, '#fff0c9');
      c.beginPath(); c.moveTo(-31, 27); c.bezierCurveTo(-31, 34, -33, 44, -27, 44); c.bezierCurveTo(-21, 44, -23, 34, -22, 28); ink(c, '#ff9ec4', 3.4); line(c, [[-30, 25], [-23, 26]], '#ff9ec4', 5); shine(c, -28, 38, 1.4, 3, 0, 0.8);
      spark(c, 33, -27, 11); spark(c, -36, -19, 8);
    },
  });

  // ---------- STRAWBERRY ----------
  const berrySlice = (c, s) => {
    body(c, (k) => heart(k, s), '#ff2f5e', (k) => { k.save(); k.translate(0, -0.5); heart(k, s * 0.74); k.fillStyle = '#ffb0c0'; k.fill(); heart(k, s * 0.38); k.fillStyle = '#fff6f2'; k.fill(); k.restore(); }, 3.8);
    [[-0.82, -0.2], [0.82, -0.2], [-0.5, 0.45], [0.5, 0.45]].forEach((q) => dot(c, q[0] * 19 * s, q[1] * 19 * s, 1.3, 2, '#ffe27a')); shine(c, -12 * s, -12 * s, 3 * s, 1.7 * s, -0.5, 0.9);
  };
  reg('strawberry', {
    raw(c) {
      const p = (k) => { k.beginPath(); k.moveTo(0, 46); k.bezierCurveTo(-22, 38, -44, 8, -40, -13); k.bezierCurveTo(-36, -32, -14, -33, 0, -25); k.bezierCurveTo(14, -33, 36, -32, 40, -13); k.bezierCurveTo(44, 8, 22, 38, 0, 46); k.closePath(); };
      body(c, p, '#ff2f5e', (k) => { under(k, -10, -6, 42, 46, 0.24); });
      [[-27, 0], [-12, -6], [4, 0], [20, -5], [32, 3], [-19, 14], [-4, 15], [12, 14], [24, 17], [-10, 28], [5, 30], [0, 41]].forEach((q) => { dot(c, q[0], q[1] + 1, 2.7, 3.7, '#a80f3c'); dot(c, q[0], q[1], 2, 3, '#ffe27a'); });
      shine(c, -28, -14, 4.5, 8, 0.5, 0.9);
      line(c, [[0, -28], [5, -42]], OUT, 11); line(c, [[0, -28], [5, -42]], '#7cc04b', 4.5);
      [[-1.25, 27], [1.25, 27], [-0.5, 20], [0.5, 20], [Math.PI, 17]].forEach(([r, l]) => at(c, 0, -27, r, (k) => { k.beginPath(); k.moveTo(-5, 3); k.quadraticCurveTo(-9, -l * 0.6, 0, -l); k.quadraticCurveTo(9, -l * 0.6, 5, 3); k.closePath(); ink(k, '#3cb84c', 3.5); line(k, [[0, -2], [0, -l + 7]], '#a5e67c', 2); }));
      dot(c, 0, -27, 5, 4, '#3cb84c');
    },
    chopped(c) { at(c, -21, -21, -0.3, (k) => berrySlice(k, 1.12)); at(c, 22, -20, 0.25, (k) => berrySlice(k, 1.12)); at(c, -20, 20, 0.12, (k) => berrySlice(k, 1.16)); at(c, 22, 21, -0.2, (k) => berrySlice(k, 1.16)); },
  });
  publish();
})();
