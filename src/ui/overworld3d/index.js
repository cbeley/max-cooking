// THE BIG TOWN (MAX-142): FIVE STOVE STREET in real 3D. The street's rules, people and keys stay in src/ui/overworld (the model); this file only
// draws them: a WebGL town with tilted camera swoops, the kitchens as pop-up-book fronts with depth behind them, and everybody as flat paper
// cutouts that spin like cardboard standees. It sets MAX.overworld.renderer; without WebGL (or with ?ow=2d) the 2D street stays.
//   MAX.overworld.screenOf(x, y, h)   where a street point (model units, h above the ground) is on the screen; tests click with it.
import * as G from './gl.js';
import * as Wk from '../overworld/walk.js';
import { kitchen, bubble, helpArrow, BASE } from '../overworld/art.js';
import { drawHud, prompt, bust, crate, drawStreet, FIG_K, figMood } from '../overworld/street.js';
import { PROPS, propArt, SKY, VISTA, POKE } from './props.js';
import { slowMeter } from './slow.js';
import { ST, SC, M, tex, cutTex, cut, soft, flush, presence, shadow, setCamera, project, unproject, facing, dieCut, Q } from './core.js';
import * as Paper from './paper.js';
import './townmap.js'; // M: the town map (MAX-181)
import * as Case from './cases.js';
import { drawShow } from './show.js';
import { DRESS } from './roomart.js';
import * as Xmas from './xmas.js';
import { chefHat, on as xmasOn } from '../overworld/xmas.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, WORLDS, txt, at, star, icon, hit, clamp, backOut, reduced } = K;
const P = MAX.progress;
const off = () => { try { return /(?:\?|&)ow=2d\b/.test(location.search); } catch (e) { return false; } };
// MAX-146: Settings > Town. settings.town is '3d', '2d', or unset (3D, and it may fold itself flat when frames run slow). Only an unset town
// folds by itself: somebody who picked 3D in Settings keeps it, slow or not.

