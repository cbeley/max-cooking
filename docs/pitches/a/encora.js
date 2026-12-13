// ENCORA: the rig. A pose is a flat bag of numbers on springs; draw() turns the bag into ink. No part is a picture.
(function () {
  'use strict';
  const K = window.PITCH, G = K.G, C = K.C, { clamp, lerp } = K, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  K.CX = 800;
  // Finger poses: 4 fingers then thumb, each [angle, length, curl].
  const H = K.HANDS = {
    open: [-.42, 56, .1, -.12, 64, .05, .16, 60, -.05, .46, 46, -.15, -1.15, 42, .3],
    flat: [-.62, 44, -.2, -.2, 52, -.1, .2, 50, .1, .6, 40, .25, -1.3, 36, .3],
    point: [-.04, 68, .02, -.02, 24, 2.2, .2, 22, 2.2, .42, 18, 2.2, -.5, 32, 1.4],
    up2: [-.2, 68, 0, .18, 68, 0, .25, 20, 2.2, .45, 18, 2.2, -.5, 32, 1.5],
    fist: [-.25, 24, 2, -.05, 26, 2, .15, 24, 2, .4, 20, 2, -.5, 34, 1.4],
    claw: [-.6, 56, 1.1, -.2, 62, 1, .2, 60, -1, .65, 48, -1.2, -1.2, 42, .9],
    hold: [-.35, 40, 1.3, -.1, 42, 1.3, .15, 40, 1.3, .38, 34, 1.3, -.8, 40, .9],
    pinch: [-.35, 46, -1, .05, 58, .2, .3, 54, .1, .6, 44, -.1, -.75, 44, 1],
    limp: [-.2, 50, .7, -.05, 56, .8, .1, 52, .8, .3, 40, .9, -.7, 34, .5],
    cup: [-.5, 46, .5, -.18, 52, .4, .16, 50, -.3, .5, 40, -.5, -1, 38, .6],
  };
  // ---------------------------------------------------------------- neutral bag
  const BASE = K.BASE = {
    x: 0, y: 0, lean: 0, ca: 0, sh: 0, hx: 0, hy: 0, ha: 0, sq: 0, bsq: 0, turn: 0, nod: 0,
    fw: 1, jaw: 0, cheek: 0, cran: 1, melt: 0, twist: 0, glass: 0,
    eoL: .62, eoR: .62, esL: 1, esR: 1, et: .3, low: .85, lowL: 0, lowR: 0, pu: 1, puR: 0, ir: 1, ex: 0, ey: 0, gx: 0, gy: 0, cr: 0, pop: 0,
    bhL: 0, bhR: 0, ba: 0, bc: 1,
    mw: 1, mo: 0, mc: .5, ms: .3, lp: 1, mx: 0, my: 0, mr: 0, te: .6, gr: 0, to: 0, mq: 2, mb: 1, wob: 0,
    bl: .4, tear: 0, soot: 0, sweat: 0, shake: 0, hair: 0, drool: 0, vein: 0, nose: 0, spiral: 0, star: 0, flame: 0, dents: 0,
    lx: -252, ly: 178, la: .35, lf: 0, lb: 60, rx: 236, ry: -70, ra: .25, rf: 0, rb: 70, boat: 1, tilt: 0,
  };
  for (let i = 0; i < 15; i++) { BASE['L' + i] = H.flat[i]; BASE['R' + i] = H.hold[i]; }
  const KEYS = K.KEYS = Object.keys(BASE);
  const FAST = new Set(['eoL', 'eoR', 'gx', 'gy', 'pu', 'puR', 'low', 'lowL', 'lowR', 'esL', 'esR', 'mo', 'mw', 'mc', 'sq', 'cr', 'to']), SLOW = new Set(['x', 'y', 'ca', 'lean', 'melt', 'twist', 'soot', 'tear', 'hair', 'bl', 'boat']);
  /** 'L'/'R' hands: {at:[x,y], a:angle, pose, front, bend}. Offsets are from the chest (800,622). */
  K.face = function (o) {
    const f = {}; for (const k in o) {
      const v = o[k];
      if (k === 'eo' || k === 'es' || k === 'bh') { f[k + 'L'] = v.length ? v[0] : v; f[k + 'R'] = v.length ? v[1] : v; }
      else if (k === 'hl' || k === 'hr') { const p = k[1]; f[p + 'x'] = v[0]; f[p + 'y'] = v[1]; f[p + 'a'] = v[2]; f[p + 'f'] = v[4] || 0; f[p + 'b'] = v[5] == null ? BASE[p + 'b'] : v[5]; const h = H[v[3]]; for (let i = 0; i < 15; i++) f[p.toUpperCase() + i] = h[i]; } else f[k] = v;
    } return f;
  };
  // ---------------------------------------------------------------- springs
  const LOCKS = [ // attach (head local), nodes, segment, rest angles (0 = down, + = screen right), width, sauce at which it appears
    { a: [108, -84], n: 8, seg: 40, r: [.42, .42, .16, -.2, -.42, -.2, .6, 1.5], w: 35, s: 0 },
    { a: [-106, -60], n: 5, seg: 34, r: [-.45, -.1, .25, .5, -.9], w: 22, s: 0 },
    { a: [-122, -104], n: 6, seg: 36, r: [-.75, -.5, .35, -.6, .4, -.9], w: 15, s: 1.5 },
    { a: [128, -112], n: 7, seg: 37, r: [.9, .45, -.4, .65, -.35, .6, 1.4], w: 16, s: 2.5 },
    { a: [-66, -226], n: 6, seg: 40, r: [-1.15, -.6, .1, -.7, .3, -1.2], w: 14, s: 3.4 },
    { a: [84, -228], n: 6, seg: 42, r: [1.2, .55, -.1, .8, -.2, 1.3], w: 14, s: 4.2 },
    { a: [-112, -20], n: 6, seg: 40, r: [-.9, -.6, -.1, .6, 1.2, 2], w: 20, s: 4.4 },
  ];
  K.make = function () {
    const S = { v: { ...BASE }, d: {}, tgt: { ...BASE }, sauce: 0, t: 0, locks: LOCKS.map((l) => Array.from({ length: l.n }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }))), ear: [{ a: 0, v: 0 }, { a: 0, v: 0 }], b1: { x: 0, y: 0, vx: 0, vy: 0 }, b2: { x: 0, y: 0, vx: 0, vy: 0 }, hv: [0, 0], talk: 0, phase: 0, blink: 0, beat: 0, hist: [] };
    for (const k of KEYS) S.d[k] = 0; S.first = true; return S;
  };
  const headAt = (v) => { const L = v.lean; return { x: K.CX + v.x * 1.25 + v.hx, y: 338 + v.y * 1.25 + v.hy + L * 168, s: (1.14 + L * .64) * (1 + v.glass * .12), a: v.ha }; };
  K.headAt = headAt;
  /** Her pointing glove, enormous, for returning the favour. */
  K.bigHand = (x, y, a, s) => { const v = {}; H.point.forEach((n, i) => (v['R' + i] = n)); v.R1 = 92; v.R5 = v.R2 = .04; v.R4 = 26; const hs = cos(a), sn = sin(a), L = 118 * s, hx = x - sn * L, hy = y + hs * L; G.tube([[hx - sn * 6 * s, hy + hs * 6 * s, 17 * s], [hx - sn * 120 * s, hy + hs * 120 * s, 26 * s], [hx - sn * 330 * s, hy + hs * 330 * s, 40 * s]], C.GOLD, 5.5, 9); hand({ v }, { x: hx, y: hy, a, s, side: 1, L: false }, 0); };
  const chestAt = (v) => ({ x: K.CX + v.x, y: 622 + v.y - v.bsq * 34 + v.lean * 66, s: 1 + v.lean * .3, a: v.ca });
  K.step = function (S, dt, look) {
    S.t += dt; const v = S.v, d = S.d, g = S.tgt, sc = S.sauce, t = S.t, b = S.beat;
    const bounce = abs(sin(b * Math.PI)), sway = sin(b * Math.PI / 2 + S.phase), sway2 = sin(b * Math.PI / 2 - .7 + S.phase);
    const amp = (1 + sc * .42) * (g.still ? .15 : 1);
    S.bl = S.blink > 0 ? 1 : 0;
    for (const k of KEYS) {
      let T = g[k], kk = 240, z = .46;
      if (FAST.has(k)) { kk = 620; z = .5; } else if (SLOW.has(k)) { kk = 120; z = .42; }
      if (k === 'x') T += sway * 15 * amp + look.x * 26; else if (k === 'y') T += -bounce * 9 * amp + sin(t * 1.7) * 3; else if (k === 'ca') T += sway * .035 * amp;
      else if (k === 'hx') T += sway2 * 8 * amp + look.x * 34; else if (k === 'hy') T += look.y * 14; else if (k === 'ha') T += -sway2 * .035 * amp + look.x * .05 + sc * sin(t * .9) * .018;
      else if (k === 'sq') T += (bounce - .6) * .045 * amp; else if (k === 'turn') T += look.x * .62; else if (k === 'nod') T += look.y * .6; else if (k === 'gx') T += look.x * (g.noLook ? .1 : 1); else if (k === 'gy') T += look.y * (g.noLook ? .1 : .9);
      else if (k === 'bsq') T += (bounce - .5) * .05 * amp;
      else if (k === 'eoL') T = S.bl ? 0 : T * (1 - (sc > 0 ? sc * .018 : 0)); else if (k === 'eoR') T = S.bl ? 0 : T * (1 - sc * .05) ; else if (k === 'puR') T += sc * .1; else if (k === 'bl') T += sc * .1;
      else if (k === 'ry' || k === 'ly') T += sway2 * 6 * amp; else if (k === 'mo' && S.talk > 0) T = max(T * .5, .16) + S.talk * .75; else if (k === 'mw' && S.talk > 0) T *= 1 - S.talk * .22;
      kk *= g.speed || 1;
      d[k] += (kk * (T - v[k]) - 2 * z * Math.sqrt(kk) * d[k]) * dt; v[k] += d[k] * dt;
    }
    v.eoL = max(v.eoL, 0); v.eoR = max(v.eoR, 0); v.mo = max(v.mo, 0); v.mw = max(v.mw, .12); v.lp = max(v.lp, .2); v.pu = max(v.pu, .08);
    const h = headAt(v), ph = S.ph || h; S.hv[0] = lerp(S.hv[0], (h.x - ph.x) / dt, .25); S.hv[1] = lerp(S.hv[1], (h.y - ph.y) / dt, .25); S.ph = h;
    // bouffant lobes drag behind the skull
    for (const [o, k, z, f] of [[S.b1, 190, 9, .05], [S.b2, 95, 5.5, .11]]) { o.vx += (-k * o.x - z * o.vx - S.hv[0] * f * 60) * dt; o.vy += (-k * o.y - z * o.vy - S.hv[1] * f * 46) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.x = clamp(o.x, -90, 90); o.y = clamp(o.y, -50, 60); }
    S.ear.forEach((e, i) => { e.v += (-38 * sin(e.a) - 1.7 * e.v - S.hv[0] * .05 + (S.tick || 0) * (i ? 26 : -26) * sin(t * 17)) * dt; e.a += e.v * dt; });
    const cs = cos(h.a), sn = sin(h.a);
    LOCKS.forEach((L, i) => {
      const N = S.locks[i], s = h.s, wild = v.hair + (i > 0 ? sc * .05 : 0); let px = h.x + (L.a[0] * v.fw * cs - L.a[1] * sn) * s * .98, py = h.y + (L.a[0] * sn + L.a[1] * cs) * s * .98, an = h.a * .5;
      const on = N.on = clamp((sc - L.s) * 2 + (L.s === 0 ? 1 : 0), 0, 1.1);
      N.forEach((n, j) => {
        const r = L.r[j] * (1 + wild * .35) + (wild * (L.a[0] > 0 ? .45 : -.45)) + sin(t * (1.3 + sc * .35) + i * 1.9 - j * .8) * (.05 + sc * .045) + an, sg = L.seg * s * on, tx = px + sin(r) * sg, ty = py + cos(r) * sg;
        if (S.first) { n.x = tx; n.y = ty; }
        const k = 330 / (1 + j * .55), z = 10 / (1 + j * .12); n.vx += (k * (tx - n.x) - z * n.vx) * dt; n.vy += (k * (ty - n.y) - z * n.vy) * dt; n.x += n.vx * dt; n.y += n.vy * dt; { const ex = n.x - px, ey = n.y - py, el = Math.hypot(ex, ey) || 1, mx = sg * 1.35 + .01, mn = sg * .7; if (el > mx) { n.x = px + ex / el * mx; n.y = py + ey / el * mx; } else if (el < mn) { n.x = px + ex / el * mn; n.y = py + ey / el * mn; } } if (i < 2) { const hx = n.x - h.x, hy = n.y - h.y, lx = (hx * cs + hy * sn) / h.s, ly = (-hx * sn + hy * cs) / h.s, lim = 112 * v.fw - max(0, ly - 60) * .25; if (ly > -60 && ly < 190 && (i === 0 ? lx < lim : lx > -lim)) { const nx = i === 0 ? lim : -lim; n.x += (nx - lx) * cs * h.s; n.y += (nx - lx) * sn * h.s; n.vx *= .6; } } px = n.x; py = n.y;
      });
    });
    S.first = false;
  };
  K.snap = (S) => ({ v: { ...S.v }, locks: S.locks.map((l) => { const a = l.map((n) => ({ x: n.x, y: n.y })); a.on = l.on; return a; }), ear: S.ear.map((e) => ({ a: e.a })), b1: { ...S.b1 }, b2: { ...S.b2 }, hv: S.hv.slice(), t: S.t, sauce: S.sauce });

  // ================================================================ drawing
  function arm(S, side) { // rubber hose with a will of its own
    const v = S.v, ch = chestAt(v), L = side < 0, sx = ch.x + (side * 128 * cos(ch.a) - -46 * sin(ch.a)) * ch.s, sy = ch.y + (side * 128 * sin(ch.a) - 46 * cos(ch.a)) * ch.s - v.sh;
    const hd = headAt(v), front = v[(L ? 'l' : 'r') + 'f'] > .5; let x = v[L ? 'lx' : 'rx'], y = v[L ? 'ly' : 'ry'];
    if (front) { x = hd.x + x * hd.s; y = hd.y + y * hd.s; } else { x = K.CX + x + v.x * .25; y = 622 + y + v.y * .3; if (y > 795) y = 795; }
    if (front && v.lean > .8) return { sx: x + side * 210, sy: y + 560, mx: x + side * 150, my: y + 250, x, y, a: v[L ? 'la' : 'ra'], s: hd.s * .86, wx: x - sin(v[L ? 'la' : 'ra']) * 12, wy: y + 12, side, L };
    const a = v[L ? 'la' : 'ra'] * 1, B = v[L ? 'lb' : 'rb'], mx = (sx + x) / 2 + side * B, my = (sy + y) / 2 + abs(B) * .55, s = front ? lerp(1, hd.s, .7) * .98 : 1 + v.lean * .22;
    const hs = cos(a), sn = sin(a), wx = x - sn * 12 * s, wy = y + hs * 12 * s;
    return { sx, sy, mx, my, x, y, a, s, wx, wy, side, L };
  }
  function drawArm(S, A, part) {
    const { sx, sy, mx, my, wx, wy, s, side } = A, cx = mx * 2 - (sx + wx) / 2, cy = my * 2 - (sy + wy) / 2;
    const at = (t, w) => [(1 - t) * (1 - t) * sx + 2 * t * (1 - t) * lerp(mx, cx, .6) + t * t * wx, (1 - t) * (1 - t) * sy + 2 * t * (1 - t) * lerp(my, cy, .6) + t * t * wy, w * s];
    if (part !== 2) G.tube([at(0, 37), at(.15, 33), at(.3, 29), at(.5, 26)], C.SKIN, 5.5, 9); if (part !== 2 && !G.isFlat()) G.tube([[sx - side * 46 * s, sy + 12 * s, 30 * s], [sx - side * 14 * s, sy + 8 * s, 33 * s], [at(.1, 1)[0], at(.1, 1)[1], 31 * s]], C.SKIN, 0); if (part === 1) return;
    G.tube([at(.4, 35), at(.46, 30), at(.6, 27), at(.8, 21), at(1, 16)], C.GOLD, 5.5, 7);
    const of = (t, o) => { const p = at(t, 1); return [p[0], p[1] + o * s, 1]; };
    G.brush([of(.46, 14), of(.65, 12), of(.9, 8)], 10 * s, C.GOLD2); G.brush([of(.46, -14), of(.62, -13), of(.78, -9)], 5 * s, C.WHITE);
    const e = at(.4, 1), n = at(.46, 1), an = Math.atan2(n[1] - e[1], n[0] - e[0]); G.brush([[e[0] - sin(an) * 36 * s, e[1] + cos(an) * 36 * s], [e[0] + cos(an) * 8, e[1] + sin(an) * 8], [e[0] + sin(an) * 36 * s, e[1] - cos(an) * 36 * s]], 13 * s, C.RED, .8, .8);
  }
  function hand(S, A, hold) {
    const v = S.v, p = A.L ? 'L' : 'R', m = A.L ? -1 : 1; G.push(A.x, A.y, A.a, A.s * 1.12 * -m * (A.L ? 1 : 1), A.s * 1.12);
    if (hold === 1) { if (v.tilt < -.3) { G.push(0, 0, -A.a, 1); G.push(-44, -20, 0, 1); boatShape(v.tilt, m); G.pop(); G.pop(); } else boatShape(v.tilt, m); }
    const F = (i, bx, by, w) => { const a = v[p + i * 3], l = v[p + (i * 3 + 1)], k = v[p + (i * 3 + 2)], x1 = bx + sin(a) * l * .5, y1 = by - cos(a) * l * .5, b = a + k, x2 = x1 + sin(b) * l * .55, y2 = y1 - cos(b) * l * .55; G.tube([[bx, by, w], [x1, y1, w * .88], [x2, y2, w * .42]], C.GOLD, 4.6, 5); };
    F(3, 17, -32, 8.5); F(2, 7, -37, 9.5); F(1, -5, -38, 9.5); F(0, -16, -33, 9.5);
    G.loop([[-21, -10], [-20, -38], [-4, -45], [17, -39], [23, -14], [13, 9], [-12, 9]], C.GOLD, 4.6);
    F(0, -16, -33, 8.8); G.loop([[-19, -12], [-17, -34], [-4, -38], [15, -34], [19, -14], [10, 10], [-9, 10]], C.GOLD, 0);
    F(4, -14, -8, 9.5); G.brush([[13, -2], [17, -18], [12, -30]], 6, C.GOLD2);
    G.pop();
  }
  function boatShape(tilt, m) {
    const fl = tilt < -.3; G.push(fl ? -10 : 6, fl ? -30 : -34, fl ? .55 : tilt, fl ? -1.12 : 1.12, 1.12);
    G.loop([[52, -20], [78, -22], [84, 8], [50, 16], [52, 8], [70, 2], [68, -10], [52, -10]], C.CREAM, 4.5);
    G.loop([[-92, -42, 1], [-58, -26], [0, -20], [58, -28], [56, 10], [26, 34], [-22, 34], [-58, 6]], C.CREAM, 5.5);
    G.loop([[-84, -38], [-50, -24], [0, -18], [52, -25], [10, -10], [-40, -13]], '#8a3d0a', 0);
    G.brush([[-52, 2], [-26, 24], [18, 25], [44, 6]], 9, C.RED); G.loop([[-18, 34], [18, 34], [26, 46], [-26, 46]], C.CREAM, 4.5);
    G.pop();
  }
  K.boatShape = boatShape;
  function torso(S) {
    const v = S.v, ch = chestAt(v), bs = v.bsq, W = (1 - bs * .6);
    G.push(ch.x, ch.y, ch.a, ch.s * W, ch.s * (1 + bs)); const sh = v.sh, br = sin(S.t * 1.9) * 2;
    // neck and shoulders
    G.loop([[-30, -104 - sh], [-40, -82 - sh], [-92, -76 - sh], [-138, -52 - sh], [-150, 0], [-120, 70], [120, 70], [150, 0], [138, -52 - sh], [92, -76 - sh], [40, -82 - sh], [30, -104 - sh]], C.SKIN, 6);
    G.brush([[-96, -54 - sh], [-58, -50 - sh], [-22, -38 - sh]], 6, C.SKIN2); G.brush([[96, -54 - sh], [58, -50 - sh], [22, -38 - sh]], 6, C.SKIN2);
    // gown: an hourglass, poured
    const hy = 860 - ch.y, hx = (K.CX + v.x * .35 - ch.x);
    const gown = G.loop([[-132, 4 + br], [-70, -22 + br], [-14, 6], [0, 20], [14, 6], [70, -22 + br], [132, 4 + br], [124, 52], [84, 92], [72, 122], [104 + hx * .5, 168], [172 + hx, hy], [-172 + hx, hy], [-104 + hx * .5, 168], [-72, 122], [-84, 92], [-124, 52]], C.RED, 6);
    if (!G.isFlat()) {
      G.clip(gown); G.loop([[26, 30], [70, 60], [126, 20], [160, 60], [180, 300], [40, 300], [66, 190], [40, 122], [50, 90]], C.RED2, 0);
      for (let i = 0; i < 16; i++) { const a = sin(i * 12.9) * 92, b = 130 + sin(i * 78.2) * 90, tw = sin(S.t * 5 + i * 2.1); if (tw > 0) star4(a, b, 5 + tw * 9, C.GOLD); }
      G.unclip();
      G.brush([[-112, 56], [-66, 70], [-12, 46]], 6, C.RED2); G.brush([[-4, 34], [-2, 60], [2, 86]], 6, C.RED2);
      // bechamel neckline: cream, and it drips
      const d = (i) => 12 + 9 * sin(S.t * 1.3 + i * 2.2) + S.sauce * 2.4;
      G.loop([[-154, -14], [-110, -20 + br], [-66, -36 + br], [-12, -6], [0, 4], [12, -6], [66, -36 + br], [110, -20 + br], [154, -14], [154, 22], [138, 34 + d(1)], [122, 24], [104, 22], [90, 22 + d(2)], [74, 10], [50, 12], [36, 34 + d(3)], [20, 24], [0, 30], [-18, 22], [-34, 18 + d(4)], [-50, 6], [-76, 10], [-92, 30 + d(5) * 1.6], [-108, 18], [-128, 22], [-142, 36 + d(6)], [-156, 18]], C.CREAM, 5.5, 5);
      G.brush([[-110, -6], [-66, -20], [-24, 2]], 4, '#e6bf8a');
    } else G.loop([[-154, -14], [0, 0], [154, -14], [154, 30], [0, 40], [-154, 30]], C.CREAM, 5);
    G.pop();
    const h = headAt(v), c = ch;
    G.tube([[c.x + sin(c.a) * 60, c.y - 70 * c.s - v.sh, 37 * c.s], [lerp(c.x, h.x, .5), (c.y - 78 * c.s + h.y + 100 * h.s) / 2, 29 * lerp(c.s, h.s, .5)], [h.x - sin(h.a) * 96 * h.s, h.y + 92 * h.s, 31 * h.s]], C.SKIN, 5.5);
    if (!G.isFlat()) { G.tube([[lerp(c.x, h.x, .55), (c.y - 78 * c.s + h.y + 118 * h.s) / 2, 24 * h.s], [h.x - sin(h.a) * 106 * h.s, h.y + 106 * h.s, 28 * h.s]], C.SKIN2, 0); }
    // choker
    const kx = lerp(c.x, h.x, .42), ky = lerp(c.y - 70 * c.s - v.sh, h.y + 100 * h.s, .42); G.push(kx, ky, (h.a + c.a) / 2, c.s); G.loop([[-34, -11], [0, -4], [34, -11], [34, 8], [0, 16], [-34, 8]], C.TEAL, 4.5); G.dot(0, 10, 12, 12, C.GOLD, 4); G.pop();
  }
  function star4(x, y, r, col) { G.loop([[x, y - r, 1], [x + r * .2, y - r * .2], [x + r * .8, y, 1], [x + r * .2, y + r * .2], [x, y + r, 1], [x - r * .2, y + r * .2], [x - r * .8, y, 1], [x - r * .2, y - r * .2]], col, 0, 2); }
  K.star4 = star4;

  function lock(S, i, under) {
    const L = LOCKS[i], N = S.locks[i], h = headAt(S.v); const cs = cos(h.a), sn = sin(h.a), px = h.x + (L.a[0] * S.v.fw * cs - L.a[1] * sn) * h.s * .9, py = h.y + (L.a[0] * sn + L.a[1] * cs) * h.s * .9; if (N.on < .12) return;
    const w = L.w * h.s * min(1, N.on), p = [[px, py, w * .35]]; N.forEach((n, j) => p.push([n.x, n.y, w * [1, 1.1, 1.14, 1.05, .92, .72, .46, .12][j + 8 - N.length] * .9])); p[p.length - 1][2] = 1.5;
    G.tube(p, C.INK, 4, 7); G.brush(p.slice(1).map((q, j) => [q[0] - w * .28, q[1] - w * .1, 1]), w * .34, C.TEAL2); G.brush(p.slice(1, 4).map((q) => [q[0] - w * .34, q[1] - w * .12, 1]), w * .16, C.TEAL);
  }
  function hairBack(S) {
    const v = S.v, e = v.hair, p = S.b1, q = S.b2, sc = S.sauce, spk = (n, r, x, y, sq) => { const a = [], m = n * 2; for (let i = 0; i < m; i++) { const g = -Math.PI / 2 + i / m * Math.PI * 2, j = i % 2 ? 1 - e * .1 : 1 + e * (.75 + .25 * sin(i * 2.7 + S.t * 14)) + sin(i * 1.7 + S.t * (1 + sc * .3)) * .012 * (1 + sc); a.push([x + cos(g) * r * j, y + sin(g) * r * sq * j]); } return a; };
    G.push(p.x * .35, p.y * .35, 0, 1 + abs(p.x) * .001, 1 - p.y * .003);
    // top tier of the 8
    const tx = q.x * .9 + 10 + sc * 5, ty = -236 + q.y * .7 + sc * 3;
    // clock-hand pins run through behind
    const T = S.t, k1 = (Math.floor(T) + min(1, (T % 1) * 8)) * Math.PI / 30 * 1 + .8; pin(tx, ty, k1 + q.x * .006, 150, 12); pin(tx, ty, k1 * .0833 - 1.1 + q.x * .006, 138, 17);
    G.loop(spk(9, 84, tx, ty, .82), C.INK, 5, 6); G.loop(spk(13, 152, p.x * .25, -96, .74), C.INK, 5, 6);
    if (!G.isFlat()) {
      G.brush([[tx - 62, ty + 8], [tx - 50, ty - 36], [tx - 6, ty - 54], [tx + 36, ty - 46]], 17, C.TEAL2); G.brush([[tx - 54, ty - 4], [tx - 42, ty - 34], [tx - 12, ty - 46]], 8, C.TEAL);
      G.brush([[tx + 66, ty + 12], [tx + 28, ty + 44], [tx - 30, ty + 40]], 10, C.TEAL2);
      G.brush([[-128, -92], [-104, -150], [-46, -186], [20, -190]], 22, C.TEAL2); G.brush([[-116, -108], [-94, -148], [-56, -172]], 10, C.TEAL); G.brush([[132, -80], [116, -140], [70, -176]], 12, C.TEAL2);
      G.tube([[tx - 78, ty + 58, 9], [tx - 30, ty + 70, 14], [tx + 30, ty + 70, 14], [tx + 72, ty + 56, 9]], C.RED, 4.5); // scarf cinch of the 8
      G.loop([[tx + 58, ty + 60], [tx + 92, ty + 28], [tx + 112, ty + 48], [tx + 84, ty + 66], [tx + 116, ty + 84], [tx + 92, ty + 100]], C.RED, 4.5);
    }
    G.pop();
  }
  function pin(x, y, a, r, w) { for (const s of [1, -1]) { const X = x + sin(a) * r * s, Y = y - cos(a) * r * s * .82; if (s > 0) { G.tube([[x, y, 5], [lerp(x, X, .7), lerp(y, Y, .7), 5.5]], C.GOLD, 4.5); const nx = cos(a), ny = sin(a) * .82, bx = lerp(x, X, .66), by = lerp(y, Y, .66); G.loop([[X, Y, 1], [bx + nx * w, by + ny * w], [lerp(x, X, .74), lerp(y, Y, .74)], [bx - nx * w, by - ny * w]], C.GOLD, 4.5, 4); } else { const d = .62; G.dot(lerp(x, X, d), lerp(y, Y, d), 10, 10, C.GOLD, 4.5); } } }
  function hairFront(S) {
    const v = S.v, T = v.turn * -9, p = S.b1, w = 1 + v.hair * .25, l = sin(S.t * 2.1) * 2 + p.x * .12;
    G.push(T, (v.cran - 1) * -70, 0, v.fw * w, 1);
    // one huge swoop, one small answer
    const f = G.loop([[-58, -142, 1], [8, -172], [88, -146], [126, -80], [121 + l, 4], [106 + l, 44, 1], [106, -18], [88, -66], [42, -102], [-10, -122]], C.INK, 4);
    G.loop([[-40, -144, 1], [-84, -138], [-120, -92], [-122 + l, -16], [-108 + l, 30, 1], [-107, -30], [-98, -80], [-74, -118]], C.INK, 4);
    if (!G.isFlat()) {
      G.clip(f); G.brush([[-8, -136], [52, -128], [98, -84], [110, -20]], 24, C.TEAL2); G.brush([[6, -130], [54, -120], [88, -88]], 9, C.TEAL); G.unclip();
      G.brush([[-62, -124], [-100, -90], [-110, -34]], 13, C.TEAL2); G.brush([[-20, -142], [40, -152], [92, -118], [116, -60]], 5, C.GOLD);
      // the spit curl is a 2, because of course it is
      const k = l * 1.2; G.brush([[-34 + k, -98, .7], [-26 + k, -122, 1], [0 + k, -126, 1.2], [10 + k, -104, 1.3], [-8 + k, -82, 1.3], [-36 + k, -62, 1.1], [-16 + k, -68, 1], [14 + k, -60, .8]], 13, C.INK, .5, .1, 6);
    }
    G.pop();
  }
  function faceShape(S) {
    const v = S.v, J = v.jaw, w = v.fw, ck = v.cheek * 22, T = v.turn, cr = v.cran, gl = v.glass, R = (x) => x * w - T * 5 * (x > 0 ? 1 : -1) * .6;
    const R1 = (x) => (x > 0 ? x * (1 - T * .05) : x * (1 + T * .05)) * w;
    const p = [[0, -142 * cr], [R1(74), -124 * cr], [R1(114 + gl * 14), -54], [R1(112 + ck + gl * 26), 12 + J * 8], [R1(98 + ck * 1.2 + gl * 24), 58 + J * 26], [R1(60 + gl * 34), 112 + J * 62], [R1(24 + gl * 40) + T * 7, 142 + J * 84 - gl * 8], [T * 8, 148 + J * 88 - gl * 14], [R1(-24 - gl * 40) + T * 7, 142 + J * 84 - gl * 8], [R1(-60 - gl * 34), 112 + J * 62], [R1(-98 - ck * 1.2 - gl * 24), 58 + J * 26], [R1(-112 - ck - gl * 26), 12 + J * 8], [R1(-114 - gl * 14), -54], [R1(-74), -124 * cr]];
    const soot = v.soot, f = G.loop(p, C.SKIN, 6.5);
    if (G.isFlat()) return; const sh = C.SKIN2;
    G.clip(f);
    G.loop([[-130, -160], [130, -160], [140, 30], [112, 30], [100, -30], [84, -58], [30, -100], [-60, -112], [-96, -60], [-106, 10], [-140, 10]], sh, 0);
    G.loop([[118, -40], [140, 40], [90, 150 + J * 80], [0, 190 + J * 90], [30, 138 + J * 82], [76, 92 + J * 50], [100, 40 + J * 10]], sh, 0);
    if (soot > .3) { G.ctx().globalAlpha = soot * .55; for (const q of [[-78, 34, 30, 17], [66, 70, 24, 13], [30, -92, 34, 12], [-30, 128, 22, 10]]) { G.dot(q[0], q[1], q[2], q[3], '#6b4a52', 0); G.dot(q[0] + 9, q[1] - 8, q[2] * .6, q[3] * .8, '#6b4a52', 0); } G.ctx().globalAlpha = 1; }
    if (v.bl > .05 && soot < .5) for (const s of [-1, 1]) { const b = v.bl, x = s * 74 + T * 14, y = 46 + J * 14; G.ctx().globalAlpha = min(1, .3 + b * .4); G.dot(x, y, 22 + b * 10, 10 + b * 6, '#ff5a44', 0); G.ctx().globalAlpha = 1; for (let i = -1; i < 2; i++) G.brush([[x + i * 12 + 4, y - 8], [x + i * 12 - 4, y + 8]], 3.5, C.RED); }
    if (gl > .3) { G.ctx().globalAlpha = gl * .5; G.loop([[-96, 20], [-40, 4], [40, 4], [96, 20], [86, 80], [30, 124], [-30, 124], [-86, 80]], C.WHITE, 0); G.ctx().globalAlpha = 1; }
    G.unclip();
  }
  function ears(S) {
    const v = S.v; for (const s of [-1, 1]) {
      const x = s * (112 * v.fw + v.glass * 20) - v.turn * 10 * 1, y = 22; G.loop([[x, y - 18], [x + s * 18, y - 20], [x + s * 16, y + 6], [x, y + 16]], C.SKIN, 5);
      const e = S.ear[s < 0 ? 0 : 1], a = e.a - v.ha * .8; G.push(x + s * 11, y + 12, a, 1);
      G.brush([[0, 0], [0, 26]], 5, C.INK, .8, .8); G.dot(0, 20, 6, 6, C.GOLD, 4); G.dot(0, 48, 25, 25, C.GOLD, 5); G.dot(0, 48, 18, 18, C.WHITE, 0);
      if (!G.isFlat()) { const tt = (S.t + (s > 0 ? 1 : 0)) * 2.1 + (S.tick || 0) * S.t * 2; G.brush([[0, 48], [sin(tt) * 15, 48 - cos(tt) * 15]], 6, C.RED, .7); G.brush([[0, 48], [sin(tt / 9) * 9, 48 - cos(tt / 9) * 9]], 6, C.INK, .7); }
      G.pop();
    }
  }
  // ---------------------------------------------------------------- eyes
  function eye(S, s, o) {
    const v = S.v, L = s < 0, eo = max(0, L ? v.eoL : v.eoR), es = (L ? v.esL : v.esR) * (o && o.s || 1), bh = L ? v.bhL : v.bhR, low = v.low + (L ? v.lowL : v.lowR), T = v.turn, fs = 1 - .2 * T * s, pop = v.pop;
    const X = s * (56 + v.ex + pop * 16) * v.fw + T * 24 + (o ? o.x : 0), Y = -6 + v.ey + v.nod * 14 - pop * 8 + (o ? o.y : 0);
    G.push(X, Y, s * -.3 * v.et, s * es * 1.1 * fs * (1 + pop * .2), es * 1.1 * (1 + pop * .34));
    const prof = (u) => Math.pow(max(0, 1 - Math.pow(abs(u), 2.4)), .8), ly = (u) => low * 25 * prof(u) + 2 - u * 2, uy = (u, e) => lerp(ly(u), -44 * prof(u * .96 - .03) - u * 5 + 2, e), U = [-1, -.72, -.36, 0, .36, .72, 1], W = 46, up = U.map((u) => [u * W, uy(u, eo)]), dn = U.slice(1, -1).reverse().map((u) => [u * W, ly(u)]);
    const sk = C.TEAL, sock = max(1.12, eo + .06);
    // eyeshadow goes all the way up. she was told once it was too much.
    if (!o) { const sp = G.loop([[-50, 6], ...U.slice(1, -1).map((u) => [u * 52, uy(u, sock) - 6 - (u + .6) * 8]), [64, -22], [52, 4], ...dn], sk, 0); { G.clip(sp); G.loop([[-60, -20], [0, -62], [70, -70], [70, -38], [10, -46 - eo * 4], [-50, -8]], '#7be8cf', 0); G.unclip(); G.brush([[-44, -2], ...[-.4, 0, .4, .8].map((u) => [u * 50, uy(u, sock) - 5]), [60, -20]], 3.5, C.TEAL2); } }
    if (eo > .07) {
      const p = up.map((q) => q.slice()); p[0][2] = 1; p[6][2] = 1; const w = G.loop([...p, ...dn], C.WHITE, o ? 4 : 2.4, 6);
      G.clip(w); let gx = clamp(v.gx, -1.2, 1.2) * 21 * s - v.cr * 24, gy = clamp(v.gy, -1.1, 1.1) * 15 - 4 + (1 - min(1, eo)) * 5; const pu = max(.06, v.pu + (L ? 0 : v.puR)), ir = 24 * v.ir;
      if (S.sauce > 2) { gx += sin(S.t * 1.1 + (L ? 0 : 2.4)) * (S.sauce - 2) * 1.8; gy += cos(S.t * .9 + (L ? 0 : 1.7)) * (S.sauce - 2) * 1.3; }
      G.push(gx, gy, 0, s, 1);
      if (v.spiral > .4) { const q = []; for (let i = 0; i < 26; i++) { const a = i * .62 + S.t * -9, r = i * 1.35; q.push([cos(a) * r, sin(a) * r]); } G.brush(q, 8, S.sauce > 3 ? C.RED : C.INK, .6, .9, 4); } else if (v.star > .4) { G.dot(0, 0, ir * 1.2, ir * 1.2, C.GOLD, 4); const q = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + sin(S.t * 7) * .2, r = (i % 2 ? 10 : 23) * (1 + .12 * sin(S.t * 15)); q.push([cos(a) * r, sin(a) * r, 1]); } G.loop(q, C.RED, 3, 2); } else {
        G.dot(0, 0, ir, ir, C.GOLD, 4.5); G.dot(0, ir * .3, ir * .72, ir * .55, '#ffe06a', 0);
        if (v.flame > .4) { const f = sin(S.t * 19) * 4; G.loop([[0 + f, -24, 1], [8, -6], [15, 2], [9, 16], [-9, 16], [-15, 2], [-6, -4]], C.RED, 3.5); } else { if (ir > 17) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; G.brush([[sin(a) * ir * .82, cos(a) * ir * .82], [sin(a) * ir * .98, cos(a) * ir * .98]], 2.6, C.GOLD2, .8, .8, 2); } G.dot(0, 0, 13 * pu, 13.5 * pu, C.INK, 0); }
        G.dot(-9, -11, 6.5 * min(1.3, ir / 22), 7, C.WHITE, 0); G.dot(8, 9, 3, 3, C.WHITE, 0);
      }
      G.pop();
      G.loop([...U.map((u) => [u * 54, uy(u, eo) - 12]), ...U.slice().reverse().map((u) => [u * 54, uy(u, eo) + 6])], 'rgba(28,11,34,.28)', 0); G.unclip();
    }
    // lash line: one fat confident sweep with two spikes. everything twice.
    const q = [[-50, uy(-1, eo) + 4, .3], ...[-.72, -.3, .1, .5, .85].map((u, i) => [u * 47, uy(u, eo) - 1, .7 + i * .16]), [58, uy(.95, eo) - 10, .9], [74, uy(1, eo) - 24, .15]]; G.brush(q, o ? 8 : 13, C.INK, .5, .25);
    if (!o) { const a = uy(.5, eo), b = uy(.85, eo); G.brush([[24, a], [38, a - 12], [48, a - 27]], 7, C.INK, .9, 0); G.brush([[38, b], [54, b - 9], [66, b - 28]], 8, C.INK, .9, 0); if (low > .2) { G.brush([[26, ly(.6)], [34, ly(.6) + 10]], 4, C.INK, .9); G.brush([[12, ly(.3)], [16, ly(.3) + 10]], 4, C.INK, .9); } }
    G.pop();
    if (o) return;
    // brow: drawn on, and free to leave
    G.push(X, Y - 62 - bh * 30 - max(0, eo - 1) * 26 - pop * 18, 0, s * lerp(1, es, .5), 1); const ba = v.ba; if (v.soot > .5) { for (let i = 0; i < 3; i++) G.brush([[-14 + i * 16, 2 - i * 2], [-10 + i * 16 + sin(S.t * 3 + i) * 3, -9], [-14 + i * 16, -19 - sin(S.t * 2 + i) * 5]], 4.5, C.INK, .8, 0); } else G.brush([[-34, 8 + ba * 22, .9], [-12, -4 + ba * 9 - v.bc * 3, 1.3], [18, -10 - ba * 4 - v.bc * 6, 1.1], [52, 6 - ba * 12 + v.bc * 4, .4]], 13, C.INK, .75, .05); G.pop();
    if (v.tear > .05) { // mascara takes the scenic route
      const b = min(1, v.tear); for (const [k, w, l] of [[-.35, 12, 88], [.15, 17, 124], [.55, 10, 70]]) { const x = X + s * k * 44 * es, y = Y + 22 * es; const y2 = y + l * b * (1 + .1 * sin(S.t * 4 + k * 9)); G.brush([[x, y, 1], [x + s * 5 + sin(S.t * 5 + k) * 2, lerp(y, y2, .5), 1], [x + s * 2, y2, 1.2]], w, C.INK, .8, .7); }
      G.tube([[X + s * 6, Y + 24 * es, 6], [X + s * 13, Y + 62, 9 * b + 1], [X + s * 10 + sin(S.t * 6) * 3, Y + 60 + 62 * b, 11 * b + 1]], '#8ff0e0', 3);
    }
  }
  // ---------------------------------------------------------------- mouth
  function mouth(S) {
    const v = S.v, T = v.turn, w = 37 * v.mw, o = v.mo * 46, c = v.mc * 19, sk = v.ms * 13, lp = v.lp, q = v.mq, gl = v.glass, X = v.mx + T * 17, Y = 88 + v.my + v.jaw * 22 + v.nod * 9;
    const U = [-1, -.82, -.5, -.2, 0, .2, .5, .82, 1], pf = (u) => Math.pow(max(0, 1 - Math.pow(abs(u), q)), 1 / min(q, 2.4)), cy = (u) => -c * u * u + c * .35 - sk * u + v.wob * sin(u * 8 + S.t * 17) * 6, tp = (u) => cy(u) - o * .34 * pf(u), bt = (u) => cy(u) + o * .78 * pf(u), bx = (u) => u * w * lerp(1, v.mb, .9);
    G.push(X, Y, v.mr, 1);
    const ut = 9.5 * lp, lt = 13 * lp, lipc = C.RED, I = U.map((u) => [u * w, tp(u)]), J = U.slice(1, -1).reverse().map((u) => [bx(u), bt(u)]);
    if (S.sauce > 2.6) { G.ctx().globalAlpha = .55; G.brush([[w * .8, tp(.8) - 4], [w * 1.25, tp(1) - 12 * v.ms - 10], [w * 1.25 + 20 + S.sauce * 3, tp(1) - 20]], 16, C.RED, .8, .1); G.ctx().globalAlpha = 1; } // lipstick has left the lips
    const top = U.map((u) => [u * (w + 5), tp(u) - ut * (u === 0 ? .62 : abs(u) < .3 ? 1.12 : abs(u) < .6 ? .82 : abs(u) < .9 ? .4 : 0)]), bot = U.slice(1, -1).reverse().map((u) => [bx(u) * 1.02, bt(u) + lt * Math.pow(1 - u * u, .6)]);
    top[0][2] = top[8][2] = 1; G.loop([...top, ...bot], lipc, 4.2, 5);
    if (o > 2.5) {
      const a = I.map((k) => k.slice()); if (q < 4) a[0][2] = a[8][2] = 1; const m = G.loop([...a, ...J], C.MOUTH, 2.6, 5);
      G.clip(m);
      if (v.to < 1) { const ty = bt(0) - o * .2 - v.to * 8; G.loop([[-w * .7, bt(0) + 20], [-w * .55, ty + 4], [0, ty - 6], [w * .55, ty + 4], [w * .7, bt(0) + 20]], '#ff6f61', 3); }
      const th = max(0, v.te) * 17 + v.gr * o * .62; if (v.te > .05 || v.gr > .1) { const t = G.loop([...U.map((u) => [u * w * 1.1, tp(u) - 8]), ...U.slice().reverse().map((u) => [u * w * 1.06, tp(u) + th * (.5 + .5 * Math.sqrt(1 - u * u * .98))])], C.WHITE, 2.4, 4);
        if (v.gr > .3) { G.loop([...U.map((u) => [u * w * 1.1, tp(u) + th * (.5 + .5 * Math.sqrt(1 - u * u * .98)) + 2]), ...U.slice().reverse().map((u) => [u * w * 1.1, bt(u) + 8])], C.WHITE, 2.4, 4); for (let i = -4; i < 5; i++) { const x = (i + .5) / 4.6 * w; G.brush([[x * 1.02, tp(0) - 18], [x, lerp(tp(0), bt(0), .5)], [x * .98, bt(0) + 14]], 3.2, C.INK, .9, .9, 3); } }
        const gx = w * .42; if (v.gr < .3) { G.brush([[gx, tp(.4) - 4], [gx, tp(.4) + th]], 2.5, C.INK, .9, .9, 2); G.loop([[gx + 1, tp(.4) - 4], [gx + 12, tp(.6) - 4], [gx + 12, tp(.6) + th * .9], [gx + 2, tp(.4) + th * .98]], C.GOLD, 0, 2); } }
      G.unclip();
    } else G.brush([[-w - 6, tp(-1) - 2, .5], [-w * .5, tp(-.5) + 1, 1], [0, cy(0) + 1, 1], [w * .5, tp(.5) + 1, 1], [w + 8, tp(1) - 3, .7]], 5.5, C.INK, .5, .5);
    G.brush([[-w * .34, bt(0) + lt * .62], [-w * .05, bt(0) + lt * .74]], 5 * lp, C.WHITE, .5, .2);
    for (const s of [-1, 1]) G.brush([[s * (w + 4), tp(s) - 6], [s * (w + 11), tp(s) - 1], [s * (w + 8), tp(s) + 7]], 5, C.INK, .4, .1); // dimples
    if (v.to > .15) { const l = v.to; G.tube([[0, bt(0) - 10, 15 + l * 3], [3 + sin(S.t * 4) * 3, bt(0) + 14 + l * 14, 18 + l * 3], [8 + sin(S.t * 4 - .6) * 9, bt(0) + 12 + l * 52, 15 + l * 3]], '#ff6f61', 4.2); G.brush([[0, bt(0)], [6, bt(0) + l * 46]], 4.5, '#b8202c'); }
    if (v.drool > .1) { const dl = v.drool * (46 + 16 * sin(S.t * 2.2)); G.tube([[w * .6, bt(.6) - 2, 7], [w * .62, bt(.6) + 8, 3.4], [w * .6 + sin(S.t * 5) * 4, bt(.6) + dl * .6, 2.6], [w * .6 + sin(S.t * 5 - .8) * 8, bt(.6) + dl, 9]], '#5fe3d6', 3); };
    if (lp > 1.6 && v.mw < .6) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) G.brush([[s * (w + 16 + i * 5), -14 + i * 14], [s * (w + 26 + i * 4), -20 + i * 22]], 4, C.INK);
    G.pop();
  }
  function features(S) {
    const v = S.v, T = v.turn, sc = S.sauce;
    // nose: two strokes
    const nx = T * 27, ny = 44 + v.nod * 14 + v.jaw * 4, n = v.nose; if (v.glass > .4) { G.loop([[nx - 22, ny - 4], [nx - 10, ny - 20], [nx + 10, ny - 20], [nx + 22, ny - 4], [nx + 10, ny + 8], [nx - 10, ny + 8]], C.SKIN2, 4); for (const s of [-1, 1]) G.dot(nx + s * 8, ny - 4, 4, 5, C.INK, 0); } else { G.loop([[nx - 2, ny - 26], [nx + 15 + n * 8, ny], [nx + 4, ny + 7], [nx - 13 - n * 8, ny + 2]], C.SKIN2, 0); G.brush([[nx - 14 - n * 8, ny + 1], [nx - 3, ny + 8 + n * 6], [nx + 12 + n * 8, ny], [nx + 9 + n * 6, ny - 10]], 6, C.INK, .3, .2); }
    mouth(S);
    // beauty mark, and its understudy
    G.dot(T * 14 + 58, 76 + v.jaw * 18, 4.6, 4.6, C.INK, 0); G.dot(T * 14 + 70, 88 + v.jaw * 18, 3.4, 3.4, C.INK, 0);
    const order = T < 0 ? [1, -1] : [-1, 1];
    if (sc > 4.3 && !G.isFlat()) { const k = clamp((sc - 4.3) * 2, 0, 1); for (const s of order) eye(S, s, { x: s * 20, y: 26 + 30 * k, s: .5 * k + .05 }); } // seconds of the eyes
    for (const s of order) eye(S, s);
    if (v.vein > .3) { G.push(74, -104, .2 + sin(S.t * 20) * .05, .9 * v.vein); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; G.brush([[cos(a) * 8 - sin(a) * 20, sin(a) * 8 + cos(a) * 20], [cos(a) * 9 + sin(a) * 0, sin(a) * 9], [cos(a) * 24 + sin(a) * 6, sin(a) * 24 - cos(a) * 6]], 9, C.RED, .5, .3); } G.pop(); }
    if (v.sweat > .2) for (let i = 0; i < 3; i++) { const u = (S.t * .9 + i * .37) % 1, x = [-96, 102, 88][i], y = -50 + i * 20 + u * 70; G.loop([[x, y - 15, 1], [x + 8, y], [x, y + 8], [x - 8, y]], '#b9fff2', 3.4, 4); }
  }
  /** Draw her. part: 'back' before the counter, 'front' after it; flat = one-colour echo. */
  K.draw = function (S, part, flat) {
    const v = S.v; if (flat) G.flat(flat);
    const h = headAt(v), hx = h.x + (v.shake ? sin(S.t * 91) * v.shake * 5 : 0), hy = h.y + (v.shake ? cos(S.t * 77) * v.shake * 4 : 0);
    if (part !== 'front') torso(S);
    if (part !== 'back') {
      const AL = arm(S, -1), AR = arm(S, 1), fl = v.lf > .5, fr = v.rf > .5, bt = v.boat > .5 ? 1 : 0;
      for (const A of [AL, AR]) { if (A.L ? fl : fr) { if (v.lean < .8) drawArm(S, A, 1); } else { drawArm(S, A); hand(S, A, A.L ? 0 : bt); } }
      // smear: the head stretches along its own velocity
      const sp = Math.hypot(S.hv[0], S.hv[1]), k = clamp((sp - 260) / 5200, 0, .5), va = Math.atan2(S.hv[1], S.hv[0]), sq = clamp(v.sq, -.5, .9);
      let m = G.mat(hx, hy, h.a, h.s * (1 - sq * .62), h.s * (1 + sq)); if (k > 0) m = G.mul(G.mul([1, 0, 0, 1, hx, hy], G.mul(G.mul(G.mat(0, 0, va, 1, 1), [1 + k, 0, 0, 1 - k * .45, 0, 0]), G.mat(0, 0, -va, 1, 1))), G.mul([1, 0, 0, 1, -hx, -hy], m));
      const ml = v.melt, tw = v.twist, warp = ml > .02 || abs(tw) > .02 ? (x, y, o) => { if (tw) { const r = Math.hypot(x, y), a = tw * Math.exp(-r * r / 14000) * 1.6, C0 = cos(a), S0 = sin(a), X = x * C0 - y * S0; y = x * S0 + y * C0; x = X; } if (ml > 0) { const d = clamp((y + 90) / 200, 0, 1.4); y += ml * d * d * (34 + 34 * sin(x * .052 + 1.2 + S.t * .8)); x += ml * d * 9 * sin(y * .04 + S.t * 1.4); } o[0] = x; o[1] = y; } : null;
      G.frame(m, warp); hairBack(S); G.unframe();
      const order = [6, 5, 4, 3, 2]; for (const i of order) lock(S, i);
      G.frame(m, warp); ears(S); faceShape(S); G.unframe();
      G.frame(m, warp); hairFront(S); if (!flat) features(S); G.unframe();
      lock(S, 1); lock(S, 0);
      for (const A of [AL, AR]) { if (A.L ? fl : fr) { drawArm(S, A, 2); hand(S, A, A.L ? 0 : bt); } }
    }
    if (flat) G.flat(null);
  };
})();
