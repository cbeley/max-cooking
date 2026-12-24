// THE BIG TOWN (MAX-142): FIVE STOVE STREET in real 3D. The street's rules, people and keys stay in src/ui/overworld (the model); this file only
// draws them: a WebGL town with tilted camera swoops, the kitchens as pop-up-book fronts with depth behind them, and everybody as flat paper
// cutouts that spin like cardboard standees. It sets MAX.overworld.renderer; without WebGL (or with ?ow=2d) the 2D street stays.
//   MAX.overworld.screenOf(x, y, h)   where a street point (model units, h above the ground) is on the screen; tests click with it.
import * as G from './gl.js';
import * as Wk from '../overworld/walk.js';
import { kitchen, bubble, helpArrow, BASE } from '../overworld/art.js';
import { drawHud, prompt, bust, crate, drawStreet } from '../overworld/street.js';
import { PROPS, propArt, SKY, POKE } from './props.js';
import { slowMeter } from './slow.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, txt, at, star, icon, hit, clamp, backOut, reduced } = K;
const P = MAX.progress;
const off = () => { try { return /(?:\?|&)ow=2d\b/.test(location.search); } catch (e) { return false; } };
// MAX-146: Settings > Town. settings.town is '3d', '2d', or unset (3D, and it may fold itself flat when frames run slow). Only an unset town
// folds by itself: somebody who picked 3D in Settings keeps it, slow or not.
const town3d = () => MAX.save.get('settings').town !== '2d';

// ================= SET-UP =================
let R = null, failed = false, lost = 0; // R: the GL state, made on first use
const Q = 1.5; // texture pixels per street unit
const SCALE = 0.8; // the 3D picture is drawn a little smaller than the screen and stretched: it is soft and flat-coloured anyway, and copying it costs less
/** A canvas w x h (street units) drawn by fn(g) at Q pixels a unit. */
function canvas(w, h, fn) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * Q); cv.height = Math.ceil(h * Q); const g = cv.getContext('2d'); g.scale(Q, Q); fn(g); return cv; }
function setup() {
  const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const g = G.open(cv); if (!g) return null;
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (R && R.cv === cv) { R = null; lost++; } }); // the GPU went away: the 2D street this frame, a fresh town the next (three tries)
  const r = { g, cv, quad: G.unitQuad(g), tex: new Map(), town: G.mesh(g, town()), cam: null, look: null, eye: null, swoop: 1, me: { spin: 0, face: 1, frame: -1, tex: null, cv: null }, buddy: { tex: null, cv: null, frame: -1 }, front: [], frontT: 0, pop: new Map() };
  return r;
}
/** The sticker look: the picture again, with a white die-cut rim round it. Returns a new canvas (or draws into `into`). */
function dieCut(src, into) {
  const r = Math.round(4 * Q), cv = into || document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const sil = rim(src); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); } g.drawImage(src, 0, 0); return cv;
}
let rimCv = null; function rim(src) { rimCv = rimCv || document.createElement('canvas'); rimCv.width = src.width; rimCv.height = src.height; const g = rimCv.getContext('2d'); g.clearRect(0, 0, src.width, src.height); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, src.width, src.height); g.globalCompositeOperation = 'source-over'; return rimCv; }
/** A cutout texture: drawn once per key, die-cut. */
function cutTex(key, w, h, fn) { let t = R.tex.get(key); if (!t) { t = G.texture(R.g, dieCut(canvas(w, h, fn))); R.tex.set(key, t); } return t; }
/** A texture made once per key. */
function tex(key, w, h, fn) { let t = R.tex.get(key); if (!t) { t = G.texture(R.g, canvas(w, h, fn)); t.w = w; t.h = h; R.tex.set(key, t); if (R.tex.size > 300) { const k0 = R.tex.keys().next().value; R.g.gl.deleteTexture(R.tex.get(k0)); R.tex.delete(k0); } } return t; }

