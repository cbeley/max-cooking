// INK: the brush Encora is drawn with. Every mark is a live list of points, so all of her can bend, smear, be poked and be pulled.
// Outlines are brush strokes: thin toward the light (top left), fat in the shade. Drawing state is module-wide; begin() resets it.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const backOut = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };

let c = null, M = [1, 0, 0, 1, 0, 0], stack = [], base = null, local = null, ink = '#2b1030', LW = 1, coarse = false, boil = 0, boilAmt = 0.5, lod = 1;
let D = { grabs: [], ripples: [], wav: 0, t: 0 };
const O = [0, 0];

// A few reusable buffers: a shape stays valid until eight more have been drawn.
const ring = Array.from({ length: 8 }, () => ({ a: new Float64Array(6000), n: 0 }));
let ri = 0;
const next = () => { ri = (ri + 1) & 7; ring[ri].n = 0; return ring[ri]; };
const tmp = new Float64Array(6000), side = new Float64Array(3000);

export function begin(ctx, o) { c = ctx; M = [1, 0, 0, 1, 0, 0]; stack.length = 0; base = local = null; ink = o.ink; LW = o.lw == null ? 1 : o.lw; coarse = !!o.coarse; boil = o.boil || 0; boilAmt = o.boilAmt == null ? 0.5 : o.boilAmt; lod = ctx.getTransform ? clamp(0.5 + density(ctx) * 0.5, 0.6, 1) : 1; D = o.deform || { grabs: [], ripples: [], wav: 0, t: 0 }; }
export const ctx = () => c;
/**
 * A part drawn into its own small canvas and kept until `key` changes, because clipping and big soft shapes are slow. L is any object that holds
 * the canvas; box = [x, y, w, h] in the current part's space, res = pixels per unit. fn draws with the ink as usual. Without a browser it returns false.
 */
export function layer(L, target, box, res, key, o, fn, m) {
  if (typeof document === 'undefined' || !document.createElement) return false; const [x, y, w, h] = box, W = Math.ceil(w * res), H = Math.ceil(h * res);
  if (!L.cv) { L.cv = document.createElement('canvas'); const at = target.getContextAttributes && target.getContextAttributes(); L.c = L.cv.getContext('2d', { willReadFrequently: !!(at && at.willReadFrequently) }); /* same kind as the target, or every copy is slow */ if (!L.c || !target.drawImage) return false; }
  if (L.cv.width !== W || L.cv.height !== H) { L.cv.width = W; L.cv.height = H; L.key = null; }
  if (L.key !== key) { L.key = key; const was = [c, M, stack, base, local, ink, LW, coarse, boil, boilAmt, D, lod]; stack = []; L.c.setTransform(1, 0, 0, 1, 0, 0); L.c.globalAlpha = 1; L.c.clearRect(0, 0, W, H); L.c.setTransform(res, 0, 0, res, -x * res, -y * res); begin(L.c, o); fn(L.c); [c, M, stack, base, local, ink, LW, coarse, boil, boilAmt, D, lod] = was; }
  if (m) { target.save(); target.transform(m[0], m[1], m[2], m[3], m[4], m[5]); } target.drawImage(L.cv, x, y, W / res, H / res); if (m) target.restore(); return true;
}
/** Where the current part is, as one matrix, without its bends. */
export const place = () => (base ? mul(base, M) : M);
export const bent = () => D.grabs.length > 0 || D.ripples.length > 0;
/** Device pixels per unit of whatever canvas this is. */
export const density = (ctx) => { if (!ctx.getTransform) return 1; const m = ctx.getTransform(); return m ? Math.min(4, Math.hypot(m.a, m.b)) || 1 : 1; };
export const pen = () => ({ ink, lw: LW, boil, boilAmt });
export const setInk = (col) => { const o = ink; ink = col; return o; };
export function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
export function mat(x, y, r, sx, sy) { const C = Math.cos(r), S = Math.sin(r); return [C * sx, S * sx, -S * sy, C * sy, x, y]; }
/** Enter a part that has its own place (m) and its own way of bending (fn), such as the head. */
export function frame(m, fn) { stack.push(M, base, local); M = [1, 0, 0, 1, 0, 0]; base = m; local = fn; }
export function unframe() { local = stack.pop(); base = stack.pop(); M = stack.pop(); }
export function push(x, y, r = 0, sx = 1, sy = sx) { stack.push(M); M = mul(M, mat(x, y, r, sx, sy)); }
export function pop() { M = stack.pop(); }

