// Simulates a Mac's wider fonts in headless Chromium. Arial Black is about 15-20% wider than our Linux fallback, Arial Rounded a few percent.
// Glyphs are stretched, and measureText agrees, so layout code sees what it would see on a Mac. usage: await wideFont(page, 1.2) before page.goto
export const wideFont = (pg, k) => pg.addInitScript((k) => {
  if (!(k > 1)) return; const P = CanvasRenderingContext2D.prototype, M = P.measureText, f = (c) => (/Arial Black/.test(c.font) ? k : 1 + (k - 1) * 0.35);
  P.measureText = function (s) { const m = M.call(this, s), q = f(this); return { width: m.width * q, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent, actualBoundingBoxLeft: m.actualBoundingBoxLeft * q, actualBoundingBoxRight: m.actualBoundingBoxRight * q }; };
  for (const n of ['fillText', 'strokeText']) { const D = P[n]; P[n] = function (s, x, y) { this.save(); this.translate(x, y); this.scale(f(this), 1); D.call(this, s, 0, 0); this.restore(); }; }
}, k);