// ================= THE TOWN (one static mesh) =================
const KX = Wk.KX, D = { x0: -900, x1: 2500 };
const HOUSE = ['#ff8fb0', '#ffd27a', '#9fd8ff', '#c9a0ff', '#8ee5a0', '#ffb36b', '#f7a6d8'];
function town() {
  const b = G.builder();
  b.ground(D.x0, -1800, D.x1, 446, '#e9c9b0'); // the plaza behind the kitchens
  b.ground(D.x0, 446, D.x1, 580, '#f3dcc0', 0.2); b.ground(D.x0, 580, D.x1, 592, '#c98f74', 0.4); b.ground(D.x0, 592, D.x1, 668, '#a87686', 0.3); b.ground(D.x0, 668, D.x1, 678, '#c98f74', 0.4);
  b.ground(D.x0, 678, D.x1, 1900, '#7fcf5a', 0.2); // the park
  for (let x = D.x0; x < D.x1; x += 70) b.ground(x, 446, x + 3, 580, '#e2c4a6', 0.5); // paving lines
  // five districts: each kitchen's block of pavement has its own colour and its own kerb
  const PAVE = ['#ffd6e0', '#d9ccff', '#ffe0b8', '#e3f0c8', '#d6e6ff'], KERB = ['#ff8fb0', '#8a6cff', '#ff9a4a', '#8ccf5a', '#6f9cff'];
  for (let w = 0; w < 5; w++) { const x0 = w ? (KX[w - 1] + KX[w]) / 2 : D.x0, x1 = w < 4 ? (KX[w] + KX[w + 1]) / 2 : D.x1; b.ground(x0 + 4, 300, x1 - 4, 576, PAVE[w], 0.3); b.box(x0 + 4, 0, 574, x1 - 4, 5, 584, KERB[w]); for (let x = x0 + 40; x < x1 - 20; x += 70) b.ground(x, 446, x + 3, 574, KERB[w], 0.5); }
  for (let x = D.x0 + 20; x < D.x1; x += 120) b.ground(x, 627, x + 60, 633, '#fff3c4', 0.5); // the lane's dashes
  // depth behind each kitchen's paper front
  const H = [150, 236, 150, 128, 0], W = [128, 112, 132, 104, 0], COL = ['#e04a6a', '#45209a', '#c84c12', '#e8dcc8', '#c9c9e0'];
  for (let w = 0; w < 5; w++) {
    if (w === 4) { b.cone(KX[w], 0, BASE - 60, 64, 260, '#dcdcf0', 10, 60); b.cone(KX[w], 260, BASE - 60, 62, 90, '#3a54cf', 10, 0); continue; } // the rocket
    b.box(KX[w] - W[w], 0, BASE - 150, KX[w] + W[w], H[w], BASE - 3, COL[w]);
    if (w === 3) b.cone(KX[w], 0, BASE - 420, 330, 420, '#8a3a4c', 12, 70); // the volcano behind Nonna's house
    if (w === 1) b.cone(KX[w], 236, BASE - 75, 150, 50, '#3b1a8c', 4); // a roof
  }
  // the rest of the town: houses behind, two rows, so the street is a street in a town
  let i = 0; for (const z of [180, -120]) for (let x = D.x0 + 80; x < D.x1; x += 190, i++) {
    const h = 120 + ((i * 53) % 140) + (z < 0 ? 80 : 0), w = 70 + ((i * 31) % 30), col = HOUSE[i % HOUSE.length];
    b.box(x - w, 0, z - 60, x + w, h, z + 60, col); b.cone(x, h, z, w * 1.32, 50 + ((i * 17) % 40), ['#d8434f', '#5a2bc4', '#ff8a1f', '#3a54cf'][i % 4], 4);
    for (let k = 0; k < 2; k++) b.box(x - w + 18 + k * (w - 6), h * 0.45, z + 60, x - w + 48 + k * (w - 6), h * 0.45 + 30, z + 62, '#fff3c4');
  }
  b.box(D.x0, 0, -1800, D.x0 + 20, 0.1, -1790, '#000'); // keeps the bounds honest for the camera, invisible in practice
  return b;
}