// ================= SET-UP =================
let failed = false, lost = 0; // ST.R: the GL state (core.js), made on first use
let R = null; const setR = (r) => { R = ST.R = r; };
const SCALE = 0.8; // the 3D picture is drawn a little smaller than the screen and stretched: it is soft and flat-coloured anyway, and copying it costs less
function setup() {
  const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const g = G.open(cv); if (!g) return null;
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (R && R.cv === cv) { setR(null); lost++; } }); // the GPU went away: the 2D street this frame, a fresh town the next (three tries)
  const r = { g, cv, quad: G.unitQuad(g), tex: new Map(), town: null, cam: null, look: null, eye: null, swoop: 1, me: { spin: 0, face: 1, frame: -1, tex: null, cv: null }, buddy: { tex: null, cv: null, frame: -1 }, front: [], frontT: 0, pop: new Map() };
  setR(r); r.town = G.mesh(g, town()); return r;
}
// ================= THE TOWN (one static mesh) =================
const KX = Wk.KX, D = { x0: -900, x1: 2500 }, POKE_K = 0.42; // POKE_K: the street's silly things, a bit over a person tall
export const ROAD = { z0: 592, z1: 880 }; // the road across the street (MAX-178): cars drive in its far lane, out of Max's reach (feet stop at BOX.y1)
const HOUSE = ['#ff7fb0', '#ffd23f', '#3fc6c0', '#9b6dff', '#8ee53f', '#ff8a1f', '#e8343a']; // pop-art: ketchup, mustard, diner teal and friends (MAX-153)
function town() {
  const b = G.builder();
  b.ground(D.x0, -1800, D.x1, 446, '#e9c9b0'); // the plaza behind the kitchens
  // MAX-178: a real two-lane road (ROAD.z0 to z1: four standees across, more than four people), a pavement each side, then the park
  b.ground(D.x0, 446, D.x1, 580, '#f3dcc0', 0.2); b.ground(D.x0, 580, D.x1, ROAD.z0, '#c98f74', 0.4); b.ground(D.x0, ROAD.z0, D.x1, ROAD.z1, '#a87686', 0.3); b.ground(D.x0, ROAD.z1, D.x1, ROAD.z1 + 10, '#c98f74', 0.4);
  b.box(D.x0, 0, ROAD.z1 + 2, D.x1, 5, ROAD.z1 + 10, '#e2c4a6'); b.ground(D.x0, ROAD.z1 + 10, D.x1, ROAD.z1 + 80, '#f3dcc0', 0.2); for (let x = D.x0; x < D.x1; x += 70) b.ground(x, ROAD.z1 + 10, x + 3, ROAD.z1 + 80, '#e2c4a6', 0.5);
  b.ground(D.x0, ROAD.z1 + 80, D.x1, 1900, '#7fcf5a', 0.2); // the park
  for (let x = D.x0; x < D.x1; x += 70) b.ground(x, 446, x + 3, 580, '#e2c4a6', 0.5); // paving lines
  // five districts: each kitchen's block of pavement has its own colour and its own kerb
  const PAVE = ['#ffd6e0', '#d9ccff', '#ffe0b8', '#e3f0c8', '#d6e6ff'], KERB = ['#ff8fb0', '#8a6cff', '#ff9a4a', '#8ccf5a', '#6f9cff'];
  for (let w = 0; w < 5; w++) { const x0 = w ? (KX[w - 1] + KX[w]) / 2 : D.x0, x1 = w < 4 ? (KX[w] + KX[w + 1]) / 2 : D.x1; b.ground(x0 + 4, 300, x1 - 4, 576, PAVE[w], 0.3); b.box(x0 + 4, 0, 574, x1 - 4, 5, 584, KERB[w]); for (let x = x0 + 40; x < x1 - 20; x += 70) b.ground(x, 446, x + 3, 574, KERB[w], 0.5); }
  const mid = (ROAD.z0 + ROAD.z1) / 2; for (let x = D.x0 + 20; x < D.x1; x += 120) b.ground(x, mid - 3, x + 60, mid + 3, '#fff3c4', 0.5); // the lanes' dashes
  for (const z of [ROAD.z0 + 8, ROAD.z1 - 11]) b.ground(D.x0, z, D.x1, z + 3, '#f4e6d0', 0.5); // and the edges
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
    b.box(x - w, 0, z - 60, x + w, h, z + 60, col); b.cone(x, h, z, w * 1.32, 50 + ((i * 17) % 40), ['#2b1030', '#5a2bc4', '#e8343a', '#2a9d98'][i % 4], 4);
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
  let fx = clamp(me.x, 300, 1300), fz = me.y, back = run ? 520 : 430, up = run ? 330 : 270, roll = run && !reduced() ? clamp(-me.vx / 9000, -0.05, 0.05) : 0;
  if (door) { const q = clamp(hop.t / 0.3, 0, 1); fx = door.x; fz = door.y; back = 430 - 300 * q; up = 270 - 200 * q; roll = reduced() ? 0 : 0.12 * q; }
  R.swoop = Math.max(0, R.swoop - dt / 0.9); const s = reduced() ? 0 : R.swoop * R.swoop; up += s * 900; back += s * 300; roll += s * 0.25;
  const want = { x: fx, z: fz, back, up, roll }; if (!R.cam) R.cam = Object.assign({}, want);
  for (const key in want) R.cam[key] += (want[key] - R.cam[key]) * (door ? Math.min(1, dt * 14) : k);
  const c = R.cam; setCamera([c.x, c.up, c.z + c.back], [c.x, 30, c.z - 70], c.roll, 0.62, 12);
}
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
/** Max (or the second chef) as a cutout. Redrawn only when his picture changes, at most 20 times a second. In MAX CHRISTMAS (MAX-164) he wears
 *  a Santa hat, and the picture is 24 units taller so the hat fits; slot.k is its height over the usual 160, for the quad. */
