// Everything that is not Encora: the poster behind her, the counter, the pan, fire, lettering and meters.
(function () {
  'use strict';
  const E = window.ENC, { TAU, clamp, lerp, trace, inked, dot, oval, ribbon, hash, css, mix } = E;
  const sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;
  E.SERIF = "'Bodoni 72','Bodoni 72 Smallcaps',Didot,'Bodoni MT','Playfair Display',Georgia,'Liberation Serif',serif";
  const COUNTER = (E.COUNTER = 772);

  /** Poster background in two colours. kind changes the ornament with the mood. */
  E.backdrop = function (c, r, kind, t, W) { const top = -460 - (E.headroom || 0);
    const a = css(r.bg), b = css(r.bg2), tick = Math.floor(t) + E.backOut((t % 1) * 4), hw = W / 2; c.fillStyle = a; c.fillRect(-hw - 2, -1200, W + 4, 2104); c.fillStyle = b; c.strokeStyle = b;
    c.save(); c.translate(0, 345);
    if (kind === 'max' || kind === 'perfect' || kind === 'divine') {
      const n = kind === 'max' ? 18 : 12; c.rotate((kind === 'max' ? t * 0.35 : tick * TAU / 48)); c.beginPath(); const R = 1400;
      for (let i = 0; i < n; i++) { const p = i / n * TAU, q = (i + 0.5) / n * TAU; c.moveTo(0, 0); if (kind === 'divine') { c.quadraticCurveTo(cos(p + 0.5) * R * 0.5, sin(p + 0.5) * R * 0.5, cos(p) * R, sin(p) * R); c.lineTo(cos(q) * R, sin(q) * R); c.quadraticCurveTo(cos(q + 0.5) * R * 0.5, sin(q + 0.5) * R * 0.5, 0, 0); } else { c.lineTo(cos(p) * R, sin(p) * R); c.lineTo(cos(q) * R, sin(q) * R); } c.closePath(); } c.fill();
    } else if (kind === 'fire') {
      c.beginPath(); for (let i = -9; i <= 9; i++) { const x = i * 120, h = 620 + 230 * sin(i * 2.3) + 40 * sin(t * 5 + i * 1.7), s = sin(t * 3 + i) * 26, y = 560; c.moveTo(x - 95, y); c.bezierCurveTo(x - 130, y - h * 0.4, x + 20 + s, y - h * 0.5, x - 26 + s, y - h); c.bezierCurveTo(x + 84 + s, y - h * 0.68, x + 24, y - h * 0.5, x + 64, y - h * 0.56); c.bezierCurveTo(x + 130, y - h * 0.3, x + 112, y - h * 0.1, x + 95, y); } c.fill();
    } else if (kind === 'blue') {
      c.beginPath(); for (let i = 0; i < 70; i++) { const x = (hash(i) - 0.5) * 2000, y = ((hash(i + 9) * 1100 + t * 190) % 1100) - 420, s = 10 + hash(i + 3) * 18; c.moveTo(x, y - s * 2.4); c.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.3, x + s, y + s * 0.1); c.arc(x, y + s * 0.1, s, 0, Math.PI); c.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.5, y - s, x, y - s * 2.4); } c.fill();
    } else {
      // scallops of dinner plates, each one a clock
      c.lineWidth = 7; const S = 116; for (let j = -11; j < 8; j++) for (let i = -9; i < 10; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * S, y = j * S * 0.5 + 40; if (Math.abs(x) > hw + S || y < top) continue; c.beginPath(); c.arc(x, y, S * 0.5, Math.PI, TAU); c.fillStyle = a; c.fill(); c.stroke(); c.beginPath(); c.arc(x, y, S * 0.34, Math.PI, TAU); c.stroke(); const h = (tick + i * 5 + j * 3) / 12 * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sin(h) * 27, y - Math.abs(cos(h)) * 27); c.stroke(); }
    }
    c.restore();
  };
  /** Poster frame with a watch-spring in every corner. She leans out over it. */
  E.frame = function (c, p, W) {
    const x = W / 2 - 22, y = 22, yb = 900; c.strokeStyle = p.gold; c.lineWidth = 5; c.beginPath(); c.moveTo(-x + 74, y); c.lineTo(x - 74, y); for (const s of [-1, 1]) { c.moveTo(s * x, y + 74); c.lineTo(s * x, yb); c.moveTo(s * (x - 74), y); for (let i = 0; i <= 40; i++) { const u = i / 40, a = -Math.PI / 2 + u * TAU * 1.5, r = 37 * (1 - u * 0.86); c.lineTo(s * (x - 74 + cos(a) * r * 1), y + 37 + sin(a) * r); } c.moveTo(s * x, y + 74); c.quadraticCurveTo(s * x, y, s * (x - 60), y); } c.stroke();
    c.lineWidth = 2; c.strokeRect(-x + 12, y + 12, 2 * x - 24, 900);
  };

  E.counter = function (c, p, W, t) {
    const hw = W / 2 + 4; c.fillStyle = p.line; c.fillRect(-hw, COUNTER - 5, W + 8, 140); c.fillStyle = p.white; c.fillRect(-hw, COUNTER, W + 8, 76);
    c.fillStyle = p.skinS; c.beginPath(); for (let i = -18; i < 18; i += 2) { const x = i * 58, k = 1.16; c.moveTo(x, COUNTER); c.lineTo(x + 58, COUNTER); c.lineTo((x + 58) * k, COUNTER + 38); c.lineTo(x * k, COUNTER + 38); c.moveTo((x + 58) * k, COUNTER + 38); c.lineTo((x + 116) * k, COUNTER + 38); c.lineTo((x + 116) * k * k, COUNTER + 76); c.lineTo((x + 58) * k * k, COUNTER + 76); } c.fill();
    c.fillStyle = p.line; c.fillRect(-hw, COUNTER + 76, W + 8, 60); c.fillStyle = p.gold; c.fillRect(-hw, COUNTER + 76, W + 8, 5);
    oval(c, 0, 846, 250, 40, 0, css(p._ink, 0.35));
  };
  const flame = (c, x, y, w, h, lean, t) => trace(c, ['M', x - w, y, 'C', x - w * 1.3, y - h * 0.4, x + lean * 0.4, y - h * 0.5, x + lean - w * 0.2, y - h, 'C', x + lean + w * 0.9, y - h * 0.62, x + w * 0.35, y - h * 0.46, x + w * 0.75, y - h * 0.62, 'C', x + w * 1.4, y - h * 0.3, x + w * 1.1, y - h * 0.1, x + w, y, 'Z']);
  E.fire = function (c, p, t, k, ghost) {
    if (k < 0.02) return; const cols = ghost ? [ghost.line, ghost.skin, ghost.gold] : [p.spot, p.hairH, p.gold];
    for (let L = 0; L < 3; L++) for (let i = -2; i <= 2; i++) { const s = 1 - L * 0.28, h = (300 - Math.abs(i) * 62) * s * k * (0.85 + 0.2 * sin(t * 9 + i * 2 + L)); flame(c, i * 66, 806, 50 * s, h, sin(t * 6 + i + L) * 22); if (L) { c.fillStyle = cols[L]; c.fill(); } else inked(c, cols[0], p.line, 5); }
  };

  /** g: {clk, stage, burnt, shake, hers, yours} - the pan with two fried eggs. Twin yolks, naturally. */
  E.pan = function (c, p, g, t) {
    c.save(); c.translate(g.shake * sin(t * 71) * 5 + sin(t * 23) * g.heat * 1.4, g.shake * cos(t * 83) * 3 + (g.lift || 0));
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 160, 808); c.lineTo(s * 284, 812); c.lineCap = 'round'; c.lineWidth = 32; c.strokeStyle = p.line; c.stroke(); c.lineWidth = 20; c.strokeStyle = s < 0 ? p.gold : p.spot; c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(s * 196, 805); c.lineTo(s * 278, 807); c.strokeStyle = '#fff'; c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1; }
    trace(c, ['M', -192, 802, 'C', -186, 862, -110, 878, 0, 878, 'C', 110, 878, 186, 862, 192, 802, 'Z']); inked(c, p.line, p.line, 5); trace(c, ['M', -170, 838, 'C', -130, 866, -60, 870, 0, 870, 'C', 60, 870, 130, 866, 170, 838, 'C', 130, 858, 60, 862, 0, 862, 'C', -60, 862, -130, 858, -170, 838, 'Z']); c.fillStyle = p.hairM; c.fill();
    oval(c, 0, 802, 194, 47, 0, p.line); oval(c, 0, 800, 188, 43, 0, p.gold); oval(c, 0, 802, 178, 39, 0, p.hair);
    oval(c, 0, 806, 168, 33, 0, g.burnt ? p.line : mixGlow(p, g));
    const heat = g.burnt ? 1 : clamp(g.clk), wh = g.burnt ? '#2a1418' : p.white, edge = g.burnt ? '#000' : g.clk > 0.6 ? p.hairH : g.clk > 0.3 ? p.gold : p.skinS;
    // the winner's eggs leave: up to her mouth, or down to your plate
    const go = g.eat > 0 ? E.ease(g.eat) : 0; if (go < 1) for (const s of [-1, 1]) {
      c.save(); if (go) { c.translate(g.tx * go, g.ty * go - sin(go * Math.PI) * 190); c.translate(0, 800); c.scale(1 - 0.62 * go, 1 - 0.62 * go); c.rotate(sin(go * 7) * 0.4); c.translate(0, -800); }
      const bub = (i) => 1 + 0.05 * sin(t * (5 + g.heat * 6) + i * 2.1 + s);
      for (let k = 0; k < 2; k++) { const pts = []; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, r = (k ? 0.88 : 1) * bub(i % 12) * (1 + 0.1 * sin(i * 2.7 + s)), x = s * 70 + cos(a) * 80 * r, y = 803 + sin(a) * 25 * r; pts.push([x, y]); } for (let i = 0; i < 12; i++) { const A = pts[i], B = pts[i + 1], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!i) c.moveTo((pts[11][0] + A[0]) / 2, (pts[11][1] + A[1]) / 2); c.quadraticCurveTo(A[0], A[1], m[0], m[1]); } c.closePath(); c.lineJoin = 'round'; if (!k) inked(c, edge, p.line, 4); else { c.fillStyle = wh; c.fill(); } }
      // yolk = clock
      oval(c, s * 62, 794, 33, 22, 0); inked(c, g.burnt ? '#4a1c12' : heat > 0.8 ? p.hairH : p.gold, p.line, 4); oval(c, s * 62 - 10, 785, 9, 5, -0.3, '#fff'); const a = g.clk * TAU; c.beginPath(); c.moveTo(s * 62, 795); c.lineTo(s * 62 + sin(a) * 21, 795 - cos(a) * 13); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = p.line; c.stroke(); c.restore();
    }
    c.restore();
  };
  const mixGlow = (p, g) => (g.clk > 0.8 ? p.spot : g.clk > 0.55 ? p.hairM : p.hair);
  /** Steam in whiplash curls. */
  E.steam = function (c, p, t, k, col) {
    if (k < 0.03) return; c.globalAlpha = 0.9 * min(1, k * 1.5);
    for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1, x = (i - 2) * 92 + sin(t * 0.9 + i * 2) * 14, y = 770 - u * 300 * (0.5 + k), s = sin(u * Math.PI), q = []; for (let j = 0; j <= 7; j++) { const v = j / 7; q.push([x + sin(v * 5.4 + t * 1.6 + i) * 26 * (0.5 + v), y - v * 130]); } ribbon(c, q, (v) => 8 * s * k * sin(clamp(v, 0.03, 0.97) * Math.PI), 18); c.fillStyle = col; c.fill(); } c.globalAlpha = 1;
  };
  /** Your side: an oven mitt on the red handle. k 1 = holding, 0 = let go. */
  E.mitt = function (c, p, k, t, nerve) {
    const j = (1 - nerve) * 2.5 * sin(t * 40), x = lerp(430, 272, k) + j, y = lerp(985, 818, k); c.save(); c.translate(x, y); c.rotate(lerp(0.5, -0.1, k)); c.scale(1.1, 1.1);
    trace(c, ['M', 4, 120, 'C', -8, 70, -62, 40, -60, 2, 'C', -60, -34, -10, -46, 30, -36, 'C', 72, -24, 92, 20, 100, 120, 'Z']); inked(c, p.lid, p.line, 7);
    trace(c, ['M', -20, 12, 'C', -56, 6, -86, -12, -78, -34, 'C', -68, -54, -30, -40, 4, -18, 'Z']); inked(c, p.lid, p.line, 6); c.beginPath(); c.moveTo(-8, -32); c.lineTo(26, 16); c.moveTo(22, -32); c.lineTo(-6, 12); c.moveTo(48, -20); c.lineTo(14, 60); c.lineWidth = 4; c.strokeStyle = p.white; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; trace(c, ['M', -2, 78, 'L', 92, 66, 'L', 104, 126, 'L', 6, 130, 'Z']); inked(c, p.white, p.line, 6); c.restore();
  };

  // ---------------------------------------------------------------- lettering
  const setFont = (c, px, w = 'italic 700') => { c.font = `${w} ${px}px ${E.SERIF}`; };
  function wrap(c, s, w) { const n = wrap1(c, s, w).length; if (n > 1) while (w > 120 && wrap1(c, s, w - 12).length === n) w -= 12; return wrap1(c, s, w); } // even lines, no orphans
  function wrap1(c, s, w) { const out = []; let l = ''; for (const q of s.split(' ')) { const n = l ? l + ' ' + q : q; if (c.measureText(n).width > w && l) { out.push(l); l = q; } else l = n; } out.push(l); return out; }
  /** Her line, big; the afterimage's line, small, in the other colour. n = letters shown. */
  E.speech = function (c, p, g, W, S) {
    if (!S.a) return; const side = W > 1180, px = side ? 42 : 34, w = side ? min(430, W / 2 - 330) : min(W - 60, 720), x = side ? W / 2 - 58 : 0, k = E.backOut(S.k); if (k < 0.02) return;
    c.save(); setFont(c, px); c.textBaseline = 'alphabetic'; const L = wrap(c, S.a, w), lh = px * 1.06; let wd = 0; for (const l of L) wd = max(wd, c.measureText(l).width); const y0 = side ? 208 - (L.length - 1) * lh * 0.4 : 600;
    c.translate(x, y0); c.scale(k, 0.6 + 0.4 * k); c.textAlign = side ? 'right' : 'center'; const X0 = side ? -wd - 26 : -wd / 2 - 26, ww = wd + 52;
    trace(c, ['M', X0, -px - 8, 'Q', X0 + ww / 2, -px - 22, X0 + ww, -px - 8, 'L', X0 + ww, (L.length - 1) * lh + 20, 'Q', X0 + ww / 2, (L.length - 1) * lh + 34, X0, (L.length - 1) * lh + 20, 'Z']); c.fillStyle = p.line; c.fill(); if (side) { trace(c, ['M', X0 + 8, 10, 'Q', X0 - 34, 26, X0 - 52, 60, 'Q', X0 - 14, 50, X0 + 30, (L.length - 1) * lh + 14, 'Z']); c.fill(); }
    let n = S.n; L.forEach((l, i) => { const q = l.slice(0, max(0, n)); n -= l.length; const tx = side ? -c.measureText(l).width : -c.measureText(l).width / 2; c.textAlign = 'left'; c.fillStyle = p.spot; c.fillText(q, tx + 3, i * lh + 2.5); c.fillStyle = p.white; c.fillText(q, tx, i * lh); }); c.restore();
    const kb = E.ease(S.kb); if (kb > 0.01 && S.b) { c.save(); setFont(c, side ? 27 : 23, '400'); const M = wrap(c, S.b, side ? 250 : w), gx = side ? max(-W / 2 + 52, -700) : 0, gy = side ? 622 : 600 + L.length * lh + 34; let mw = 0; for (const l of M) mw = max(mw, c.measureText(l).width); c.globalAlpha = kb; c.translate(gx - (1 - kb) * 30, gy); c.textAlign = side ? 'left' : 'center'; const bx = side ? -16 : -mw / 2 - 16; c.fillStyle = p.line; c.fillRect(bx - 4, -35, mw + 46, M.length * 30 + 32); c.fillStyle = p.white; c.fillRect(bx, -31, mw + 32, M.length * 30 + 18); c.fillStyle = p.line; M.forEach((l, i) => c.fillText(l, 0, i * 30)); c.restore(); }
  };
  /** Stage words are always printed twice. */
  E.shout = function (c, p, s, k, t, o) {
    if (k <= 0 || !s) return; const a = E.backOut(min(1, k * 4)), out = clamp((k - 0.72) / 0.28), px = (o && o.px) || 190; c.save(); c.translate(0, (o && o.y) || 715); c.rotate(-0.05); c.scale(a, a * (1 - out)); setFont(c, px, 'italic 900'); c.textAlign = 'center'; c.lineJoin = 'round'; const d = 13 + 6 * sin(t * 12);
    c.lineWidth = 22; c.strokeStyle = p.line; c.strokeText(s, d, d * 0.7); c.fillStyle = p.spot; c.fillText(s, d, d * 0.7); c.lineWidth = 16; c.strokeText(s, 0, 0); c.fillStyle = (o && o.fill) || p.gold; c.fillText(s, 0, 0); c.restore();
  };
  E.small = (c, s, x, y, px, col, al = 'center', w = '700') => { setFont(c, px, w); c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); };
  E.tip = (c, p, s, hot) => { setFont(c, 25, 'italic 700'); const w = c.measureText(s).width / 2 + 28; trace(c, ['M', -w, 862, 'Q', 0, 852, w, 862, 'L', w + 12, 904, 'L', -w - 12, 904, 'Z']); inked(c, hot ? p.spot : p.white, p.line, 5); E.small(c, s, 0, 890, 25, hot ? p.white : p.line, 'center', 'italic 700'); };
  E.meters = function (c, p, W, o, t) {
    const y = 876, hw = W / 2, s = min(1, W / 1300); c.save();
    c.textBaseline = 'alphabetic'; E.small(c, 'NERVE', -hw + 34, y + 8, 25 * s, p.gold, 'left'); E.small(c, 'SAUCE', hw - 34, y + 8, 25 * s, p.gold, 'right');
    for (let i = 0; i < 5; i++) {
      const x = -hw + 34 + (116 + i * 46) * s, on = i < o.nerve, b = i === o.nerve ? o.hitN : 0; c.save(); c.translate(x + 8, y + b * sin(t * 60) * 6); c.scale(s, s); dot(c, 0, 0, 18, on ? p.white : p.hairM); c.lineWidth = 3; c.strokeStyle = on ? p.spot : p.line; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); if (!on) { c.lineWidth = 4; c.strokeStyle = p.line; c.beginPath(); c.moveTo(-5, -19); c.lineTo(3, -5); c.lineTo(-5, 4); c.lineTo(4, 19); c.stroke(); } c.restore();
      const X = hw - 34 - (116 + (4 - i) * 42) * s, f = i < o.sauce, z = (i === o.sauce - 1 ? 1 + o.hitS * 0.7 : 1) * s; c.save(); c.translate(X - 8, y); c.scale(z, z); trace(c, ['M', 0, -21, 'C', 5, -9, 14, -2, 14, 7, 'C', 14, 22, -14, 22, -14, 7, 'C', -14, -2, -5, -9, 0, -21, 'Z']); c.lineWidth = 3; c.strokeStyle = p.gold; c.stroke(); if (f) { c.fillStyle = p.hairH; c.fill(); oval(c, -5, 6, 2.6, 5, 0.3, '#fff'); } c.restore();
    } c.restore();
  };
})();