// ================= CAMERA =================
// Behind and above Max, looking down the street at about 30 degrees. It lags, pulls back and tilts while he runs, swoops in from the
// sky when the street opens and dives at the door he hops into.
function camera(S, t, dt) {
  const me = S.me, run = !!me.auto, k = Math.min(1, dt * (run ? 3 : 5));
  const hop = S.hop, door = hop ? hop.p : null;
  let fx = clamp(me.x, 300, 1300), fz = me.y, back = run ? 900 : 760, up = run ? 640 : 540, roll = run && !reduced() ? clamp(-me.vx / 9000, -0.05, 0.05) : 0;
  if (door) { const q = clamp(hop.t / 0.3, 0, 1); fx = door.x; fz = door.y; back = 760 - 520 * q; up = 540 - 400 * q; roll = reduced() ? 0 : 0.12 * q; }
  R.swoop = Math.max(0, R.swoop - dt / 0.9); const s = reduced() ? 0 : R.swoop * R.swoop; up += s * 900; back += s * 300; roll += s * 0.25;
  const want = { x: fx, z: fz, back, up, roll }; if (!R.cam) R.cam = Object.assign({}, want);
  for (const key in want) R.cam[key] += (want[key] - R.cam[key]) * (door ? Math.min(1, dt * 14) : k);
  const c = R.cam, eye = [c.x, c.up, c.z + c.back], look = [c.x, 60, c.z - 70];
  R.view = G.lookAt(eye, look, c.roll); R.proj = G.perspective(0.62, 1600 / 900, 20, 6000); R.vp = G.mul(R.proj, R.view.m); R.eye = eye;
}
/** Street point (x, y on the ground, h up) to screen. */
function project(x, y, h = 0) { const m = R.vp, X = x, Y = h, Z = y, w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return { x: ((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w + 1) * 800, y: (1 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w) * 450, w }; }
/** Screen point to the street (the ground plane). */
function unproject(sx, sy) {
  const v = R.view, th = Math.tan(0.31), nx = (sx / 800 - 1) * th * (1600 / 900), ny = (1 - sy / 450) * th;
  const d = [v.f[0] + v.r[0] * nx + v.up[0] * ny, v.f[1] + v.r[1] * nx + v.up[1] * ny, v.f[2] + v.r[2] * nx + v.up[2] * ny]; if (d[1] >= -1e-4) return null;
  const k = -R.eye[1] / d[1]; return { x: R.eye[0] + d[0] * k, y: R.eye[2] + d[2] * k };
}
/** Facing the camera (around the vertical axis only), like a standee turned towards you. */
const facing = (x, y) => Math.atan2(R.eye[0] - x, R.eye[2] - y);

// ================= PICTURES =================
function frontTex(w, open, t) { // the kitchen's 2D art becomes its pop-up front; redrawn a few times a second so the neon still flickers
  const key = 'front' + w + open, slot = R.front[w] || (R.front[w] = {});
  if (slot.key !== key || (t - (slot.t || 0) > 0.25 && R.redraws-- > 0)) { // at most one flicker redraw a frame
    slot.cv = slot.cv || document.createElement('canvas'); const cv = slot.cv; cv.width = 340 * Q; cv.height = 340 * Q; const g = cv.getContext('2d'); g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, 340, 340);
    g.translate(170 - KX[w], 330 - BASE); kitchen(g, w, open, t);
    if (!slot.tex) slot.tex = G.texture(R.g, cv); else slot.tex.put(cv); slot.key = key; slot.t = t;
  }
  return slot.tex;
}
function plateTex(p, o) { // a plate seen from above: number, stars, a glow for the next one
  return tex(['pl', p.w, p.s, o.open, o.next, o.on, o.stars, o.crown].join(), 120, 120, (g) => {
    g.translate(60, 60); if (o.next) { g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fillStyle = 'rgba(255,212,46,.6)'; g.fill(); }
    if (p.s === 2) { g.beginPath(); g.roundRect(-46, -30, 92, 60, 14); g.fillStyle = !o.open ? '#8d7b99' : o.on ? C.yellow : '#d8434f'; g.fill(); g.lineWidth = 5; g.strokeStyle = OUT; g.stroke(); if (o.open) icon(g, 'skull', 0, -2, 40); }
    else { g.beginPath(); g.arc(0, 0, 42, 0, TAU); g.fillStyle = !o.open ? '#b9a9c4' : o.on ? C.yellow : '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = OUT; g.stroke(); g.beginPath(); g.arc(0, 0, 28, 0, TAU); g.lineWidth = 2.5; g.strokeStyle = 'rgba(43,16,48,.35)'; g.stroke(); if (o.open) txt(g, p.s + 1, 0, 0, 34, { fill: o.on ? OUT : C.pink, lw: 0 }); }
    if (o.open) for (let q = 0; q < 3; q++) star(g, (q - 1) * 24, 46, 10, q < o.stars ? C.yellow : 'rgba(43,16,48,.4)', 3);
    if (o.crown) icon(g, 'crown', 34, -36, 30);
  });
}
const shadowTex = () => tex('shadow', 64, 32, (g) => { const r = g.createRadialGradient(32, 16, 2, 32, 16, 30); r.addColorStop(0, 'rgba(30,8,36,.45)'); r.addColorStop(1, 'rgba(30,8,36,0)'); g.fillStyle = r; g.save(); g.scale(1, 0.5); g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.restore(); g.fill(); });
/** Max (or the second chef) as a cutout. Redrawn only when his picture changes, at most 20 times a second. */
function chefTex(slot, id, dir, walk, t) {
  const frame = dir + (walk ? Math.floor(walk * 3) % 8 : 'still') + id;
  if (!slot.cv) slot.cv = document.createElement('canvas');
  if (frame !== slot.frame && t - (slot.t || -1) > 0.05) {
    const raw = slot.raw || (slot.raw = document.createElement('canvas')); raw.width = 160 * Q; raw.height = 160 * Q; const g = raw.getContext('2d'); g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, 160, 160);
    g.translate(80, 148); MAX.drawChef(g, id, { t, id, dir, walk: walk || 0, carry: false, act: 0, dash: false, max: false, sad: false });
    const cv = dieCut(raw, slot.cv); if (!slot.tex) slot.tex = G.texture(R.g, cv); else slot.tex.put(cv); slot.frame = frame; slot.t = t;
  }
  return slot.tex;
}
const personTex = (p) => cutTex(p.stroller ? 'walker/' + p.kind : 'crate/' + p.who + '/' + (p.shade ? 'shade' : p.mood || 'happy') + '/' + (p.look || ''), 240, 250, (g) => {
  g.translate(120, 242);
  if (p.stroller) { g.scale(0.9, 0.9); MAX.drawCustomer(g, p.kind, { t: 1.5, mood: 1, eat: 0, angry: false }); return; }
  if (p.shade) crate(g, () => { g.fillStyle = '#2b1030'; g.beginPath(); g.ellipse(0, -44, 30, 16, 0, 0, TAU); g.fill(); for (const x of [-11, 11]) { g.beginPath(); g.ellipse(x, -48, 6, 7, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); } });
  else crate(g, () => { g.save(); g.translate(0, -30); bust(g, p.who, p.mood || 'happy', p.look); g.restore(); });
});

