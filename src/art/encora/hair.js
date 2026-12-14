// ENCORA'S HAIR AND CROWN: gravy that pours out of the gold boat on her head and never reaches the bottom. Locks are chains of springs (see rig.js).
import { TAU, clamp, lerp, ease, backOut, loop, tube, brush, dot, push, pop, pt, clip, unclip } from './ink.js';

const { sin, cos, abs, max, min } = Math;
/**
 * A lock: pts = where it hangs, in head space; up = where it goes when she stops pretending that gravity applies to her;
 * w = half widths; s = the sauce at which it appears; hl = glossy stripes.
 */
export const LOCKS = [
  { id: 'pour', front: 1, hl: 3, w: [27, 31, 30, 28, 30, 31, 26, 18, 11, 8, 5, 2], pts: [[120, -100], [143, -44], [141, 16], [124, 76], [126, 136], [154, 188], [162, 240], [130, 276], [94, 264], [90, 232], [112, 224], [120, 242]], up: [[118, -100], [150, -60], [190, -30], [240, -56], [300, -90], [366, -70], [410, -20], [396, 40], [350, 52], [328, 16], [352, -8], [372, 10]] },
  { id: 'wisp', front: 1, hl: 1, w: [3, 7, 8, 8, 7, 6, 4.5, 3, 1.5], pts: [[-100, -66], [-124, -28], [-124, 16], [-112, 58], [-118, 98], [-142, 112], [-158, 94], [-146, 78], [-134, 88]], up: [[-92, -76], [-140, -50], [-176, -10], [-220, 4], [-262, -20], [-272, -56], [-246, -72], [-228, -54], [-240, -42]] },
  { id: 'backR', hl: 3, w: [30, 46, 46, 40, 38, 34, 25, 16, 10, 6, 2], pts: [[70, -110], [146, -62], [168, 14], [158, 88], [176, 154], [222, 196], [264, 178], [266, 138], [236, 128], [222, 150], [236, 162]], up: [[70, -110], [170, -120], [240, -60], [300, -120], [380, -170], [450, -130], [470, -70], [430, -36], [398, -64], [412, -92], [434, -82]] },
  { id: 'backL', hl: 3, w: [30, 44, 44, 38, 36, 32, 23, 15, 10, 6, 2], pts: [[-70, -110], [-142, -66], [-162, 8], [-150, 80], [-164, 144], [-206, 188], [-250, 172], [-254, 132], [-226, 120], [-210, 142], [-224, 154]], up: [[-70, -110], [-170, -120], [-240, -50], [-300, -110], [-384, -150], [-450, -100], [-462, -40], [-420, -14], [-392, -44], [-408, -70], [-428, -58]] },
  { id: 'wildL', s: 2.2, hl: 1, w: [14, 20, 19, 16, 13, 9, 6, 2], pts: [[-112, -80], [-160, -60], [-196, -20], [-190, 30], [-222, 70], [-262, 60], [-266, 28], [-244, 30]] },
  { id: 'wildR', s: 2.8, hl: 1, w: [14, 20, 19, 16, 13, 9, 6, 2], pts: [[124, -100], [176, -90], [214, -50], [208, 0], [240, 40], [282, 30], [288, -4], [264, -4]] },
  { id: 'topL', s: 3.4, hl: 1, w: [12, 16, 15, 13, 11, 8, 5, 2], pts: [[-90, -160], [-146, -176], [-186, -150], [-226, -172], [-268, -158], [-286, -120], [-262, -102], [-246, -122]] },
  { id: 'topR', s: 4, hl: 1, w: [12, 16, 15, 13, 11, 8, 5, 2], pts: [[110, -160], [164, -184], [206, -160], [246, -188], [292, -176], [310, -138], [286, -118], [268, -138]] },
].map((L) => { const f = (P) => P.slice(1).map((q, i) => { const dx = q[0] - P[i][0], dy = q[1] - P[i][1]; return { r: Math.atan2(dx, dy), l: Math.hypot(dx, dy) }; }); return { ...L, a: L.pts[0], down: f(L.pts), upw: f(L.up || L.pts) }; });