/** Where a point of the current part lands, after every bend. The result array is reused. */
export function pt(x, y) {
  let X = M[0] * x + M[2] * y + M[4], Y = M[1] * x + M[3] * y + M[5];
  if (base) { if (local) { local(X, Y, O); X = O[0]; Y = O[1]; } const a = base[0] * X + base[2] * Y + base[4]; Y = base[1] * X + base[3] * Y + base[5]; X = a; }
  if (D.wav) { X += Math.sin(Y * 0.013 + D.t * 2.6) * D.wav; Y += Math.sin(X * 0.011 + D.t * 2.1) * D.wav * 0.6; }
  if (D.grabs.length || D.ripples.length) {
    let ax = 0, ay = 0;
    for (const g of D.grabs) { const dx = X - g.x, dy = Y - g.y, w = Math.exp(-(dx * dx + dy * dy) / (g.r * g.r)); ax += g.dx * w; ay += g.dy * w; }
    for (const q of D.ripples) { const dx = X - q.x, dy = Y - q.y, d = Math.hypot(dx, dy) + 1, w = q.a * Math.exp(-q.t * 5) * Math.sin(d * 0.045 - q.t * 26) * Math.exp(-d / 190) + q.a * -1.5 * Math.exp(-q.t * 11) * Math.exp(-d * d / 4200); ax += dx / d * w; ay += dy / d * w; }
    X += ax; Y += ay;
  }
  O[0] = X; O[1] = Y; return O;
}
export function scale() { let s = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])); if (base) s *= Math.sqrt(Math.abs(base[0] * base[3] - base[1] * base[2])); return s; }