// ================= DRAWING =================
const M = new Float32Array(16);
const EDGE = [0.42, 0.27, 0.2, 1]; // the brown of cardboard seen edge-on
function cut(t, x, y, w, h, o = {}) {
  const ry = o.ry == null ? facing(x, y) : o.ry, sx = w * (o.sx == null ? 1 : o.sx);
  if (o.board) { const bx = -Math.sin(ry) * 4 + Math.cos(ry) * 3, bz = -Math.cos(ry) * 4 - Math.sin(ry) * 3; G.place(x + bx, (o.lift || 0) - 2, y + bz, sx, h, ry, o.rx || 0, o.rz || 0, M); G.draw(R.g, R.quad, M, { tex: t, lit: 0, tint: EDGE }); }
  G.place(x, o.lift || 0, y, sx, h, ry, o.rx || 0, o.rz || 0, M); G.draw(R.g, R.quad, M, { tex: t, lit: 0, tint: o.tint, cut: o.cut });
}
function shadow(x, y, w) { R.g.gl.depthMask(false); G.place(x, 0.8, y + w * 0.25, w, w * 0.5, 0, -Math.PI / 2, 0, M); G.draw(R.g, R.quad, M, { tex: shadowTex(), lit: 0, cut: 0.01 }); R.g.gl.depthMask(true); }
/** A pop-up-book prop: lies flat until Max comes near, then springs up with a wobble. */
function popUp(id, x, y, near, dt) {
  let s = R.pop.get(id); if (!s) R.pop.set(id, (s = { a: near ? 1 : 0, v: 0 })); const want = near || reduced() ? 1 : 0;
  s.v += (want - s.a) * 160 * dt; s.v *= Math.max(0, 1 - 11 * dt); s.a += s.v * dt; if (reduced()) s.a = want; return s.a;
}

