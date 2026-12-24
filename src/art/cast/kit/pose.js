// THE POSE SHEET every live member of the cast shares (Encora has her own). A pose is a flat bag of numbers on springs; a face is only what differs from the base.
// The numbers mean the same for everybody, what they look like does not: each character draws its own head, eyes and mouth from them.
import { HANDS as H } from '../../encora/body.js';

/** Finger poses: four fingers, then the thumb; each [angle, length, curl]. */
export const HANDS = { ...H, grip: [-.3, 34, 2, -.1, 36, 2, .12, 34, 2, .34, 28, 2, -.62, 36, 1.2], horns: [-.22, 60, 0, -.05, 24, 2.2, .16, 24, 2.2, .42, 54, 0, -.5, 30, 1.6], thumb: [-.25, 22, 2.2, -.05, 24, 2.2, .15, 22, 2.2, .38, 18, 2.2, -1.35, 46, -.2], ok: [-.6, 40, 1.5, .02, 60, -.05, .24, 56, -.1, .5, 46, -.2, -.86, 44, 1.1], neat: [-.1, 46, .2, -.03, 49, .2, .04, 47, .2, .11, 41, .2, -.4, 32, .7] };
// x y lean ca(chest angle) sh(shoulders) · hx hy ha(head) sq(head squash) bsq(body squash) turn nod · fw cheek cran jaw melt twist
// eo(open) es(size) et(tilt) low(lower lid) pu ir(pupil, iris) ex ey gx gy cr(cross) pop · bh(brow height) ba(brow anger) bc(arch)
// mw mo mc(smile) ms(smirk) lp(lips) mx my mr te(teeth) gr(grit) to(tongue) mq mb wob · bl(blush) ... flex(muscle) hat prop(what is in the hands)
export const BASE = {
  x: 0, y: 0, lean: 0, ca: 0, sh: 0, hx: 0, hy: 0, ha: 0, sq: 0, bsq: 0, turn: 0.28, nod: 0, fw: 1, jaw: 0, cheek: 0, cran: 1, melt: 0, twist: 0,
  eoL: 0.7, eoR: 0.7, esL: 1, esR: 1, et: 0, low: 0.8, lowL: 0, lowR: 0, pu: 1, ir: 1, ex: 0, ey: 0, gx: 0, gy: 0, cr: 0, pop: 0,
  bhL: 0, bhR: 0, ba: 0, baL: 0, baR: 0, bc: 1, mw: 1, mo: 0, mc: 0.6, ms: 0, lp: 1, mx: 0, my: 0, mr: 0, te: 0.6, gr: 0, to: 0, mq: 2, mb: 1, wob: 0,
  bl: 0.4, tear: 0, sweat: 0, shake: 0, hair: 0, drool: 0, vein: 0, star: 0, heart: 0, flame: 0, spiral: 0, flex: 0, hat: 0, prop: 1, aura: 0,
  lx: -128, ly: 152, la: 2.5, lf: 0, lb: 96, ld: 52, rx: 216, ry: 10, ra: -0.12, rf: 0.3, rb: 34, rd: 92,
};
for (let i = 0; i < 15; i++) { BASE['L' + i] = HANDS.flat[i]; BASE['R' + i] = HANDS.grip[i]; }

/** Short notation to numbers. eo es bh bA take one value or [left, right]; hl / hr = [x, y, angle, hand, over the head?, elbow out, elbow down]. */
export function face(o) {
  const f = {}; for (const k in o) {
    const v = o[k];
    if (k === 'eo' || k === 'es' || k === 'bh' || k === 'bA') { const n = k === 'bA' ? 'ba' : k; f[n + 'L'] = v.length ? v[0] : v; f[n + 'R'] = v.length ? v[1] : v; } else if (k === 'hl' || k === 'hr') { const p = k[1]; f[p + 'x'] = v[0]; f[p + 'y'] = v[1]; f[p + 'a'] = v[2]; f[p + 'f'] = v[4] || 0; const B = v[5] == null ? 60 : v[5]; f[p + 'b'] = B; f[p + 'd'] = v[6] == null ? Math.abs(B) * 0.55 : v[6]; HANDS[v[3]].forEach((n, i) => (f[p.toUpperCase() + i] = n)); } else f[k] = v;
  } return f;
}
/** A whole set of faces over one resting base. Returns { base, faces }. */
export function faceSet(rest, F) { const base = { ...BASE, ...face(rest) }, faces = {}; for (const k in F) faces[k] = { ...base, ...face(F[k]) }; return { base, faces }; }
export const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'];
/** Hair as chains of springs: pts = where it hangs in head space, w = half widths. front = it hangs before the face and may not swing across it. */
export const lockSet = (L) => L.map((l) => ({ ...l, a: l.pts[0], down: l.pts.slice(1).map((q, i) => { const dx = q[0] - l.pts[i][0], dy = q[1] - l.pts[i][1]; return { r: Math.atan2(dx, dy), l: Math.hypot(dx, dy) }; }) }));
