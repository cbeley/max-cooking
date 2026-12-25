// The Tasteburst Judge on screen (MAX-044): an anime panel slams in, Saffron tastes, and the flavour blows her coat clean off
// (into croissants; she always packs a spare). The timeline runs on g.judge.t, so pausing pauses her. Reads MAX.game only. Owner: gameplay engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), TAU = Math.PI * 2, OUT = '#2b1030';
  const FONT = '"Archivo Black","Arial Black","Helvetica Neue",Impact,sans-serif';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const backOut = (k) => { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); };
  const TASTE = 0.45, BURST = 1.3, SPARE = 2.35, OUTT = 3.0;
  let now = 0, last = 0, bt = 0, she = null, mood = '', shown = null, bits = [], burst = false;

  function txt(c, s, x, y, size, fill, lw) { c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw || size * 0.26; c.strokeStyle = OUT; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
  function fit(c, s, size, w) { c.font = '900 ' + size + 'px ' + FONT; const m = c.measureText(s).width; return m > w ? size * (w / m) : size; }
  /** The pieces of coat: cream shards and pastries, thrown from her chest at the burst. */
  function coatBurst(x, y) {
    bits = []; for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 3.4, v = 500 + Math.random() * 700; bits.push({ x0: x, y0: y, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r0: Math.random() * TAU, r: 0, vr: (Math.random() - 0.5) * 14, k: i % 3, s: 0.7 + Math.random() * 0.6 }); }
  }
  function drawBit(c, b) {
    const A = MAX.art; c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(b.s, b.s);
    if (b.k === 0) { A.poly(c, [[-22, -14], [18, -20], [24, 10], [-6, 22], [-20, 8]], '#fffaf2', 4); A.blob(c, 4, 2, 4, 4, '#ffc233', 2); } // a scrap of white coat with a gold button
    else if (b.k === 1) { c.beginPath(); c.moveTo(-26, 8); c.quadraticCurveTo(0, -34, 26, 8); c.quadraticCurveTo(0, -6, -26, 8); A.ink(c, '#e8a33a', 4); for (const q of [-10, 0, 10]) { c.beginPath(); c.moveTo(q, -12); c.lineTo(q * 1.3, 4); c.lineWidth = 2.5; c.strokeStyle = '#a8641f'; c.stroke(); } } // croissant
    else { A.rr(c, -30, -8, 60, 16, 8, '#e8b05a', 4); for (const q of [-14, 0, 14]) { c.beginPath(); c.moveTo(q - 4, -4); c.lineTo(q + 4, 4); c.lineWidth = 2.5; c.strokeStyle = '#a8641f'; c.stroke(); } } // a little baguette
    c.restore();
  }
  function lines(c, cx, cy, n, col, spin, a) { c.save(); c.globalAlpha = a; c.translate(cx, cy); c.rotate(spin); c.fillStyle = col; for (let i = 0; i < n; i++) { const g = (i / n) * TAU, w = 0.012 + (i % 3) * 0.008; c.beginPath(); c.moveTo(Math.cos(g - w) * 160, Math.sin(g - w) * 160); c.lineTo(Math.cos(g) * 1400, Math.sin(g) * 1400); c.lineTo(Math.cos(g + w) * 160, Math.sin(g + w) * 160); c.closePath(); c.fill(); } c.restore(); }

  MAX.on('judge', (d) => {
    if (!d || MAX.headless) return; const fx = MAX.fx, au = MAX.audio;
    if (d.what === 'taste') { burst = false; bits = []; if (fx) { fx.shake(0.3); if (fx.flash) fx.flash('#ffd0ea', 0.3); } if (au && au.sfx) au.sfx('maxready'); }
  });
  MAX.on('shiftstart', () => { she = null; bits = []; burst = false; });

  function over(c, g) {
    const q = g.judge; if (!q) { shown = null; return; } const dt = shown === q ? clamp(q.t - last, 0, 0.1) : 0; last = q.t; // her own clock is the sim's: pausing pauses her
    const t = q.t, C = MAX.art.cast && MAX.art.cast.saffron; if (shown !== q) { shown = q; she = C ? C.create({ seed: 44, idle: false }) : null; mood = ''; if (she) she.settle('smug', { t: 0 }); }
    const inK = backOut(t / 0.35), outK = ease((t - OUTT) / 0.4), a = clamp(t / 0.15, 0, 1) * (1 - outK), boom = t >= BURST, bk = clamp((t - BURST) / 0.2, 0, 1);
    if (boom && !burst) { burst = true; coatBurst(1060, 560); const fx = MAX.fx; if (fx) { if (fx.flash) fx.flash('#ffffff', 0.8); fx.shake(1); fx.hitstop(0.1); fx.burst('confetti', 1060, 520, { n: 40, power: 1.6 }); fx.burst('stars', 1060, 460, { n: 24, power: 1.5 }); } if (MAX.audio && MAX.audio.sfx) MAX.audio.sfx('taco_catch'); }
    // the panel: a slanted strip across the kitchen, speed lines inside, then a sunburst for the burst
    c.save(); c.globalAlpha = 0.5 * a; c.fillStyle = '#1a0820'; c.fillRect(0, 130, 1600, 770); c.restore();
    c.save(); const top = 250, bot = 870, sk = 90, slide = (1 - inK) * 1700 + outK * -1700; c.translate(slide, 0); const panel = () => { c.beginPath(); c.moveTo(120 + sk, top); c.lineTo(1640, top - 40); c.lineTo(1640, bot + 40); c.lineTo(120, bot + 30); c.closePath(); }; panel(); c.save(); c.clip();
    c.fillStyle = boom ? '#fff2a0' : '#ffd0ea'; c.fillRect(0, 0, 1600, 900);
    if (boom) { lines(c, 1060, 460, 28, '#ffd23f', now * 0.4, 1); lines(c, 1060, 460, 28, '#ff9ccb', -now * 0.3, 0.6); c.globalAlpha = 0.8; for (let i = 0; i < 40; i++) { const g0 = i * 2.39, r0 = ((now * 300 + i * 61) % 900); MAX.art.blob(c, 1060 + Math.cos(g0) * r0, 460 + Math.sin(g0) * r0 * 0.7, 4, 4, i % 2 ? '#fff' : '#ff5fb4', 0); } c.globalAlpha = 1; }
    else lines(c, 1060, 500, 40, '#fff', 0, 0.75);
    if (she) {
      const want = t < TASTE ? 'smug' : t < BURST - 0.35 ? 'taste' : t < BURST ? 'hmm' : t < 2.9 ? 'burst' : 'wink';
      if (want !== mood) { mood = want; she.act(want); } she.update(dt, { gaze: [-0.4, 0.1] });
      const shake = boom && t < BURST + 0.5 ? Math.sin(now * 60) * 8 * (1 - (t - BURST) / 0.5) : 0, z = 1 + bk * 0.08;
      she.draw(c, { x: 1060 + shake, y: 730, scale: 0.9 * z, lw: 1.3, floor: 400 });
    }
    c.restore(); panel(); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.restore();
    if (a <= 0.02) return; c.save(); c.globalAlpha = a; const sl = (1 - inK) * 900 + outK * -1700;
    // name card
    c.save(); c.translate(430 + sl, 330); c.rotate(-0.05); MAX.art.rr(c, -230, -44, 460, 88, 16, '#ff3d9e', 6); txt(c, 'TASTE TEST!', 0, -12, 40, '#fff6a8', 10); txt(c, 'SAFFRON SPARKLE, TASTEBURST JUDGE', 0, 24, 17, '#fff', 5); c.restore();
    if (!boom) { const dots = '.'.repeat(1 + (Math.floor(t * 4) % 3)); if (t > TASTE) txt(c, '*sip*' + dots, 520 + sl, 520, 54, '#fff', 12); }
    else {
      const pop = backOut((t - BURST) / 0.25), sz = fit(c, q.line, 64, 820); c.save(); c.translate(560, 520); c.rotate(-0.06); c.scale(pop, pop); txt(c, 'TASTEBURST!!!', 0, -70, 86, 'hsl(' + ((now * 500) % 360) + ' 100% 62%)', 18); txt(c, q.line, 0, 20, Math.min(sz, 46), '#fff', 11); c.restore();
      txt(c, '+' + q.bonus + '  TASTEBURST BONUS', 560, 640, 30, '#7ee04a', 8);
      if (t > BURST + 0.45) { const k = backOut((t - BURST - 0.45) / 0.2); c.save(); c.translate(800, 812); c.scale(k, k); MAX.art.rr(c, -400, -26, 800, 52, 26, OUT, 0); txt(c, t < SPARE ? q.coat + '!' : '(DON\'T WORRY. SHE ALWAYS PACKS A SPARE.)', 0, 1, t < SPARE ? 26 : 24, t < SPARE ? '#ffd23f' : '#fff', 6); c.restore(); }
    }
    c.restore();
    const u = t - BURST; if (u > 0) for (const b of bits) { b.x = b.x0 + b.vx * u; b.y = b.y0 + b.vy * u + 700 * u * u; b.r = b.r0 + b.vr * u; if (b.y < 960) drawBit(c, b); }
  }
  MAX.drawJudge = { over, tick(t) { now = t; } };
})();
