// Encora pitch C. Small drawing kit: numbers, colours, springs, tapered ribbons, offset ink. No dependencies.
(function () {
  'use strict';
  const E = (window.ENC = {});
  const TAU = (E.TAU = Math.PI * 2);
  const clamp = (E.clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v));
  const lerp = (E.lerp = (a, b, k) => a + (b - a) * k);
  E.ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  E.backOut = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
  /** Repeatable pseudo-random 0..1 from any number. */
  E.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  E.noise = (t, s = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(E.hash(i + s * 57), E.hash(i + 1 + s * 57), u) * 2 - 1; };

  // colours are [r,g,b] so whole palettes can be blended
  const rgb = (E.rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  E.css = (a, o) => (o == null ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${o})`);
  E.mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  /** Paths are flat arrays: 'M',x,y,'L',x,y,'Q',..,'C',..,'Z'. map(x,y) -> [x,y] bends every point. */
  E.trace = function (c, p, map) {
    c.beginPath(); E.add(c, p, map);
  };
  E.add = function (c, p, map) {
    const q = []; let i = 0;
    while (i < p.length) {
      const k = p[i++], n = k === 'C' ? 6 : k === 'Q' ? 4 : k === 'Z' ? 0 : 2;
      for (let j = 0; j < n; j += 2) { if (map) { const r = map(p[i + j], p[i + j + 1]); q[j] = r[0]; q[j + 1] = r[1]; } else { q[j] = p[i + j]; q[j + 1] = p[i + j + 1]; } }
      i += n;
      if (k === 'M') c.moveTo(q[0], q[1]); else if (k === 'L') c.lineTo(q[0], q[1]);
      else if (k === 'Q') c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else if (k === 'C') c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]); else c.closePath();
    }
  };
  /** Poster line: the ink sits slightly down-right of the colour, so the line swells and thins like a brush. */
  E.inked = function (c, fill, ink, w = 5) {
    if (w > 0) { c.save(); c.translate(w * 0.22, w * 0.3); c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.stroke(); c.restore(); }
    if (fill) { c.fillStyle = fill; c.fill(); }
  };
  E.dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
  E.oval = (c, x, y, rx, ry, a, f) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } };

  /** Smooth centre line through points [[x,y],...] -> n samples. */
  E.spline = function (pts, n) {
    const out = [], m = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * m, k = Math.min(m - 1, Math.floor(u)), f = u - k;
      const a = pts[Math.max(0, k - 1)], b = pts[k], d = pts[k + 1], e = pts[Math.min(m, k + 2)], f2 = f * f, f3 = f2 * f, r = [];
      for (let j = 0; j < 2; j++) r[j] = 0.5 * (2 * b[j] + (d[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * f2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * f3);
      out.push(r);
    }
    return out;
  };
  /** Tapered ribbon as the current path. width(u) is the HALF width at u 0..1. */
  E.ribbon = function (c, pts, width, n = 18, keep) {
    const s = E.spline(pts, n), L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const a = s[Math.max(0, i - 1)], b = s[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = width(i / n);
      L.push([s[i][0] - (dy / l) * w, s[i][1] + (dx / l) * w]); R.push([s[i][0] + (dy / l) * w, s[i][1] - (dx / l) * w]);
    }
    if (!keep) c.beginPath();
    const run = (q) => { for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(q[q.length - 1][0], q[q.length - 1][1]); };
    c.moveTo(L[0][0], L[0][1]); run(L);
    const w1 = width(1), e = s[n], p = s[n - 1], ex = e[0] - p[0], ey = e[1] - p[1], el = Math.hypot(ex, ey) || 1;
    R.reverse();
    if (w1 > 1) c.bezierCurveTo(L[n][0] + (ex / el) * w1 * 1.3, L[n][1] + (ey / el) * w1 * 1.3, R[0][0] + (ex / el) * w1 * 1.3, R[0][1] + (ey / el) * w1 * 1.3, R[0][0], R[0][1]); else c.lineTo(R[0][0], R[0][1]);
    run(R); c.closePath();
    return s;
  };

  /** A bag of numbers where each one is a spring chasing a target. */
  E.Springs = function (init) {
    const v = { ...init }, vel = {}; for (const k in v) vel[k] = 0;
    return { v, vel, step(target, dt, f = 5, z = 0.6) {
      const w = f * TAU;
      for (const k in v) { const t = target[k]; if (typeof t !== 'number') continue; vel[k] += (w * w * (t - v[k]) - 2 * z * w * vel[k]) * dt; v[k] += vel[k] * dt; }
    } };
  };
})();
