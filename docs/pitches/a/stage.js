// The lounge, the pan, the egg with two yolks, the words.
(function () {
  'use strict';
  const K = window.PITCH, G = K.G, C = K.C, { clamp, lerp } = K, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  const BG = [['#0b6f6d', '#0f827d'], ['#12988a', '#23ad9b'], ['#8de6cf', '#b4f3e0'], ['#ff8a5c', '#ffa77e'], ['#ffc81f', '#ffe071'], ['#fff0d0', '#ff5a48']];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join()})`; };
  const serif = 'italic 900 ', SF = '"Bodoni 72","Didot","Bodoni MT","Playfair Display",Georgia,"Liberation Serif",serif', HF = 'Impact,"Haettenschweiler","Arial Narrow",Anton,"Liberation Sans Narrow",sans-serif';
  K.stage = {
    back(c, g, x0, w) {
      const s = g.sauceV, i = Math.min(4, Math.floor(s)), k = clamp(s - i, 0, 1), a = mix(BG[i][0], BG[i + 1][0], k), b = mix(BG[i][1], BG[i + 1][1], k), cx = 800, cy = 330, t = g.t;
      c.fillStyle = a; c.fillRect(x0, -60 - (g.view ? g.view.oy : 0) * 1.2, w, 1000 + (g.view ? g.view.oy : 0) * 1.2); c.fillStyle = b; const n = s > 4.5 ? 12 : 18, tw = s < 1.5 ? 0 : (s - 1.5) * .0011, wob = s > 2 ? (s - 2) * .05 : 0, pulse = 1 + .05 * Math.abs(sin(g.beat * Math.PI));
      c.beginPath(); for (let j = 0; j < n; j++) for (let side = 0; side < 2; side++) for (let r = 0; r <= 40; r++) { const R = (side ? 40 - r : r) * 29.5 * pulse, A = (j + side * .5) / n * TAU + t * (.05 + s * .07) + R * tw + sin(R * .008 - t * 2.4) * wob; const X = cx + cos(A) * R, Y = cy + sin(A) * R; r || side ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.fill();
      // curtains, drawn with the same brush as her
      G.setBoil(g.boil, 1, 1); for (const sd of [-1, 1]) { const ex = sd < 0 ? x0 : x0 + w, q = (n) => ex - sd * (n + sin(t * 1.1 + n) * 5); G.loop([[ex + sd * 60, -60], [q(150), -60], [q(170), 120], [q(110), 360], [q(62), 520], [q(120), 700], [q(130), 960], [ex + sd * 60, 960]], s > 2.5 && s < 3.6 ? C.TEAL2 : C.RED2, 7); for (const n of [30, 70, 112]) G.brush([[q(n + 14), -40], [q(n + 10), 200], [q(n * .5 + 8), 500], [q(n * .9), 860]], 11, 'rgba(28,11,34,.45)'); G.tube([[q(-20), 500, 15], [q(40), 530, 15], [q(80), 512, 12]], C.GOLD, 6); }
    },
    /** Her halo is the kitchen clock, and the kitchen clock is the danger gauge. */
    clock(g) {
      const c = G.ctx(), x = 800 + g.S.v.x * .5, y = 318 + g.S.v.y * .5, R = 330 * (1 + .012 * Math.abs(sin(g.beat * Math.PI))), h = g.heat, full = g.maxEnd; G.dot(x, y, R + 22, R + 22, C.INK, 0); c.save(); c.translate(x, y); c.lineWidth = 40;
      const arc = (a, b, col) => { c.strokeStyle = col; c.beginPath(); c.arc(0, 0, R - 8, a * TAU - Math.PI / 2, b * TAU - Math.PI / 2); c.stroke(); };
      arc(0, .3, C.CREAM); arc(.3, .55, '#7be8cf'); arc(.55, .75, C.GOLD); arc(.75, 1, (g.t * 6 | 0) % 2 && h > .75 ? C.WHITE : C.RED);
      c.fillStyle = h > .75 ? '#ffd9b0' : '#fff6e2'; c.beginPath(); c.arc(0, 0, R - 34, 0, TAU); c.fill(); c.restore();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, w = i % 3 ? 7 : 13; G.brush([[x + sin(a) * (R - 48), y - cos(a) * (R - 48)], [x + sin(a) * (R - 84), y - cos(a) * (R - 84)]], w, C.INK, .9, .6, 2); }
      const A = clamp(h, 0, 1.02) * TAU + (h > .75 ? sin(g.t * 60) * .012 : 0); for (const [d, w, col] of [[-.075, 13, C.TEAL2], [0, 20, C.INK]]) G.brush([[x, y], [x + sin(A + d) * (R * .5), y - cos(A + d) * (R * .5)], [x + sin(A + d) * (R + 4), y - cos(A + d) * (R + 4)]], w, col, 1, .35, 3);
    },
    counter(c, g, x0, w) { G.loop([[x0 - 60, 806, 1], [x0 + w + 60, 806, 1], [x0 + w + 60, 990, 1], [x0 - 60, 990, 1]], C.CREAM, 7, 2); G.brush([[x0, 820], [800, 823], [x0 + w, 820]], 7, '#e2b577', .8, .8); for (let i = 0; i < 9; i++) G.brush([[x0 + w * i / 9 + 20, 852 + (i * 37) % 30], [x0 + w * i / 9 + 130, 855 + (i * 37) % 30]], 4, '#ecc891'); },
    pan(g) {
      const t = g.t, h = g.heat, hot = clamp((h - .55) * 2.2, 0, 1), jx = sin(t * 63) * hot * 3.5, x = 800 + jx, y = 836 + cos(t * 71) * hot * 2 - g.panJ, fire = g.fire;
      // burner
      for (let i = 0; i < 13; i++) { const a = i / 12 * 2 - 1, f = (16 + hot * 26) * (1 + .4 * sin(t * 17 + i * 2.3)) * Math.sqrt(1.1 - a * a); G.loop([[800 + a * 190 - 13, 898], [800 + a * 205, 884 - f, 1], [800 + a * 190 + 13, 898], [800 + a * 190, 908]], hot > .5 ? C.RED : C.TEAL, 3.5, 4); }
      G.tube([[x + 186, y + 26, 19], [x + 290, y + 48, 17], [x + 430, y + 84, 24]], C.INK, 5); G.brush([[x + 210, y + 22], [x + 300, y + 40], [x + 420, y + 72]], 7, C.TEAL2);
      G.dot(x, y + 16, 214, 60, C.INK, 5); G.dot(x, y, 214, 56, '#3b2440', 5); G.dot(x, y + 5, 192, 45, h > .75 ? '#5d1330' : '#26122f', 0); G.brush([[x - 196, y - 6], [x - 140, y - 37], [x - 40, y - 50]], 8, C.TEAL);
      const drop = g.eggDrop, ey = y + 2 - drop, sq = g.eggSq, wb = (i) => 1 + .05 * sin(t * (6 + hot * 20) + i * 1.9) * (1 + hot * 2);
      if (!g.burnt) {
        const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; p.push([x + cos(a) * 168 * wb(i) * (1 - sq * .4), ey + sin(a) * 36 * wb(i + 3) * (1 + sq)]); } G.loop(p, h > .75 ? '#ffe9bd' : C.WHITE, 5);
        if (h > .4) { const c = G.ctx(); c.globalAlpha = clamp((h - .4) * 1.6, 0, 1); G.brush([p[2], p[3], p[4], p[5], p[6]].map((q) => [q[0], q[1] - 4]), 10, h > .75 ? '#9a3c10' : C.GOLD2, .4, .4); c.globalAlpha = 1; }
        g.yolk.forEach((k, i) => { if (!k.in) return; yolk(g, x + (i ? 68 : -68), ey - 10, i, 1 + sq); });
      } else { G.loop([[x - 150, y + 6], [x - 90, y - 18], [x, y - 8], [x + 80, y - 22], [x + 150, y + 4], [x + 60, y + 26], [x - 70, y + 24]], '#3a1a1a', 4); }
      for (let i = 0; i < 9; i++) { const u = (t * (1.6 + hot * 2) + i * .37) % 1, a = i * 2.4, r = 150 + 40 * u; G.dot(x + cos(a) * r, y + sin(a) * 34 - sin(u * Math.PI) * (26 + hot * 60), 4.5 * (1 - u) + 1, 0, h > .75 ? C.GOLD : C.WHITE, 2.5); }
      // steam is two brush strokes, always in pairs
      if (h > .1) for (let i = 0; i < 2 + hot * 4; i++) { const u = (t * .42 + i * .5) % 1, sx = x + (i % 2 ? 1 : -1) * (170 + i * 9), c = G.ctx(); c.globalAlpha = (1 - u) * (.35 + hot * .4); G.brush([[sx, y - 30 - u * 90], [sx + sin(t * 2 + i) * 24, y - 80 - u * 130], [sx - sin(t * 2.3 + i) * 26, y - 130 - u * 170]], 18 * (1 + hot), C.WHITE); c.globalAlpha = 1; }
      if (fire > 0) flames(x, y, fire, t);
    },
    flames, yolk, word, text, bubble, hud,
    vignette(c, g, x0, w) { const d = g.danger; if (d > .02) { c.globalAlpha = d * .4; const gr = c.createRadialGradient(800, 450, 380, 800, 450, w * .62); gr.addColorStop(0, 'rgba(255,56,32,0)'); gr.addColorStop(1, '#ff3820'); c.fillStyle = gr; c.fillRect(x0, -20, w, 940); c.globalAlpha = 1; } },
    speed(c, g, x0, w, k) { if (k < .02) return; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + ((g.boil * 1.7 + i * i * .13) % .2), r0 = 560 + (i * 97 + g.boil * 61) % 160; G.brush([[800 + cos(a) * 1150, 450 + sin(a) * 900], [800 + cos(a) * r0 * 1.2, 450 + sin(a) * r0 * .75]], 34 * k, C.INK, 1, 0, 2); } },
  };
  function yolk(g, x, y, mine, s) {
    const h = g.heat, hot = clamp((h - .7) * 3, 0, 1), b = 1 + .05 * sin(g.t * 8 + mine * 2) + hot * .16 * (1 + sin(g.t * 34 + mine)); const r = 33 * b;
    G.dot(x, y - 4, r * (2 - s * .9), r * .84 * s, mine ? C.GOLD : C.RED, 4.5); G.dot(x - 11, y - 15, 9, 5, C.WHITE, 0); if (hot > 0) { const c = G.ctx(); c.globalAlpha = hot * (.4 + .4 * sin(g.t * 30)); G.dot(x, y - 4, r * .7, r * .55, C.WHITE, 0); c.globalAlpha = 1; }
    G.brush([[x + 8, y - 20], [x + 13, y - 74]], 6, C.INK, .9, .9, 2); G.loop([[x + 12, y - 76, 1], [x + 54, y - 70 + sin(g.t * 7) * 4, 1], [x + 50, y - 48 + sin(g.t * 7) * 4, 1], [x + 9, y - 50, 1]], mine ? C.TEAL : C.CREAM, 3.5, 3); text(mine ? 'YOU' : 'ME', x + 31, y - 61, 17, mine ? C.WHITE : C.RED2, HF, 0, .06);
  }
  function flames(x, y, f, t) { for (const [n, w, hh, col] of [[7, 60, 430, C.RED], [6, 46, 300, C.GOLD], [5, 30, 180, C.WHITE]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1), X = x + a * 160, H = hh * f * (1 - a * a * .5) * (.8 + .3 * sin(t * 13 + i * 2.6)), s = sin(t * 11 + i * 1.7) * 26; G.loop([[X - w, y + 8], [X - w * .7 + s * .3, y - H * .45], [X + s, y - H, 1], [X + w * .6 + s * .4, y - H * .4], [X + w, y + 8], [X, y + 26]], col, col === C.RED ? 7 : 0, 5); } }
  function text(s, x, y, size, col, font, ang, skew, align) { const c = G.ctx(); c.save(); c.translate(x, y); if (ang) c.rotate(ang); if (skew) c.transform(1, skew, 0, 1, 0, 0); c.font = (font === SF ? serif : '900 ') + size + 'px ' + (font || HF); c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
  /** Stage word: each letter lands on its own, and everything lands twice. */
  function word(s, x, y, size, col, age, life, t) {
    if (age > life || age < 0) return; const c = G.ctx(); c.font = '900 ' + size + 'px ' + HF; const W = [...s].map((h) => c.measureText(h).width * 1.04), tot = W.reduce((a, b) => a + b, 0);
    for (let e = 1; e >= 0; e--) { let X = x - tot / 2; [...s].forEach((h, i) => { const a = age - i * .035 - e * .1; if (a > 0) { const k = 1 + 1.5 * Math.exp(-a * 13) * cos(a * 26), out = clamp((age - life + .25) * 4, 0, 1); c.save(); c.translate(X + W[i] / 2 + e * 9, y + e * 10 + sin(t * 9 + i) * 5 - out * 60); c.rotate(sin(t * 5 + i * 1.4) * .07); c.scale(k * (1 - out), k * (1 + .2 * Math.exp(-a * 8)) * (1 - out)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .2; c.strokeStyle = C.INK; c.strokeText(h, 0, size * .04); c.fillStyle = e ? C.RED2 : col; c.fillText(h, 0, 0); c.restore(); } X += W[i]; }); }
  }
  function bubble(b, t, x0, w) {
    const c = G.ctx(), a = b.age, out = clamp((a - b.life + .16) * 6, 0, 1), k = (1 - Math.exp(-a * 16) * cos(a * 24)) * (1 - out); if (k < .02) return; c.font = serif + '42px ' + SF;
    const mw = 290, L = [[]]; let cur = 0; for (const wd of b.text.split(' ')) { const m = c.measureText(wd + ' ').width; if (cur + m > mw && cur) { L.push([]); cur = 0; } L[L.length - 1].push(wd); cur += m; }
    const lines = L.map((l) => l.join(' ')), W = Math.max(...lines.map((l) => c.measureText(l).width)) / 2 + 38, H = lines.length * 23 + 34, X = clamp(b.x, x0 + W + 26, x0 + w - W - 26), Y = b.y + sin(t * 1.7) * 4, s = b.side;
    G.push(X, Y, sin(t * 1.3) * .015 - s * .03, k, k); const j = (i) => sin(t * 2.2 + i * 2) * 4;
    G.loop([[-W + 20, -H + j(1)], [0, -H - 9 + j(2)], [W - 16, -H + 4 + j(3)], ...(s > 0 ? [[W + j(4), 0], [W - 20, H + j(5)], [10, H + 7], [-W * .5, H + 4, 1], [-W - 54, H + 34, 1], [-W + 16, H - 14, 1], [-W + 2, H * .3]] : [[W + j(4), H * .2], [W - 10, H - 14, 1], [W + 54, H + 34, 1], [W * .5, H + 4, 1], [-W * .2, H + 7], [-W + 10, H - 4 + j(5)]]), [-W + j(6), 0]], b.shout ? C.GOLD : C.WHITE, 7); G.pop();
    c.save(); c.translate(X, Y); c.rotate(sin(t * 1.3) * .015 - s * .03); c.scale(k, k); const vis = Math.floor(a * 34); let n = 0; lines.forEach((l, i) => { const y = (i - (lines.length - 1) / 2) * 46, seen = l.slice(0, Math.max(0, vis - n)); n += l.length + 1; const lx = -c.measureText(l).width / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = serif + '42px ' + SF; const echo = l.slice(0, Math.max(0, vis - n - 4 + l.length)); c.fillStyle = 'rgba(0,191,166,.55)'; c.fillText(echo, lx + 4, y + 4); c.fillStyle = C.INK; c.fillText(seen, lx, y); }); c.restore();
  }
  function hud(c, g, x0, w) {
    const t = g.t, pop = (k) => 1 + .5 * Math.exp(-k * 6) * cos(k * 22);
    const L = x0 + 34, R = x0 + w - 34; text('HER SAUCE', L + 4, 40, 38, C.INK, HF, 0, 0, 'left'); text('HER SAUCE', L, 36, 38, C.CREAM, HF, 0, 0, 'left'); text('YOUR NERVE', R + 4, 40, 38, C.INK, HF, 0, 0, 'right'); text('YOUR NERVE', R, 36, 38, C.CREAM, HF, 0, 0, 'right');
    for (let i = 0; i < 5; i++) { const on = g.sauce > i, k = g.sauce === i + 1 ? pop(g.sauceAge) : 1, wv = on ? sin(t * 4 + i) * .08 : 0; G.push(L + 22 + i * 49, 92, wv, k, k); G.loop([[0, -30, 1], [17, 0], [11, 19], [-11, 19], [-17, 0]], on ? '#a3480c' : 'rgba(255,240,208,.35)', 5); if (on) G.brush([[-8, -2], [-6, 9]], 6, C.GOLD, .9, .5, 2); G.pop(); }
    for (let i = 0; i < 5; i++) { const on = g.nerve > i, k = g.nerve === i ? pop(g.nerveAge) : 1; G.push(R - 24 - i * 54, 92, on ? sin(t * 3 + i) * .06 : .5, k, k); if (on) { G.loop([[0, -24], [20, -12], [24, 8], [8, 20], [-14, 20], [-24, 2], [-16, -16]], C.WHITE, 5); G.dot(1, -1, 10, 10, C.GOLD, 3.5); } else { G.loop([[-20, 4], [-12, -8], [-3, 2, 1], [6, -8, 1], [14, 0, 1], [20, 4], [10, 20], [-10, 20]], 'rgba(255,240,208,.4)', 4); } G.pop(); }
  }
  K.HF = HF; K.SF = SF;
})();