/** Smooth curve through [x, y, third]. Closed loops use the third number as "sharp corner"; open tubes use it as half width. */
function spline(p, closed, seg, wide) {
  const n = p.length, m = closed ? n : n - 1; let o = 0;
  for (let i = 0; i < m; i++) {
    const b = p[i], d = p[(i + 1) % n], a = closed || i > 0 ? p[(i - 1 + n) % n] : b, e = closed || i + 2 < n ? p[(i + 2) % n] : d;
    const cb = !wide && b[2], cd = !wide && d[2], dx = (d[0] - b[0]) * 0.4, dy = (d[1] - b[1]) * 0.4;
    const ax = cb ? dx : (d[0] - a[0]) * 0.5, ay = cb ? dy : (d[1] - a[1]) * 0.5, ex = cd ? dx : (e[0] - b[0]) * 0.5, ey = cd ? dy : (e[1] - b[1]) * 0.5;
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2;
      tmp[o++] = h1 * b[0] + h2 * ax + h3 * d[0] + h4 * ex; tmp[o++] = h1 * b[1] + h2 * ay + h3 * d[1] + h4 * ey; if (wide) tmp[o++] = b[2] + (d[2] - b[2]) * t;
    }
  }
  if (!closed) { const e = p[n - 1]; tmp[o++] = e[0]; tmp[o++] = e[1]; if (wide) tmp[o++] = e[2]; }
  return o;
}
let pass = 0; // inside gather(): 1 collects outlines, 2 collects fills
function trace(r) { const a = r.a; c.beginPath(); add(a, r.n); }
function add(a, n) { c.moveTo(a[0], a[1]); for (let i = 2; i < n; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); }
function addBack(a, n) { c.moveTo(a[n - 2], a[n - 1]); for (let i = n - 4; i >= 0; i -= 2) c.lineTo(a[i], a[i + 1]); c.closePath(); }
const grown = new Float64Array(6000);
/** Many shapes of one colour as one path: far cheaper, and they melt together under one outline. fn is called twice. */
export function gather(fill, outline, fn) { if (outline) { pass = 1; c.beginPath(); fn(); c.fillStyle = ink; c.fill(); } pass = 2; c.beginPath(); fn(); pass = 0; c.fillStyle = fill; c.fill(); }
function paint(r, fill, lw) {
  const a = r.a, n = r.n; if (n < 6) return r;
  if (pass === 2) { let A = 0; for (let i = 0, j = n - 2; i < n; j = i, i += 2) A += a[j] * a[i + 1] - a[i] * a[j + 1]; (A > 0 ? add : addBack)(a, n); return r; }
  if (lw && LW) {
    let A = 0; for (let i = 0, j = n - 2; i < n; j = i, i += 2) A += a[j] * a[i + 1] - a[i] * a[j + 1];
    const sg = A > 0 ? 1 : -1; lw *= LW;
    for (let i = 0; i < n; i += 2) {
      const p = i ? i - 2 : n - 2, q = i + 2 < n ? i + 2 : 0; let nx = (a[q + 1] - a[p + 1]) * sg, ny = -(a[q] - a[p]) * sg; const l = Math.sqrt(nx * nx + ny * ny) || 1; nx /= l; ny /= l;
      const lit = nx * 0.45 + ny * 0.85, w = lw * (0.55 + 0.85 * (lit > 0 ? lit : 0)) + (boilAmt ? Math.sin(i * 0.37 + boil * 2.4) * boilAmt : 0);
      grown[i] = a[i] + nx * w; grown[i + 1] = a[i + 1] + ny * w;
    }
    if (pass) { (sg > 0 ? add : addBack)(grown, n); return r; }
    c.beginPath(); add(grown, n); c.fillStyle = ink; c.fill();
  }
  if (fill) { trace(r); c.fillStyle = fill; c.fill(); }
  return r;
}
const min2 = (seg) => (seg < 4 ? seg : 4); // small on screen needs fewer points
/** Closed smooth shape. A third number on a point makes it a sharp corner. */
export function loop(p, fill, lw, seg) {
  seg = seg || (p.length < 9 ? 9 : 7); seg = coarse ? Math.max(3, seg >> 1) : Math.max(min2(seg), Math.round(seg * lod));
  const n = spline(p, true, seg, false), r = next(); for (let i = 0; i < n; i += 2) { const o = pt(tmp[i], tmp[i + 1]); r.a[i] = o[0]; r.a[i + 1] = o[1]; } r.n = n;
  return paint(r, fill, lw ? lw * scale() : 0);
}
/** Straight-sided shape (broken china). */
export function shard(p, fill, lw) { const r = next(); let n = 0; for (const q of p) { const o = pt(q[0], q[1]); r.a[n++] = o[0]; r.a[n++] = o[1]; } r.n = n; return paint(r, fill, lw ? lw * scale() : 0); }
export function clip(r) { c.save(); trace(r); c.clip(); }
export function unclip() { c.restore(); }
/** Tapered limb through [x, y, half width]. */
export function tube(p, fill, lw, seg = 7) {
  seg = coarse ? Math.max(3, seg >> 1) : Math.max(min2(seg), Math.round(seg * lod));
  const k = spline(p, false, seg, true), s = scale(), r = next(), L = r.a, n = k / 3; let o = 0, q = 0;
  for (let i = 0; i < k; i += 3) { const w = pt(tmp[i], tmp[i + 1]); tmp[i] = w[0]; tmp[i + 1] = w[1]; tmp[i + 2] *= s; }
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, X = tmp[i * 3], Y = tmp[i * 3 + 1], w = tmp[i * 3 + 2], g = Math.atan2(tmp[b + 1] - tmp[a + 1], tmp[b] - tmp[a]), nx = -Math.sin(g) * w, ny = Math.cos(g) * w;
    if (i === 0 && w > 1.5) { const N = w > 9 ? 9 : 4; for (let j = 1; j < N; j++) { const h = g + Math.PI * (1.5 - j / N); L[o++] = X + Math.cos(h) * w; L[o++] = Y + Math.sin(h) * w; } }
    L[o++] = X + nx; L[o++] = Y + ny; side[q++] = X - nx; side[q++] = Y - ny;
    if (i === n - 1 && w > 1.5) { const N = w > 9 ? 9 : 4; for (let j = 1; j < N; j++) { const h = g + Math.PI * (0.5 - j / N); L[o++] = X + Math.cos(h) * w; L[o++] = Y + Math.sin(h) * w; } }
  }
  for (let i = q - 2; i >= 0; i -= 2) { L[o++] = side[i]; L[o++] = side[i + 1]; }
  r.n = o; return paint(r, fill, lw ? lw * s : 0);
}
/** Brush stroke through [x, y, pressure?], at most w wide. a and b say how full the start and the end are (0 = needle). */
export function brush(p, w, col, a = 0, b = 0, seg = 6) {
  const n = p.length; return tube(p.map((q, i) => { const u = i / (n - 1), e = u < 0.5 ? a : b; return [q[0], q[1], w * 0.5 * (q[2] || 1) * Math.max(0.06, e + (1 - e) * Math.sin(Math.PI * (u * 0.94 + 0.03)))]; }), col || ink, 0, seg);
}
const CIRC = Array.from({ length: 36 }, (_, i) => [Math.cos(i / 36 * TAU), Math.sin(i / 36 * TAU)]);
export function dot(x, y, rx, ry, fill, lw, rot) {
  ry = ry == null ? rx : ry; const r = next(), big = rx > 150, st = rx * scale() > 34 && !coarse ? 1 : rx * scale() > 9 ? 2 : 3, C = rot ? Math.cos(rot) : 1, S = rot ? Math.sin(rot) : 0; let n = 0;
  for (let i = 0; i < 36; i += big ? 0.5 : st) { const g = i / 36 * TAU, X = (big ? Math.cos(g) : CIRC[i][0]) * rx, Y = (big ? Math.sin(g) : CIRC[i][1]) * ry, o = pt(x + X * C - Y * S, y + X * S + Y * C); r.a[n++] = o[0]; r.a[n++] = o[1]; } r.n = n; return paint(r, fill, lw ? lw * scale() : 0);
}
/** Draw with part opacity. */
export function fade(a, fn) { const g = c.globalAlpha; c.globalAlpha = g * a; fn(); c.globalAlpha = g; }

// Colours are [r,g,b], so that whole palettes can be blended.
export const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const css = (a) => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
export const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