function chefTex(slot, id, dir, walk, t) {
  const xm = xmasOn(), H = xm ? 184 : 160, frame = dir + (walk ? Math.floor(walk * 3) % 8 : 'still') + id + (xm ? (MAX.season && MAX.season.newyear ? 'n' : 'x') : ''); // MAX NEW YEAR: a party hat is another cutout
  if (!slot.cv) slot.cv = document.createElement('canvas');
  if (frame !== slot.frame && t - (slot.t || -1) > 0.05) {
    const raw = slot.raw || (slot.raw = document.createElement('canvas')); raw.width = 160 * Q; raw.height = H * Q; const g = raw.getContext('2d'); g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, 160, H);
    g.translate(80, H - 12); MAX.drawChef(g, id, { t, id, dir, walk: walk || 0, carry: false, act: 0, dash: false, max: false, sad: false }); if (xm) chefHat(g, dir, 0);
    const cv = dieCut(raw, slot.cv); if (!slot.tex) slot.tex = G.texture(R.g, cv); else slot.tex.put(cv); slot.frame = frame; slot.t = t; slot.k = H / 160;
  }
  return slot.tex;
}
// MAX CHRISTMAS (MAX-158): in season everybody wears a Santa hat. Full-body figures (MAX-072) and friends' portraits draw their own (src/ui/xmas);
// guests, strollers and the mystery friend in a crate get one sat on top of their silhouette (Xmas.hatTop). Out of season the keys and pictures are as before.
const fig = (p) => !p.stroller && !p.shade && MAX.art.figure && MAX.art.figure[p.who]; // a full body when the cast has one (MAX-072), else a bust in a crate
const personTex = (p) => cutTex(Xmas.key(p.stroller ? 'walker/' + p.kind : (fig(p) ? 'fig/' : 'crate/') + p.who + '/' + (p.shade ? 'shade' : p.mood || 'happy') + '/' + (p.look || '')), 240, 250, (g) => {
  g.translate(120, 242);
  if (fig(p)) { g.scale(FIG_K, FIG_K); MAX.drawFigure(g, p.who, { t: 1.2, mood: figMood(p.mood), look: p.look, hat: true }); return; }
  if (p.stroller) { g.scale(0.9, 0.9); MAX.drawCustomer(g, p.kind, { t: 1.5, mood: 1, eat: 0, angry: false }); Xmas.hatTop(g); return; }
  if (p.shade) { crate(g, () => { g.fillStyle = '#2b1030'; g.beginPath(); g.ellipse(0, -44, 30, 16, 0, 0, TAU); g.fill(); for (const x of [-11, 11]) { g.beginPath(); g.ellipse(x, -48, 6, 7, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }); Xmas.hatTop(g, { band: 10 }); }
  else { crate(g, () => { g.save(); g.translate(0, -30); bust(g, p.who, p.mood || 'happy', p.look); g.restore(); }); if (!Xmas.ownHat(p.who)) Xmas.hatTop(g); }
});

// ================= DRAWING =================
/** A pop-up-book prop: lies flat until Max comes near, then springs up with a wobble. */
function popUp(id, x, y, near, dt) {
  let s = R.pop.get(id); if (!s) R.pop.set(id, (s = { a: near ? 1 : 0, v: 0 })); const want = near || reduced() ? 1 : 0;
  s.v += (want - s.a) * 160 * dt; s.v *= Math.max(0, 1 - 11 * dt); s.a += s.v * dt; if (reduced()) s.a = want; return s.a;
}

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
/** One frame of the 3D picture. fp: first person (PAPER TOWN), else the chase camera behind Max. */
let probe = null; // set by tools/townspace.mjs only
function render(c, S, t, dt, fp) {
  const { gl } = R.g; R.redraws = 1;
  if (fp) { Paper.update(S, t, dt); Paper.camera(S, t); } else camera(S, t, dt);
  if (probe && probe.cam) setCamera(probe.cam.eye, probe.cam.look, 0, probe.cam.fov || 0.9, 20); // probe: a wide look over the town (tools/townspace.mjs)
  const room = fp && Paper.PT.area === 'room', pr = Math.min(1.25, MAX.pixelRatio || 1) * SCALE * (Paper.PT.lite ? 0.8 : 1), W = Math.round(1600 * pr), H = Math.round(900 * pr); if (R.cv.width !== W) { R.cv.width = W; R.cv.height = H; }
  const bg = room ? rgb(DRESS[Paper.PT.w].ceil) : [1, 0.72, 0.6];
  gl.viewport(0, 0, W, H); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(R.g.U.uVP, false, R.vp);
  ST.near = room ? 1 : SC; // personal space at the scale of the people (MAX-178)
  if (room) Paper.drawRoom(S, t, dt, personTex); else street(S, t, dt, fp);
  if (probe && probe.no3d) { c.fillStyle = '#ff00ff'; c.fillRect(0, 0, 1600, 900); } else c.drawImage(R.cv, 0, 0, 1600, 900); // probe: tools/townspace.mjs measures the 2D layer alone (MAX-167)
}
function street(S, t, dt, fp) {
  const me = S.me, n = S.next(), hot = Paper.isHot;
  if (fp) { Paper.streetTargets(S, PROPS); Paper.streetPeople(S); }
  // the sky, the town, the kitchens' fronts (in first person they fold up, nearest first, when you come out onto the street)
  G.place(800, -400, -2600, 9000, 3400, 0, 0, 0, M); G.draw(R.g, R.quad, M, { tex: tex('sky', 512, 256, SKY), lit: 0 });
  // the view out of town at both ends of the street and beyond the park (MAX-167): the street opens out instead of stopping
  const vista = tex('vista', 512, 256, VISTA);
  for (const [x, z, ry] of [[D.x0 - 1300, 0, Math.PI / 2], [D.x1 + 1300, 0, -Math.PI / 2], [800, 3200, Math.PI]]) { G.place(x, -500, z, 9000, 3400, ry, 0, 0, M); G.draw(R.g, R.quad, M, { tex: vista, lit: 0 }); }
  G.draw(R.g, R.town, G.IDENT, { lit: 1 });
  for (let w = 0; w < 5; w++) { const open = P.unlocked(w, 0), a = fp ? Paper.unfold(Paper.PT.streetBorn, Math.abs(KX[w] - me.x) / 2600) : 1; cut(frontTex(w, open, t), KX[w], BASE + 1, 340, 340, { ry: 0, lift: -10, rx: -(1 - a) * Math.PI / 2 }); }
  // folding doors: each boss door opens like a pop-up book when Max comes close, and wide when he hops in
  for (let w = 0; w < 5; w++) {
    const p = Wk.stopAt(w, 2), d = Math.hypot(me.x - p.x, me.y - p.y), hopIn = S.hop && S.hop.p === p ? 1 : 0, a = Math.max(hopIn, fp && hot('door' + w) && P.unlocked(w, 0) ? 0.3 : 0, P.unlocked(w, 2) ? clamp(1 - (d - 90) / 120, 0, 1) * 0.55 : 0);
    if (a <= 0.01) continue; const y0 = BASE + 2 + (w === 4 ? -26 : 0), col = ['#ff2f7e', '#2fd6ff', '#8a3a1a', '#4fb52f', '#3a54cf'][w], hy = w === 4 ? 26 : 0;
    const dark = tex('doorway', 8, 8, (g) => { g.fillStyle = '#2b1030'; g.fillRect(0, 0, 8, 8); }), leaf = tex('door' + w, 32, 84, (g) => { g.fillStyle = col; g.fillRect(0, 0, 32, 84); g.lineWidth = 5; g.strokeStyle = OUT; g.strokeRect(2.5, 2.5, 27, 79); g.fillStyle = '#bdf0ff'; g.fillRect(8, 10, 16, 26); });
    G.place(KX[w], hy, y0 + 0.5, 60, 84, 0, 0, 0, M); G.draw(R.g, R.quad, M, { tex: dark, lit: 0 });
    for (const side of [-1, 1]) { const ang = side * a * 1.9; G.place(KX[w] + side * 30 - side * 15 * Math.cos(ang), hy, y0 + 1 + 15 * Math.abs(Math.sin(ang)), 30, 84, -ang, 0, 0, M); G.draw(R.g, R.quad, M, { tex: leaf, lit: 0 }); }
  }
  // plates on the pavement (flat on the ground); in first person their tickets stand on sticks behind them, at eye height
  for (const p of Wk.STOPS) { const o = { open: S.open(p), next: p === n, on: Wk.standing(me) === p, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s) }; G.place(p.x, 0.9, p.y + 24, 62, 62, 0, -Math.PI / 2, 0, M); G.draw(R.g, R.quad, M, { tex: plateTex(p, o), lit: 0 }); }
  if (fp) Paper.drawStopSigns(S, t);
  // pop-up props: things beside and behind Max stand up as he comes near; things between him and the camera fold down flat out of the way.
  // In first person everything near you stands (nothing is between you and your eyes), and a poked one wobbles.
  for (const q of PROPS) {
    const front = !fp && q.y > me.y + 60, near = !front && Math.hypot(q.x - me.x, q.y - me.y) < (fp ? 900 : 560), a = popUp(q.id, q.x, q.y, near, dt), k = fp && hot(q.id) ? 1.07 : 1, wob = fp ? Paper.wobble(q.id) : 0;
    cut(propArt(R, cutTex, q), q.x, q.y, q.w * k, q.h * k, { board: a > 0.3, rz: wob, ry: a > 0.02 ? facing(q.x, q.y) * (fp ? 1 : 0.5) : 0, rx: (1 - a) * (front ? Math.PI / 2 : -Math.PI / 2) });
  }
  car(t);
  // everybody: shadows first, then the cutouts (in first person you are the camera, so Max is not drawn)
  const all = S.crowd.map((p) => ({ p, x: p.x, y: p.y })); if (!fp) all.push({ me: true, x: me.x, y: me.y }); if (S.two() && S.buddy.x) all.push({ buddy: true, x: S.buddy.x, y: S.buddy.y });
  for (const o of all) shadow(o.x, o.y, (o.me || o.buddy ? 60 : 80) * SC);
  all.sort((a, b) => a.y - b.y);
  for (const o of all) {
    if (o.me) { drawMe(S, t, dt); continue; }
    if (o.buddy) { const b = S.buddy; cut(chefTex(R.buddy, chefId(1), b.dir === 'up' || b.dir === 'down' ? 'down' : b.dir, b.moving ? b.walk : 0, t), b.x, b.y, 128 * SC, 128 * SC * (R.buddy.k || 1), { sx: 0.85, board: true }); continue; }
    if (o.p.poke != null) { drawPoke(o.p, t, fp && hot('p_' + o.p.id)); continue; }
    const p = o.p, bob = reduced() ? 0 : Math.abs(Math.sin(t * 3 + p.x)) * (p.stroller && p.stop <= 0 ? 8 : 3) * SC, talk = p.said != null && p.said < 1.4 && !reduced() ? Math.sin(t * 18) * 0.04 : 0;
    const sp = spinOf(p, t), flip = p.stroller ? (p.dir < 0 ? -1 : 1) : 1, k = fp && hot('p_' + p.id) ? 1.06 : 1;
    soft(personTex(p), p.x, p.y, (p.stroller ? 150 : 170) * k * SC, (p.stroller ? 156 : 177) * k * SC, { lift: bob, sx: flip * sp * (1 + talk), board: true });
  }
  flush(); // the standees close to your eyes, faded (MAX-167)
  Xmas.street(t, fp ? R.eye[0] + R.view.f[0] * 450 : me.x, fp ? R.eye[2] + R.view.f[2] * 450 : me.y, Paper.PT.lite); // MAX CHRISTMAS: lights across the street, snow (nothing out of season)
  if (fp) Paper.drawWords(dt);
}
// ================= TRAFFIC (MAX-178) =================
// Now and then a silly paper car drives along the road, to prove it is one. It keeps to the far lane, past where Max's feet can go
// (Wk.BOX.y1), so it never hits or blocks anybody. Three cars take turns: a hot-dog van, a taxi that is not sure, a tiny car with a duck.
const CAR = { every: 14, speed: 440, z: ROAD.z1 - 66 };
const tyre = (g, x) => { g.beginPath(); g.arc(x, 76, 14, 0, TAU); g.fillStyle = OUT; g.fill(); g.beginPath(); g.arc(x, 76, 6, 0, TAU); g.fillStyle = '#d8d0e0'; g.fill(); };
const body = (g, col) => { g.lineJoin = 'round'; g.beginPath(); g.roundRect(10, 40, 160, 38, 14); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = OUT; g.stroke(); };
const glass = (g, x, w) => { g.beginPath(); g.roundRect(x, 16, w, 28, 8); g.fillStyle = '#bdf0ff'; g.fill(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke(); };
const CARS = [
  (g) => { glass(g, 112, 50); body(g, '#ff8a1f'); g.beginPath(); g.roundRect(20, 10, 84, 24, 12); g.fillStyle = '#e8a05a'; g.fill(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke(); g.beginPath(); g.roundRect(26, 16, 72, 10, 5); g.fillStyle = C.red; g.fill(); g.stroke(); g.fillStyle = C.yellow; for (let x = 32; x < 94; x += 12) g.fillRect(x, 19, 6, 3); tyre(g, 44); tyre(g, 140); },
  (g) => { glass(g, 40, 100); body(g, C.yellow); g.beginPath(); g.roundRect(70, 0, 40, 16, 5); g.fillStyle = '#fff6e0'; g.fill(); g.lineWidth = 3; g.strokeStyle = OUT; g.stroke(); txt(g, 'TAXI?', 90, 9, 11, { fill: OUT, lw: 0 }); g.fillStyle = OUT; for (let x = 18; x < 166; x += 16) g.fillRect(x, 58, 8, 6); tyre(g, 44); tyre(g, 140); },
  (g) => { glass(g, 56, 64); body(g, '#3fc6c0'); g.fillStyle = C.yellow; g.beginPath(); g.arc(88, 6, 9, 0, TAU); g.fill(); g.beginPath(); g.ellipse(96, 14, 13, 8, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = OUT; g.stroke(); g.fillStyle = '#ff8a1f'; g.fillRect(76, 4, 6, 4); tyre(g, 44); tyre(g, 140); },
];
function car(t) {
  const n = Math.floor(t / CAR.every), u = t - n * CAR.every, x = D.x1 + 200 - u * CAR.speed; if (x < D.x0 - 200) return; // right to left, nose first, its side to the near pavement
  const k = n % CARS.length, bob = reduced() ? 0 : Math.abs(Math.sin(t * 9)) * 2.5;
  shadow(x, CAR.z, 150); cut(cutTex('car' + k, 180, 92, CARS[k]), x, CAR.z, 150, 77, { ry: Math.PI, board: true, lift: bob });
}
/** A district's silly thing, and what it does when poked (k: seconds since). */
function drawPoke(p, t, hot) {
  const q = POKE[p.poke], k = p.said == null ? 9 : p.said, a = Math.max(0, 1 - k / 1.2), tx = cutTex('poke/' + q.kind, q.w, q.h, q.draw), still = reduced();
  const o = { board: true, ry: facing(p.x, p.y), lift: 0, sx: 1, rz: 0 };
  if (!still && a > 0) {
    if (q.kind === 'shake') o.sx = Math.cos(k * 18); // spins like a top
    if (q.kind === 'cat') o.rz = Math.sin(k * 30) * 0.25 * a;
    if (q.kind === 'pinata') o.rz = Math.sin(k * 9) * 0.6 * a;
    if (q.kind === 'pot') { o.lift = Math.abs(Math.sin(k * 14)) * 30 * a; o.sx = 1 + Math.sin(k * 28) * 0.08 * a; }
    if (q.kind === 'rocket') o.lift = Math.sin(Math.min(1, k / 1.2) * Math.PI) * 320;
  } else if (!still && q.kind === 'cat') o.rz = Math.sin(t * 4) * 0.06; // it never stops waving
  cut(tx, p.x, p.y, q.w * POKE_K * (hot ? 1.07 : 1), q.h * POKE_K * (hot ? 1.07 : 1), o);
  if (p.said != null && !p.burst) { p.burst = true; const s = project(p.x, p.y, q.h * POKE_K * 0.65); if (MAX.fx && s.w > 0) MAX.fx.burst(q.kind === 'pinata' ? 'confetti' : 'stars', s.x, s.y, { n: 36 }); K.sfx('trick'); }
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
  const hop = S.hop, k = hop ? clamp(hop.t / 0.3, 0, 1) : 0, jump = hop ? Math.sin(k * Math.PI) * 70 * SC : 0, sq = hop ? 1 - k * 0.6 : 1;
  const spin = reduced() ? 1 : Math.cos(s.spin * Math.PI); // 1 -> -1 -> 1: the standee turns over
  const tx = chefTex(s, chefId(0), me.dir === 'up' ? 'up' : me.dir === 'down' ? 'down' : 'right', me.moving ? me.walk * (me.auto ? 1.6 : 1) : 0, t);
  cut(tx, me.x, me.y, 128 * SC, 128 * SC * (s.k || 1), { board: true, lift: jump, sx: s.face * Math.abs(spin) * sq * (me.dir === 'up' || me.dir === 'down' ? s.face : 1), rz: me.auto && !reduced() ? -Math.sign(me.vx) * 0.16 : 0 });
}

/** The 2D layer over the 3D picture: speech, badges, the help arrow, the key prompt, the click areas. */
function overlay(c, S, t) {
  const me = S.me, n = S.next(), focusId = K.focus();
  hit('ground', 0, 160, 1600, 600, { fn: () => { const m = K.mouse(), g = unproject(m.x, m.y); if (g) S.go({ x: clamp(g.x, Wk.BOX.x0, Wk.BOX.x1), y: clamp(g.y, Wk.BOX.y0, Wk.BOX.y1) }, null); } });
  let hover = null;
  for (const p of Wk.STOPS) { const s = project(p.x, p.y), id = 'st' + p.w + p.s; if (s.w <= 0) continue; const sz = clamp(60000 / s.w, 30, 110); hit(id, s.x - sz, s.y - sz * 0.55, sz * 2, sz * 1.1, { fn: () => S.goStop(p) }); if (focusId === id) hover = p; }
  for (const p of S.crowd) { const a = project(p.x, p.y), b = project(p.x, p.y, (p.stroller ? 140 : 170) * SC); if (a.w <= 0) continue; const w = Math.max(30, (a.y - b.y) * 0.6); hit('p_' + p.id, a.x - w / 2, b.y, w, a.y - b.y, { fn: () => S.goPerson(p) }); }
  for (const p of S.crowd) {
    const top = project(p.x, p.y, p.poke != null ? POKE[p.poke].h * POKE_K + 10 : (p.stroller ? 150 : p.shade ? 95 : 185) * SC + 6); if (top.w <= 0 || top.x < -200 || top.x > 1800) continue;
    if (p.badge) { const k = reduced() ? 1 : 1 + Math.sin(t * 6) * 0.1; at(c, top.x + 30, top.y + 10, 0, k, () => { c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fillStyle = p.badgeCol || C.yellow; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); txt(c, p.badge, 0, 1, 24, { fill: OUT, lw: 0 }); }); }
    const near = Math.hypot(p.x - me.x, (p.y - me.y) * 1.6) < 150;
    if (p.said != null && p.line) bubble(c, p.line, top.x, top.y - 6, 22, { max: 460, k: backOut(p.said / 0.25) });
    else if (p.say && (near || p.block)) bubble(c, p.say, top.x, top.y - 6, 20, { max: 380 });
  }
  const ask = S.crowd.find((q) => q.block);
  if (!S.hop) { const a = ask ? project(ask.x, ask.y, 215 * SC + 24) : project(n.x, n.y, n.s === 2 ? 110 : 60); if (a.w > 0) helpArrow(c, a.x, a.y, t, !ask && P.total() < 45 && n.s < 2 ? 'NEXT' : ''); }
  if (!S.hop && !K.wiping()) { const h = project(me.x, me.y + 40, 0); prompt(c, S, t, h.x, h.y + 22); } // under his feet: speech bubbles live up top
  return hover;
}

// ================= THE RENDERER =================
/** Let the town go: its GPU memory too. Not counted as a lost context. */
function drop() { const r = R; setR(null); Paper.PT.active = false; if (!r) return; try { const x = r.g.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { /* it goes anyway */ } }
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
// Settings > Town: PAPER (first person, the default), CHASE (the camera behind Max) or 2D. Unset: PAPER, and it may lighten itself, then fold.
const mode = () => { const v = MAX.save.get('settings').town; return v === '2d' ? '2d' : v === 'chase' ? 'chase' : 'paper'; };
let lastT = 0, hid = null;
function render3d(c, S) {
  const t = ui.t, dt = clamp(t - lastT, 0, 0.05); lastT = t; const m = mode();
  if (m === '2d') { if (R) drop(); drawStreet(c, S); foldNote(c, S, dt); return; }
  if (!R && !failed && lost < 3) { try { setup(); } catch (e) { setR(null); console.warn('[overworld3d] no 3D, the 2D street it is', e); } if (!R) failed = true; }
  if (!R) { Paper.PT.active = false; return drawStreet(c, S); }
  const fp = m === 'paper', PT = Paper.PT; PT.active = fp;
  if (ui.age < 0.05 && !R.fresh) { R.swoop = R.cam ? 0.55 : 1; R.fresh = true; if (fp) fresh(S); } if (ui.age >= 0.05) R.fresh = false; // a big swoop the first time, a little one back from a shift
  try { render(c, S, t, dt, fp); } catch (e) { failed = true; setR(null); PT.active = false; console.warn('[overworld3d] 3D failed, back to the 2D street', e); return drawStreet(c, S); }
  if (fp) { // the fork is the cursor; the HUD is slim and fades while you walk (MAX-155), the goal and the counter after it too (see below)
    Paper.overlay(c, S, t, dt); c.globalAlpha = PT.hudA; drawHud(c, S, null, PT.area === 'room' ? WORLDS[PT.w].name.toUpperCase() : 'FIVE STOVE STREET'); c.globalAlpha = 1;
    if (c.canvas && hid !== c.canvas) { hid = c.canvas; hid.style.cursor = 'none'; }
  } else { const hover = overlay(c, S, t); drawHud(c, S, hover); }
  drawShow(c, dt);
  if (fp) c.globalAlpha = PT.hudA; // for what story.js and friends.js draw on the map after this; set back to 1 below
  const now = performance.now(), gap = now - lastNow; lastNow = now;
  if (MAX.save.get('settings').town == null && meter.tick(gap)) { if (fp && !PT.lite) { PT.lite = true; meter = slowMeter(); console.info('[overworld3d] frames ran slow: simple transitions, smaller picture'); } else fold(); } // first lighter, then flat
}
setInterval(() => { if (hid && (ui.screen !== 'map' || !Paper.PT.active)) { hid.style.cursor = ''; hid = null; } }, 200); // the system cursor comes back off the street
/** A fresh visit to the street (the game opened it, or a shift is over): into the street facing the next shift, or back in the room if the next shift is cooked there. */
function fresh(S) {
  const PT = Paper.PT, n = S.next();
  if (PT.stay) { PT.stay = false; return; } // back from an interlude (the town map, MAX-181): just where you were, looking the same way
  if (PT.area === 'room' && n.w === PT.w && S.open(n)) { PT.born = ui.t; PT.me = Object.assign(PT.me, { auto: null, vx: 0, vy: 0 }); PT.yaw = 0; return; }
  if (PT.area === 'room') { PT.area = 'street'; }
  PT.streetBorn = ui.t; Paper.lookDown(S); // down the street, the next shift in view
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
  MAX.overworld.keyHook = (code) => Paper.keys(code, MAX.overworld.model); // PAPER TOWN reads E, Q, 1-5 and, in a room, ENTER and Esc (MAX-153)
  MAX.overworld.steer = Paper.steer;
  Object.defineProperty(MAX.overworld, 'slim', { get: () => !!(R && Paper.PT.active) }); // PAPER TOWN's slim HUD (friends.js asks)
  // after every file has hung its drawing on the map (story.js: the goal, friends.js: the counter): full strength again, and the fork on top
  setTimeout(() => { const base = K.SCREENS.map; K.SCREENS.map = (c) => { base(c); c.globalAlpha = 1; if (R && Paper.PT.active && !K.wiping()) Paper.drawCursor(c, ui.t); }; }, 0);
  /** For tests: where you are in PAPER TOWN, and what you could poke. */
  MAX.overworld.town = { get area() { return Paper.PT.active ? (Paper.PT.area === 'room' ? 'room' + Paper.PT.w : 'street') : null; }, get yaw() { return Paper.PT.yaw; }, get aim() { return Paper.PT.aim && Paper.PT.aim.id; }, get lite() { return Paper.PT.lite; }, get said() { return !!Paper.PT.say || MAX.overworld.crowd.some((q) => q.said != null); }, get caseOn() { return Case.CASE.on; }, get zoom() { return !!Paper.PT.dz; }, get hot() { const f = Paper.PT.fork; return f && f.hot ? f.hot.tg.id : null; }, get zoomAt() { const d = Paper.PT.dz; return d && project(d.x, d.y, d.h); }, get hud() { return Paper.PT.hudA; }, get probe() { return probe; }, set probe(v) { probe = v; }, get upm() { return Paper.PT.area === 'room' ? 100 : 100 * SC; }, road: ROAD, rects: () => Paper.lastRects().map((q) => ({ id: q.tg.id, x: q.x, y: q.y, w: q.w, h: q.h, d: Math.hypot(R.eye[0] - q.tg.x, R.eye[2] - q.tg.y), standee: !!(q.tg.person || q.tg.friend || /^(cust-|rf-|p_)/.test(q.tg.id)), alpha: presence(q.tg.x, q.tg.y) })), face(y) { Paper.PT.yaw = y; },
    targets: () => Paper.lastTargets().map((q) => { const a = project(q.x, q.y, (q.lift || 0) + q.h * 0.8); return { id: q.id, x: a.x, y: a.y, w: a.w }; }), get me() { return Paper.PT.area === 'room' ? Paper.PT.me : MAX.overworld.me; } };
}
