// ?sauce=0..5 &face=name &t=seconds (frozen frame) &heat=0..1.1 &quiet &sheet &demo
(function () {
  'use strict';
  const K = window.PITCH, G = K.G, q = new URLSearchParams(location.search), cv = document.getElementById('c'), c = cv.getContext('2d'), DT = 1 / 120;
  if (q.has('sheet')) return sheet();
  const g = (K.g = K.newGame(+(q.get('sauce') || 0))); K.seed(+(q.get('seed') || 11));
  K.run = (s) => { for (let i = 0; i < Math.round(s / DT); i++) K.update(g, DT); };
  K.setFace(g, q.get('face') || 'sultry', { soft: !q.has('t') }); if (q.has('face')) { g.frozen = true; g.frozenQuiet = q.has('quiet'); g.mode = 'posed'; } if (q.has('heat')) g.heat = +q.get('heat');
  const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; return d; }; let dpr = size(); addEventListener('resize', () => { dpr = size(); if (K.manual) K.paint(); });
  K.paint = () => K.render(c, g, innerWidth, innerHeight, dpr);
  const xy = (e) => [e.clientX / g.view.z + g.view.x0, e.clientY / g.view.z - g.view.oy];
  cv.addEventListener('pointerdown', (e) => { K.snd.start(); cv.setPointerCapture(e.pointerId); K.move(g, ...xy(e)); K.down(g, ...xy(e)); }); cv.addEventListener('pointermove', (e) => K.move(g, ...xy(e))); addEventListener('pointerup', () => K.up(g)); addEventListener('pointercancel', () => K.up(g));
  addEventListener('keydown', (e) => { if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); K.snd.start(); g.mouse.idle = 0; K.space(g); } if (e.key === 'm' || e.key === 'M') K.snd.toggle(); if (/^[0-5]$/.test(e.key)) { g.sauce = +e.key; g.sauceAge = 0; } });
  if (q.has('t')) { K.manual = true; K.run(+q.get('t')); K.paint(); return; }
  if (q.has('manual')) { K.manual = true; K.paint(); return; }
  let last = performance.now(), acc = 0; (function loop(n) { requestAnimationFrame(loop); acc += Math.min(.05, Math.max(0, (n - last) / 1000)); last = n; while (acc >= DT) { K.update(g, DT); acc -= DT; } K.paint(); })(last);

  function sheet() {
    document.documentElement.style.cssText = document.body.style.cssText = 'overflow:auto;height:auto'; const cols = 6, z = .31, cw = 1000 * z, ch = 900 * z, pad = 34, faces = K.SHEET, rows = Math.ceil(faces.length / cols), W = cols * cw, H = 60 + rows * (ch + pad) + 60 + 2 * (450 + pad); cv.width = W * 1; cv.height = H; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.position = 'static';
    c.fillStyle = K.C.INK; c.fillRect(0, 0, W, H); const lab = (s, x, y, n) => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = K.C.CREAM; c.font = '900 ' + (n || 20) + 'px ' + K.HF; c.fillText(s.toUpperCase(), x, y); };
    const shot = (f, s, x, y, w, h, t) => { K.seed(5); G.grabs = []; G.ripples = []; const g = K.newGame(s); g.frozen = g.noHud = true; g.mode = 'posed'; g.blinkT = 99; g.heat = { dare: .82, feral: .9, tempt: .6, hunger: .58, bite: .5 }[f] || .2; K.setFace(g, f); for (let i = 0; i < t * 120; i++) K.update(g, DT); const o = document.createElement('canvas'); o.width = w; o.height = h; K.render(o.getContext('2d'), g, w, h, 1); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, x, y); };
    lab('Encora: key faces', 12, 42, 30); faces.forEach((f, i) => { const x = (i % cols) * cw, y = 60 + Math.floor(i / cols) * (ch + pad); shot(f, 0, x + 3, y, Math.round(cw - 6), Math.round(ch), 1.35 + (i % 4) * .11); lab(f === 'soot' ? 'singed' : f, x + 8, y + ch + 24); });
    const y0 = 60 + rows * (ch + pad) + 46; lab('Sauce 0 to 5', 12, y0, 30); for (let i = 0; i < 6; i++) { const w = W / 3, x = (i % 3) * w, y = y0 + 14 + Math.floor(i / 3) * (440 + pad); shot(['sultry', 'smug', 'kiss', 'wink', 'dizzy', 'feral'][i], i, x + 3, y, Math.round(w - 6), 440, 2); lab('sauce ' + i, x + 8, y + 464); }
    document.body.style.height = H + 'px';
  }
})();
