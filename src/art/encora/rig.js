// ENCORA, ALIVE: springs, hair physics, blinking, acting. Nothing here draws.
import { clamp, lerp } from './ink.js';
import { BASE, KEYS, FACES } from './faces.js';
import { LOCKS } from './hair.js';
import { headAt } from './body.js';
import { rawPalette, cook } from './palette.js';

const { sin, cos, abs, max, min, hypot } = Math;
export function makeRig() {
  const S = { t: 0, v: { ...FACES.neutral }, d: {}, tgt: FACES.neutral, look: '', sauce: 0, raw: rawPalette('lounge'), locks: LOCKS.map((L) => { const a = L.pts.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })); a.on = 1; return a; }), ear: [{ a: 0, v: 0 }, { a: 0, v: 0 }], b1: { x: 0, y: 0, vx: 0, vy: 0 }, b2: { x: 0, y: 0, vx: 0, vy: 0 }, hv: [0, 0], first: true };
  for (const k of KEYS) S.d[k] = 0; S.p = cook(S.raw); return S;
}
/** Hair, earrings and the boat drag behind the skull. */
export function physics(S, dt) {
  const { v, t, sauce: sc } = S, h = headAt(v), ph = S.ph || h; S.hv[0] = lerp(S.hv[0], (h.x - ph.x) / dt, 0.25); S.hv[1] = lerp(S.hv[1], (h.y - ph.y) / dt, 0.25); S.ph = h; if (S.first) S.hv[0] = S.hv[1] = 0;
  for (const [o, k, z, f] of [[S.b1, 190, 9, 0.05], [S.b2, 95, 5.5, 0.11]]) { o.vx += (-k * o.x - z * o.vx - S.hv[0] * f * 60) * dt; o.vy += (-k * o.y - z * o.vy - S.hv[1] * f * 46) * dt; o.x = clamp(o.x + o.vx * dt, -90, 90); o.y = clamp(o.y + o.vy * dt, -50, 60); }
  S.ear.forEach((e) => { e.v += (-38 * sin(e.a) - 1.7 * e.v - S.hv[0] * 0.05) * dt; e.a += e.v * dt; });
  const cs = cos(h.a), sn = sin(h.a), fl = clamp((sc - 3.2) / 1.3) ** 1.5;
  LOCKS.forEach((L, i) => {
    const N = S.locks[i]; let px = h.x + (L.a[0] * v.fw * cs - L.a[1] * sn) * h.s, py = h.y + (L.a[0] * sn + L.a[1] * cs) * h.s; const on = N.on = L.s ? clamp((sc - L.s) * 1.6, 0, 1.05) : 1; N[0].x = px; N[0].y = py; const sd = L.a[0] > 0 ? 1 : -1;
    for (let j = 1; j < N.length; j++) {
      const n = N[j], A = L.down[j - 1], B = L.upw[j - 1]; let dr = B.r - A.r; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI; const body = min(1, (N.length - j) / 5), r = A.r + dr * fl + v.hair * 0.5 * sd + sin(t * (1.15 + sc * 0.3) + i * 1.9 - j * 0.6) * (0.028 + sc * 0.026) * body - h.a * (0.45 + 0.5 * (1 - body)), sg = lerp(A.l, B.l, fl) * h.s * on, tx = px + sin(r) * sg, ty = py + cos(r) * sg;
      if (S.first) { n.x = tx; n.y = ty; n.vx = n.vy = 0; } else { const k = 340 / (1 + j * 0.42), z = 12 / (1 + j * 0.1); n.vx += (k * (tx - n.x) - z * n.vx) * dt; n.vy += (k * (ty - n.y) - z * n.vy) * dt; n.x += n.vx * dt; n.y += n.vy * dt; const ex = n.x - px, ey = n.y - py, l = hypot(ex, ey) || 1, hi = sg * 1.25 + 0.01, lo = sg * 0.75; if (l > hi || l < lo) { const q = (l > hi ? hi : lo) / l; n.x = px + ex * q; n.y = py + ey * q; } } px = n.x; py = n.y;
    }
  });
  S.first = false;
}
