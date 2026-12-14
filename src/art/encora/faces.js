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
  bl: 0.5, tear: 0, soot: 0, sweat: 0, shake: 0, hair: 0, drool: 0, vein: 0, nose: 0, spiral: 0, star: 0, heart: 0, flame: 0, mic: 1, drink: 0,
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
  neutral: { eo: [0.62, 0.58], et: 0.4, low: 0.9, bh: [0.62, 0.34], bA: [-0.14, -0.1], bc: 1.55, pu: 1.18, ir: 1.07, mc: 0.98, ms: 0.24, mw: 0.96, lp: 1.04, ha: -0.11, turn: 0.32, gx: -0.22, bl: 0.72, cheek: 0.06 },
  happy: { eo: [0.7, 0.66], low: 1.02, et: 0.42, bh: [0.9, 0.75], bc: 1.3, mw: 1.32, mo: 0.42, mc: 1.35, ms: 0.15, te: 1.1, ha: 0.09, turn: 0.2, bl: 0.85, cheek: 0.12, sh: 8, hl: HIP, hr: [224, -120, 0.3, 'open', 0.3, 40, 90] },
  angry: { eo: [0.6, 0.56], et: 0.9, low: 0.95, bh: [-0.55, -0.5], bA: [1, 0.9], bc: 0.6, ir: 0.86, pu: 0.7, mw: 1.08, mo: 0.34, mc: -0.9, ms: 0.2, gr: 1, te: 1, mq: 3, nod: 0.5, ha: 0.05, turn: 0.3, sh: 16, vein: 0.8, bl: 0.95, shake: 0.12, hl: [-140, 148, 2.5, 'fist', 0, 100, 40], hr: [142, 148, -2.5, 'fist', 0, 100, 40] },
  sad: { eo: [0.72, 0.68], et: -0.35, low: 0.55, bh: [0.45, 0.4], bA: [-0.85, -0.9], bc: 0.4, pu: 1.3, ir: 1.08, gy: 0.55, gx: -0.2, mw: 0.78, mc: -0.95, ms: 0.1, lp: 1.1, tear: 0.55, ha: 0.17, hy: 14, turn: 0.1, sh: -14, bl: 0.75, nod: 0.3, hl: [40, 6, 0.75, 'cup', 0.3, 96, 130], hr: [150, 120, -1.2, 'rest', 0, 70, 60] },
  shocked: { eo: [1.24, 1.16], es: [1.04, 1], et: 0.1, low: 0.95, bh: [1.35, 1.2], bc: 1.2, ir: 0.72, pu: 0.55, mw: 0.58, mo: 1.05, mc: -0.2, ms: 0, te: 0.4, jaw: 0.55, sq: 0.1, hy: -14, ha: -0.04, turn: 0.1, bl: 0.2, sh: 24, hair: 0.1, hl: [-206, -70, -0.35, 'open', 0.3, 30, 90], hr: [60, 20, -0.9, 'flat', 0.3, 110, 130] },
  smug: { eo: [0.4, 0.3], et: 0.55, low: 0.85, bh: [1, 0.15], bc: 1.8, mw: 1.12, mc: 1.15, ms: 0.75, lp: 1.05, ha: -0.16, hy: -8, turn: 0.5, nod: -0.45, gx: -0.75, gy: 0.2, bl: 0.6, hl: HIP, hr: [128, 132, 0.2, 'fist', 0.3, 82, 120] },
  tipsy: { eo: [0.5, 0.26], et: 0.15, low: 0.75, bh: [0.95, 0.1], bA: [-0.35, 0], mw: 1.2, mo: 0.2, mc: 0.95, ms: 0.75, te: 0.7, to: 0.1, wob: 0.35, ha: 0.24, hx: 12, hy: 10, ca: -0.05, turn: 0.12, pu: 1.35, cr: 0.16, bl: 1.25, boatA: 0.16, hl: [-206, 104, -0.9, 'limp', 0.3, 60, 60], hr: [206, 10, 0.2, 'up2', 0.3, 30, 110] },
  love: { eo: [0.8, 0.76], low: 1, et: 0.1, bh: [0.75, 0.75], bA: [-0.6, -0.6], heart: 1, ir: 1.16, mw: 0.95, mo: 0.14, mc: 1.1, ms: 0, lp: 1.2, te: 0.4, ha: -0.16, hy: 8, turn: 0.2, bl: 1.25, sh: 18, hl: [-34, 4, 0.7, 'cup', 0.3, 110, 140], hr: [34, -2, -0.7, 'cup', 0.3, 110, 140] },
  // ---- showing off
  wink: { eo: [0.72, 0], lowR: -1.5, et: 0.4, bh: [0.95, -0.35], mw: 1.22, mo: 0.28, mc: 1.35, ms: 0.6, te: 1, ha: 0.14, turn: 0.2, bl: 0.95, hr: [196, -110, 0.35, 'up2', 0.3, 40, 100] },
  kiss: { lean: 0.3, eo: [0.4, 0], lowR: -1.5, et: 0.4, bh: [0.9, 0.4], mw: 0.34, mo: 0.1, mc: 0, ms: 0, lp: 2.5, te: 0, my: 2, ha: 0.12, bl: 1.1, turn: 0.1, hr: [128, 120, -0.6, 'open', 1, 90] },
  tempt: { lean: 0.45, eo: [0.5, 0.44], et: 0.5, bh: [0.6, 0.15], bc: 1.4, mw: 0.62, mo: 0.14, mc: 0.3, lp: 1.5, te: 0, ha: 0.13, pu: 1.35, bl: 0.8, turn: 0.1, hl: [-36, 190, 0.25, 'point', 1, 90] },
  tongue: { eo: [0.85, 0], lowR: -1.5, et: 0.35, bh: [1, 0], mw: 1.1, mo: 0.35, mc: 1.4, ms: 0.5, te: 1, to: 0.8, ha: -0.2, turn: 0.15, bl: 1.1, hr: [204, -100, 0.4, 'up2', 0.3, 40, 100] },
  laugh: { eo: 0, low: -1.1, et: 0, bh: [0.95, 1], bA: [-0.3, -0.3], mw: 1.5, mo: 1.5, mc: 1.4, ms: 0, te: 1.1, jaw: 0.45, sq: 0.06, hy: -12, ha: 0.12, turn: 0.1, nod: -0.4, bl: 1.15, sh: 16, hl: [-40, 60, 0.9, 'flat', 0.3, 110, 100], hr: [196, -90, 0.5, 'open', 0.3, 40, 90] },
  thrilled: { eo: 1.32, es: 1.1, et: 0, bh: 1.2, mw: 1.4, mo: 1.5, mc: 1.5, ms: 0, te: 1, mq: 2.1, star: 1, sq: 0.1, hy: -14, bl: 1, jaw: 0.4, hl: OPENL, hr: OPENR, sh: 18, hair: 0.08, turn: 0.1 },
  innocent: { eo: 1.16, es: 1.24, et: -0.15, low: 1.05, ir: 1.3, pu: 1.7, ex: 3, bh: [0.9, 0.9], bA: [-1, -1], mw: 0.5, mo: 0.06, mc: 0.9, ms: 0, my: 4, ha: 0.16, hy: 12, bl: 1.2, nod: 0.2, turn: 0.1, gy: -0.25, sh: 16, hl: [-34, 30, 0.75, 'cup', 0.3, 110, 130], hr: [34, 24, -0.75, 'cup', 0.3, 110, 130] },
  bliss: { eo: 0, low: -1, et: -0.1, bh: [0.9, 1.1], bA: [-0.7, -0.7], mw: 1.25, mo: 0.7, mc: 1.5, te: 0.3, to: 0.9, melt: 0.8, bl: 1.4, drool: 0.9, ha: 0.2, hy: 14, turn: 0.1, hl: [-132, 116, 0.5, 'cup', 1, 80], sh: 10 },
  // ---- left alone with nothing to do
  slow: { eo: 0, low: 0.5, et: 0.35, bh: [0.75, 0.55], bA: [-0.25, -0.2], bc: 1.5, mw: 0.98, mc: 1.15, ms: 0.2, lp: 1.1, ha: -0.04, turn: 0.2, nod: 0.25, hy: 6, bl: 1 },
  toss: { eo: [0.1, 0.05], low: 0.8, et: 0.5, bh: [0.9, 0.8], bc: 1.6, mw: 0.9, mc: 0.9, lp: 1.2, ha: 0.34, hx: 34, hy: 14, turn: -0.35, nod: 0.5, bl: 0.8, hr: [176, -120, 0.6, 'flat', 0.3, 60, 90] },
  tossed: { eo: [0.5, 0.44], low: 1, et: 0.6, bh: [1.05, 0.4], bc: 1.8, mw: 1.12, mc: 1.2, ms: 0.6, lp: 1.1, ha: -0.26, hx: -22, hy: -20, turn: 0.55, nod: -0.5, gx: 0.4, bl: 0.85, hr: [246, -96, 0.75, 'open', 0.3, 40, 90] },
  watch: { eo: [0.6, 0.55], low: 0.8, et: 0.3, gx: -0.85, gy: 0.95, noLook: 1, bh: [0.9, -0.2], bc: 1.2, mw: 0.66, mc: -0.15, ms: -0.4, mx: -5, ha: -0.16, hy: 10, nod: 0.5, turn: -0.35, hl: [-74, 70, 1.15, 'fist', 0.3, 130, 110] },
  watch2: { eo: [0.72, 0.66], low: 0.8, et: 0.3, gx: 0.9, gy: 0.95, noLook: 1, bh: [0.2, 1.1], bc: 1.2, mw: 0.6, mc: -0.3, ms: 0.3, mx: 6, ha: 0.16, hy: 10, nod: 0.5, turn: 0.5, hl: [-74, 70, 1.15, 'fist', 0.3, 130, 110], hr: [86, 66, -1.15, 'fist', 0.3, 130, 110] },
  hush: { eo: [0.9, 0.8], low: 0.95, et: 0.2, gx: 1.2, gy: 0.1, noLook: 1, bh: [0.9, 1], bA: [-0.4, -0.4], mw: 0.8, mc: 0.8, ms: -0.3, ha: 0.08, hx: -12, turn: 0.3, bl: 1, sweat: 0.3, hl: [-20, 118, 0.18, 'point', 1, 90] },
  // ---- ruining it
  dare: { lean: 0.9, eo: [1.14, 0.5], es: [1.12, 1], et: 0.5, bh: [1.15, -0.5], bA: [0, 0.7], mw: 1.65, mo: 0.5, mc: 1.4, ms: 0.45, te: 1.1, gr: 0.5, mq: 2.4, pu: 0.62, ha: -0.1, sh: 20, turn: 0.05, hl: [-250, 120, -0.2, 'claw', 0.3, 50, 90], hr: [250, 120, 0.2, 'claw', 0.3, 50, 90] },
  bite: { eo: 1.05, es: 0.8, et: 0.6, bA: [0.7, 0.7], ey: -46, bh: 0.2, pu: 0.5, mw: 2.3, mo: 3.4, mc: 0.5, ms: 0, te: 1.8, mq: 2.6, jaw: 1.7, fw: 1.12, lean: 0.4, sq: 0.18, hy: -30, my: -18, to: 0.5, turn: 0, hl: [-240, 20, -0.5, 'claw', 0.3, 40, 90], hr: [240, 20, 0.5, 'claw', 0.3, 40, 90], hair: 0.15 },
  mindblown: { eo: [1.42, 1.3], es: [1.28, 1.16], et: 0, pop: 1, bh: 1.1, ir: 0.72, pu: 0.45, mw: 1.05, mo: 2.6, mc: -0.2, te: 0.8, jaw: 1.5, sq: 0.2, hair: 0.95, hy: -6, fw: 0.95, to: 0.6, turn: 0, hl: [-240, -120, -0.6, 'open', 0.3, 30, 60], hr: [240, -120, 0.6, 'open', 0.3, 30, 60], shake: 0.5, mb: 0.9, sh: 30 },
  feral: { lean: 0.8, eo: [1.4, 0.85], es: [1.26, 0.95], et: 0.5, bh: [1.2, -0.5], bA: [0.3, 0.9], ir: 0.85, pu: 0.34, puR: 1, mw: 2.2, mo: 1.1, mc: 1.6, ms: 0.3, gr: 1, te: 1, mq: 2.6, mb: 0.86, jaw: 0.6, ha: -0.2, twist: 0.12, turn: 0, hl: [-184, 60, -0.35, 'claw', 1, 70], hr: [250, 110, 0.3, 'claw', 0.3, 50, 90], hair: 0.4, sh: 30, shake: 0.35 },
  scandal: { eo: [1.3, 1.2], es: [1.14, 1.06], et: -0.1, bh: [1.2, 1], ir: 0.78, pu: 0.5, mw: 0.56, mo: 1.15, mc: -0.2, ms: 0, te: 0.5, lp: 1.2, jaw: 0.6, bl: 0.9, sq: 0.18, fw: 0.92, hy: -20, ca: -0.06, ha: -0.1, turn: -0.2, hl: [-30, 74, 0.9, 'flat', 0.3, 110, 100], sh: 26, hair: 0.12 },
  rage: { eo: 0.62, es: 0.86, et: 1.1, low: 0.75, bh: [-1, -1], bA: [1.5, 1.5], pu: 0.34, ir: 0.7, ex: -6, ey: 14, cran: 1.14, mw: 1.95, mo: 1, mc: -0.55, ms: 0, gr: 1, mq: 4.5, mb: 1.12, my: 6, jaw: 0.35, fw: 1.08, cheek: 0.3, lean: 0.35, shake: 1, vein: 1, bl: 1, sh: 34, flame: 1, turn: 0, hl: [-232, 60, 0.1, 'fist', 0.3, 60, 60], hr: [232, 60, -0.1, 'fist', 0.3, 60, 60], hair: 0.3 },
  cry: { eo: [0.8, 0.72], et: -0.8, low: 0.5, bh: [0.9, 0.7], bA: [-1.2, -1.2], mw: 1.4, mo: 0.85, mc: -1.6, ms: 0.1, te: 0, wob: 0.8, pu: 1.6, ir: 1.12, tear: 1, melt: 0.22, ha: 0.16, hy: 26, sh: -22, bl: 0.95, jaw: 0.25, nose: 0.3, turn: 0.05, hl: [-150, 60, 0.5, 'cup', 1, 80], hr: [150, 120, -1.2, 'limp', 0, 70, 60] },
  bored: { eo: [0.32, 0.27], et: -0.2, low: 0.6, bh: [-0.1, -0.35], bc: 0, mw: 0.78, mc: -0.45, ms: -0.6, mx: 8, gx: 0.9, gy: -0.3, ha: 0.28, hx: -22, hy: 34, cheek: 0.2, sh: -18, turn: 0.1, hl: [-112, 82, 0.5, 'fist', 1, 60], bl: 0.25, sq: -0.06, noLook: 1 },
  dizzy: { eo: [1.12, 1.25], es: [1.08, 1.2], spiral: 1, et: -0.2, bh: [0.6, 1.1], bA: [-0.5, -0.5], mw: 1.3, mo: 0.5, wob: 1.5, mc: -0.2, te: 0.5, to: 1, twist: 0.45, ha: -0.22, turn: 0.05, boatA: 0.35, hl: [-210, -40, -0.8, 'limp', 0.3, 40, 80], bl: 1 },
  suspicious: { eo: [0.2, 0.42], et: 0.35, low: 0.55, bh: [-0.8, 0.8], bA: [0.8, 0.2], gx: -0.9, mw: 0.72, mc: -0.5, ms: -0.4, mx: -10, turn: 0.6, ha: 0.08, hx: 14, pu: 0.65, lp: 0.9, hr: UP },
  hunger: { lean: 0.28, eo: [0.95, 0.8], et: 0.35, gy: 1, noLook: 1, pu: 1.6, bh: [0.7, 0.4], mw: 1.2, mo: 0.2, mc: 0.9, ms: 0.3, te: 1.2, lp: 1.2, drool: 0.8, nod: 0.5, bl: 1, turn: 0.1, hl: [-156, 120, 0.3, 'pinch', 0.3, 60, 60], hr: [150, 120, -0.3, 'pinch', 0.3, 60, 60] },
  deadpan: { eo: 0.8, es: 0.72, et: 0, low: 0.9, bh: [-0.3, -0.3], bc: -0.8, ir: 0.8, pu: 0.75, ex: 10, mw: 0.55, mc: 0, ms: 0, lp: 0.6, bl: 0.05, turn: 0, noLook: 1, still: 1, sh: -8, hl: [-190, 170, 3.1, 'rest', 0, 10, 10], hr: [190, 170, -3.1, 'rest', 0, 10, 10] },
  soot: { eo: [1.08, 1], es: 1, et: 0, soot: 1, bh: -0.2, ir: 0.7, pu: 0.55, mw: 0.62, mo: 0.1, mc: -0.5, ms: 0, lp: 0.7, hair: 0.7, still: 1, noLook: 1, sh: -10, bl: 0, hy: 8, wob: 0.3, turn: 0, hl: [-190, 170, 3.1, 'limp', 0, 10, 10], hr: [190, 170, -3.1, 'limp', 0, 10, 10] },
  flinch: { eo: [0.25, 0.1], low: 0.2, et: -0.5, bA: [-0.5, -0.5], bh: [0.2, 0], mw: 1.4, mo: 0.4, mc: -0.8, gr: 1, te: 1, mq: 3.6, ha: 0.2, hx: 40, turn: 0.6, sq: -0.13, sh: 40, sweat: 1, hl: [-150, 0, -0.5, 'open', 0.3, 60], noLook: 1 },
  boop: { eo: 1.02, es: 1.06, cr: 1, gy: 0.7, et: -0.1, bh: [0.9, 0.5], mw: 0.5, mo: 0.1, mc: -0.5, ms: 0.2, lp: 1.3, nose: 1, sq: -0.16, cheek: 0.5, noLook: 1, hy: 14, turn: 0 },
  glass: { lean: 1.2, glass: 1, eo: [1.1, 1.15], es: [1.12, 1.25], et: 0, cr: 0.18, bh: 1, mw: 1.2, mo: 0.3, mc: -0.1, ms: 0, lp: 2.2, te: 0.5, mr: -0.09, pu: 1.1, cheek: 0.9, sq: -0.1, hl: [-178, 20, -0.25, 'open', 1, 40], hr: [178, 20, 0.25, 'open', 1, 40], hy: -10, turn: 0 },
  chug: { eo: [0.45, 0.35], low: 0, et: -0.2, bh: [1.2, 1], mw: 0.5, mo: 0.35, mc: 0.2, lp: 1.6, cheek: 1.7, fw: 1.05, nod: -1, ha: -0.2, hy: -20, sq: 0.1, bl: 1.2, te: 0, drink: 1, turn: 0.1, hr: [150, 168, -0.7, 'hold', 1, 60, 40] },
  passout: { eo: [0, 0.14], low: 0.9, et: -0.2, bh: [0.5, 1], mw: 1.2, mo: 0.3, mc: 1.3, ms: 0.5, to: 1, ha: 0.95, hx: -80, hy: 200, x: -30, melt: 0.3, bl: 1.5, drool: 1, sh: -10, still: 1, boatA: 0.5, turn: 0.1, hl: [-230, 170, -1, 'limp', 0.3, 30, 20], hr: [220, 170, 0.6, 'limp', 0, 30, 20] },
  meme: { eo: [1.1, 0.6], low: 1, et: 0.2, bh: [1.3, -0.4], bA: [0, 0.8], ir: 0.66, pu: 0.8, mw: 1.55, mo: 0.4, gr: 1, te: 1, mc: 1.35, ms: 0.15, mq: 2.6, ha: 0.16, turn: -0.15, bl: 0.9, hl: HIP },
  reach: { eo: [0.85, 0.7], et: 0.45, gy: 1, gx: -0.4, noLook: 1, mw: 0.9, mo: 0.2, mc: 0.9, ms: 0.6, lean: 0.36, turn: -0.2, bh: [0.2, 0.9], hl: [-96, 150, 2.6, 'pinch', 0.3, 90, 10], to: 0.35 },
  // ---- the truth: what the afterimage does half a second later
  longing: { eo: [0.6, 0.58], et: 0, low: 0.6, bh: [0.35, 0.35], bA: [-0.75, -0.75], bc: 0.5, pu: 1.35, mw: 0.74, mc: -0.15, ms: 0.1, gx: 0.5, ha: 0.08, turn: 0.3, bl: 0.4, hr: [120, 60, -0.6, 'rest', 0.3, 80, 90] },
  guilty: { eo: [0.5, 0.46], et: -0.25, low: 0.7, bh: [0.35, 0.3], bA: [-0.9, -0.9], bc: 0.3, gx: 0.9, gy: 0.7, mw: 0.72, mc: -0.6, ms: -0.2, ha: 0.14, nod: 0.4, turn: 0.45, sh: 14, bl: 0.5, sweat: 0.5, noLook: 1, hl: [-60, 40, 0.8, 'cup', 0.3, 100, 110] },
};
/** The same face, a little later: what her afterimage shows. Only love needs no correction. */
export const TRUTH = { neutral: 'longing', happy: 'longing', angry: 'cry', sad: 'cry', shocked: 'guilty', smug: 'guilty', tipsy: 'deadpan', love: 'love', dare: 'scandal', thrilled: 'deadpan', laugh: 'longing', rage: 'cry', feral: 'kiss', wink: 'longing', kiss: 'bliss', tempt: 'innocent', hunger: 'tempt', scandal: 'smug', mindblown: 'bored', bliss: 'suspicious', bite: 'flinch', bored: 'longing', innocent: 'feral', suspicious: 'guilty', deadpan: 'laugh', soot: 'laugh', slow: 'longing', toss: 'guilty', tossed: 'longing', watch: 'longing', watch2: 'cry', hush: 'laugh' };
/** Mood or face -> poster colours. */
export const COLOURS = { neutral: 'lounge', happy: 'sunny', angry: 'fire', sad: 'blue', shocked: 'pale', smug: 'lounge', tipsy: 'love', love: 'love', wink: 'love', kiss: 'love', tempt: 'love', tongue: 'sunny', laugh: 'sunny', thrilled: 'sunny', innocent: 'love', bliss: 'love', dare: 'max', bite: 'max', mindblown: 'pale', feral: 'max', scandal: 'pale', rage: 'fire', cry: 'blue', bored: 'lounge', dizzy: 'sunny', suspicious: 'lounge', hunger: 'sunny', deadpan: 'pale', soot: 'pale', flinch: 'pale', boop: 'sunny', glass: 'lounge', chug: 'divine', passout: 'love', meme: 'max', longing: 'blue', guilty: 'blue', slow: 'lounge', toss: 'lounge', tossed: 'sunny', watch: 'lounge', watch2: 'lounge', hush: 'lounge' };
export const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'];
export const EXTRAS = Object.keys(F).filter((k) => !MOODS.includes(k));
export const FACES = {}; for (const k in F) FACES[k] = { ...BASE, ...face(F[k]), noLook: F[k].noLook, still: F[k].still };
/** Change a face on the fly with the same short notation. */
export const tweak = (name, o) => ({ ...(FACES[name] || FACES.neutral), ...(o ? face(o) : null) });
