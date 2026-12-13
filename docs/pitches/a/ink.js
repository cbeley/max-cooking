// INK: every mark Encora is made of. Shapes are live point lists, never cached pictures, so the whole woman can be
// bent, smeared, melted, grabbed and stretched. Outlines are brush strokes: thin toward the light, fat in the shade.
(function () {
  'use strict';
  const K = (window.PITCH = { C: { INK: '#1c0b22', RED: '#ff3820', RED2: '#b80d2c', GOLD: '#ffb70d', GOLD2: '#ec7a00', CREAM: '#fff0d0', WHITE: '#fffaf0', SKIN: '#ffd2a6', SKIN2: '#ff9468', TEAL: '#00bfa6', TEAL2: '#006f70', MOUTH: '#5e0722' } });
  let c, M = [1, 0, 0, 1, 0, 0], stack = [], base = null, local = null, boil = 0, boilAmt = 1, flat = null, LW = 1;
  const G = K.G = {
    // world-space deformation: grabs and pokes. {x,y,dx,dy,r} / ripple {x,y,a,t}
    grabs: [], ripples: [], wav: 0, t: 0,
    begin(ctx) { c = ctx; M = [1, 0, 0, 1, 0, 0]; stack.length = 0; base = local = null; flat = null; },
    setBoil(f, a, lw) { boil = f; boilAmt = a; LW = lw; },
    flat(col) { flat = col; }, isFlat: () => !!flat,
    /** Enter a frame with its own local warp function (the head). */
    frame(m, fn) { base = m; local = fn; stack.push(M); M = [1, 0, 0, 1, 0, 0]; }, unframe() { M = stack.pop(); base = local = null; },
    push(x, y, r, sx, sy) { stack.push(M); const C = Math.cos(r || 0), S = Math.sin(r || 0); if (sx == null) sx = 1; if (sy == null) sy = sx; M = mul(M, [C * sx, S * sx, -S * sy, C * sy, x, y]); },
    pop() { M = stack.pop(); },
    mat(x, y, r, sx, sy, sk) { const C = Math.cos(r), S = Math.sin(r); return mul([C, S, -S, C, x, y], [sx, 0, sk || 0, sy, 0, 0]); },
    mul, apply: (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]],
    pt, scale, loop, tube, brush, poly, dot, clip, ctx: () => c,
    unclip() { c.restore(); },
  };
  function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  const O = [0, 0];
  function pt(x, y) {
    let X = M[0] * x + M[2] * y + M[4], Y = M[1] * x + M[3] * y + M[5];
    if (base) { if (local) { local(X, Y, O); X = O[0]; Y = O[1]; } const a = base[0] * X + base[2] * Y + base[4]; Y = base[1] * X + base[3] * Y + base[5]; X = a; }
    if (G.wav) { X += Math.sin(Y * 0.013 + G.t * 2.6) * G.wav; Y += Math.sin(X * 0.011 + G.t * 2.1) * G.wav * 0.6; }
    let ax = 0, ay = 0;
    for (const g of G.grabs) { const dx = X - g.x, dy = Y - g.y, w = Math.exp(-(dx * dx + dy * dy) / (g.r * g.r)); ax += g.dx * w; ay += g.dy * w; }
    for (const q of G.ripples) { const dx = X - q.x, dy = Y - q.y, d = Math.hypot(dx, dy) + 1, w = q.a * Math.exp(-q.t * 5) * Math.sin(d * 0.045 - q.t * 26) * Math.exp(-d / 190) + q.a * -1.5 * Math.exp(-q.t * 11) * Math.exp(-d * d / 4200); ax += dx / d * w; ay += dy / d * w; }
    O[0] = X + ax; O[1] = Y + ay; return O;
  }
  function scale() { let s = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])); if (base) s *= Math.sqrt(Math.abs(base[0] * base[3] - base[1] * base[2])); return s; }
  // Catmull-Rom through points [x, y, corner?]; returns flat [x,y,...] in local space. extra = third channel (width) when wantW.
  function spline(p, closed, seg, wantW) {
    if (flat) seg = Math.max(2, seg >> 1); const out = [], n = p.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const b = p[i], d = p[(i + 1) % n], a = closed || i > 0 ? p[(i - 1 + n) % n] : b, e = closed || i + 2 < n ? p[(i + 2) % n] : d;
      const k = 0.5, cb = !wantW && b[2], cd = !wantW && d[2];
      const t1x = cb ? (d[0] - b[0]) * 0.4 : (d[0] - a[0]) * k, t1y = cb ? (d[1] - b[1]) * 0.4 : (d[1] - a[1]) * k, t2x = cd ? (d[0] - b[0]) * 0.4 : (e[0] - b[0]) * k, t2y = cd ? (d[1] - b[1]) * 0.4 : (e[1] - b[1]) * k;
      for (let j = 0; j < seg; j++) { const t = j / seg, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = -2 * t3 + 3 * t2, h4 = t3 - t2; out.push(h1 * b[0] + h2 * t1x + h3 * d[0] + h4 * t2x, h1 * b[1] + h2 * t1y + h3 * d[1] + h4 * t2y); if (wantW) out.push(b[2] + (d[2] - b[2]) * t); }
    }
    if (!closed) { const e = p[n - 1]; out.push(e[0], e[1]); if (wantW) out.push(e[2]); }
    return out;
  }
  function world(q) { const r = new Array(q.length); for (let i = 0; i < q.length; i += 2) { const o = pt(q[i], q[i + 1]); r[i] = o[0]; r[i + 1] = o[1]; } return r; }
  function trace(r) { c.beginPath(); c.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) c.lineTo(r[i], r[i + 1]); c.closePath(); }
  /** Paint a world polygon: an ink shape pushed out by a light-dependent amount, then the colour on top. */
  function poly(r, fill, lw) {
    if (flat) fill = flat;
    if (lw) {
      const n = r.length; let A = 0; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; A += r[i] * r[j + 1] - r[j] * r[i + 1]; }
      const sg = A > 0 ? 1 : -1; lw *= LW * (flat ? 0.6 : 1); c.beginPath();
      for (let i = 0; i < n; i += 2) {
        const a = (i - 2 + n) % n, b = (i + 2) % n; let nx = (r[b + 1] - r[a + 1]) * sg, ny = -(r[b] - r[a]) * sg; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const w = lw * (0.5 + 0.95 * Math.max(0, nx * 0.45 + ny * 0.85)) + Math.sin(i * 0.37 + boil * 2.4) * boilAmt * 0.5;
        const X = r[i] + nx * w, Y = r[i + 1] + ny * w; i ? c.lineTo(X, Y) : c.moveTo(X, Y);
      }
      c.closePath(); c.fillStyle = flat || K.C.INK; c.fill();
    }
    if (fill) { trace(r); c.fillStyle = fill; c.fill(); }
    return r;
  }
  function loop(p, fill, lw, seg) { return poly(world(spline(p, true, seg || (p.length < 9 ? 10 : 8))), fill, lw ? lw * scale() : 0); }
  function clip(r) { c.save(); trace(r); c.clip(); }
  /** Tapered limb: points are [x, y, halfWidth]. */
  function tube(p, fill, lw, seg, raw) {
    const q = spline(p, false, seg || 8, true), s = scale(), n = q.length / 3, X = [], Y = [], L = [], R = [];
    for (let i = 0; i < n; i++) { const o = pt(q[i * 3], q[i * 3 + 1]); X.push(o[0]); Y.push(o[1]); }
    let ang = 0;
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); ang = Math.atan2(Y[b] - Y[a], X[b] - X[a]); const w = q[i * 3 + 2] * s, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w; if (i === 0 && w > 3) for (let k = 1; k < 12; k++) { const g = ang + Math.PI * 1.5 - Math.PI * k / 12; L.push(X[0] + Math.cos(g) * w, Y[0] + Math.sin(g) * w); } L.push(X[i] + nx, Y[i] + ny); R.push(X[i] - nx, Y[i] - ny); const N = w > 9 ? 12 : 5; if (i === n - 1 && w > 1.5) for (let k = 1; k < N; k++) { const g = ang + Math.PI / 2 - Math.PI * k / N; L.push(X[i] + Math.cos(g) * w, Y[i] + Math.sin(g) * w); } }
    for (let i = R.length - 2; i >= 0; i -= 2) L.push(R[i], R[i + 1]);
    return raw ? L : poly(L, fill, lw ? lw * s : 0);
  }
  /** Brush stroke: points [x,y], max width w, tapered. a/b = how full the start and end are (0 = needle). */
  function brush(p, w, col, a, b, seg) {
    if (flat) return; const n = p.length; a = a || 0; b = b || 0;
    tube(p.map((q, i) => { const u = i / (n - 1), m = Math.sin(Math.PI * (u * 0.94 + 0.03)), e = u < 0.5 ? a : b; return [q[0], q[1], w * 0.5 * (q[2] || 1) * Math.max(0.06, e + (1 - e) * m) * LW]; }), col || K.C.INK, 0, seg || 7);
  }
  function dot(x, y, rx, ry, fill, lw) { const p = []; const big = rx * scale() > 90; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.push([x + Math.cos(a) * rx, y + Math.sin(a) * (ry || rx)]); } return loop(p, fill, lw, big ? 9 : rx * scale() > 26 ? 5 : 2); }
  K.clamp = (v, a, b) => (v < a ? a : v > b ? b : v); K.lerp = (a, b, k) => a + (b - a) * k;
  let seed = 7; K.rnd = () => { seed = (seed * 16807) % 2147483647; return (seed & 0xfffff) / 0x100000; }; K.seed = (s) => { seed = s; };
  K.pick = (a) => a[Math.floor(K.rnd() * a.length)];
})();