/** One lock: a tapered body and stripes of gloss that bend with it. q = [[x,y]...] in world space. */
export function lock(s, i, before) {
  const L = LOCKS[i], N = s.locks[i], { p } = s; if (!N || N.on < 0.1) return; const k = s.hs * min(1, N.on), P = N.map((n, j) => [n.x, n.y, L.w[j] * k]); if (before) P.unshift(...before);
  tube(P, p.hair, 5, 7); if (p.ghost === 2) return;
  const strip = (o, a, b, w, col) => { const q = [], m = P.length - 1; for (let j = a; j <= min(b, m); j++) { const A = P[max(0, j - 1)], B = P[min(m, j + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; q.push([P[j][0] + dy / l * P[j][2] * o, P[j][1] - dx / l * P[j][2] * o]); } if (q.length > 2) brush(q, w * k, col, 0.1, 0.05, 6); };
  const n = P.length; strip(-0.62, 0, n - 2, 0.42 * L.w[2], p.hairD); // shade on the dark side
  if (L.hl > 1) { strip(0.5, 0, n - 3, 0.36 * L.w[2], p.hairM); strip(0.62, 1, max(4, n - 5), 0.17 * L.w[2], p.hairH); strip(0.05, 2, n - 3, 0.12 * L.w[2], p.hairM); strip(0.3, n - 6, n - 2, 0.12 * L.w[2], p.hairH); } else strip(0.3, 1, n - 2, 0.3 * L.w[2], p.hairH);
}

/** The mass behind her head. e = hair standing on end. */
export function dome(s) {
  const { v, p, t, b1 } = s, e = v.hair, x = b1.x * 0.35, y = b1.y * 0.35, sp = (P) => { // on end: tufts all the way round, long and short, each shaking a little
    if (e < 0.04) return P; const out = [], n = 15; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * 3.9 - 0.38, up = i % 2, j = (i - 1) / 2, k = up ? 1 + e * (0.34 + 0.2 * (j % 2) + 0.07 * sin(i * 2.7 + t * 14)) : 1 - e * 0.02; out.push([4 + cos(a + (up ? 0.04 : 0)) * 158 * k, -56 - sin(a) * 141 * k, up && e > 0.12 ? 1 : 0]); } out.push([-104, 60], [118, 60]); return out; };
  if (s.look === 'apron') { tiedUp(s, x, y); return; }
  push(x, y); loop(sp([[-138, -10], [-156, -84], [-122, -158], [-50, -194], [42, -198], [124, -172], [166, -100], [154, -16], [118, 60], [-104, 60]]), p.hair, 6.2, e > 0.04 ? 5 : 8);
  if (!p.ghost) { brush([[-128, -40], [-128, -98], [-84, -150], [-30, -172]], 20, p.hairM); brush([[-120, -60], [-114, -104], [-80, -140]], 8, p.hairH); } pop();
}
/** The hair that frames the face: one huge swoop, one small answer. */
export function fringe(s, only) {
  const { v, p, t, b1 } = s, l = sin(t * 2.1) * 1.6 + b1.x * 0.1, up = s.look === 'apron';
  push(v.turn * -7, (v.cran - 1) * -80, 0, v.fw * (1 + v.hair * 0.12), 1);
  if (only !== -1) {
  loop([[-44, -134, 1], [-6, -168], [70, -166], [134, -116], [146 + l, -40], [138 + l, 16], [112 + l, 34, 1], [106, -12], [90, -56], [54, -88], [8, -108]], p.hair, 4.6);
  if (!p.ghost) { brush([[-24, -134], [36, -143], [94, -110], [121, -44], [121, 22]], 24, p.hairM); brush([[-6, -148], [56, -146], [106, -104], [127, -46]], 10, p.hairH); brush([[0, -119], [54, -102], [96, -60], [113, 6]], 10, p.hairD); brush([[14, -128], [66, -112], [104, -70], [116, -10]], 4, p.hairH); }
  }
  if (only !== 1) {
  loop(up ? [[-44, -134, 1], [-84, -146], [-122, -108], [-128, -50], [-112 + l, 6, 1], [-106, -40], [-90, -80], [-66, -108]] : [[-44, -134, 1], [-88, -144], [-130, -104], [-138, -40], [-118 + l, 10, 1], [-108, -34], [-92, -78], [-68, -108]], p.hair, 4.6);
  if (!p.ghost) { const q = up ? 8 : 0; brush([[-60, -126], [-98 + q, -104], [-120 + q, -50], [-118 + q * 0.6, -4]], 13, p.hairM); brush([[-72, -130], [-106 + q, -102], [-125 + q, -50]], 5.5, p.hairH); }
  }
  pop();
}
/** World 5 and after: tied up in the same checked cloth as her gown, with two loose ends, and no crown. */
function tiedUp(s, x, y) {
  const { p, t, b2 } = s; push(x, y);
  const bx = 10 + b2.x * 0.5, by = -214 + b2.y * 0.5; for (const q of [0, 1]) { push(bx, by + 4, 0.62 + q * 0.42 + sin(t * 2 + q) * 0.015); tube([[0, 104, 4], [0, 60, 5], [0, -96, 6]], '#e0a05a', 4.6, 2); loop([[-19, -122], [0, -152], [19, -122], [11, -92], [-11, -92]], '#e0a05a', 4.6); if (!p.ghost) loop([[-11, -123], [0, -141], [11, -123], [5, -104], [-5, -104]], '#b86f30', 0); pop(); } // two wooden spoons hold it up
  loop([[bx - 74, by + 20], [bx - 66, by - 40], [bx - 10, by - 66], [bx + 52, by - 48], [bx + 76, by + 10], [bx + 50, by + 54], [bx - 46, by + 56]], p.hair, 6.2);
  brush([[bx - 52, by + 14], [bx - 44, by - 26], [bx - 4, by - 48], [bx + 34, by - 38]], 15, p.hairM); brush([[bx - 40, by + 2], [bx - 26, by - 26], [bx + 8, by - 36]], 6, p.hairH); brush([[bx + 50, by + 8], [bx + 18, by + 30], [bx - 24, by + 20], [bx - 10, by - 6], [bx + 16, by - 4]], 7, p.hairD);
  loop([[-128, -14], [-136, -80], [-100, -146], [-40, -176], [40, -180], [108, -154], [142, -92], [136, -14], [104, 40], [-96, 40]], p.hair, 6.2);
  pop();
}
export function scarf(s) {
  const { v, p, t } = s; push(v.turn * -5, (v.cran - 1) * -80, 0, v.fw, 1);
  const f = loop([[-128, -74], [-100, -128], [-40, -158], [44, -160], [112, -126], [140, -70], [130, -44], [92, -98], [34, -128], [-34, -126], [-88, -96], [-116, -46]], p.cloth1, 5); clip(f);
  for (let i = -5; i < 6; i++) { const a = i * 0.21; push(0, 10, a); loop([[-9, -180, 1], [9, -180, 1], [9, -60, 1], [-9, -60, 1]], p.cloth2, 0, 1); pop(); } unclip();
  const w = sin(t * 2.3) * 3; loop([[-52, -158], [-112, -200 + w], [-122, -158], [-96, -138]], p.cloth2, 5); loop([[-52, -158], [-62, -214 - w], [-22, -212], [-24, -166]], p.cloth2, 5); dot(-54, -156, 17, 15, p.cloth1, 4.6); pop();
}

/** A goose. There are always two. honk opens the beak. */
export function goose(p, pts, face, honk, z) {
  const n = pts.length; tube(pts.map((q, i) => [q[0], q[1], (15 - 5 * i / (n - 1)) * z]), p.white, 4.4); const e = pts[n - 1]; push(e[0], e[1], 0, face * z, z); const o = 3 + honk * 13;
  loop([[10, -8, 1], [28, -13 - o * 0.5], [46, -5 - o, 1], [30, 0], [10, 2, 1]], p.hairH, 3.6, 4); loop([[10, 1, 1], [28, 4 + o * 0.5], [40, 3 + o, 1], [22, 11 + o * 0.3], [8, 9, 1]], p.hairH, 3.6, 4);
  dot(0, -2, 20, 18, p.white, 4.2); dot(6, -7, 4.6, 4.6, p.ink); dot(7.5, -8.5, 1.5, 1.5, '#fff'); brush([[-3, -15], [5, -14], [12, -11]], 4, p.ink, 0.8, 0.5, 3); pop();
}
/** The crown: a gold gravy boat. Its two geese look out by turns, and the gravy never stops. */
export function boat(s, open = 0) {
  const { p, t, v, b2 } = s, sl = sin(t * 1.4) * 3, w = b2.x * 0.2;
  push(2 + w, -168 - 30 * open + (v.cran - 1) * -90 - v.hair * 26, 0.13 + sin(t * 0.8) * 0.02 + b2.x * 0.004 + v.boatA, 0.98 * (1 + open * 0.05));
  if (!open && !p.ghost) for (let i = 1; i >= 0; i--) { const T = (t - i * 0.5 + 2) % 8, k = T < 4.6 ? backOut(T * 2.2) : 1 - ease((T - 4.6) * 3); if (k > 0.02) { const x = i ? 36 : -30, q = sin(t * 2.3 + i * 2) * 5, look = v.gx + (i ? -0.35 : 0.2) > 0 ? 1 : -1; goose(p, [[x, -60], [x - 6, -60 - 34 * k], [x + 6 + q, -60 - 58 * k], [x + 2 + q, -60 - 86 * k]], look, clamp(sin(t * 12 + i * 2) * 3 * clamp(sin(t * 1.7 - i * 0.5) * 3 - 1.6)), 0.8); } }
  tube([[-82, -62, 7], [-124, -84, 6.5], [-134, -52, 6.5], [-110, -26, 6.5], [-70, -24, 8]], p.gold, 5);
  loop([[-50, 10], [-30, -8], [-26, -24], [30, -24], [34, -8], [54, 10], [2, 18]], p.goldS, 5);
  loop([[-94, -74, 1], [-84, -34], [-46, -8], [8, -6], [56, -22], [88, -62], [126, -92], [116, -100, 1], [70, -82], [10, -72], [-46, -76]], p.gold, 5.6);
  loop([[-86, -42, 1], [-80, -30], [-46, -9], [8, -7], [55, -23], [87, -62], [112, -82, 1], [64, -42], [10, -22], [-48, -24]], p.goldS, 0); brush([[-76, -58], [-66, -40], [-46, -27]], 10, p.goldH, 0.4, 0.2, 4);
  loop([[-94, -74, 1], [-50, -88 - sl], [0, -86], [60, -96 + sl], [116, -100, 1], [72, -82], [10, -71], [-46, -74]], p.hair, 3.6); brush([[-64, -78], [-10, -78], [50, -86]], 4, p.hairH);
  dot(-2, -42, 20, 20, p.ink); dot(-3, -43, 16.5, 16.5, p.white);
  if (!p.ghost) for (let i = 0; i < 2; i++) { const a = (Math.floor(t) + backOut((t % 1) * 5)) * TAU / 60 * (i ? 1 : 5) + i; brush([[-3, -43], [-3 + sin(a) * (i ? 13 : 8), -43 - cos(a) * (i ? 13 : 8)]], i ? 3 : 4.6, i ? p.spot : p.ink, 1, 0.7, 1); }
  pop();
}
/** The pour itself: over the lip of the spout, then straight into her front lock. Returns world points for lock(). */
export function pour(s) {
  const { t, v, b2 } = s, x = b2.x * 0.2, y = (v.cran - 1) * -90 - v.hair * 26, g = (i) => 2 * sin(t * 5 - i * 1.5);
  return [[112 + x, -254 + y, 4], [134 + x, -258 + y, 8 + g(0)], [156 + x * 0.6, -226 + y * 0.6, 12 + g(1)], [152 + x * 0.3, -178, 17 + g(2)], [128, -136, 23 + g(3)]].map((q) => { const o = pt(q[0], q[1]); return [o[0], o[1], q[2] * s.hs]; });
}
