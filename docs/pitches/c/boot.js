// Page start: the live duel, or ?sheet. Options: ?sauce=0..5 &face=<name> &t=<seconds> (with t the picture is frozen) &mood=<palette> &bare
(function () {
  'use strict';
  const E = window.ENC, q = E.PARAMS, cv = document.getElementById('c'), c = cv.getContext('2d'), num = (k, d) => (q.has(k) ? +q.get(k) : d);
  const sauce = Math.max(0, Math.min(5, Math.round(num('sauce', 0)))), face = E.FACES[q.get('face')] ? q.get('face') : null;
  if (q.has('sheet')) return sheet();
  const w = (E.world = E.World({ sauce, face, still: !!face, mood: q.get('mood') || (sauce >= 5 ? 'divine' : null), seed: num('seed', q.has('t') ? 7 : Date.now() % 1000), clk: face ? num('clk', 0.83) : null, ghost: face ? 0.9 : 0, r: q.get('r'), b: q.get('b') }));
  let W = 1600, k = 1, res = Math.min(2, window.devicePixelRatio || 1), slow = 0;
  function size() { const iw = innerWidth, ih = innerHeight, s = Math.min(ih / 900, iw / 760); cv.width = Math.round(iw * res); cv.height = Math.round(ih * res); cv.style.width = iw + 'px'; cv.style.height = ih + 'px'; k = s; W = iw / s; E.headroom = ih / s - 900; }
  const toWorld = (e) => [(e.clientX - innerWidth / 2) / k, (e.clientY - (innerHeight - 900 * k)) / k];
  function paint() { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a0410'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(k * res, 0, 0, k * res, cv.width / 2, cv.height - 900 * k * res); w.draw(c, W, q.has('bare')); }
  addEventListener('resize', () => { size(); paint(); }); size();
  const seen = (e) => { const p = toWorld(e); w.mx = p[0]; w.my = p[1]; w.idle = 0; w.b1 = w.b2 = 0; };
  addEventListener('pointermove', seen);
  addEventListener('pointerdown', (e) => { seen(e); E.sound.start(); const p = toWorld(e), hit = p[1] < E.COUNTER - 6 ? w.hit(p[0], p[1]) : null; if (w.phase === 'still') { if (hit) w.poke(hit); return; } if (w.phase === 'title' || w.phase === 'over' || !hit) w.pull(); else w.poke(hit); });
  addEventListener('keydown', (e) => { if (e.repeat) return; w.idle = 0; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); E.sound.start(); w.pull(); } if (e.code === 'KeyM') E.sound.mute(); });
  E.paint = paint;
  if (q.has('t')) { w.run(num('t', 0)); paint(); return; }
  let last = 0, acc = 0;
  function frame(now) { const d = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; acc += d; while (acc >= 1 / 60 - 1e-4) { w.step(1 / 60); acc -= 1 / 60; } paint(); E.sound.frame(w);
    if (d > 0.024) { if (++slow > 50 && res > 0.75) { res *= 0.8; slow = 0; size(); } } else slow = Math.max(0, slow - 0.25); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  function sheet() {
    document.body.className = 'sheet'; const X = [['flirt', 'lounge', 'chin', 0], ['wink', 'love', 'one', 0], ['smug', 'good', 'nails', 0], ['kiss', 'love', 'blow', 0], ['laugh', 'perfect', 'up', 0], ['dare', 'max', 'chin', 0], ['shock', 'fire', 'gasp', 0], ['greed', 'perfect', 'claws', 1], ['fury', 'fire', 'claws', 1], ['cry', 'blue', 'cheek', 1], ['pout', 'blue', 'cheek', 0], ['bored', 'lounge', 'nails', 0], ['side', 'good', 'flip', 1], ['meme', 'max', 'claws', 2], ['tongue', 'love', 'two', 2], ['dizzy', 'good', 'boat', 3], ['love', 'love', 'heart', 3], ['sulk', 'blue', 'counter', 0]];
    const Z = 400, cols = 6, H1 = 130 + 3 * Z, W2 = 800, H2 = 450; cv.width = 2400; cv.height = H1 + 90 + 2 * H2 + 10; c.fillStyle = '#1b0a1e'; c.fillRect(0, 0, 2400, cv.height);
    c.textBaseline = 'alphabetic'; E.small(c, 'ENCORA, GODDESS OF SECONDS', 30, 88, 72, '#f6b532', 'left', 'italic 900'); E.small(c, 'Direction C: she is actually a goddess', 2370, 84, 34, '#fff0dd', 'right', 'italic 400');
    const tile = (o, x, y, w0, h0, z, oy, name, t) => { const u = E.World({ still: true, calm: true, noblink: true, clk: 0.83, seed: 5, ...o }); u.mx = o.mx || 40; u.my = 380; u.run(t || 1.6); c.save(); c.beginPath(); c.rect(x + 4, y + 4, w0 - 8, h0 - 8); c.clip(); c.translate(x + w0 / 2, y + h0 / 2); c.scale(z, z); c.translate(0, -oy); u.draw(c, w0 / z + 60, true); c.restore(); E.small(c, name, x + 18, y + h0 - 20, 30, '#1b0a1e', 'left', 'italic 900'); E.small(c, name, x + 16, y + h0 - 22, 30, '#fff', 'left', 'italic 900'); };
    X.forEach((a, i) => tile({ face: a[0], mood: a[1], r: a[2], sauce: a[3] }, (i % cols) * Z, 120 + Math.floor(i / cols) * Z, Z, Z, 0.78, 375, a[0], 1.6));
    E.small(c, 'SAUCE: the disguise slips', 30, H1 + 58, 50, '#f6b532', 'left', 'italic 900');
    const S = [['flirt', 'lounge', 'chin', 'mudra'], ['tongue', 'good', 'one', 'open'], ['smug', 'love', 'nails', 'mudra'], ['dare', 'max', 'flip', 'high'], ['greed', 'perfect', 'nails', 'open'], ['love', 'divine', 'heart', 'open']]; S.forEach((a, i) => tile({ sauce: i, face: a[0], mood: a[1], r: a[2], b: a[3], ghost: i ? 0.9 : 0 }, (i % 3) * W2, H1 + 80 + Math.floor(i / 3) * H2, W2, H2, 0.5, 450, 'SAUCE ' + i, 3));
  }
})();
