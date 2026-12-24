// Baron and Bandit in the kitchen (MAX-085): chef ids 2 and 3, redrawn to match their cast portraits (src/art/cast/baron, src/art/cast/bandit).
// Same contract as MAX.art.chef in people.js: feet at 0,0, about 110 tall, o: {t, id, dir, walk, carry, act, dash, max, sad, charge}. Ids 0 and 1 are untouched.
//   BARON: a sleepy velvet butler. Never hurries: he glides on tiny quick steps with his tea perfectly level, dozes off the moment he stands still
//          and catches himself, carries food on a silver tray with one hand behind his back, and loses his monocle when he dashes.
//   BANDIT: a fox (never anything else). Tiptoes like a cartoon burglar, checks the exits twice a second, flips a gold coin while he waits,
//          turns to smoke when he dashes and leaves his cap behind for a moment, and his tail says what he thinks.
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2, { ink, blob, rr, poly, shine } = A;
  const { sin, cos, abs, max, min, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const line = (c, x1, y1, x2, y2, col, w) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const curve = (c, x1, y1, cx, cy, x2, y2, col, w) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const limb = (c, x1, y1, cx, cy, x2, y2, w, col) => { curve(c, x1, y1, cx, cy, x2, y2, OUT, w + 5); curve(c, x1, y1, cx, cy, x2, y2, col, w); };
  const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  /** Smooth closed shape through points. */
  const soft = (c, p, fill, lw) => { const n = p.length; c.beginPath(); c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); ink(c, fill, lw); };
  const shadow = (c, r) => { c.fillStyle = 'rgba(43,16,48,.28)'; c.beginPath(); c.ellipse(0, 0, r, r * 0.3, 0, 0, TAU); c.fill(); };
  const star = (c, x, y, n, r1, r2, rot, fill) => A.star(c, x, y, n, r1, r2, rot, fill, 0);
  /** The MAX MODE sunburst every chef stands in. */
  function aura(c, t) { c.save(); c.translate(0, -58); c.globalAlpha = 0.85; star(c, 0, 0, 14, 74 + sin(t * 12) * 5, 50, t * 1.6, '#ff8a00'); star(c, 0, 0, 12, 62 + cos(t * 14) * 5, 44, -t * 2.1, '#ffe14d'); c.globalAlpha = 1; dot(c, 0, 0, 43, '#fff6c2'); c.restore(); }
  function sparks(c, t) { for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i / 6) % 1; star(c, sin(i * 2.4) * 48, 4 - q * 120, 4, 7 * (1 - q), 2.4 * (1 - q), t * 4, '#fff'); } }
  function pose(o) {
    const t = o.t || 0, dir = o.dir || 'down', side = dir === 'left' || dir === 'right', back = dir === 'up', ph = o.walk || 0, mv = ph !== 0, chop = clamp(o.act || 0, 0, 1);
    return { t, dir, side, back, ph, mv, chop: chop > 0.02, chopY: chop > 0.02 ? abs(sin(t * 22)) : 0, idle: !mv && !(chop > 0.02) && !o.carry && !o.max && !o.sad && !o.dash };
  }
  const knife = (c, x, y, k) => { c.save(); c.translate(x, y); c.rotate(-0.5 + k * 0.7); rr(c, -3, -4, 14, 8, 3, '#3a2440', 2.5); poly(c, [[10, -6], [35, -5], [37, 4], [30, 9], [10, 7]], '#eef3fa', 3); line(c, 14, -2, 31, -1.5, '#fff', 2); c.restore(); };

  // ================================================================ BARON
  const B = { skin: '#f6caa6', skinS: '#dc9a7e', hair: '#e4e6f2', hairS: '#9ea2c4', cloth: '#2c2f86', clothS: '#191b56', clothH: '#6a74d8', vest: '#f0b430', vestS: '#c07a1a', shirt: '#fffaf2', tie: '#1d1236', glove: '#fffaf2', gold: '#ffc83a', china: '#ffffff', chinaS: '#cfd8ee', tea: '#b8642a', iris: '#4a8ad8', nose: '#e8a090', shoe: '#1d1236', flower: '#ff3d6a' };
  /** Cup and saucer, pinky out. Centre of the saucer at 0,0. tilt spills. */
  function teacup(c, t, tilt, steam) {
    c.save(); c.rotate(tilt); blob(c, 0, 0, 11, 3.4, B.china, 2.4); c.beginPath(); c.moveTo(-6, -1); c.lineTo(-5, -9); c.lineTo(5, -9); c.lineTo(6, -1); c.closePath(); ink(c, B.china, 2.4);
    c.beginPath(); c.arc(7.5, -5.5, 3, -1.4, 1.4); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke(); line(c, -4.5, -8.6, 4.5, -8.6, B.tea, 2); line(c, -5, -4, 5, -4, B.flower, 1.6);
    if (tilt > 0.3) { const q = (t * 2) % 1; c.globalAlpha = 1 - q; blob(c, -8, -6 + q * 22, 2, 3, B.tea, 0); c.globalAlpha = 1; }
    c.restore();
    if (steam) { c.globalAlpha = 0.55; for (let i = 0; i < 2; i++) { const q = (t * 0.6 + i * 0.5) % 1; curve(c, -2 + i * 4, -11 - q * 14, -6 + i * 4 + sin(t * 3 + i) * 4, -16 - q * 14, -1 + i * 4, -22 - q * 14, '#ffffff', 2); } c.globalAlpha = 1; }
  }
  const glove = (c, x, y, r) => { blob(c, x, y, r || 5.6, r || 5.6, B.glove, 2.8); };
  /** How far his head has sunk toward a nap: creeps down for 3 s, snaps back. 0..1 */
  const nap = (t) => { const q = (t * 0.27) % 1; return q < 0.82 ? (q / 0.82) ** 2 : 1 - (q - 0.82) / 0.18; };
  function baronFace(c, P, o, f) {
    const { t } = P, mad = o.max, sad = o.sad, n = P.idle ? nap(t) : 0, sleepy = mad ? 0 : sad ? 0.85 : P.chop ? 0.45 : 0.58 + n * 0.42, ex = 7.5;
    for (const d of [-1, 1]) {
      const x = f + d * ex * (P.side && d < 0 ? 0.7 : 1), k = P.side && d < 0 ? 0.7 : 1, er = mad ? 6.4 : 5.2;
      if (P.side && d < 0) continue;
      blob(c, x, -2, er * k, er * 1.1, '#fffaf0', 2.4); dot(c, x + (P.side ? 1.5 : 0), mad ? -2 : -0.5, mad ? 2 : 2.9, mad ? OUT : B.iris); if (!mad) dot(c, x + (P.side ? 1.5 : 0), -0.5, 1.4, OUT); dot(c, x - 1, -2.4, 0.9, '#fff');
      if (sleepy > 0.05) { c.save(); c.beginPath(); c.ellipse(x, -2, er * k + 0.6, er * 1.1 + 0.6, 0, 0, TAU); c.clip(); c.fillStyle = '#e8ad92'; c.fillRect(x - 8, -10, 16, 2 + sleepy * 13.5); c.restore(); line(c, x - er * k, -8.5 + sleepy * 13.5, x + er * k, -8.5 + sleepy * 13.5, OUT, 2.2); }
    }
    // brows: bushy silver, up in surprise, down in sorrow
    for (const d of [-1, 1]) { if (P.side && d < 0) continue; const x = f + d * ex, lift = mad ? -4 : sad ? 1 : 0, tilt = sad ? -d * 2.5 : mad ? d * 1.5 : 0; soft(c, [[x - 7, -10 + lift - tilt], [x, -14 + lift], [x + 7 * d, -12 + lift + tilt], [x + 8 * d, -9 + lift + tilt], [x, -10 + lift]], B.hair, 2.4); }
    // monocle on his right eye (the viewer's right), unless it has been knocked off
    if (!o.dash && !mad) { const x = f + ex; c.beginPath(); c.arc(x, -2, 7.2, 0, TAU); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = B.gold; c.stroke(); c.globalAlpha = 0.35; blob(c, x - 2, -4, 3, 2, '#fff', 0, -0.6); c.globalAlpha = 1; }
    // nose, built for looking down
    blob(c, f + (P.side ? 6 : 0), 5, P.side ? 6 : 4.8, 4.4, B.nose, 2.4);
    // mouth peeks out under the moustache
    if (sad) curve(c, f - 4, 17, f, 14, f + 4, 17, OUT, 2.6); else if (mad) blob(c, f, 15, 5, 6, '#8e2338', 2.4); else blob(c, f, 14.5, 3.6, 2.2, '#8e2338', 2.2);
    // the moustache does all his smiling: handlebar, curls at the ends; in MAX MODE the curls spin like propellers
    const m = sad ? 6 : mad ? -5 : sin(t * 2.2) * 1.2 - 1, mx = f + (P.side ? 4 : 0), reach = P.side ? 20 : 22;
    c.beginPath(); c.moveTo(mx, 7); c.bezierCurveTo(mx + 8, 4, mx + reach * 0.7, 9, mx + reach, 6 + m); c.bezierCurveTo(mx + reach * 0.9, 15 + m * 0.5, mx + 8, 15, mx, 11); c.bezierCurveTo(mx - 8, 15, mx - reach * 0.9, 15 + m * 0.5, mx - reach, 6 + m); c.bezierCurveTo(mx - reach * 0.7, 9, mx - 8, 4, mx, 7); ink(c, B.hair, 2.8);
    for (const d of [-1, 1]) { c.save(); c.translate(mx + d * (reach - 1), 7 + m); c.rotate(mad ? t * 26 * d : sad ? d * 0.9 : 0); c.scale(d, 1); c.beginPath(); c.moveTo(-3, 2); c.quadraticCurveTo(5, 1, 6, -7); c.quadraticCurveTo(3, -2, -3, -3); c.closePath(); ink(c, B.hair, 2.4); c.restore(); }
    curve(c, mx - 9, 10, mx - 14, 11, mx - 17, 9, B.hairS, 1.6); curve(c, mx + 9, 10, mx + 14, 11, mx + 17, 9, B.hairS, 1.6);
    return n;
  }
  function baron(c, o) {
    const P = pose(o), { t, side, back, ph, mv } = P;
    const glide = mv ? sin(ph * 2.2) : 0, L = 14; // tiny quick steps: twice the cadence, a third of the stride
    shadow(c, 26); if (o.max) aura(c, t); c.scale(1.12, 1.12);
    if (o.dash) { const dx = P.dir === 'left' ? 1 : P.dir === 'right' ? -1 : 0; c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { const a = (i - 1) * 20; if (dx) line(c, dx * 30, -50 + a, dx * (60 + i * 9), -50 + a, '#fff', 5); else line(c, a * 1.4, P.back ? 6 : -118, a * 1.4, P.back ? 22 : -138, '#fff', 5); } c.globalAlpha = 1; }
    if (P.dir === 'left') c.scale(-1, 1);
    if (o.dash) c.transform(side ? 1.08 : 0.96, 0, side ? -0.16 : 0, side ? 0.95 : 1.05, 0, 0); else if (o.sad) c.scale(1.03, 0.95); else c.scale(1 - sin(t * 1.4) * 0.008, 1 + sin(t * 1.4) * 0.008);
    const bw = side ? 12 : 15, by = -L - 2, top = by - 38, f = side ? 4 : 0;
    // coat tails: they flap behind him like a flag in a gale whenever he moves, which is the only sign that he ever does
    const flap = mv ? 6 + sin(ph * 2.2) * 5 : o.dash ? 16 : 0;
    const tails = () => { if (side) { poly(c, [[-bw * 0.4, by - 10], [-bw - 6 - flap * 1.4, by + 4 - flap * 0.6], [-bw - 2 - flap * 1.2, by + 10 - flap * 0.4], [-bw * 0.2, by + 2]], B.cloth, 3); } else for (const d of [-1, 1]) poly(c, [[d * bw * 0.3, by - 6], [d * (bw + 3 + flap * 0.3), by + 9 + (mv ? d * glide * 2 : 0)], [d * (bw - 5), by + 11], [d * 2, by + 2]], back ? B.cloth : B.clothS, 3); };
    // legs: navy trousers, shoes polished to a mirror
    if (side) tails();
    for (const d of [-1, 1]) { const lift = mv ? max(0, d * glide) * 3 : 0, fwd = side ? d * glide * 5 : 0, x = side ? fwd + d * 2 : d * 6; limb(c, side ? d : x, by - 4, x, -L / 2, x, -4 - lift, 6, B.clothS); blob(c, x + (side ? 3 : back ? 0 : d * 1.5), -3 - lift, 7.5, 4, B.shoe, 3); shine(c, x + (side ? 4 : d * 1.5) - 2, -4.5 - lift, 2.5, 1, 0, 0.8); }
    if (!side) tails();
    c.translate(0, -abs(glide) * 0.8);
    // arms. Left hand (viewer's left): the tea. Right: the napkin, the knife, or the tray.
    const sh = top + 7, cupAt = o.carry ? null : o.max ? [-bw - 14, top - 12 + sin(t * 9) * 4] : P.chop ? [-bw + 2, by - 18] : o.sad ? [-bw - 1, by - 6] : side ? [bw + 2, by - 20] : [-bw + 3, by - 19];
    let hr = o.carry ? [16, -92] : P.chop ? [side ? 16 : 14, top + 22 - (1 - P.chopY) * 14] : o.max ? [bw + 14, top - 10 + cos(t * 9) * 4] : o.sad ? [bw + 2, by + 2] : side ? [-4 + glide * 3, by - 4] : [bw + 4, by - 6];
    const armTo = (d, h, x0) => limb(c, x0 != null ? x0 : d * (bw - 3), sh, d * (bw + 6), (sh + h[1]) / 2 + 2, h[0], h[1], 6.5, B.cloth);
    const napkin = (h) => { if (o.carry || P.chop || o.max) return; c.save(); c.translate(h[0], h[1] - 4); c.rotate(mv ? glide * 0.15 : 0); poly(c, [[-5, -2], [6, -3], [8, 11], [1, 9], [-4, 13]], B.shirt, 2.4); c.restore(); };
    const cup = () => { if (!cupAt) return; glove(c, cupAt[0], cupAt[1] + 3); c.save(); c.translate(cupAt[0] + (side ? 4 : 2), cupAt[1] - 1); teacup(c, t, o.sad ? 0.5 : o.max ? sin(t * 9) * 0.2 : o.dash ? -0.3 : 0, !o.sad && !o.dash); c.restore(); line(c, cupAt[0] - 4, cupAt[1] - 1, cupAt[0] - 7, cupAt[1] - 7, OUT, 4.2); line(c, cupAt[0] - 4, cupAt[1] - 1, cupAt[0] - 7, cupAt[1] - 7, B.glove, 2); }; // pinky out
    const tray = () => { if (!o.carry) return; blob(c, 4, -91, 31, 6.5, '#d3def0', 3); shine(c, -6, -93, 12, 2, 0, 0.8); glove(c, hr[0], hr[1] + 5); };
    if (back) { armTo(-1, cupAt || [-bw - 4, by - 8]); armTo(1, hr); if (P.chop) knife(c, hr[0], hr[1], P.chopY); }
    else if (side) { if (cupAt) { armTo(1, cupAt, bw * 0.4); } }
    // body: velvet tailcoat, gold waistcoat, wing collar and a bow tie
    c.beginPath(); c.moveTo(-bw * 0.8, top); c.quadraticCurveTo(-bw * 1.1, by - 20, -bw, by); c.quadraticCurveTo(0, by + 6, bw, by); c.quadraticCurveTo(bw * 1.1, by - 20, bw * 0.8, top); c.closePath(); ink(c, B.cloth, 4);
    c.save(); c.clip(); c.fillStyle = 'rgba(25,27,86,.55)'; c.beginPath(); c.ellipse(bw * 0.95, by - 12, bw * 0.5, 40, 0, 0, TAU); c.fill(); c.globalAlpha = 0.5; blob(c, -bw * 0.7, top + 8, 3, 9, B.clothH, 0, 0.2); c.globalAlpha = 1;
    if (!back) {
      poly(c, [[f - 7, top + 3], [f + 7, top + 3], [f + 9, by - 2], [f, by + 4], [f - 9, by - 2]], B.vest, 2.6); c.fillStyle = B.vestS; c.fillRect(f + 4, top + 6, 6, 40);
      for (const y of [top + 18, top + 26, top + 34]) dot(c, f, y, 1.5, OUT);
      poly(c, [[f - 6, top - 1], [f + 6, top - 1], [f, top + 12]], B.shirt, 2.4);
      if (!side) { line(c, -bw * 0.6, top + 2, f - 8, by - 6, B.clothS, 2.5); line(c, bw * 0.6, top + 2, f + 8, by - 6, B.clothS, 2.5); }
    } else { line(c, 0, top + 10, 0, by + 2, B.clothS, 2.5); }
    c.restore();
    if (!back) { // bow tie and a carnation
      poly(c, [[f, top + 3], [f - 7, top - 1], [f - 7, top + 7]], B.tie, 2.2); poly(c, [[f, top + 3], [f + 7, top - 1], [f + 7, top + 7]], B.tie, 2.2); dot(c, f, top + 3, 2, B.tie);
      if (!side) { blob(c, -bw * 0.55, top + 9, 3.4, 3.4, B.flower, 2); dot(c, -bw * 0.55, top + 9, 1.2, '#fff'); }
    }
    if (!back && !side) { armTo(-1, cupAt || [-bw - 4, by - 8]); armTo(1, hr); glove(c, hr[0], hr[1]); if (P.chop) knife(c, hr[0], hr[1], P.chopY); }
    // head: the nap creeps in whenever he is left alone, and he catches himself
    const n = P.idle ? nap(t) : 0, hy = top - 15 + n * 5 + (o.sad ? 4 : 0) + (P.chop ? P.chopY * 1.5 : 0);
    c.save(); c.translate(side ? 2 : 0, hy); c.rotate((o.sad ? 0.1 : 0) + n * 0.08 + (side ? 0 : sin(t * 1.1) * 0.015));
    const hairBack = () => { for (const d of [-1, 1]) if (!(side && d > 0)) { blob(c, d * 17 - (side ? 2 : 0), -4, 5, 7, B.hair, 3); } };
    hairBack();
    if (!back) for (const d of [-1, 1]) if (!(side && d > 0)) blob(c, d * 18.5 - (side ? 4 : 0), 3, 3.4, 5, B.skin, 2.6);
    blob(c, side ? 2 : 0, 0, 18, 19.5, back ? B.hair : B.skin, 4);
    if (!back) { c.save(); c.beginPath(); c.ellipse(side ? 2 : 0, 0, 16, 17.5, 0, 0, TAU); c.clip(); c.globalAlpha = 0.22; blob(c, 9, 10, 14, 15, '#7a1c5a', 0); c.globalAlpha = 1; c.restore(); }
    // silver hair, combed flat with something close to love, and the one curl that will not lie down
    const up = o.max ? 8 : 0, q = side ? -3 : 0;
    soft(c, [[-17 + q, -4], [-19 + q, -15 - up * 0.5], [-9 + q, -27 - up], [7 + q, -28 - up], [18 + q, -18 - up * 0.5], [18 + q, -5], [12 + q, -15], [4 + q, -18], [-8 + q, -16]], B.hair, 3);
    if (!back) { curve(c, -4 + q, -17, -9 + q, -22 - up, -14 + q, -14, B.hairS, 1.8); curve(c, 3 + q, -18, 10 + q, -23 - up, 15 + q, -12, B.hairS, 1.8); curve(c, -1 + q, -18, 0 + q, -23 - up, 3 + q, -26 - up, B.hairS, 1.6); } // combed flat, with a parting
    else for (const x of [-8, 0, 8]) curve(c, x, -24, x * 1.2, -8, x * 1.1, 6, B.hairS, 1.6);
    c.save(); c.translate(4 + q, -24 - up); c.rotate(sin(t * 3) * 0.2 + (o.dash ? -0.6 : 0)); c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(2, -8, 8, -6); c.quadraticCurveTo(10, -3, 7, -1); c.strokeStyle = OUT; c.lineWidth = 5; c.stroke(); c.strokeStyle = B.hair; c.lineWidth = 2.4; c.stroke(); c.restore();
    if (!back) baronFace(c, P, o, side ? 6 : 0);
    else { c.globalAlpha = 0.5; curve(c, -9, 6, 0, 11, 9, 6, B.hairS, 2.4); c.globalAlpha = 1; }
    c.restore();
    // the monocle, knocked loose by a dash or by MAX MODE, swings on its chain
    if (!back && (o.dash || o.max)) { const ax = f + 9, ay = top + 16, a = o.max ? t * 8 : sin(t * 14) * 0.6 + (side ? -0.8 : 0.3), mx = ax + sin(a) * 17, my = ay + cos(a) * 13; curve(c, ax, ay, (ax + mx) / 2, my + 4, mx, my, B.gold, 1.8); c.beginPath(); c.arc(mx, my, 6, 0, TAU); c.lineWidth = 4.6; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = B.gold; c.stroke(); }
    else if (!back && !side) curve(c, f + 14, hy + 2, f + 16, (hy + top + 16) / 2 + 6, f + 8, top + 18, B.gold, 1.6); // the chain, to his waistcoat pocket
    if (side) { armTo(1, hr, -bw * 0.2); if (!o.carry) glove(c, hr[0], hr[1]); if (P.chop) knife(c, hr[0], hr[1], P.chopY); napkin(hr); }
    else if (!back) napkin(hr);
    cup(); tray();
    // a nap deep enough earns a z
    if (n > 0.55 && !back) { const k = (n - 0.55) / 0.45; c.globalAlpha = k; c.font = 'bold 15px sans-serif'; c.lineWidth = 4; c.strokeStyle = OUT; c.strokeText('z', 20, hy - 26 - k * 8); c.fillStyle = '#fff'; c.fillText('z', 20, hy - 26 - k * 8); c.globalAlpha = 1; }
    if (o.max) sparks(c, t);
  }

  // ================================================================ BANDIT
  const F = { fur: '#ff7a1c', furS: '#d4440e', furH: '#ffb25a', cream: '#fff4e0', creamS: '#f0c79e', tip: '#4a1a2c', cloth: '#2f6ef0', clothS: '#1c3fa6', clothH: '#7ab4ff', shirt: '#fff4e0', stripe: '#24307a', scarf: '#ef2a3c', scarfS: '#a8132e', hat: '#3348b0', hatS: '#1f2a78', patch: '#ffc53a', glove: '#33285c', gloveS: '#1a1236', gold: '#ffc83a', goldS: '#e08a14', iris: '#ffb81a', trouser: '#24307a' };
  /** The tail: bigger than he is, one cream tip, and no rings at all. Base at 0,0, curling up and out to the right. */
  function tail(c, puff) {
    const k = 1 + puff * 0.25, p = () => { c.beginPath(); c.moveTo(-3, 4); c.bezierCurveTo(24 * k, 16, 54 * k, 4, 52 * k, -26 * k); c.bezierCurveTo(50 * k, -48 * k, 36 * k, -56 * k, 34 * k, -78 * k); c.bezierCurveTo(14 * k, -68 * k, 8, -50 * k, 12, -32 * k); c.bezierCurveTo(12, -20, 6, -12, -3, -8); c.closePath(); };
    p(); c.fillStyle = F.fur; c.fill(); c.save(); c.clip(); blob(c, 44 * k, -4, 24 * k, 22 * k, F.furS, 0); blob(c, 22 * k, -24 * k, 9 * k, 22 * k, F.furH, 0); poly(c, [[0, -46 * k], [16 * k, -42 * k], [22 * k, -52 * k], [30 * k, -42 * k], [40 * k, -50 * k], [64 * k, -40 * k], [64 * k, -100], [0, -100]], F.cream, 0); c.restore(); p(); ink(c, null, 4);
  }
  /** Ear, tip up, black tip, cream inside. */
  function ear(c, inner) { const p = () => { c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(-10, -18, 3, -34); c.quadraticCurveTo(15, -16, 12, 5); c.closePath(); }; p(); c.fillStyle = F.fur; c.fill(); c.save(); c.clip(); if (inner) poly(c, [[-4, 6], [-3, -11], [3, -24], [8, -10], [7, 6]], F.cream, 0); c.fillStyle = F.tip; c.fillRect(-12, -38, 30, 13); c.restore(); p(); ink(c, null, 3.6); }
  /** The head outline: wide cheek ruffs to a slim chin. f shifts the face for side views. */
  const head = (f, back) => [[-17 + f * 0.3, -19], [f * 0.3, -21], [17 + f * 0.3, -19], [26, -4], [back ? 28 : 38, 8], [23, 12], [12 + f * 0.6, 21], [f, 25], [-12 + f * 0.6, 21], [-23, 12], [back || f ? -30 : -38, 8], [-26, -4]];
  function banditFace(c, P, o, f) {
    const { t, side } = P, mad = o.max, sad = o.sad;
    // he checks the exits twice a second: the eyes jump, they do not slide
    const look = sad ? 0 : (((t * 2) | 0) % 4 === 1 ? -1.8 : ((t * 2) | 0) % 4 === 3 ? 1.8 : 0) + (side ? 1.5 : 0);
    c.save(); soft(c, head(f, false), F.fur, 0); c.clip(); soft(c, [[f - 46, 3], [f - 24, 6], [f - 11, 6], [f - 4, 0], [f, 9], [f + 4, 0], [f + 11, 6], [f + 24, 6], [f + 46, 3], [f + 40, 32], [f - 40, 32]], F.cream, 0); c.restore();
    if (!sad) { c.globalAlpha = 0.5; blob(c, f - 15 + (side ? 5 : 0), 7, 4, 2.6, '#ff6b6b', 0); blob(c, f + 15, 7, 4, 2.6, '#ff6b6b', 0); c.globalAlpha = 1; }
    for (const d of [-1, 1]) {
      const x = f + d * 11 * (side && d < 0 ? 0.7 : 1), k = side && d < 0 ? 0.7 : 1;
      if (mad) { blob(c, x, -3, 6.2 * k, 6.2, F.gold, 2.6); shine(c, x - 2, -5, 2, 1.4, -0.6, 0.9); c.font = 'bold 8px sans-serif'; c.textAlign = 'center'; c.fillStyle = F.goldS; c.fillText('¢', x, 0); continue; } // coins for eyes
      c.beginPath(); c.moveTo(x - 6.5 * k, -1); c.quadraticCurveTo(x, -9, x + 6.5 * k, -3 - d); c.quadraticCurveTo(x, 4, x - 6.5 * k, -1); c.closePath(); ink(c, '#fffaf0', 2.4); // almond, a little narrowed
      c.save(); c.clip(); dot(c, x + look, -1.8, 3.6, F.iris); c.fillStyle = OUT; c.fillRect(x + look - 0.9, -5.5, 1.8, 7); dot(c, x + look - 1.2, -3.4, 1, '#fff'); c.restore();
      line(c, x - 7 * k, sad ? -3 : -5, x + 7 * k, sad ? -4 : -6 - d * 0.6, OUT, 2.6); // the lid: smug by default
    }
    // brows lift and drop with his story
    for (const d of [-1, 1]) { if (side && d < 0) continue; const x = f + d * 11, lift = mad ? -3 : 0, tilt = sad ? -d * 2.5 : d < 0 ? -1.5 : 1; line(c, x - 5, -12 + lift - tilt, x + 5, -12 + lift + tilt, F.tip, 3); }
    // the snout points where he is going
    const nx = f + (side ? 10 : 0); blob(c, nx, 9, 4.2, 3, OUT, 0); shine(c, nx - 1, 8, 1.4, 0.9, 0, 0.9);
    const my = 14.5;
    if (sad) { curve(c, nx - 6, my + 4, nx, my - 1, nx + 6, my + 4, OUT, 2.8); return; }
    if (mad || P.chop) { c.beginPath(); c.moveTo(nx - 8, my - 1); c.quadraticCurveTo(nx, my + 1, nx + 8, my - 2); c.bezierCurveTo(nx + 7, my + 9, nx - 7, my + 9, nx - 8, my - 1); c.closePath(); ink(c, '#8e2338', 2.6); poly(c, [[nx + 3, my - 1], [nx + 7, my - 1.5], [nx + 5.5, my + 3.5]], '#fff', 0); return; }
    c.beginPath(); c.moveTo(nx - 7, my); c.quadraticCurveTo(nx - 1, my + 4, nx + 1, my + 1); c.quadraticCurveTo(nx + 4, my + 4, nx + 8, my - 2); c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(); // a smirk: he did not do it
    poly(c, [[nx + 4, my + 1.5], [nx + 7, my], [nx + 5.6, my + 4.5]], '#fff', 1.4);
  }
  function bandit(c, o) {
    const P = pose(o), { t, side, back, ph, mv } = P;
    const s = mv ? sin(ph * 0.8) : 0, hop = mv ? abs(cos(ph * 0.8)) : 0, L = 10; // the burglar's tiptoe: slow, high, exaggerated
    shadow(c, 27 - hop * 3); if (o.max) aura(c, t);
    if (o.dash) { // he turns to smoke
      const dx = P.dir === 'left' ? 1 : P.dir === 'right' ? -1 : 0, dy = P.dir === 'up' ? 1 : P.dir === 'down' ? -1 : 0;
      for (let i = 0; i < 4; i++) { const q = ((t * 3 + i / 4) % 1), r = 9 + q * 12; c.globalAlpha = 0.75 * (1 - q); blob(c, dx * (22 + i * 16) + sin(i * 3) * 6, -30 - i * 9 + dy * 30 * (i + 1) * 0.3, r, r * 0.8, '#d9d2e6', 0); }
      c.globalAlpha = 1;
    }
    if (P.dir === 'left') c.scale(-1, 1);
    const br = sin(t * 2.6) * 0.016, sq = mv ? 0.06 * cos(ph * 1.6) : br;
    if (o.dash) c.transform(side ? 1.14 : 0.94, 0, side ? -0.28 : 0, side ? 0.9 : 1.06, 0, 0); else if (o.sad) c.scale(1.03, 0.93); else c.scale(1 - sq, 1 + sq);
    if (mv && side) c.rotate(0.12); else if (mv) c.rotate(s * 0.06); // leaning into the sneak
    const bw = side ? 16 : 19, by = -L - 3, top = by - 27, f = side ? 5 : 0;
    const wag = sin(t * (o.max ? 14 : P.idle ? 3.2 : 5) + ph) * (o.max ? 0.22 : 0.12) + (o.sad ? 0.5 : 0), puff = o.max ? 1 : o.dash ? 0.5 : 0;
    const drawTail = () => { c.save(); c.translate(side ? -10 : back ? -4 : 9, by - 4); if (side) c.scale(-1, 1); c.scale(0.88, 0.88); c.rotate((back ? 0.45 : side ? 0.15 : 0.32) + wag); if (o.sad) c.scale(0.9, 0.8); tail(c, puff); c.restore(); };
    if (!back) drawTail();
    // legs: navy trousers, dark paws, knees up to here when he sneaks
    for (const d of [-1, 1]) { const lift = mv ? max(0, d * s) * 12 : 0, fwd = side ? d * s * 13 : 0, x = side ? fwd + d * 3 : d * 8; limb(c, side ? d * 2 : x, by - 3, x + (side ? 4 * (lift > 0) : 0), -L + 1 - lift * 0.5, x, -5 - lift, 7, F.trouser); blob(c, x + (side ? 4 : back ? 0 : d * 1.5), -4 - lift, 8.5, 5, F.tip, 3); }
    c.translate(0, -hop * 6);
    // arms: dark gloves for leaving no prints
    const sh = top + 7, coinT = (t % 3.4) / 0.8, flipping = P.idle && !side && !back && coinT < 1;
    let hl, hr;
    if (o.carry) { hl = [-26, -96 + s * 1.5]; hr = [26, -96 - s * 1.5]; }
    else if (P.chop) { hl = [side ? 8 : -14, top + 17]; hr = [side ? 22 : 16, top + 15 - (1 - P.chopY) * 15]; }
    else if (o.max) { hl = [-bw - 13, top - 8 + sin(t * 18) * 4]; hr = [bw + 13, top - 8 + cos(t * 18) * 4]; }
    else if (o.sad) { hl = [-bw - 1, by + 2]; hr = [bw + 1, by + 2]; }
    else if (mv && !side) { hl = [-12, top + 10 - s * 2]; hr = [12, top + 10 + s * 2]; } // paws up by the chest: the universal sign for sneaking
    else if (side) { hl = [mv ? 14 : -s * 12, mv ? top + 8 : by - 5]; hr = [mv ? 20 : s * 12 + 3, mv ? top + 12 : by - 5]; }
    else { hl = [-bw - 6, by - 8]; hr = [bw + 6, by - 9 - (flipping ? 6 : 0)]; }
    const hand = (h) => { blob(c, h[0], h[1], 6.2, 6.2, F.glove, 3); shine(c, h[0] - 2, h[1] - 2, 2, 1.3, -0.5, 0.5); };
    const arm = (d, h) => { const x = d * (bw - 3) * (side ? 0.35 : 1), ox = o.carry ? d * (bw + 20) : x + d * 7; limb(c, x, sh, ox, (sh + h[1]) / 2 + 3, h[0], h[1], 7.5, F.cloth); if (!o.carry) hand(h); };
    if (back || o.carry || side) { if (back || o.carry) { arm(-1, hl); arm(1, hr); if (P.chop) knife(c, hr[0], hr[1], P.chopY); } else arm(-1, hl); }
    // body: heist jacket open over a striped shirt
    c.beginPath(); c.moveTo(-bw * 0.8, top); c.quadraticCurveTo(-bw * 1.12, by - 11, -bw, by); c.quadraticCurveTo(0, by + 6, bw, by); c.quadraticCurveTo(bw * 1.12, by - 11, bw * 0.8, top); c.closePath(); ink(c, F.cloth, 4);
    c.save(); c.clip(); c.fillStyle = 'rgba(28,63,166,.6)'; c.beginPath(); c.ellipse(bw * 0.95, by - 8, bw * 0.5, 30, 0, 0, TAU); c.fill(); c.globalAlpha = 0.6; blob(c, -bw * 0.6, top + 8, 3, 8, F.clothH, 0, 0.3); c.globalAlpha = 1;
    if (!back) { c.fillStyle = F.shirt; c.fillRect(f - 7, top, 14, 30); c.fillStyle = F.stripe; for (let y = top + 5; y < by; y += 5) c.fillRect(f - 7, y, 14, 2.2); line(c, f - 7, top + 2, f - 9, by, F.clothS, 2.5); line(c, f + 7, top + 2, f + 9, by, F.clothS, 2.5); rr(c, f + 6, top + 14, 6, 6, 1.5, F.clothS, 0); }
    else { line(c, 0, top + 6, 0, by, F.clothS, 2.5); }
    c.restore();
    if (!back) { poly(c, [[f - 11, top - 1], [f + 11, top - 1], [f + 1, top + 10]], F.scarf, 2.8); blob(c, f + 9, top + 1, 3.6, 3, F.scarf, 2.2); poly(c, [[f + 9, top + 2], [f + 15 + sin(t * 6) * 2, top + 10], [f + 10, top + 9]], F.scarfS, 2); }
    if (!back && !side && !o.carry) { arm(-1, hl); arm(1, hr); if (P.chop) knife(c, hr[0], hr[1], P.chopY); }
    // head
    const hy = top - 17 + (P.chop ? P.chopY * 2 : 0) + (o.sad ? 4 : 0);
    c.save(); c.translate(side ? 3 : 0, hy); c.rotate((o.sad ? 0.08 : 0) + (mv ? s * 0.04 : sin(t * 1.6) * 0.02));
    // ears through holes cut in the cap: pricked, easy, or flat back when he is caught out
    const earA = o.sad ? 0.95 : o.max ? 0.05 : 0.28 + max(0, sin(t * 1.9) * sin(t * 0.43) - 0.7) * 1.2;
    for (const d of [-1, 1]) { if (side && d > 0) continue; c.save(); c.translate(d * 15 - (side ? 4 : 0), -12); c.scale(d, 1); c.rotate(earA); ear(c, !back); c.restore(); }
    soft(c, head(side ? 8 : 0, back), F.fur, 3.8);
    if (side) { c.save(); c.translate(-6, -12); c.rotate(earA - 0.2); ear(c, false); c.restore(); }
    if (!back) banditFace(c, P, o, side ? 7 : 0);
    else { c.globalAlpha = 0.5; curve(c, -12, 6, 0, 13, 12, 6, F.furS, 2.6); c.globalAlpha = 1; }
    // the cap, with a patch; on a dash it is left hanging in the air where he was a moment ago
    const capLift = o.dash ? 18 : 0, capX = o.dash ? (side ? -12 : 0) : 0;
    c.save(); c.translate(capX, -14 - capLift); c.rotate(o.sad ? -0.15 : side ? -0.05 : 0);
    c.beginPath(); c.moveTo(-17, 2); c.quadraticCurveTo(-17, -15, 0, -16); c.quadraticCurveTo(17, -15, 17, 2); c.closePath(); ink(c, F.hat, 3.4);
    c.save(); c.clip(); blob(c, 10, -4, 9, 14, F.hatS, 0); c.restore();
    if (!back) { c.save(); c.translate(-2, -7); c.rotate(0.2); rr(c, -4, -4, 8, 8, 1.5, F.patch, 2); c.restore(); }
    if (back) blob(c, 0, 2, 16, 3, F.hatS, 2.6); else if (side) { c.beginPath(); c.ellipse(15, 2, 12, 3.4, 0.1, 0, TAU); ink(c, F.hatS, 2.6); } else { c.beginPath(); c.ellipse(0, 3, 19, 4.4, 0, 0, PI); ink(c, F.hatS, 2.6); }
    c.restore();
    c.restore();
    if (back) drawTail();
    if (o.carry) { hand(hl); hand(hr); } else if (side) { arm(1, hr); if (P.chop) knife(c, hr[0], hr[1], P.chopY); }
    // a gold coin flipped while he waits: he is going to put it in your till, he swears
    if (flipping) { const y = hr[1] - 6 - sin(coinT * PI) * 44, w = abs(cos(t * 22)) * 5 + 0.6; c.beginPath(); c.ellipse(hr[0], y, w, 5.4, 0, 0, TAU); ink(c, F.gold, 2.2); }
    if (o.max) sparks(c, t);
  }

  const old = A.chef;
  A.chef = function (c, o) { const id = (o.id | 0) & 3; if (id === 2) baron(c, o); else if (id === 3) bandit(c, o); else old(c, o); };
})();
