// THE BIG TOWN / PAPER TOWN: what every 3D overworld file shares. The GL state (ST.R), textures made from 2D canvases, the die-cut sticker
// rim, the camera and its projection both ways, and the one call that stands a paper cutout up in the world.
import * as G from './gl.js';

const MAX = window.MAX, K = MAX.ui.kit, { TAU } = K;
export const Q = 1.5; // texture pixels per world unit
export const ST = { R: null, near: 1 }; // the GL state, made on first use; null when the 2D street draws. near: the scale of personal space
// THE STREET'S SCALE (MAX-178): the street's people, signs and eye are this size against the 2D street's coordinates, so a door is 1.2 people
// tall, the road is a real two-lane road and the kitchens stand back on their pavement. Rooms keep their own scale (1).
export const SC = 0.4;
export const M = new Float32Array(16); // the one scratch model matrix
export const EDGE = [0.42, 0.27, 0.2, 1]; // the brown of cardboard seen edge-on

/** A canvas w x h (world units) drawn by fn(g) at Q pixels a unit. */
export function canvas(w, h, fn) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * Q); cv.height = Math.ceil(h * Q); const g = cv.getContext('2d'); g.scale(Q, Q); fn(g); return cv; }
/** The sticker look: the picture again, with a white die-cut rim round it. Returns a new canvas (or draws into `into`). */
export function dieCut(src, into) {
  const r = Math.round(4 * Q), cv = into || document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const sil = rim(src); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); } g.drawImage(src, 0, 0); return cv;
}
let rimCv = null; function rim(src) { rimCv = rimCv || document.createElement('canvas'); rimCv.width = src.width; rimCv.height = src.height; const g = rimCv.getContext('2d'); g.clearRect(0, 0, src.width, src.height); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, src.width, src.height); g.globalCompositeOperation = 'source-over'; return rimCv; }
/** A texture made once per key (the oldest goes when there are too many). */
export function tex(key, w, h, fn) { const R = ST.R; let t = R.tex.get(key); if (!t) { t = G.texture(R.g, canvas(w, h, fn)); t.w = w; t.h = h; keep(key, t); } return t; }
/** A die-cut cutout texture, made once per key. */
export function cutTex(key, w, h, fn) { const R = ST.R; let t = R.tex.get(key); if (!t) { t = G.texture(R.g, dieCut(canvas(w, h, fn))); t.w = w; t.h = h; keep(key, t); } return t; }
function keep(key, t) { const R = ST.R; R.tex.set(key, t); if (R.tex.size > 340) { const k0 = R.tex.keys().next().value; R.g.gl.deleteTexture(R.tex.get(k0)); R.tex.delete(k0); } }

