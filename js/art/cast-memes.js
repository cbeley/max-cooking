// Meme cast, wave 1 (MAX-041): twelve original regulars. Live vector drawing on the people.js rig. Owner: artist.
// Register: MAX.art.customer.<id>(ctx, {t, mood, eat, angry}), feet at 0,0, ~120 tall. In game only y -14 to -127 shows (pass below, tickets above) and the order bubble covers the upper right, so props sit left.
// countercat is different: anchored at the middle of an 80x80 tile, and takes o.pose 'loaf' | 'stretch' | 'push' (o.push 0..1 drives the shove, else it loops on o.t).
(function () {
  'use strict';
  const MAX = window.MAX, A = MAX.art, OUT = A.OUT, TAU = Math.PI * 2, C = A.customer;
  const { ink, blob, rr, poly, shine, shade, mix, star, flame } = A;
  const { feel, eyes, mouth, fume, cust, feet, body, arms, blush, line, curve, limb, dot, soft, clamp } = A.rig;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max;
  const FLUSH = '#f5303a', GOOD = '#37d67a', BAD = '#ff3b4e', WARN = '#ffc21f', CREAM = '#fff8e4';

  // ---------------------------------------------------------------- helpers
  const skin = (base, f, k) => mix(base, FLUSH, f.rage * (k || 0.6));
  /** One posed arm: shoulder, elbow, hand. */
  function arm(c, x, y, ex, ey, hx, hy, w, col, hand) { limb(c, x, y, ex, ey, hx, hy, w, col); blob(c, hx, hy, w * 0.8, w * 0.8, hand, 3); }
  function text(c, s, x, y, size, col, font) { c.font = '900 ' + size + 'px ' + (font || 'Arial, sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
  function puffs(c, x, y, t, n, r, col) { for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; c.globalAlpha = (1 - q) * 0.85; blob(c, x + sin(q * 7 + i * 2) * 4, y - q * 22, r * (0.5 + q * 0.7), r * (0.5 + q * 0.6), col, 2); } c.globalAlpha = 1; }
  /** Two-tone licking fire, outlined so it belongs to the sticker look. */
  function fire(c, x, y, w, h, t, seed) {
    const s = sin(t * 11 + seed) * w * 0.35, k = 1 + sin(t * 17 + seed * 2) * 0.12;
    flame(c, x, y, w, h * k, s, '#ff6a1f'); c.lineWidth = 3; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); flame(c, x, y - 1, w * 0.52, h * 0.55 * k, s * 0.6, '#ffe14d');
  }
  const ears = (c, dx, y, sk) => { for (const d of [-1, 1]) blob(c, d * dx, y, 5, 6, sk, 3.5); };
  /** Curved head or hat band, ends at +-x. */
  const band = (c, x, y, rise, col, w) => { curve(c, -x, y, 0, y - rise * 2, x, y, OUT, w + 4.5); curve(c, -x, y, 0, y - rise * 2, x, y, col, w); };
  const nose = (c, y, sk, r) => blob(c, 0, y, r || 3.4, (r || 3.4) * 0.85, mix(sk, FLUSH, 0.28), 2.2);

  // ---------------------------------------------------------------- 1. Chart Chad
  cust('chad', 27, (c, f) => {
    const sk = skin('#f4c096', f), t = f.t, s = f.stage, tr = clamp((f.m - 0.5) * 2, -1, 1);
    feet(c, f, 10, '#ffffff', 11); rr(c, -15, -21, 30, 14, 4, '#d8b98a', 3.5); line(c, [0, -15, 0, -8], OUT, 3);
    const hx = s === 2 ? -36 : -39, hy = s === 0 ? -50 : s === 1 ? -44 : -50 + sin(t * 26) * 3;
    limb(c, -18, -48, -31, -32, hx, hy, 8, '#bfe3ff');
    if (s === 0) arm(c, 18, -48, 34, -42, 31, -62 + sin(t * 7) * 4, 8, '#bfe3ff', sk); else if (s === 1) arm(c, 18, -48, 34, -36, 14, -30, 8, '#bfe3ff', sk); else arm(c, 18, -48, 36, -50, 24, -76, 8, '#bfe3ff', sk);
    for (let i = 3; i >= 0; i--) rr(c, -22 - (i === 1 ? 2 : 0), -57 + i * 10, 44 + (i === 1 ? 4 : 0), 13, 6.5, '#2f4fd0', 3.5); // puffer rolls
    for (let i = 0; i < 4; i++) line(c, [-16, -53 + i * 10, -9, -53 + i * 10], '#7f9bff', 2.6);
    poly(c, [[-7, -58], [7, -58], [0, -42]], '#fff', 2.6); line(c, [0, -42, 0, -18], OUT, 2.6);
    c.save(); c.translate(0, -79); ears(c, 23, 3, sk); blob(c, 0, 1, 23, 22, sk, 4); rr(c, -13, 13, 26, 10, 5, shade(sk, -0.12), 0); // jaw
    poly(c, [[-24, -3], [-25, -19], [-17, -27], [-13, -38], [-4, -31], [3, -42], [10, -32], [20, -38], [21, -26], [26, -18], [24, -3], [18, -13], [-18, -13]], '#5a3222', 4); line(c, [-14, -22, -9, -29], '#a8683f', 3.4); line(c, [1, -23, 5, -32], '#a8683f', 3.4); // gelled spikes: his own little candle chart
    mouth(c, f, 1, s === 1 ? 15.5 : 13, 8, { cheek: sk }); if (s !== 1) nose(c, 8, sk, 3);
    if (s === 0) { line(c, [-24, -5, 24, -5], OUT, 5); for (const x of [-10.5, 10.5]) { rr(c, x - 9.5, -9, 19, 15, 6, '#4a2fa8', 3.5); line(c, [x - 6, 2, x + 4, -6], '#9b7cff', 3.4); star(c, x, -1.5, 4, 8 + sin(t * 8) * 1.5, 2, 0, '#ff2440', 0); dot(c, x, -1.5, 2.2, '#fff'); } }
    else { c.save(); if (s === 1) c.translate(0, -4); eyes(c, f, { dx: 9.5, r: 6.4, skin: sk, brow: '#5a3222', by: -10 }); c.restore(); c.save(); if (s === 1) { c.translate(0, 8.5); c.scale(0.62, 0.62); } else { c.translate(2, -21); c.rotate(-0.18); } line(c, [-9, -3, 9, -3], OUT, 5); for (const x of [-10.5, 10.5]) { rr(c, x - 9.5, -7, 19, 13, 5, '#4a2fa8', 3.6); line(c, [x - 5, 2, x + 3, -4], '#9b7cff', 3); } if (s === 2) line(c, [6, -6, 11, -1, 8, 1, 14, 5], '#fff', 2.2); c.restore(); }
    if (s === 1) { const q = (t * 0.8) % 1; c.globalAlpha = 1 - q; blob(c, 25, -8 + q * 14, 3.4, 4.6, '#8fdcff', 2.2); c.globalAlpha = 1; }
    c.restore();
    // The phone: a live chart that rises or crashes with mood and bursts out of its screen.
    c.save(); c.translate(hx - 7, hy - 12); c.rotate(-0.1); rr(c, -18, -25, 36, 50, 7, '#f4f6ff', 4); rr(c, -13.5, -20, 27, 39, 3, '#1d1233', 2.5);
    for (let i = 0; i < 5; i++) { const w = sin(t * 2.3 + i * 2.1), y = -tr * (i - 2) * 5 + w * 4, up = tr > 0.4 ? i !== 2 : tr < -0.4 ? i === 1 : w > 0, h = 5 + abs(sin(t * 1.7 + i * 1.3)) * 5; c.fillStyle = up ? GOOD : BAD; c.fillRect(-10.6 + i * 5.4, y - h * 1.1, 1.4, h * 2.2); c.fillRect(-12 + i * 5.4, y - h * 0.7, 4.2, h * 1.4); }
    const ex = s === 1 ? 6 : 9, ey = s === 1 ? sin(t * 3) * 7 : -tr * 33, col = s === 0 ? GOOD : s === 1 ? WARN : BAD, P = [-12, tr * 13, -5, tr * 3, 1, tr * 8, ex, ey]; line(c, P, OUT, 8.5); line(c, P, col, 4.4);
    c.translate(ex, ey); c.rotate(s === 1 ? 1.57 : s === 0 ? 0.25 : Math.PI - 0.25); poly(c, [[-8, 3], [0, -11], [8, 3]], col, 3); c.restore();
    blob(c, hx + 8, hy + 2, 5.5, 6.5, sk, 3); fume(c, f, -80, 26, 22);
  });

  // ---------------------------------------------------------------- 2. The recipe blogger: ring-light halo, laptop, endless scroll
  function scrollPath(c, w) { c.beginPath(); c.moveTo(-14, -38); c.bezierCurveTo(-34, -66 - w, -56, -54 + w, -45, -32); c.bezierCurveTo(-38, -18, -22, -20, -30, -8); c.quadraticCurveTo(-42, 3, -68, -4 + w * 0.5); }
  cust('blogger', 30, (c, f) => {
    const sk = skin('#ffd9c2', f), t = f.t, s = f.stage, hair = '#b8502c', w = sin(t * (s === 2 ? 14 : 2.4)) * (s === 2 ? 5 : 3);
    c.beginPath(); c.arc(0, -82, 37, 0, TAU); c.lineWidth = 14; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 7.5; c.strokeStyle = s === 0 ? '#fff3b0' : s === 1 ? '#ffe07a' : sin(t * 31) > 0 ? '#ff7a6a' : '#8a6a86'; c.stroke(); c.lineCap = 'butt'; c.setLineDash([4, 7.6]); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]); // ring light: LEDs + stand
    line(c, [33, -60, 36, -3], OUT, 8); line(c, [33, -60, 36, -3], '#8d84a8', 3.2); line(c, [27, 0, 36, -8, 46, 0], OUT, 5);
    c.lineCap = 'butt'; c.lineJoin = 'round'; scrollPath(c, w); c.lineWidth = 27; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 20; c.strokeStyle = CREAM; c.stroke(); // ribbon; the dashes below are its "text"
    c.setLineDash([2.6, 4.4, 2.6, 4.4, 2.6, 9]); c.lineDashOffset = -t * (s === 0 ? 26 : s === 1 ? 6 : 70); c.lineWidth = 13; c.strokeStyle = s === 2 ? BAD : '#8f7fa8'; c.stroke(); c.setLineDash([]); line(c, [-68, -17 + w * 0.5, -64, -12 + w * 0.5, -69, -8 + w * 0.5, -65, -3 + w * 0.5, -69, 2 + w * 0.5, -67, 8 + w * 0.5], OUT, 3.6); // torn end
    feet(c, f, 10, '#7a3f5c'); body(c, 20, 24, -10, -54, '#f2a63b'); poly(c, [[-9, -54], [9, -54], [6, -12], [-6, -12]], '#fff', 2.6);
    c.save(); c.translate(0, -80); blob(c, 0, -27, 13, 11, hair, 4); soft(c, [[-27, 22], [-34, 0], [-24, -22], [0, -28], [24, -22], [34, 0], [27, 22], [0, 26]], hair, 4); blob(c, 0, 3, 23, 21, sk, 4); soft(c, [[-24, -2], [-22, -17], [0, -23], [22, -17], [24, -2], [10, -11], [-4, -8]], hair, 3.5); band(c, 23, -15, 4.5, '#3fc7b8', 5);
    blush(c, f, 16, 10); eyes(c, f, { dx: 9.5, r: 6.6, skin: sk, iris: '#3f9a5a', brow: '#8a3517', by: -11 }); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) dot(c, d * (12 + i * 4), 10 - i * 2, 1.2, '#d98a66'); nose(c, 7, sk, 3); mouth(c, f, 0, 13.5, 7.5, { cheek: sk }); c.restore();
    const ty = (d) => (s === 0 ? sin(t * 22 + d * 1.6) * 2.5 : s === 1 && d > 0 ? max(0, sin(t * 12)) * -4 : 0);
    for (const d of [-1, 1]) arm(c, d * 20, -47, d * 33, -36, d * (s === 2 ? 30 : 20), (s === 2 ? -52 + sin(t * 26 + d) * 5 : -25) + ty(d), 7.5, '#f2a63b', sk);
    c.save(); c.translate(0, s === 2 ? -28 + sin(t * 30) * 2 : -27); rr(c, -23, 8, 46, 7, 3, '#cfd3e6', 3.2); rr(c, -20, -15, 40, 25, 4, s === 2 ? '#ff8f9a' : '#8fe3dc', 3.8); shine(c, -12, -10, 5, 2, -0.1, 0.8);
    c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-14, -5, -6, -13, 0, -6); c.bezierCurveTo(6, -13, 14, -5, 0, 4); c.closePath(); ink(c, '#ff4f7e', 2.4); c.restore();
    fume(c, f, -80, 30, 26);
  });

  // ---------------------------------------------------------------- 3. The Purist: mortarboard with a whisk tassel, and The Rulebook
  cust('purist', 28, (c, f) => {
    const t = f.t, s = f.stage, sk = s === 1 ? '#e9e3ee' : skin('#f6cdb4', f, 0.65), tw = '#8a4a3a', w = '#f0edf8';
    feet(c, f, 9, '#3a2440'); body(c, 18, 21, -10, -55, tw); poly(c, [[-8, -55], [8, -55], [0, -30]], '#fff', 2.6); for (const d of [-1, 1]) poly(c, [[0, -50], [d * 10, -55], [d * 10, -44]], '#2fb59a', 2.8); dot(c, 0, -22, 2.4, WARN); dot(c, 0, -14, 2.4, WARN);
    if (s === 0) { const y = -54 + sin(t * 4) * 3; arm(c, 18, -47, 38, -36, 39, y, 8, tw, sk); limb(c, 39, y - 4, 39, y - 8, 39, y - 13, 4, sk, 5); blob(c, 39, y, 5, 5, sk, 0); }
    else if (s === 1) arm(c, 18, -47, 37, -50, 25, -68, 8, tw, sk);
    c.save(); c.translate(0, -78); const st = s === 2 ? 1.35 : s === 1 ? 1.15 : 1;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = d > 0 ? -0.55 + i * 0.55 : Math.PI + 0.55 - i * 0.55; c.save(); c.translate(d * 19, 0); c.rotate(a + sin(t * 4 + i) * 0.05); poly(c, [[-4, -7], [21 * st, 0], [-4, 7]], w, 3.5); c.restore(); }
    c.beginPath(); c.moveTo(-21, -14); c.bezierCurveTo(-24, 10, -15, 27, 0, 28); c.bezierCurveTo(15, 27, 24, 10, 21, -14); c.closePath(); ink(c, sk, 4);
    if (s === 1) { c.save(); c.clip(); c.fillStyle = '#8c9be0'; c.globalAlpha = 0.6; c.fillRect(-24, -16, 48, 12); c.globalAlpha = 1; for (let i = 0; i < 5; i++) line(c, [8 + i * 3.4, -14, 8 + i * 3.4, -3 + (i % 2) * 4], '#5a68b8', 1.8); c.restore(); }
    if (s === 1) { for (const d of [-1, 1]) { blob(c, d * 9, 1, 8, 9, '#fff', 3); dot(c, d * 9 + sin(t * 23) * 0.8, 1, 2.4, OUT); line(c, [d * 4, -13, d * 15, -9], '#b9b2d0', 5); } }
    else { eyes(c, f, { dx: 9, r: 6, skin: sk, brow: '#b9b2d0', bw: 5.5, by: -10 }); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 9.5, 0.5, 9, 0, TAU); c.lineWidth = 2.8; c.strokeStyle = '#e8a51a'; c.stroke(); } }
    blob(c, 0, 8, 4.4, 3.8, mix(sk, FLUSH, 0.35), 2.4);
    if (s > 0 && f.eat < 0.05) { const j = s === 2 ? sin(t * 32) * 1.4 : 0; blob(c, j, 19, 7 + s * 2, 5 + s * 3, '#8e2338', 3.2); blob(c, j, 22 + s, 5, 3, '#ff7288', 0); } else mouth(c, f, 0, 17, 7, { cheek: sk });
    const hop = s === 2 ? -7 + sin(t * 30) * 2 : 0; c.translate(0, hop); rr(c, -17, -24, 34, 12, 4, '#3b2f78', 3.8); poly(c, [[-35, -27], [0, -38], [35, -27], [0, -16]], '#4d3ea0', 4); line(c, [-22, -27, 0, -33.5], '#8f82e0', 3);
    c.save(); c.translate(34, -27); c.rotate(sin(t * 3.2) * 0.22 - (s === 2 ? 0.5 : 0)); line(c, [0, 0, 0, 9], OUT, 5.5); line(c, [0, 0, 0, 9], WARN, 2.6); blob(c, 0, 17, 5.5, 8.5, '#dfe6f2', 2.6); line(c, [0, 10, 0, 25], OUT, 1.8); c.restore(); c.restore();
    // The Rulebook: clutched, opened to the relevant clause, then brandished
    if (s === 2) { const k = sin(t * 13) * 4; for (const d of [-1, 1]) limb(c, d * 18, -47, d * 40, -44, d * 22 - 20, -26 + k, 8, tw); c.save(); c.translate(-20, -32 + k); c.rotate(-0.12 + sin(t * 13) * 0.08); book(c, 'NO', BAD); c.restore(); blob(c, -41, -28 + k, 6, 6, sk, 3); blob(c, 3, -26 + k, 6, 6, sk, 3); }
    else if (s === 1) { c.save(); c.translate(-12, -30); c.rotate(-0.06); poly(c, [[-26, -17], [0, -12], [26, -17], [26, 15], [0, 20], [-26, 15]], '#c9304a', 4); poly(c, [[-22, -19], [0, -14], [22, -19], [22, 11], [0, 16], [-22, 11]], CREAM, 2.8); line(c, [0, -13, 0, 15], OUT, 2.6); for (let i = 0; i < 3; i++) { line(c, [-17, -10 + i * 7, -5, -7.5 + i * 7], '#a597b8', 2.6); line(c, [5, -7.5 + i * 7, 17, -10 + i * 7], i === 1 ? BAD : '#a597b8', 2.6); } c.restore(); limb(c, -18, -47, -42, -40, -37, -24, 8, tw); blob(c, -37, -23, 6, 6, sk, 3); }
    else { limb(c, -18, -47, -42, -40, -38, -22, 8, tw); c.save(); c.translate(-22, -32); c.rotate(-0.1); book(c, '§', '#c9304a'); c.restore(); blob(c, -39, -25, 6, 6, sk, 3); }
    fume(c, f, -78, 34, 26);
  });
  function book(c, mark, col) { rr(c, -15, -19, 35, 42, 4, CREAM, 3.8); rr(c, -18, -22, 34, 42, 4, col, 4); line(c, [-12, -19, -12, 17], shade(col, -0.3), 3); text(c, mark, 2.5, -1, mark.length > 1 ? 17 : 29, '#ffe9a0', 'Georgia, serif'); }

  // ---------------------------------------------------------------- 4. Per-My-Last-Order Pam
  function note(c, x, y, r, col, mark, k) { c.save(); c.translate(x, y); c.rotate(r); if (k) c.scale(k, k); poly(c, [[-9, -9], [9, -9], [9, 5], [5, 9], [-9, 9]], col, 2.8); poly(c, [[9, 5], [5, 9], [4, 4]], shade(col, -0.25), 0); if (mark === ':)') { dot(c, -3, -3, 1.5, OUT); dot(c, 3, -3, 1.5, OUT); curve(c, -4.5, 1, 0, 6, 4.5, 1, OUT, 2); } else if (mark) text(c, mark, 0, 0.5, 13, OUT); else { line(c, [-5, -4, 5, -4], OUT, 1.8); line(c, [-5, 1, 3, 1], OUT, 1.8); } c.restore(); }
  const PINK = '#ff9ad0', YEL = '#ffe34d', BLU = '#8fe0ff';
  cust('pam', 27, (c, f) => {
    const sk = skin('#b87448', f, 0.5), t = f.t, s = f.stage, bl = '#3f8f8a', hair = '#33203a';
    feet(c, f, 9, '#33203a'); rr(c, -15, -25, 30, 16, 5, '#57406a', 3.5); body(c, 19, 22, -18, -55, bl); poly(c, [[-9, -55], [9, -55], [0, -28]], '#fff', 2.6); for (const d of [-1, 1]) poly(c, [[d * 7, -56], [d * 17, -54], [d * 2, -26]], shade(bl, 0.25), 2.8);
    line(c, [-9, -54, 1, -32, 10, -54], '#ff5a3d', 4); rr(c, -7, -34, 16, 19, 3, '#fff', 3); blob(c, 1, -28, 3.6, 3.6, sk, 0); c.fillStyle = '#ff5a3d'; c.fillRect(-4, -22, 10, 3.5);
    if (s === 0) arm(c, 19, -47, 38, -36, 40, -54 + sin(t * 8) * 4, 7.5, bl, sk); else if (s === 1) arm(c, 19, -47, 37, -36, 18, -30, 7.5, bl, sk); else arm(c, 19, -47, 40, -38, 41, -57 + sin(t * 26) * 5, 7.5, bl, sk);
    c.save(); c.translate(0, -80); c.beginPath(); c.moveTo(-30, 20); c.bezierCurveTo(-42, -40, 42, -40, 30, 20); c.quadraticCurveTo(20, 26, 12, 18); c.lineTo(-12, 18); c.quadraticCurveTo(-20, 26, -30, 20); c.closePath(); ink(c, hair, 4); blob(c, 0, 2, 22.5, 22, sk, 4); soft(c, [[-25, 0], [-24, -20], [0, -27], [24, -20], [25, 0], [16, -9], [0, -7], [-14, -10]], hair, 3.5); curve(c, -17, -17, -6, -24, 6, -23, '#7a5a90', 3.6);
    blush(c, f, 15, 10); eyes(c, f, { dx: 9.5, r: 6.5, skin: sk, brow: hair, by: -11 }); for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 10 - 9, -8, 18, 16, 6); c.lineWidth = 3; c.strokeStyle = YEL; c.stroke(); } nose(c, 8, sk, 3);
    if (s === 0 || f.eat > 0.05) mouth(c, f, 0, 14, 7.5, { cheek: sk }); else { rr(c, -10 - s, 11.5, 20 + s * 2, 7 + s, 3.5, '#fff', 3); for (let i = -1; i <= 1; i++) line(c, [i * 5.5, 12, i * 5.5, 18 + s], OUT, 1.7); } // the very professional smile
    c.restore();
    const my = s === 0 ? -52 : s === 1 ? -38 : -56 + sin(t * 28) * 4; limb(c, -19, -47, -34, -38, -35, my, 7.5, bl); c.save(); c.translate(-39, my - 5); c.rotate(s === 2 ? -0.35 + sin(t * 28) * 0.15 : 0);
    c.beginPath(); c.arc(-12, 1, 7, 0, TAU); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); rr(c, -12, -12, 24, 25, 5, '#fff', 3.8); blob(c, 0, -11, 10, 3.4, '#6b3a2a', 2.6); if (s === 0) curve(c, -5, 3, 0, 9, 5, 3, '#ff5a3d', 3.2); else line(c, [-5, 4, 5, 4], s === 2 ? BAD : '#ff5a3d', 3.4); for (const x of [-4.5, 4.5]) dot(c, x, -2, 1.7, OUT);
    if (s === 2) for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; blob(c, -8 + i * 6 + (i - 1.5) * q * 9, -16 - q * 24 * (1.5 - q), 3.6 * (1.1 - q * 0.6), 4 * (1.1 - q * 0.6), '#8a4a2e', 2); } else puffs(c, 0, -17, t, 3, 4, '#fff'); c.restore(); blob(c, -30, my, 6, 6, sk, 3);
    if (s === 0) note(c, 14, -44, 0.12, YEL, ':)'); else { note(c, 15, -45, 0.12, YEL, '?'); note(c, -13, -101, -0.2, PINK, s === 2 ? '!' : ''); note(c, 14, -17, -0.1, BLU, s === 2 ? '!' : ''); }
    if (s === 2) { note(c, 17, -105, 0.3, YEL, '!!', 1.1); note(c, -15, -18, 0.25, YEL, '!'); for (let i = 0; i < 2; i++) { const q = (t * 0.9 + i / 2) % 1; c.globalAlpha = 1 - q * q; note(c, (i ? 1 : -1) * (30 + q * 24), -84 - q * 18 + q * q * 40, q * 5, i ? PINK : BLU, '!', 0.9); } c.globalAlpha = 1; }
    if (s === 2) fume(c, f, -78, 31, 2);
  });

  // ---------------------------------------------------------------- 5. Well-Done Wendell: charcoal, embers, a smoking straw hat
  cust('wendell', 32, (c, f) => {
    const sk = skin('#e8a07c', f), t = f.t, s = f.stage, ap = '#4a4258', sh = '#e0662c', bd = '#6a4632', glow = 0.5 + 0.5 * sin(t * 4);
    feet(c, f, 13, '#3a2d45', 12); rr(c, -21, -22, 42, 14, 5, '#4a66a0', 3.5); body(c, 26, 29, -17, -57, sh); for (const y of [-48, -36]) { line(c, [-26, y, -18, y], '#ffb27a', 3); line(c, [18, y, 26, y], '#ffb27a', 3); }
    poly(c, [[-15, -56], [15, -56], [21, -15], [13, -11], [6, -16], [-1, -10], [-9, -15], [-16, -10], [-21, -15]], ap, 3.6); line(c, [-16, -11, -9, -16, -1, -11, 6, -17, 13, -12, 20, -16], mix('#ff5a1f', '#ffd23e', glow), 2.4); flame(c, 0, -22, 7, 18, sin(t * 5) * 2, '#ff8a2a'); flame(c, 0, -22, 3.5, 9, 0, '#ffe14d');
    if (s === 0) arm(c, 26, -48, 42, -40, 38, -64 + sin(t * 7) * 4, 9.5, sh, sk); else if (s === 1) arm(c, 26, -48, 44, -36, 22, -30, 9.5, sh, sk); else arm(c, 26, -48, 45, -44, 39, -66 + sin(t * 26) * 5, 9.5, sh, sk);
    c.save(); c.translate(0, -78); ears(c, 24, 1, sk); blob(c, 0, 0, 25, 22, sk, 4); soft(c, [[-26, 0], [-13, 8], [0, 5], [13, 8], [26, 0], [27, 20], [16, 24], [12, 35], [3, 27], [-4, 36], [-11, 26], [-19, 28], [-27, 18]], bd, 4);
    for (const [x, y] of [[12, 31], [-4, 32], [-19, 24]]) dot(c, x, y, 2.6, mix('#ff5a1f', '#ffe14d', glow)); // singed tips still glowing
    c.globalAlpha = 0.35; blob(c, -16, 4, 6, 4, OUT, 0); blob(c, 14, -8, 5, 3.4, OUT, 0); c.globalAlpha = 1;
    eyes(c, f, { dx: 10, r: 6.4, skin: sk, brow: '#3a2420', bw: 5.5, by: -9 }); blob(c, 0, 7, 5.4, 4.4, mix(sk, FLUSH, 0.4), 2.6); mouth(c, f, 0, 15.5, 8.5, { cheek: bd });
    soft(c, [[-41, -11], [-32, -19], [-18, -20], [-17, -38], [-8, -40], [-3, -33], [3, -41], [9, -35], [17, -38], [18, -20], [32, -19], [41, -11], [20, -10], [0, -14], [-20, -10]], '#f0c463', 4); poly(c, [[-15, -33], [-8, -38], [-3, -31], [3, -39], [9, -33], [15, -36], [12, -27], [5, -30], [-2, -25], [-9, -30]], '#4a2d2a', 0); line(c, [-18, -20, 0, -23, 18, -20], '#c9304a', 5); poly(c, [[30, -18], [42, -12], [33, -11]], '#4a2d2a', 0);
    if (s === 2) { fire(c, -1, -33, 13, 25, t, 1); fire(c, -20, 27, 6, 14, t, 3); fire(c, 17, 27, 6, 14, t, 5); } else puffs(c, 0, -36, t, s ? 2 : 3, 6, '#8d8499'); c.restore();
    // Charcoal chop on the bone: smoulders, cools, then ignites
    const hx = -37, hy = s === 1 ? -26 : -46 + (s === 2 ? sin(t * 26) * 4 : 0), a = s === 1 ? -0.5 : -0.12; limb(c, -26, -48, -42, -34, hx, hy, 9.5, sh); c.save(); c.translate(hx, hy); c.rotate(a); for (const d of [-1, 1]) blob(c, d * 4.5, 15, 5.5, 5.5, '#fff0d8', 3.4); line(c, [0, 13, 0, -22], OUT, 13); line(c, [0, 14, 0, -22], '#fff0d8', 6.5); if (s === 2) fire(c, -1, -40, 16, 38, t, 2); soft(c, [[-9, -9], [-23, -26], [-22, -50], [0, -58], [22, -50], [23, -26], [9, -9]], '#4a3d4c', 4);
    const em = s === 1 ? '#8a5a50' : mix('#ff3a1f', '#ff9a2a', glow); for (const d of [-9, 0, 9]) line(c, [d - 4, -25 - d * 0.2, d + 4, -43 - d * 0.2], em, 3.6); /* grill marks still glowing */ shine(c, -14, -44, 4, 2, -0.6, 0.5); if (s === 0) puffs(c, 0, -56, t + 0.4, 3, 5, '#b5adc0'); c.restore(); blob(c, hx, hy, 7, 7, sk, 3);
    fume(c, f, -80, 36, 30);
  });

  // ---------------------------------------------------------------- 6. Rare Rita: red velvet, a wave of hair, a handbag that moos
  cust('rita', 26, (c, f) => {
    const sk = skin('#d99a6c', f, 0.55), t = f.t, s = f.stage, rd = '#d81e4a', hair = '#4a1f3f', moo = s === 2 ? abs(sin(t * 12)) : s === 0 ? max(0, sin(t * 1.5) * 4 - 3) : 0;
    feet(c, f, 7, '#ffd23e', 8); c.beginPath(); c.moveTo(-25, -8); c.quadraticCurveTo(-12, -20, -12, -32); c.quadraticCurveTo(-20, -44, -17, -55); c.lineTo(17, -55); c.quadraticCurveTo(20, -44, 12, -32); c.quadraticCurveTo(12, -20, 25, -8); c.quadraticCurveTo(0, -3, -25, -8); c.closePath(); ink(c, rd, 4); curve(c, 9, -28, 10, -18, 17, -11, '#ff6f8f', 3.6); line(c, [-11, -32, 11, -32], WARN, 4);
    if (s === 0) arm(c, 16, -48, 33, -46, 28, -66 + sin(t * 5) * 3, 6.5, sk, sk); else if (s === 1) arm(c, 16, -48, 37, -42, 13, -31, 6.5, sk, sk); else arm(c, 16, -48, 38, -46, 31, -67 + sin(t * 26) * 5, 6.5, sk, sk);
    c.save(); c.translate(0, -80); const b = sin(t * 2.5) * 2; soft(c, [[-22, -16], [-4, -34], [20, -33], [34, -14], [29, 4], [37 + b, 18], [30 + b, 36], [17, 30], [0, 18], [-22, 18], [-28, 0]], hair, 4); for (const [x, y, q] of [[29, -10, 12], [34, 7, 12], [33 + b, 24, 11]]) { blob(c, x, y, q, q, hair, 4); curve(c, x - 4, y + 5, x + 7, y + 5, x + 5, y - 5, '#a04a80', 3.2); }
    c.beginPath(); c.moveTo(-21, -10); c.bezierCurveTo(-24, 12, -11, 26, 0, 26); c.bezierCurveTo(11, 26, 24, 12, 21, -10); c.bezierCurveTo(16, -25, -16, -25, -21, -10); c.closePath(); ink(c, sk, 4); soft(c, [[-27, 6], [-30, -14], [-16, -33], [8, -38], [28, -26], [29, -6], [22, 2], [16, -12], [-4, -18], [-19, -8]], hair, 4); curve(c, -18, -19, -4, -33, 15, -28, '#a04a80', 4); curve(c, -3, -24, 10, -24, 21, -14, '#a04a80', 3.2);
    blush(c, f, 15, 10); eyes(c, f, { dx: 9, r: 6.4, skin: sk, iris: '#2fae7a', brow: hair, bw: 3.6, by: -10 }); for (const d of [-1, 1]) line(c, [d * 14, -3, d * 20, -8], OUT, 3.4); nose(c, 7, sk, 2.4); dot(c, 14.5, 9, 1.8, OUT);
    if (f.eat > 0.05 || s === 2) mouth(c, f, 0, 14, 7.5, { cheek: sk }); else if (s === 0) { c.beginPath(); c.moveTo(-10, 11); c.quadraticCurveTo(0, 15, 10, 11); c.quadraticCurveTo(8, 23, 0, 23); c.quadraticCurveTo(-8, 23, -10, 11); c.closePath(); ink(c, '#f01848', 2.6); c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(0, 16.5, 6, 14); c.quadraticCurveTo(4, 19, 0, 19); c.quadraticCurveTo(-4, 19, -6, 14); c.fillStyle = '#fff'; c.fill(); } else { blob(c, 2, 15, 5, 3.6, '#f01848', 2.8); line(c, [-2, 15, 6, 15], OUT, 2); }
    blob(c, -22, 15, 3.6, 5, WARN, 2.6); for (let i = 0; i < 5; i++) blob(c, -18 + cos(i * 1.257) * 6, -24 + sin(i * 1.257) * 6, 5, 5, '#ff4f7e', 2.6); dot(c, -18, -24, 3.4, WARN); c.restore();
    // fur stole
    for (let i = 0; i < 6; i++) { const x = -20 + i * 8; blob(c, x, -51 + (2.5 - abs(i - 2.5)) * 2.4, 7.5, 7, '#ffc2dd', 3.2); } for (let i = 0; i < 6; i++) blob(c, -20 + i * 8, -52 + (2.5 - abs(i - 2.5)) * 2.4, 5.5, 5, '#ffe0ee', 0);
    // the handbag. Nothing to see here.
    const sw = s === 2 ? sin(t * 22) * 0.16 : sin(t * 2.4) * 0.07; limb(c, -16, -48, -28, -42, -34, -52, 6.5, sk); c.save(); c.translate(-34, -51); // held high: the pass hides everything below y = -14
    c.rotate(sw); c.scale(1, 1 + moo * 0.06); c.beginPath(); c.arc(0, 8, 10, Math.PI, 0); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = WARN; c.stroke();
    for (const d of [-1, 1]) { poly(c, [[d * 9, 9], [d * 13, 1], [d * 16, 10]], '#fff0c8', 2.6); blob(c, d * 21, 14, 6.5, 4, '#fff', 3, d * 0.35); } rr(c, -18, 7, 36, 29, 9, '#fff', 4); c.save(); c.beginPath(); c.roundRect(-16.5, 8.5, 33, 26, 8); c.clip(); blob(c, 12, 12, 10, 8, '#3a2440', 0); blob(c, -17, 22, 6, 7, '#3a2440', 0); c.restore();
    for (const d of [-1, 1]) { const look = s === 1 ? sin(t * 1.6) * 1.6 : 0; blob(c, d * 7.5, 16, 4.2, 4.6, '#fff', 2.2); dot(c, d * 7.5 + look, 16.4, 2.2, OUT); } rr(c, -13, 22, 26, 13 + moo * 5, 6.5, '#ffa8bf', 3); dot(c, -6, 26, 1.7, OUT); dot(c, 6, 26, 1.7, OUT); if (moo > 0.15) blob(c, 0, 33 + moo, 5, 3.4 * moo + 1, '#8e2338', 2.2); else line(c, [-4, 31, 4, 31], OUT, 2); c.restore(); blob(c, -34, -53, 5.4, 5.4, sk, 3);
    if (moo > 0.35 && s !== 1) { c.save(); c.translate(-50, -68); c.rotate(-0.2); c.font = '900 15px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = OUT; c.strokeText('MOO', 0, 0); c.fillStyle = '#fff'; c.fillText('MOO', 0, 0); c.restore(); }
    fume(c, f, -80, 30, 24);
  });

  // ---------------------------------------------------------------- 7. Gains Gary: the arms arrive first
  cust('gary', 30, (c, f) => {
    const sk = skin('#8a5230', f, 0.5), hi = shade(sk, 0.22), t = f.t, s = f.stage, pump = s === 0 ? sin(t * 5) : 0;
    for (const d of [-1, 1]) { const tap = s === 1 && d > 0 ? max(0, sin(t * 12)) * 4 : 0; line(c, [d * 5, -22, d * 7, -7 - tap], OUT, 8.5); line(c, [d * 5, -22, d * 7, -7 - tap], sk, 4); blob(c, d * 9, -4 - tap, 7, 4.6, '#fff', 3.2); } rr(c, -12, -32, 24, 13, 5, '#3a2d8a', 3.5); line(c, [0, -24, 0, -20], OUT, 2.6);
    const A1 = (d, hx, hy, ex, ey, w) => { limb(c, d * 24, -66, d * ex, ey, d * hx, hy, w, sk, 8); blob(c, d * hx, hy, w * 0.46, w * 0.46, sk, 3.5); };
    const big = s === 2 ? 25 : s === 1 ? 13 : 22 + pump; // gains visibly leave the building when he waits
    const ly = s === 0 ? -90 + pump * 4 : s === 1 ? -32 : -94 + sin(t * 24) * 5;
    if (s === 1) { A1(1, 32, -26, 48, -50, big); A1(-1, 34, ly, 48, -52, big); } else { A1(1, 43, ly, 66, -56, big); A1(-1, 43, ly, 66, -56, big); for (const d of [-1, 1]) { blob(c, d * 45, -69, big * 0.62 + pump * 1.5, big * 0.6 + pump * 1.5, sk, 0); curve(c, d * 45 - 9, -78 - pump, d * 45, -84 - pump, d * 45 + 9, -78 - pump, hi, 4); if (s === 2) line(c, [d * 40, -64, d * 46, -69, d * 44, -74, d * 51, -79], BAD, 2.6); } }
    soft(c, [[-34, -68], [-16, -77], [16, -77], [34, -68], [30, -48], [14, -27], [-14, -27], [-30, -48]], sk, 4); soft(c, [[-15, -76], [-11, -62], [11, -62], [15, -76], [22, -70], [24, -46], [13, -26], [-13, -26], [-24, -46], [-22, -70]], '#ff7a1f', 3.6); if (s === 2) poly(c, [[10, -60], [15, -50], [9, -48], [14, -38], [4, -46], [8, -51]], sk, 2.4);
    c.save(); c.translate(0, -45); rr(c, -11, -2.5, 22, 5, 2, '#fff', 2.4); for (const d of [-1, 1]) rr(c, d * 12 - 3.5, -7.5, 7, 15, 2.5, '#fff', 2.6); c.restore();
    c.save(); c.translate(0, -89); ears(c, 17, 2, sk); rr(c, -17, -17, 34, 36, 14, sk, 4); soft(c, [[-18, -8], [-16, -20], [0, -24], [16, -20], [18, -8], [0, -13]], '#2b1a2e', 3.5); band(c, 17, -8, 2.5, '#36e0c8', 4.5); blush(c, f, 12, 7);
    c.save(); c.translate(0, -1); eyes(c, f, { dx: 7, r: 4.8, skin: sk, brow: '#2b1a2e', by: -6, bw: 4 }); c.restore(); nose(c, 4.5, sk, 2.6); mouth(c, f, 0, 9, s === 0 ? 10 : 8, { cheek: sk }); c.restore();
    // shaker bottle
    c.save(); c.translate(s === 1 ? -36 : -45, ly + (s === 1 ? 6 : -10)); c.rotate(s === 0 ? sin(t * 16) * 0.22 : s === 2 ? sin(t * 34) * 0.12 - 0.1 : -0.5); poly(c, [[-9, 12], [-11, -10], [11, -10], [9, 12]], '#f6f3ff', 3.6); poly(c, [[-9, s === 1 ? 4 : -2], [9.5, s === 1 ? 4 : -2], [8, 10], [-8, 10]], '#ff9ad0', 0); rr(c, -12.5, -17, 25, 8, 3, '#36e0c8', 3.4); rr(c, 1, -23, 8, 7, 2.5, '#36e0c8', 3); if (s === 2) for (let i = 0; i < 4; i++) { const q = (t * 1.7 + i / 4) % 1; blob(c, 5 + (i - 1.5) * q * 14, -22 - q * 22 * (1.5 - q), 4 * (1 - q * 0.5), 4 * (1 - q * 0.5), '#ff9ad0', 2); } c.restore(); if (s !== 1) blob(c, -42, ly + 1, 8, 7, sk, 3);
    fume(c, f, -90, 20, 17);
  });

  // ---------------------------------------------------------------- 8. Any% Annie: she is on the clock, the clock is on her
  cust('annie', 25, (c, f) => {
    const sk = skin('#ffdcb8', f), t = f.t, s = f.stage, hair = '#2fb8f0', hd = '#6a3fe0', col = s === 0 ? '#4dff9a' : s === 1 ? '#ffd93e' : '#ff4a5c', r = t * (s === 1 ? 13 : 21), jx = sin(t * 37) * 1.1, jy = -abs(sin(r)) * 2.5;
    if (s !== 1) { c.globalAlpha = 0.6; for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i * 0.31) % 1; line(c, [-28 - q * 16, -20 - i * 17, -42 - q * 16, -20 - i * 17], '#fff', 4); } c.globalAlpha = 1; }
    c.translate(jx, jy); for (const d of [-1, 1]) { const u = max(0, sin(r + (d > 0 ? Math.PI : 0))) * (s === 1 ? 5 : 11); limb(c, d * 7, -24, d * 10, -15 - u, d * 9, -8 - u, 7, '#2b2250', 5); blob(c, d * 10 + 1, -5 - u, 9.5, 5.6, '#ff4fa0', 3.4); line(c, [d * 10 - 4, -3 - u, d * 10 + 7, -3 - u], '#fff', 2.4); }
    body(c, 17, 19, -20, -53, hd); line(c, [-4, -50, -5, -42], '#fff', 2.6); line(c, [4, -50, 5, -42], '#fff', 2.6); poly(c, [[3, -42], [-8, -30], [-1, -30], [-4, -21], [8, -33], [1, -33]], col, 2.6);
    if (s === 1) { arm(c, 16, -45, 34, -36, 4, -35, 7, hd, sk); rr(c, 8, -40, 8, 9, 2, '#fff', 2.6); arm(c, -16, -45, -33, -32, -14, -28, 7, hd, sk); } else for (const d of [-1, 1]) { const k = sin(r + (d > 0 ? 0 : Math.PI)); arm(c, d * 16, -45, d * 32, -38, d * 28, -46 - k * 11, 7, hd, sk); }
    c.save(); c.translate(0, -74); for (const d of [-1, 1]) { const w = sin(t * 9 + d) * 5; soft(c, [[d * 18, -10], [d * 34, -20 + w], [d * 45, -6 + w], [d * 38, 14 + w], [d * 33, 2], [d * 20, 4]], hair, 4); } blob(c, 0, 0, 24, 22, sk, 4); soft(c, [[-25, 2], [-25, -18], [0, -27], [25, -18], [25, 2], [17, -8], [9, -3], [2, -10], [-7, -3], [-15, -9]], hair, 3.6); blush(c, f, 16, 9);
    eyes(c, f, { dx: 10, r: 7, skin: sk, iris: hd, brow: '#1a6f9a', by: -11 }); nose(c, 7, sk, 2.4); mouth(c, f, 0, 13, 7.5, { cheek: sk }); band(c, 24, -13, 4.5, '#ff4fa0', 4.5);
    // split timer
    c.translate(0, -36 + (s === 2 ? sin(t * 41) * 1.6 : 0)); line(c, [-12, 10, -12, 16], OUT, 6); line(c, [12, 10, 12, 16], OUT, 6); rr(c, -33, -13, 66, 25, 6, '#f4f6ff', 4); rr(c, -28, -8.5, 56, 16.5, 3, '#1d1233', 2.4);
    const cs = Math.floor(t * 100), str = s === 2 && sin(t * 14) > 0.2 ? 'RESET' : Math.floor(cs / 100) % 60 + '.' + String(cs % 100).padStart(2, '0'); text(c, str, 0, 0.8, 18, col, '"Courier New", monospace'); c.restore();
    fume(c, f, -66, 34, 39);
  });

  // ---------------------------------------------------------------- 9. Totally Fine Fred: the smile does not change. Everything else does.
  cust('fred', 27, (c, f) => {
    const sk = '#f2bd92', t = f.t, s = f.stage, sw = '#ffd02e', bad = clamp((0.62 - f.m) / 0.5, 0, 1), hair = '#7a4a2a';
    feet(c, f, 10, '#8a5a3a'); rr(c, -16, -22, 32, 14, 5, '#4a78c8', 3.5); line(c, [0, -16, 0, -8], OUT, 3); body(c, 22, 24, -17, -54, sw); c.save(); c.clip(); c.lineWidth = 5; c.lineJoin = 'miter'; for (const [y, col] of [[-44, '#ff5a8a'], [-34, '#2fb59a'], [-24, '#ff5a8a']]) { c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(-30 + i * 6, y + (i % 2 ? 5 : 0)); c.strokeStyle = col; c.stroke(); } if (bad) { c.globalAlpha = bad * 0.8; blob(c, 18, -18, 13, 10, '#4a2d2a', 0); blob(c, -20, -44, 10, 9, '#4a2d2a', 0); c.globalAlpha = 1; } c.restore(); body(c, 22, 24, -17, -54, null);
    arm(c, 21, -47, 37, -36, 17, -27, 8.5, sw, sk); c.save(); c.translate(0, -79); ears(c, 24, 2, sk); blob(c, 0, 1, 24.5, 23, sk, 4); soft(c, [[-26, -2], [-27, -19], [-8, -32], [16, -29], [28, -14], [26, 0], [19, -11], [-8, -15], [-19, -8]], hair, 4); curve(c, -14, -21, 2, -28, 15, -22, '#b87a4a', 3.4);
    c.globalAlpha = 0.5; blob(c, -16, 10, 5, 3.4, '#ff5a6e', 0); blob(c, 16, 10, 5, 3.4, '#ff5a6e', 0); c.globalAlpha = 1; for (const d of [-1, 1]) { curve(c, d * 10 - 6.5, 1, d * 10, -8, d * 10 + 6.5, 1, OUT, 4); line(c, [d * 10 - 5, -9, d * 10 + 5, -9.5], hair, 3.6); } nose(c, 7, sk, 3); curve(c, -11, 12, 0, 22, 11, 12, OUT, 4); // serene, at every mood
    if (bad > 0.05) { c.globalAlpha = bad * 0.7; blob(c, 17, -3, 5, 3.4, '#4a2d2a', 0); blob(c, -12, 17, 4, 2.6, '#4a2d2a', 0); c.globalAlpha = 1; const q = (t * 0.6) % 1; c.globalAlpha = 1 - q; blob(c, -26, -8 + q * 18, 3.6, 4.8, '#8fdcff', 2.2); c.globalAlpha = 1; }
    if (s === 1) { fire(c, 14, -25, 7, 16, t, 1); puffs(c, 15, -42, t, 2, 4.5, '#b5adc0'); } if (s === 2) { fire(c, -15, -18, 9, 24, t, 4); fire(c, 15, -18, 9, 25, t, 6); fire(c, 0, -24, 13, 33, t, 1); } c.restore();
    if (s === 2) { fire(c, 28, -42, 9, 30, t, 2); fire(c, 19, -12, 6, 15, t, 5); fire(c, -18, -11, 5, 12, t, 7); }
    // the daisy has feelings for both of them
    const hx = -30, hy = -44, dr = s === 0 ? 0 : s === 1 ? 1 : 1.25, sway = sin(t * 2.2) * 2; limb(c, -21, -47, -36, -32, hx, hy + 8, 8.5, sw); const fx = hx - 4 - dr * 13 + sway, fy = hy - 30 + dr * 17; curve(c, hx, hy + 18, hx - 1, hy - 30, fx, fy, OUT, 7); curve(c, hx, hy + 18, hx - 1, hy - 30, fx, fy, s === 2 ? '#6a4632' : '#3fae5a', 3.4); blob(c, hx, hy + 9, 6.8, 6.8, sk, 3);
    c.save(); c.translate(fx, fy); if (s === 2) fire(c, 0, 0, 10, 31, t, 8); c.rotate(-dr * 1.1); const pet = s === 2 ? '#8a6a5c' : s === 1 ? '#f0dcc0' : '#fff'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; blob(c, cos(a) * 8, sin(a) * 8, 5.4, 5.4, pet, 2.8); } blob(c, 0, 0, 5.6, 5.6, s === 2 ? '#4a2d2a' : '#ffb81f', 2.4); c.restore();
  });

  // ---------------------------------------------------------------- 10. Inspector Pennywhistle: 50% coat, 30% neck, 100% judgement
  cust('inspector', 22, (c, f) => {
    const sk = skin('#9a6544', f, 0.5), t = f.t, s = f.stage, co = '#5d6f86', hair = '#d8d3e6'; c.scale(0.9, 0.9); // drawn 140 tall, shown ~126: any taller and the order tickets hide the hat
    feet(c, f, 7, '#2b2036', 9); c.beginPath(); c.moveTo(-20, -9); c.lineTo(-13, -44); c.lineTo(-15, -76); c.quadraticCurveTo(0, -84, 15, -76); c.lineTo(13, -44); c.lineTo(20, -9); c.quadraticCurveTo(0, -4, -20, -9); c.closePath(); ink(c, co, 4); line(c, [0, -70, 0, -8], OUT, 2.8); line(c, [-13, -43, 13, -43], OUT, 8); line(c, [-12, -43, 12, -43], '#8a4a3a', 4); for (const y of [-33, -22]) dot(c, 6, y, 2.2, WARN); for (const d of [-1, 1]) poly(c, [[0, -62], [d * 4, -82], [d * 16, -74]], shade(co, 0.25), 3); if (s !== 2) { line(c, [-7, -76, 0, -58, 7, -76], WARN, 2.2); rr(c, -5, -62, 17, 7, 2.5, '#ffd23e', 2.8); blob(c, -4, -56, 6.4, 6.4, '#ffd23e', 2.8); dot(c, -4, -56, 2, OUT); }
    if (s === 2) { const y = -76 + sin(t * 26) * 4; arm(c, 14, -70, 36, -54, 38, y, 7, co, sk); limb(c, 38, y - 4, 38, y - 8, 38, y - 14, 3.6, sk, 5); blob(c, 38, y, 4.4, 4.4, sk, 0); } else arm(c, 14, -70, 33, -52, 13, -44, 7, co, sk);
    limb(c, 0, -80, 0, -86, 0, -88, 8, sk); c.save(); c.translate(0, -106); for (const d of [-1, 1]) blob(c, d * 18, 3, 8, 9, hair, 3.6); blob(c, 0, -2, 21, 17, hair, 4); c.beginPath(); c.moveTo(-16, -12); c.bezierCurveTo(-19, 8, -11, 24, 0, 24); c.bezierCurveTo(11, 24, 19, 8, 16, -12); c.closePath(); ink(c, sk, 4);
    eyes(c, f, { dx: 7.5, r: 5, skin: sk, brow: hair, bw: 4, by: -8 }); // long nose, pursed verdict
    poly(c, [[-2, 2], [3, 2], [9, 12], [-1, 12]], mix(sk, FLUSH, 0.22), 2.8); if (f.eat > 0.05) mouth(c, f, 0, 17.5, 5.5, { cheek: sk }); else if (s === 2) { for (const d of [-1, 1]) blob(c, d * 9, 14, 5.5, 5, sk, 2.6); rr(c, -18, 13, 18, 7, 2.5, '#ffd23e', 3); blob(c, -18, 18, 6.5, 6.5, '#ffd23e', 3); dot(c, -18, 18, 2, OUT); for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1, a = 2.5 + i * 0.45; c.globalAlpha = 1 - q; line(c, [-18 + cos(a) * (10 + q * 8), 16 + sin(a) * (10 + q * 8), -18 + cos(a) * (17 + q * 10), 16 + sin(a) * (17 + q * 10)], '#fff', 3.4); } c.globalAlpha = 1; } // the penny whistle else if (s === 0) curve(c, -6, 16, 1, 21, 7, 15, OUT, 3.4); else line(c, [-5, 18, 4, 18], OUT, 3.4);
    if (s === 2) { const q = abs(sin(t * 5)); curve(c, 12, 26, 22, 24, 23, 13 - q * 8, WARN, 2.4); c.beginPath(); c.arc(24, 5 - q * 8, 7.5, 0, TAU); c.fillStyle = '#e4f8ff'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = WARN; c.stroke(); } else { const r = s === 1 ? 10.5 + sin(t * 2) : 8; c.beginPath(); c.arc(7.5, 0, r, 0, TAU); c.globalAlpha = 0.16; c.fillStyle = '#dff6ff'; c.fill(); c.globalAlpha = 1; c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = WARN; c.stroke(); curve(c, 7.5 + r, 2, 22, 16, 13, 28, WARN, 2); const g = (t * 0.6) % 1; if (g < 0.2) star(c, 13, -6, 4, 8, 2, t * 3, '#fff', 0); }
    blob(c, 0, -20, 15, 12, '#3a2d45', 4); rr(c, -23, -18, 46, 7, 3.5, '#3a2d45', 3.6); line(c, [-13, -21, 13, -21], BAD, 3.6); c.restore();
    // clipboard
    const cy = s === 2 ? -62 + sin(t * 26) * 4 : -56; limb(c, -14, -70, -30, -64, -32, cy + 8, 7, co); c.save(); c.translate(-33, cy); c.rotate(-0.1); rr(c, -16, -20, 32, 41, 4, '#b9763f', 4); rr(c, -12, -15, 24, 32, 2, '#fff', 2.4); rr(c, -7, -24, 14, 8, 3, '#dfe6f2', 3);
    if (s === 2) { line(c, [-7, -8, 8, 11], BAD, 5.5); line(c, [8, -8, -7, 11], BAD, 5.5); } else for (let i = 0; i < 3; i++) { const y = -8 + i * 9; line(c, [-1, y, 8, y], '#a597b8', 2.8); if (s === 0) line(c, [-9, y, -7, y + 2.5, -3.5, y - 3], '#23b565', 2.8); else if (i === 0) { line(c, [-9, y - 2.5, -4, y + 2.5], BAD, 2.8); line(c, [-4, y - 2.5, -9, y + 2.5], BAD, 2.8); } } c.restore(); blob(c, -31, cy + 17, 5.6, 5.6, sk, 3);
    if (s === 1) { const px = -24 + sin(t * 17) * 4, py = -50 + sin(t * 9) * 3; limb(c, px + 4, py + 4, px + 9, py + 10, px + 13, py + 15, 3.4, WARN, 4.6); }
    fume(c, f, -112, 25, 22);
  });

  // ---------------------------------------------------------------- 11. The Tasteburst Judge: eat > 0.5 and the weather changes
  // hair spikes: [x, y, calm angle, calm length, burst angle, burst length]
  const SPIKES = [[-17, 8, 2.35, 26, 3.6, 40], [-20, -2, 2.75, 28, 3.95, 46], [-18, -12, 3.4, 26, 4.25, 52], [-9, -18, 4.1, 24, 4.5, 58], [0, -20, 4.71, 26, 4.75, 64], [9, -18, 5.3, 24, 5.0, 58], [18, -12, 6.0, 26, 5.25, 52], [20, -2, 6.68, 28, 5.55, 46], [17, 8, 7.08, 26, 5.85, 40]];
  cust('judge', 30, (c, f) => {
    const t = f.t, s = f.stage, k = clamp((f.eat - 0.5) / 0.15, 0, 1), sk = k ? '#ffe2c4' : skin('#f6cfa8', f), ro = '#a01f58', hair = '#dfe9ff', gold = '#ffc93a';
    if (k) {
      c.save(); c.translate(0, -62); c.scale(k, k); star(c, 0, 0, 14, 88 + sin(t * 9) * 5, 56, t * 0.7, '#ff5fb0', 4); star(c, 0, 0, 14, 72 + sin(t * 11) * 4, 47, -t * 0.5, '#ffe14d', 0); blob(c, 0, 0, 46, 46, '#fffbe0', 0);
      c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, r = 54 + ((t * 2.2 + i * 0.37) % 1) * 28; c.moveTo(cos(a) * r, sin(a) * r); c.lineTo(cos(a) * (r + 14), sin(a) * (r + 14)); } c.lineWidth = 4; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); c.restore(); c.translate(0, -8 * k + sin(t * 4) * 3 * k);
    } else if (s === 2) { for (let i = 0; i < 4; i++) fire2(c, (i % 2 ? 1 : -1) * (i < 2 ? 36 : 52), -4, i < 2 ? 14 : 10, i < 2 ? 92 : 56, t, i); }
    feet(c, f, 9, '#3a2440'); const w = sin(t * 10) * 4 * k, fl = 13 * k; // robe and cape
    poly(c, [[-12, -57], [-30 - fl, -50 - fl], [-42 - fl * 2 + w, -20 - fl * 3], [-35 - fl, -14 - fl], [-36 - fl * 1.5, -1 - fl * 1.5 + w], [-22, -8], [0, -10], [22, -8], [36 + fl * 1.5, -1 - fl * 1.5 - w], [35 + fl, -14 - fl], [42 + fl * 2 - w, -20 - fl * 3], [30 + fl, -50 - fl], [12, -57]], '#4b3fd6', 4);
    body(c, 24 + fl * 0.6, 22, -8, -55, ro); poly(c, [[-11, -55], [0, -38], [11, -55], [17, -54], [3, -30], [3, -9], [-3, -9], [-3, -30], [-17, -54]], gold, 2.8); line(c, [-20, -27, 20, -27], OUT, 9); line(c, [-19, -27, 19, -27], gold, 4.6);
    if (k) for (const d of [-1, 1]) arm(c, d * 19, -48, d * 42, -44, d * 44, -68 + sin(t * 9 + d) * 4, 9, ro, sk); else if (s === 0) arm(c, 19, -48, 37, -38, 17, -26, 9, ro, sk);
    else if (s === 2) arm(c, 19, -48, 40, -44, 33, -64 + sin(t * 26) * 4, 9, ro, sk);
    c.save(); c.translate(0, -78); for (let i = 0; i < 9; i++) { const p = SPIKES[i], a = p[2] + (p[4] - p[2]) * k + sin(t * (k ? 15 : 3) + i * 1.3) * (0.03 + k * 0.07), L = (p[3] + (p[5] - p[3]) * k) * (s === 2 && !k ? 1.2 : 1), x = cos(a), y = sin(a); poly(c, [[p[0] - y * 9, p[1] + x * 9], [p[0] + x * L, p[1] + y * L], [p[0] + y * 9, p[1] - x * 9]], hair, 4); } blob(c, 0, -4, 23, 21, hair, 0);
    c.beginPath(); c.moveTo(-21, -10); c.lineTo(-20, 10); c.quadraticCurveTo(-10, 26, 0, 27); c.quadraticCurveTo(10, 26, 20, 10); c.lineTo(21, -10); c.closePath(); ink(c, sk, 4); poly(c, [[-9, 24], [9, 24], [2 + sin(t * 3) * 2, 43]], hair, 3.4); poly(c, [[-23, -2], [-22, -20], [0, -25], [22, -20], [23, -2], [13, -12], [6, -7], [0, -14], [-6, -7], [-13, -12]], hair, 3.4);
    if (k) { for (const d of [-1, 1]) { blob(c, d * 9.5, 2, 7.5, 8.5, '#fff', 3); star(c, d * 9.5, 2, 4, 7, 2.6, t * 2, '#ff3f8f', 0); } c.globalAlpha = 0.6; blob(c, -15, 12, 5, 3, '#ff5a6e', 0); blob(c, 15, 12, 5, 3, '#ff5a6e', 0); c.globalAlpha = 1; blob(c, 0, 17, 6, 6.5 + sin(t * 12), '#8e2338', 3); blob(c, 0, 20.5, 3.6, 2.4, '#ff7288', 0); for (const d of [-1, 1]) line(c, [d * 10, 10, d * 11, 18], '#8fdcff', 3.4); }
    else { eyes(c, f, { dx: 9.5, r: 5.6, skin: sk, brow: false }); if (f.eat > 0.05 || s === 2) mouth(c, f, 0, 16, 7, { cheek: sk }); else if (s === 0) curve(c, -7, 15, 2, 21, 8, 14, OUT, 3.6); else curve(c, -6, 18, 0, 14, 6, 18, OUT, 3.6); }
    for (const d of [-1, 1]) { const z = sin(t * (k ? 13 : 2.6) + d) * 2, up = k * 16; c.beginPath(); c.moveTo(0, 8 + k * 2); c.quadraticCurveTo(d * 14, 5 + k * 9, d * (20 + up), 24 - up * 1.3 + z); c.quadraticCurveTo(d * (9 + up * 0.5), 15 + k * 6, 0, 13 + k); c.closePath(); ink(c, hair, 3); } // moustache with its own weather
    const by = k ? -15 : s === 0 ? -8 : -6, tilt = k ? -4 : s === 2 ? 8 : s === 1 ? 4 : 3; for (const d of [-1, 1]) poly(c, [[d * 3, by + tilt], [d * 4, by + tilt - 6], [d * 17, by - 7], [d * 29, by - 12 - (s === 1 && d > 0 ? 5 : 0)], [d * 18, by + 1]], '#5a6fd0', 3); line(c, [0, 6, -1, 10], shade(sk, -0.35), 3); c.restore();
    // wooden spoon gavel
    if (!k) { const tap = s === 1 ? abs(sin(t * 5)) * 9 : s === 2 ? sin(t * 26) * 5 : 0, hy = s === 2 ? -58 : -42 - tap, a = s === 2 ? -0.3 + tap * 0.03 : -0.15; limb(c, -19, -48, -37, -36, -32, hy, 9, ro); c.save(); c.translate(-33, hy); c.rotate(a); line(c, [0, 18, 0, -24], OUT, 9); line(c, [0, 18, 0, -24], '#b9763f', 4.4); blob(c, 0, -32, 10, 13, '#d99a55', 4); blob(c, 0, -31, 5, 8, '#a5673a', 0); c.restore(); blob(c, -32, hy, 7, 7, sk, 3); if (s === 1) arm(c, 19, -48, 40, -36, 8, -32, 9, ro, sk); }
    else for (let i = 0; i < 5; i++) { const a = t * 1.8 + i / 5 * TAU; star(c, cos(a) * 60, -62 + sin(a) * 44, 4, 11, 3.4, t * 3 + i, i % 2 ? '#fff' : '#5fe8ff', 2.6); }
    if (!k) fume(c, f, -80, 30, 26);
  });
  function fire2(c, x, y, w, h, t, i) { const H = h * (1 + sin(t * 13 + i * 2) * 0.12), k = sin(t * 9 + i) * 7; flame(c, x, y, w, H, k, '#5b2bd6'); c.lineWidth = 3.4; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); flame(c, x, y - 2, w * 0.55, H * 0.6, k * 0.6, '#b48bff'); }

  // ---------------------------------------------------------------- 12. Counter Cat: bakery-fresh, golden crust, no remorse
  const CR = '#e39a4a', CB = '#fff0d2', CD = '#a85a24';
  function catHead(c, f, o) { // o: {calm, stare, tilt}
    const t = f.t, s = f.stage, ear = s === 2 ? 0.85 : s === 1 && !o.stare ? 0.4 : 0.1, fl = (t * 0.9 % 4) < 0.12 ? 0.35 : 0;
    for (const d of [-1, 1]) { c.save(); c.translate(d * 14, -13); c.rotate(d * (ear + (d > 0 ? fl : 0))); poly(c, [[-9, 5], [0, -15], [9, 5]], CR, 4); poly(c, [[-4, 2], [0, -7], [4, 2]], '#ff9fb8', 0); c.restore(); }
    blob(c, 0, 0, 24, 19, CR, 4); for (const x of [-7, 0, 7]) line(c, [x, -16, x * 0.75, -10], CD, 3.6); blob(c, -5.5, 8, 7.5, 6, CB, 0); blob(c, 5.5, 8, 7.5, 6, CB, 0);
    if (o.stare) for (const d of [-1, 1]) { blob(c, d * 10, -1, 7, 7.6, '#e8ff8a', 3); blob(c, d * 10, -1, 2.5, 5.4, OUT, 0); dot(c, d * 10 - 1.6, -4, 1.7, '#fff'); line(c, [d * 10 - 7, -6, d * 10 + 7, -6], OUT, 3.4); }
    else if (s === 0) for (const d of [-1, 1]) curve(c, d * 10 - 6, 0, d * 10, 5, d * 10 + 6, 0, OUT, 3.6); // smug
    else if (s === 1) for (const d of [-1, 1]) { blob(c, d * 10, 0, 6.4, 5, '#e8ff8a', 3); dot(c, d * 10 + sin(t * 1.3) * 2, 1, 2.6, OUT); line(c, [d * 10 - 7, -3, d * 10 + 7, -3], OUT, 4); }
    else for (const d of [-1, 1]) { blob(c, d * 10, -1, 6.6, 7, '#e8ff8a', 3); dot(c, d * 10, 0, 1.8, OUT); line(c, [d * 3, -4, d * 17, -11], OUT, 4.5); }
    poly(c, [[-3, 3.5], [3, 3.5], [0, 7]], '#ff5f8a', 1.8); if (s === 2) { poly(c, [[-7, 9], [7, 9], [5, 17], [-5, 17]], '#8e2338', 2.8); poly(c, [[-5, 10], [-2, 10], [-3.5, 14]], '#fff', 0); poly(c, [[5, 10], [2, 10], [3.5, 14]], '#fff', 0); } else { curve(c, -6, 9, -3, 13, 0, 8.5, OUT, 2.6); curve(c, 0, 8.5, 3, 13, 6, 9, OUT, 2.6); }
    for (const d of [-1, 1]) { line(c, [d * 15, 6, d * 31, 3], OUT, 2); line(c, [d * 15, 9, d * 30, 11], OUT, 2); }
  }
  const bell = (c, x, y) => { line(c, [x - 13, y - 3, x, y - 1, x + 13, y - 3], BAD, 5); blob(c, x, y + 2, 4.6, 4.6, '#ffd23e', 2.6); dot(c, x, y + 3.4, 1.3, OUT); };
  const scores = (c, pts) => { for (const [x, y] of pts) { line(c, [x - 4, y + 5, x + 4, y - 5], CD, 7.5); line(c, [x - 4, y + 5, x + 4, y - 5], CB, 4); } }; // a baker's slashes
  C.countercat = (c, o) => {
    const f = feel(o), t = f.t, s = f.stage, pose = o.pose || 'loaf', br = sin(t * 2) * 0.015; c.fillStyle = 'rgba(43,16,48,.28)'; c.beginPath(); c.ellipse(0, 10, 38, 8, 0, 0, TAU); c.fill(); if (s === 2) c.translate(sin(t * 43) * 1.2, 0);
    if (pose === 'stretch') {
      const k = 0.5 + 0.5 * sin(t * 1.6), tw = sin(t * 3) * 5; limb(c, 26, -36, 46, -52, 34 + tw, -72 - k * 4, 8, CR); for (const x of [16, 30]) { limb(c, x, -22, x + 2, -8, x - 1, 4, 10, CR, 7); blob(c, x - 4, 6, 8, 5, CB, 3.4); }
      c.beginPath(); c.moveTo(38, -18); c.bezierCurveTo(42, -44 - k * 3, 20, -50 - k * 3, 8, -36); c.bezierCurveTo(-2, -24, -16, -20, -26, -18); c.lineTo(-22, 4); c.bezierCurveTo(-6, 4, 14, 0, 22, -8); c.bezierCurveTo(30, -4, 36, -8, 38, -18); c.closePath(); ink(c, CR, 4); scores(c, [[4, -24], [15, -33], [27, -36]]);
      for (const [x, y] of [[-30, 5], [-18, 9]]) { limb(c, x + 18, y - 8, x + 6, y, x - 6 - k * 3, y, 9, CR, 7); blob(c, x - 9 - k * 3, y, 7, 5.4, CB, 3.4); for (const i of [-2, 2]) line(c, [x - 12 - k * 3 + i, y - 1, x - 12 - k * 3 + i, y + 2], OUT, 1.6); }
      c.save(); c.translate(-17, -20 + k * 2); c.scale(0.94, 0.94); catHead(c, f, {}); c.restore(); return;
    }
    if (pose === 'push') {
      const q = o.push == null ? (t * 0.28) % 1 : clamp(o.push, 0, 1), p = clamp(q / 0.7, 0, 1), fall = clamp((q - 0.78) / 0.22, 0, 1), e = p * 0.65 + abs(sin(p * 9)) * 0.06 + (p >= 1 ? 0.35 : 0) * clamp((q - 0.7) / 0.08, 0, 1), tw = sin(t * 2.2) * 7; limb(c, -24, 0, -46, 2, -42 + tw * 0.4, -22 + tw, 8, CR);
      soft(c, [[-34, 6], [-36, -20], [-20, -42], [4, -42], [14, -20], [14, 8], [-10, 12]], CR, 4); blob(c, -6, -8, 12, 15, CB, 0); scores(c, [[-27, -16], [-25, -2]]); for (const x of [-20]) blob(c, x, 8, 9, 5.4, CB, 3.4); blob(c, -4, 9, 8, 5.4, CB, 3.4);
      const mx = 25 + e * 16, my = -6; c.save(); c.translate(mx + 8 + fall * 6, my + 12 + fall * fall * 60); c.rotate(e * 0.28 + fall * 1.9); c.globalAlpha = 1 - fall * fall; c.beginPath(); c.arc(9, -13, 6.5, 0, TAU); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#4fc3ff'; c.stroke(); rr(c, -14, -25, 21, 25, 4, '#4fc3ff', 3.8); line(c, [-9, -20, -9, -8], '#c4ecff', 3); blob(c, -3.5, -24, 8, 2.8, '#6b3a2a', 2.4); c.globalAlpha = 1; c.restore();
      limb(c, 4, -14, 12, -18, mx - 11, my - 2, 9, CR, 7); blob(c, mx - 9, my - 2, 6.6, 6, CB, 3.2); c.save(); c.translate(-9, -38); c.rotate(-0.05); catHead(c, f, { stare: true }); c.restore(); bell(c, -8, -18); return;
    }
    // loaf: literally
    const puff = s === 2 ? 1.07 : 1, tw = sin(t * (s === 2 ? 18 : 2)) * 3; c.scale(puff + br, puff - br); c.beginPath(); c.moveTo(-37, 6); c.bezierCurveTo(-45, -18, -38, -38, -14, -38); c.lineTo(16, -38); c.bezierCurveTo(40, -38, 45, -18, 37, 6); c.quadraticCurveTo(0, 14, -37, 6); c.closePath(); ink(c, CR, 4); c.save(); c.clip(); blob(c, 0, 9, 46, 12, CB, 0); c.restore(); scores(c, [[12, -29], [22, -26], [32, -21]]); limb(c, 36, 2, 24, 13, 8 + tw, 7, 7, CR);
    c.save(); c.translate(-12, -28 + sin(t * 2) * 0.8); catHead(c, f, {}); c.restore(); bell(c, -12, -7); if (s === 2) fume(c, f, -32, 30, 10);
  };

  A.memeIds = ['chad', 'blogger', 'purist', 'pam', 'wendell', 'rita', 'gary', 'annie', 'fred', 'inspector', 'judge', 'countercat'];
})();
