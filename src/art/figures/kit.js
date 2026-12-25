// FULL-BODY STORY FOLK (MAX-072): small helpers shared by the ~120 px full figures of the story cast who walk about in the kitchen and the town.
// Contract, the same as a customer's so they can stand in for one:
//   MAX.art.figure.<who>(ctx, o)   feet at 0,0, about 120 tall. o: { t, mood 0..1 (1 happy), eat 0..1, angry, look }
//   MAX.drawFigure(ctx, who, o)    safe wrapper: returns false when there is no figure for `who`, so callers can fall back.
// Sticker style as everywhere: thick plum outline, saturated flats, one soft shade, one hard highlight, light from the top left.
const MAX = window.MAX, A = MAX.art;
export const OUT = A.OUT, TAU = Math.PI * 2;
export const { ink, blob, rr, poly, shine } = A;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function line(c, pts, col, w) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
export function curve(c, x1, y1, cx, cy, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
/** An outlined tube along a curve (arms, legs, straps). */
export function limb(c, x1, y1, cx, cy, x2, y2, w, col) { curve(c, x1, y1, cx, cy, x2, y2, OUT, w + 6); curve(c, x1, y1, cx, cy, x2, y2, col, w); }
export function dot(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); }
/** A smooth closed shape through the midpoints of `p`, so a handful of points makes a soft blob. lw 0: no outline. */
export function soft(c, p, fill, lw) { path(c, p); ink(c, fill, lw); }
export function path(c, p) { const n = p.length; c.beginPath(); c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); }
export function shadow(c, r) { c.fillStyle = 'rgba(43,16,48,.28)'; c.beginPath(); c.ellipse(0, 0, r, r * 0.3, 0, 0, TAU); c.fill(); }
/** The soft shade on the side away from the light, inside the current path (call with the path still current). */
export function shadeIn(c, x0, col, a) { c.save(); c.clip(); c.globalAlpha = a == null ? 0.5 : a; c.fillStyle = col; c.beginPath(); c.ellipse(x0 + 60, 0, 60, 400, 0, 0, TAU); c.fill(); c.restore(); }
/** Mood, read once per draw the way customers read it: stage 0 happy, 1 impatient, 2 furious. */
export function feel(o) {
  const m = o.angry ? Math.min(o.mood == null ? 0 : o.mood, 0.12) : o.mood == null ? 1 : o.mood, t = o.t || 0;
  return { m, t, rage: clamp((0.4 - m) / 0.32, 0, 1), happy: clamp((m - 0.55) / 0.3, 0, 1), stage: m > 0.62 ? 0 : m > 0.3 ? 1 : 2, eat: o.eat || 0, blink: (t * 0.9) % 3.7 < 0.1 };
}
/** Steam from the ears: the FURIOUS read every customer shares. */
export function steam(c, f, y, hw) {
  if (f.stage !== 2) return;
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (f.t * 1.9 + i / 3) % 1; c.globalAlpha = (1 - q) * 0.95; blob(c, d * (hw + 5 + q * 20), y - 4 - q * 13, 3.5 + q * 6, 3.5 + q * 5, '#fff', 2); }
  c.globalAlpha = 1;
}
const figs = (A.figure = A.figure || {});
const heads = {};
/** Register a figure. head: where its Santa hat goes in the season ({ x, y, s } for MAX.xmas.hatAt, in figure units). */
export function figure(who, fn, head) { figs[who] = fn; heads[who] = head; A.figureIds = Object.keys(figs); }
/** o.hat: wear the season's Santa hat, as the friends in the town do (only when MAX CHRISTMAS is on). */
MAX.drawFigure = function (ctx, who, o) {
  const f = figs[who]; if (!f) return false; ctx.save(); o = o || {};
  try { f(ctx, o); const X = MAX.xmas, h = heads[who]; if (o.hat && h && X && X.on) X.hatAt(ctx, who, { x: h.x, y: h.y, s: h.s, a: 0 }, o.t || 0); } catch (e) { console.error('[art] figure/' + who, e); }
  ctx.restore(); return true;
};
