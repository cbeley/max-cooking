// Story portraits: big anime-sticker busts of the whole cast. Owner: artist.
// MAX.art.portrait[who](ctx, { t, mood, talk }): bottom-centre at 0,0, about 420 wide x 520 tall, facing right.
// Moods: neutral happy angry sad shocked smug tipsy love (anything else = neutral). talk 0..1 opens the mouth.
// Extra for encora only: look:'apron' = apron on, gloves off, no gravy boat (after she comes back in world 5).
// Stateless: the same inputs always give the same picture. Shapes are cached Path2Ds, so nothing heavy happens per frame.
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2;
  const { ink, blob, rr, poly, shine, shade, star } = A;
  const R = (A.portrait = {});
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const LW = 7, SHADE = 'rgba(96,28,104,.17)';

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
      const iw = w * 0.74 * e.ir, ih = h * 0.84 * e.ir, gx = e.gx * w * (e.woozy ? 1 - d * 1.2 : 1) + sin(t * 0.7) * 0.8, gy = e.gy * h + h * 0.04;
      blob(c, gx, gy, iw, ih, s.iris, 0); c.lineWidth = 4.5; c.strokeStyle = shade(s.iris, -0.62); c.stroke();
      c.save(); c.clip(); blob(c, gx, gy + ih * 0.62, iw * 0.84, ih * 0.6, s.glow, 0);
      c.fillStyle = shade(s.iris, -0.5); c.beginPath(); c.ellipse(gx, gy - ih * 0.8, iw * 1.15, ih * 0.62, 0, 0, TAU); c.fill(); c.restore();
      if (e.heart) heart(c, gx, gy + 1.5, iw * 0.078 * (1 + sin(t * 5) * 0.06), '#ff3f86', 0); else blob(c, gx, gy, iw * 0.42, ih * 0.46, '#1d0822', 0);
      blob(c, 0, -h * 1.12, w * 1.1, h * 0.36 + (1 - Math.min(1, (e.ti + e.to) / 2)) * h * 0.5, 'rgba(60,20,80,.2)', 0);
      // layered catch-lights
      const j = e.id === 'love' || e.id === 'sad' ? sin(t * 6) * 0.6 : 0, hr = e.ir < 0.8 ? 0.22 : 0.3;
      blob(c, gx - iw * 0.36 + j, gy - ih * 0.36, w * hr, h * hr * 1.08, '#fff', 0, 0.35); dot(c, gx + iw * 0.42 - j, gy + ih * 0.4, w * 0.145, '#fff'); dot(c, gx - iw * 0.2, gy + ih * 0.66, w * 0.07, 'rgba(255,255,255,.85)');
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
    s = s || {}; const k = s.w || 1; let w = e.mw * k * (1 - talk * 0.12), mc = e.mc, op = Math.max(e.mo * (talk > 0.02 && e.mo > 16 ? 0.62 : 1), 0) + talk * 25;
    const wob = e.woozy ? sin(t * 2.3) * 2.5 : e.id === 'sad' ? sin(t * 9) * 0.9 : 0, yl = y - mc * 0.55 + e.sk * 5, yr = y - mc * 0.55 - e.sk * 8 + wob, m = y + mc * 0.75;
    c.save(); c.lineCap = c.lineJoin = 'round';
    if (op < 2.5) {
      if (s.lip && mc < 0) { const q = () => { c.beginPath(); c.moveTo(x - w, yl - 1); c.quadraticCurveTo(x - 1, m + (m - (yl + yr) / 2) * 0.9, x + w, yr - 1); }; q(); c.strokeStyle = OUT; c.lineWidth = 17; c.stroke(); c.strokeStyle = s.lip; c.lineWidth = 10.5; c.stroke(); }
      else if (s.lip) { c.beginPath(); c.moveTo(x - w, yl); c.bezierCurveTo(x - w * 0.5, m - 11, x - 5, m - 12, x, m - 6); c.bezierCurveTo(x + 5, m - 12, x + w * 0.5, m - 11, x + w, yr); c.quadraticCurveTo(x, m + 15, x - w, yl); c.closePath(); ink(c, s.lip, 3.6); shine(c, x - 4, m + 4.5, 5, 1.8, 0, 0.55); }
      c.beginPath(); c.moveTo(x - w - 1, yl); c.quadraticCurveTo(x - 1, m + (m - (yl + yr) / 2) * 0.75, x + w + 1, yr); c.lineWidth = s.lip ? 4.2 : 5.6; c.strokeStyle = OUT; c.stroke(); if (e.mc > 4) { const cx = x + w + 1; curve(c, cx - 3, yr - 4, cx + 2, yr - 2, cx + 3, yr + 3, OUT, 4); }
    } else {
      const pathM = () => { c.beginPath(); if (e.id === 'shocked') { c.ellipse(x, y + op * 0.2, w, op * 0.56, 0, 0, TAU); return; } c.moveTo(x - w, yl); c.quadraticCurveTo(x, mc < 0 ? m - 9 : m - op * 0.08, x + w, yr); c.bezierCurveTo(x + w * 1.02, y + op * 1.12, x - w * 1.02, y + op * 1.12, x - w, yl); c.closePath(); };
      if (s.lip) { pathM(); c.lineWidth = 15; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 8.5; c.strokeStyle = s.lip; c.stroke(); }
      pathM(); c.fillStyle = '#7d1836'; c.fill(); c.save(); c.clip();
      if (s.teeth !== 'none') {
        c.fillStyle = '#fff'; const ty = Math.min(yl, yr) - 8, deep = Math.max(yl, yr) + Math.min(7, op * 0.28) + (mc > 0 ? mc * 0.5 : 1);
        if (e.id === 'angry' && talk < 0.35) { c.fillRect(x - w - 4, ty - 16, w * 2 + 8, 90); curve(c, x - w, y + op * 0.3, x, y + op * 0.3 - 4, x + w, y + op * 0.3, OUT, 3); for (let i = -2; i <= 2; i++) curve(c, x + i * w * 0.4, y - 20, x + i * w * 0.4, y, x + i * w * 0.4, y + op, 'rgba(43,16,48,.55)', 2.4); }
        else if (e.id !== 'shocked') { c.beginPath(); c.moveTo(x - w, ty); c.lineTo(x + w, ty); c.lineTo(x + w, deep - 3); c.quadraticCurveTo(x, deep + 4, x - w, deep - 3); c.fill(); if (s.teeth === 'gap') { c.fillStyle = '#7d1836'; c.fillRect(x, deep - 9, 4, 14); } }
      }
      if (!(e.id === 'angry' && talk < 0.35)) blob(c, x + 1, y + op * (e.id === 'shocked' ? 0.6 : 0.88), w * 0.66, op * 0.36, '#ff6f8e', 0);
      c.restore(); pathM(); c.lineWidth = s.lip ? 3.6 : 5.6; c.strokeStyle = OUT; c.stroke();
      if (s.teeth === 'fang' && e.id !== 'shocked') poly(c, [[x + w * 0.42, m - 3], [x + w * 0.8, m - 5], [x + w * 0.64, m + 8]], '#fff', 3);
    }
    c.restore();
  }
  /** Soft patch plus anime hatch marks. */
  function blush(c, x, y, e, col, r) { const a = c.globalAlpha; c.globalAlpha = a * clamp(0.5 * e.bl, 0, 0.75); blob(c, x, y, (r || 17) * (e.bl > 1 ? 1.15 : 1), (r || 17) * 0.56, col || '#ff5b78', 0); if (e.bl > 0.7) { c.globalAlpha = a * 0.6; for (let i = -1; i <= 1; i++) curve(c, x + i * 8 + 2.5, y - 4, x + i * 8, y, x + i * 8 - 2.5, y + 4, '#d92f5e', 2.6); } c.globalAlpha = a; }
  const noseP = (c, x, y, col) => { blob(c, x, y, 6.5, 4.6, col, 0); curve(c, x - 4, y + 4.5, x + 2, y + 7, x + 6, y + 2, OUT, 3.6); };

  /**
   * Whole face in head space (0,0 = middle of the head), turned a little to the right.
   * f: { cx, ey, dx, w, h, eye:{}, brow, browW, by, nose:[x,y,col], my, mx, mouth:{}, cheek, seed, joy:[moods with laughing eyes] }
   */
  function face(c, f, e, t, talk) {
    const k = blinkAt(t, f.seed || 0), cx = f.cx == null ? 11 : f.cx, s = f.eye, ey = f.ey, far = f.far || 0.9;
    const laugh = f.joy && f.joy.indexOf(e.id) >= 0;
    blush(c, cx - f.dx - f.w * 0.75, ey + f.h + 8, e, f.cheek); blush(c, cx + f.dx * far + f.w * 0.62, ey + f.h + 8, e, f.cheek);
    if (e.woozy) { const a = c.globalAlpha; c.globalAlpha = a * 0.3; blob(c, f.nose ? f.nose[0] : cx, ey + f.h + 5, 30, 11, f.cheek || '#ff5b78', 0); c.globalAlpha = a; }
    for (const d of [-1, 1]) {
      const z = d > 0 ? far : 1, x = cx + d * f.dx * z;
      if (laugh) joy(c, x, ey, f.w * z, f.h, d, s); else eye(c, x, ey, f.w * z, f.h, d, e, s, e.woozy && d > 0 ? Math.min(k, 0.82) : k, t);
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
    if (e.id === 'happy') { for (let i = 0; i < 3; i++) { const a = [-2.6, -0.42, 0.02][i], p = 0.7 + 0.3 * sin(t * 3 + i * 2.1); spark(c, x + cos(a) * (r + 42), y + sin(a) * (r + 42), 22 * p, '#ffe04a', 5); } }
    else if (e.id === 'love') for (let i = 0; i < 4; i++) { const q = (t * 0.28 + i * 0.27) % 1, d = i % 2 ? 1 : -1; c.globalAlpha = clamp((1 - q) * 3, 0, 1); heart(c, x + d * (r + 12 + sin(q * 7 + i) * 9), y + 40 - q * 130, 1.1 + (i % 3) * 0.35, '#ff5f9e', 3.2, sin(t * 2 + i) * 0.25); c.globalAlpha = 1; }
    else if (e.id === 'angry') at(c, x - r * 0.82, y - r * 0.72, 0, () => { const p = 1.15 + abs(sin(t * 7)) * 0.15; c.scale(p, p); for (const [w, col] of [[15, OUT], [7.5, '#ff2f4d']]) for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); curve(c, 5, 19, 5, 5, 19, 5, col, w); } });
    else if (e.id === 'shocked') for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1, a = -0.62 + (i % 3) * 0.3, k = 1 + sin(t * 16 + i) * 0.03, r0 = (r + 30) * k, r1 = (r + (i % 3 === 1 ? 62 : 54)) * k; for (const [w, col] of [[16, OUT], [7.5, '#fff']]) { c.beginPath(); c.moveTo(x + d * cos(a) * r0, y + sin(a) * r0); c.lineTo(x + d * cos(a) * r1, y + sin(a) * r1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); } }
    else if (e.id === 'smug') { const p = clamp(sin(t * 1.6) * 1.6, 0, 1); if (p > 0.02) spark(c, x + r * 0.98, y - r * 0.5, 24 * p, '#fff', 4); }
    else if (e.id === 'tipsy') for (let i = 0; i < 4; i++) { const q = (t * 0.33 + i * 0.25) % 1; c.globalAlpha = clamp((1 - q) * 2.5, 0, 1); const bx = x + (i % 2 ? 1 : -1) * (r + 2 + i * 4) + sin(q * 9 + i) * 8, by = y + 10 - q * 110, br = 7 + (i * 5) % 8; blob(c, bx, by, br, br, 'rgba(255,220,246,.75)', 3.4); dot(c, bx - br * 0.35, by - br * 0.35, br * 0.25, '#fff'); c.globalAlpha = 1; }
  }

  /** Register. fn(c, e, t, talk, b) where b is breath -1..1. */
  function cast(id, fn, over) {
    R[id] = (c, o) => { o = o || {}; const t = o.t || 0, m = MOOD[o.mood] ? o.mood : 'neutral', e = over && over[m] ? over[m] : MOOD[m]; c.save(); c.beginPath(); c.rect(-240, -600, 480, 600); c.clip(); c.lineJoin = c.lineCap = 'round'; fn(c, e, t, clamp(o.talk || 0, 0, 1), sin(t * 2.1), o); c.restore(); };
  }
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
    neutral: [158, -158, -0.1, -168, -186, -0.4, 'open'], happy: [160, -176, -0.24, -170, -240, -0.3, 'open'], angry: [154, -138, 0.1, -164, -222, -0.1, 'fist'],
    sad: [120, -104, 0.05, -44, -116, 0.6, 'rest'], shocked: [156, -172, 0.55, -166, -226, -0.15, 'open'], smug: [158, -164, -0.14, -122, -224, 0.42, 'rest'],
    tipsy: [156, -176, 0.45, -172, -160, -0.7, 'open'], love: [152, -126, -0.05, -96, -200, 0.4, 'rest'],
  };
  const BOA = []; for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; BOA.push([u * 142, -92 - (1 - u * u) * 4 - abs(u) * 38 + (abs(u) > 0.9 ? 16 : 0), 25 + (i * 7 % 5) * 1.6]); }
  cast('encora', (c, e, t, talk, b, o) => {
    const helper = o.look === 'apron'; // after the confession: apron on, gloves off, no boat
    const p = EN_POSE[e.id], wob = sin(t * 1.3), sway = e.woozy ? sin(t * 1.7) * 0.045 : sin(t * 1.05) * 0.012; c.rotate(sway);
    const hy = -262 + e.lift * 0.6 + b * 1.6, hx = 2, tilt = e.tilt + sin(t * 1.2) * 0.012;
    // plate halo: hangs crooked, bobs on its own
    at(c, 30 + wob * 2, -344 + sin(t * 1.6) * 4, 0.24 + wob * 0.03, () => {
      const PL = 'M-96,-112 A150,146 0 1 1 -138,-58 L-121,-64 L-118,-84 L-103,-88Z';
      shape(c, PL, GOLD, LW + 1, () => { blob(c, 0, 0, 134, 130, '#fffaf0', 0); c.setLineDash([17, 15.4]); c.lineWidth = 12; c.strokeStyle = ORCHID; c.beginPath(); c.ellipse(0, 0, 117, 113, 0, 0, TAU); c.stroke(); c.setLineDash([]); blob(c, 0, 0, 96, 92, '#f6e2dc', 0); fillP(c, 'M40,-160 L70,-160 L-40,160 L-70,160Z', 'rgba(255,255,255,.55)'); });
      strokeP(c, PL, OUT, LW);
    });
    // long waves behind the shoulders
    const sw = sin(t * 1.5) * 3;
    puffs(c, [[-92, hy + 8, 32], [-106, hy + 50, 34], [-100 + sw * 0.4, hy + 96, 35], [-116 + sw, hy + 136, 30], [98, hy + 10, 26], [108, hy + 48, 28], [100 + sw * 0.4, hy + 88, 27]], CREAM);
    strokeP(c, 'M-104,-262 C-136,-222 -92,-196 -118,-150', ORCHID, 9); strokeP(c, 'M112,-250 C124,-220 100,-200 110,-176', ORCHID, 8);
    // gown
    c.save(); c.translate(0, b * 1.2); c.scale(1 + b * 0.004, 1);
    shape(c, 'M-30,-210 L-34,-130 Q0,-96 42,-130 L40,-210Z', EN_SKIN, LW, () => fillP(c, 'M-40,-200 L-40,-168 Q10,-138 44,-172 L44,-200Z', EN_SH));
    shape(c, 'M-166,30 C-182,-62 -158,-122 -86,-140 Q0,-64 88,-140 C160,-122 186,-62 170,30Z', gingham(c, 'encora', '#fff6ea', '#f9b9dc', '#ee83c6', 19), LW, () => {
      fillP(c, 'M60,-140 C90,-60 70,0 40,40 L180,40 L180,-140Z', SHADE); fillP(c, 'M-70,-44 C-50,-62 -28,-48 -30,-34 C-14,-30 -20,-8 -38,-14 C-50,2 -74,-8 -68,-22 C-84,-28 -82,-42 -70,-44Z', '#9a5a26'); dot(c, -88, -8, 5, '#9a5a26'); dot(c, -24, 0, 4, '#9a5a26'); shine(c, -56, -40, 6, 3, -0.4, 0.5);
    });
    if (helper) { shape(c, 'M-62,-98 Q4,-62 70,-98 L84,30 L-78,30Z', '#fffaf0', LW, () => { fillP(c, 'M40,-110 L110,-110 L110,40 L30,40Z', SHADE); }); heart(c, 4, -30, 2, '#ff5f9e', 2.6); }
    c.restore();
    // arms, then boa over the shoulders
    const arm = (d, x, y, w) => { const ex = d * 192, ey = Math.max(-66, y * 0.28 - 16); tube(c, d * 122, -98, d * 176, -42, lerp(d * 122, x, 0.62) + d * 26, lerp(-60, y, 0.42) + 18, 42, EN_SKIN); tube(c, lerp(d * 122, ex, 0.75), -52, ex, ey, x, y, 33, helper ? EN_SKIN : GLOVE); curve(c, lerp(d * 122, ex, 0.75) - 5, -56, ex - 8, ey - 4, x - 7, y, helper ? '#ffdcc0' : '#cf6cdc', 5); };
    const bx = p[0], by = p[1] + b * 2 + sin(t * 1.6) * 2, fx0 = p[3], fy = p[4] + b * 2 + sin(t * 1.9 + 1) * 3;
    const handFront = e.id === 'smug' || e.id === 'love' || e.id === 'shocked' || e.id === 'sad';
    const left = () => { arm(-1, fx0 + sin(p[5]) * -30, fy + 44); watch(c, fx0 + sin(p[5]) * -28, fy + 37, p[5] * 0.7, t, 0); hand(c, fx0, fy, p[5], 1.08, helper ? EN_SKIN : GLOVE, p[6], -1, helper && '#e0245e'); };
    const right = () => {
      if (helper) { const q = e.id === 'sad' ? [52, -104, -0.6, 'rest'] : e.id === 'shocked' || e.id === 'happy' ? [166, -226, 0.25, 'open'] : e.id === 'love' ? [100, -196, -0.4, 'rest'] : e.id === 'angry' ? [160, -214, 0.1, 'fist'] : [166, -180, 0.4, 'open'], y = q[1] + b * 2; arm(1, q[0] - sin(q[2]) * 30, y + 44); watch(c, q[0] - sin(q[2]) * 28, y + 37, q[2] * 0.7, t, 1); hand(c, q[0], y, q[2], 1.05, EN_SKIN, q[3], 1, '#e0245e'); return; }
      arm(1, bx - 34, by + 52); gravyBoat(c, bx, by, p[2] + sin(t * 1.6) * 0.04, t, e.id === 'tipsy' || e.id === 'shocked'); watch(c, bx - 38, by + 41, 0.15, t, 1); hand(c, bx - 42, by + 6, 0.1, 0.95, GLOVE, 'posh', -1); };
    if (!handFront) left();
    const boa = BOA.map((q, i) => [q[0], q[1] + sin(t * 2 + i * 0.9) * 1.8 + b, q[2]]); puffs(c, boa, ORCHID); for (const q of boa) { dot(c, q[0] - 4, q[1] - 6, q[2] * 0.6, '#f79be4'); curve(c, q[0] - 10, q[1] + 10, q[0], q[1] + 17, q[0] + 10, q[1] + 8, '#b844a8', 3.5); }
    at(c, 4, -86, wob * 0.06, () => { blob(c, 0, 4, 19, 19, GOLD, 6); rr(c, -5, -25, 10, 10, 3, GOLD, 5); blob(c, 0, 4, 12, 12, '#fff', 0); c.lineWidth = 3.6; c.strokeStyle = '#d23a8c'; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 4); c.lineTo(6, 7); c.stroke(); });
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
    shape(c, 'M-90,-26 C-98,36 -80,72 -32,86 C2,96 36,94 56,80 C86,62 94,26 88,-20 C86,-80 44,-108 0,-108 C-50,-108 -88,-80 -90,-26Z', EN_SKIN, LW, () => {
      fillP(c, 'M86,-60 C84,20 60,62 4,80 L10,110 L110,90 L110,-60Z', EN_SH); fillP(c, 'M-100,-70 L100,-110 L96,-2 C88,-34 76,-48 58,-54 C30,-34 -14,-26 -62,-32 C-76,-20 -84,-4 -88,14 L-100,20Z', EN_SH);
    });
    strokeP(c, 'M-16,79 Q12,87 40,77', 'rgba(160,62,70,.5)', 3.5); strokeP(c, 'M-17,48 Q-22,54 -20,61 M47,46 Q52,52 49,59', 'rgba(170,62,76,.45)', 3.4);
    face(c, EN_FACE, e, t, talk); dot(c, 60, 50, 3.6, OUT); dot(c, 69, 43, 2.8, OUT); // two beauty spots, naturally
    // fringe: one big whipped wave
    for (const [x, y, q] of [[-104, -92, -0.5], [-74, -122, 0.1]]) at(c, x, y, q + sin(t * 2.2 + x) * 0.07, () => { strokeP(c, 'M14,24 C-16,-8 -22,-26 -8,-32 C2,-34 4,-22 -4,-21', OUT, 16); strokeP(c, 'M14,24 C-16,-8 -22,-26 -8,-32 C2,-34 4,-22 -4,-21', CREAM, 5.5); });
    at(c, 94, -34, 0.06 + sin(t * 1.8) * 0.03, () => shape(c, 'M-18,-44 C22,-50 34,-10 18,14 C14,32 26,40 34,36 C26,56 -2,52 -4,28 C-4,6 4,-12 -18,-44Z', CREAM, 6, () => strokeP(c, 'M2,-40 C22,-16 2,8 8,34', ORCHID, 8)));
    shape(c, 'M-92,34 C-112,28 -122,4 -118,-18 C-136,-44 -124,-84 -96,-96 C-84,-126 -46,-142 -8,-136 C40,-150 96,-118 104,-70 C112,-44 112,-18 101,8 C99,-26 84,-50 56,-64 C50,-46 24,-38 6,-44 C-8,-32 -42,-30 -60,-42 C-74,-30 -64,-8 -84,0 C-90,10 -90,22 -92,34Z', CREAM, LW, () => {
      fillP(c, 'M-110,30 C-100,-20 -80,-34 -62,-50 C-40,-40 -12,-44 6,-54 C24,-48 46,-56 58,-72 C84,-56 100,-24 98,10 L60,-30 L-60,-10 L-80,50Z', '#efcfc6'); strokeP(c, 'M-112,-26 C-86,-92 4,-64 76,-126', ORCHID, 13); strokeP(c, 'M-84,-98 C-56,-118 -30,-122 -6,-124', '#fff', 8); strokeP(c, 'M-104,-52 C-72,-92 -10,-84 34,-112 M-20,-62 C10,-72 50,-88 84,-100 M52,-70 C74,-72 90,-60 98,-40', '#e9bdb6', 4.5);
    });
    strokeP(c, 'M-60,-42 C-34,-52 -24,-64 -18,-80 M6,-44 C28,-56 38,-68 42,-86 M-84,0 C-96,-14 -98,-30 -92,-48', OUT, 4.5);
    brows(c, EN_FACE, e);
    c.restore();
    if (handFront) left(); right();
    fx(c, e, t, hx, hy - 10, 124);
  }, tweak({ all: {}, neutral: { ti: 0.8, to: 0.88, mw: 21, mc: 8, sk: 0.4 }, smug: { mw: 24 }, happy: { mw: 30 }, sad: { mc: -5, mw: 16 }, tipsy: { ti: 0.7, to: 0.42, mw: 25, mo: 16, tilt: 0.13 } }));
  const EN_FACE = { cx: 10, ey: 8, dx: 38, w: 25, h: 29, far: 0.92, seed: 1, by: -41, browLate: true, brow: '#a8467e', browW: 6, browL: 21, browO: { out: 0, arch: 12 }, nose: [17, 37, '#e58a6c'], my: 59, mx: 14, cheek: '#ff4f7c', eye: { iris: '#b43fd0', glow: '#ff9ae6', lash: 9, wing: 13, shadow: '#c77bea', lashes: true }, mouth: { lip: '#e0245e' } };

  // ================================================================ MINNIE MUM, founder of Just Enough
  // One colour all over, so she looks unfinished beside everybody else. In `love`, colour finally arrives.
  const MIN = { skin: '#f4dfc4', sh: '#dfc09c', hair: '#d8bc90', hsh: '#bd9d70', knit: '#cbb08a', ksh: '#b09269', blouse: '#f8efdd', bag: '#b79a70', iris: '#a88a5c', glow: '#e6cfa0', lip: '#c99a78', cheek: '#e5a684' };
  const MIN_WARM = { skin: '#ffd9ba', sh: '#f2ab8c', hair: '#e3b264', hsh: '#c48a41', knit: '#f0a878', ksh: '#d9855a', blouse: '#fff5e2', bag: '#c98a4c', iris: '#d98a1f', glow: '#ffe08a', lip: '#ec6a6a', cheek: '#ff5f7a' };
  const MIN_FACE = { cx: 9, ey: 10, dx: 33, w: 20, h: 22, far: 0.92, seed: 2, by: -26, browL: 15, browW: 5, browO: { out: 0, arch: 6 }, nose: [14, 32, '#dfb48c'], my: 50, mx: 11, joy: ['happy'] };
  const MIN_F = (K) => Object.assign({}, MIN_FACE, { brow: K.hsh, cheek: K.cheek, nose: [14, 32, K.sh], eye: { iris: K.iris, glow: K.glow, lash: 6.5, wing: 4 }, mouth: { lip: K.lip, w: 0.72 } });
  const MIN_A = MIN_F(MIN), MIN_B = MIN_F(MIN_WARM);
  cast('minnie', (c, e, t, talk, b) => {
    const K = e.id === 'love' ? MIN_WARM : MIN, F = e.id === 'love' ? MIN_B : MIN_A, hy = -214 + e.lift * 0.5 + b;
    // bun and back of the hair
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.6); blob(c, 0, -116, 47, 43, K.hair, LW);
    c.save(); c.beginPath(); c.ellipse(0, -116, 43, 39, 0, 0, TAU); c.clip(); blob(c, 22, -96, 42, 32, K.hsh, 0); strokeP(c, 'M-30,-112 C-30,-142 22,-148 28,-116 C30,-94 -8,-92 -8,-112 C-8,-124 10,-124 10,-114', K.hsh, 5); shine(c, -20, -134, 12, 6, -0.6, 0.6); c.restore();
    strokeP(c, 'M-44,-84 C-20,-76 20,-76 44,-84', OUT, 18); strokeP(c, 'M-42,-84 C-20,-77 20,-77 42,-84', K.blouse, 7); c.restore();
    // buttoned up to the chin
    shape(c, 'M-24,-160 L-26,-110 L32,-110 L30,-160Z', K.skin, LW, () => fillP(c, 'M-40,-170 L40,-170 L40,-128 Q4,-112 -40,-130Z', K.sh));
    shape(c, 'M-112,30 C-122,-46 -108,-92 -56,-112 Q4,-92 62,-112 C112,-92 128,-46 118,30Z', K.knit, LW, () => { fillP(c, 'M54,-120 C80,-60 70,0 40,40 L150,40 L150,-120Z', K.ksh); for (let i = 0; i < 9; i++) curve(c, -104 + i * 26, 20, -104 + i * 26, -4, -104 + i * 26, 2, K.ksh, 5); });
    shape(c, 'M-34,-104 L0,-46 L40,-104 L24,-124 L-18,-124Z', K.blouse, 5);
    shape(c, 'M2,-104 C-18,-122 -42,-124 -52,-110 C-56,-88 -24,-76 2,-100Z', K.blouse, LW - 1); shape(c, 'M4,-104 C24,-122 48,-124 58,-110 C62,-88 30,-76 4,-100Z', K.blouse, LW - 1, () => fillP(c, 'M30,-130 L70,-130 L70,-70 L30,-76Z', K.sh));
    at(c, 3, -92, 0, () => { c.beginPath(); c.arc(0, -8, 8, Math.PI, 0); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = K.hsh; c.stroke(); rr(c, -13, -8, 26, 22, 6, e.id === 'love' ? '#ffc52e' : '#dcc59a', 5); dot(c, 0, 1, 3.4, OUT); rr(c, -1.5, 1, 3, 8, 1, OUT, 0); });
    // handbag held just so
    const up = { shocked: [72, -150, -0.5, 'rest'], angry: [112, -186, 0.1, 'point'], sad: [52, -116, -0.75, 'rest'], love: [86, -168, -0.35, 'rest'], smug: [112, -160, 0.25, 'posh'] }[e.id];
    const bag = () => { c.beginPath(); c.ellipse(-4, -44, 40, 34, 0, Math.PI, 0); c.lineWidth = 19; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 7; c.strokeStyle = K.hsh; c.stroke(); rr(c, -78, -44, 148, 84, 16, K.bag, LW); c.save(); c.beginPath(); c.roundRect(-74, -40, 140, 76, 12); c.clip(); fillP(c, 'M24,-60 L90,-60 L90,40 L10,40Z', K.ksh); shine(c, -56, -30, 10, 4, -0.2, 0.5); c.restore(); rr(c, -18, -50, 28, 18, 6, '#e8d3a6', 5); };
    const arm = (d, x, y) => { tube(c, d * 92, -70, d * 136, -8, x, y, 33, K.knit); };
    if (!up) { arm(1, 48, -46); rr(c, 20, -66, 18, 38, 6, K.blouse, 5); hand(c, 8, -50, -1.45, 0.84, K.skin, 'rest', 1); } bag();
    arm(-1, -52, -46); rr(c, -44, -66, 18, 38, 6, K.blouse, 5); hand(c, -14, -50, 1.45, 0.84, K.skin, 'rest', -1);
    // head: perfectly level
    const sleeve = () => { const y = up[1] + b, hx = up[0]; tube(c, 94, -70, 150, -30, hx + 6 - sin(up[2]) * 34, y + 40, 31, K.knit); at(c, hx - sin(up[2]) * 24, y + 26, up[2], () => rr(c, -19, -7, 38, 16, 6, K.blouse, 5)); hand(c, hx, y, up[2], 0.86, K.skin, up[3], 1); };
    if (up && (e.id === 'angry' || e.id === 'smug')) sleeve();
    c.save(); c.translate(0, hy); c.rotate(e.tilt * 0.6);
    shape(c, 'M-82,-20 C-90,-92 -42,-104 0,-104 C46,-104 92,-90 84,-20 C86,10 80,30 70,36 L-66,36 C-78,28 -82,6 -82,-20Z', K.hair, LW, () => fillP(c, 'M50,-110 L110,-110 L110,50 L50,50Z', K.hsh));
    shape(c, 'M-72,-22 C-76,30 -54,56 -20,70 C0,78 24,76 42,64 C66,48 74,20 72,-20 C70,-66 40,-84 0,-84 C-44,-84 -70,-64 -72,-22Z', K.skin, LW, () => { fillP(c, 'M72,-60 C72,20 48,52 0,66 L10,100 L110,90 L110,-60Z', K.sh); fillP(c, 'M-90,-90 L90,-90 L80,-10 C70,-40 40,-52 10,-62 C-20,-34 -60,-30 -76,-4Z', K.sh); });
    strokeP(c, 'M-18,43 Q-23,48 -21,54 M40,42 Q45,47 42,53', K.sh, 3.4);
    face(c, F, e, t, talk);
    for (const d of [-1, 1]) at(c, d * 74 + 3, 36, 0, () => { blob(c, 0, 0, 8, 8, '#fff8ea', 4.5); dot(c, -2, -2, 2.4, '#fff'); });
    shape(c, 'M-82,10 C-96,-40 -78,-100 -6,-108 C60,-112 98,-70 86,10 C80,-18 60,-44 14,-64 C-8,-36 -60,-34 -82,10Z', K.hair, LW, () => { fillP(c, 'M14,-64 C60,-48 84,-20 88,20 L110,20 L110,-110 L60,-104 C70,-80 40,-70 14,-64Z', K.hsh); strokeP(c, 'M-76,-30 C-60,-58 -20,-62 4,-76 M-64,-58 C-44,-76 -20,-82 2,-88', K.hsh, 4.5); shine(c, -34, -86, 18, 5, -0.4, 0.55); });
    strokeP(c, 'M14,-64 C10,-80 2,-96 -6,-107', OUT, 4.5);
    if (e.id === 'shocked' || e.id === 'angry') { strokeP(c, 'M-40,-100 C-64,-122 -84,-112 -78,-98', OUT, 13); strokeP(c, 'M-36,-96 C-64,-122 -84,-112 -78,-98', K.hair, 4.5); } // one hair out of place: that is how you know
    brows(c, F, e);
    c.restore();
    if (up && e.id !== 'angry' && e.id !== 'smug') sleeve();
    fx(c, e, t, 0, hy - 4, 100);
  }, tweak({ all: { ir: 0.92 }, neutral: { ti: 0.74, to: 0.7, mc: 6, mw: 17, bl: 0.35 }, happy: { mo: 0, mc: 9, mw: 22, ba: -3 }, angry: { ti: 0.62, to: 0.84, mo: 0, mc: -5, mw: 16, ba: 10, tilt: 0 }, sad: { mw: 15, mc: -5 }, smug: { mw: 18 }, love: { ir: 1.1, mw: 24, mo: 9 }, shocked: { mo: 22, mw: 12 } }));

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
  const MAX_FACE = { cx: 12, ey: 4, dx: 35, w: 21, h: 24, far: 0.9, seed: 3, by: -33, brow: '#d9520f', browW: 10, browL: 19, browO: { out: 7, arch: 6 }, nose: [20, 30, '#ee8a66'], my: 52, mx: 15, cheek: '#ff6a5a', eye: { iris: '#1d9c86', glow: '#7df0c4', lash: 8, wing: 4 }, mouth: {} };
  function spatula(c, x, y, rot) { at(c, x, y, rot, () => { tube(c, 0, 40, 0, 0, 0, -52, 8, '#5a3a6e', 6); rr(c, -26, -124, 52, 68, 11, '#dfe6f2', LW); for (let i = -1; i <= 1; i++) rr(c, i * 14 - 3.5, -110, 7, 34, 3.5, OUT, 0); shine(c, -19, -114, 3.5, 8, 0, 0.95); }); }
  const MAX_POSE = { neutral: [152, -120, 0.22, null], happy: [160, -158, 0.3, [-164, -226, -0.15, 'fist']], angry: [158, -150, 0.34, [-160, -190, -0.1, 'fist']], sad: [126, -62, 1.9, null], shocked: [162, -150, 0.5, [-164, -212, -0.25, 'open']], smug: [156, -140, 0.2, [-110, -214, 0.3, 'peace']], tipsy: [152, -120, 0.6, null], love: [156, -112, 0.25, [-30, -86, 0.75, 'fist']] };
  cast('max', (c, e, t, talk, b) => {
    const hy = -236 + e.lift * 0.7 + b * 1.8, lag = sin(t * 2.4) * 3, p = MAX_POSE[e.id];
    c.save(); c.translate(0, hy); c.rotate(e.tilt); for (const [x, y, q, k] of [[-74, -44, -2.7, 1.1], [-84, -14, -3, 1.2], [-80, 18, 2.95, 1], [74, -42, -0.45, 0.9], [82, -14, -0.1, 1], [76, 14, 0.25, 0.8]]) at(c, x, y, q + sin(t * 2 + x) * 0.03, () => shape(c, 'M-20,-22 C4,-22 26,-12 44,6 C24,8 4,20 -20,22Z', MX.hair, LW), k); c.restore();
    neckOf(c, MX.skin, MX.sh, 34, hy + 50);
    const arm = (d, x, y, r) => { const ex = d * 190, ey = -34, hx = x - sin(r) * 34, yy = y + cos(r) * 34; tube(c, d * 116, -88, d * 168, -78, ex * 0.96, ey, 42, WHITE); tube(c, ex * 0.96, ey, (ex + hx) / 2 + d * 8, (ey + yy) / 2 + 8, hx, yy, 29, MX.skin); at(c, lerp(ex * 0.96, hx, 0.2), lerp(ey, yy, 0.2), Math.atan2(yy - ey, hx - ex) + Math.PI / 2, () => rr(c, -25, -10, 50, 21, 8, WHITE, 6)); };
    jacket(c, b, 118, WHITE, WSH, MX.main, { badge: () => { rr(c, 34, -48, 34, 26, 5, '#ffd23e', 5); c.fillStyle = OUT; c.fillRect(40, -38, 22, 4); c.fillRect(40, -31, 14, 4); } });
    scarf(c, MX.main, '#b81f2c', t);
    const hb = b * 2 + sin(t * 2.7) * 2;
    spatula(c, p[0] + sin(p[2]) * 6, p[1] + hb, p[2]); arm(1, p[0], p[1] + hb, p[2] * 0.4); hand(c, p[0], p[1] + hb, p[2] * 0.6, 1.06, MX.skin, 'fist', -1);
    const left = () => { const q = p[3]; arm(-1, q[0], q[1] + hb, q[2]); hand(c, q[0], q[1] + hb, q[2], 1.08, MX.skin, q[3], -1); };
    if (p[3] && e.id !== 'smug') left(); else if (!p[3]) tube(c, -118, -88, -176, -60, -158, 30, 42, WHITE);
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.7) * 0.012);
    blob(c, -82, 12, 14, 18, MX.skin, LW); strokeP(c, 'M-86,6 C-78,8 -80,16 -84,18', MX.sh, 4);
    shape(c, 'M-80,-30 C-86,18 -74,46 -48,68 C-30,86 -8,94 12,94 C30,94 46,84 58,66 C76,44 84,10 80,-24 C80,-80 44,-100 0,-100 C-46,-100 -80,-80 -80,-30Z', MX.skin, LW, () => { fillP(c, 'M80,-60 C82,16 62,50 14,84 L10,110 L110,90 L110,-60Z', MX.sh); fillP(c, 'M-90,-110 L90,-110 L84,-30 C70,-46 60,-40 48,-38 L30,-50 L10,-32 L-14,-50 L-40,-28 L-58,-44 L-82,-14Z', MX.sh); });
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
  const RO = { skin: '#b06c42', sh: '#8c4a35', hair: '#3f1d42', hhi: '#7d4386', main: '#12b5a6', coat: '#fff0f5', csh: '#e3c3d6' };
  const ROSA_FACE = { cx: 12, ey: 4, dx: 37, w: 23, h: 25, far: 0.91, seed: 4, by: -36, brow: RO.hair, browW: 8.5, browL: 21, browO: { out: 0, arch: 12 }, nose: [18, 32, '#8f4634'], my: 55, mx: 14, cheek: '#f0504e', eye: { iris: '#a8551a', glow: '#ffc04d', lash: 9, wing: 11, lashes: true, shadow: '#e0609a' }, mouth: { lip: '#d8345f', w: 0.95 } };
  cast('rosa', (c, e, t, talk, b) => {
    const hy = -238 + e.lift * 0.6 + b * 1.6, sw = sin(t * 1.8) * 2.5, big = e.id === 'happy' || e.id === 'shocked';
    c.save(); c.translate(0, hy); c.rotate(e.tilt); puffs(c, [[-84, -36, 34], [-102, 0, 36], [-100 + sw * 0.4, 42, 36], [-82 + sw, 78, 32], [86, -34, 30], [102, 0, 32], [100 + sw * 0.4, 42, 33], [84 + sw, 76, 29]], RO.hair); strokeP(c, 'M-120,-12 C-124,-26 -112,-34 -104,-32 M-120,36 C-124,24 -116,18 -108,18 M-98,80 C-102,70 -94,64 -88,64 M98,-22 C106,-24 112,-18 112,-10 M104,28 C112,26 118,32 116,40', RO.hhi, 6); c.restore();
    neckOf(c, RO.skin, RO.sh, 37, hy + 50);
    jacket(c, b, 138, RO.coat, RO.csh, RO.main); shape(c, 'M-60,-140 L4,-98 L-20,-74 L-76,-112Z', RO.coat, 6); shape(c, 'M70,-140 L6,-98 L34,-74 L84,-112Z', RO.csh, 6);
    const sleeve = (d, ex, ey) => tube(c, d * 132, -92, d * 168, -84, ex, ey, 52, d > 0 ? RO.csh : RO.coat);
    const roll = (x, y, r) => at(c, x, y, r, () => rr(c, -31, -11, 62, 22, 9, RO.coat, 6));
    const spoon = (x, y, r) => at(c, x, y, r, () => { tube(c, 0, 60, 0, 0, 0, -30, 9, '#d99a54', 6); blob(c, 0, -54, 21, 29, '#e8b26c', LW); blob(c, 1, -52, 12, 19, '#c9823c', 0); });
    if (big) { // double biceps, because she can
      for (const d of [-1, 1]) { const open = e.id === 'shocked', hx = d * (open ? 168 : 146), yy = -208 + sin(t * 3) * 2; if (!open && d > 0) spoon(hx, yy, 0.35); sleeve(d, d * 178, -66); tube(c, d * 178, -62, d * 208, -120, hx, yy + 34, 37, RO.skin); if (!open) curve(c, d * 160, -84, d * 168, -112, d * 186, -96, RO.sh, 5); roll(d * 180, -76, d * 0.5); hand(c, hx, yy, open ? d * 0.25 : d * -0.15, 1.16, RO.skin, open ? 'open' : 'fist', d, open && '#ff5fa2'); }
    } else if (e.id === 'love') { spoon(150, -120, 0.3); sleeve(1, 174, -34); tube(c, 174, -30, 178, -70, 154, -92, 36, RO.skin); roll(174, -40, -0.1); hand(c, 150, -120, 0.12, 1.12, RO.skin, 'fist', -1); sleeve(-1, -172, -34); tube(c, -172, -28, -120, -20, -62, -62, 36, RO.skin); roll(-154, -28, 1.35); hand(c, -32, -82, 0.95, 1.14, RO.skin, 'rest', -1, '#ff5fa2'); }
    else { // arms folded: the default aunt position
      const y = b * 1.5 + (e.id === 'sad' ? 10 : 0); spoon(92, -112 + y, 0.5); sleeve(1, 172, -36 + y); tube(c, 172, -32 + y, 60, -42 + y, -66, -76 + y, 37, RO.skin); roll(146, -38 + y, 1.5); hand(c, 100, -74 + y, 0.3, 0.01, RO.skin, 'fist', 1); sleeve(-1, -170, -30 + y); tube(c, -170, -26 + y, -60, -8 + y, 58, -58 + y, 38, RO.skin); roll(-146, -24 + y, 1.55); curve(c, -120, -16 + y, -60, -8 + y, 10, -26 + y, RO.sh, 5); hand(c, 84, -74 + y, 0.95, 1.12, RO.skin, 'rest', -1, '#ff5fa2');
    }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.3) * 0.01);
    shape(c, 'M-82,-26 C-90,28 -74,58 -34,80 C-10,92 26,92 46,78 C74,58 86,24 82,-22 C82,-80 44,-102 0,-102 C-48,-102 -82,-80 -82,-26Z', RO.skin, LW, () => { fillP(c, 'M82,-60 C84,18 60,56 8,78 L10,110 L110,90 L110,-60Z', RO.sh); fillP(c, 'M-90,-110 L90,-110 L84,-24 C60,-56 30,-60 4,-62 C-30,-40 -70,-38 -84,-2Z', RO.sh); });
    strokeP(c, 'M-18,49 Q-23,55 -21,62', RO.sh, 3.4);
    face(c, ROSA_FACE, e, t, talk); dot(c, -22, 60, 0, OUT); dot(c, 47, 62, 3.4, RO.hair);
    for (const d of [-1, 1]) at(c, d * 84 + 2, 38, sin(t * 2.2 + d) * 0.12, () => { c.beginPath(); c.arc(0, 16, 17, 0, TAU); c.lineWidth = 16; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = '#ffd23e'; c.stroke(); });
    puffs(c, [[-74, -42, 22], [-48, -58, 25], [-16, -66, 25], [20, -70, 24], [54, -60, 24], [78, -38, 18]], RO.hair); strokeP(c, 'M-60,-46 C-62,-58 -52,-64 -44,-62 M-28,-56 C-28,-68 -18,-72 -10,-70 M44,-52 C44,-62 54,-66 60,-62', RO.hhi, 5.5); puffs(c, [[-86, -12, 12]], RO.hair);
    brows(c, ROSA_FACE, e);
    at(c, 4, -74, 0.07 + sw * 0.006, () => {
      shape(c, 'M-72,-16 C-128,-26 -140,-84 -100,-118 C-72,-150 -20,-146 6,-134 C50,-158 120,-140 150,-96 C176,-56 156,-12 110,-8 L72,-8Z', WHITE, LW, () => { fillP(c, 'M90,-160 C150,-90 110,-50 20,-20 L180,10 L190,-160Z', RO.csh); strokeP(c, 'M-34,-24 C-44,-60 -56,-76 -70,-90 M10,-24 C10,-60 14,-84 26,-100 M52,-20 C66,-50 92,-66 116,-66', '#dcb8cf', 7); shine(c, -90, -98, 10, 20, 0.7, 0.95); });
      shape(c, 'M-84,12 C-40,26 40,26 86,12 L82,-24 C40,-12 -40,-12 -80,-24Z', RO.main, LW, () => { fillP(c, 'M30,-40 L100,-40 L100,40 L20,40Z', 'rgba(30,10,80,.22)'); strokeP(c, 'M-70,-10 C-56,-5 -40,-2 -24,-1', '#8ff0e0', 5); });
      at(c, -58, -4, t * 0.1 % 1 * 0, () => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; blob(c, cos(a) * 13, sin(a) * 13, 12, 12, '#ff5fa2', 5.5); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; blob(c, cos(a) * 11, sin(a) * 11, 10.5, 10.5, '#ff5fa2', 0); } dot(c, 0, 0, 9, '#ff9cc8'); strokeP(c, 'M-5,0 C-4,-7 6,-6 5,1 C4,5 -2,4 -1,0', '#c22a6c', 3.2); });
    });
    c.restore(); fx(c, e, t, 2, hy - 2, 124);
  }, tweak({ neutral: { ti: 0.86, to: 0.86, mc: 6, sk: 0.7, mw: 19, bx: 8 }, angry: { mw: 25 }, sad: { mc: -5 } }));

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
      c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-60, -70, -62 + lag, -110, -70 + lag * 3, -178); c.bezierCurveTo(-50 + lag * 3, -224, 44 + lag * 3, -226, 66 + lag * 3.2, -176); c.bezierCurveTo(60 + lag, -110, 60, -70, 60, 0); c.closePath(); c.fillStyle = WHITE; c.fill(); c.save(); c.clip(); fillP(c, 'M26,-240 C40,-120 34,-60 24,10 L120,10 L120,-240Z', WSH); for (const x of [-30, 0, 30]) { c.beginPath(); c.moveTo(x, -30); c.bezierCurveTo(x, -90, x * 1.1 + lag, -120, x * 1.2 + lag * 2.6, -172); c.lineWidth = 6; c.strokeStyle = '#cdbfe0'; c.stroke(); } shine(c, -46 + lag * 2, -150, 6, 24, 0.05, 0.95); c.restore(); ink(c, null, LW);
      shape(c, 'M-70,10 C-34,22 36,22 72,10 L68,-30 C36,-18 -34,-18 -66,-30Z', BA.main, LW, () => { fillP(c, 'M24,-40 L100,-40 L100,40 L16,40Z', 'rgba(120,40,20,.25)'); strokeP(c, 'M-56,-15 C-42,-10 -28,-8 -14,-7', '#ffe9a0', 5); });
    });
    c.restore();
    const tx = 128, tilt = e.id === 'shocked' ? 0.12 + sin(t * 20) * 0.04 : e.id === 'tipsy' ? 0.35 : 0; tube(c, 102, -86, 168, -66, 178, -16, 33, BA.csh); tube(c, 178, -12, 172, 4, tx + 12, cy + 64, 30, BA.csh); teacup(c, tx, cy, tilt, t, e.id === 'shocked'); hand(c, tx + 8, cy + 46, -0.15, 0.95, '#ffffff', 'posh', 1);
    fx(c, e, t, 2, hy - 6, 108);
  }, tweak({ neutral: { ti: 0.42, to: 0.36, br: 2 }, happy: { ti: 0.62, to: 0.6, mo: 15, mw: 22, br: 7 }, angry: { ti: 0.36, to: 0.6, mo: 0, ba: 11 }, sad: { ti: 0.72, to: 0.42 }, shocked: { ti: 1.2, to: 1.2, br: 22, mo: 24, mw: 15 }, smug: { ti: 0.36, to: 0.44 }, tipsy: { ti: 0.4, to: 0.2, mo: 8 }, love: { ti: 0.95, to: 0.86, mo: 12 } }));

  // ---------------------------------------------------------------- BANDIT, allegedly a chef
  const BN = { fur: '#a9a5c2', sh: '#837ea2', dark: '#3d3850', main: '#5b5cf0', white: '#f7f3ff' };
  const BANDIT_FACE = { cx: 10, ey: 0, dx: 42, w: 24, h: 25, far: 0.92, seed: 6, by: -38, brow: '#f7f3ff', browW: 8, browL: 17, browO: { out: 7, arch: 8 }, my: 50, mx: 15, cheek: '#ff6f8e', eye: { iris: '#e09a10', glow: '#ffe66b', lash: 7, wing: 6 }, mouth: { teeth: 'fang', w: 0.9 } };
  const BN_POSE = { neutral: [null, [134, -140, 0.1, 'posh']], happy: [[-158, -206, -0.2, 'open'], [160, -202, 0.2, 'open']], angry: [[-156, -170, 0, 'fist'], [156, -164, 0, 'fist']], sad: [[-36, -74, 0.8, 'rest'], [50, -74, -0.8, 'rest']], shocked: [[-164, -218, -0.15, 'open'], [166, -214, 0.15, 'open']], smug: [null, [138, -140, 0.1, 'open']], tipsy: [null, [134, -130, 0.3, 'open']], love: [[-76, -168, 0.4, 'rest'], [90, -166, -0.4, 'rest']] };
  cast('bandit', (c, e, t, talk, b) => {
    const hy = -232 + e.lift * 0.8 + b * 1.6, lag = sin(t * 2.2) * 3, p = BN_POSE[e.id], w = sin(t * 2.6) * 9;
    // tail
    at(c, 118, 6, 0.1 + w * 0.006, () => { const T = 'M-34,10 C10,-10 14,-70 10,-120 C8,-170 60,-196 82,-160 C104,-116 78,-20 30,30Z'; shape(c, T, BN.fur, LW, () => { strokeP(c, 'M-6,-14 L70,16 M4,-72 L96,-44 M4,-128 L100,-104', BN.dark, 24); fillP(c, 'M0,-150 L110,-140 L90,-210 L0,-210Z', BN.dark); }); });
    c.save(); c.translate(0, hy); c.rotate(e.tilt); const er = e.id === 'sad' ? 0.5 : e.id === 'angry' ? 0.3 : e.id === 'shocked' ? -0.15 : 0; for (const d of [-1, 1]) at(c, d * 88, -64, d * (0.62 + er + (sin(t * 0.9 + d) > 0.96 ? 0.12 : 0)), () => { shape(c, 'M-34,30 C-40,-24 -18,-50 0,-52 C20,-50 40,-24 34,30Z', BN.sh, LW); fillP(c, 'M-18,26 C-22,-12 -10,-30 0,-32 C12,-30 22,-12 18,26Z', '#ffb3c8'); }); c.restore();
    jacket(c, b, 112, '#eef0ff', '#c9cbec', BN.main, { badge: () => { at(c, 46, -30, 0.14, () => { rr(c, -17, -14, 34, 28, 4, '#ffd23e', 5); strokeP(c, 'M-11,-8 L-5,-8 M3,-8 L10,-8 M-11,8 L-5,8 M3,8 L10,8', OUT, 2.6); }); } });
    const arm = (d, q) => { const y = q[1] + b * 2, hx = q[0] - sin(q[2]) * 32, yy = y + 34, ex = d * 184, ey = Math.max(-34, yy * 0.2 - 20); tube(c, d * 108, -86, d * 162, -80, ex, ey, 38, d > 0 ? '#c9cbec' : '#eef0ff'); tube(c, ex, ey, (ex + hx) / 2 + d * 10, (ey + yy) / 2 + 10, hx, yy, 30, BN.fur); hand(c, q[0], y, q[2], 1.06, BN.dark, q[3], -d); };
    const coin = e.id === 'neutral' || e.id === 'smug' || e.id === 'tipsy';
    if (coin) { tube(c, -110, -86, -170, -60, -152, 30, 38, '#eef0ff'); arm(1, p[1]); const h = e.id === 'neutral' ? 0 : abs(sin(t * 2.4)), k = e.id === 'neutral' ? 0.95 : abs(cos(t * 7)) * 0.85 + 0.15; at(c, p[1][0] + (e.id === 'neutral' ? 2 : 4), p[1][1] - (e.id === 'neutral' ? 30 : 54) - h * 46 + b * 2, 0.15, () => { c.scale(k, 1); blob(c, 0, 0, 23, 23, '#ffc52e', 6); blob(c, 0, 0, 14, 14, '#ffe27a', 0); star(c, 0, 0, 5, 9, 4, -Math.PI / 2, '#d88a10', 0); }); }
    else if (e.id !== 'love') { arm(-1, p[0]); arm(1, p[1]); }
    c.save(); c.translate(2, hy); c.rotate(e.tilt + sin(t * 1.5) * 0.014);
    shape(c, 'M-92,-40 C-100,-8 -118,14 -128,34 C-112,36 -104,40 -100,44 C-108,54 -110,60 -112,66 C-92,66 -74,74 -50,82 C-20,96 30,96 56,82 C78,74 96,66 116,64 C112,58 110,52 104,44 C112,38 120,34 128,32 C116,12 104,-8 96,-40 C86,-88 46,-104 0,-104 C-46,-104 -84,-88 -92,-40Z', BN.fur, LW, () => {
      fillP(c, 'M90,-60 C94,20 70,64 10,84 L10,120 L140,100 L140,-60Z', BN.sh); fillP(c, 'M-100,-110 L100,-110 L96,-44 L-100,-40Z', BN.sh);
      fillP(c, 'M10,-34 C-20,-58 -80,-48 -96,-8 C-104,16 -124,30 -130,40 C-90,48 -50,50 -22,34 C-8,24 2,10 10,4 C20,10 28,22 42,32 C68,48 100,44 132,36 C120,26 108,14 102,-10 C88,-50 38,-56 10,-34Z', BN.dark);
      fillP(c, 'M15,12 C-18,20 -42,50 -34,74 C-20,96 46,96 62,72 C68,48 46,20 15,12Z', BN.white); fillP(c, 'M15,-60 C8,-40 8,-10 15,10 C22,-10 22,-40 15,-60Z', '#d7d3ea');
    });
    face(c, BANDIT_FACE, e, t, talk);
    shape(c, 'M-2,26 C2,18 28,18 32,26 C30,38 20,42 15,42 C10,42 0,38 -2,26Z', OUT, 0); shine(c, 9, 26, 5, 2.6, -0.2, 0.9);
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) curve(c, 15 + d * 34, 48 + i * 11, 15 + d * 58, 46 + i * 12, 15 + d * 82, 50 + i * 17 + sin(t * 3 + i) * 1.5, OUT, 3.4);
    brows(c, BANDIT_FACE, e);
    at(c, 4, -68, 0.07 + lag * 0.006, () => {
      shape(c, 'M-74,-14 C-116,-24 -134,-70 -104,-106 C-88,-148 -34,-156 -8,-138 C22,-176 98,-164 112,-112 C144,-84 126,-22 80,-12Z', WHITE, LW, () => { fillP(c, 'M66,-180 C120,-110 100,-50 30,-10 L160,0 L160,-180Z', WSH); strokeP(c, 'M-34,-24 C-38,-52 -50,-72 -62,-84 M6,-24 C6,-60 0,-84 -8,-96', '#cdbfe0', 7); shine(c, -82, -92, 9, 18, 0.6, 0.95); });
      at(c, 52, -92, 0.28, () => { rr(c, -21, -19, 42, 38, 5, '#ffd23e', 5.5); strokeP(c, 'M-14,-26 L-14,-14 M0,-26 L0,-14 M14,-26 L14,-14 M-14,14 L-14,26 M0,14 L0,26 M14,14 L14,26', OUT, 3.4); });
      shape(c, 'M-86,12 C-40,26 40,26 90,12 L86,-26 C40,-14 -40,-14 -82,-26Z', BN.main, LW, () => { fillP(c, 'M30,-40 L110,-40 L110,40 L20,40Z', 'rgba(30,10,60,.25)'); strokeP(c, 'M-72,-12 C-54,-6 -34,-3 -14,-2', '#aab0ff', 5); });
    });
    c.restore(); if (e.id === 'love') { arm(-1, p[0]); arm(1, p[1]); }
    if (e.id !== 'love' && e.id !== 'sad') scarf2(c, t); fx(c, e, t, 2, hy - 2, 128);
  }, tweak({ neutral: { gx: 0.42, ti: 0.84, to: 0.84, sk: 0.6, mw: 22 }, smug: { mw: 26 }, happy: { mw: 30 }, love: { mw: 24 } }));
  function scarf2(c, t) { at(c, 6, -118, sin(t * 1.8) * 0.02, () => { shape(c, 'M-60,-16 C-30,8 40,8 70,-16 C74,4 40,36 8,50 C-26,36 -64,6 -60,-16Z', BN.main, LW, () => { fillP(c, 'M24,-30 L90,-30 L90,60 L10,60Z', 'rgba(30,10,60,.25)'); for (const [x, y] of [[-34, 4], [-8, 14], [4, 34], [28, 14], [48, 0]]) dot(c, x, y, 4, '#dfe0ff'); }); }); }
})();
