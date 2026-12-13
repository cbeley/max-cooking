// Story portraits: big anime-sticker busts of the whole cast. Owner: artist.
// MAX.art.portrait[who](ctx, { t, mood, talk }): bottom-centre at 0,0, about 420 wide x 520 tall, facing right.
// Moods: neutral happy angry sad shocked smug tipsy love (anything else = neutral). talk 0..1 opens the mouth.
// look (optional outfit): encora 'apron' (after she comes back in world 5: no gloves, no boat) and 'stage'; rosa 'evening'; colette 'blouse'.
// Also MAX.art.prop.{gravyBoat plate biscuit knob goose}(ctx,{t}) ~100px and greatStove ~220px, all centred. Options are by each one.
// Stateless: the same inputs always give the same picture. Shapes are cached Path2Ds, so nothing heavy happens per frame.
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, poly, shine, shade, star } = A;
  const R = (A.portrait = {});
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let LW = 7; const SHADE = 'rgba(96,28,104,.17)';

  // ================================================================ drawing helpers
  const paths = new Map();
  /** SVG path string -> cached Path2D. */
  const P = (d) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };
  /** Fill, optionally paint inside the shape, then outline. */
  function shape(c, d, fill, lw, inside) {
    const p = P(d); if (fill) { c.fillStyle = fill; c.fill(p); }
    if (inside) { c.save(); c.clip(p); inside(); c.restore(); }
    if (lw !== 0) { c.lineWidth = lw || LW; c.strokeStyle = OUT; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
  }
  const fillP = (c, d, f) => { c.fillStyle = f; c.fill(P(d)); };
  const strokeP = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(P(d)); };
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  function curve(c, x1, y1, cx, cy, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
  function tube(c, x1, y1, cx, cy, x2, y2, w, col, lw) { curve(c, x1, y1, cx, cy, x2, y2, OUT, w + (lw == null ? LW : lw) * 2); curve(c, x1, y1, cx, cy, x2, y2, col, w); }
  /** Outlined tube through several quadratic segments: x0,y0, cx,cy,x,y, ... */
  function hose(c, p, w, col) { c.lineCap = c.lineJoin = 'round'; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.lineWidth = k ? w : w + LW * 2; c.strokeStyle = k ? col : OUT; c.stroke(); } }
  /** Puffs [x,y,r] merged into one outlined silhouette. */
  function puffs(c, list, fill, lw) {
    lw = lw == null ? LW : lw; c.fillStyle = OUT; for (const p of list) { c.beginPath(); c.arc(p[0], p[1], p[2] + lw, 0, TAU); c.fill(); }
    c.fillStyle = fill; for (const p of list) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); }
  }
  const at = (c, x, y, r, f, s) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s) c.scale(s, s); f(); c.restore(); };
  const HEART = 'M0,9 C-14,-1 -10,-12 -3,-10 Q0,-9 0,-5 Q0,-9 3,-10 C10,-12 14,-1 0,9Z';
  const heart = (c, x, y, s, col, lw, r) => at(c, x, y, r || 0, () => shape(c, HEART, col, lw || 0), s);
  const spark = (c, x, y, r, col, lw) => { c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](x + sin(a) * r, y - cos(a) * r); c.quadraticCurveTo(x, y, x + sin(a + Math.PI / 2) * r, y - cos(a + Math.PI / 2) * r); } c.closePath(); ink(c, col, lw || 0); };
  /** Two-tone check as a repeating pattern (built once). */
  const pats = {};
  function gingham(c, key, a, b, d, n) {
    if (!pats[key]) { const k = document.createElement('canvas'); k.width = k.height = n * 2; const g = k.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, n * 2, n * 2); g.fillStyle = b; g.fillRect(0, 0, n, n * 2); g.fillRect(0, 0, n * 2, n); g.fillStyle = d; g.fillRect(0, 0, n, n); pats[key] = c.createPattern(k, 'repeat'); }
    return pats[key];
  }

  // ================================================================ acting
  // ti/to: lid openness inner/outer. low: lower lid. br: brow raise. ba: brow anger (+) or worry (-). bx: extra lift on one brow.
  // mc: mouth curve. mw: half width. mo: opening. sk: smirk. gx/gy: gaze. ir: iris size. bl: blush. tilt: head. lift: shoulders.
  const MOOD = {
    neutral: { ti: 1, to: 1, low: 1, br: 0, ba: 0, bx: 0, mc: 6, mw: 18, mo: 0, sk: 0, gx: 0.16, gy: 0, ir: 1, bl: 0.5, tilt: 0, lift: 0 },
    happy: { ti: 1.04, to: 1.04, low: 0.66, br: 9, ba: 0, bx: 0, mc: 9, mw: 28, mo: 30, sk: 0, gx: 0.1, gy: -0.06, ir: 1.06, bl: 0.8, tilt: -0.04, lift: -4 },
    angry: { ti: 0.5, to: 0.98, low: 0.82, br: -7, ba: 15, bx: 0, mc: -9, mw: 23, mo: 13, sk: 0, gx: 0.2, gy: 0.08, ir: 0.84, bl: 0.35, tilt: 0.03, lift: -5 },
    sad: { ti: 1, to: 0.72, low: 0.95, br: 4, ba: -14, bx: 0, mc: -8, mw: 15, mo: 0, sk: 0, gx: 0.05, gy: 0.22, ir: 1.05, bl: 0.5, tilt: 0.06, lift: 6 },
    shocked: { ti: 1.2, to: 1.2, low: 1.12, br: 17, ba: -4, bx: 0, mc: 0, mw: 13, mo: 34, sk: 0, gx: 0.06, gy: 0, ir: 0.66, bl: 0.2, tilt: -0.03, lift: -9 },
    smug: { ti: 0.56, to: 0.66, low: 0.8, br: 0, ba: 3, bx: 14, mc: 8, mw: 22, mo: 0, sk: 1, gx: 0.3, gy: -0.05, ir: 1, bl: 0.5, tilt: -0.06, lift: -2 },
    tipsy: { ti: 0.8, to: 0.5, low: 0.85, br: 7, ba: -8, bx: 5, mc: 8, mw: 22, mo: 13, sk: 0.4, gx: 0.05, gy: -0.08, ir: 1.04, bl: 1.25, tilt: 0.1, lift: 2, woozy: 1 },
    love: { ti: 1.1, to: 1.08, low: 0.84, br: 11, ba: -7, bx: 0, mc: 9, mw: 20, mo: 12, sk: 0, gx: 0.12, gy: -0.12, ir: 1.14, bl: 1.15, tilt: -0.07, lift: -3, heart: 1 },
  };
  for (const k in MOOD) MOOD[k].id = k;

  /** 1 = open, 0 = shut. An occasional double blink keeps it alive. */
  function blinkAt(t, seed) { const n = (t + seed * 1.37) / 3.7, i = Math.floor(n), u = (n - i) * 3.7, b = (s) => clamp(abs(u - s) / 0.09, 0, 1); return Math.min(b(0.2), i % 3 === 1 ? b(0.46) : 1); }

  /**
   * One anime eye centred on x,y. d: -1 left, 1 right (which side is outer). e: mood. k: blink.
   * s: { w, h, iris, glow, lash (thickness), wing (px), shadow (colour), white, lashCol }
   */
  function eye(c, x, y, w, h, d, e, s, k, t) {
    const B = h * e.low, ti = lerp(-0.62 * e.low, e.ti, k) * h * 1.34, to = lerp(-0.62 * e.low, e.to, k) * h * 1.34;
    const yi = h * 0.2, yo = h * (e.ba < -6 ? 0.22 : -0.02), th = s.lash || 8, col = s.lashCol || OUT, wing = s.wing == null ? 8 : s.wing;
    c.save(); c.translate(x, y);
    if (s.shadow) { c.beginPath(); c.moveTo(-d * w, yi); c.bezierCurveTo(-d * w, -ti - h * 0.5, d * w * 1.05, -to - h * 0.62, d * (w + wing + 1), yo - wing * 0.9); c.quadraticCurveTo(0, 0, -d * w, yi); c.fillStyle = s.shadow; c.fill(); }
    if (k > 0.12) {
      c.beginPath(); c.moveTo(-d * w, yi); c.bezierCurveTo(-d * w * 0.92, -ti, d * w * 0.92, -to, d * w, yo); c.bezierCurveTo(d * w * 0.9, B * 1.3, -d * w * 0.86, B * 1.3, -d * w, yi); c.closePath();
      c.fillStyle = s.white || '#fff'; c.fill(); c.save(); c.clip();
      const iw = w * (s.big || 0.76) * e.ir, ih = h * (s.big ? 0.94 : 0.86) * e.ir, gx = e.gx * w * (e.woozy ? 1 - d * 1.2 : 1) + sin(t * 0.7) * 0.8, gy = e.gy * h + h * 0.04;
      blob(c, gx, gy, iw, ih, s.iris, 0); c.lineWidth = 4.5; c.strokeStyle = shade(s.iris, -0.62); c.stroke();
      c.save(); c.clip(); blob(c, gx, gy + ih * 0.62, iw * 0.84, ih * 0.6, s.glow, 0);
      c.fillStyle = shade(s.iris, -0.5); c.beginPath(); c.ellipse(gx, gy - ih * 0.8, iw * 1.15, ih * 0.62, 0, 0, TAU); c.fill(); c.restore();
      if (e.heart) heart(c, gx, gy + 1.5, iw * 0.078 * (1 + sin(t * 5) * 0.06), s.heart || '#ff3f86', 0); else blob(c, gx, gy, iw * (s.slit ? (e.ir < 0.8 ? 0.16 : 0.27) : 0.42), ih * (s.slit ? 0.66 : 0.46), '#1d0822', 0);
      blob(c, 0, -h * 1.12, w * 1.1, h * 0.36 + (1 - Math.min(1, (e.ti + e.to) / 2)) * h * 0.5, 'rgba(60,20,80,.2)', 0);
      // layered catch-lights
      const j = e.id === 'love' || e.id === 'sad' ? sin(t * 6) * 0.6 : 0, hr = e.ir < 0.8 ? 0.22 : s.big ? 0.37 : 0.31;
      blob(c, gx - iw * 0.36 + j, gy - ih * 0.36, w * hr, h * hr * 1.08, '#fff', 0, 0.35); dot(c, gx + iw * 0.42 - j, gy + ih * 0.4, w * (s.big ? 0.18 : 0.145), '#fff'); dot(c, gx - iw * 0.2, gy + ih * 0.66, w * 0.07, 'rgba(255,255,255,.85)');
      if (e.id === 'sad' || e.id === 'love') { c.globalAlpha = e.id === 'sad' ? 0.9 : 0.55; c.beginPath(); c.moveTo(-w, B * 0.7 + j); c.quadraticCurveTo(0, B * 0.42 - j, w, B * 0.7); c.lineTo(w, B * 1.3); c.lineTo(-w, B * 1.3); c.fillStyle = '#d9f5ff'; c.fill(); c.globalAlpha = 1; }
      c.restore();
      c.beginPath(); c.moveTo(d * w * 0.72, B * 0.72); c.quadraticCurveTo(d * w * 0.1, B * 1.12, -d * w * 0.5, B * 0.84); c.strokeStyle = col; c.lineWidth = 3.2; c.lineCap = 'round'; c.stroke();
    }
    // lash line: thin at the nose, heavy and winged outside
    c.beginPath(); c.moveTo(-d * (w + 1), yi + 1); c.bezierCurveTo(-d * w * 0.92, -ti, d * w * 0.92, -to, d * (w - 1), yo + 1.5); c.quadraticCurveTo(d * (w + wing * 0.6), yo - 1, d * (w + wing), yo - wing);
    c.bezierCurveTo(d * w * 1.02, -to - th * 1.25, -d * w * 0.8, -ti - th * 1.05, -d * (w + 1), yi + 1); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke();
    if (s.lashes) for (let i = 0; i < 2; i++) curve(c, d * w * (0.98 - i * 0.2), yo - 5 - i * h * 0.24 * k, d * (w + 5 - i * 3), yo - 8 - i * 9 * k, d * (w + 13 - i * 4), yo - 15 - i * 12 * k, col, 4);
    c.restore();
  }
  /** Closed laughing eye: ^ */
  const joy = (c, x, y, w, h, d, s) => { const th = (s.lash || 8) * 0.95; curve(c, x - w, y + h * 0.28, x, y - h * 0.95, x + w, y + h * 0.28, s.lashCol || OUT, th); if (s.wing !== 0 && s.wing != null) curve(c, x + d * w, y + h * 0.28, x + d * (w + 4), y + h * 0.24, x + d * (w + 9), y + h * 0.02, OUT, 4.5); };
  function brow(c, x, y, w, d, e, col, lw, o) {
    const up = e.br + (d > 0 ? e.bx : -e.bx * 0.15), yi = y - up + e.ba * 0.75, yo = y - up - e.ba * 0.42 + 3; o = o || {};
    const arch = (o.arch == null ? 9 : o.arch) * (e.ba > 8 ? 0.2 : 1), mx = x + d * w * 0.18, my = (yi + yo) / 2 - arch;
    if (o.out !== 0) curve(c, x - d * w, yi, mx, my, x + d * w, yo, OUT, lw + (o.out || 7)); curve(c, x - d * w, yi, mx, my, x + d * w, yo, col, lw);
  }
  /** s: { lip: colour|null, teeth: 'fang'|'gap'|'none', w: scale, tongue } */
  function mouth(c, x, y, e, talk, s, t) {
    s = s || {}; const k = s.w || 1; let w = e.mw * k * (1 - talk * 0.12), mc = e.mc, op = Math.max(e.mo * (talk > 0.02 && e.mo > 16 ? 0.62 : 1), 0) + talk * 25; if (s.lip && op > 2.5 && mc > 0) op = Math.max(op, 17);
    const wob = e.woozy ? sin(t * 2.3) * 2.5 : e.id === 'sad' ? sin(t * 9) * 0.9 : 0, yl = y - mc * 0.55 + e.sk * 5, yr = y - mc * 0.55 - e.sk * 8 + wob, m = y + mc * 0.75;
    c.save(); c.lineCap = c.lineJoin = 'round';
    if (op < 2.5) {
      if (s.lip && mc < 0) { const q = () => { c.beginPath(); c.moveTo(x - w, yl - 1); c.quadraticCurveTo(x - 1, m + (m - (yl + yr) / 2) * 0.9, x + w, yr - 1); }; q(); c.strokeStyle = OUT; c.lineWidth = 8 + 8 * k; c.stroke(); c.strokeStyle = s.lip; c.lineWidth = 2 + 7.5 * k; c.stroke(); }
      else if (s.lip) { c.beginPath(); c.moveTo(x - w, yl); c.bezierCurveTo(x - w * 0.5, m - 11, x - 5, m - 12, x, m - 6); c.bezierCurveTo(x + 5, m - 12, x + w * 0.5, m - 11, x + w, yr); c.quadraticCurveTo(x, m + 15, x - w, yl); c.closePath(); ink(c, s.lip, 3.6); shine(c, x - 4, m + 4.5, 5, 1.8, 0, 0.55); }
      c.beginPath(); c.moveTo(x - w - 1, yl); c.quadraticCurveTo(x - 1, m + (m - (yl + yr) / 2) * 0.75, x + w + 1, yr); c.lineWidth = s.lip ? 4.2 : 5.6; c.strokeStyle = s.line || OUT; c.stroke(); if (e.mc > 4) { const cx = x + w + 1; curve(c, cx - 3, yr - 4, cx + 2, yr - 2, cx + 3, yr + 3, s.line || OUT, 4); }
    } else {
      const pathM = () => { c.beginPath(); if (e.id === 'shocked') { c.ellipse(x, y + op * 0.2, w, op * 0.56, 0, 0, TAU); return; } c.moveTo(x - w, yl); c.quadraticCurveTo(x, mc < 0 ? m - 9 : m - op * 0.08, x + w, yr); c.bezierCurveTo(x + w * 1.02, y + op * 1.12, x - w * 1.02, y + op * 1.12, x - w, yl); c.closePath(); };
      if (s.lip) { pathM(); c.lineWidth = 13.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 7; c.strokeStyle = s.lip; c.stroke(); }
      pathM(); c.fillStyle = '#7d1836'; c.fill(); c.save(); c.clip();
      if (s.teeth !== 'none') {
        c.fillStyle = '#fff'; const ty = Math.min(yl, yr) - 8, deep = Math.max(yl, yr) + Math.min(7, op * 0.28) + (mc > 0 ? mc * 0.5 : 1);
        if (e.id === 'angry' && talk < 0.35) { c.fillRect(x - w - 4, ty - 16, w * 2 + 8, 90); curve(c, x - w, y + op * 0.3, x, y + op * 0.3 - 4, x + w, y + op * 0.3, OUT, 3); for (let i = -2; i <= 2; i++) curve(c, x + i * w * 0.4, y - 20, x + i * w * 0.4, y, x + i * w * 0.4, y + op, 'rgba(43,16,48,.55)', 2.4); }
        else if (e.id !== 'shocked') { c.beginPath(); c.moveTo(x - w, ty); c.lineTo(x + w, ty); c.lineTo(x + w, deep - 3); c.quadraticCurveTo(x, deep + 4, x - w, deep - 3); c.fill(); if (s.teeth === 'gap') { c.fillStyle = '#7d1836'; c.fillRect(x, deep - 9, 4, 14); } }
      }
      if (!(e.id === 'angry' && talk < 0.35)) blob(c, x + 1, y + op * (e.id === 'shocked' ? 0.6 : 0.88), w * 0.66, op * 0.36, '#ff6f8e', 0);
      c.restore(); pathM(); c.lineWidth = s.lip ? 2.6 : 5.6; c.strokeStyle = s.line || OUT; c.stroke();
      if (s.teeth === 'fang' && e.id !== 'shocked') poly(c, [[x + w * 0.42, m - 3], [x + w * 0.8, m - 5], [x + w * 0.64, m + 8]], '#fff', 3);
    }
    c.restore();
  }
  /** Soft patch plus anime hatch marks. */
  function blush(c, x, y, e, col, r) { const a = c.globalAlpha; c.globalAlpha = a * clamp(0.5 * e.bl, 0, 0.75); blob(c, x, y, (r || 17) * (e.bl > 1 ? 1.15 : 1), (r || 17) * 0.56, col || '#ff5b78', 0); if (e.bl > 0.7) { c.globalAlpha = a * 0.6; for (let i = -1; i <= 1; i++) curve(c, x + i * 8 + 2.5, y - 4, x + i * 8, y, x + i * 8 - 2.5, y + 4, '#d92f5e', 2.6); } c.globalAlpha = a; }
  /** Tiny anime nose: one warm dab and a tick. */
  const noseS = (c, x, y, col) => { blob(c, x, y, 4.6, 3.2, col, 0); curve(c, x - 2, y + 3.4, x + 2, y + 5, x + 4.5, y + 2, OUT, 3); };
  const noseP = (c, x, y, col) => { blob(c, x, y, 6.5, 4.6, col, 0); curve(c, x - 4, y + 4.5, x + 2, y + 7, x + 6, y + 2, OUT, 3.6); };

  /**
   * Whole face in head space (0,0 = middle of the head), turned a little to the right.
   * f: { cx, ey, dx, w, h, eye:{}, brow, browW, by, nose:[x,y,col], my, mx, mouth:{}, cheek, seed, joy:[moods with laughing eyes] }
   */
  function face(c, f, e, t, talk) {
    const k = blinkAt(t, f.seed || 0), cx = f.cx == null ? 11 : f.cx, s = f.eye, ey = f.ey, far = f.far || 0.9;
    const laugh = f.joy && f.joy.indexOf(e.id) >= 0;
    blush(c, cx - f.dx - f.w * (f.bx || 0.75), ey + f.h + 8, e, f.cheek, f.br); blush(c, cx + f.dx * far + f.w * (f.bx || 0.62), ey + f.h + 8, e, f.cheek, f.br);
    if (e.woozy) { const a = c.globalAlpha; c.globalAlpha = a * 0.3; blob(c, f.nose ? f.nose[0] : cx, ey + f.h + 5, 30, 11, f.cheek || '#ff5b78', 0); c.globalAlpha = a; }
    for (const d of [-1, 1]) {
      const z = d > 0 ? far : 1, x = cx + d * f.dx * z;
      if (laugh || (e.wink && d < 0)) joy(c, x, ey, f.w * z, f.h, d, s); else eye(c, x, ey, f.w * z, f.h, d, e, s, e.woozy && d > 0 ? Math.min(k, 0.82) : k, t);
    }
    if (f.nose) (f.noseFn || noseP)(c, f.nose[0], f.nose[1], f.nose[2]);
    mouth(c, f.mx == null ? cx + 2 : f.mx, f.my, e, talk, f.mouth, t);
    for (const d of [-1, 1]) { const z = d > 0 ? far : 1; if (f.brow && !f.browLate) brow(c, cx + d * f.dx * z * 1.04, f.by, f.browL || f.w * 0.86 * z, d, e, f.brow, f.browW || 7, f.browO); }
    if (e.id === 'sad') { const q = (t * 0.45) % 1, x = cx - f.dx - f.w * 0.5; at(c, x, ey + f.h * 0.9 + q * 34, 0.1, () => { c.globalAlpha = clamp((1 - q) * 3, 0, 1); shape(c, 'M0,-13 C10,2 10,12 0,12 C-10,12 -10,2 0,-13Z', '#7fd8ff', 3.6); shine(c, -3, 4, 2.4, 3.6, 0.2, 0.9); }); }
  }

  /** Brows for faces whose fringe would hide them: call after the hair (browLate: true). */
  const brows = (c, f, e) => { for (const d of [-1, 1]) { const z = d > 0 ? f.far || 0.9 : 1; brow(c, f.cx + d * f.dx * z * 1.04, f.by, f.browL || f.w * 0.86 * z, d, e, f.brow, f.browW || 7, f.browO); } };

  // ---------------------------------------------------------------- hands
  // Wrist at the bottom, fingers up. Each finger: [x0,y0,x1,y1,width]. side 1 = thumb on the left.
  const HANDS = {
    open: [[-10, -6, -17, -33, 13], [-2, -9, -3, -40, 13], [7, -8, 11, -37, 13], [14, -3, 23, -27, 12], [-12, 7, -30, -6, 13]],
    rest: [[-9, -5, -11, -25, 13], [0, -7, 0, -30, 13], [9, -6, 11, -27, 13], [15, -1, 20, -19, 11.5], [-12, 8, -24, -5, 12]],
    point: [[-8, -6, -11, -42, 13.5], [1, -8, 2, -12, 14], [10, -6, 11, -10, 14], [16, -2, 17, -5, 12], [-12, 8, -6, 2, 13]],
    fist: [[-10, -6, -11, -11, 14], [0, -8, 0, -13, 14], [9, -7, 10, -12, 14], [16, -2, 18, -7, 12], [-12, 8, 2, 4, 13]],
    posh: [[-10, -5, -10, -10, 14], [0, -7, 1, -12, 14], [9, -6, 11, -11, 14], [16, -2, 30, -24, 11], [-12, 8, 2, 5, 13]],
    peace: [[-8, -6, -18, -42, 13.5], [2, -8, 8, -43, 13.5], [10, -5, 10, -9, 14], [16, 0, 17, -4, 12], [-11, 8, 6, 2, 13]],
  };
  function hand(c, x, y, rot, s, col, pose, side, nail) {
    const H = HANDS[pose] || HANDS.rest; c.save(); c.translate(x, y); c.rotate(rot); c.scale((side || 1) * s, s); c.lineCap = 'round';
    const pass = (o, f) => { c.strokeStyle = c.fillStyle = f; for (const g of H) { c.lineWidth = g[4] + o * 2; c.beginPath(); c.moveTo(g[0], g[1]); c.lineTo(g[2], g[3]); c.stroke(); } c.beginPath(); c.ellipse(1, 3, 18 + o, 16 + o, 0, 0, TAU); c.fill(); };
    pass(LW / s * 0.86, OUT); pass(0, col);
    for (let i = 0; i < 3; i++) { const a = H[i], b = H[i + 1]; if (Math.hypot(a[2] - b[2], a[3] - b[3]) < 19) curve(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, (a[3] + b[3]) / 2 - 4, OUT, 3); }
    if (pose === 'fist' || pose === 'posh' || pose === 'point' || pose === 'peace') { const th = H[4]; c.lineWidth = th[4] + 6; c.strokeStyle = OUT; c.beginPath(); c.moveTo(th[0], th[1]); c.lineTo(th[2], th[3]); c.stroke(); c.lineWidth = th[4]; c.strokeStyle = col; c.beginPath(); c.moveTo(th[0] - 2, th[1] + 1); c.lineTo(th[2], th[3]); c.stroke(); }
    if (nail) for (let i = 0; i < 4; i++) { const g = H[i]; if (Math.hypot(g[0] - g[2], g[1] - g[3]) > 14) { c.save(); c.translate(g[2], g[3]); c.rotate(Math.atan2(g[2] - g[0], g[1] - g[3])); blob(c, 0, -3, 4.2, 5.5, nail, 0); c.restore(); } }
    c.restore();
  }

  // ---------------------------------------------------------------- mood effects floating round a head at x,y with radius r
  function fx(c, e, t, x, y, r) {
    if (e.id === 'happy') { for (let i = 0; i < 2; i++) { const a = [-2.62, -0.42][i], p = 0.7 + 0.3 * sin(t * 3 + i * 2.1); spark(c, x + cos(a) * (r + 42), y + sin(a) * (r + 42), 22 * p, '#ffe04a', 5); } }
    else if (e.id === 'love') for (let i = 0; i < 4; i++) { const q = (t * 0.28 + i * 0.27) % 1, d = i % 2 ? 1 : -1; c.globalAlpha = clamp((1 - q) * 3, 0, 1); heart(c, x + d * (r + 12 + sin(q * 7 + i) * 9), y + 40 - q * 130, 1.1 + (i % 3) * 0.35, '#ff5f9e', 3.2, sin(t * 2 + i) * 0.25); c.globalAlpha = 1; }
    else if (e.id === 'angry') at(c, x - r * 0.82, y - r * 0.72, 0, () => { const p = 1.15 + abs(sin(t * 7)) * 0.15; c.scale(p, p); for (const [w, col] of [[15, OUT], [7.5, '#ff2f4d']]) for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); curve(c, 5, 19, 5, 5, 19, 5, col, w); } });
    else if (e.id === 'shocked') for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1, a = -0.72 + (i % 3) * 0.26, k = 1 + sin(t * 16 + i) * 0.03, r0 = (r + 30) * k, r1 = (r + (i % 3 === 1 ? 62 : 54)) * k; for (const [w, col] of [[16, OUT], [7.5, '#fff']]) { c.beginPath(); c.moveTo(x + d * cos(a) * r0, y + sin(a) * r0); c.lineTo(x + d * cos(a) * r1, y + sin(a) * r1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); } }
    else if (e.id === 'smug') { const p = clamp(sin(t * 1.6) * 1.6, 0, 1); if (p > 0.02) spark(c, x + r * 0.98, y - r * 0.5, 24 * p, '#fff', 4); }
    else if (e.id === 'tipsy') for (let i = 0; i < 4; i++) { const q = (t * 0.33 + i * 0.25) % 1; c.globalAlpha = clamp((1 - q) * 2.5, 0, 1); const bx = x + (i % 2 ? 1 : -1) * (r + 2 + i * 4) + sin(q * 9 + i) * 8, by = y + 10 - q * 110, br = 7 + (i * 5) % 8; blob(c, bx, by, br, br, 'rgba(255,220,246,.75)', 3.4); dot(c, bx - br * 0.35, by - br * 0.35, br * 0.25, '#fff'); c.globalAlpha = 1; }
  }

  /** Register. fn(c, e, t, talk, b) where b is breath -1..1. */
  function cast(id, fn, over) {
    R[id] = (c, o) => { o = o || {}; const t = o.t || 0, m = MOOD[o.mood] ? o.mood : 'neutral', e = over && over[m] ? over[m] : MOOD[m]; c.save(); c.beginPath(); c.rect(-240, -600, 480, 600); c.clip(); c.lineJoin = c.lineCap = 'round'; fn(c, e, t, clamp(o.talk || 0, 0, 1), sin(t * 2.1), o); LW = 7; c.restore(); };
  }
  /** Zoom out to show the waist and hips; outlines keep their weight. Coordinates stay those of a bust. */
  const frame = (c, k, up) => { c.scale(k, k); c.translate(0, -up); LW = 6.6 / k; };
  /** Lettering that still reads when the overlay mirrors a portrait for the right-hand side. */
  const lettering = (c, fn) => { const m = c.getTransform(); c.save(); if (m.a * m.d - m.b * m.c < 0) c.scale(-1, 1); fn(); c.restore(); };
  /** Build per-character mood tweaks once. */
  const tweak = (o) => { const r = {}; for (const k in MOOD) r[k] = Object.assign({}, MOOD[k], o.all, o[k], { id: k }); return r; };

  // ================================================================ ENCORA, Goddess of Seconds
  const ORCHID = '#e872d2', CREAM = '#fff0d8', GOLD = '#ffc52e', GLOVE = '#a43bb4', EN_SKIN = '#fac39c', EN_SH = '#eb9f86';
  /** Clock hand hairpin, pointing up from 0,0. */
  function clockHand(c, x, y, rot, len) { at(c, x, y, rot, () => { tube(c, 0, 0, 0, -len / 2, 0, -len + 18, 6, GOLD, 5); shape(c, `M0,${-len - 24} C6,${-len - 8} 17,${-len + 2} 12,${-len + 12} Q6,${-len + 20} 0,${-len + 10} Q-6,${-len + 20} -12,${-len + 12} C-17,${-len + 2} -6,${-len - 8} 0,${-len - 24}Z`, GOLD, 5); dot(c, -3, -len, 2.6, '#fff8d0'); }); }
  /** Wristwatch. The two of them are one second apart. */
  function watch(c, x, y, rot, t, off) {
    at(c, x, y, rot, () => { rr(c, -22, -9, 44, 18, 7, '#fff0d8', 5); blob(c, 0, 0, 18, 18, GOLD, 5); blob(c, 0, 0, 12, 12, '#fff', 0); const a = (Math.floor(t) + off) * TAU / 12 + Math.min(1, (t % 1) * 9) * TAU / 12; c.lineWidth = 3; c.strokeStyle = OUT; c.beginPath(); c.moveTo(cos(2) * 5, sin(2) * 5); c.lineTo(0, 0); c.lineTo(sin(a) * 9.5, -cos(a) * 9.5); c.stroke(); });
  }
  function gravyBoat(c, x, y, rot, t, spill) {
    at(c, x, y, rot, () => { c.scale(0.86, 0.86);
      strokeP(c, 'M-38,-14 C-78,-34 -80,24 -32,18', OUT, 22); strokeP(c, 'M-38,-14 C-78,-34 -80,24 -32,18', GOLD, 9);
      shape(c, 'M-14,30 L-22,46 Q0,54 24,46 L14,30Z', '#e09a14');
      shape(c, 'M-46,-16 C-50,18 -26,36 2,36 C34,36 42,8 70,-18 L62,-20 L60,-29 L50,-25 C34,-12 10,-16 -6,-16Z', GOLD, LW, () => { fillP(c, 'M-50,14 C-10,30 30,20 72,-24 L80,60 L-50,60Z', 'rgba(190,90,10,.32)'); shine(c, -26, 2, 6, 14, 0.35, 0.8); shine(c, -14, -4, 3, 6, 0.35, 0.7); });
      shape(c, 'M-46,-16 C-40,-26 0,-28 20,-22 C34,-18 44,-26 50,-25 C38,-8 10,-12 -8,-11 C-24,-10 -40,-10 -46,-16Z', '#8a4a1c', 5); curve(c, -32, -18, -14, -22, 8, -19, '#c07a3a', 4);
      if (spill) { shape(c, 'M56,-24 C72,-30 82,-14 80,4 C80,18 64,18 66,4 C67,-6 62,-12 52,-14Z', '#8a4a1c', 5); const q = (t * 1.3) % 1; blob(c, 73, 26 + q * 70, 6 * (1 - q * 0.4), 9 * (1 - q * 0.4), '#8a4a1c', 4.5); }
      else { blob(c, 62, 2 + sin(t * 1.4) * 2, 5, 8, '#8a4a1c', 4); }
    });
  }
  const swirl = (c, d, hi, lo) => shape(c, d, CREAM, LW, () => { fillP(c, lo, '#efcfc6'); strokeP(c, hi, ORCHID, 11); });
  // poses: [boat x,y,rot, free-hand x,y,rot,pose, elbow dx]
  const EN_POSE = {
    neutral: [164, -184, -0.16, 0, 0, 0, 'hip'], happy: [160, -176, -0.24, -170, -240, -0.3, 'open'], angry: [154, -138, 0.1, -164, -222, -0.1, 'fist'],
    sad: [120, -104, 0.05, -44, -116, 0.6, 'rest'], shocked: [156, -172, 0.55, -166, -226, -0.15, 'open'], smug: [158, -164, -0.14, -122, -224, 0.42, 'rest'],
    tipsy: [156, -176, 0.45, -172, -160, -0.7, 'open'], love: [152, -126, -0.05, -96, -200, 0.4, 'rest'],
  };
  const BOA_L = [[-78, -140, 21], [-102, -131, 24], [-127, -113, 26], [-146, -88, 26], [-155, -58, 25], [-158, -26, 23], [-164, 4, 22], [-160, 34, 20], [-166, 60, 17]], BOA_R = [[86, -140, 21], [110, -131, 24], [135, -113, 26], [154, -88, 26], [163, -58, 25], [166, -26, 23], [160, 4, 20]];
  const EN_GOWN = 'M-100,-72 C-102,-114 -62,-128 -34,-117 C-16,-110 0,-100 4,-88 C8,-100 24,-110 42,-117 C70,-128 110,-114 108,-72 C106,-36 76,-24 68,8 C74,42 130,58 142,140 L-142,140 C-134,58 -68,42 -62,8 C-68,-24 -98,-36 -100,-72Z';
  function microphone(c, x, y, r) { at(c, x, y, r, () => { tube(c, 0, 44, 0, 10, 0, -14, 12, '#3a2464', 6); shape(c, 'M-25,-44 C-25,-74 25,-74 25,-44 C25,-22 14,-12 0,-12 C-14,-12 -25,-22 -25,-44Z', '#e6ecf8', LW, () => { fillP(c, 'M6,-80 L40,-80 L40,0 L0,0Z', '#b3bfd8'); strokeP(c, 'M-12,-74 L-12,-10 M0,-74 L0,-10 M12,-74 L12,-10', '#8592b4', 4); }); rr(c, -28, -46, 56, 10, 5, GOLD, 5); }); }
  cast('encora', (c, e, t, talk, b, o) => {
    const helper = o.look === 'apron', stage = o.look === 'stage', glove = helper ? EN_SKIN : stage ? '#ff4f9a' : GLOVE, gloveHi = helper ? '#ffdcc0' : stage ? '#ffa6cc' : '#cf6cdc'; frame(c, 0.8, 130);
    const fur = stage ? '#ffd36b' : ORCHID, furHi = stage ? '#fff0b8' : '#f79be4', furLo = stage ? '#e09a2a' : '#b844a8';
    const feather = (list) => { const q = list.map((p, i) => [p[0], p[1] + sin(t * 2 + i * 0.9) * 1.8 + b, p[2]]); puffs(c, q, fur); for (const p of q) { dot(c, p[0] - 4, p[1] - 6, p[2] * 0.6, furHi); curve(c, p[0] - 9, p[1] + 10, p[0], p[1] + 17, p[0] + 9, p[1] + 8, furLo, 3.5); } };
    const p = EN_POSE[e.id], wob = sin(t * 1.3), sway = e.woozy ? sin(t * 1.7) * 0.045 : sin(t * 1.05) * 0.012; c.rotate(sway - (e.id === 'neutral' ? 0.025 : 0));
    const hy = -262 + e.lift * 0.6 + b * 1.6, hx = 2, tilt = e.tilt + sin(t * 1.2) * 0.012;
    // plate halo: hangs crooked, bobs on its own
    at(c, 30 + wob * 2, -344 + sin(t * 1.6) * 4, 0.24 + wob * 0.03, () => {
      const PL = 'M-96,-112 A150,146 0 1 1 -138,-58 L-121,-64 L-118,-84 L-103,-88Z';
      shape(c, PL, GOLD, LW + 1, () => { blob(c, 0, 0, 134, 130, '#fffaf0', 0); c.setLineDash([17, 15.4]); c.lineWidth = 12; c.strokeStyle = ORCHID; c.beginPath(); c.ellipse(0, 0, 117, 113, 0, 0, TAU); c.stroke(); c.setLineDash([]); blob(c, 0, 0, 96, 92, '#f6e2dc', 0); fillP(c, 'M40,-160 L70,-160 L-40,160 L-70,160Z', 'rgba(255,255,255,.55)'); });
      strokeP(c, PL, OUT, LW);
    });
    // long waves behind the shoulders
    const sw = sin(t * 1.5) * 3;
    c.save(); c.translate(0, hy); c.rotate(tilt * 0.5);
    at(c, -60, -20, sw * 0.008, () => shape(c, 'M20,-40 C-66,-44 -92,26 -56,62 C-94,78 -104,112 -86,138 C-104,138 -118,126 -120,110 C-136,150 -112,190 -64,186 C-20,180 10,120 10,30Z', CREAM, LW, () => { strokeP(c, 'M-34,-30 C-70,20 -8,56 -56,96 C-76,116 -64,150 -40,170', ORCHID, 11); strokeP(c, 'M-60,10 C-50,40 -24,60 -34,90 M-84,124 C-72,150 -56,158 -30,156', '#e9bdb6', 5); }));
    at(c, 70, -20, -sw * 0.008, () => shape(c, 'M-20,-40 C56,-40 72,22 40,54 C74,66 84,96 68,118 C82,120 94,110 98,98 C108,140 80,172 40,164 C10,156 -10,110 -10,30Z', CREAM, LW, () => { strokeP(c, 'M26,-30 C56,14 6,52 46,84 C62,106 52,130 34,150', ORCHID, 9); strokeP(c, 'M44,8 C36,36 18,52 26,76', '#e9bdb6', 5); }));
    c.restore();
    // gown: sweetheart neckline, wasp waist, one hip out
    c.save(); c.translate(0, b * 1.2); c.scale(1 + b * 0.004, 1); if (e.id !== 'sad') c.transform(1, 0, -0.07, 1, 0, 0);
    shape(c, 'M-32,-210 L-37,-147 C-70,-139 -114,-136 -130,-104 C-118,-84 -92,-70 -70,-50 L78,-50 C100,-70 126,-84 138,-104 C122,-136 78,-139 46,-147 L42,-210Z', EN_SKIN, LW, () => { fillP(c, 'M-40,-200 L-40,-168 Q10,-138 48,-172 L48,-200Z', EN_SH); strokeP(c, 'M-62,-126 C-40,-122 -22,-128 -12,-136 M70,-126 C50,-122 32,-128 22,-136', EN_SH, 4.5); strokeP(c, 'M5,-104 Q2,-96 4,-82', EN_SH, 4.5); });
    shape(c, EN_GOWN, stage ? '#6a24ac' : gingham(c, 'encora', '#fff6ea', '#f9b9dc', '#ee83c6', 19), LW, () => {
      if (stage) for (let i = 0; i < 46; i++) { const x = (i * 67) % 280 - 140, y = (i * 41) % 250 - 116, k = 0.5 + 0.5 * sin(t * 3 + i * 1.7); spark(c, x, y, 4 + k * 6, i % 3 ? '#c98cff' : '#ffe27a', 0); }
      fillP(c, 'M66,-130 C112,-60 40,-10 46,20 C60,60 100,80 96,150 L170,150 L170,-130Z', SHADE); strokeP(c, 'M-92,-50 C-66,-26 -18,-30 3,-58 C26,-30 76,-26 100,-50', 'rgba(150,30,110,.26)', 6); strokeP(c, 'M-40,-8 L-34,6 M48,-8 L42,6', 'rgba(150,30,110,.3)', 5);
      at(c, 8, stage ? 70 : 82, 0, () => { fillP(c, 'M-70,-44 C-50,-62 -28,-48 -30,-34 C-14,-30 -20,-8 -38,-14 C-50,2 -74,-8 -68,-22 C-84,-28 -82,-42 -70,-44Z', '#9a5a26'); dot(c, -88, -8, 5, '#9a5a26'); dot(c, -24, 0, 4, '#9a5a26'); shine(c, -56, -40, 6, 3, -0.4, 0.5); }, stage ? 0.6 : 1);
    });
    if (stage) strokeP(c, 'M-99,-78 C-98,-114 -60,-127 -34,-117 C-16,-110 0,-100 4,-88 C8,-100 24,-110 42,-117 C68,-127 106,-114 107,-78', GOLD, 6); else strokeP(c, 'M-92,-86 C-86,-110 -56,-118 -36,-109 C-18,-102 -2,-92 4,-78 C10,-92 26,-102 44,-109 C64,-118 94,-110 100,-86', '#fff', 5);
    if (helper) { shape(c, 'M-58,-74 Q4,-40 66,-74 L60,4 C66,40 96,70 104,140 L-98,140 C-90,70 -60,40 -54,4Z', '#fffaf0', LW, () => fillP(c, 'M30,-110 L130,-110 L130,150 L50,150 C60,80 24,40 30,4Z', SHADE)); heart(c, 4, 70, 2.3, '#ff5f9e', 2.6); }
    shape(c, 'M-64,0 Q4,20 70,0 L73,22 Q4,44 -66,22Z', helper ? '#ff8fc0' : stage ? GOLD : ORCHID, LW, () => fillP(c, 'M20,-10 L90,-10 L90,50 L14,50Z', 'rgba(120,20,90,.24)'));
    at(c, 4, 20, wob * 0.04, () => { blob(c, 0, 0, 19, 19, GOLD, 6); blob(c, 0, 0, 12, 12, '#fff', 0); c.lineWidth = 3.6; c.strokeStyle = '#d23a8c'; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 0); c.lineTo(6, 3); c.stroke(); });
    c.restore();
    strokeP(c, 'M-34,-158 Q6,-136 44,-158', OUT, 17); strokeP(c, 'M-34,-158 Q6,-136 44,-158', stage ? GOLD : '#8d2fa0', 7); blob(c, 6, -144, 8, 9, GOLD, 5);
    // arms, then boa over the shoulders
    const arm = (d, x, y) => { const ex = d * 196, ey = Math.max(-56, y * 0.28 - 8); tube(c, d * 120, -98, d * 176, -42, lerp(d * 122, x, 0.62) + d * 26, lerp(-60, y, 0.42) + 18, 39, EN_SKIN); feather(d < 0 ? BOA_L.slice(0, 3) : BOA_R.slice(0, 3)); tube(c, lerp(d * 122, ex, 0.78), -50, ex, ey, x, y, 32, glove); curve(c, lerp(d * 122, ex, 0.78) - 5, -54, ex - 8, ey - 4, x - 7, y, gloveHi, 5); };
    const bx = p[0], by = p[1] + b * 2 + sin(t * 1.6) * 2, fx0 = p[3], fy = p[4] + b * 2 + sin(t * 1.9 + 1) * 3;
    const handFront = e.id === 'smug' || e.id === 'love' || e.id === 'shocked' || e.id === 'sad';
    const left = () => { if (p[6] === 'hip') { hose(c, [-118, -98, -176, -92, -196, -40], 39, EN_SKIN); feather(BOA_L.slice(0, 3)); hose(c, [-190, -58, -214, -14, -182, 14, -158, 32, -116, 40], 32, glove); curve(c, -196, -52, -210, -18, -184, 8, gloveHi, 5); hand(c, -98, 44, 1.75, 1, glove, 'rest', -1, helper && '#e0245e'); watch(c, -146, 32, 1.4, t, 0); return; } arm(-1, fx0 + sin(p[5]) * -30, fy + 44); watch(c, fx0 + sin(p[5]) * -28, fy + 37, p[5] * 0.7, t, 0); hand(c, fx0, fy, p[5], 1.08, glove, p[6], -1, helper && '#e0245e'); };
    const right = () => {
      if (helper) { const q = e.id === 'sad' ? [52, -104, -0.6, 'rest'] : e.id === 'shocked' || e.id === 'happy' ? [166, -226, 0.25, 'open'] : e.id === 'love' ? [100, -196, -0.4, 'rest'] : e.id === 'angry' ? [160, -214, 0.1, 'fist'] : [166, -180, 0.4, 'open'], y = q[1] + b * 2; arm(1, q[0] - sin(q[2]) * 30, y + 44); watch(c, q[0] - sin(q[2]) * 28, y + 37, q[2] * 0.7, t, 1); hand(c, q[0], y, q[2], 1.05, EN_SKIN, q[3], 1, '#e0245e'); return; }
      arm(1, bx - 34, by + 52); if (stage) microphone(c, bx - 42, by - 22, -0.3); else gravyBoat(c, bx, by, p[2] + sin(t * 1.6) * 0.04, t, e.id === 'tipsy' || e.id === 'shocked'); watch(c, bx - 38, by + 41, 0.15, t, 1); hand(c, bx - 42, by + 6, 0.1, 0.95, glove, stage ? 'fist' : 'posh', -1); };
    feather(BOA_L); feather(BOA_R); if (!handFront) left();
    // head
    c.save(); c.translate(hx, hy); c.rotate(tilt);
    at(c, 14, -128, sin(t * 1.4) * 0.018, () => {
      clockHand(c, -20, 0, -1 + Math.floor(t) % 2 * 0.03, 118); clockHand(c, 18, 2, 1.02 + Math.floor(t + 0.5) % 2 * 0.03, 104);
      c.translate(-14, 128);
      shape(c, 'M-2,-196 C-16,-224 6,-252 40,-256 C62,-258 70,-238 56,-232 C46,-228 48,-216 46,-196Z', CREAM, LW, () => fillP(c, 'M24,-190 C18,-222 40,-236 70,-240 L70,-180Z', '#efcfc6'));
      swirl(c, 'M-34,-182 C-48,-210 0,-220 26,-222 C62,-222 78,-196 60,-176 C40,-160 -18,-158 -34,-182Z', 'M-34,-178 C0,-172 44,-186 64,-212', 'M-30,-172 C10,-160 50,-180 66,-206 L80,-160 L-20,-150Z');
      swirl(c, 'M-66,-144 C-82,-176 -24,-190 22,-192 C76,-194 102,-160 82,-134 C56,-112 -44,-114 -66,-144Z', 'M-68,-140 C-10,-126 56,-144 88,-178', 'M-60,-128 C0,-112 70,-136 92,-166 L110,-100 L-60,-100Z');
    });
    for (const d of [-1, 1]) at(c, d * 88 + 4, 34, sin(t * 1.9 + d) * 0.12, () => { blob(c, 0, 0, 7, 7, GOLD, 5); blob(c, 0, 21, 12, 13, GOLD, 5); blob(c, 0, 21, 5.5, 6.5, '#fff8e0', 0); });
    shape(c, 'M-88,-26 C-94,26 -80,54 -44,74 C-20,87 4,93 18,93 C34,92 52,80 66,62 C84,40 90,14 87,-20 C86,-80 44,-108 0,-108 C-50,-108 -88,-80 -90,-26Z', EN_SKIN, LW, () => {
      fillP(c, 'M86,-60 C84,20 60,62 4,80 L10,110 L110,90 L110,-60Z', EN_SH); fillP(c, 'M-100,-70 L100,-110 L96,-2 C88,-34 76,-48 58,-54 C30,-34 -14,-26 -62,-32 C-76,-20 -84,-4 -88,14 L-100,20Z', EN_SH);
    });
    face(c, EN_FACE, e, t, talk); dot(c, 56, 58, 3.4, OUT); dot(c, 65, 51, 2.7, OUT); // two beauty spots, naturally
    // fringe: one big whipped wave
    for (const [x, y, q] of [[-106, -84, -0.75], [-88, -108, -0.2], [92, -100, 1.5]]) at(c, x, y, q + sin(t * 2.2 + x) * 0.07, () => { strokeP(c, 'M14,24 C-16,-8 -22,-26 -8,-32 C2,-34 4,-22 -4,-21', OUT, 16); strokeP(c, 'M14,24 C-16,-8 -22,-26 -8,-32 C2,-34 4,-22 -4,-21', CREAM, 5.5); });
    at(c, 94, -34, 0.06 + sin(t * 1.8) * 0.03, () => shape(c, 'M-18,-44 C22,-50 34,-10 18,14 C14,32 26,40 34,36 C26,56 -2,52 -4,28 C-4,6 4,-12 -18,-44Z', CREAM, 6, () => strokeP(c, 'M2,-40 C22,-16 2,8 8,34', ORCHID, 8)));
    shape(c, 'M-92,34 C-112,28 -122,4 -118,-18 C-136,-44 -124,-84 -96,-96 C-84,-126 -46,-142 -8,-136 C40,-150 96,-118 104,-70 C112,-44 112,-18 101,8 C99,-26 84,-50 56,-64 C50,-46 24,-38 6,-44 C-8,-32 -42,-30 -60,-42 C-74,-30 -64,-8 -84,0 C-90,10 -90,22 -92,34Z', CREAM, LW, () => {
      fillP(c, 'M-110,30 C-100,-20 -80,-34 -62,-50 C-40,-40 -12,-44 6,-54 C24,-48 46,-56 58,-72 C84,-56 100,-24 98,10 L60,-30 L-60,-10 L-80,50Z', '#efcfc6'); strokeP(c, 'M-112,-26 C-86,-92 4,-64 76,-126', ORCHID, 13); strokeP(c, 'M-84,-98 C-56,-118 -30,-122 -6,-124', '#fff', 8); strokeP(c, 'M-104,-52 C-72,-92 -10,-84 34,-112 M-20,-62 C10,-72 50,-88 84,-100 M52,-70 C74,-72 90,-60 98,-40', '#e9bdb6', 4.5);
    });
    strokeP(c, 'M-60,-42 C-34,-52 -24,-64 -18,-80 M6,-44 C28,-56 38,-68 42,-86 M-84,0 C-96,-14 -98,-30 -92,-48', OUT, 4.5);
    brows(c, EN_FACE, e);
    c.restore();
    if (handFront) left(); right();
    fx(c, e, t, hx, hy - 10, 124);
  }, tweak({ all: {}, neutral: { ti: 0.6, to: 0.7, mw: 23, mc: 8, sk: 0.8, bx: 11, br: 3, tilt: -0.075, gx: 0.2, bl: 0.75 }, smug: { ti: 0.55, to: 0.66, mw: 26, wink: 1, bx: 6, bl: 0.9 }, angry: { ti: 0.6 }, happy: { mw: 30 }, sad: { mc: -5, mw: 16 }, tipsy: { ti: 0.7, to: 0.42, mw: 25, mo: 16, tilt: 0.13 } }));
  const EN_FACE = { cx: 10, ey: 10, dx: 39, w: 27, h: 32, far: 0.92, seed: 1, by: -41, browLate: true, brow: '#a8467e', browW: 6, browL: 21, browO: { out: 0, arch: 12 }, nose: [18, 39, '#f0907c'], noseFn: noseS, my: 61, mx: 16, cheek: '#ff5a6e', eye: { big: 0.84, iris: '#b43fd0', glow: '#ff9ae6', lash: 9, wing: 13, shadow: '#c77bea', lashes: true }, mouth: { lip: '#e8266a', w: 0.84 } };

  // ================================================================ MINNIE MUM, founder of Just Enough
  // One colour all over, so she looks unfinished beside everybody else. In `love`, colour finally arrives.
  const MIN = { skin: '#f4dfc4', sh: '#dfc09c', hair: '#d8bc90', hsh: '#bd9d70', knit: '#cbb08a', ksh: '#b09269', blouse: '#f8efdd', bag: '#b79a70', iris: '#a88a5c', glow: '#e6cfa0', lip: '#dd9c8c', cheek: '#ee9a7e' };
  const MIN_WARM = { skin: '#ffd9ba', sh: '#f2ab8c', hair: '#e3b264', hsh: '#c48a41', knit: '#f0a878', ksh: '#d9855a', blouse: '#fff5e2', bag: '#c98a4c', iris: '#d98a1f', glow: '#ffe08a', lip: '#ec6a6a', cheek: '#ff5f7a' };
  const MIN_FACE = { bx: 0.3, br: 13, cx: 9, ey: 11, dx: 34, w: 22.5, h: 26, far: 0.92, seed: 2, by: -28, browL: 15, browW: 5, browO: { out: 0, arch: 6 }, nose: [14, 32, '#dfb48c'], my: 52, mx: 13, noseFn: noseS, joy: ['happy'] };
  const MIN_F = (K) => Object.assign({}, MIN_FACE, { brow: K.hsh, cheek: K.cheek, nose: [14, 35, K.sh], eye: { iris: K.iris, glow: K.glow, lash: 6.5, wing: 6, big: 0.84 }, mouth: { lip: K.lip, w: 0.64 } });
  const MIN_A = MIN_F(MIN), MIN_B = MIN_F(MIN_WARM);
  /** The beige biscuit: free, polite, and the reason nobody feels full. */
  function biscuit(c) { c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.lineTo(cos(a) * 25, sin(a) * 25); const q = a + TAU / 24; c.quadraticCurveTo(cos(q) * 31, sin(q) * 31, cos(a + TAU / 12) * 25, sin(a + TAU / 12) * 25); } c.closePath(); ink(c, '#e3c795', 4.5); blob(c, 0, 0, 18, 18, '#efdcb4', 0); for (const [x, y] of [[-7, -7], [7, -7], [-7, 7], [7, 7], [0, 0]]) dot(c, x, y, 2.3, '#a98654'); }
  cast('minnie', (c, e, t, talk, b) => {
    const K = e.id === 'love' ? MIN_WARM : MIN, F = e.id === 'love' ? MIN_B : MIN_A, hy = -214 + e.lift * 0.5 + b; c.translate(0, -27);
    // bun and back of the hair
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.6); blob(c, 0, -116, 47, 43, K.hair, LW);
    c.save(); c.beginPath(); c.ellipse(0, -116, 43, 39, 0, 0, TAU); c.clip(); blob(c, 22, -96, 42, 32, K.hsh, 0); strokeP(c, 'M-30,-112 C-30,-142 22,-148 28,-116 C30,-94 -8,-92 -8,-112 C-8,-124 10,-124 10,-114', K.hsh, 5); shine(c, -20, -134, 12, 6, -0.6, 0.6); c.restore();
    strokeP(c, 'M-44,-84 C-20,-76 20,-76 44,-84', OUT, 18); strokeP(c, 'M-42,-84 C-20,-77 20,-77 42,-84', K.blouse, 7); c.restore();
    // buttoned up to the chin
    shape(c, 'M-24,-160 L-26,-110 L32,-110 L30,-160Z', K.skin, LW, () => fillP(c, 'M-40,-170 L40,-170 L40,-128 Q4,-112 -40,-130Z', K.sh));
    shape(c, 'M-114,70 C-122,-46 -108,-92 -56,-112 Q4,-92 62,-112 C112,-92 128,-46 120,70Z', K.knit, LW, () => { fillP(c, 'M54,-120 C80,-60 70,0 40,40 L150,40 L150,-120Z', K.ksh); for (let i = 0; i < 9; i++) curve(c, -104 + i * 26, 20, -104 + i * 26, -4, -104 + i * 26, 2, K.ksh, 5); });
    shape(c, 'M-34,-104 L0,-46 L40,-104 L24,-124 L-18,-124Z', K.blouse, 5);
    shape(c, 'M2,-104 C-18,-122 -42,-124 -52,-110 C-56,-88 -24,-76 2,-100Z', K.blouse, LW - 1); shape(c, 'M4,-104 C24,-122 48,-124 58,-110 C62,-88 30,-76 4,-100Z', K.blouse, LW - 1, () => fillP(c, 'M30,-130 L70,-130 L70,-70 L30,-76Z', K.sh));
    at(c, 3, -92, 0, () => { c.beginPath(); c.arc(0, -8, 8, Math.PI, 0); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = K.hsh; c.stroke(); rr(c, -13, -8, 26, 22, 6, e.id === 'love' ? '#ffc52e' : '#dcc59a', 5); dot(c, 0, 1, 3.4, OUT); rr(c, -1.5, 1, 3, 8, 1, OUT, 0); });
    // handbag held just so
    const up = { shocked: [72, -150, -0.5, 'rest'], angry: [112, -186, 0.1, 'point'], sad: [52, -116, -0.75, 'rest'], love: [86, -168, -0.35, 'rest'], smug: [124, -166, 0.15, 'posh'] }[e.id];
    const bag = () => { c.beginPath(); c.ellipse(-4, -30, 40, 34, 0, Math.PI, 0); c.lineWidth = 19; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 7; c.strokeStyle = K.hsh; c.stroke(); rr(c, -78, -30, 148, 90, 16, K.bag, LW); c.save(); c.beginPath(); c.roundRect(-74, -26, 140, 82, 12); c.clip(); fillP(c, 'M24,-60 L90,-60 L90,40 L10,40Z', K.ksh); shine(c, -56, -16, 10, 4, -0.2, 0.5); strokeP(c, 'M-80,-4 L80,-4', K.hsh, 5); c.restore(); rr(c, -18, -38, 28, 22, 6, e.id === 'love' ? '#ffc52e' : '#ecd9ae', 5); };
    const arm = (d, x, y) => hose(c, [d * 90, -72, d * 130, -54, d * 120, -6, d * 106, 12, x, y], 32, d > 0 ? K.ksh : K.knit);
    if (!up) { arm(1, 48, -46); rr(c, 20, -66, 18, 38, 6, K.blouse, 5); hand(c, 8, -50, -1.45, 0.84, K.skin, 'rest', 1); } bag();
    arm(-1, -52, -46); rr(c, -44, -66, 18, 38, 6, K.blouse, 5); hand(c, -14, -50, 1.45, 0.84, K.skin, 'rest', -1);
    // head: perfectly level
    const sleeve = () => { const y = up[1] + b, hx = up[0]; hose(c, [92, -72, 130, -54, 130, -8, 140, -40, hx + 2 - sin(up[2]) * 34, y + 40], 31, K.ksh); at(c, hx - sin(up[2]) * 24, y + 26, up[2], () => rr(c, -19, -7, 38, 16, 6, K.blouse, 5)); hand(c, hx, y, up[2], 0.86, K.skin, up[3], 1); if (e.id === 'smug') at(c, hx - 6, y - 34, -0.12, () => { biscuit(c); hand(c, 5, 34, 0.2, 0.01, K.skin, 'fist', 1); }); };
    if (up && (e.id === 'angry' || e.id === 'smug')) sleeve();
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.6);
    shape(c, 'M-82,-20 C-90,-92 -42,-104 0,-104 C46,-104 92,-90 84,-20 C86,10 80,30 70,36 L-66,36 C-78,28 -82,6 -82,-20Z', K.hair, LW, () => fillP(c, 'M50,-110 L110,-110 L110,50 L50,50Z', K.hsh));
    shape(c, 'M-72,-22 C-76,22 -60,46 -32,62 C-14,72 4,76 16,76 C30,75 44,64 54,50 C68,32 74,10 72,-20 C70,-66 40,-84 0,-84 C-44,-84 -70,-64 -72,-22Z', K.skin, LW, () => { fillP(c, 'M72,-60 C72,20 48,52 0,66 L10,100 L110,90 L110,-60Z', K.sh); fillP(c, 'M-90,-90 L90,-90 L80,-10 C70,-40 40,-52 10,-62 C-20,-34 -60,-30 -76,-4Z', K.sh); });
    face(c, F, e, t, talk);
    for (const d of [-1, 1]) at(c, d * 74 + 3, 36, 0, () => { blob(c, 0, 0, 8, 8, '#fff8ea', 4.5); dot(c, -2, -2, 2.4, '#fff'); });
    shape(c, 'M-82,10 C-96,-40 -78,-100 -6,-108 C60,-112 98,-70 86,10 C80,-18 60,-44 14,-64 C-8,-36 -60,-34 -82,10Z', K.hair, LW, () => { fillP(c, 'M14,-64 C60,-48 84,-20 88,20 L110,20 L110,-110 L60,-104 C70,-80 40,-70 14,-64Z', K.hsh); strokeP(c, 'M-76,-30 C-60,-58 -20,-62 4,-76 M-64,-58 C-44,-76 -20,-82 2,-88', K.hsh, 4.5); shine(c, -34, -86, 18, 5, -0.4, 0.55); });
    strokeP(c, 'M14,-64 C10,-80 2,-96 -6,-107', OUT, 4.5); for (const d of [-1, 1]) at(c, d * 76 + 2, 6, sin(t * 1.7 + d) * 0.05, () => { const q = d < 0 ? 'M-2,-16 C-14,6 -10,26 2,36 C8,22 8,4 8,-12Z' : 'M2,-16 C14,6 10,26 -2,36 C-8,22 -8,4 -8,-12Z'; shape(c, q, d < 0 ? K.hair : K.hsh, 5); });
    if (e.id === 'shocked' || e.id === 'angry') { strokeP(c, 'M-40,-100 C-64,-122 -84,-112 -78,-98', OUT, 13); strokeP(c, 'M-36,-96 C-64,-122 -84,-112 -78,-98', K.hair, 4.5); } // one hair out of place: that is how you know
    brows(c, F, e);
    c.restore();
    if (up && e.id !== 'angry' && e.id !== 'smug') sleeve();
    fx(c, e, t, 0, hy - 4, 100);
  }, tweak({ all: { ir: 0.92 }, neutral: { ti: 0.74, to: 0.7, mc: 6, mw: 17, bl: 0.7 }, happy: { mo: 0, mc: 9, mw: 22, ba: -3 }, angry: { ti: 0.62, to: 0.84, mo: 0, mc: -5, mw: 16, ba: 10, tilt: 0 }, sad: { mw: 15, mc: -5 }, smug: { mw: 18 }, love: { ir: 1.1, mw: 24, mo: 9 }, shocked: { mo: 22, mw: 12 } }));

  // ================================================================ the four chefs
  const WHITE = '#ffffff', WSH = '#ddd0ea';
  /** Chef jacket, apron bib and neckerchief. w = half shoulder. */
  function jacket(c, b, w, col, sh, main, o) {
    o = o || {}; const d = `M${-w - 8},40 C${-w - 22},-50 ${-w - 2},-112 -58,-134 Q4,-108 66,-134 C${w + 6},-112 ${w + 26},-50 ${w + 12},40Z`;
    c.save(); c.scale(1 + b * 0.004, 1 + b * 0.006);
    shape(c, d, col, LW, () => { fillP(c, `M${w * 0.45},-140 C${w * 0.75},-70 ${w * 0.65},0 ${w * 0.3},50 L${w + 60},50 L${w + 60},-140Z`, sh); });
    const bib = `M${-w * 0.58},-70 Q4,-58 ${w * 0.66},-70 L${w * 0.74},40 L${-w * 0.66},40Z`;
    strokeP(c, `M-52,-128 Q${-w * 0.56},-100 ${-w * 0.5},-66 M60,-128 Q${w * 0.64},-100 ${w * 0.58},-66`, OUT, 24); strokeP(c, `M-52,-128 Q${-w * 0.56},-100 ${-w * 0.5},-66 M60,-128 Q${w * 0.64},-100 ${w * 0.58},-66`, main, 11);
    shape(c, bib, main, LW, () => { fillP(c, `M${w * 0.3},-90 L${w + 10},-90 L${w + 10},50 L${w * 0.12},50Z`, 'rgba(60,10,70,.2)'); strokeP(c, `M${-w * 0.48},-56 Q4,-46 ${w * 0.56},-56`, 'rgba(255,255,255,.5)', 4); });
    if (o.badge) o.badge(); c.restore();
  }
  const neckOf = (c, skin, sh, w, top) => shape(c, `M${-w},${top} L${-w - 4},-122 Q4,-100 ${w + 12},-122 L${w + 8},${top}Z`, skin, LW, () => fillP(c, `M${-w - 10},${top} L${w + 20},${top} L${w + 20},${top + 52} Q10,${top + 72} ${-w - 10},${top + 46}Z`, sh));
  function scarf(c, col, sh, t) { const w = sin(t * 1.8) * 0.05; at(c, 6, -110, 0.1 + w, () => { shape(c, 'M0,0 C10,26 2,42 18,52 C30,40 34,16 12,-4Z', sh, 6); shape(c, 'M0,2 C-14,24 -10,40 -26,48 C-38,32 -30,8 -10,-4Z', col, 6); }); shape(c, 'M-58,-142 C-62,-122 -30,-100 6,-100 C40,-100 72,-120 66,-142 C40,-118 -28,-118 -58,-142Z', col, LW, () => fillP(c, 'M20,-150 L80,-150 L80,-90 L20,-90Z', 'rgba(60,10,70,.2)')); blob(c, 6, -108, 14, 12, col, 6); shine(c, 2, -112, 4, 2.4, -0.4, 0.7); }

  // ---------------------------------------------------------------- MAX, 19: all gas
  const MX = { skin: '#ffd0a0', sh: '#f2a37c', hair: '#ff7a1a', hsh: '#d9520f', main: '#f03a36' };
  const MAX_FACE = { cx: 12, ey: 4, dx: 35, w: 20, h: 21.5, far: 0.9, seed: 3, by: -29, brow: '#d9520f', browW: 10, browL: 19, browO: { out: 7, arch: 6 }, nose: [20, 31, '#ee8a66'], my: 56, mx: 15, cheek: '#ff6a5a', eye: { iris: '#1d9c86', glow: '#7df0c4', lash: 8, wing: 4 }, mouth: {} };
  function spatula(c, x, y, rot) { at(c, x, y, rot, () => { tube(c, 0, 40, 0, 0, 0, -52, 8, '#5a3a6e', 6); rr(c, -26, -124, 52, 68, 11, '#dfe6f2', LW); for (let i = -1; i <= 1; i++) rr(c, i * 14 - 3.5, -110, 7, 34, 3.5, OUT, 0); shine(c, -19, -114, 3.5, 8, 0, 0.95); }); }
  const MAX_POSE = { neutral: [152, -120, 0.2, null], happy: [154, -158, 0.22, [-164, -226, -0.15, 'fist']], angry: [154, -150, 0.24, [-160, -190, -0.1, 'fist']], sad: [104, -76, 0.6, null], shocked: [150, -150, 0.3, [-164, -212, -0.25, 'open']], smug: [156, -140, 0.2, [-134, -208, 0.1, 'peace']], tipsy: [140, -120, 0.4, null], love: [156, -112, 0.25, [-30, -86, 0.75, 'fist']] };
  cast('max', (c, e, t, talk, b) => {
    const hy = -236 + e.lift * 0.7 + b * 1.8, lag = sin(t * 2.4) * 3, p = MAX_POSE[e.id];
    c.save(); c.translate(0, hy); c.rotate(e.tilt); for (const [x, y, q, k] of [[-74, -44, -2.7, 1.1], [-84, -14, -3, 1.2], [-80, 18, 2.95, 1], [74, -42, -0.45, 0.9], [82, -14, -0.1, 1], [76, 14, 0.25, 0.8]]) at(c, x, y, q + sin(t * 2 + x) * 0.03, () => shape(c, 'M-20,-22 C4,-22 26,-12 44,6 C24,8 4,20 -20,22Z', MX.hair, LW), k); c.restore();
    neckOf(c, MX.skin, MX.sh, 39, hy + 50);
    const arm = (d, x, y, r) => { const ex = d * 190, ey = -34, hx = x - sin(r) * 34, yy = y + cos(r) * 34; const X = ex * 0.94, qx = (ex + hx) / 2 + d * 8, qy = (ey + yy) / 2 + 8, bx = lerp(X, hx, 0.3) + d * 5, by = lerp(ey, yy, 0.3) + 3; tube(c, X, ey, qx, qy, hx, yy, 30, MX.skin); hose(c, [d * 120, -88, d * 168, -80, X, ey, lerp(X, bx, 0.6) + d * 3, lerp(ey, by, 0.6), bx, by], 42, d > 0 ? WSH : WHITE); at(c, bx, by, Math.atan2(yy - ey, hx - ex) + Math.PI / 2, () => rr(c, -27, -10, 54, 20, 8, WHITE, 6)); };
    jacket(c, b, 124, WHITE, WSH, MX.main, { badge: () => { rr(c, 34, -48, 34, 26, 5, '#ffd23e', 5); c.fillStyle = OUT; c.fillRect(40, -38, 22, 4); c.fillRect(40, -31, 14, 4); } });
    scarf(c, MX.main, '#b81f2c', t);
    const hb = b * 2 + sin(t * 2.7) * 2;
    spatula(c, p[0] + sin(p[2]) * 6, p[1] + hb, p[2]); arm(1, p[0], p[1] + hb, p[2] * 0.4); hand(c, p[0], p[1] + hb, p[2] * 0.6, 1.06, MX.skin, 'fist', -1);
    const left = () => { const q = p[3]; arm(-1, q[0], q[1] + hb, q[2]); hand(c, q[0], q[1] + hb, q[2], 1.08, MX.skin, q[3], -1); };
    if (p[3] && e.id !== 'smug') left(); else if (!p[3]) tube(c, -118, -88, -176, -60, -158, 30, 42, WHITE);
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.7) * 0.012);
    blob(c, -82, 12, 14, 18, MX.skin, LW); strokeP(c, 'M-86,6 C-78,8 -80,16 -84,18', MX.sh, 4);
    shape(c, 'M-80,-30 C-84,14 -78,42 -62,60 C-44,82 -18,101 12,101 C34,101 50,86 64,64 C78,42 84,10 80,-24 C80,-80 44,-100 0,-100 C-46,-100 -80,-80 -80,-30Z', MX.skin, LW, () => { fillP(c, 'M80,-60 C82,16 62,50 14,84 L10,110 L110,90 L110,-60Z', MX.sh); fillP(c, 'M-90,-110 L90,-110 L84,-30 C70,-46 60,-40 48,-38 L30,-50 L10,-32 L-14,-50 L-40,-28 L-58,-44 L-82,-14Z', MX.sh); });
    strokeP(c, 'M8,86 L4,97 M15,87 L15,99 M22,86 L26,96', MX.hsh, 3.4);
    for (const [x, y] of [[-34, 40], [-24, 35], [-25, 45], [56, 36], [64, 41]]) dot(c, x, y, 2.5, '#dd7d55');
    face(c, MAX_FACE, e, t, talk);
    at(c, -49, 24, -0.5, () => { if (e.id === 'sad') return; rr(c, -14, -6, 28, 12, 6, '#ffe6b0', 4); rr(c, -5, -5, 10, 10, 2, '#f0b870', 0); });
    shape(c, 'M-86,-22 C-92,-60 -76,-90 -40,-96 L60,-96 C84,-88 92,-56 86,-24 C78,-36 70,-46 60,-52 C60,-38 54,-28 46,-22 C40,-40 32,-50 20,-56 C20,-40 10,-28 -2,-22 C-4,-38 -10,-50 -20,-56 C-24,-40 -36,-26 -52,-20 C-52,-32 -54,-42 -58,-50 C-70,-44 -80,-34 -86,-22Z', MX.hair, LW, () => { fillP(c, 'M-100,-60 C-40,-76 40,-76 100,-60 L100,-110 L-100,-110Z', MX.hsh); strokeP(c, 'M-40,-40 L-30,-58 M8,-36 L14,-58 M50,-36 L52,-54', '#ffb35a', 5); });
    brows(c, MAX_FACE, e);
    at(c, 0, -70, -0.05 + lag * 0.006, () => {
      const pf = e.id === 'sad' ? 0.82 : e.id === 'shocked' ? 1.1 : 1; c.save(); c.scale(1, pf);
      shape(c, 'M-66,-14 C-118,-18 -146,-74 -116,-112 C-110,-160 -52,-186 -8,-168 C36,-194 108,-178 118,-128 C152,-92 130,-24 74,-14Z', WHITE, LW, () => { fillP(c, 'M70,-200 C130,-120 100,-50 40,-10 L160,0 L160,-200Z', WSH); strokeP(c, 'M-34,-24 C-38,-60 -52,-84 -62,-100 M0,-24 C0,-66 4,-92 0,-118 M38,-24 C42,-58 56,-84 68,-96', '#cdbfe0', 7); shine(c, -84, -108, 11, 22, 0.5, 0.95); }); c.restore();
      shape(c, 'M-82,10 C-40,24 40,24 86,10 L82,-28 C40,-16 -40,-16 -78,-28Z', MX.main, LW, () => { fillP(c, 'M30,-40 L100,-40 L100,40 L20,40Z', 'rgba(60,10,70,.22)'); strokeP(c, 'M-68,-14 C-50,-8 -30,-5 -10,-4', '#ff9a8c', 5); });
    });
    c.restore(); if (p[3] && e.id === 'smug') left();
    fx(c, e, t, 2, hy - 2, 112);
  }, tweak({ neutral: { mw: 22, mc: 8, sk: 0.5, br: 3 }, happy: { mw: 33, mo: 36 }, smug: { mw: 24 }, love: { mw: 24, mo: 15 } }));

  // ---------------------------------------------------------------- ROSA, the aunt. Yes, THE aunt
  const RO = { skin: '#bf784b', sh: '#9a5239', hair: '#46204a', hhi: '#9450a0', main: '#12b5a6', coat: '#fff0f5', csh: '#e3c3d6' };
  const ROSA_FACE = { cx: 12, ey: 6, dx: 38, w: 26, h: 29, far: 0.91, seed: 4, by: -34, brow: '#2f1436', browW: 8.5, browL: 21, browO: { out: 0, arch: 12 }, nose: [18, 36, '#8f4634'], noseFn: noseS, my: 58, mx: 16, cheek: '#ff5a50', eye: { big: 0.83, iris: '#a8551a', glow: '#ffc04d', lash: 9, wing: 11, lashes: true, shadow: '#e0609a' }, mouth: { lip: '#e03a66', w: 0.84 } };
  const flower = (c, x, y, k) => at(c, x, y, 0, () => {
 for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; blob(c, cos(a) * 13, sin(a) * 13, 12, 12, '#ff5fa2', 5.5); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; blob(c, cos(a) * 11, sin(a) * 11, 10.5, 10.5, '#ff5fa2', 0); } dot(c, 0, 0, 9, '#ff9cc8'); strokeP(c, 'M-5,0 C-4,-7 6,-6 5,1 C4,5 -2,4 -1,0', '#c22a6c', 3.2); 
  }, k);
  const RO_DRESS = 'M-108,-74 C-108,-114 -66,-126 -38,-114 C-14,-104 22,-122 50,-146 L90,-139 C112,-122 122,-102 118,-72 C114,-36 84,-24 78,8 C84,42 138,58 148,140 L-140,140 C-132,58 -76,42 -70,8 C-76,-24 -106,-38 -108,-74Z';
  cast('rosa', (c, e, t, talk, b, o) => {
    const eve = o.look === 'evening'; frame(c, 0.84, 130);
    const hy = -238 + e.lift * 0.6 + b * 1.6, sw = sin(t * 1.8) * 2.5, big = e.id === 'happy' || e.id === 'shocked';
    c.save(); c.translate(0, hy); c.rotate(e.tilt); puffs(c, [[-84, -36, 34], [-102, 0, 36], [-100 + sw * 0.4, 42, 36], [-82 + sw, 78, 32], [86, -34, 30], [102, 0, 32], [100 + sw * 0.4, 42, 33], [84 + sw, 76, 29]], RO.hair); for (const [x, y, q] of [[-124, -26, -0.9], [-128, 44, -1.5], [126, -24, 1], [122, 50, 1.6]]) at(c, x, y, q + sin(t * 2 + x) * 0.08, () => { strokeP(c, 'M0,16 C-14,0 -14,-18 0,-20 C10,-20 8,-8 0,-10', OUT, 15); strokeP(c, 'M0,16 C-14,0 -14,-18 0,-20 C10,-20 8,-8 0,-10', RO.hhi, 4.5); }); strokeP(c, 'M-120,-12 C-124,-26 -112,-34 -104,-32 M-120,36 C-124,24 -116,18 -108,18 M-98,80 C-102,70 -94,64 -88,64 M98,-22 C106,-24 112,-18 112,-10 M104,28 C112,26 118,32 116,40', RO.hhi, 6); c.restore();
    // strong shoulders, narrow waist
    c.save(); c.scale(1 + b * 0.004, 1 + b * 0.004); if (e.id === 'smug') c.transform(1, 0, -0.07, 1, 0, 0);
    shape(c, `M-37,${hy + 50} L-43,-143 C-84,-138 -134,-136 -150,-100 C-136,-80 -98,-70 -76,-46 L84,-46 C106,-70 144,-80 158,-100 C142,-136 92,-138 53,-143 L46,${hy + 50}Z`, RO.skin, LW, () => { fillP(c, 'M-60,-200 L70,-200 L70,-168 Q10,-134 -60,-168Z', RO.sh); strokeP(c, 'M-76,-124 C-50,-120 -28,-126 -14,-134 M86,-124 C60,-120 38,-126 26,-134', RO.sh, 5); strokeP(c, 'M5,-98 Q2,-88 4,-70', RO.sh, 4.5); });
    if (eve) shape(c, RO_DRESS, '#d4204f', LW, () => { fillP(c, 'M70,-150 C120,-60 46,-14 50,20 C64,60 104,80 100,150 L170,150 L170,-150Z', 'rgba(90,0,60,.3)'); strokeP(c, 'M-94,-50 C-68,-26 -18,-30 3,-56 C28,-30 78,-26 104,-50', 'rgba(90,0,60,.32)', 6); strokeP(c, 'M-60,56 C-30,74 40,70 74,44 M-82,92 C-40,108 40,104 92,78', 'rgba(90,0,60,.28)', 6); strokeP(c, 'M-84,-92 C-78,-108 -60,-112 -46,-108', '#ff7f9c', 7); });
    else {
      shape(c, 'M-82,-139 L2,-70 L92,-139 C112,-134 118,-112 118,-78 C116,-40 88,-28 82,10 L-74,10 C-80,-28 -108,-40 -110,-78 C-110,-112 -102,-134 -82,-139Z', RO.coat, LW, () => { fillP(c, 'M74,-150 C110,-80 60,-30 50,20 L150,20 L150,-150Z', RO.csh); strokeP(c, 'M-100,-58 C-74,-32 -20,-34 3,-60 C28,-34 80,-32 108,-58', RO.csh, 7); strokeP(c, 'M3,-66 C-8,-44 -22,-26 -40,-12', OUT, 4.5); });
      shape(c, 'M-82,-139 L2,-70 L-16,-50 L-96,-112Z', RO.coat, 6); shape(c, 'M92,-139 L2,-70 L26,-48 L106,-112Z', RO.csh, 6);
      shape(c, 'M-88,-24 Q4,-2 96,-24 C86,0 82,14 88,34 C102,60 138,80 148,140 L-140,140 C-130,80 -94,60 -80,34 C-74,14 -78,0 -88,-24Z', RO.main, LW, () => { fillP(c, 'M50,-30 C40,0 44,30 62,60 C84,90 96,110 96,150 L170,150 L170,-30Z', 'rgba(30,10,80,.22)'); strokeP(c, 'M-84,-13 Q4,9 92,-13', '#ffd23e', 6); for (const y of [12, 32, 52]) for (const x of [-20, 28]) { dot(c, x, y, 7, OUT); dot(c, x, y, 4, '#ffd23e'); } });
      // her old stage mask, tucked in the waistband. Nobody ask
      at(c, -84, 54, 0.22 + sw * 0.01, () => { shape(c, 'M-28,-30 C-34,4 -24,32 0,42 C24,32 34,4 28,-30 C10,-38 -10,-38 -28,-30Z', '#ff5fa2', 6, () => { fillP(c, 'M-6,-44 L6,-44 L4,50 L-4,50Z', '#ffd23e'); fillP(c, 'M4,-50 L40,-50 L40,50 L8,50Z', 'rgba(90,0,90,.22)'); }); for (const d of [-1, 1]) { blob(c, d * 12, -8, 9.5, 8, '#ffd23e', 3); blob(c, d * 12, -8, 5.5, 4.5, OUT, 0); } blob(c, 0, 18, 8, 4.5, OUT, 0); });
    }
    if (eve) { shape(c, 'M-74,0 Q4,20 80,0 L82,20 Q4,42 -76,20Z', '#ffc52e', LW, () => fillP(c, 'M20,-10 L100,-10 L100,50 L14,50Z', 'rgba(170,70,0,.3)')); blob(c, 3, 19, 25, 20, '#ffe27a', 6); at(c, 3, 19, 0, () => { blob(c, 0, -6, 5.5, 7, '#d4204f', 0); rr(c, -2, -2, 4, 15, 2, '#d4204f', 0); }); }
    c.restore();
    const spoon = (x, y, r) => at(c, x, y, r, () => { tube(c, 0, 60, 0, 0, 0, -30, 9, '#d99a54', 6); blob(c, 0, -54, 21, 29, '#e8b26c', LW); blob(c, 1, -52, 12, 19, '#c9823c', 0); });
    // toned bare arms: shoulder cap, upper arm, forearm
    const guns = (d, q, w) => { hose(c, [d * 138, -96, ...q], w || 41, RO.skin); curve(c, d * 128, -78, d * 144, -66, d * 160, -80, RO.sh, 4.5); };
    const cuff = (x, y, r) => at(c, x, y, r, () => { rr(c, -26, -9, 52, 18, 7, '#ffc52e', 6); shine(c, -10, -3, 7, 2.5, 0, 0.7); });
    const nails = eve ? '#d4204f' : '#ff5fa2';
    if (big) { // double biceps, because she can
      for (const d of [-1, 1]) { const open = e.id === 'shocked', hx = d * (open ? 186 : 150), yy = -206 + sin(t * 3) * 2; if (!open && d > 0) spoon(hx, yy, 0.35); hose(c, [d * 138, -98, d * 176, -112, d * 200, -62, d * 222, -110, hx, yy + 34], 42, RO.skin); curve(c, d * 150, -114, d * 172, -124, d * 188, -100, RO.sh, 5); cuff(lerp(d * 206, hx, 0.75), -158, d * -0.4); hand(c, hx, yy, open ? d * 0.25 : d * -0.15, 1.16, RO.skin, open ? 'open' : 'fist', d, open && nails); }
    } else if (e.id === 'love') { spoon(156, -120, 0.3); guns(1, [186, -80, 184, -30, 188, -66, 158, -92]); hand(c, 156, -120, 0.12, 1.12, RO.skin, 'fist', -1); guns(-1, [-190, -70, -178, -14, -130, -20, -62, -70]); cuff(-104, -42, 1.1); hand(c, -32, -90, 0.95, 1.14, RO.skin, 'rest', -1, nails); }
    else if (e.id === 'smug') { spoon(134, -132, 0.45); guns(1, [196, -80, 192, -26, 190, -66, 142, -104]); cuff(160, -86, -0.75); hand(c, 132, -130, -0.25, 1.12, RO.skin, 'fist', -1); guns(-1, [-200, -76, -202, -14, -168, 22, -112, 30]); cuff(-146, 18, 1.2); hand(c, -86, 34, 1.75, 1.08, RO.skin, 'rest', -1, nails); }
    else { // arms folded: the default aunt position
      const y = 18 + b * 1.5 + (e.id === 'sad' ? 8 : 0); spoon(96, -100 + y, 0.5); guns(1, [186, -64, 170, -28 + y, 60, -36 + y, -60, -66 + y]); guns(-1, [-182, -60, -164, -22 + y, -60, -2 + y, 58, -48 + y]); cuff(16, -34 + y, 1.2); curve(c, -104, -2 + y, -60, 0 + y, -20, -12 + y, RO.sh, 5); hand(c, 86, -64 + y, 0.95, 1.12, RO.skin, 'rest', -1, nails);
    }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.3) * 0.01);
    shape(c, 'M-82,-26 C-88,22 -74,50 -42,70 C-20,84 4,91 18,90 C34,89 50,76 62,60 C80,38 85,12 82,-22 C82,-80 44,-102 0,-102 C-48,-102 -82,-80 -82,-26Z', RO.skin, LW, () => { fillP(c, 'M82,-60 C84,18 60,56 8,78 L10,110 L110,90 L110,-60Z', RO.sh); fillP(c, 'M-90,-110 L90,-110 L84,-24 C60,-56 30,-60 4,-62 C-30,-40 -70,-38 -84,-2Z', RO.sh); });
    face(c, ROSA_FACE, e, t, talk); dot(c, 47, 62, 3.4, RO.hair);
    for (const d of [-1, 1]) at(c, d * 84 + 2, 38, sin(t * 2.2 + d) * 0.12, () => { c.beginPath(); c.arc(0, 16, 17, 0, TAU); c.lineWidth = 16; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = '#ffd23e'; c.stroke(); });
    puffs(c, [[-76, -46, 20], [-50, -64, 23], [-18, -73, 24], [20, -76, 23], [54, -67, 22], [79, -43, 17]], RO.hair); strokeP(c, 'M-60,-46 C-62,-58 -52,-64 -44,-62 M-28,-56 C-28,-68 -18,-72 -10,-70 M44,-52 C44,-62 54,-66 60,-62', RO.hhi, 5.5); puffs(c, [[-86, -12, 12]], RO.hair);
    brows(c, ROSA_FACE, e);
    if (eve) { // no hat tonight
      puffs(c, [[-64, -84, 27], [-30, -106, 31], [12, -112, 33], [52, -98, 29], [80, -72, 24], [-84, -56, 22], [-44, -70, 22], [0, -80, 24], [42, -74, 22]], RO.hair); strokeP(c, 'M-76,-84 C-78,-100 -62,-106 -52,-100 M-38,-110 C-36,-126 -16,-128 -10,-116 M18,-118 C22,-134 42,-128 44,-116 M60,-92 C66,-104 80,-98 80,-86 M-20,-84 C-18,-94 -4,-96 0,-88', RO.hhi, 6); flower(c, -70, -62, 1.5); brows(c, ROSA_FACE, e);
    } else at(c, 4, -74, 0.07 + sw * 0.006, () => {
      shape(c, 'M-72,-16 C-128,-26 -140,-84 -100,-118 C-72,-150 -20,-146 6,-134 C50,-158 120,-140 150,-96 C176,-56 156,-12 110,-8 L72,-8Z', WHITE, LW, () => { fillP(c, 'M90,-160 C150,-90 110,-50 20,-20 L180,10 L190,-160Z', RO.csh); strokeP(c, 'M-34,-24 C-44,-60 -56,-76 -70,-90 M10,-24 C10,-60 14,-84 26,-100 M52,-20 C66,-50 92,-66 116,-66', '#dcb8cf', 7); shine(c, -90, -98, 10, 20, 0.7, 0.95); });
      shape(c, 'M-84,12 C-40,26 40,26 86,12 L82,-24 C40,-12 -40,-12 -80,-24Z', RO.main, LW, () => { fillP(c, 'M30,-40 L100,-40 L100,40 L20,40Z', 'rgba(30,10,80,.22)'); strokeP(c, 'M-70,-10 C-56,-5 -40,-2 -24,-1', '#8ff0e0', 5); });
      flower(c, -58, -4, 1);
    });
    c.restore(); fx(c, e, t, 2, hy - 2, 124);
  }, tweak({ neutral: { ti: 0.9, to: 0.9, mc: 8, sk: 0.6, mw: 21, bx: 8, bl: 0.75 }, angry: { mw: 25 }, sad: { mc: -5 }, smug: { ti: 0.46, to: 0.6, mw: 24, bl: 0.9, tilt: -0.1, bx: 12 } }));

  // ---------------------------------------------------------------- BARON, nobility, probably
  const BA = { skin: '#ffdcc6', sh: '#eeae9c', hair: '#f7f3ff', hsh: '#d3c8e6', main: '#f5b81f', coat: '#fffbea', csh: '#e6d8c6' };
  const BARON_FACE = { cx: 10, ey: -4, dx: 31, w: 19, h: 20, far: 0.91, seed: 5, by: -34, brow: BA.hair, browW: 11, browL: 20, browO: { out: 10, arch: 8 }, my: 58, mx: 12, cheek: '#ff7a80', eye: { iris: '#4f7fd0', glow: '#b5e2ff', lash: 6.5, wing: 3 }, mouth: { w: 0.62, teeth: 'none' }, nose: [17, 22, '#f29a8c'], noseFn: (c, x, y, col) => { blob(c, x, y, 13, 11, col, 5.5); shine(c, x - 4, y - 4, 4, 2.6, -0.4, 0.75); } };
  function teacup(c, x, y, rot, t, jump) {
    at(c, x, y, rot, () => { blob(c, 0, 30, 46, 11, '#fff', 6); blob(c, 0, 28, 30, 5, WSH, 0); c.beginPath(); c.arc(36, 2, 13, -1.6, 1.8); c.lineWidth = 17; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); shape(c, 'M-36,-20 C-36,12 -20,28 0,28 C20,28 36,12 36,-20Z', '#fff', LW, () => { fillP(c, 'M10,-30 L50,-30 L50,40 L-4,40Z', WSH); strokeP(c, 'M-40,-6 L40,-6', BA.main, 6); }); blob(c, 0, -20, 36, 9, '#c9803a', 6); shine(c, -10, -22, 11, 2.4, 0, 0.6); });
    if (jump) { for (const [dx, dy, q] of [[-18, -62, 9], [10, -80, 11], [30, -56, 7]]) blob(c, x + dx, y + dy + sin(t * 9 + dx) * 4, q, q * 1.15, '#c9803a', 5); }
    else for (const d of [-1, 1]) { const q = sin(t * 2 + d) * 6; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(x + d * 11, y - 36); c.bezierCurveTo(x + d * 11 + 8 + q, y - 48, x + d * 11 - 10, y - 56, x + d * 11 + q, y - 72); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
  }
  cast('baron', (c, e, t, talk, b) => {
    const hy = -222 + e.lift * 0.6 + b * 2, lag = sin(t * 1.5) * 4, cy = (e.id === 'sad' ? -84 : -118) + b * 2;
    c.save(); c.translate(0, hy); c.rotate(e.tilt); puffs(c, [[-68, -18, 24], [-74, 12, 22], [-66, 38, 16], [70, -16, 20], [75, 12, 19], [68, 36, 14]], BA.hair); c.restore();
    neckOf(c, BA.skin, BA.sh, 27, hy + 50); jacket(c, b, 102, BA.coat, BA.csh, BA.main);
    shape(c, 'M-40,-140 L2,-108 L-18,-82 L-58,-116Z', BA.coat, 6); shape(c, 'M50,-140 L8,-108 L30,-82 L68,-116Z', BA.csh, 6);
    at(c, 5, -104, sin(t * 1.9) * 0.03, () => { shape(c, 'M0,0 C-20,-26 -46,-26 -48,-18 C-42,0 -42,8 -48,20 C-44,28 -20,24 0,0Z', '#d8345f', 6, () => strokeP(c, 'M-40,-10 L-20,-4', '#ff8aa8', 5)); shape(c, 'M0,0 C20,-26 46,-26 48,-18 C42,0 42,8 48,20 C44,28 20,24 0,0Z', '#b3214c', 6); blob(c, 0, 0, 11, 12, '#d8345f', 6); });
    // waiter's arm with its cloth
    tube(c, -98, -86, -158, -70, -164, 0, 33, BA.coat); tube(c, -160, -6, -110, 10, -62, -34, 31, BA.coat); hand(c, -42, -44, 1.2, 0.9, '#ffffff', 'rest', -1);
    shape(c, 'M-128,-30 C-112,-40 -84,-38 -74,-28 L-70,40 L-136,40Z', '#fff', LW, () => { fillP(c, 'M-96,-40 L-60,-40 L-60,40 L-92,40Z', WSH); strokeP(c, 'M-140,14 L-60,14', BA.main, 6); });
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.1) * 0.018);
    shape(c, 'M-68,-40 C-74,20 -64,56 -38,80 C-18,98 22,98 40,82 C64,58 74,20 70,-36 C70,-80 38,-98 0,-98 C-40,-98 -68,-80 -68,-40Z', BA.skin, LW, () => { fillP(c, 'M70,-60 C72,20 54,66 8,84 L10,120 L110,90 L110,-60Z', BA.sh); fillP(c, 'M-90,-110 L90,-110 L90,-44 L-90,-40Z', BA.sh); });
    strokeP(c, 'M-40,21 Q-28,27 -17,21 M30,21 Q40,26 48,20', BA.sh, 4);
    face(c, BARON_FACE, e, t, talk);
    const m = { happy: -14, love: -12, smug: -15, neutral: -6, sad: 17, angry: 10, shocked: -24, tipsy: 4 }[e.id] + sin(t * 2.2) * 1.6 - talk * 5;
    for (const d of [-1, 1]) { const x = 14, w = d > 0 ? 72 : 80; c.beginPath(); c.moveTo(x, 32); c.bezierCurveTo(x + d * 26, 24, x + d * w * 0.66, 46, x + d * (w - 8), 34 + m); c.quadraticCurveTo(x + d * w, 26 + m, x + d * (w + 6), 24 + m * 1.5); c.bezierCurveTo(x + d * (w + 14), 58 + m * 0.8, x + d * w * 0.5, 72, x, 47); c.closePath(); ink(c, d > 0 ? BA.hsh : BA.hair, LW); curve(c, x + d * 12, 42, x + d * w * 0.42, 54, x + d * w * 0.8, 46 + m * 0.7, d > 0 ? '#b8abd2' : BA.hsh, 4); }
    (BARON_FACE.noseFn)(c, 17, 24, '#f29a8c');
    for (const d of [-1, 1]) puffs(c, [[d * 60 + 2, -52, 14], [d * 66 + 2, -34, 10]], BA.hair);
    brows(c, BARON_FACE, e);
    at(c, 2, -64, -0.02 + lag * 0.004, () => {
      const hat = () => { c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-60, -70, -62 + lag, -110, -70 + lag * 3, -178); c.bezierCurveTo(-50 + lag * 3, -224, 44 + lag * 3, -226, 66 + lag * 3.2, -176); c.bezierCurveTo(60 + lag, -110, 60, -70, 60, 0); c.closePath(); }; hat(); c.fillStyle = WHITE; c.fill(); c.save(); c.clip(); fillP(c, 'M26,-240 C40,-120 34,-60 24,10 L120,10 L120,-240Z', WSH); for (const x of [-30, 0, 30]) { c.beginPath(); c.moveTo(x, -30); c.bezierCurveTo(x, -90, x * 1.1 + lag, -120, x * 1.2 + lag * 2.6, -172); c.lineWidth = 6; c.strokeStyle = '#cdbfe0'; c.stroke(); } shine(c, -46 + lag * 2, -150, 6, 24, 0.05, 0.95); c.restore(); hat(); ink(c, null, LW);
      shape(c, 'M-70,10 C-34,22 36,22 72,10 L68,-30 C36,-18 -34,-18 -66,-30Z', BA.main, LW, () => { fillP(c, 'M24,-40 L100,-40 L100,40 L16,40Z', 'rgba(120,40,20,.25)'); strokeP(c, 'M-56,-15 C-42,-10 -28,-8 -14,-7', '#ffe9a0', 5); });
    });
    c.restore();
    const tx = 128, tilt = e.id === 'shocked' ? 0.12 + sin(t * 20) * 0.04 : e.id === 'tipsy' ? 0.35 : 0; tube(c, 102, -86, 168, -66, 178, -16, 33, BA.csh); tube(c, 178, -12, 172, 4, tx + 12, cy + 64, 30, BA.csh); teacup(c, tx, cy, tilt, t, e.id === 'shocked'); hand(c, tx + 8, cy + 46, -0.15, 0.95, '#ffffff', 'posh', 1);
    fx(c, e, t, 2, hy - 6, 108);
  }, tweak({ neutral: { ti: 0.3, to: 0.2, br: 2 }, happy: { ti: 0.62, to: 0.6, mo: 15, mw: 22, br: 7 }, angry: { ti: 0.36, to: 0.6, mo: 0, ba: 11 }, sad: { ti: 0.72, to: 0.42 }, shocked: { ti: 1.2, to: 1.2, br: 22, mo: 24, mw: 15 }, smug: { ti: 0.36, to: 0.44 }, tipsy: { ti: 0.4, to: 0.2, mo: 8 }, love: { ti: 0.95, to: 0.86, mo: 12 } }));

  // ---------------------------------------------------------------- BANDIT, allegedly a chef
  const BN = { fur: '#e5627c', sh: '#b94266', paw: '#6e2a52', main: '#5b5cf0', white: '#fff4e8' };
  const BANDIT_FACE = { cx: 10, ey: 0, dx: 42, w: 24, h: 25, far: 0.92, seed: 6, by: -40, browLate: true, brow: '#6e2a52', browW: 8, browL: 17, browO: { out: 0, arch: 8 }, my: 64, mx: 16, cheek: '#ff4f78', bx: 0.5, br: 15, eye: { big: 0.82, iris: '#e08a10', glow: '#ffec7a', lash: 8, wing: 13 }, mouth: { teeth: 'fang', w: 0.88 } };
  const BN_POSE = { neutral: [null, [134, -140, 0.1, 'posh']], happy: [[-158, -206, -0.2, 'open'], [160, -202, 0.2, 'open']], angry: [[-156, -170, 0, 'fist'], [156, -164, 0, 'fist']], sad: [[-36, -74, 0.8, 'rest'], [50, -74, -0.8, 'rest']], shocked: [[-164, -218, -0.15, 'open'], [166, -214, 0.15, 'open']], smug: [null, [138, -140, 0.1, 'open']], tipsy: [null, [134, -130, 0.3, 'open']], love: [[-76, -168, 0.4, 'rest'], [90, -166, -0.4, 'rest']] };
  cast('bandit', (c, e, t, talk, b) => {
    const hy = -232 + e.lift * 0.8 + b * 1.6, lag = sin(t * 2.2) * 3, p = BN_POSE[e.id], w = sin(t * 2.6) * 9;
    // tail: an enormous plume, one solid cream tip
    at(c, 96, 10, w * 0.005, () => { const T = 'M-30,20 C70,36 118,-30 110,-118 C106,-176 74,-206 66,-268 C22,-236 -8,-190 2,-128 C8,-80 0,-40 -30,20Z'; shape(c, T, BN.fur, LW, () => { fillP(c, 'M70,-230 C70,-120 70,-40 10,30 L130,40 L130,-230Z', BN.sh); fillP(c, 'M-20,-166 L16,-156 L34,-186 L56,-150 L76,-182 L92,-152 L130,-176 L130,-290 L-20,-290Z', '#fff0e2'); fillP(c, 'M66,-270 C66,-220 92,-190 92,-152 L130,-176 L130,-280Z', '#f2d3c8'); strokeP(c, 'M22,-120 C20,-90 22,-70 12,-40 M50,-112 C54,-84 50,-60 40,-36', BN.sh, 6); }); });
    neckOf(c, BN.fur, BN.sh, 42, hy + 50);
    jacket(c, b, 112, '#eef0ff', '#c9cbec', BN.main, { badge: () => { at(c, 46, -30, 0.14, () => { rr(c, -17, -14, 34, 28, 4, '#ffd23e', 5); strokeP(c, 'M-11,-8 L-5,-8 M3,-8 L10,-8 M-11,8 L-5,8 M3,8 L10,8', OUT, 2.6); }); } });
    const arm = (d, q) => { const y = q[1] + b * 2, hx = q[0] - sin(q[2]) * 32, yy = y + 34, ex = d * 184, ey = Math.max(-34, yy * 0.2 - 20); tube(c, d * 108, -86, d * 162, -80, ex, ey, 38, d > 0 ? '#c9cbec' : '#eef0ff'); tube(c, ex, ey, (ex + hx) / 2 + d * 10, (ey + yy) / 2 + 10, hx, yy, 30, BN.fur); hand(c, q[0], y, q[2], 1.06, BN.paw, q[3], -d); };
    const coin = e.id === 'neutral' || e.id === 'smug' || e.id === 'tipsy';
    if (coin) { tube(c, -110, -86, -170, -60, -152, 30, 38, '#eef0ff'); arm(1, p[1]); const h = e.id === 'neutral' ? 0 : abs(sin(t * 2.4)), k = e.id === 'neutral' ? 0.95 : abs(cos(t * 7)) * 0.85 + 0.15; at(c, p[1][0] + (e.id === 'neutral' ? 2 : 4), p[1][1] - (e.id === 'neutral' ? 30 : 54) - h * 46 + b * 2, 0.15, () => { c.scale(k, 1); blob(c, 0, 0, 23, 23, '#ffc52e', 6); blob(c, 0, 0, 14, 14, '#ffe27a', 0); star(c, 0, 0, 5, 9, 4, -Math.PI / 2, '#d88a10', 0); }); }
    else if (e.id !== 'love') { arm(-1, p[0]); arm(1, p[1]); }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.5) * 0.014);
    shape(c, 'M-82,-50 C-90,-16 -104,4 -134,16 C-118,24 -112,30 -110,35 C-120,44 -126,52 -130,62 C-106,60 -84,64 -66,74 C-44,92 -12,108 17,108 C42,108 62,92 82,73 C98,63 114,59 136,60 C132,50 126,43 116,34 C120,28 126,22 138,14 C112,2 98,-18 90,-50 C80,-90 44,-104 2,-104 C-42,-104 -74,-90 -82,-50Z', BN.fur, LW, () => {
      fillP(c, 'M-100,-110 L110,-110 L98,-44 L-92,-40Z', BN.sh); strokeP(c, 'M15,-58 C12,-30 12,-10 16,16', '#f58aa0', 10);
      fillP(c, 'M-150,8 C-112,30 -76,42 -46,40 C-20,38 -4,24 3,6 C7,22 12,30 17,32 C22,30 26,22 30,6 C36,24 52,38 76,39 C102,40 124,26 150,6 L150,130 L-150,130Z', BN.white); fillP(c, 'M150,20 C112,42 88,60 62,82 C46,98 30,106 14,110 L150,130Z', '#f2d3c8');
    });
    face(c, BANDIT_FACE, e, t, talk);
    shape(c, 'M5,35 C8,29 25,29 28,35 C27,44 20,48 16,48 C12,48 6,44 5,35Z', OUT, 0); shine(c, 12, 35, 4, 2.2, -0.2, 0.9);
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) curve(c, 16 + d * 40, 60 + i * 9, 16 + d * 58, 57 + i * 11, 16 + d * 76, 60 + i * 15 + sin(t * 3 + i) * 1.5, OUT, 3);
    brows(c, BANDIT_FACE, e);
    at(c, 4, -68, 0.07 + lag * 0.006, () => {
      shape(c, 'M-56,-14 C-84,-30 -92,-82 -70,-112 C-56,-146 -20,-152 0,-136 C24,-168 74,-156 80,-114 C98,-84 86,-30 62,-12Z', WHITE, LW, () => { fillP(c, 'M46,-180 C80,-110 70,-50 20,-10 L130,0 L130,-180Z', WSH); strokeP(c, 'M-24,-24 C-26,-52 -34,-72 -42,-84', '#cdbfe0', 7); shine(c, -62, -98, 7, 16, 0.4, 0.95); });
      at(c, 18, -86, 0.2, () => { rr(c, -21, -19, 42, 38, 5, '#ffd23e', 5.5); strokeP(c, 'M-14,-26 L-14,-14 M0,-26 L0,-14 M14,-26 L14,-14 M-14,14 L-14,26 M0,14 L0,26 M14,14 L14,26', OUT, 3.4); });
      const er = { sad: 0.95, angry: 0.6, shocked: -0.1, love: 0.3, tipsy: 0.45, happy: 0.06 }[e.id] || 0; // the ears do half the acting
      for (const d of [-1, 1]) at(c, d * 66 + 2, 0, d * (0.14 + er * (e.id === 'tipsy' && d < 0 ? 0.1 : 1) + (sin(t * 0.9 + d) > 0.96 ? 0.14 : 0) + sin(t * 1.5 + d) * 0.015), () => { c.scale(d, 1);
        shape(c, 'M-40,14 C-42,-50 -22,-104 22,-142 C50,-100 58,-40 46,20Z', BN.fur, LW, () => { fillP(c, 'M22,-150 C30,-100 40,-40 28,30 L70,30 L70,-150Z', BN.sh); fillP(c, 'M-20,20 C-22,-36 -8,-74 18,-104 C32,-70 36,-30 28,20Z', '#fff0e2'); fillP(c, 'M-2,20 C-4,-20 4,-52 18,-78 C26,-50 28,-20 22,20Z', '#ffb0b8'); fillP(c, 'M-50,-96 L0,-92 L14,-104 L28,-90 L70,-96 L70,-160 L-50,-160Z', BN.paw); }); });
      shape(c, 'M-86,12 C-40,26 40,26 90,12 L86,-26 C40,-14 -40,-14 -82,-26Z', BN.main, LW, () => { fillP(c, 'M30,-40 L110,-40 L110,40 L20,40Z', 'rgba(30,10,60,.25)'); strokeP(c, 'M-72,-12 C-54,-6 -34,-3 -14,-2', '#aab0ff', 5); });
    });
    c.restore(); if (e.id === 'love') { arm(-1, p[0]); arm(1, p[1]); }
    if (e.id !== 'love' && e.id !== 'sad') scarf2(c, t); fx(c, e, t, 2, hy - 2, 128);
  }, tweak({ neutral: { gx: 0.42, ti: 0.84, to: 0.84, sk: 0.6, mw: 22 }, smug: { mw: 26 }, happy: { mw: 30 }, love: { mw: 24 } }));
  function scarf2(c, t) { at(c, 6, -126, sin(t * 1.8) * 0.02, () => { shape(c, 'M-60,-16 C-30,8 40,8 70,-16 C74,4 40,36 8,50 C-26,36 -64,6 -60,-16Z', BN.main, LW, () => { fillP(c, 'M24,-30 L90,-30 L90,60 L10,60Z', 'rgba(30,10,60,.25)'); for (const [x, y] of [[-34, 4], [-8, 14], [4, 34], [28, 14], [48, 0]]) dot(c, x, y, 4, '#dfe0ff'); }); }); }

  // ================================================================ THE REGULARS
  /** Whole arm to a hand. q: [x, y, rot, pose]; cuff: colour or null. Elbow hangs outside the body. */
  function armTo(c, d, sx, sy, q, w, col, skin, cuff, hs, nail) {
    const s = hs || 1, hx = q[0] - sin(q[2]) * 30 * s, yy = q[1] + cos(q[2]) * 30 * s, ex = d * Math.min(188, abs(sx) + 56), ey = clamp(yy * 0.25 - 12, -46, -4);
    hose(c, [d * abs(sx), sy, d * (abs(sx) + 46), sy + 6, ex, ey, (ex + hx) / 2 + d * 12, (ey + yy) / 2 + 12, hx, yy], w, col);
    if (cuff) at(c, hx, yy, q[2], () => rr(c, -w * 0.62, -8, w * 1.24, 18, 7, cuff, 6)); hand(c, q[0], q[1], q[2], s, skin, q[3], -d, nail);
  }
  const torso = (c, b, w, top, col, sh, inside) => { c.save(); c.scale(1 + b * 0.004, 1 + b * 0.006); shape(c, `M${-w - 10},40 C${-w - 20},-50 ${-w},${top + 22} -54,${top} Q4,${top + 24} 62,${top} C${w + 6},${top + 22} ${w + 24},-50 ${w + 14},40Z`, col, LW, () => { if (inside) inside(); fillP(c, `M${w * 0.45},${top - 20} C${w * 0.8},-70 ${w * 0.7},0 ${w * 0.3},50 L${w + 60},50 L${w + 60},${top - 20}Z`, sh); }); c.restore(); };

  // ---------------------------------------------------------------- ETHEL, table for two
  const ETHEL_FACE = { cx: 9, ey: 8, dx: 39, w: 24, h: 27, far: 0.92, seed: 7, by: -36, brow: '#a79fc6', browW: 7, browL: 18, browO: { out: 0, arch: 9 }, nose: [15, 37, '#f0957e'], noseFn: noseS, my: 58, mx: 13, cheek: '#ff5f7a', br: 18, joy: ['happy'], eye: { big: 0.84, iris: '#7a4fd0', glow: '#d3b4ff', lash: 7, wing: 7 }, mouth: { w: 0.86 } };
  const ET_P = { neutral: [[-40, -62, 0.8, 'rest'], [46, -62, -0.8, 'rest']], happy: [[-84, -166, 0.35, 'rest'], [96, -166, -0.35, 'rest']], sad: [[-36, -66, 0.7, 'rest'], [42, -70, -0.7, 'fist']], love: [[-34, -96, 0.5, 'rest'], [44, -96, -0.5, 'rest']], shocked: [[-146, -176, -0.1, 'open'], [152, -174, 0.1, 'open']], angry: [[-134, -150, 0, 'fist'], [140, -158, 0.1, 'point']], smug: [[-40, -62, 0.8, 'rest'], [132, -160, 0.2, 'point']] };
  cast('ethel', (c, e, t, talk, b) => {
    const hy = -232 + e.lift * 0.6 + b * 1.6, p = ET_P[e.id] || ET_P.neutral, H = '#e2ddf2', HS = '#bdb4d8', sk = '#ffdcc4', sh = '#f0ab9a';
    c.save(); c.translate(0, hy); c.rotate(e.tilt); blob(c, -4, -122, 50, 44, H, LW); strokeP(c, 'M-36,-118 C-36,-148 20,-152 26,-122 C28,-100 -14,-98 -14,-118 C-14,-130 4,-130 6,-120', HS, 6); shine(c, -26, -142, 12, 6, -0.6, 0.9); tube(c, -58, -154, -6, -124, 52, -92, 8, '#ff5fa2', 5); dot(c, -58, -154, 12, OUT); dot(c, -58, -154, 7, '#ffd23e'); puffs(c, [[-84, -42, 28], [-96, -8, 29], [-90, 28, 26], [-76, 56, 20], [86, -40, 26], [98, -6, 27], [92, 28, 24], [78, 54, 18]], H); strokeP(c, 'M-112,-8 C-110,-24 -94,-22 -92,-10 M-104,32 C-100,18 -88,20 -86,30 M100,2 C102,-12 114,-10 114,0', HS, 5); c.restore();
    neckOf(c, sk, sh, 27, hy + 50);
    torso(c, b, 104, -128, '#b06be0', 'rgba(70,16,120,.24)', () => { for (let y = 0; y < 5; y++) for (let x = -5; x < 6; x++) dot(c, x * 32 + (y % 2) * 16, -112 + y * 30, 6, '#e6bcff'); });
    shape(c, 'M-62,-132 C-104,-120 -110,-90 -96,-70 C-60,-78 -20,-62 4,-34 C28,-62 68,-78 106,-70 C118,-92 108,-122 70,-132 C40,-104 -28,-104 -62,-132Z', '#ff8fc0', LW, () => { fillP(c, 'M30,-140 L130,-140 L130,-30 L4,-30 Q40,-60 60,-80Z', 'rgba(190,30,110,.28)'); strokeP(c, 'M-92,-82 C-52,-88 -16,-70 4,-46 C26,-70 64,-88 100,-82', '#ffd0e6', 5); });
    heart(c, 4, -66, 1.9, '#ffc52e', 5);
    const front = () => { armTo(c, -1, 98, -84, p[0], 35, '#b06be0', sk, '#ffd0e6', 0.92); armTo(c, 1, 104, -84, p[1], 35, '#8f4fc4', sk, '#ffb0d6', 0.92); if (e.id === 'sad') at(c, 22, -96, 0.1 + sin(t * 2) * 0.05, () => shape(c, 'M-24,-20 C-6,-28 14,-26 28,-16 C22,0 26,18 10,26 C-6,20 -22,18 -28,6Z', '#fff', 5.5, () => fillP(c, 'M6,-30 L40,-30 L40,40 L-4,40Z', WSH))); };
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.3) * 0.012);
    shape(c, 'M-84,-24 C-92,28 -74,56 -42,72 C-20,86 2,91 16,91 C34,90 52,78 64,62 C84,40 88,12 84,-20 C82,-78 44,-100 0,-100 C-48,-100 -82,-76 -84,-24Z', sk, LW, () => { fillP(c, 'M84,-60 C86,18 62,54 12,78 L10,110 L110,90 L110,-60Z', sh); fillP(c, 'M-90,-110 L90,-110 L86,-28 L-88,-24Z', sh); });
    face(c, ETHEL_FACE, e, t, talk);
    // the wrong glasses
    for (const d of [-1, 1]) { const x = 9 + d * 39 * (d > 0 ? 0.94 : 1), rx = d > 0 ? 34 : 37; blob(c, x, 8, rx, 37, 'rgba(255,244,190,.16)', 0); c.beginPath(); c.ellipse(x, 8, rx, 37, 0, 0, TAU); c.lineWidth = 15; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = '#ff9d2b'; c.stroke(); strokeP(c, d < 0 ? 'M-56,-8 C-52,-16 -46,-20 -40,-22' : 'M24,-8 C28,-16 34,-20 40,-22', 'rgba(255,255,255,.9)', 5); }
    puffs(c, [[-74, -46, 21], [-46, -64, 24], [-12, -72, 25], [24, -72, 24], [56, -60, 22], [78, -40, 18]], '#f3f0fc'); strokeP(c, 'M-60,-58 C-58,-72 -42,-74 -36,-64 M-22,-66 C-20,-80 -2,-80 2,-70 M44,-62 C46,-74 60,-72 62,-62', HS, 5);
    brows(c, ETHEL_FACE, e); for (const d of [-1, 1]) blob(c, d * 84 + 2, 46, 8, 8, '#ffd23e', 5);
    c.restore(); front(); fx(c, e, t, 2, hy - 4, 122);
  }, tweak({ neutral: { mw: 22, mc: 9, bl: 0.8 }, happy: { mw: 27 }, love: { mw: 24 } }));
  for (const f of [ETHEL_FACE]) f.browLate = true;

  // ---------------------------------------------------------------- GERALD, the late Gerald
  const GERALD_FACE = { cx: 12, ey: 0, dx: 40, w: 24, h: 27, far: 0.92, seed: 8, by: -44, brow: '#7d86e0', browW: 11, browL: 21, browO: { out: 0, arch: 10 }, my: 48, mx: 14, cheek: '#ff8fb8', br: 20, joy: ['happy'], eye: { big: 0.82, iris: '#5566dc', glow: '#b4dcff', lash: 7, wing: 4, lashCol: '#3a3478' }, mouth: { w: 0.9, line: '#3a3478' } };
  const GE_P = { neutral: [[-44, -70, 0.7, 'rest'], [50, -70, -0.7, 'rest']], happy: [[-150, -196, -0.3, 'open'], [152, -120, 0.3, 'rest']], sad: [[-44, -62, 0.8, 'rest'], [50, -62, -0.8, 'rest']], shocked: [[-152, -190, -0.2, 'open'], [158, -190, 0.2, 'open']], love: [[-40, -104, 0.5, 'rest'], [50, -104, -0.5, 'rest']] };
  cast('gerald', (c, e, t, talk, b) => {
    const fl = sin(t * 1.5) * 7, G = '#eef1ff', GS = '#b9c4f7', p = GE_P[e.id] || GE_P.neutral; c.translate(0, fl - 14);
    const w = (i) => sin(t * 2.6 + i * 1.3) * 7;
    const ghost = () => { c.beginPath(); c.moveTo(-128, -20); c.bezierCurveTo(-142, -140, -138, -240, -106, -320); c.bezierCurveTo(-76, -398, 84, -400, 114, -322); c.bezierCurveTo(146, -240, 148, -140, 134, -18); for (let i = 0; i < 4; i++) { const x = 134 - i * 65.5; c.quadraticCurveTo(x - 12, 12 + w(i), x - 33, -4 + w(i) * 0.4); c.quadraticCurveTo(x - 52, -34, x - 65.5, -12); } c.closePath(); };
    for (let i = 0; i < 3; i++) { c.globalAlpha = 0.4; blob(c, -70 + i * 70, 4 + w(i), 20 - i * 3, 12, GS, 0); c.globalAlpha = 1; }
    ghost(); c.fillStyle = G; c.fill(); c.save(); c.clip(); fillP(c, 'M70,-420 C130,-260 110,-90 40,40 L190,40 L190,-420Z', GS); fillP(c, 'M-160,-60 L170,-60 L170,40 L-160,40Z', 'rgba(150,165,245,.3)'); shine(c, -84, -320, 15, 34, 0.45, 0.95); shine(c, -100, -262, 7, 12, 0.2, 0.9); c.restore(); ghost(); ink(c, null, LW);
    // comb-over, still neat after all these years
    at(c, 0, -372, sin(t * 1.8) * 0.03, () => { strokeP(c, 'M-34,12 C-30,-34 34,-44 62,-12 M-30,8 C-10,-20 30,-22 52,4 M-38,6 C-50,-18 -34,-36 -18,-34', OUT, 18); strokeP(c, 'M-34,12 C-30,-34 34,-44 62,-12 M-30,8 C-10,-20 30,-22 52,4 M-38,6 C-50,-18 -34,-36 -18,-34', '#9aa4ee', 6.5); });
    // bib, always ready for dinner
    shape(c, 'M-84,-142 Q8,-106 98,-142 L106,-74 Q100,-34 60,-34 L-46,-34 Q-84,-34 -88,-74Z', gingham(c, 'gerald', '#ffffff', '#ffb0c6', '#ff6f95', 17), LW, () => fillP(c, 'M40,-150 L120,-150 L120,-20 L20,-20Z', SHADE));
    at(c, 8, -126, 0, () => { shape(c, 'M0,0 C-18,-22 -42,-22 -44,-12 C-38,0 -38,8 -44,18 C-38,26 -16,20 0,0Z', '#5b6be0', 6); shape(c, 'M0,0 C18,-22 42,-22 44,-12 C38,0 38,8 44,18 C38,26 16,20 0,0Z', '#4453bd', 6); blob(c, 0, 0, 10, 11, '#7f8cf2', 6); });
    c.save(); c.translate(2, -242 + e.lift * 0.4); c.rotate(e.tilt * 0.7); face(c, GERALD_FACE, e, t, talk);
    if (e.id !== 'sad') strokeP(c, 'M-2,34 C4,28 10,28 14,32 C18,28 26,28 32,34 C24,40 18,40 14,36 C10,40 4,40 -2,34Z', '#7d86e0', 5); else strokeP(c, 'M-2,38 C4,30 10,29 14,32 C18,29 26,30 32,38', '#7d86e0', 7);
    c.restore();
    for (const d of [-1, 1]) { const q = p[d < 0 ? 0 : 1], hx = q[0] - sin(q[2]) * 30, yy = q[1] + 30 + b * 2; hose(c, [d * 122, -116, d * 178, -96, d * 164, -56, (d * 150 + hx) / 2, (yy - 40) / 2, hx, yy], 31, d > 0 ? '#d3dbfd' : G); hand(c, q[0], q[1] + b * 2, q[2], 0.98, d > 0 ? '#d3dbfd' : G, q[3], -d); }
    fx(c, e, t, 4, -262, 128);
  }, tweak({ neutral: { ba: -5, mw: 19, bl: 0.8 }, sad: { mw: 17 }, happy: { mw: 27 }, love: { bl: 1.2 } }));
  GERALD_FACE.my = 56;

  // ---------------------------------------------------------------- DENNIS, a robot named Dennis
  function ledFace(c, e, t, talk) {
    const g = { angry: '#ff5a66', shocked: '#ffd84a', sad: '#74c4ff', love: '#ff7fc2', tipsy: '#d69bff' }[e.id] || '#5dffc0', k = blinkAt(t, 4), dk = '#241d44', O = 50;
    c.save(); c.translate(10, 0); c.globalAlpha = 0.16; blob(c, 0, 4, 98, 56, g, 0); c.globalAlpha = 1;
    for (const d of [-1, 1]) { const x = d * O;
      if (e.id === 'happy') curve(c, x - 25, 4, x, -42, x + 25, 4, g, 12);
      else if (e.id === 'love') heart(c, x, -10, 2.7 + sin(t * 6) * 0.16, g, 0);
      else if (e.id === 'tipsy') { c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.5 + t * 3 * d, r = i * 1.0; c.lineTo(x + cos(a) * r, -10 + sin(a) * r); } c.strokeStyle = g; c.lineWidth = 5.5; c.stroke(); }
      else if (k < 0.5) curve(c, x - 22, -8, x, -2, x + 22, -8, g, 9);
      else { const rx = e.id === 'shocked' ? 25 : 22, ry = e.id === 'shocked' ? 34 : 29; c.save(); c.beginPath(); c.ellipse(x, -10, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = g; c.fillRect(x - 40, -60, 80, 100); const look = sin(t * 0.8) * 3 + 3;
        blob(c, x + look, -8, e.id === 'shocked' ? 7 : 12.5, e.id === 'shocked' ? 9 : 18, dk, 0); blob(c, x + look - 6, -17, e.id === 'shocked' ? 3 : 7, e.id === 'shocked' ? 4 : 9, '#fff', 0, 0.3); if (e.id !== 'shocked') dot(c, x + look + 6, 3, 3.6, '#fff');
        if (e.id === 'angry') poly(c, [[x - d * 34, -14], [x + d * 34, -38], [x + d * 34, -70], [x - d * 34, -70]], dk, 0); if (e.id === 'sad') poly(c, [[x - d * 34, -42], [x + d * 34, -14], [x + d * 34, -70], [x - d * 34, -70]], dk, 0); if (e.id === 'smug' || e.id === 'neutral') { c.fillStyle = dk; c.fillRect(x - 34, -62, 68, e.id === 'smug' ? 44 : 26); } c.restore(); }
      if (e.id === 'happy' || e.id === 'love' || e.id === 'neutral') { c.globalAlpha = 0.75; for (let i = 0; i < 3; i++) rr(c, x + d * 18 - 12 + i * 9, 25, 5, 5, 1, '#ff7fa8', 0); c.globalAlpha = 1; }
    }
    if (e.id === 'sad') { const q = (t * 0.6) % 1; for (let i = 0; i < 3; i++) rr(c, -72, 24 + ((q * 30 + i * 10) % 30), 7, 7, 1, g, 0); }
    const y = 32; c.strokeStyle = c.fillStyle = g; c.lineWidth = 7;
    if (talk > 0.05) { for (let i = -3; i <= 3; i++) { const h = 5 + talk * 24 * abs(sin(t * 11 + i * 1.7)) * (1 - abs(i) * 0.16); rr(c, i * 10 - 3.5, y - h / 2, 7, h, 3, g, 0); } }
    else if (e.id === 'happy' || e.id === 'love') { c.beginPath(); c.moveTo(-20, y - 8); c.lineTo(20, y - 8); c.quadraticCurveTo(16, y + 16, 0, y + 16); c.quadraticCurveTo(-16, y + 16, -20, y - 8); c.fill(); }
    else if (e.id === 'shocked') { c.beginPath(); c.ellipse(0, y + 3, 9, 12, 0, 0, TAU); c.stroke(); } else if (e.id === 'sad') curve(c, -14, y + 8, 0, y - 8, 14, y + 8, g, 7); else if (e.id === 'angry') { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(-24 + i * 8, y + (i % 2 ? -5 : 6)); c.stroke(); }
    else if (e.id === 'smug') curve(c, -14, y + 2, 4, y + 10, 18, y - 8, g, 7); else curve(c, -13, y - 2, 0, y + 10, 13, y - 2, g, 7);
    c.restore();
  }
  cast('dennis', (c, e, t, talk, b) => {
    const M = '#8fdcf0', MS = '#5fabcd', Y = '#ffd23e', hy = -262 + e.lift * 0.8 + b * 1.2, up = e.id === 'happy' || e.id === 'shocked' || e.id === 'love';
    tube(c, 4, -150, 4, -150, 4, -120, 40, '#6b7694'); for (const y of [-152, -136]) curve(c, -14, y, 4, y + 6, 22, y, OUT, 4);
    const claw = (x, y, r, d) => at(c, x, y, r, () => { rr(c, -17, 8, 34, 20, 7, '#6b7694', 6); for (const k of [-1, 1]) { const o = 1 + sin(t * 3 + d) * 0.06; strokeP(c, k < 0 ? 'M-6,6 C-34,0 -32,-30 -12,-36' : 'M6,6 C34,0 32,-30 12,-36', OUT, 26); } for (const k of [-1, 1]) strokeP(c, k < 0 ? 'M-6,6 C-34,0 -32,-30 -12,-36' : 'M6,6 C34,0 32,-30 12,-36', Y, 12); });
    if (!up) { hose(c, [-118, -86, -178, -84, -176, -20, -150, 2, -104, -50], 24, '#8b96b4'); hose(c, [124, -86, 184, -84, 182, -20, 156, 2, 112, -50], 24, '#6b7694'); }
    shape(c, 'M-98,40 L-108,-92 Q-108,-128 -74,-128 L82,-128 Q116,-128 116,-92 L106,40Z', M, LW, () => { fillP(c, 'M66,-140 L130,-140 L130,40 L50,40Z', MS); shine(c, -76, -112, 20, 6, -0.05, 0.9); });
    for (const d of [-1, 1]) { blob(c, d * 112 + 4, -88, 21, 22, '#6b7694', LW); dot(c, d * 112, -93, 5, '#b9c4dc'); }
    rr(c, -62, -104, 100, 50, 10, '#241d44', 6); const col = { angry: '#ff5a66', shocked: '#ffd84a', sad: '#74c4ff', love: '#ff7fc2' }[e.id] || '#5dffc0'; for (let i = 0; i < 6; i++) { const h = 6 + abs(sin(t * 4 + i * 1.4)) * (e.id === 'sad' ? 10 : 28); rr(c, -51 + i * 14, -62 - h, 8, h, 2, col, 0); } blob(c, 66, -92, 9, 9, '#ff5f7a', 5); blob(c, 66, -66, 9, 9, Y, 5);
    if (up) for (const d of [-1, 1]) { const y = -176 + sin(t * 5 + d) * 4; hose(c, [d * 118 + 3, -86, d * 186, -70, d * 190, -108, d * 190, -130, d * 168, y + 26], 24, d < 0 ? '#8b96b4' : '#6b7694'); claw(d * 166, y, d * 0.12, d); }
    // head
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.8 + sin(t * 1.2) * 0.01);
    const ant = sin(t * 3) * 7; curve(c, 0, -100, ant * 0.3, -130, ant, -146, OUT, 13); blob(c, ant, -158, 20, 20, col, LW); shine(c, ant - 7, -165, 6, 4, -0.5, 0.95);
    for (const d of [-1, 1]) { rr(c, d * 130 - 18, -40, 36, 74, 13, Y, LW); rr(c, d * 130 + (d > 0 ? 2 : -8), -26, 6, 44, 3, '#e09a14', 0); }
    shape(c, 'M-128,-58 Q-128,-104 -82,-104 L86,-104 Q132,-104 132,-58 L132,48 Q132,92 86,92 L-82,92 Q-128,92 -128,48Z', M, LW, () => { fillP(c, 'M100,-110 L150,-110 L150,100 L-140,100 L-140,74 Q90,84 100,40Z', MS); shine(c, -76, -90, 34, 6, 0, 0.95); });
    rr(c, -102, -74, 210, 138, 30, '#241d44', LW); c.save(); c.beginPath(); c.roundRect(-98, -70, 202, 130, 27); c.clip(); ledFace(c, e, t, talk); fillP(c, 'M-110,-80 L-40,-80 L-100,20 L-110,20Z', 'rgba(255,255,255,.1)'); c.restore();
    c.restore();
    if (!up) { // the soup he cannot eat. Somebody asked what he would like
      const sy = -62 + b * 1.5; blob(c, 4, sy + 34, 60, 11, '#fff', 6); shape(c, `M-64,${sy - 8} C-62,${sy + 30} -30,${sy + 38} 4,${sy + 38} C40,${sy + 38} 70,${sy + 30} 72,${sy - 8}Z`, '#fff', LW); blob(c, 4, sy - 8, 68, 17, '#fff', LW); blob(c, 4, sy - 7, 56, 11, '#ff8a3a', 0); shine(c, -18, sy - 10, 14, 3, 0, 0.6); for (const d of [-1, 1]) at(c, 4 + d * 92, sy + 8, d * -1.45, () => claw(0, 0, 0, d)); at(c, 28, sy - 6, 0.5, () => { rr(c, -4, -54, 8, 50, 4, '#dfe6f2', 4.5); });
    }
    fx(c, e, t, 2, hy, 142);
  });

  // ---------------------------------------------------------------- COLETTE PAN, critic. It is in the name
  const CO = { skin: '#ffe2d2', sh: '#f0b3a8', hair: '#33204f', hhi: '#7455b8', red: '#e0304a', suit: '#4b3168', ssh: '#35214f' };
  const COLETTE_FACE = { cx: 12, ey: 14, dx: 37, w: 25, h: 28, far: 0.91, seed: 9, by: -27, browLate: true, brow: '#b898f5', browW: 6, browL: 19, browO: { out: 7, arch: 12 }, nose: [18, 41, '#f0948a'], noseFn: noseS, my: 61, mx: 16, bx: 0.3, br: 14, cheek: '#ff6a80', eye: { big: 0.82, iris: '#a81f58', glow: '#ff86ac', heart: '#ffd23e', lash: 8, wing: 14, lashes: true, shadow: '#a678d8' }, mouth: { lip: '#d81f42', w: 0.72 } };
  cast('colette', (c, e, t, talk, b, o) => {
    const off = o.look === 'blouse'; frame(c, 0.88, 120);
    const hy = -236 + e.lift * 0.6 + b * 1.5, sw = sin(t * 1.6) * 3;
    c.save(); c.translate(2, hy); c.rotate(e.tilt); shape(c, 'M-80,-60 C-112,-20 -112,40 -104,84 C-84,92 -58,86 -40,72 L50,72 C66,92 92,100 112,96 C104,60 112,-20 84,-60Z', CO.hair, LW, () => strokeP(c, 'M-98,0 C-100,30 -98,56 -92,74 M96,0 C98,40 98,66 102,86', CO.hhi, 6)); c.restore();
    c.save(); c.scale(1 + b * 0.004, 1 + b * 0.004); if (e.id === 'neutral' || e.id === 'smug' || e.id === 'love') c.transform(1, 0, -0.06, 1, 0, 0);
    shape(c, `M-25,${hy + 50} L-30,-142 L-84,-126 L-52,-40 L62,-40 L92,-126 L42,-142 L35,${hy + 50}Z`, CO.skin, LW, () => { fillP(c, 'M-50,-200 L60,-200 L60,-168 Q10,-138 -50,-168Z', CO.sh); strokeP(c, 'M-54,-124 C-36,-120 -20,-126 -10,-132 M64,-124 C46,-120 30,-126 20,-132', CO.sh, 4.5); strokeP(c, 'M5,-94 Q2,-86 4,-70', CO.sh, 4.5); });
    const skirt = off ? '#2f2350' : '#2b1838'; shape(c, 'M-62,4 C-62,40 -106,60 -118,140 L128,140 C118,60 74,40 70,4Z', skirt, LW, () => { fillP(c, 'M36,0 C50,50 84,80 84,150 L150,150 L150,0Z', 'rgba(10,0,30,.35)'); strokeP(c, 'M-60,40 C-78,60 -92,84 -98,120', '#5d4590', 6); });
    if (off) { // silk blouse, collar open, sleeves pushed up
      shape(c, 'M-56,-137 L4,-58 L66,-137 C96,-132 114,-120 114,-82 C110,-42 80,-28 72,10 L-64,10 C-72,-28 -100,-42 -104,-82 C-104,-120 -86,-132 -56,-137Z', '#2fae78', LW, () => { fillP(c, 'M66,-150 C104,-80 50,-30 42,20 L140,20 L140,-150Z', '#1c7d5c'); strokeP(c, 'M-92,-58 C-68,-32 -20,-34 3,-58 C26,-34 78,-32 102,-58', '#1c7d5c', 6); strokeP(c, 'M-84,-96 C-80,-110 -70,-116 -58,-118 M-60,-16 L-44,6 M-34,-22 L-26,4', '#b6f5d2', 6); strokeP(c, 'M4,-56 L4,10', '#125a42', 4); dot(c, 4, -34, 4, GOLD); dot(c, 4, -12, 4, GOLD); });
      shape(c, 'M-56,-137 L4,-58 L-34,-62 L-78,-112Z', '#4fcf95', 5.5); shape(c, 'M66,-137 L4,-58 L44,-60 L88,-112Z', '#279468', 5.5);
      shape(c, 'M-68,0 Q4,16 76,0 L77,17 Q4,34 -68,17Z', '#7a2b3c', 6); rr(c, -11, 5, 30, 22, 5, GOLD, 5); rr(c, -4, 11, 16, 10, 2, '#7a2b3c', 0);
      strokeP(c, 'M-28,-140 Q4,-92 40,-140', '#d9961a', 4); blob(c, 5, -110, 7, 8, CO.red, 4.5);
    } else { // blazer cut like an opinion
      shape(c, 'M-48,-138 L4,-74 L58,-138 L52,-20 L-44,-20Z', '#fff', 5.5, () => { fillP(c, 'M20,-140 L70,-140 L70,0 L4,0Z', WSH); strokeP(c, 'M4,-72 L4,-10', '#b9aacd', 4); });
      shape(c, 'M-56,-136 L-6,-30 L4,-8 L16,-30 L66,-136 C98,-132 118,-120 116,-82 C112,-42 78,-30 70,2 C78,30 114,46 126,82 C92,90 48,82 18,62 L4,48 L-10,62 C-40,82 -84,90 -118,82 C-106,46 -70,30 -62,2 C-70,-30 -102,-42 -106,-82 C-108,-120 -88,-132 -56,-136Z', CO.suit, LW, () => { fillP(c, 'M72,-150 C110,-70 46,-24 48,6 C56,40 84,56 92,100 L150,100 L150,-150Z', CO.ssh); strokeP(c, 'M-94,-58 C-72,-32 -34,-32 -14,-46 M102,-58 C80,-32 42,-32 24,-46', CO.ssh, 6); strokeP(c, 'M-52,4 C-58,28 -84,44 -98,62', '#7855a0', 6); strokeP(c, 'M4,-8 L4,48', OUT, 5); strokeP(c, 'M-66,34 L-34,42 M44,42 L74,34', OUT, 5); });
      shape(c, 'M-56,-136 L-4,-26 L-34,-60 L-52,-64 L-46,-78 L-78,-108Z', '#5d3f80', 5.5); shape(c, 'M66,-136 L14,-26 L44,-60 L62,-64 L56,-78 L88,-108Z', CO.suit, 5.5); dot(c, 4, 2, 9, OUT); dot(c, 4, 2, 5.5, GOLD);
      at(c, 30, -136, 0.35 + sw * 0.02, () => { shape(c, 'M0,0 C18,10 34,14 46,34 C30,38 10,30 -4,10Z', CO.red, 5.5); shape(c, 'M0,2 C6,20 4,34 12,52 C-6,46 -16,26 -8,4Z', '#b01c40', 5.5); });
      shape(c, 'M-33,-166 C-40,-148 -24,-132 6,-130 C34,-131 50,-148 43,-166 C28,-152 -18,-152 -33,-166Z', CO.red, 6, () => { fillP(c, 'M14,-170 L60,-170 L60,-120 L10,-120Z', 'rgba(90,0,50,.28)'); strokeP(c, 'M-28,-150 C-18,-142 -6,-140 8,-140', '#ff8296', 4.5); }); blob(c, 33, -138, 9, 8, CO.red, 5.5);
    }
    c.restore();
    // notepad and pen
    const score = { love: '10', happy: '9', smug: '3', angry: '0', shocked: '?!', sad: '...' }[e.id] || 'OK.';
    const pen = { neutral: [76, -140, -0.4, 'fist'], smug: [76, -140, -0.4, 'fist'], love: [58, -92, -0.5, 'rest'], shocked: [132, -186, 0.2, 'open'], happy: [120, -150, -0.2, 'fist'], angry: [130, -160, 0.1, 'point'] }[e.id] || [112, -120, -0.35, 'fist'];
    const sl = off ? '#2fae78' : CO.suit, sd = off ? '#1c7d5c' : CO.ssh, atLips = e.id === 'neutral' || e.id === 'smug';
    const write = () => { armTo(c, 1, 92, -88, pen, 30, sd, CO.skin, off ? '#4fcf95' : '#fff', 0.94, CO.red); if (pen[3] === 'fist') at(c, pen[0] - 8, pen[1] + 2, pen[2] - 0.52 + sin(t * 3) * 0.03, () => { rr(c, -6, -46, 12, 40, 4, '#ffc52e', 5); poly(c, [[-6, -44], [6, -44], [0, -60]], '#ffe6c0', 5); }); };
    if (!atLips) write();
    if (off) { hose(c, [-90, -88, -152, -80, -166, -22, -150, 18, -104, 26], 30, sl); at(c, -116, 24, 1.4, () => rr(c, -19, -8, 38, 17, 6, '#4fcf95', 6)); hand(c, -78, 34, 1.75, 0.94, CO.skin, 'rest', -1, CO.red); }
    else {
      const ny = -56 + b * 2, nx = -134; hose(c, [-92, -88, -152, -84, -178, -30, -184, 14, nx - 18, ny + 50], 30, sl);
      at(c, nx, ny, -0.14, () => { rr(c, -38, -54, 76, 96, 6, '#fffdf2', LW); for (let i = 0; i < 4; i++) tube(c, -26 + i * 17, -62, -26 + i * 17, -54, -26 + i * 17, -48, 3.5, '#b9c4dc', 3.5); for (let i = 0; i < 2; i++) curve(c, -26, 18 + i * 11, 0, 15 + i * 11, 22 - i * 14, 18 + i * 11, '#b7a9cc', 4); c.fillStyle = CO.red; c.font = '900 34px "Arial Rounded MT Bold", "Trebuchet MS", sans-serif'; c.textAlign = 'center'; lettering(c, () => c.fillText(score, 0, -6)); });
      hand(c, nx - 26, ny + 46, 0.6, 0.86, CO.skin, 'rest', -1, CO.red);
    }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.2) * 0.01);
    shape(c, 'M-78,-26 C-84,20 -70,50 -38,72 C-16,88 6,95 18,94 C32,92 48,78 58,62 C76,40 82,12 78,-22 C78,-78 42,-98 0,-98 C-44,-98 -78,-76 -78,-26Z', CO.skin, LW, () => { fillP(c, 'M80,-60 C82,18 58,56 14,82 L10,110 L110,90 L110,-60Z', CO.sh); fillP(c, 'M-90,-110 L90,-110 L84,-22 L-86,-22Z', CO.sh); });
    face(c, COLETTE_FACE, e, t, talk); dot(c, -22, 56, 3.2, OUT);
    // razor bob with a blunt fringe
    shape(c, 'M-72,34 C-84,60 -92,76 -112,90 C-118,40 -118,-30 -92,-72 C-60,-112 60,-112 92,-72 C116,-30 118,50 122,104 C104,92 90,66 86,30 C86,4 84,-16 80,-32 C62,-27 46,-26 34,-28 L28,-40 L20,-27 C-10,-23 -40,-24 -62,-31 C-68,-10 -70,14 -72,34Z', CO.hair, LW, () => { strokeP(c, 'M-98,-30 C-94,-50 -82,-62 -70,-68 M-84,-44 C-50,-55 -10,-57 20,-54 M40,-54 C60,-56 76,-52 90,-44', CO.hhi, 8); strokeP(c, 'M-100,10 C-102,36 -102,50 -102,66 M102,10 C104,40 106,60 108,76', CO.hhi, 6); });
    brows(c, COLETTE_FACE, e);
    if (off) at(c, 4, -84, -0.06, () => { for (const d of [-1, 1]) shape(c, d < 0 ? 'M-66,-12 C-64,-26 -14,-26 -6,-10 C-8,18 -54,22 -66,-12Z' : 'M66,-12 C64,-26 14,-26 6,-10 C8,18 54,22 66,-12Z', '#2b1030', 6, () => fillP(c, 'M-60,-24 L-40,-24 L-54,14 L-70,14Z M14,-24 L32,-24 L18,14 L4,14Z', 'rgba(190,140,255,.6)')); strokeP(c, 'M-8,-10 Q0,-16 8,-10', CO.red, 6); });
    else at(c, -6, -74, -0.12 + sw * 0.004, () => { strokeP(c, 'M4,-74 C2,-88 10,-98 18,-102', OUT, 13); shape(c, 'M-94,6 C-140,-8 -128,-64 -62,-78 C-10,-92 84,-88 112,-48 C130,-16 100,10 74,12 C30,-4 -40,-4 -94,6Z', CO.red, LW, () => { fillP(c, 'M-110,0 C-40,-34 60,-30 130,-10 L130,40 L-110,40Z', 'rgba(90,0,50,.3)'); shine(c, -70, -56, 24, 8, -0.4, 0.75); }); strokeP(c, 'M-90,6 C-40,-6 30,-6 76,12', OUT, 13); strokeP(c, 'M-90,6 C-40,-6 30,-6 76,12', '#a8182f', 5); });
    c.restore(); if (atLips) write(); fx(c, e, t, 2, hy - 4, 124);
  }, tweak({ neutral: { ti: 0.56, to: 0.68, bx: 15, mc: 5, mw: 19, sk: 0.5, bl: 0.6, tilt: -0.05 }, smug: { ti: 0.46, to: 0.58, bx: 18, mw: 22 }, angry: { ti: 0.5 } }));

  // ---------------------------------------------------------------- SIR LOIN, knight of the Gravy Quest
  const LOIN_FACE = { cx: 10, ey: 2, dx: 35, w: 21, h: 23, far: 0.91, seed: 10, by: -31, brow: '#e0a52a', browW: 11, browL: 20, browO: { out: 8, arch: 7 }, nose: [18, 30, '#ee9a78'], my: 52, mx: 14, bx: 0.35, br: 15, cheek: '#ff6f6a', eye: { big: 0.8, iris: '#2f86e0', glow: '#a5ecff', lash: 7.5, wing: 4 }, mouth: { w: 1.02 } };
  cast('loin', (c, e, t, talk, b) => {
    const ST = '#a9b5d2', SS = '#7b86ac', SK = '#ffd6b0', SH = '#f0a884', GD = '#ffc52e', hy = -238 + e.lift * 0.7 + b * 1.7, sw = sin(t * 1.9) * 5;
    torso(c, b, 116, -128, ST, SS);
    shape(c, 'M-66,-132 Q4,-100 74,-132 L92,40 L-84,40Z', '#f0374a', LW, () => { fillP(c, 'M4,-140 L110,-140 L110,50 L4,50Z', '#ffc52e'); fillP(c, 'M56,-140 L110,-140 L110,50 L46,50Z', 'rgba(140,50,0,.22)'); }); star(c, 4, -52, 4, 34, 13, -Math.PI / 2, '#fff', 6);
    neckOf(c, '#7b86ac', '#5b6690', 52, hy + 50); shape(c, 'M-72,-150 C-74,-118 -34,-98 6,-98 C46,-98 86,-118 80,-150 C50,-126 -40,-126 -72,-150Z', ST, LW, () => strokeP(c, 'M-56,-124 C-30,-108 0,-106 20,-107', '#d6def0', 5));
    const gaunt = (d, q) => { const hx = q[0] - sin(q[2]) * 34, yy = q[1] + 36; hose(c, [d * 120, -88, d * 174, -80, d * 178, -28, (d * 178 + hx) / 2 + d * 10, (yy - 20) / 2 + 10, hx, yy], 37, d > 0 ? SS : ST); at(c, hx, yy - 2, q[2], () => shape(c, 'M-20,16 L-29,-14 Q0,-22 29,-14 L20,16Z', d > 0 ? SS : ST, 6)); hand(c, q[0], q[1], q[2], 1.1, d > 0 ? '#8f9bc0' : '#bcc7e0', q[3], -d); };
    const L = { happy: [[-156, -212, -0.2, 'fist'], [156, -172, 0.25, 'open']], smug: [[-46, -84, 0.7, 'fist'], [152, -190, 0.2, 'point']], shocked: [[-158, -196, -0.2, 'open'], [162, -196, 0.2, 'open']], sad: [[-44, -70, 0.8, 'rest'], [52, -70, -0.8, 'rest']], love: [[-40, -98, 0.5, 'rest'], [50, -98, -0.5, 'rest']] }[e.id] || [[-44, -82, 0.75, 'fist'], [156, -112, 0.2, 'fist']];
    if (e.id === 'neutral' || e.id === 'angry') at(c, L[1][0], L[1][1], 0.1, () => { poly(c, [[-11, -18], [11, -18], [11, -150], [0, -170], [-11, -150]], '#e6edf8', LW); fillP(c, 'M1,-18 L9,-18 L9,-150 L1,-160Z', '#b9c6de'); rr(c, -32, -26, 64, 15, 7, GD, 6); rr(c, -7, 14, 14, 28, 5, '#8a3a2a', 5); }); // a very large fork knife, probably
    for (const d of [-1, 1]) { blob(c, d * 118 + 4, -98, 42, 34, d > 0 ? SS : ST, LW, d * 0.3); strokeP(c, d < 0 ? 'M-144,-104 C-136,-120 -112,-124 -96,-116' : 'M96,-112 C110,-120 130,-118 142,-104', d < 0 ? '#e2e9f7' : '#a6b1cf', 6); dot(c, d * 118 + 4, -80, 8.5, OUT); dot(c, d * 118 + 4, -80, 4.5, GD); }
    gaunt(-1, L[0]); gaunt(1, L[1]);
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.4) * 0.012);
    // plume, then the helmet shell
    at(c, 6, -118, sw * 0.008, () => shape(c, 'M-22,14 C-52,-40 -20,-120 50,-134 C112,-140 148,-104 138,-62 C134,-40 112,-36 104,-50 C92,-72 48,-66 30,14Z', '#ff5263', LW, () => { fillP(c, 'M30,20 C40,-70 100,-80 110,-40 L160,-40 L150,-100 C90,-120 30,-80 6,14Z', '#cf2a4c'); strokeP(c, 'M-10,-10 C-16,-60 20,-104 62,-110', '#ff9aa2', 8); }));
    shape(c, 'M-100,66 C-110,-30 -104,-124 2,-128 C108,-124 114,-30 106,66 C92,84 70,92 56,92 L-48,92 C-70,92 -88,84 -100,66Z', ST, LW, () => { fillP(c, 'M60,-130 L130,-130 L130,100 L50,100Z', SS); shine(c, -82, -40, 6, 22, 0.1, 0.8); });
    shape(c, 'M-76,-30 C-82,18 -72,44 -50,66 C-32,86 -8,96 14,96 C34,96 52,84 64,66 C80,42 82,14 78,-26 C76,-66 44,-82 0,-82 C-46,-82 -74,-66 -76,-30Z', SK, LW, () => { fillP(c, 'M78,-60 C82,18 60,56 16,84 L10,110 L110,90 L110,-60Z', SH); fillP(c, 'M-90,-110 L90,-110 L84,-22 L-86,-18Z', SH); });
    strokeP(c, 'M10,82 Q14,87 20,82', SH, 4); face(c, LOIN_FACE, e, t, talk);
    shape(c, 'M-80,10 C-90,-30 -80,-70 -40,-80 L50,-80 C84,-70 92,-30 84,8 C76,-4 72,-18 70,-30 C56,-22 44,-30 38,-44 C26,-28 4,-24 -14,-40 C-26,-24 -44,-20 -62,-28 C-64,-14 -70,0 -80,10Z', '#ffc93e', LW, () => { fillP(c, 'M-100,-56 L110,-56 L110,-100 L-100,-100Z', '#d98f1a'); strokeP(c, 'M-60,-36 L-44,-54 M4,-36 L14,-54 M54,-34 L58,-50', '#fff0a8', 5); });
    brows(c, LOIN_FACE, e);
    at(c, 4, -78, -0.04 + (e.id === 'shocked' ? -0.12 : 0), () => { shape(c, 'M-108,14 C-112,-26 -60,-52 4,-52 C66,-52 112,-26 106,14 C60,-6 -56,-6 -108,14Z', ST, LW, () => { fillP(c, 'M50,-60 L120,-60 L120,30 L36,20Z', SS); strokeP(c, 'M-86,-16 C-60,-34 -30,-40 -4,-41', '#e6edf8', 6); }); for (let i = -2; i <= 2; i++) curve(c, i * 26 + 2, -32 + abs(i) * 4, i * 28, -22 + abs(i) * 4, i * 28, -12 + abs(i) * 4, OUT, 8); for (const d of [-1, 1]) { blob(c, d * 104, 12, 14, 14, GD, 6); dot(c, d * 104 - 4, 8, 4, '#fff3b8'); } });
    c.restore(); fx(c, e, t, 2, hy - 2, 124);
  }, tweak({ neutral: { mw: 26, mo: 13, mc: 9, br: 5 }, happy: { mw: 33, mo: 34 }, smug: { mw: 26 } }));
  LOIN_FACE.browLate = true;

  // ---------------------------------------------------------------- MAYOR MITTENS, will sign anything
  const MAYOR_FACE = { cx: 10, ey: 2, dx: 42, w: 27, h: 30, far: 0.92, seed: 11, by: -42, brow: '#b24a12', browW: 8, browL: 18, browO: { out: 0, arch: 8 }, my: 50, mx: 14, cheek: '#ff6a6a', eye: { big: 0.84, slit: true, iris: '#4fae3a', glow: '#d8ff7a', lash: 8, wing: 9 }, mouth: { teeth: 'fang', w: 0.86 } };
  cast('mayor', (c, e, t, talk, b) => {
    const F = '#ff9a3c', FS = '#d8681e', W = '#fff6e6', hy = -230 + e.lift * 0.7 + b * 1.6;
    at(c, 108, 10, sin(t * 2) * 0.09, () => { hose(c, [0, 0, 76, -20, 62, -90, 48, -130, 80, -150], 38, F); for (const [x, y, r] of [[58, -38, -0.2], [64, -78, 0], [56, -112, 0.3]]) at(c, x, y, r, () => curve(c, -16, 0, 0, 5, 16, 0, FS, 9)); dot(c, 80, -150, 17, W); });
    c.save(); c.translate(2, hy); c.rotate(e.tilt); for (const d of [-1, 1]) at(c, d * 70, -78, d * (0.2 + (e.id === 'angry' ? 0.5 : e.id === 'sad' ? 0.55 : 0) + (sin(t * 0.8 + d) > 0.97 ? 0.12 : 0)), () => { shape(c, d < 0 ? 'M-38,42 C-46,-10 -38,-52 -26,-74 C0,-58 34,-24 44,20Z' : 'M38,42 C46,-10 38,-52 26,-74 C0,-58 -34,-24 -44,20Z', F, LW); fillP(c, d < 0 ? 'M-24,24 C-28,-10 -24,-34 -18,-48 C0,-34 20,-10 26,14Z' : 'M24,24 C28,-10 24,-34 18,-48 C0,-34 -20,-10 -26,14Z', '#ffb3b8'); }); c.restore();
    torso(c, b, 106, -126, '#34487f', '#24335f'); shape(c, 'M-40,-126 L4,-10 L50,-126Z', '#fff', 6, () => fillP(c, 'M14,-130 L60,-130 L4,0Z', WSH));
    shape(c, 'M-8,-96 L18,-96 L28,0 L6,30 L-16,0Z', '#e5303f', 6, () => { fillP(c, 'M8,-100 L40,-100 L40,40 L8,40Z', 'rgba(90,0,50,.28)'); strokeP(c, 'M-14,-60 L26,-76 M-16,-34 L28,-50 M-18,-8 L30,-26', '#ffd23e', 5); }); shape(c, 'M-14,-118 L24,-118 L16,-94 L-6,-94Z', '#e5303f', 6);
    shape(c, 'M-44,-130 L-14,-34 L-44,40 L-70,40 L-64,-66 L-90,-82Z', '#34487f', 6); shape(c, 'M54,-130 L24,-34 L54,40 L80,40 L74,-66 L100,-82Z', '#24335f', 6);
    // chain of office
    c.setLineDash([1, 17]); strokeP(c, 'M-84,-106 C-70,-40 -30,-8 4,0 C40,-8 80,-40 94,-106', OUT, 19); strokeP(c, 'M-84,-106 C-70,-40 -30,-8 4,0 C40,-8 80,-40 94,-106', '#ffc52e', 11); c.setLineDash([]);
    neckOf(c, F, FS, 44, hy + 50); shape(c, 'M-50,-126 L-28,-146 L4,-108 L-20,-84Z', '#fff', 6); shape(c, 'M60,-126 L38,-146 L4,-108 L30,-84Z', WSH, 6);
    const ps = { neutral: [[-52, -66, 0.7], [150, -134, 0.15]], smug: [[-52, -66, 0.7], [150, -156, 0.1]], happy: [[-152, -196, -0.1], [154, -170, 0.1]], shocked: [[-150, -190, -0.1], [156, -190, 0.1]], sad: [[-40, -72, 0.7], [50, -72, -0.7]], love: [[-92, -172, 0.4], [104, -172, -0.4]] }[e.id] || [[-146, -160, 0], [150, -160, 0]];
    const paw = (q, d) => { const hx = q[0] - sin(q[2]) * 36, yy = q[1] + 36 + b * 2, ex = d * 176; hose(c, [d * 104, -84, d * 160, -78, ex, -24, (ex + hx) / 2 + d * 10, (yy - 24) / 2 + 12, hx, yy], 36, d > 0 ? '#24335f' : '#34487f'); at(c, q[0], q[1] + b * 2, q[2], () => { rr(c, -23, 24, 46, 16, 6, '#fff', 6); blob(c, 0, 0, 29, 28, W, LW); for (const x of [-9, 9]) curve(c, x, -25, x * 0.9, -18, x * 0.9, -12, OUT, 4.5); if (e.id === 'happy' || e.id === 'shocked' || e.id === 'angry') { blob(c, 0, 8, 11, 8.5, '#ff9aa8', 0); for (const x of [-13, 0, 13]) dot(c, x, -7 - (x ? 0 : 4), 4.6, '#ff9aa8'); } }); };
    if (e.id === 'neutral' || e.id === 'smug') at(c, ps[1][0] - 6, ps[1][1] + b * 2, 0.3 + sin(t * 3) * 0.04, () => { shape(c, 'M0,30 C-26,-20 -14,-90 34,-112 C40,-70 34,-10 6,30Z', '#8fe0ff', 6, () => { fillP(c, 'M4,30 C10,-40 20,-80 34,-112 L60,-100 L30,30Z', '#4fb4e0'); }); strokeP(c, 'M2,34 C6,-30 18,-70 30,-100', OUT, 4); });
    if (e.id !== 'love') { paw(ps[0], -1); paw(ps[1], 1); }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.5) * 0.013);
    shape(c, 'M-92,-34 C-104,2 -112,24 -126,38 C-112,40 -104,42 -100,46 C-110,54 -114,60 -116,66 C-96,66 -76,72 -52,82 C-20,94 32,94 58,82 C82,72 100,66 120,64 C118,58 112,52 104,46 C110,40 118,38 130,36 C116,22 106,2 98,-34 C88,-84 48,-100 2,-100 C-44,-100 -84,-84 -92,-34Z', F, LW, () => { fillP(c, 'M94,-50 C96,24 70,66 14,84 L10,120 L140,100 L140,-60Z', FS); strokeP(c, 'M6,-106 L6,-62 M-22,-104 L-20,-70 M34,-104 L32,-70 M-130,10 L-96,16 M-130,-12 L-98,-4 M134,10 L104,16 M134,-12 L104,-4', FS, 11); fillP(c, 'M14,16 C-20,14 -46,44 -38,74 C-20,98 48,98 66,72 C70,44 48,14 14,16Z', W); });
    face(c, MAYOR_FACE, e, t, talk); shape(c, 'M4,28 C8,24 22,24 26,28 C25,36 18,41 15,41 C12,41 5,36 4,28Z', '#ff7f96', 4.5); curve(c, 15, 41, 15, 45, 15, 48, OUT, 4);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) curve(c, 14 + d * 44, 42 + i * 10, 14 + d * 72, 36 + i * 12, 14 + d * 104, 34 + i * 18 + sin(t * 2.5 + i) * 2, OUT, 3.6);
    brows(c, MAYOR_FACE, e); c.restore(); if (e.id === 'love') { paw(ps[0], -1); paw(ps[1], 1); } fx(c, e, t, 2, hy - 6, 126);
  }, tweak({ neutral: { mw: 23, mc: 8, sk: 0.4, ti: 0.85, to: 0.9 }, smug: { mw: 27 } }));
  MAYOR_FACE.browLate = true;

  // ================================================================ THE BOSSES, now everybody's friends
  // ---------------------------------------------------------------- BIG RIG BRENDA
  const BR_FACE = { cx: 10, ey: -6, dx: 53, w: 30, h: 33, far: 0.93, seed: 12, by: -52, brow: '#7a3a14', browW: 12, browL: 24, browO: { out: 0, arch: 10 }, nose: [16, 28, '#ef6b4a'], noseFn: (c, x, y, col) => { blob(c, x, y, 14, 11, col, 6); shine(c, x - 4, y - 4, 4.5, 2.8, -0.3, 0.8); }, my: 76, mx: 14, cheek: '#ff5a4a', br: 20, eye: { big: 0.82, iris: '#7a3fc0', glow: '#ffb0ea', lash: 10, wing: 13, lashes: true, shadow: '#58c8e8' }, mouth: { w: 1.0 } };
  cast('brenda', (c, e, t, talk, b) => {
    const BUN = '#f2a447', BS = '#cf7526', SK = '#f5b27a', sq = b * 1.4, hy = -290 + e.lift * 0.5 + sq;
    const P0 = { neutral: [[-158, -118, 0.1, 'fist'], [166, -118, -0.1, 'fist']], happy: [[-164, -190, -0.2, 'open'], [168, -190, 0.2, 'open']], sad: [[-60, -96, 0.6, 'rest'], [70, -96, -0.6, 'rest']], love: [[-74, -120, 0.5, 'rest'], [84, -120, -0.5, 'rest']], smug: [[-166, -110, 0, 'fist'], [168, -170, 0.15, 'point']], shocked: [[-166, -186, -0.1, 'open'], [170, -186, 0.1, 'open']] }[e.id] || [[-164, -150, 0, 'fist'], [168, -150, 0, 'fist']];
    const arms = () => { for (const d of [-1, 1]) { const q = P0[d < 0 ? 0 : 1], hx = q[0] - sin(q[2]) * 36, yy = q[1] + 40; hose(c, [d * 126, -70, d * 172, -56, d * 176, -20, (d * 182 + hx) / 2, (yy - 20) / 2 + 8, hx, yy], 36, d > 0 ? '#dd9256' : SK); hand(c, q[0], q[1] + b * 2, q[2], 1.24, d > 0 ? '#eda368' : SK, q[3], -d, '#e5303f'); if (d < 0 && q[3] !== 'rest') heart(c, hx - 2, yy + 8, 1, '#e5303f', 3.6); } };
    shape(c, 'M-140,-84 C-150,20 -120,40 -90,50 L100,50 C130,40 160,20 148,-84Z', BUN, LW, () => fillP(c, 'M60,-100 L170,-100 L170,60 L30,60Z', BS));
    shape(c, 'M-152,-124 C-168,-120 -168,-66 -150,-62 L156,-62 C176,-66 176,-120 160,-124Z', '#8a4526', LW, () => { fillP(c, 'M70,-130 L190,-130 L190,-50 L56,-50Z', '#63301f'); for (let i = 0; i < 9; i++) blob(c, -128 + i * 34, -92 + (i % 2) * 14, 8, 5, '#63301f', 0); });
    shape(c, 'M-166,-146 C-176,-112 -146,-104 -132,-122 C-122,-96 -92,-98 -84,-120 C-72,-92 -40,-96 -32,-120 C-20,-94 14,-94 22,-120 C34,-94 66,-96 74,-120 C86,-96 116,-98 124,-122 C142,-104 178,-112 172,-146Z', '#7fd44a', LW, () => fillP(c, 'M70,-150 L190,-150 L190,-90 L70,-90Z', '#4fa636'));
    shape(c, 'M-158,-170 L166,-170 L158,-146 L120,-146 L100,-118 L78,-146 L-40,-146 L-62,-122 L-84,-146 L-150,-146Z', '#ffc52e', LW);
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.5);
    const bun = 'M-164,96 C-178,10 -160,-124 4,-128 C166,-124 186,10 172,96 C172,120 150,126 130,126 L-122,126 C-144,126 -164,118 -164,96Z';
    shape(c, bun, BUN, LW, () => { fillP(c, 'M110,-140 C160,-30 150,60 80,130 L200,140 L200,-140Z', BS); fillP(c, 'M-170,104 L180,104 L180,140 L-170,140Z', '#ffe0a6'); shine(c, -136, 0, 11, 30, 0.12, 0.8); shine(c, -132, 44, 6, 9, 0.1, 0.8); for (const [x, y, q] of [[-146, -50, 0.5], [148, -44, -0.4], [152, 20, -0.2], [-112, 84, 0.4], [120, 78, -0.5]]) blob(c, x, y, 8, 5, '#fff3cf', 4, q); });
    face(c, BR_FACE, e, t, talk);
    const m = { sad: 13, angry: 8, happy: -9, smug: -10, love: -8, shocked: -12 }[e.id] || -3;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(16, 36); c.bezierCurveTo(16 + d * 26, 28, 16 + d * 58, 46, 16 + d * 88, 34 + m); c.quadraticCurveTo(16 + d * 98, 28 + m, 16 + d * 102, 22 + m * 1.5); c.bezierCurveTo(16 + d * 112, 66 + m, 16 + d * 50, 74, 16, 54); c.closePath(); ink(c, d > 0 ? '#63301a' : '#8a4522', LW); curve(c, 16 + d * 14, 47, 16 + d * 46, 60, 16 + d * 80, 50 + m * 0.7, d > 0 ? '#8a4522' : '#b8683a', 4.5); }
    BR_FACE.noseFn(c, 16, 28, '#ef6b4a');
    if (e.id === 'sad') for (const d of [-1, 1]) { const q = (t * 0.9 + (d > 0 ? 0.5 : 0)) % 1; c.globalAlpha = 1 - q; blob(c, 16 + d * 84, 56 + q * 40, 6, 9, '#7fd8ff', 4); c.globalAlpha = 1; } // the moustache leaks when she cries
    brows(c, BR_FACE, e);
    at(c, -2, -98, -0.05, () => { shape(c, 'M-122,16 C-128,-70 -70,-112 2,-112 C76,-112 130,-70 122,16Z', '#fff4ea', LW, () => { fillP(c, 'M-62,30 C-70,-50 -40,-112 2,-116 C46,-112 74,-50 64,30Z', '#f0374a'); for (let i = -3; i <= 3; i++) { strokeP(c, `M${-140 + i * 22},-110 L${-80 + i * 22},20 M${140 + i * 22},-110 L${80 + i * 22},20`, 'rgba(120,80,130,.25)', 2.5); } fillP(c, 'M70,-120 L140,-120 L140,30 L50,30Z', 'rgba(90,10,60,.2)'); });
      c.font = '900 41px "Arial Rounded MT Bold", "Arial Black", sans-serif'; c.textAlign = 'center'; c.lineWidth = 12; c.strokeStyle = OUT; lettering(c, () => { c.strokeText('HUNGRY', 0, -24); c.fillStyle = '#fff'; c.fillText('HUNGRY', 0, -24); });
      shape(c, 'M-134,20 C-90,-6 90,-6 142,16 C150,30 130,40 114,34 C60,18 -50,18 -108,38 C-126,42 -146,34 -134,20Z', '#c9203f', LW, () => strokeP(c, 'M-116,18 C-70,4 -20,2 20,3', '#ff8296', 5)); });
    c.restore(); arms(); fx(c, e, t, 4, hy + 20, 150);
  }, tweak({ neutral: { mw: 24, mc: 8, mo: 9, br: 4 }, happy: { mw: 32, mo: 26 }, shocked: { mo: 24 }, angry: { mo: 9 } }));
  BR_FACE.browLate = true;

  // ---------------------------------------------------------------- DJ SLURPQUAKE: enormous on stage, tiny and shy off it
  const DJ_FACE = { cx: 10, ey: -4, dx: 56, w: 30, h: 35, far: 0.93, seed: 13, by: -50, brow: '#175a6e', browW: 10, browL: 22, browO: { out: 0, arch: 8 }, my: 56, mx: 14, cheek: '#ff5fc0', br: 21, joy: ['love'], eye: { big: 0.84, iris: '#d4308e', glow: '#ff9fe8', lash: 8.5, wing: 8 }, mouth: { teeth: 'fang', w: 1.15 } };
  cast('dj', (c, e, t, talk, b) => {
    const T = '#2fa7b4', TS = '#1b7890', CY = '#4ff0ff', PK = '#ff3fa0', hy = -244 + e.lift * 0.7 + b * 1.8, p = 0.5 + 0.5 * sin(t * 4), glow = e.id === 'angry' ? PK : CY;
    for (const [x, y, q, k] of [[-118, -150, -1, 1], [-146, -84, -1.35, 0.9], [126, -150, 1, 1], [154, -84, 1.35, 0.9]]) at(c, x, y, q, () => shape(c, 'M-34,24 C-20,-20 -10,-50 0,-76 C10,-50 20,-20 34,24Z', glow, LW, () => fillP(c, 'M2,-80 L50,-80 L50,40 L2,40Z', 'rgba(20,60,140,.3)')), k);
    neckOf(c, T, TS, 54, hy + 60); torso(c, b, 118, -134, T, TS); shape(c, 'M-62,-132 C-92,-60 -84,10 -70,50 L84,50 C98,10 100,-60 72,-132Z', '#c4f5d0', LW, () => { fillP(c, 'M44,-140 L120,-140 L120,60 L30,60Z', '#8fd6b8'); strokeP(c, 'M-74,-84 Q4,-66 86,-84 M-80,-18 Q4,-2 90,-18', '#8fd6b8', 6); });
    blob(c, 4, -50, 31, 31, '#3a3566', LW); blob(c, 4, -50, 19 + p * 4, 19 + p * 4, glow, 5); shine(c, -3, -58, 6, 4, -0.5, 0.95);
    const Q = { happy: [[-162, -196, -0.2, 'open'], [164, -186, 0.2, 'open']], sad: [[-40, -76, 0.8, 'rest'], [52, -76, -0.8, 'rest']], love: [[-88, -152, 0.4, 'rest'], [104, -152, -0.4, 'rest']], shocked: [[-162, -190, -0.1, 'open'], [168, -190, 0.1, 'open']], angry: [[-160, -160, 0, 'fist'], [164, -160, 0, 'fist']], smug: [[-158, -186, -0.1, 'peace'], [150, -110, 0.1, 'fist']] }[e.id] || [[-158, -128, -0.2, 'open'], [150, -110, 0.1, 'fist']];
    const arm = (d) => { const q = Q[d < 0 ? 0 : 1], hx = q[0] - sin(q[2]) * 34, yy = q[1] + 36; hose(c, [d * 118, -86, d * 172, -78, d * 180, -26, (d * 180 + hx) / 2, (yy - 24) / 2 + 12, hx, yy], 37, d > 0 ? TS : T); if (d > 0 && q[3] === 'fist' && e.id !== 'angry') { at(c, q[0] + 2, q[1] - 26 + b * 2, 0.08, () => { strokeP(c, 'M10,-20 L34,-112 M22,-18 L54,-104', OUT, 17); strokeP(c, 'M10,-20 L34,-112 M22,-18 L54,-104', '#ffc06a', 7); for (let i = 0; i < 3; i++) { const x = -16 + i * 9; strokeP(c, `M${x},-18 C${x - 6},-42 ${x + 22},-40 ${x + 16},-18`, OUT, 11); strokeP(c, `M${x},-18 C${x - 6},-42 ${x + 22},-40 ${x + 16},-18`, '#ffe39a', 4.5); } shape(c, 'M-36,-20 L38,-20 L26,44 L-24,44Z', '#7a4fe0', LW, () => { fillP(c, 'M10,-30 L50,-30 L50,50 L4,50Z', '#5734b0'); strokeP(c, 'M-40,0 L44,0', '#ffd23e', 7); }); }); } hand(c, q[0], q[1] + b * 2, q[2], 1.12, d > 0 ? '#25909f' : T, q[3], -d, '#fff'); };
    if (e.id !== 'love') { arm(-1); arm(1); }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 2) * 0.016);
    for (const [x, y, q, k] of [[-74, -104, -0.5, 0.85], [2, -128, 0, 1.2], [80, -104, 0.5, 0.85]]) at(c, x, y, q, () => shape(c, 'M-36,24 C-20,-20 -10,-50 0,-76 C10,-50 20,-20 36,24Z', glow, LW, () => { fillP(c, 'M2,-80 L50,-80 L50,40 L2,40Z', 'rgba(20,60,140,.3)'); shine(c, -9, -20, 4, 16, 0.25, 0.85); }), k);
    shape(c, 'M-126,-10 C-132,-88 -74,-128 4,-128 C84,-128 138,-88 134,-10 C146,44 96,86 8,88 C-84,86 -138,44 -126,-10Z', T, LW, () => { fillP(c, 'M120,-60 C130,40 80,70 4,84 L10,120 L170,110 L170,-80Z', TS); fillP(c, 'M-140,48 C-80,26 -40,36 10,36 C70,36 110,26 150,46 L150,120 L-140,120Z', '#9fdcf0'); shine(c, -78, -98, 22, 8, -0.6, 0.6); });
    face(c, DJ_FACE, e, t, talk); for (const d of [-1, 1]) blob(c, 14 + d * 9, 32, 3.6, 5, OUT, 0, d * 0.2);
    if (e.id !== 'shocked') for (const d of [-1, 1]) poly(c, [[14 + d * 42, 58], [14 + d * 52, 40], [14 + d * 60, 60]], '#fff', 5);
    brows(c, DJ_FACE, e);
    // stage visor pushed up, so you can see who he really is
    const vy = e.id === 'angry' ? 12 : e.id === 'shocked' ? -9 : 0; at(c, 2, -86 + vy, -0.03, () => { shape(c, 'M-112,8 C-104,-26 -60,-38 4,-38 C70,-38 112,-26 120,8 C96,30 46,22 24,16 L4,2 L-14,16 C-40,24 -92,30 -112,8Z', '#33285c', LW); shape(c, 'M-94,4 C-84,-18 -50,-24 -14,-25 L-18,6 C-40,14 -78,16 -94,4Z', PK, 0); shape(c, 'M102,4 C92,-18 58,-24 22,-25 L28,6 C50,14 86,16 102,4Z', '#d42a86', 0); shine(c, -62, -10, 14, 5, -0.2, 0.95); shine(c, 56, -12, 10, 4, 0.1, 0.8); });
    strokeP(c, 'M-128,-20 C-132,-160 138,-162 138,-20', OUT, 0.01);
    for (const d of [-1, 1]) { const k = 1 + p * 0.05; at(c, d * 132 + 4, -16, 0, () => { rr(c, -24, -42, 48, 82, 19, PK, LW); rr(c, d > 0 ? 2 : -14, -30, 12, 58, 6, '#b01f70', 0); dot(c, d > 0 ? -8 : 10, -18, 5, '#ffb8e0'); }, k); }
    at(c, 138, -56, 0.2 + sin(t * 3) * 0.06, () => { curve(c, 0, 0, 4, -24, 6, -50, OUT, 12); dot(c, 6, -56, 13, OUT); dot(c, 6, -56, 7, p > 0.6 ? '#ff4a5c' : '#ffd23e'); });
    c.restore(); if (e.id === 'love') { arm(-1); arm(1); } fx(c, e, t, 2, hy, 144);
  }, tweak({ neutral: { ba: -5, mw: 16, mc: 6, gx: -0.12, gy: 0.06, bl: 0.95 }, happy: { mw: 34, mo: 36, mc: 8 }, angry: { mw: 28, mo: 20 }, love: { mw: 18, mo: 9, bl: 1.3 } }));
  DJ_FACE.browLate = true;

  // ---------------------------------------------------------------- SCORCHARD. I am a dragon. You are a pepper
  const SC_FACE = { cx: 10, ey: -4, dx: 43, w: 25, h: 27, far: 0.92, seed: 14, by: -48, brow: '#2b1030', browW: 11, browL: 22, browO: { out: 0, arch: 8 }, my: 68, mx: 14, cheek: '#ff9a3c', br: 0.01, eye: { big: 0.8, iris: '#e07a10', glow: '#ffe95a', lash: 9, wing: 9 }, mouth: { teeth: 'fang', w: 0.95 } };
  cast('scorchard', (c, e, t, talk, b) => {
    const RD = '#f5402a', RS = '#c4202e', TE = '#1fb8a8', YE = '#ffd23e', PU = '#7436c8', hy = -258 + e.lift * 0.7 + b * 1.8, w = sin(t * 1.7) * 4;
    shape(c, 'M-100,-138 C-176,-104 -200,-20 -206,50 L214,50 C208,-20 186,-104 110,-138Z', PU, LW, () => { fillP(c, 'M-110,-120 C-160,-60 -166,0 -166,60 L174,60 C174,0 168,-60 120,-120Z', '#ffb52e'); fillP(c, 'M80,-140 L230,-140 L230,60 L130,60Z', 'rgba(60,10,90,.3)'); });
    neckOf(c, RD, RS, 44, hy + 54); torso(c, b, 124, -130, RD, RS, () => { strokeP(c, 'M4,-84 L4,60 M-72,-44 C-40,-20 -14,-24 4,-40 C24,-24 52,-20 84,-44', RS, 7); shine(c, -78, -92, 18, 8, -0.5, 0.55); });
    strokeP(c, 'M-104,-128 C-50,-60 40,-10 130,30', OUT, 62); strokeP(c, 'M-104,-128 C-50,-60 40,-10 130,30', '#3a2464', 48); at(c, -8, -62, 0.62, () => { blob(c, 0, 0, 56, 35, YE, LW); blob(c, 0, 0, 43, 24, '#fff0a0', 4); c.fillStyle = '#e0301e'; c.font = '900 28px "Arial Rounded MT Bold", "Arial Black", sans-serif'; c.textAlign = 'center'; lettering(c, () => c.fillText('HOT!', 0, 10)); });
    const Q = { sad: [[-56, -78, 0.6, 'rest'], [66, -70, -0.7, 'rest']], love: [[-60, -104, 0.5, 'rest'], [70, -104, -0.5, 'rest']], shocked: [[-160, -196, -0.1, 'open'], [166, -196, 0.1, 'open']], smug: [[-152, -190, 0.1, 'fist'], [164, -182, 0.1, 'point']] }[e.id] || [[-154, -192, 0.1, 'fist'], [160, -192, -0.1, 'fist']];
    for (const d of [-1, 1]) { const q = Q[d < 0 ? 0 : 1], hx = q[0] - sin(q[2]) * 38, yy = q[1] + 40, sk = d > 0 ? RS : RD; hose(c, [d * 124, -88, d * 168, -84, d * 174, -34, (d * 182 + hx) / 2, (yy - 30) / 2 + 8, hx, yy], 44, sk); at(c, hx, yy - 2, q[2], () => { rr(c, -28, -8, 56, 30, 9, YE, 6); strokeP(c, 'M-20,7 L20,7', '#e09a14', 4); }); hand(c, q[0], q[1] + b * 2, q[2], 1.22, sk, q[3], -d); }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.5) * 0.014);
    if (e.id === 'angry') for (const [k, col] of [[1, OUT], [0.86, '#ff8a1e'], [0.5, '#ffd23e']]) for (let i = 0; i < 6; i++) { const x = -110 + i * 44 + (i > 2 ? 8 : 0); A.flame(c, x, 40, 34 * k, (100 + (i % 2) * 34) * k + sin(t * 9 + i * 2) * 9, sin(t * 7 + i) * 8, col); }
    for (const d of [-1, 1]) shape(c, d < 0 ? 'M-66,-84 C-104,-100 -128,-140 -124,-176 C-96,-168 -50,-150 -34,-104Z' : 'M72,-84 C110,-100 134,-140 130,-176 C102,-168 56,-150 40,-104Z', '#fff0cc', LW, () => fillP(c, d < 0 ? 'M-60,-90 C-90,-104 -110,-130 -124,-176 L-130,-80Z' : 'M50,-100 C84,-120 110,-146 130,-176 L150,-80Z', '#e8c48a'));
    at(c, 4, -112, w * 0.01, () => { shape(c, 'M-12,16 C-14,-30 -22,-60 -50,-76 C-46,-96 -22,-98 -8,-84 C12,-66 18,-30 18,16Z', '#4fb83a', LW, () => fillP(c, 'M4,20 C4,-30 0,-70 -30,-90 L40,-90 L40,20Z', '#348a2c')); });
    const head = 'M-88,-56 C-104,10 -74,44 -56,66 C-38,88 -14,118 12,122 C38,118 60,90 74,64 C92,36 108,0 96,-56 C82,-104 48,-114 4,-112 C-42,-114 -76,-104 -88,-56Z';
    shape(c, head, RD, LW, () => { fillP(c, 'M-110,-70 C-50,-96 60,-96 120,-70 L120,-94 C60,-120 -50,-120 -110,-94Z', TE); fillP(c, 'M-110,26 C-70,12 -40,30 -18,44 L-30,66 C-50,50 -80,38 -110,46Z M130,26 C90,12 64,30 46,44 L56,66 C76,50 100,38 130,46Z', TE); fillP(c, 'M-10,-120 L34,-120 L24,-40 L14,18 L2,-40Z', YE); fillP(c, 'M98,-80 C104,20 60,60 10,118 L130,130 L130,-80Z', 'rgba(110,0,60,.28)'); shine(c, -64, -78, 14, 7, -0.6, 0.75); });
    for (const d of [-1, 1]) { blob(c, 10 + d * 41, -4, d > 0 ? 36 : 39, 39, YE, LW); blob(c, 10 + d * 41, -4, d > 0 ? 27 : 30, 30, '#fff', 0); }
    shape(c, 'M-60,-114 C-70,-128 -40,-146 -18,-132 C-6,-148 22,-146 28,-130 C50,-144 78,-126 66,-110 C40,-96 24,-110 6,-96 C-12,-110 -34,-98 -60,-114Z', '#5fcf48', LW);
    face(c, SC_FACE, e, t, talk);
    for (const d of [-1, 1]) blob(c, 14 + d * 7, 32, 3.6, 4.6, OUT, 0);
    const m = { sad: 12, angry: 6, happy: -12, smug: -13, love: -10, shocked: -12 }[e.id] || -8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(14, 40); c.bezierCurveTo(14 + d * 20, 34, 14 + d * 40, 52, 14 + d * 62, 40 + m); c.quadraticCurveTo(14 + d * 70, 32 + m, 14 + d * 72, 26 + m * 1.4); c.bezierCurveTo(14 + d * 82, 62 + m, 14 + d * 34, 70, 14, 54); c.closePath(); ink(c, '#4a2050', 5); curve(c, 14 + d * 12, 48, 14 + d * 34, 57, 14 + d * 56, 49 + m * 0.7, '#8a50a0', 4); }
    brows(c, SC_FACE, e);
    c.restore(); fx(c, e, t, 2, hy - 4, 126);
  }, tweak({ neutral: { mw: 24, mo: 10, mc: 8, ba: 4 }, happy: { mo: 26 }, shocked: { mo: 26 } }));
  SC_FACE.browLate = true;

  // ---------------------------------------------------------------- NONNA MAGMA. You look thin
  const NO_FACE = { cx: 10, ey: 2, dx: 39, w: 23, h: 24, far: 0.92, seed: 15, by: -40, brow: '#efe9fa', browW: 10, browL: 20, browO: { out: 7, arch: 9 }, nose: [16, 32, '#e8604e'], noseFn: (c, x, y, col) => { blob(c, x, y, 12, 10, col, 5.5); shine(c, x - 3.5, y - 3.5, 3.6, 2.4, -0.3, 0.8); }, my: 61, mx: 14, cheek: '#ff4a4a', br: 18, joy: ['happy'], eye: { big: 0.82, iris: '#d0561a', glow: '#ffd04a', lash: 7, wing: 5 }, mouth: { w: 1 } };
  cast('nonna', (c, e, t, talk, b) => {
    const R0 = '#9c5468', RS = '#743a55', SK = '#e8a684', SH = '#c07866', hy = -226 + e.lift * 0.5 + b * 1.6, hot = e.id === 'angry' || e.id === 'shocked' ? 1 : e.id === 'love' || e.id === 'happy' ? 0.6 : 0.3;
    for (let i = 0; i < 4; i++) { const q = (t * 0.3 + i / 4) % 1; c.globalAlpha = clamp((1 - q) * 2, 0, 0.9); blob(c, 4 + sin(i * 2.4 + t) * 20 + q * 22, -440 - q * 66, 14 + q * 17, 13 + q * 14, hot === 1 ? '#8a6f90' : '#efe6f6', 5); c.globalAlpha = 1; }
    shape(c, 'M-78,-424 C-96,-300 -160,-120 -206,50 L214,50 C168,-120 104,-300 86,-424Z', R0, LW, () => { fillP(c, 'M40,-430 C80,-260 110,-100 120,60 L230,60 L230,-430Z', RS); fillP(c, 'M-60,-420 C-90,-280 -130,-130 -166,0 L-146,0 C-110,-130 -70,-280 -46,-420Z', 'rgba(255,255,255,.14)'); });
    shape(c, 'M-76,-424 C-70,-384 -86,-344 -72,-330 C-54,-320 -56,-362 -42,-372 C-28,-376 -30,-340 -14,-340 C2,-342 0,-380 16,-380 C34,-378 28,-316 48,-312 C68,-312 54,-356 70,-366 C84,-372 88,-400 84,-424Z', '#ff8a1e', LW, () => { strokeP(c, 'M-58,-400 L-62,-350 M22,-400 C34,-380 34,-350 44,-332', '#ffe04a', 8); });
    blob(c, 4, -424, 84, 20, '#6a3350', LW); blob(c, 4, -423, 66, 12 + sin(t * 3), '#ffc52e', 0); blob(c, -8, -425, 34, 5, '#fff3a0', 0);
    if (hot === 1) for (let i = 0; i < 3; i++) A.flame(c, -36 + i * 40, -424, 23, 58 + sin(t * 9 + i * 2) * 12, sin(t * 7 + i) * 8, ['#ff8a1e', '#ffd23e', '#ff5a1e'][i]);
    // hair and headscarf
    c.save(); c.translate(2, hy); c.rotate(e.tilt * 0.8 + sin(t * 1.2) * 0.01);
    const H = '#ddd5ee', HS = '#b3a6cf'; puffs(c, [[-80, -42, 26], [-92, -8, 26], [-86, 28, 22], [88, -40, 24], [98, -6, 25], [92, 28, 21]], H); strokeP(c, 'M-104,-10 C-102,-24 -88,-22 -86,-12 M94,0 C96,-14 108,-12 108,0', HS, 5);
    shape(c, 'M-84,-20 C-92,30 -76,56 -46,74 C-22,90 2,95 16,95 C36,94 56,82 68,64 C88,42 92,12 86,-18 C84,-74 46,-94 2,-94 C-46,-94 -82,-74 -84,-20Z', SK, LW, () => { fillP(c, 'M86,-60 C88,20 62,58 12,84 L10,110 L120,90 L120,-60Z', SH); fillP(c, 'M-90,-110 L90,-110 L88,-24 L-88,-20Z', SH); });
    face(c, NO_FACE, e, t, talk); dot(c, 58, 58, 4.5, OUT);
    for (const d of [-1, 1]) { const x = 10 + d * 38, rx = d > 0 ? 32 : 35; blob(c, x, 2, rx, 34, 'rgba(255,240,170,.14)', 0); c.beginPath(); c.ellipse(x, 2, rx, 34, 0, 0, TAU); c.lineWidth = 14; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffd23e'; c.stroke(); } NO_FACE.noseFn(c, 16, 32, '#e8604e');
    shape(c, 'M-92,-8 C-104,-70 -60,-110 4,-110 C70,-110 108,-70 96,-8 C80,-36 50,-58 10,-62 C-40,-60 -74,-38 -92,-8Z', '#f3eefb', LW, () => { fillP(c, 'M10,-62 C60,-54 84,-30 100,0 L120,0 L120,-120 L70,-110 C80,-84 50,-68 10,-62Z', H); strokeP(c, 'M-76,-36 C-60,-66 -30,-82 -4,-90 M28,-86 C56,-80 78,-60 86,-38', HS, 6); }); strokeP(c, 'M10,-62 C8,-80 4,-96 -2,-108', OUT, 5);
    brows(c, NO_FACE, e); for (const d of [-1, 1]) blob(c, d * 88 + 2, 46, 9, 9, '#ffd23e', 5);
    c.restore();
    // apron with a heart
    shape(c, 'M-74,-118 Q4,-88 84,-118 C112,-70 116,0 110,50 L-100,50 C-106,0 -102,-70 -74,-118Z', '#fff8ec', LW, () => { fillP(c, 'M46,-130 L140,-130 L140,60 L30,60Z', '#e4d2d8'); strokeP(c, 'M-72,-98 Q4,-68 84,-98', '#f0374a', 6); }); heart(c, 4, -40, 2.7, '#f0374a', 2.7);
    const Q = { happy: [[-156, -152, -0.1, 'open'], [152, -144, 0.2, 'fist']], sad: [[-44, -96, 0.6, 'rest'], [142, -74, 0.3, 'fist']], love: [[-70, -154, 0.5, 'rest'], [84, -154, -0.5, 'rest']], angry: [[-152, -146, -0.1, 'fist'], [152, -170, 0.2, 'fist']], shocked: [[-156, -170, -0.1, 'open'], [156, -160, 0.3, 'fist']] }[e.id] || [[-150, -116, 0, 'point'], [150, -116, 0.2, 'fist']];
    if (Q[1][3] === 'fist') at(c, Q[1][0], Q[1][1] + b * 2, Q[1][2], () => { tube(c, 0, 40, 0, 0, 0, -56, 10, '#d99a54', 6); blob(c, 0, -84, 25, 33, '#e8b26c', LW); blob(c, 0, -80, 14, 20, '#e0301e', 0); shine(c, -5, -88, 4, 7, 0.2, 0.7); });
    for (const d of [-1, 1]) { const q = Q[d < 0 ? 0 : 1]; armTo(c, d, 108, -70, q, 34, d > 0 ? RS : R0, d > 0 ? '#d8917a' : SK, d > 0 ? '#e4d2d8' : '#fff8ec', 1.04); }
    fx(c, e, t, 2, hy - 4, 122);
  }, tweak({ neutral: { mw: 18, mc: 5, ti: 0.85, to: 0.85, ba: 3 }, angry: { mw: 25 }, love: { mw: 24 } }));
  NO_FACE.browLate = true;

  // ---------------------------------------------------------------- GLORBULON, devourer of moons, lover of brunch
  const GL_FACE = { cx: 8, ey: -8, dx: 55, w: 30, h: 34, far: 0.94, seed: 16, by: -56, brow: '#b48aff', browW: 11, browL: 24, browO: { out: 0, arch: 10 }, my: 72, mx: 12, cheek: '#ff4fb0', br: 21, eye: { big: 0.83, iris: '#e08a10', glow: '#fff06a', lash: 7, wing: 7, lashCol: '#8a55f0' }, mouth: { w: 1.05, line: '#8a55f0' } };
  const STARS = []; { const g = A.rng(77); for (let i = 0; i < 26; i++) STARS.push([g() * 300 - 150, g() * 300 - 150, 1.6 + g() * 2.6, g() * 6]); }
  cast('glorbulon', (c, e, t, talk, b) => {
    const cy = -236 + e.lift * 0.6 + sin(t * 1.4) * 4, V = '#8a55f0', ry = 128;
    // wobbling event horizon
    c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i * TAU / 28, q = 166 + sin(a * 5 + t * 2) * 5 + sin(a * 3 - t * 1.6) * 5; c.lineTo(2 + cos(a) * q, cy + sin(a) * q); } c.closePath(); ink(c, V, LW); blob(c, 2, cy, 157, 157, '#b98aff', 0);
    const ring = (a0, a1) => { for (const [w, col, o] of [[54, OUT, 0], [41, '#6a35d8', 0], [29, '#ff5fb0', 0], [16, '#ffb52e', 0], [5, '#fff3a0', 0]]) { c.beginPath(); c.ellipse(2, ry, 176, 44, -0.1, a0, a1); c.lineWidth = w * 0.8; c.strokeStyle = col; c.lineCap = 'butt'; c.stroke(); } };
    c.save(); c.translate(0, cy); ring(Math.PI, TAU); c.restore();
    c.save(); c.translate(2, cy); c.rotate(e.tilt * 0.7);
    blob(c, 0, 0, 150, 150, '#1e1038', LW); c.save(); c.beginPath(); c.arc(0, 0, 146, 0, TAU); c.clip(); blob(c, 60, 50, 130, 130, '#130a28', 0); c.globalAlpha = 0.5; blob(c, -70, -60, 70, 34, '#4a2a8a', 0, -0.6); blob(c, 80, 70, 60, 22, '#5a2a7a', 0, -0.5); c.globalAlpha = 1; for (const q of STARS) { const a = 0.45 + 0.55 * sin(t * 2 + q[3]); if (a > 0) { c.globalAlpha = a; dot(c, q[0], q[1], q[2], '#e6d4ff'); } } c.globalAlpha = 1; strokeP(c, 'M-126,-20 C-120,-70 -90,-106 -52,-122', '#9a6cff', 9); c.restore();
    face(c, GL_FACE, e, t, talk);
    const m = { sad: 15, angry: 8, happy: -12, smug: -13, love: -10, shocked: -14 }[e.id] || -6; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(12, 32); c.bezierCurveTo(12 + d * 28, 22, 12 + d * 60, 46, 12 + d * 88, 32 + m); c.quadraticCurveTo(12 + d * 98, 26 + m, 12 + d * 102, 18 + m * 1.5); c.bezierCurveTo(12 + d * 112, 62 + m, 12 + d * 52, 72, 12, 50); c.closePath(); ink(c, d > 0 ? '#d3c4ee' : '#fff', LW); curve(c, 12 + d * 14, 43, 12 + d * 46, 56, 12 + d * 80, 46 + m * 0.7, '#b59fdc', 4.5); }
    { const x = 8 + 55 * 0.94; c.beginPath(); c.ellipse(x, -8, 42, 45, 0, 0, TAU); c.lineWidth = 17; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffd23e'; c.stroke(); strokeP(c, `M${x - 24},-34 C${x - 18},-42 ${x - 10},-46 ${x - 2},-47`, '#fff', 5); c.beginPath(); c.moveTo(x + 38, 12); c.bezierCurveTo(x + 62 + sin(t * 2) * 4, 50, x + 40, 90, x + 14, 112); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ffd23e'; c.stroke(); }
    brows(c, GL_FACE, e);
    at(c, -28, -134 - (e.id === 'shocked' ? 12 : 0), -0.13 + sin(t * 1.7) * 0.02, () => { shape(c, 'M-62,0 L-72,-122 C-40,-138 40,-138 72,-122 L62,0Z', '#5a2f9e', LW, () => { fillP(c, 'M22,-150 L100,-150 L100,10 L16,10Z', '#3d1f74'); fillP(c, 'M-80,-34 C-30,-22 30,-22 80,-34 L80,0 L-80,0Z', '#ff5fa2'); shine(c, -46, -82, 6, 28, -0.06, 0.6); }); shape(c, 'M-108,-4 C-100,-22 -60,-16 0,-12 C60,-16 100,-22 108,-4 C104,20 50,26 0,26 C-50,26 -104,20 -108,-4Z', '#6a3ab8', LW, () => strokeP(c, 'M-90,-4 C-60,6 -30,8 0,9', '#a77bff', 6)); });
    c.restore();
    c.save(); c.translate(0, cy); ring(0, Math.PI); for (let i = 0; i < 6; i++) { const a = 0.4 + ((i * 0.5 + t * 0.12) % 2.4), x = 2 + cos(a) * 176, y = ry + sin(a) * 44 - cos(a) * 17.6; spark(c, x, y, 9, '#fff', 0); } c.restore();
    at(c, 4, cy + 182, sin(t * 1.8) * 0.04, () => { shape(c, 'M0,0 C-26,-32 -62,-32 -64,-22 C-56,0 -56,10 -64,24 C-58,34 -26,28 0,0Z', '#f0374a', LW, () => strokeP(c, 'M-54,-14 L-26,-4', '#ff9aa2', 5)); shape(c, 'M0,0 C26,-32 62,-32 64,-22 C56,0 56,10 64,24 C58,34 26,28 0,0Z', '#c2203f', LW); blob(c, 0, 0, 15, 16, '#ffd23e', 6); });
    const Q = { happy: [[-168, -196, -0.3, 'open'], [172, -190, 0.3, 'open']], sad: [[-64, -70, 0.6, 'rest'], [72, -70, -0.6, 'rest']], love: [[-96, -110, 0.5, 'rest'], [104, -110, -0.5, 'rest']], shocked: [[-168, -220, -0.2, 'open'], [174, -216, 0.2, 'open']], angry: [[-164, -190, 0, 'fist'], [168, -190, 0, 'fist']], smug: [[-162, -130, -0.2, 'open'], [166, -176, 0.1, 'point']] }[e.id] || [[-164, -140, -0.2, 'open'], [164, -136, 0.2, 'posh']];
    for (const d of [-1, 1]) { const q = Q[d < 0 ? 0 : 1], y = q[1] + sin(t * 1.8 + d) * 5; at(c, q[0] - sin(q[2]) * 30, y + cos(q[2]) * 30, q[2], () => rr(c, -22, -8, 44, 28, 8, '#f0374a', 6)); hand(c, q[0], y, q[2], 1.12, d > 0 ? '#ece4f8' : '#fff', q[3], -d); }
    fx(c, e, t, 2, cy + 6, 158);
  }, tweak({ neutral: { mw: 18, mc: 7, mo: 7, br: 4 }, happy: { mw: 30, mo: 26 }, shocked: { mo: 25 }, sad: { mo: 0 } }));
  GL_FACE.browLate = true;

  // ================================================================ STORY PROPS, centred on 0,0
  const PR = (A.prop = {});
  const prop = (id, fn) => { PR[id] = (c, o) => { c.save(); c.lineJoin = c.lineCap = 'round'; fn(c, o || {}, (o && o.t) || 0); c.restore(); }; };
  /** o.spill: gravy pours from the chipped spout. */
  prop('gravyBoat', (c, o, t) => { c.scale(0.82, 0.82); gravyBoat(c, 4, 0, 0, t, o.spill); });
  prop('biscuit', (c) => { c.scale(1.5, 1.5); biscuit(c); });
  /** The plate by the door: Maxine's one plate too many. */
  prop('plate', (c) => { const d = 'M-20,-39 A44,44 0 1 1 -36,-25 L-27,-25 L-28,-33Z'; shape(c, d, '#fff', 0, () => { c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#3f7be0'; c.stroke(); blob(c, 8, 10, 40, 40, 'rgba(90,60,150,.1)', 0); }); blob(c, 0, 0, 23, 23, '#f3effa', 0); c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.lineWidth = 3; c.strokeStyle = '#cfc6e2'; c.stroke(); strokeP(c, d, OUT, 5); strokeP(c, 'M-27,-25 L-18,-16 L-19,-8', OUT, 2.5); shine(c, 14, -22, 12, 4, 0.5, 0.9); });
  /** o.world 0-4 picks the colour, o.turn 0..1 goes from LOW to MAX. */
  prop('knob', (c, o) => { const col = ['#f03a36', '#19b8c9', '#ff8a1e', '#b0486a', '#8a55f0'][(o.world | 0) % 5]; blob(c, 0, 0, 45, 45, '#ffc52e', 5); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; dot(c, cos(a) * 38, sin(a) * 38, 2.6, '#b06a10'); } blob(c, 0, 2, 32, 32, shade(col, -0.3), 4.5); blob(c, 0, -1, 27, 27, col, 0); c.rotate(-2.2 + 4.4 * (o.turn == null ? 1 : o.turn) * 0.62); rr(c, -7, -34, 14, 44, 6, '#fff6e0', 4.5); rr(c, -2, -29, 4, 14, 2, '#f03a36', 0); shine(c, -14, -12, 4, 8, 0.5, 0.6); });
  /** One goose. There are always two: draw it twice. o.honk 0..1 opens the beak. */
  prop('goose', (c, o, t) => {
    const hk = o.honk == null ? Math.max(0, sin(t * 3)) : o.honk, w = sin(t * 5) * 0.05; c.rotate(w);
    for (const x of [-8, 10]) { tube(c, x, 30, x, 36, x, 42, 4, '#ff9a2e', 3.5); blob(c, x + 4, 45, 9, 4, '#ff9a2e', 3.5); }
    shape(c, 'M16,-34 C16,-52 42,-54 42,-34 C42,-16 34,-10 34,4 C38,30 12,36 -8,34 C-32,32 -46,16 -50,-6 C-40,-2 -30,-4 -20,-8 C-4,-14 18,-10 18,-22Z', '#fff', 5, () => fillP(c, 'M-50,10 C-20,26 20,24 40,-4 L50,40 L-50,50Z', WSH));
    shape(c, 'M-30,4 C-12,-6 10,0 12,12 C0,26 -22,24 -30,4Z', '#fff', 4); shape(c, `M39,-38 L60,${-38 - hk * 5} L41,-32Z`, '#ff9a2e', 4); shape(c, `M39,-33 L57,${-31 + hk * 8} L36,-26Z`, '#e87a12', 4);
    blob(c, 32, -39, 3.6, 4.6, OUT, 0); dot(c, 30.8, -41, 1.5, '#fff'); strokeP(c, 'M26,-49 L36,-45', OUT, 4); blob(c, 28, -30, 4, 2.4, '#ffb0c0', 0);
  });
  /** The Great Stove. o.dial 0 = LOW, 1 = MAX: flames, glow and mood follow. o.knobs 0-5 fitted. */
  prop('greatStove', (c, o, t) => {
    const k = clamp(o.dial == null ? 0.6 : o.dial, 0, 1), n = o.knobs == null ? 5 : o.knobs;
    c.globalAlpha = 0.16 + k * 0.2; blob(c, 0, 0, 108 + sin(t * 3) * 3, 104, '#ffb52e', 0); c.globalAlpha = 1;
    for (const [q, col] of [[1, OUT], [0.84, '#ff6a1e'], [0.5, '#ffd23e']]) for (let i = 0; i < 4; i++) A.flame(c, -51 + i * 34, -38, 19 * q, (22 + k * 50 + (i % 2) * 8) * q + sin(t * 9 + i * 2) * 4 * k, sin(t * 6 + i) * 6 * k, col);
    for (const x of [-62, 62]) shape(c, `M${x - 13},84 L${x - 8},106 L${x + 8},106 L${x + 13},84Z`, '#ffc52e', 5);
    rr(c, -84, -30, 168, 122, 14, '#5b3a78', 6); c.save(); c.beginPath(); c.roundRect(-81, -27, 162, 116, 11); c.clip(); fillP(c, 'M40,-40 L100,-40 L100,100 L24,100Z', 'rgba(25,5,50,.3)'); shine(c, -70, -2, 4, 14, 0, 0.5); c.restore();
    rr(c, -94, -42, 188, 20, 9, '#ffc52e', 6); shine(c, -62, -36, 22, 3, 0, 0.8);
    rr(c, -58, 34, 116, 48, 22, '#2a1440', 6); c.save(); c.beginPath(); c.roundRect(-55, 37, 110, 42, 19); c.clip(); for (let i = 0; i < 4; i++) A.flame(c, -42 + i * 28, 84, 17, 14 + k * 30 + sin(t * 8 + i) * 4, sin(t * 5 + i) * 4, i % 2 ? '#ffd23e' : '#ff7a1e'); c.restore();
    for (let i = 0; i < 5; i++) { const x = [-66, -42, 42, 66, 0][i], y = i === 4 ? -10 : 4; if (i === 4) continue; if (i < n) at(c, x, y, 0, () => PR.knob(c, { world: i, turn: k }), 0.23); else blob(c, x, y, 5, 5, OUT, 0); }
    blob(c, 0, 2, 25, 25, '#fff6e0', 5.5); c.lineWidth = 5; c.beginPath(); c.arc(0, 2, 17, Math.PI * 0.85, Math.PI * 1.5); c.strokeStyle = '#b9a98c'; c.stroke(); c.beginPath(); c.arc(0, 2, 17, Math.PI * 1.5, Math.PI * 2.15); c.strokeStyle = '#f03a36'; c.stroke(); if (n > 4) at(c, 0, 2, -2.1 + k * 4.2, () => { poly(c, [[-4, 3], [4, 3], [0, -17]], '#8a55f0', 3.5); }); dot(c, 0, 2, 4, OUT);
  });
})();