function render(c, S, t, dt) {
  const { gl } = R.g, me = S.me, n = S.next(); camera(S, t, dt); R.redraws = 1;
  const pr = Math.min(1.25, MAX.pixelRatio || 1) * SCALE, W = Math.round(1600 * pr), H = Math.round(900 * pr); if (R.cv.width !== W) { R.cv.width = W; R.cv.height = H; }
  gl.viewport(0, 0, W, H); gl.clearColor(1, 0.72, 0.6, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(R.g.U.uVP, false, R.vp);
  // the sky, the town, the kitchens' fronts
  G.place(800, -400, -2600, 9000, 3400, 0, 0, 0, M); G.draw(R.g, R.quad, M, { tex: tex('sky', 256, 128, SKY), lit: 0 });
  G.draw(R.g, R.town, G.IDENT, { lit: 1 });
  for (let w = 0; w < 5; w++) { const open = P.unlocked(w, 0); cut(frontTex(w, open, t), KX[w], BASE + 1, 340, 340, { ry: 0, lift: -10 }); }
  // folding doors: each boss door opens like a pop-up book when Max comes close, and wide when he hops in
  for (let w = 0; w < 5; w++) {
    const p = Wk.stopAt(w, 2), d = Math.hypot(me.x - p.x, me.y - p.y), hopIn = S.hop && S.hop.p === p ? 1 : 0, a = Math.max(hopIn, P.unlocked(w, 2) ? clamp(1 - (d - 90) / 120, 0, 1) * 0.55 : 0);
    if (a <= 0.01) continue; const y0 = BASE + 2 + (w === 4 ? -26 : 0), col = ['#ff2f7e', '#2fd6ff', '#8a3a1a', '#4fb52f', '#3a54cf'][w], hy = w === 4 ? 26 : 0;
    const dark = tex('doorway', 8, 8, (g) => { g.fillStyle = '#2b1030'; g.fillRect(0, 0, 8, 8); }), leaf = tex('door' + w, 32, 84, (g) => { g.fillStyle = col; g.fillRect(0, 0, 32, 84); g.lineWidth = 5; g.strokeStyle = OUT; g.strokeRect(2.5, 2.5, 27, 79); g.fillStyle = '#bdf0ff'; g.fillRect(8, 10, 16, 26); });
    G.place(KX[w], hy, y0 + 0.5, 60, 84, 0, 0, 0, M); G.draw(R.g, R.quad, M, { tex: dark, lit: 0 });
    for (const side of [-1, 1]) { const ang = side * a * 1.9; G.place(KX[w] + side * 30 - side * 15 * Math.cos(ang), hy, y0 + 1 + 15 * Math.abs(Math.sin(ang)), 30, 84, -ang, 0, 0, M); G.draw(R.g, R.quad, M, { tex: leaf, lit: 0 }); }
  }
  // plates on the pavement (flat on the ground)
  for (const p of Wk.STOPS) { const o = { open: S.open(p), next: p === n, on: Wk.standing(me) === p, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s) }; G.place(p.x, 0.9, p.y + 48, 96, 96, 0, -Math.PI / 2, 0, M); G.draw(R.g, R.quad, M, { tex: plateTex(p, o), lit: 0 }); }
  // pop-up props
  // pop-up props: things beside and behind Max stand up as he comes near; things between him and the camera fold down flat out of the way
  for (const q of PROPS) {
    const front = q.y > me.y + 60, near = !front && Math.hypot(q.x - me.x, q.y - me.y) < 560, a = popUp(q.id, q.x, q.y, near, dt);
    cut(propArt(R, cutTex, q), q.x, q.y, q.w, q.h, { board: a > 0.3, ry: a > 0.02 ? facing(q.x, q.y) * 0.5 : 0, rx: (1 - a) * (front ? Math.PI / 2 : -Math.PI / 2) });
  }
  // everybody: shadows first, then the cutouts
  const all = S.crowd.map((p) => ({ p, x: p.x, y: p.y })); all.push({ me: true, x: me.x, y: me.y }); if (S.two() && S.buddy.x) all.push({ buddy: true, x: S.buddy.x, y: S.buddy.y });
  for (const o of all) shadow(o.x, o.y, o.me || o.buddy ? 60 : 80);
  all.sort((a, b) => a.y - b.y);
  for (const o of all) {
    if (o.me) { drawMe(S, t, dt); continue; }
    if (o.buddy) { const b = S.buddy; cut(chefTex(R.buddy, chefId(1), b.dir === 'up' || b.dir === 'down' ? 'down' : b.dir, b.moving ? b.walk : 0, t), b.x, b.y, 128, 128, { sx: 0.85, board: true }); continue; }
    if (o.p.poke != null) { drawPoke(o.p, t); continue; }
    const p = o.p, bob = reduced() ? 0 : Math.abs(Math.sin(t * 3 + p.x)) * (p.stroller && p.stop <= 0 ? 8 : 3), talk = p.said != null && p.said < 1.4 && !reduced() ? Math.sin(t * 18) * 0.04 : 0;
    const sp = spinOf(p, t), flip = p.stroller ? (p.dir < 0 ? -1 : 1) : 1;
    cut(personTex(p), p.x, p.y, p.stroller ? 150 : 170, p.stroller ? 156 : 177, { lift: bob, sx: flip * sp * (1 + talk), board: true });
  }
  c.drawImage(R.cv, 0, 0, 1600, 900);
}
/** A district's silly thing, and what it does when poked (k: seconds since). */
function drawPoke(p, t) {
  const q = POKE[p.poke], k = p.said == null ? 9 : p.said, a = Math.max(0, 1 - k / 1.2), tx = cutTex('poke/' + q.kind, q.w, q.h, q.draw), still = reduced();
  const o = { board: true, ry: facing(p.x, p.y), lift: 0, sx: 1, rz: 0 };
  if (!still && a > 0) {
    if (q.kind === 'shake') o.sx = Math.cos(k * 18); // spins like a top
    if (q.kind === 'cat') o.rz = Math.sin(k * 30) * 0.25 * a;
    if (q.kind === 'pinata') o.rz = Math.sin(k * 9) * 0.6 * a;
    if (q.kind === 'pot') { o.lift = Math.abs(Math.sin(k * 14)) * 30 * a; o.sx = 1 + Math.sin(k * 28) * 0.08 * a; }
    if (q.kind === 'rocket') o.lift = Math.sin(Math.min(1, k / 1.2) * Math.PI) * 320;
  } else if (!still && q.kind === 'cat') o.rz = Math.sin(t * 4) * 0.06; // it never stops waving
  cut(tx, p.x, p.y, q.w * 0.7, q.h * 0.7, o);
  if (p.said != null && !p.burst) { p.burst = true; const s = project(p.x, p.y, q.h * 0.45); if (MAX.fx && s.w > 0) MAX.fx.burst(q.kind === 'pinata' ? 'confetti' : 'stars', s.x, s.y, { n: 36 }); K.sfx('trick'); }
  if (p.said == null) p.burst = false;
}
/** Cardboard standees spin round when somebody talks to them and when a passer-by turns back: 1 -> -1 -> 1 across the width. */
const spins = new Map();
function spinOf(p, t) {
  let s = spins.get(p.id); if (!s) spins.set(p.id, (s = { dir: p.dir, said: null, t: -9 }));
  if (p.said != null && s.said == null) s.t = t; if (p.dir !== s.dir) { s.t = t; s.dir = p.dir; } s.said = p.said;
  const k = (t - s.t) / 0.45; return k >= 1 || reduced() ? 1 : Math.cos(k * TAU);
}
const chefId = (i) => (MAX.chefPick ? MAX.chefPick.ids()[i] : i);
/** Max: a cardboard standee that spins when he turns round, leans when he runs and jumps into a door. */
function drawMe(S, t, dt) {
  const me = S.me, s = R.me, face = me.dir === 'left' ? -1 : me.dir === 'right' ? 1 : s.face;
  if (face !== s.face) { s.face = face; s.spin = 1; } s.spin = Math.max(0, s.spin - dt / 0.22);
  const hop = S.hop, k = hop ? clamp(hop.t / 0.3, 0, 1) : 0, jump = hop ? Math.sin(k * Math.PI) * 70 : 0, sq = hop ? 1 - k * 0.6 : 1;
  const spin = reduced() ? 1 : Math.cos(s.spin * Math.PI); // 1 -> -1 -> 1: the standee turns over
  const tx = chefTex(s, chefId(0), me.dir === 'up' ? 'up' : me.dir === 'down' ? 'down' : 'right', me.moving ? me.walk * (me.auto ? 1.6 : 1) : 0, t);
  cut(tx, me.x, me.y, 128, 128, { board: true, lift: jump, sx: s.face * Math.abs(spin) * sq * (me.dir === 'up' || me.dir === 'down' ? s.face : 1), rz: me.auto && !reduced() ? -Math.sign(me.vx) * 0.16 : 0 });
}