// ================= CAMERA =================
/** Points the camera. fov: vertical, radians. */
export function setCamera(eye, look, roll = 0, fov = 0.62, near = 20) {
  const R = ST.R; R.view = G.lookAt(eye, look, roll); R.fov = fov; R.proj = G.perspective(fov, 1600 / 900, near, 7000); R.vp = G.mul(R.proj, R.view.m); R.eye = eye;
}
/** World point (x, y on the ground, h up) to screen. w <= 0: behind the camera. */
export function project(x, y, h = 0) { const m = ST.R.vp, X = x, Y = h, Z = y, w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return { x: ((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w + 1) * 800, y: (1 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w) * 450, w }; }
/** Screen point to the ground plane, or null above the horizon. */
export function unproject(sx, sy) {
  const R = ST.R, v = R.view, th = Math.tan(R.fov / 2), nx = (sx / 800 - 1) * th * (1600 / 900), ny = (1 - sy / 450) * th;
  const d = [v.f[0] + v.r[0] * nx + v.up[0] * ny, v.f[1] + v.r[1] * nx + v.up[1] * ny, v.f[2] + v.r[2] * nx + v.up[2] * ny]; if (d[1] >= -1e-4) return null;
  const k = -R.eye[1] / d[1]; return { x: R.eye[0] + d[0] * k, y: R.eye[2] + d[2] * k };
}
/** Facing the camera (around the vertical axis only), like a standee turned towards you. */
export const facing = (x, y) => Math.atan2(ST.R.eye[0] - x, ST.R.eye[2] - y);

// ================= DRAWING =================
/** A paper cutout standing at (x, y): faces the camera unless o.ry says otherwise. o: { ry, rx, rz, sx, lift, board, tint, cut } */
export function cut(t, x, y, w, h, o = {}) {
  const R = ST.R, ry = o.ry == null ? facing(x, y) : o.ry, sx = w * (o.sx == null ? 1 : o.sx);
  if (o.board) { const bx = -Math.sin(ry) * 4 + Math.cos(ry) * 3, bz = -Math.cos(ry) * 4 - Math.sin(ry) * 3; G.place(x + bx, (o.lift || 0) - 2, y + bz, sx, h, ry, o.rx || 0, o.rz || 0, M); G.draw(R.g, R.quad, M, { tex: t, lit: 0, tint: o.edge || EDGE }); }
  G.place(x, o.lift || 0, y, sx, h, ry, o.rx || 0, o.rz || 0, M); G.draw(R.g, R.quad, M, { tex: t, lit: 0, tint: o.tint, cut: o.cut });
}
// ================= PERSONAL SPACE (MAX-167) =================
// A standee that stands right in front of your eyes would fill the screen. Within NEAR of the eye it fades out (down to FAINT at
// arm's length, still plain to see), and it is drawn after everything else without writing depth, so nobody behind it is cut out. Clicks are not affected.
export const NEAR = 200, GHOST = 90, FAINT = 0.4;
const later = [];
/** How strongly a standee at (x, y) is drawn: 1 beyond NEAR of the eye, down to FAINT at GHOST and nearer. */
export function presence(x, y) { const e = ST.R.eye, d = Math.hypot(e[0] - x, e[2] - y) / (ST.near || 1); return d >= NEAR ? 1 : FAINT + (1 - FAINT) * Math.max(0, (d - GHOST) / (NEAR - GHOST)); }
/** cut() for a standee: as it is when far, faded and put off till flush() when near. Returns how strongly it is drawn. */
export function soft(t, x, y, w, h, o = {}) {
  const a = presence(x, y); if (a >= 1) { cut(t, x, y, w, h, o); return 1; }
  const e = ST.R.eye; later.push({ t, x, y, w, h, o: Object.assign({}, o, { tint: [1, 1, 1, a], edge: [EDGE[0], EDGE[1], EDGE[2], a], cut: 0.02 }), d: Math.hypot(e[0] - x, e[2] - y) }); return a;
}
/** Draws the faded standees, far ones first, without writing depth. Call once, after everything solid. */
export function flush() {
  if (!later.length) return; const gl = ST.R.g.gl; gl.depthMask(false); later.sort((p, q) => q.d - p.d);
  for (const q of later) cut(q.t, q.x, q.y, q.w, q.h, q.o); later.length = 0; gl.depthMask(true);
}
const shadowTex = () => tex('shadow', 64, 32, (g) => { const r = g.createRadialGradient(32, 16, 2, 32, 16, 30); r.addColorStop(0, 'rgba(30,8,36,.45)'); r.addColorStop(1, 'rgba(30,8,36,0)'); g.fillStyle = r; g.save(); g.scale(1, 0.5); g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.restore(); g.fill(); });
/** A soft shadow on the ground under somebody. */
export function shadow(x, y, w) { const R = ST.R; R.g.gl.depthMask(false); G.place(x, 0.8, y + w * 0.25, w, w * 0.5, 0, -Math.PI / 2, 0, M); G.draw(R.g, R.quad, M, { tex: shadowTex(), lit: 0, cut: 0.01 }); R.g.gl.depthMask(true); }
/** A flat picture lying on the ground (or on a surface h up), centred at (x, y). */
export function flat(t, x, y, w, d, h = 0.9, ry = 0) { G.place(x, h, y + d / 2, w, d, ry, -Math.PI / 2, 0, M); G.draw(ST.R.g, ST.R.quad, M, { tex: t, lit: 0 }); }
/** A wall panel hinged at its foot: a = 1 stands up, 0 lies flat (pop-up book). ry: which way it faces. */
export function panel(t, x, y, w, h, ry, a, o = {}) { G.place(x, o.lift || 0, y, w, h, ry, -(1 - a) * Math.PI / 2, 0, M); G.draw(ST.R.g, ST.R.quad, M, { tex: t, lit: 0, tint: o.tint, cut: o.cut == null ? 0.02 : o.cut }); }
/** A ceiling: a picture facing down, h up, over a w x d room centred on the origin. */
export function lid(t, w, d, h) { G.place(0, h, -d / 2, w, d, 0, Math.PI / 2, 0, M); G.draw(ST.R.g, ST.R.quad, M, { tex: t, lit: 0 }); }
