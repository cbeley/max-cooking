// ENCORA, Goddess of Seconds. A china goddess with gravy for hair and clocks for eyes.
// ENC.figure(c, st) draws her from plain numbers, so one function draws the woman, her afterimage and every still on the sheet.
(function () {
  'use strict';
  const E = window.ENC, { TAU, clamp, lerp, trace, add, inked, dot, oval, ribbon, spline, hash, css, mix, rgb } = E;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;

  // ---------------------------------------------------------------- face geometry
  // Face space: eye line y=0, chin about y=186, half width about 124. P() bends it round a ball so a turn of the head is real.
  const CONTOUR = ['M', -123, -66, 'C', -132, -10, -130, 40, -118, 74, 'C', -104, 112, -58, 154, -23, 171, 'C', -8, 178, 8, 178, 23, 171, 'C', 58, 154, 104, 112, 118, 74, 'C', 130, 40, 132, -10, 123, -66, 'C', 116, -158, 60, -192, 0, -192, 'C', -60, -192, -116, -158, -121, -66, 'Z'];
  // the china breaks along these lines: gold seams first, then whole pieces lift off
  const SHARDS = [
    { poly: [14, -230, 40, -132, 20, -92, 52, -74, 96, -84, 190, -96, 190, -230], out: [128, -196, 0.34], lv: 1.6 },
    { poly: [20, -92, 52, -74, 96, -84, 190, -96, 190, 62, 96, 50, 60, 64, 30, 46, 8, 44, 14, 6, 6, -40], out: [238, -70, 0.22], lv: 2.6 },
    { poly: [8, 44, 30, 46, 60, 64, 96, 50, 190, 62, 190, 260, 40, 260, 62, 168, 66, 128, 44, 88, 22, 84], out: [226, 128, -0.2], lv: 3.2 },
    { poly: [14, -230, 40, -132, 20, -92, -40, -76, -104, -92, -190, -70, -190, -230], out: [-150, -210, -0.3], lv: 3.4 },
    { poly: [20, -92, -40, -76, -104, -92, -190, -70, -190, 74, -104, 62, -58, 70, -20, 52, 8, 44, 14, 6, 6, -40], out: [-262, -60, -0.16], lv: 4.5 },
    { poly: [8, 44, -20, 52, -58, 70, -104, 62, -190, 74, -190, 260, 40, 260, 62, 168, 66, 128, 44, 88, 22, 84], out: [-208, 190, 0.26], lv: 4.7 },
  ];
  const SEAMS = [
    { p: [[14, -200], [40, -132], [20, -92], [52, -74], [96, -84], [130, -90]], lv: 0.1 },
    { p: [[20, -92], [6, -40], [14, 6], [8, 44], [30, 46], [60, 64], [96, 50], [128, 56]], lv: 1.1 },
    { p: [[8, 44], [22, 84], [44, 88], [66, 128], [62, 168], [44, 190]], lv: 2 },
    { p: [[20, -92], [-40, -76], [-104, -92], [-126, -84]], lv: 2.6 },
    { p: [[8, 44], [-20, 52], [-58, 70], [-104, 62], [-126, 68]], lv: 3 },
  ];

  function projector(v, off) {
    const sy = sin(v.yaw), cy = cos(v.yaw), sp = sin(v.pitch), cp = cos(v.pitch), jaw = v.mo * 46 * (0.6 + 0.4 * v.mw) + v.jaw;
    return (x, y, flat) => {
      if (flat && y > 70) y += jaw * (y - 70) / 105;
      x += off || 0; const z = flat ? 14 : 92 * (1 - 0.62 * (x / 130) ** 2 - 0.42 * ((y - 20) / 190) ** 2);
      return [x * cy + z * sy, y * cp - z * sp + 0.0006 * x * x * sp * 60 * 0.2];
    };
  }

  /** One eye. s: -1 viewer's left, 1 right. cx lets the two-faced form put eyes anywhere. */
  function eye(c, p, v, P, s, cx, t, lw) {
    const L = s < 0, op = L ? v.oL : v.oR, sq = L ? v.sL : v.sR, hw = 51 * (p.big || 1), cy = 2;
    const yi = 9 + cy, yo = -7 - v.slant * 10 + cy, xi = cx - s * hw, xo = cx + s * hw;
    const low = lerp(21, -21, sq) + cy, up = lerp(low, -42 * (p.big || 1) * (0.85 + 0.15 * max(1, op)) + cy, clamp(op, 0, 1.35));
    const upA = ['C', cx - s * hw * 0.62, up * 1.34 - 3 + v.slant * 7 * (up < 0 ? 1 : 0), cx + s * hw * 0.5, up * 1.42 - v.slant * 3, xo, yo];
    const shape = ['M', xi, yi, ...upA, 'C', cx + s * hw * 0.62, low * 1.36, cx - s * hw * 0.5, low * 1.36, xi, yi, 'Z'];
    const PP = (x, y) => P(x, y);
    // lid: one flat poster shape that runs out into a wing
    trace(c, ['M', xi - s * 3, yi - 2, 'C', cx - s * hw * 0.8, -50, cx + s * 4, -72, xo + s * 34, -38 - v.slant * 8, 'Q', xo + s * 12, -14, xo, yo, 'C', cx + s * hw * 0.5, min(up, 4) * 1.42, cx - s * hw * 0.62, min(up, 4) * 1.34, xi, yi, 'Z'], PP); c.fillStyle = p.lid; c.fill();
    if (op > 0.06) {
      trace(c, shape, PP); c.fillStyle = p.white; c.fill(); c.save(); c.clip();
      const g = P(cx + v.gx * 24 + v.cross * -s * 17, v.gy * 15 - 7), r = 35 * v.ir * (p.big || 1), q = cos(v.yaw * 0.9);
      c.translate(g[0], g[1]); c.scale(q, 1);
      dot(c, 0, 0, r, p.ink); dot(c, 0, 0, r * 0.86, p.iris); dot(c, 0, 0, r * 0.56, p.iris2);
      // the iris is a clock: twelve marks, two hands. v.clk is where the food is (1 = twelve o'clock = MAX)
      c.strokeStyle = p.ink; c.lineCap = 'round'; c.lineWidth = max(1.3, r * 0.065); c.beginPath();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q0 = i % 3 ? 0.71 : 0.62; c.moveTo(sin(a) * r * q0, cos(a) * r * q0); c.lineTo(sin(a) * r * 0.8, cos(a) * r * 0.8); } c.stroke();
      const pr = r * 0.34 * v.pu; dot(c, 0, 0, pr, p.pupil);
      if (v.spin > 0.5) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.42 + t * 7 * s, q1 = i / 40 * r * 0.9; c[i ? 'lineTo' : 'moveTo'](cos(a) * q1, sin(a) * q1); } c.lineWidth = r * 0.12; c.strokeStyle = p.pupil; c.stroke(); } else {
        const a = v.clk * TAU; c.strokeStyle = p.pupil; c.lineWidth = r * 0.15; c.beginPath(); c.moveTo(0, 0); c.lineTo(sin(a) * r * 0.76, -cos(a) * r * 0.76); c.stroke(); c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(sin(a / 12 + v.clk * 5) * r * 0.5, -cos(a / 12 + v.clk * 5) * r * 0.5); c.stroke();
      }
      if (v.heart > 0.3 && !p.stars) { c.save(); c.scale(r / 19 * v.heart, r / 19 * v.heart); trace(c, ['M', 0, 10, 'C', -15, -1, -10, -13, -3, -10, 'Q', 0, -9, 0, -5, 'Q', 0, -9, 3, -10, 'C', 10, -13, 15, -1, 0, 10, 'Z']); c.fillStyle = p.spot; c.fill(); c.restore(); }
      oval(c, -r * 0.36, -r * 0.42, r * 0.25, r * 0.2, -0.5, '#fff'); dot(c, r * 0.4, r * 0.4, r * 0.11, '#fff');
      c.restore();
      // lid shadow on the eyeball
      c.save(); trace(c, shape, PP); c.clip(); trace(c, ['M', xi, yi, ...upA, 'C', cx + s * hw * 0.5, up * 1.42 + 13, cx - s * hw * 0.62, up * 1.34 + 11, xi, yi, 'Z'], PP); c.fillStyle = css(p._ink, 0.3); c.fill();
      if (v.tr > 0.02) { trace(c, ['M', xi, 40, 'L', xi, low - 2, 'Q', cx, low - 8 - v.tr * 9 + sin(t * 7) * 2, xo, low - 2, 'L', xo, 40, 'Z'], PP); c.fillStyle = p.tear; c.fill(); }
      c.restore();
    }
    // upper lash: thin at the nose, heavy at the wing
    const wx = xo + s * 24, wy = yo - 17 - v.slant * 6, shut = op < 0.14;
    trace(c, ['M', xi - s * 4, yi + 1, 'C', cx - s * hw * 0.62, up * 1.34 - 3, cx + s * hw * 0.5, up * 1.42, xo, yo - 1, 'Q', xo + s * 12, yo - 6, wx, wy, 'Q', xo + s * 10, yo + 6, xo - s * 4, yo + 5, 'C', cx + s * hw * 0.4, up * 1.42 + 8, cx - s * hw * 0.5, up * 1.34 + 4, xi - s * 4, yi + 1, 'Z'], PP); c.fillStyle = p.line; c.fill(); c.lineWidth = 2.6; c.strokeStyle = p.line; c.lineJoin = 'round'; c.stroke();
    // hour marks: the lashes are the top of a clock, little ticks are the bottom
    const bez = (u, a, b, d, e) => { const m = 1 - u; return m * m * m * a + 3 * m * m * u * b + 3 * m * u * u * d + u * u * u * e; };
    for (let i = 0; i < 5; i++) {
      const u = 0.34 + i * 0.145, x = bez(u, xi, cx - s * hw * 0.62, cx + s * hw * 0.5, xo), y = bez(u, yi, up * 1.34 - 3, up * 1.42, yo), dn = shut && sq < 0.5 ? 1 : -1, len = (11 + i * 2.6) * (shut ? 0.9 : 1), dx = s * (-0.12 + i * 0.22), b = 3.4;
      trace(c, ['M', x - s * b, y, 'Q', x + dx * len * 0.3, y + dn * len * 0.7, x + dx * len * 1.25, y + dn * len, 'Q', x + dx * len * 0.7 + s * 3, y + dn * len * 0.45, x + s * b, y, 'Z'], PP); c.fill();
    }
    if (!shut || sq > 0.5) { c.beginPath(); for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.16, x = cx + s * hw * (1 - u * 1.75), y = low * 1.02 + 5 - 5 * ((u - 0.5) * 2) ** 2, a = (0.5 - u) * 1.3, n = i === 2 ? 10 : 7, A = P(x + s * a * 4, y + 3), B = P(x + s * a * (4 + n), y + 3 + n); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); } c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = p.line; c.stroke(); }
    if (!shut) { trace(c, ['M', xo, yo, 'C', cx + s * hw * 0.62, low * 1.36, cx - s * hw * 0.1, low * 1.3, cx - s * hw * 0.5, low * 1.02, 'C', cx - s * hw * 0.1, low * 1.3 - 2.4, cx + s * hw * 0.5, low * 1.3 - 3, xo, yo, 'Z'], PP); c.fill(); }
  }
  function brow(c, p, v, P, s, cx) {
    const b = s < 0 ? v.bL : v.bR, a = s < 0 ? v.aL : v.aR, y = -68 - b * 24;
    ribbon(c, [P(cx - s * 37, y + 9 + a * 24), P(cx - s * 8, y - 8 + a * 10), P(cx + s * 28, y - 15 - a * 3), P(cx + s * 66, y + 7 - a * 8)], (u) => 1 + 5.4 * Math.pow(1 - u, 0.8) * min(1, u * 9 + 0.35), 14); c.fillStyle = p.line; c.fill();
  }
  function nose(c, p, v, P, cx) {
    const d = v.yaw >= 0 ? 1 : -1;
    trace(c, ['M', cx + d * 11, 14, 'C', cx + d * 7, 40, cx + d * 17, 52, cx + d * 16, 64, 'Q', cx + d * 10, 74, cx, 72, 'Q', cx + d * 8, 54, cx + d * 11, 14, 'Z'], P); c.fillStyle = p.skinS; c.fill();
    ribbon(c, [P(cx - 13, 64), P(cx - 11, 71), P(cx - 4, 70)], (u) => 0.6 + 1.7 * u, 6); c.fillStyle = p.line; c.fill();
    ribbon(c, [P(cx + 13, 64), P(cx + 11, 71), P(cx + 4, 70)], (u) => 0.6 + 1.7 * u, 6); c.fill();
  }
  function mouth(c, p, v, P, cx, t) {
    const w = 38 * v.mw * (1 - 0.42 * v.pk), y0 = 119 - v.pk * 2 - v.mo * 8, cl = v.mc * 17 * (1 - v.sk) + v.sk * -2, cr = v.mc * 17 * (1 + v.sk * 0.3) + v.sk * 7;
    const h = v.mo * 66, U = 15 * (1 + 0.6 * v.pk) * (1 - 0.16 * v.mo), D = 18 * (1 + 0.65 * v.pk) * (1 - 0.12 * v.mo), sag = v.mc * 9, wv = v.wv * 7;
    const lx = cx - w, ly = y0 - cl, rx = cx + w, ry = y0 - cr, u0 = y0 + sag - h * 0.26, l0 = y0 + sag + h * 0.74;
    const inner = ['M', lx, ly, 'C', cx - w * 0.5, u0 + 1 - wv, cx - w * 0.25, u0 + wv, cx, u0 + 2, 'C', cx + w * 0.25, u0 - wv, cx + w * 0.5, u0 + 1 + wv, rx, ry, 'C', cx + w * 0.82, l0 * 0.75 + ry * 0.25, cx + w * 0.5, l0, cx, l0, 'C', cx - w * 0.5, l0, cx - w * 0.82, l0 * 0.75 + ly * 0.25, lx, ly, 'Z'];
    trace(c, ['M', lx - 3, ly, 'C', cx - w * 0.74, u0 - U * 0.45 - cl * 0.25, cx - w * 0.42, u0 - U * 1.2, cx - 8, u0 - U * 1.08, 'Q', cx, u0 - U * 0.6, cx + 8, u0 - U * 1.08, 'C', cx + w * 0.42, u0 - U * 1.2, cx + w * 0.74, u0 - U * 0.45 - cr * 0.25, rx + 3, ry, 'C', cx + w * 0.92, l0 * 0.8 + ry * 0.2 + D * 0.5, cx + w * 0.5, l0 + D, cx, l0 + D, 'C', cx - w * 0.5, l0 + D, cx - w * 0.92, l0 * 0.8 + ly * 0.2 + D * 0.5, lx - 3, ly, 'Z'], P);
    inked(c, p.lip, p.line, 2.6);
    trace(c, inner, P); c.fillStyle = p.maw; if (v.mo > 0.02) c.fill(); else { c.lineWidth = 2.6; c.strokeStyle = p.maw; c.stroke(); }
    if (v.mo > 0.05) {
      c.save(); c.clip();
      if (v.tg > 0.02) { const a = P(cx + v.sk * 8, l0 + 6); oval(c, a[0], a[1], w * 0.6, h * 0.42 * v.tg + 8, 0, p.tongue); c.beginPath(); c.moveTo(a[0], a[1] - h * 0.3 * v.tg); c.lineTo(a[0], a[1] + 4); c.lineWidth = 2; c.strokeStyle = p.lip; c.stroke(); }
      const th = min(h * 0.42, 19) * v.te;
      if (th > 1) { trace(c, ['M', lx - 4, ly - 24, 'L', lx, ly + 3, 'Q', cx - w * 0.4, u0 + th + 1, cx, u0 + th + 2, 'Q', cx + w * 0.4, u0 + th + 1, rx, ry + 3, 'L', rx + 4, ry - 24, 'Z'], P); c.fillStyle = '#fff'; c.fill(); }
      if (v.grit > 0.3) { trace(c, inner, P); c.fillStyle = '#fff'; c.fill(); c.beginPath(); for (let i = -3; i <= 3; i++) { const A = P(cx + i * w * 0.25, u0 - 8), B = P(cx + i * w * 0.23, l0 + 8); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); } const A = P(lx, (ly + l0) / 2 - 2), M = P(cx, (u0 + l0) / 2 + 3), B = P(rx, (ry + l0) / 2 - 2); c.moveTo(A[0], A[1]); c.quadraticCurveTo(M[0], M[1], B[0], B[1]); c.lineWidth = 2; c.strokeStyle = p.line; c.stroke(); }
      c.restore();
    }
    const g = P(cx - w * 0.2, l0 + D * 0.5), g2 = P(cx + w * 0.16, l0 + D * 0.52); oval(c, g[0], g[1], w * 0.17, D * 0.17, -0.1, p.lipH); oval(c, g2[0], g2[1], w * 0.05, D * 0.15, 0, p.lipH);
    if (v.tout > 0.1) { const a = P(cx + 8, l0 - 3); c.save(); c.translate(a[0], a[1]); c.rotate(-0.18); trace(c, ['M', -15, 0, 'C', -18, 34 * v.tout, 18, 34 * v.tout, 15, 0, 'Z']); inked(c, p.tongue, p.line, 2.6); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 15 * v.tout); c.lineWidth = 2; c.strokeStyle = p.lip; c.stroke(); c.restore(); }
  }

  /** One complete face layer (china or cosmic), already in head space. two: 0..1 slides into two faces that share the middle eye. */
  function face(c, p, v, st, t, two) {
    const P = projector(v, 0), PF = (x, y) => P(x * (1 + 0.46 * two), y, 1), off = 66 * two;
    if (two > 0.02) { p = { ...p, big: 1 + 0.17 * two }; v = { ...v, sL: v.sL * (1 - 0.7 * two), sR: v.sR * (1 - 0.7 * two), oL: v.oL > 0.5 ? Math.max(v.oL, 0.85) : v.oL, oR: v.oR > 0.5 ? Math.max(v.oR, 0.85) : v.oR }; }
    trace(c, CONTOUR, PF); if (p.stars) { c.lineWidth = 9; c.strokeStyle = p.gold; c.stroke(); } inked(c, p.skin, p.line, p.stars ? 3 : 5);
    c.save(); trace(c, CONTOUR, PF); c.clip();
    if (p.stars) stars(c, p, t);
    // one hard poster shadow down the far side, and one under the hair
    const d = v.yaw > -0.04 ? 1 : -1;
    trace(c, ['M', d * 150, -200, 'L', d * 150, 210, 'L', d * 6, 210, 'C', d * 52, 160, d * 80, 120, d * 92, 76, 'C', d * 72, 50, d * 112, 30, d * 112, -10, 'C', d * 106, -70, d * 60, -110, d * 50, -200, 'Z'], (x, y) => P(x * (1 + 0.46 * two), y, 1)); c.fillStyle = p.skinS; c.fill();
    trace(c, ['M', -150, -210, 'L', 150, -210, 'L', 150, -70, 'C', 120, -104, 60, -120, 0, -126, 'C', -60, -124, -112, -90, -126, -40, 'L', -150, -40, 'Z'], PF); c.fill();
    if (p.stars) { trace(c, ['M', -170, -120, 'L', -116, -80, 'C', -126, 0, -112, 80, -30, 158, 'L', -10, 200, 'L', -170, 200, 'Z'], PF); c.fillStyle = p.hairM; c.fill(); }
    for (const s of [-1, 1]) { const a = P(s * (78 + off), 62); oval(c, a[0], a[1], 34, 20, s * -0.15, css(p._blush, clamp(v.bl, 0, 1.3) * 0.62)); if (v.bl > 0.75) { c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(a[0] + i * 12 + 5, a[1] - 8); c.lineTo(a[0] + i * 12 - 5, a[1] + 8); } c.lineWidth = 3; c.strokeStyle = p.spot; c.lineCap = 'round'; c.stroke(); } }
    c.restore();
    if (p.stars) { c.beginPath(); for (const s of [-1, 1]) { const a = P(s * 7, -128), b = P(s * 7, -98), d = P(-16, s < 0 ? -129 : -97), e = P(16, s < 0 ? -129 : -97); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(d[0], d[1]); c.lineTo(e[0], e[1]); } c.lineWidth = 5; c.lineCap = 'butt'; c.strokeStyle = p.gold; c.stroke(); }
    const ctr = two > 0.02 ? [-off, off] : [0];
    ctr.forEach((cx, i) => {
      const m = i ? st.v2 || v : v;
      nose(c, p.stars ? { ...p, line: p.gold } : p, v, P, cx); mouth(c, p, m, P, cx, t);
      if (two < 0.02) for (const q of [[-66, 96], [-57, 106]]) { const a = P(q[0], q[1]); dot(c, a[0], a[1], q[0] < -60 ? 3.6 : 2.6, p.line); }
      eye(c, p, v, P, -1, cx - 66, t); if (i === ctr.length - 1) eye(c, p, v, P, 1, cx + 66, t);
      const bp = p.stars ? { ...p, line: p.hairH } : p; brow(c, bp, v, P, -1, cx - 66); if (i === ctr.length - 1) brow(c, bp, v, P, 1, cx + 66);
    });
    if (two > 0.02 && two < 0.5) { c.globalAlpha = 1; }
    // gravy tears: the mascara goes first
    if (v.tr > 0.25) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const k = clamp(v.tr * 1.2 - 0.2), L = (j ? 70 : 128) * k + sin(t * 3 + s + j * 2) * 6, x = s * (j ? 92 : 62) + s * off; ribbon(c, [P(x, 14), P(x + s * 5, 30), P(x + s * 4, 14 + L * 0.6), P(x + s * 3, 14 + L)], (u) => (j ? 0.7 : 1) * (12 - 22 * u * (1 - u) * 1.6 + (u > 0.8 ? 10 * (u - 0.8) : 0)), 16); inked(c, p.hairH, p.line, 2.6); const e = P(x + s * 1.5, 14 + L * 0.9); oval(c, e[0], e[1], 2, 6, 0, '#fff'); }
  }
  function stars(c, p, t) {
    for (let i = 0; i < 44; i++) { const x = (hash(i) - 0.5) * 360, y = (hash(i + 50) - 0.5) * 420, r = 1 + hash(i + 9) * 1.8, tw = 0.6 + 0.4 * sin(t * 3 + i); dot(c, x, y, r * tw, i % 4 ? p.star : p.gold); }
  }

  /** Draws the head: china on top of the cosmos, broken by level. */
  function head(c, st) {
    const { v, p, t, lv } = st, q = st.cosmic, two = clamp(st.two || 0);
    if (st.ghost) return face(c, p, v, st, t, 0);
    const gone = SHARDS.map((s, i) => E.backOut(clamp((lv - s.lv) / 0.5)));
    const any = gone.some((g) => g > 0.001), all = gone.every((g) => g > 0.999);
    if (any) face(c, q, v, st, t, two);
    if (!any) face(c, p, v, st, t, 0);
    else if (!all) {
      const P = projector(v, 0), PF = (x, y) => P(x, y, 1);
      c.save(); c.beginPath(); SHARDS.forEach((s, i) => { if (gone[i] < 0.001) poly(c, s.poly, P); }); c.clip(); face(c, p, v, st, t, 0); c.restore();
      SHARDS.forEach((s, i) => { if (gone[i] < 0.001) { c.save(); trace(c, CONTOUR, PF); c.clip(); c.beginPath(); poly(c, s.poly, P); c.restore(); } });
      // broken edge shows gold
      c.save(); trace(c, CONTOUR, PF); c.clip(); c.lineWidth = 5; c.strokeStyle = p.gold; c.lineJoin = 'bevel'; SHARDS.forEach((s, i) => { if (gone[i] < 0.001) { c.beginPath(); poly(c, s.poly, P); c.stroke(); } }); c.restore();
    }
    if (!all) { const P = projector(v, 0); c.save(); if (any) { c.beginPath(); SHARDS.forEach((s, i) => { if (gone[i] < 0.001) poly(c, s.poly, P); }); c.clip(); } for (const s of SEAMS) { const k = clamp((lv - s.lv) / 0.8 + 0.0); if (k <= 0) continue; seam(c, s.p.map((a) => P(a[0], a[1], 1)), k, p); } c.restore(); }
  }
  function seam(c, pts, k, p) {
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let left = len * k; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = min(1, left / d); c.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); left -= d; }
    c.lineJoin = 'bevel'; c.lineCap = 'butt'; c.lineWidth = 5.5; c.strokeStyle = p.goldS; c.stroke(); c.lineWidth = 3.2; c.strokeStyle = p.gold; c.stroke();
  }
  function poly(c, a, P) { for (let i = 0; i < a.length; i += 2) { const q = P(a[i], a[i + 1], 1); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.closePath(); }
  /** The pieces that have come off. They go on flirting by themselves. */
  function shards(c, st) {
    const { v, p, t, lv } = st, P = projector(v, 0);
    SHARDS.forEach((s, i) => {
      const k = E.backOut(clamp((lv - s.lv) / 0.5)); if (k < 0.001) return;
      let mx = 0, my = 0, n = s.poly.length / 2; for (let j = 0; j < n; j++) { mx += clamp(s.poly[j * 2], -120, 120) / n; my += clamp(s.poly[j * 2 + 1], -180, 185) / n; }
      const tick = Math.floor(t) + E.ease((t % 1) * 5), far = 1 + (lv > 4.7 ? 0.25 : 0);
      c.save(); c.translate(mx + s.out[0] * k * far + sin(t * 1.3 + i) * 7, my + s.out[1] * k * far + cos(t * 1.1 + i * 2) * 9); c.rotate(s.out[2] * k + sin(tick * 2.4 + i) * 0.06); c.scale(1 - 0.1 * k, 1 - 0.1 * k); c.translate(-mx, -my);
      c.save(); c.beginPath(); poly(c, s.poly, P); c.clip(); face(c, p, st.vs || v, st, t, 0); c.restore();
      c.save(); trace(c, CONTOUR, (x, y) => P(x, y, 1)); c.clip(); c.beginPath(); poly(c, s.poly, P); c.lineWidth = 7; c.lineJoin = 'bevel'; c.strokeStyle = p.gold; c.stroke(); c.restore(); c.restore();
    });
  }

  // ---------------------------------------------------------------- hair: it is gravy, and it pours out of the boat on her head
  // pts: at rest. up: where it goes when she stops pretending that gravity applies to her.
  /** A watch spring: every lock ends in one. */
  const coil = (x, y, r, a, dir, turns) => { const q = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n, an = a + dir * u * turns * TAU, R = r * (1 - 0.8 * u); q.push([x + cos(an) * R, y + sin(an) * R]); } return q; };
  const HAIR = {
    back: [
      { w: [60, 84, 88, 84, 70, 48, 30, 21, 17, 14, 11, 9, 7, 5, 3, 1], pts: [[30, -130], [140, -80], [158, 40], [118, 150], [160, 250], ...coil(236, 300, 62, 2.2, -1, 1.35)], up: [[30, -130], [160, -120], [270, -30], [350, -110], [430, -120], ...coil(500, -210, 80, 2, -1, 1.35)], hl: 4 },
      { w: [60, 84, 80, 70, 58, 40, 27, 19, 16, 13, 10, 8, 6, 5, 3, 1], pts: [[-30, -130], [-134, -80], [-146, 40], [-112, 140], [-150, 230], ...coil(-222, 262, 58, 0.9, 1, 1.35)], up: [[-30, -130], [-170, -120], [-260, -10], [-350, -80], [-440, -60], ...coil(-510, -150, 80, 1.1, 1, 1.35)], hl: 4 },
      { w: [40, 50, 40, 26, 16, 11, 9, 8, 7, 6, 5, 4, 3, 1], pts: [[80, -120], [176, -10], [150, 110], [214, 180], ...coil(262, 150, 38, 1.7, -1, 1.3)], up: [[80, -120], [200, 30], [330, 90], [420, 170], ...coil(520, 150, 64, 1.9, -1, 1.3)], hl: 2 },
      { w: [40, 48, 38, 24, 15, 11, 9, 8, 7, 6, 5, 4, 3, 1], pts: [[-80, -120], [-166, 0], [-142, 96], [-204, 140], ...coil(-246, 104, 36, 1.4, 1, 1.3)], up: [[-80, -120], [-200, 50], [-320, 120], [-410, 190], ...coil(-500, 160, 60, 1.2, 1, 1.3)], hl: 2 },
    ],
    front: [
      { w: [4, 24, 26, 18, 13, 10, 8, 7, 6, 5, 4, 3, 2, 1], pts: [[-40, -184], [-106, -142], [-148, -66], [-146, 8], ...coil(-164, 52, 27, -0.5, 1, 1.4)], up: [[-40, -184], [-112, -146], [-170, -76], [-178, -8], ...coil(-204, 36, 32, -0.5, 1, 1.4)], hl: 2 },
      // the pour: straight out of the spout, over one side of the face and down to the gown
      { w: [7, 12, 20, 36, 33, 30, 38, 26, 18, 15, 12, 10, 8, 6, 5, 3, 1], pts: [[108, -238], [166, -262], [214, -196], [180, -92], [152, 10], [134, 96], [168, 190], ...coil(146, 272, 50, -0.4, 1, 1.4)], up: [[114, -236], [160, -242], [206, -190], [214, -110], [256, -62], [340, -74], [404, -30], ...coil(366, 26, 54, -0.4, 1, 1.4)], hl: 4 },
      { w: [3, 34, 42, 30, 20, 3], pts: [[-56, -172], [0, -160], [70, -134], [124, -86], [148, -10], [140, 70]], up: [[-56, -172], [0, -162], [70, -132], [130, -90], [190, -60], [250, -90]], hl: 3 },
    ],
  };
  const wAt = (w, u) => { const x = u * (w.length - 1), i = min(w.length - 2, Math.floor(x)); return lerp(w[i], w[i + 1], E.ease(x - i)); };
  function strand(c, s, st, idx, lw) {
    const { t, p, fl } = st, n = s.pts.length - 1;
    const pts = s.pts.map((a, i) => {
      const u = min(1, i / (n - (n > 8 ? 8 : 0))), b = s.up[i], k = E.ease(clamp(fl * 1.5 - u * 0.3)), lag = st.lag ? st.lag(u * u * 0.42) : [0, 0], wob = u * u * (6 + 16 * fl);
      const room = (st.two || 0) * 48 * Math.sign(a[0] + 30) * (1 - u * 0.5) * (Math.abs(a[0]) > 60 ? 1 : 0);
      return [room + lerp(a[0], b[0], k) + lag[0] + sin(t * (1.1 + fl * 0.5) - u * 4.2 + idx * 1.7) * wob, lerp(a[1], b[1], k) + lag[1] * 0.7 + cos(t * 0.9 - u * 3 + idx) * wob * 0.7];
    });
    const w = (u) => wAt(s.w, u), sp = ribbon(c, pts, w, 46); inked(c, p.hair, p.line, lw);
    const m = sp.length - 1;
    for (let h = 0; h < s.hl; h++) {
      const o = ((h + 0.7) / s.hl - 0.5) * 1.25, a = 0.1 + 0.09 * h, b = 0.94 - 0.13 * ((h * 2) % 3), q = [];
      for (let i = 0; i <= 14; i++) { const j = Math.round(lerp(a, b, i / 14) * m), A = sp[max(0, j - 1)], B = sp[min(m, j + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, W = w(j / m) * o; q.push([sp[j][0] + (dy / l) * W, sp[j][1] - (dx / l) * W]); }
      ribbon(c, q, (u) => (h === 1 ? 6 : 2.4) * sin(clamp(u, 0.02, 0.98) * Math.PI) + 0.4, 28); c.fillStyle = h === 1 ? p.hairH : p.hairM; c.fill();
    }
    return sp;
  }
  function hairBack(c, st) { HAIR.back.forEach((s, i) => strand(c, s, st, i, 7)); oval(c, 0, -58, 142, 146, 0, st.p.hair); }
  function hairFront(c, st) { [0, 2, 1].forEach((i) => strand(c, HAIR.front[i], st, i + 5, 5)); }

  /** Her crown: a gold gravy boat that never finishes pouring. */
  function boat(c, st) {
    const { p, t } = st, sl = sin(t * 1.4) * 3;
    c.save(); c.translate(-12, -158); c.rotate(0.16 + sin(t * 0.8) * 0.02 + (st.v.boat || 0)); c.scale(1.06, 1.06);
    // handle
    c.beginPath(); c.moveTo(-82, -66); c.bezierCurveTo(-150, -118, -158, -20, -70, -18); c.lineWidth = 20; c.lineCap = 'round'; c.strokeStyle = p.line; c.stroke(); c.lineWidth = 11; c.strokeStyle = p.gold; c.stroke();
    // foot, bowl
    trace(c, ['M', -46, 8, 'Q', -30, -10, -26, -20, 'L', 30, -20, 'Q', 34, -10, 52, 8, 'Q', 2, 22, -46, 8, 'Z']); inked(c, p.goldS, p.line, 5);
    trace(c, ['M', -92, -76, 'C', -96, -20, -50, -4, 4, -6, 'C', 62, -8, 78, -60, 124, -88, 'C', 128, -94, 122, -100, 114, -98, 'C', 84, -92, 60, -76, 10, -74, 'C', -40, -72, -66, -86, -92, -76, 'Z']); inked(c, p.gold, p.line, 6);
    c.save(); c.clip(); trace(c, ['M', -100, -50, 'C', -60, 10, 30, 0, 66, -50, 'L', 80, 20, 'L', -100, 20, 'Z']); c.fillStyle = p.goldS; c.fill();
    c.restore(); oval(c, -50, -50, 9, 18, 0.5, p.goldH);
    trace(c, ['M', -92, -76, 'C', -66, -86, -40, -72, 10, -74, 'C', 60, -76, 84, -92, 114, -98, 'C', 70, -112 + sl, 20, -100 - sl, -20, -98, 'C', -60, -96, -84, -92, -92, -76, 'Z']); inked(c, p.hair, p.line, 4);
    // a clock where the crest should be
    dot(c, -4, -42, 21, p.line); dot(c, -5, -43, 17.5, p.white); c.save(); c.translate(-5, -43); for (let i = 0; i < 2; i++) { c.save(); c.rotate((Math.floor(t) + E.backOut((t % 1) * 5)) * TAU / 60 * (i ? 1 : 5)); c.beginPath(); c.moveTo(0, 3); c.lineTo(0, i ? -13 : -8); c.lineWidth = i ? 2.4 : 4; c.strokeStyle = i ? p.spot : p.line; c.stroke(); c.restore(); } c.restore();
    c.restore();
  }
  function earring(c, st, s) {
    const { p, t, v } = st, lag = st.lag ? st.lag(0.16) : [0, 0], P = projector(v, 0), a = P(s * 120, 46, 1);
    c.save(); c.translate(a[0] + s * 2, a[1]); c.rotate(clamp(-lag[0] * 0.02, -0.7, 0.7) + sin(t * 2 + s) * 0.05 - v.tilt);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.lineWidth = 6; c.strokeStyle = p.line; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = p.gold; c.stroke();
    oval(c, 0, 52, 16, 21, 0); inked(c, p.gold, p.line, 4); oval(c, -2, 50, 9, 13, 0, p.goldH); dot(c, 0, 6, 5, p.gold); c.restore();
  }

  // ---------------------------------------------------------------- hands and arms
  // fingers: index, middle, ring, little = [angle, curl per joint, length]; thumb last. Along +x, thumb on the -y side.
  const HANDS = {
    rest: [[-0.1, 0.16, 1], [0.02, 0.18, 1.02], [0.14, 0.2, 0.96], [0.3, 0.24, 0.8], [-0.75, 0.3, 0.8]],
    open: [[-0.34, 0.03, 1], [-0.1, 0.02, 1.06], [0.14, 0.02, 1], [0.44, 0.02, 0.84], [-1.12, 0.18, 0.86]],
    point: [[-0.06, 0.02, 1.08], [0.3, 1.1, 0.66], [0.42, 1.2, 0.62], [0.55, 1.2, 0.56], [-0.2, 0.7, 0.75]],
    mudra: [[-0.72, 0.9, 0.82], [-0.22, 0.1, 1.06], [0.06, 0.05, 1.04], [0.38, -0.02, 0.9], [-0.42, 0.12, 0.98]],
    grip: [[0.16, 1.15, 0.72], [0.2, 1.2, 0.72], [0.24, 1.2, 0.7], [0.3, 1.2, 0.62], [-0.5, 1.0, 0.8]],
    claw: [[-0.42, 0.42, 1], [-0.14, 0.44, 1.05], [0.14, 0.44, 1], [0.46, 0.46, 0.85], [-1.0, 0.6, 0.9]],
    two: [[-0.24, 0.0, 1.08], [0.12, 0.0, 1.1], [0.5, 1.2, 0.6], [0.6, 1.2, 0.55], [0.05, 0.75, 0.75]],
    chin: [[-0.02, 0.03, 1.05], [0.06, 0.05, 1.06], [0.16, 0.08, 1], [0.3, 0.1, 0.84], [-0.5, 0.2, 0.7]],
    drape: [[0.1, 0.34, 1], [0.2, 0.36, 1.04], [0.3, 0.36, 1], [0.42, 0.34, 0.86], [-0.5, 0.3, 0.8]],
  };
  function hand(c, x, y, a, pose, flip, s, p, eyeK, st) {
    const H = HANDS[pose] || HANDS.rest, base = [[44, -15], [49, -4], [47, 8], [40, 18], [8, -17]], W = [8.4, 8.8, 8.4, 7.2, 9];
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * flip);
    const F = H.map((h, i) => { const L = 25 * h[2] * (i === 4 ? 0.92 : 1), q = [base[i]]; let an = h[0]; for (let j = 0; j < 3; j++) { const l = L * [1.1, 0.95, 0.75][j], b = q[q.length - 1]; q.push([b[0] + cos(an) * l, b[1] + sin(an) * l]); an += h[1]; } return { q, an: an - h[1], w: (u) => W[i] * (1 - 0.48 * u) }; });
    const palm = () => ribbon(c, [[-16, 1], [12, 0], [34, 1], [47, 2]], (u) => wAt([13, 20, 23, 17], u), 10);
    const order = [3, 2, 1, 0, 4]; c.lineJoin = 'round';
    c.save(); c.translate(0.8, 1.2 * flip); c.lineWidth = 6.5; c.strokeStyle = p.line; palm(); c.stroke(); for (const i of order) { ribbon(c, F[i].q, F[i].w, 12); c.stroke(); } c.restore();
    const nail = (f) => { const e = f.q[3]; c.save(); c.translate(e[0], e[1]); c.rotate(f.an); trace(c, ['M', -9, -4.4, 'Q', 4, -6.5, 19, 0, 'Q', 4, 6.5, -9, 4.4, 'Q', -12, 0, -9, -4.4, 'Z']); inked(c, p.nail, p.line, 2); c.restore(); };
    for (const i of order) { ribbon(c, F[i].q, F[i].w, 12); c.lineWidth = 2.2; c.strokeStyle = p.line; c.stroke(); c.fillStyle = p.skin; c.fill(); nail(F[i]); }
    palm(); c.fillStyle = p.skin; c.fill();
    if (p.stars) { c.save(); palm(); c.clip(); for (let i = 0; i < 6; i++) dot(c, hash(i) * 60 - 8, hash(i + 4) * 40 - 20, 1.5, p.star); c.restore(); }
    if (eyeK > 0.05) { // an eye in the palm: they all want to watch the food
      c.save(); c.translate(18, 0); c.rotate(-a * flip); const b = clamp(abs(((st.t + x * 0.01) % 3.1) - 0.15) * 8) * eyeK; c.scale(0.5, 0.5);
      trace(c, ['M', -34, 2, 'Q', 0, -30 * b, 34, 2, 'Q', 0, 26 * b, -34, 2, 'Z']); inked(c, p.white, p.line, 6); if (b > 0.2) { c.clip(); dot(c, st.v.gx * 8, 0, 15, p.ink); dot(c, st.v.gx * 8, 0, 12, p.iris); dot(c, st.v.gx * 8, 0, 5, p.ink); } c.restore();
    }
    c.restore();
  }
  /** arm: {s:[x,y] shoulder, x,y hand, a hand angle, pose, flip, bend, sz, kind} */
  function arm(c, A, p, st, fore) {
    const z = A.sz || 1, [sx, sy] = A.s, dx = A.x - sx, dy = A.y - sy, d = max(1, Math.hypot(dx, dy)); const fs = lerp(0.6, 1, clamp(d / 250)); let l1 = 196 * z * fs, l2 = 176 * z * fs; if (d > (l1 + l2) * 0.97) { const k = d / (l1 + l2) / 0.97; l1 *= k; l2 *= k; }
    const q = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a0 = Math.atan2(dy, dx), aq = Math.acos(q), out = Math.sign(sx), an = cos(a0 + aq) * out > cos(a0 - aq) * out ? a0 + aq : a0 - aq, ex = sx + cos(an) * l1, ey = sy + sin(an) * l1;
    const fa = Math.atan2(A.y - ey, A.x - ex), wx = A.x - cos(fa) * 2, wy = A.y - sin(fa) * 2, W = [29, 27, 21, 23, 18, 12].map((w) => w * z);
    const pts = [[sx, sy], [lerp(sx, ex, 0.45), lerp(sy, ey, 0.45)], [lerp(sx, ex, 0.84), lerp(sy, ey, 0.84)], [lerp(ex, wx, 0.2), lerp(ey, wy, 0.2)], [lerp(ex, wx, 0.5), lerp(ey, wy, 0.5)], [wx, wy]];
    if (fore) { // only the forearm, for hands that come up in front of the face
      ribbon(c, pts.slice(2), (u) => wAt(W.slice(2), u), 18); inked(c, p.skin, p.line, 6); c.save(); c.translate(pts[2][0], pts[2][1]); c.rotate(Math.atan2(ey - sy, ex - sx)); c.beginPath(); c.ellipse(-9 * z, 0, 20 * z, 20.5 * z, 0, 0, TAU); c.fillStyle = p.skin; c.fill(); c.restore();
    } else { ribbon(c, pts, (u) => wAt(W, u), 22); inked(c, p.skin, p.line, 6); }
    if (!A.back && !fore) { c.save(); c.translate(sx, sy); c.rotate(Math.atan2(ey - sy, ex - sx)); c.beginPath(); c.ellipse(-6, 0, 38 * z, 31 * z, 0, 0, TAU); c.fillStyle = p.skin; c.fill(); c.restore(); }
    if (p.stars) { c.save(); ribbon(c, pts, (u) => wAt(W, u), 22); c.clip(); for (let i = 0; i < 16; i++) { const u = hash(i + sx), m = min(4, Math.floor(u * 5)), g = u * 5 - m; dot(c, lerp(pts[m][0], pts[m + 1][0], g) + (hash(i + 3) - 0.5) * 40, lerp(pts[m][1], pts[m + 1][1], g) + (hash(i + 8) - 0.5) * 30, 1.6, p.star); } c.restore(); }
    if (A.glove) { const g = pts.slice(2); ribbon(c, g, (u) => wAt([23, 22, 19, 14].map((w) => w * z + 1), u), 16); inked(c, p.glove, p.line, 5); ribbon(c, [pts[2], pts[3]], () => 25 * z, 4); c.fillStyle = p.gold; c.fill(); }
    hand(c, A.x, A.y, A.a, A.pose, A.flip, 1.06 * z, A.glove ? { ...p, skin: p.glove, nail: p.gold } : p, A.eye || 0, st);
    if (A.watch) { c.save(); c.translate(lerp(ex, wx, 0.93), lerp(ey, wy, 0.93)); c.rotate(fa); c.scale(z, z); c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(7, 0, 0, 17); c.lineWidth = 13; c.lineCap = 'round'; c.strokeStyle = p.line; c.stroke(); c.lineWidth = 7; c.strokeStyle = p.gold; c.stroke(); dot(c, 4, 0, 12, p.line); dot(c, 3.4, -0.6, 9, p.white); c.beginPath(); c.moveTo(3.4, -0.6); const w = (Math.floor(st.t + A.watch) % 12) / 12 * TAU; c.lineTo(3.4 + sin(w) * 7, -0.6 - cos(w) * 7); c.lineWidth = 2; c.strokeStyle = p.line; c.stroke(); c.restore(); }
  }

  // ---------------------------------------------------------------- body
  const TORSO = ['M', -29, -80, 'C', -28, -34, -34, -8, -82, 14, 'C', -128, 30, -164, 38, -178, 72, 'C', -176, 112, -142, 130, -132, 170, 'C', -126, 240, -86, 280, -80, 330, 'C', -78, 390, -130, 430, -150, 520, 'L', 150, 520, 'C', 130, 430, 78, 390, 80, 330, 'C', 86, 280, 126, 240, 132, 170, 'C', 142, 130, 176, 112, 178, 72, 'C', 164, 38, 128, 30, 82, 14, 'C', 34, -8, 28, -34, 29, -80, 'Z'];
  const GOWN = ['M', -146, 112, 'C', -110, 84, -44, 92, 0, 150, 'C', 44, 92, 110, 84, 146, 112, 'C', 150, 160, 140, 196, 122, 226, 'C', 98, 268, 78, 300, 80, 336, 'C', 80, 390, 132, 430, 158, 540, 'L', -158, 540, 'C', -132, 430, -80, 390, -80, 336, 'C', -78, 300, -98, 268, -122, 226, 'C', -140, 196, -150, 160, -146, 112, 'Z'];
  function body(c, st) {
    const { p, t, v } = st, br = sin(t * 1.9) * 2.4 + (v.puff || 0) * 9, B = (x, y) => [x * (1 + (y > 60 && y < 240 ? br * 0.004 : 0)), y - (y < 260 ? br : 0)];
    trace(c, TORSO, B); inked(c, p.skin, p.line, 7);
    c.save(); trace(c, TORSO, B); c.clip(); if (p.stars) { c.save(); c.translate(0, 100); stars(c, p, t); c.restore(); }
    c.fillStyle = p.skinS; trace(c, ['M', -60, -90, 'L', 60, -90, 'L', 60, -34, 'C', 30, 8, -20, 2, -60, -40, 'Z'], B); c.fill(); // under the chin
    trace(c, ['M', 200, 20, 'C', 130, 50, 150, 100, 120, 130, 'L', 200, 160, 'Z'], B); c.fill();
    c.restore();
    // gown: a checked tablecloth. The cloth does not move with her. The pattern hangs in the air and she walks through it; it flips every second.
    trace(c, GOWN, B); inked(c, p.cloth1, p.line, 7);
    c.save(); trace(c, GOWN, B); c.clip(); const m = c.getTransform(); if (st.base) c.setTransform(st.base);
    const n = 40, flip = Math.floor(t) & 1, x0 = -440, y0 = 560; c.fillStyle = p.cloth2; c.beginPath();
    for (let i = 0; i < 22; i++) for (let j = 0; j < 10; j++) if ((i + j + flip) & 1) c.rect(x0 + i * n, y0 + j * n, n, n); c.fill();
    c.beginPath(); for (let i = 0; i < 22; i++) for (let j = 0; j < 10; j++) if (!((i + j + flip) & 1)) { const a = x0 + i * n + 20, b = y0 + j * n + 20; c.moveTo(a + 10, b); c.arc(a, b, 10, 0, TAU); const h = (Math.floor(t) + i + j * 5) / 12 * TAU; c.moveTo(a, b); c.lineTo(a + sin(h) * 8, b - cos(h) * 8); } c.lineWidth = 2.6; c.strokeStyle = p.cloth2; c.stroke();
    c.setTransform(m); c.fillStyle = css(p._ink, 0.34); trace(c, ['M', 160, 90, 'C', 110, 190, 120, 230, 62, 300, 'C', 50, 400, 90, 460, 60, 560, 'L', 190, 560, 'L', 190, 90, 'Z'], B); c.fill();
    c.restore();
    // gold hem, folded twice
    for (const s of [-1, 1]) { ribbon(c, [B(s * 150, 112), B(s * 104, 86), B(s * 46, 102), B(0, 150)], (u) => 5.5 + 2 * sin(u * 3.1), 18); inked(c, p.gold, p.line, 4); }
    if (!st.ghost) collar(c, st, B);
  }
  /** A collar of spoons that tick round one at a time. */
  function collar(c, st, B) {
    const { p, t } = st, N = 11, on = Math.floor(t * 2) % N;
    for (let i = 0; i < N; i++) {
      const u = (i / (N - 1) - 0.5) * 2, a = u * 1.28, q = B(sin(a) * 92, -16 + cos(a) * 46), hit = i === on ? E.backOut((t * 2 % 1) * 2) : 0;
      c.save(); c.translate(q[0], q[1]); c.rotate(-a * 0.95); c.translate(0, hit * 5); const L = 30 + 16 * (1 - u * u);
      c.beginPath(); c.moveTo(0, -4); c.lineTo(0, L); c.lineWidth = 8; c.strokeStyle = p.line; c.lineCap = 'round'; c.stroke(); oval(c, 0, L + 9, 9, 13, 0); inked(c, hit ? p.goldH : p.gold, p.line, 3.6); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, L); c.lineWidth = 4; c.strokeStyle = p.gold; c.stroke(); oval(c, -1, L + 7, 4.5, 8, 0, p.goldS); c.restore();
    }
    ribbon(c, [B(-92, -8), B(-56, 14), B(0, 24), B(56, 14), B(92, -8)], (u) => 5 + 4 * sin(u * 3.14), 18); inked(c, p.gold, p.line, 4);
    const b = B(0, 26); dot(c, b[0] + 1, b[1] + 1, 17, p.line); dot(c, b[0], b[1], 13, p.spot); dot(c, b[0] - 4, b[1] - 4, 4, '#fff');
  }

  // ---------------------------------------------------------------- all of her
  /**
   * st: { v: pose numbers, p: palette (css strings), cosmic: palette under the china, lv: 0..5 how much shows, fl: 0..1 hair afloat,
   *       two: 0..1 two faces, v2/vs: expressions of the second face and of the loose pieces, arms: [...], t, lag(sec), base, ghost }
   */
  E.figure = function (c, st, part) {
    const { v, p } = st, HS = 0.9;
    const intoHead = () => { c.translate(v.hx, -222 + v.hy); c.translate(0, 120); c.rotate(v.tilt); c.translate(0, -120); c.scale(HS, HS); };
    c.save(); c.translate(v.x, v.y); c.rotate(v.roll);
    if (part !== 'front') {
      c.save(); intoHead(); hairBack(c, st); c.restore();
      const bp = st.lv > 4.4 ? st.cosmic : p;
      for (const A of st.arms) if (A.back) arm(c, A, A.night ? st.cosmic : p, st);
      body(c, { ...st, p: bp === p ? p : { ...bp, cloth1: p.cloth1, cloth2: p.cloth2, gold: p.gold, goldS: p.goldS, goldH: p.goldH } });
      for (const A of st.arms) if (!A.back) arm(c, A, A.night || st.lv > 4.4 ? st.cosmic : p, st);
      c.save(); intoHead(); if (st.two < 0.5 || !st.two) earring(c, st, -1); head(c, st); hairFront(c, st); boat(c, st); if (!st.ghost) shards(c, st); c.restore();
    }
    if (part !== 'back') for (const A of st.arms) if (!A.back) {
      c.save(); if (!A.over) { const m = c.getTransform(); if (st.base) c.setTransform(st.base); c.beginPath(); c.rect(-3000, st.counterY || 0, 6000, 900); c.clip(); c.setTransform(m); }
      arm(c, A, A.night || st.lv > 4.4 ? st.cosmic : p, st, A.over); c.restore();
    }
    c.restore();
  };
  /** Where on her a point is (figure space). Returns the name of the place. */
  E.hit = function (v, x, y) {
    const hx = v.x + v.hx, hy = v.y - 222 + v.hy, a = -v.tilt, dx = x - hx, dy = y - hy - 108, X = (dx * cos(a) - dy * sin(a)) / 0.9, Y = (dx * sin(a) + dy * cos(a)) / 0.9 + 120;
    if (Y < -150 && Y > -290 && abs(X + 10) < 150) return 'boat';
    if (abs(X) < 128 && Y > -150 && Y < 190) { if (abs(X) < 26 && Y > 20 && Y < 92) return 'nose'; if (abs(Y) < 36 && abs(abs(X) - 62) < 50) return 'eye'; if (Y > 96 && Y < 160 && abs(X) < 52) return 'lips'; if (Y > 36 && abs(X) > 40) return 'cheek'; return Y < 0 ? 'forehead' : 'cheek'; }
    if (abs(X) < 230 && Y > -180 && Y < 330 && abs(X) > 110) return 'hair';
    if (abs(x - v.x) < 180 && y > v.y - 40) return 'gown';
    return null;
  };
  E.handAt = (c, x, y, a, pose, flip, s, p, st) => hand(c, x, y, a, pose, flip, s, p, 0, st);

  // ---------------------------------------------------------------- halo: a dinner plate, a clock and a monstrance of cutlery
  E.halo = function (c, p, o) {
    const { t, lv, clk, zones } = o, tick = Math.floor(t) + E.backOut((t % 1) * 4), tock = Math.floor(t - 0.18) + E.backOut(((t - 0.18 + 1) % 1) * 4);
    const rays = 24 + 0, grow = 0.75 + lv * 0.075;
    c.save(); c.rotate(tick * TAU / 48);
    for (let i = 0; i < rays; i++) {
      const big = i % 2, r = (big ? 408 : 372) * grow + 70 + (Math.floor(t) % 2 === big ? 12 : 0) * E.backOut((t % 1) * 4);
      c.save(); c.rotate(i / rays * TAU); c.beginPath(); c.moveTo(0, -300); c.lineTo(0, -r + 20); c.lineWidth = 11; c.strokeStyle = p.line; c.stroke(); c.lineWidth = 5; c.strokeStyle = p.gold; c.stroke();
      c.translate(0, -r);
      if (big) { oval(c, 0, 0, 16, 25, 0); inked(c, p.gold, p.line, 5); oval(c, -2, -2, 9, 16, 0, p.goldS); } else { trace(c, ['M', -13, -24, 'L', -13, 2, 'Q', 0, 24, 13, 2, 'L', 13, -24, 'L', 8, -24, 'L', 7, -4, 'L', 3, -4, 'L', 2.5, -24, 'L', -2.5, -24, 'L', -3, -4, 'L', -7, -4, 'L', -8, -24, 'Z']); inked(c, p.gold, p.line, 5); }
      c.restore();
    }
    c.restore();
    if (lv > 2.4) { const k = clamp(lv - 2.4); c.save(); c.rotate(-tick * TAU / 24); c.lineWidth = 3; c.strokeStyle = p.gold; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 356 + 120 * k; c.moveTo(cos(a) * r + 30, sin(a) * r); c.arc(cos(a) * r, sin(a) * r, 30, 0, TAU); c.moveTo(cos(a) * r, sin(a) * r); c.lineTo(cos(a) * r + sin(tick + i) * 24, sin(a) * r - cos(tick + i) * 24); } c.stroke(); c.restore(); }
    dot(c, 3, 5, 326, p.line); dot(c, 0, 0, 318, p.white);
    c.lineWidth = 5; c.strokeStyle = p.rim; for (const r of [308, 238]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
    // the rim is the gauge
    c.lineCap = 'butt'; for (const z of zones) { c.beginPath(); c.arc(0, 0, 273, z[0] * TAU - TAU / 4, z[1] * TAU - TAU / 4); c.lineWidth = 58; c.strokeStyle = z[2]; c.stroke(); }
    c.lineWidth = 4; c.strokeStyle = p.line; c.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = i % 5 ? 296 : 288; c.moveTo(sin(a) * r, cos(a) * r); c.lineTo(sin(a) * 305, cos(a) * 305); } c.stroke();
    // every hour on her clock is II
    c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.moveTo(-6, -278); c.lineTo(-6, -252); c.moveTo(6, -278); c.lineTo(6, -252); c.restore(); } c.stroke(); c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.moveTo(-13, -280); c.lineTo(13, -280); c.moveTo(-13, -250); c.lineTo(13, -250); c.restore(); } c.stroke();
    // two hands, one second apart
    for (let i = 0; i < 2; i++) { c.save(); c.rotate((i ? clk : o.clk2) * TAU); trace(c, ['M', -8, -150, 'L', -5, -262, 'Q', -20, -282, 0, -316, 'Q', 20, -282, 5, -262, 'L', 8, -150, 'Z']); inked(c, i ? p.spot : p.hairH, p.line, 5); c.restore(); }
  };

  // ---------------------------------------------------------------- palettes: few colours, huge jumps
  // ink, china, hair, highlight, hot colour, gold, two background colours
  const base = { ink: '#1b0a1e', skin: '#fff0dd', skinS: '#ffc199', hair: '#3a0f16', hairM: '#7d2416', hairH: '#e8702a', spot: '#ff3d2e', gold: '#f6b532', bg: '#0f4a46', bg2: '#0a3635', cloth1: '#fff0dd', cloth2: '#ff3d2e', white: '#fffaf0', iris: '#f6b532', lid: '#1f8f83', rim: '#1f8f83' };
  E.MOODS = {
    lounge: base,
    good: { ...base, bg: '#2fa58c', bg2: '#1d8875', lid: '#0f6b60' },
    perfect: { ...base, bg: '#ff6f61', bg2: '#f0503f', lid: '#f6b532', rim: '#ff3d2e' },
    max: { ...base, bg: '#ffd21f', bg2: '#ff9d00', hair: '#16061c', hairM: '#5b1270', hairH: '#ff2e74', spot: '#ff1f5a', skinS: '#ffc2a6', gold: '#ffd21f', lid: '#ff2e74', cloth2: '#16061c', rim: '#16061c', iris: '#ffd21f' },
    fire: { ...base, bg: '#e0160e', bg2: '#ab0509', hair: '#170307', hairM: '#7a0a0a', hairH: '#ff8a1f', spot: '#e0160e', skinS: '#ffb48a', lid: '#170307', cloth2: '#170307', rim: '#170307', gold: '#ffab1f', iris: '#ff7a1a' },
    blue: { ...base, bg: '#1f35b5', bg2: '#16258c', skin: '#e9efff', skinS: '#a9bdf6', hair: '#0f1245', hairM: '#2a37a0', hairH: '#8fb0ff', spot: '#3d5bff', gold: '#c9d6ff', lid: '#7d95f5', cloth1: '#e9efff', cloth2: '#3d5bff', rim: '#3d5bff', iris: '#8fb0ff' },
    love: { ...base, bg: '#ff9ec4', bg2: '#ff7fb0', hair: '#5a0a3a', hairM: '#a31a5c', hairH: '#ff5f8f', spot: '#ff1f6b', skinS: '#ffc0c4', lid: '#ff5f8f', cloth2: '#ff1f6b', rim: '#ff1f6b' },
    divine: { ...base, bg: '#ff4a1c', bg2: '#e32a3c', hair: '#140a3c', hairM: '#3b27a6', hairH: '#ff9a3c', spot: '#ff2e74', lid: '#3b27a6', cloth2: '#3b27a6', rim: '#3b27a6' },
  };
  E.NIGHT = { ink: '#0b0426', skin: '#311b98', skinS: '#1f0f68', hair: '#140a3c', hairM: '#5a3fd6', hairH: '#ff9a3c', spot: '#ffc93c', gold: '#ffc93c', white: '#fff3cf', iris: '#ff4a6e', lid: '#ffc93c', cloth1: '#fff0dd', cloth2: '#3b27a6', rim: '#ffc93c', bg: '#ff4a1c', bg2: '#e32a3c' };
  const KEYS = Object.keys(base);
  E.blendPal = (a, b, k) => { const o = {}; for (const q of KEYS) o[q] = mix(a[q], b[q], k); return o; };
  E.rawPal = (m) => { const o = {}; for (const q of KEYS) o[q] = rgb(m[q]); return o; };
  /** Raw palette -> css strings plus the derived colours. */
  E.cook = function (r, night) {
    const o = { _ink: r.ink, _blush: r.spot }; for (const q of KEYS) o[q] = css(r[q]);
    o.line = night ? css(rgb('#0b0426')) : o.ink; o.goldS = css(mix(r.gold, r.spot, 0.42)); o.goldH = css(mix(r.gold, [255, 255, 255], 0.65)); o.lip = o.spot; o.lipH = css(mix(r.spot, [255, 255, 255], 0.6)); o.maw = css(mix(r.ink, r.spot, 0.14)); o.tongue = css(mix(r.spot, r.skin, 0.4)); o.nail = o.spot; o.iris2 = css(mix(r.iris, [255, 255, 255], 0.5)); o.pupil = o.ink; o.tear = css(mix(r.hairH, [255, 255, 255], 0.35)); o.glove = o.cloth2;
    if (night) { o.goldS = '#c9741a'; o.stars = 1; o.star = '#fff'; o._blush = rgb('#ff4a6e'); o.lipH = '#fff6d8'; o.tongue = '#ff4a6e'; o.line = '#0b0426'; }
    return o;
  };
  /** The afterimage: one ink on coloured paper, printed half a second late. */
  E.ghostPal = function (r) {
    const a = css(mix(r.bg, r.bg2, 0.2)), d = css(mix(mix(r.bg2, r.spot, 0.45), r.ink, 0.42)), m = css(mix(r.bg, [255, 255, 255], 0.22)), o = E.cook(r);
    for (const k of ['skin', 'white', 'cloth1', 'iris2', 'goldH', 'lipH']) o[k] = m; for (const k of ['skinS', 'gold', 'iris', 'lid', 'goldS', 'tongue', 'cloth2']) o[k] = a;
    for (const k of ['hair', 'line', 'ink', 'lip', 'spot', 'nail', 'maw', 'pupil', 'glove']) o[k] = d; o.hairM = o.hairH = a; o._blush = r.bg2; return o;
  };
})();
