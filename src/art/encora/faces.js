// ENCORA'S EXPRESSIONS. A pose is a flat bag of numbers on springs; a face is only what differs from BASE, so any two can be blended.
// Off-model on purpose. hl / hr (her hands) = [x, y, angle, pose, inHeadSpace, elbow]; x and y are from her chest, or from her eyes when inHeadSpace.
import { HANDS } from './body.js';

// x y lean ca(chest angle) sh(shoulders) · hx hy ha(head) sq(head squash) bsq(body squash) turn nod · fw cheek cran jaw melt twist glass
// eo(open) es(size) et(cat tilt) low(lower lid) pu ir(pupil, iris) gx gy cr(cross) pop · bh(brow height) ba(brow anger) bc(arch)
// mw mo mc ms(smirk) lp(lips) mx my mr te(teeth) gr(grit) to(tongue) mq mb wob
export const BASE = {
  x: 0, y: 0, lean: 0, ca: 0, sh: 0, hx: 0, hy: 0, ha: 0, sq: 0, bsq: 0, turn: 0.28, nod: 0, puff: 0, fw: 1, jaw: 0, cheek: 0, cran: 1, melt: 0, twist: 0, glass: 0, boatA: 0,
  eoL: 0.62, eoR: 0.62, esL: 1, esR: 1, et: 0.5, low: 0.8, lowL: 0, lowR: 0, pu: 1, puR: 0, ir: 1, ex: 0, ey: 0, gx: 0, gy: 0, cr: 0, pop: 0, clk: 0.93,
  bhL: 0, bhR: 0, ba: 0, baL: 0, baR: 0, bc: 1, mw: 1, mo: 0, mc: 0.6, ms: 0.35, lp: 1, mx: 0, my: 0, mr: 0, te: 0.6, gr: 0, to: 0, mq: 2, mb: 1, wob: 0,
  bl: 0.5, tear: 0, soot: 0, sweat: 0, shake: 0, hair: 0, drool: 0, vein: 0, nose: 0, spiral: 0, star: 0, heart: 0, flame: 0, mic: 1,
  lx: -128, ly: 152, la: 2.5, lf: 0, lb: 96, ld: 52, rx: 216, ry: 10, ra: -0.12, rf: 0.3, rb: 34, rd: 92,
};
for (let i = 0; i < 15; i++) { BASE['L' + i] = HANDS.flat[i]; BASE['R' + i] = HANDS.pinch[i]; }
export const KEYS = Object.keys(BASE);

const face = (o) => {
  const f = {}; for (const k in o) {
    const v = o[k];
    if (k === 'eo' || k === 'es' || k === 'bh' || k === 'bA') { const n = k === 'bA' ? 'ba' : k; f[n + 'L'] = v.length ? v[0] : v; f[n + 'R'] = v.length ? v[1] : v; } else if (k === 'hl' || k === 'hr') { const p = k[1]; f[p + 'x'] = v[0]; f[p + 'y'] = v[1]; f[p + 'a'] = v[2]; f[p + 'f'] = v[4] || 0; const B = v[5] == null ? 60 : v[5]; f[p + 'b'] = B; f[p + 'd'] = v[6] == null ? Math.abs(B) * 0.55 : v[6]; HANDS[v[3]].forEach((n, i) => (f[p.toUpperCase() + i] = n)); } else f[k] = v;
  } return f;
};
const HIP = [-128, 152, 2.5, 'flat', 0, 96], UP = [216, 10, -0.12, 'pinch', 0.3, 34, 92], OPENL = [-236, -70, -0.35, 'open', 0, 40], OPENR = [236, -70, 0.35, 'open', 0, 40];
const F = {
  // ---- the eight moods of the story
  neutral: { eo: [0.54, 0.49], et: 0.5, bh: [0.72, 0.08], bc: 1.4, mc: 0.74, ms: 0.35, mw: 0.92, lp: 1.1, ha: -0.11, turn: 0.38, gx: -0.35 },
};
export const FACES = {}; for (const k in F) FACES[k] = { ...BASE, ...face(F[k]), noLook: F[k].noLook, still: F[k].still };
export { face, HIP, UP, OPENL, OPENR };