/** The 2D layer over the 3D picture: speech, badges, the help arrow, the key prompt, the click areas. */
function overlay(c, S, t) {
  const me = S.me, n = S.next(), focusId = K.focus();
  hit('ground', 0, 160, 1600, 600, { fn: () => { const m = K.mouse(), g = unproject(m.x, m.y); if (g) S.go({ x: clamp(g.x, Wk.BOX.x0, Wk.BOX.x1), y: clamp(g.y, Wk.BOX.y0, Wk.BOX.y1) }, null); } });
  let hover = null;
  for (const p of Wk.STOPS) { const s = project(p.x, p.y), id = 'st' + p.w + p.s; if (s.w <= 0) continue; const sz = clamp(60000 / s.w, 30, 110); hit(id, s.x - sz, s.y - sz * 0.55, sz * 2, sz * 1.1, { fn: () => S.goStop(p) }); if (focusId === id) hover = p; }
  for (const p of S.crowd) { const a = project(p.x, p.y), b = project(p.x, p.y, p.stroller ? 140 : 170); if (a.w <= 0) continue; const w = Math.max(40, (a.y - b.y) * 0.6); hit('p_' + p.id, a.x - w / 2, b.y, w, a.y - b.y, { fn: () => S.goPerson(p) }); }
  for (const p of S.crowd) {
    const top = project(p.x, p.y, p.poke != null ? POKE[p.poke].h * 0.7 + 10 : p.stroller ? 150 : p.shade ? 95 : 185); if (top.w <= 0 || top.x < -200 || top.x > 1800) continue;
    if (p.badge) { const k = reduced() ? 1 : 1 + Math.sin(t * 6) * 0.1; at(c, top.x + 30, top.y + 10, 0, k, () => { c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fillStyle = p.badgeCol || C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, p.badge, 0, 1, 24, { fill: OUT, lw: 0 }); }); }
    const near = Math.hypot(p.x - me.x, (p.y - me.y) * 1.6) < 150;
    if (p.said != null && p.line) bubble(c, p.line, top.x, top.y - 6, 22, { max: 460, k: backOut(p.said / 0.25) });
    else if (p.say && (near || p.block)) bubble(c, p.say, top.x, top.y - 6, 20, { max: 380 });
  }
  const ask = S.crowd.find((q) => q.block);
  if (!S.hop) { const a = ask ? project(ask.x, ask.y, 215) : project(n.x, n.y, n.s === 2 ? 110 : 60); if (a.w > 0) helpArrow(c, a.x, a.y, t, !ask && P.total() < 45 && n.s < 2 ? 'NEXT' : ''); }
  if (!S.hop && !K.wiping()) { const h = project(me.x, me.y + 40, 0); prompt(c, S, t, h.x, h.y + 22); } // under his feet: speech bubbles live up top
  return hover;
}

// ================= THE RENDERER =================
/** Let the town go: its GPU memory too. Not counted as a lost context. */
function drop() { const r = R; R = null; if (!r) return; try { const x = r.g.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { /* it goes anyway */ } }
// Too slow? Fold the town flat, once, and Max says so.
let meter = slowMeter(), lastNow = 0, folded = null;
const FOLDED = 'Phew! This computer was huffing and puffing, so I folded the town flat. Want it back in 3D? Settings, then Town.';
function fold() {
  const s = MAX.save.get('settings'); s.town = '2d'; MAX.save.commit(); drop(); folded = { t: 0 }; K.sfx('whoosh');
  console.info('[overworld3d] frames ran slow, the 2D street it is (Settings > Town brings 3D back)');
}
function foldNote(c, S, dt) { // Max's bubble, a few seconds after the town folded
  if (!folded) return; folded.t += dt; if (folded.t > 7 || ui.screen !== 'map') { folded = null; return; }
  const size = 24, w = 470, lines = K.wrap(c, FOLDED, size, w - 40, true), h = lines.length * size * 1.25 + 30, hx = S.me.x, hy = S.me.y - 150; // above the key prompt over his head
  const x = clamp(hx, w / 2 + 16, 1600 - w / 2 - 16), y = hy - 22 - h / 2, k = reduced() ? 1 : backOut(Math.min(1, folded.t / 0.3)), gone = clamp((7 - folded.t) / 0.4, 0, 1);
  c.save(); c.globalAlpha = gone; at(c, x, y, 0, Math.max(0.01, k), () => {
    const tx = clamp(hx - x, -w / 2 + 30, w / 2 - 30); c.beginPath(); c.moveTo(tx - 14, h / 2 - 3); c.lineTo(tx, h / 2 + 20); c.lineTo(tx + 14, h / 2 - 3); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    K.rr(c, -w / 2, -h / 2, w, h, 26, '#fff', 5); c.beginPath(); c.moveTo(tx - 11, h / 2 - 4); c.lineTo(tx, h / 2 + 14); c.lineTo(tx + 11, h / 2 - 4); c.fill();
    K.para(c, FOLDED, 0, -h / 2 + 15 + size * 0.6, size, w - 40, { middle: false, align: 'center', fill: OUT });
  }); c.restore();
}
let lastT = 0;
function render3d(c, S) {
  const t = ui.t, dt = clamp(t - lastT, 0, 0.05); lastT = t;
  if (!town3d()) { if (R) drop(); drawStreet(c, S); foldNote(c, S, dt); return; }
  if (!R && !failed && lost < 3) { try { R = setup(); } catch (e) { R = null; console.warn('[overworld3d] no 3D, the 2D street it is', e); } if (!R) failed = true; }
  if (!R) return drawStreet(c, S);
  if (ui.age < 0.05 && !R.fresh) { R.swoop = R.cam ? 0.55 : 1; R.fresh = true; } if (ui.age >= 0.05) R.fresh = false; // a big swoop the first time, a little one back from a shift
  try { render(c, S, t, dt); } catch (e) { failed = true; R = null; console.warn('[overworld3d] 3D failed, back to the 2D street', e); return drawStreet(c, S); }
  const hover = overlay(c, S, t); drawHud(c, S, hover);
  const now = performance.now(), gap = now - lastNow; lastNow = now;
  if (MAX.save.get('settings').town == null && meter.tick(gap)) fold();
}
/** Can this browser draw the 3D town at all? Asked by Settings, which shows the Town row only then. One throwaway context, once. */
let can = null;
function can3d() {
  if (R) return true; if (failed || lost >= 3) return false;
  if (can == null) { can = false; try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl'); can = !!gl; const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { can = false; } }
  return can;
}
if (MAX.overworld && !off() && !MAX.headless) {
  MAX.overworld.people.push(() => (R ? POKE.map((q, w) => ({ id: 'poke-' + q.kind, poke: w, x: q.x, y: q.y, r: 44, lines: q.lines })) : null));
  MAX.overworld.renderer = render3d;
  MAX.overworld.screenOf = (x, y, h = 0) => (R ? project(x, y, h) : { x, y: y - h });
  MAX.overworld.groundOf = (sx, sy) => (R ? unproject(sx, sy) : { x: sx, y: sy });
  Object.defineProperty(MAX.overworld, 'three', { get: () => !!R });
  MAX.overworld.can3d = can3d;
}
