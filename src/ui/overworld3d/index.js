// THE BIG TOWN (MAX-142): FIVE STOVE STREET in real 3D, since MAX-178 a little neighbourhood round a plaza (hood.js, hooddraw.js). The street's rules, people and keys stay in src/ui/overworld (the model); this file only
// draws them: a WebGL town with tilted camera swoops, the kitchens as pop-up-book fronts with depth behind them, and everybody as flat paper
// cutouts that spin like cardboard standees. It sets MAX.overworld.renderer; without WebGL (or with ?ow=2d) the 2D street stays.
//   MAX.overworld.screenOf(x, y, h)   where a street point (model units, h above the ground) is on the screen; tests click with it.
import * as G from './gl.js';
import * as Wk from '../overworld/walk.js';
import { kitchen, BASE } from '../overworld/art.js';
import { drawHud, bust, crate, drawStreet, FIG_K, figMood } from '../overworld/street.js';
import { propArt, SKY, VISTA, POKE } from './props.js';
import * as H from './hood.js';
import * as HD from './hooddraw.js';
import * as Rm from './rooms.js';
import { slowMeter } from './slow.js';
import { ST, SC, M, tex, cutTex, cut, soft, flush, presence, shadow, setCamera, project, unproject, facing, dieCut, Q } from './core.js';
import * as Paper from './paper.js';
import './townmap.js'; // M: the town map (MAX-181)
import * as Case from './cases.js';
import { drawShow } from './show.js';
import { DRESS } from './roomart.js';
import * as Xmas from './xmas.js';
import { chefHat, on as xmasOn } from '../overworld/xmas.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { C, OUT, TAU, WORLDS, txt, at, star, icon, clamp, backOut, reduced } = K;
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
  setR(r); r.town = G.mesh(g, HD.build(G.builder())); return r;
}
// ================= THE TOWN =================
// FIVE STOVE SQUARE (MAX-178): the static town is one mesh (hooddraw.js build); everything else is cutouts, drawn below.
const KX = Wk.KX, POKE_K = 0.42; // KX: where each kitchen's 2D art is drawn (its front's picture); POKE_K: the silly things, a bit over a person tall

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
  Paper.update(S, t, dt); Paper.camera(S, t); // PAPER and CHASE both walk the square; CHASE puts the camera behind Max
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
  const PT = Paper.PT, me = PT.tw, n = S.next(), hot = Paper.isHot, chase = PT.chase, eye = R.eye, f = Rm.heading(PT.yaw);
  /** Worth drawing: not behind the camera (a little slack for wide things), and not past the haze. */
  const seen = (x, y, r = 60) => { const dx = x - eye[0], dy = y - eye[2], ahead = dx * f.x + dy * f.y; return ahead > -r - 40 && dx * dx + dy * dy < 2600 * 2600; };
  const things = pokeables(t); // everybody's place on the square was set in Paper.update
  if (fp) { Paper.streetTargets(S, things); Paper.streetPeople(S); }
  // the sky all round, the hills and the town beyond (MAX-167), then the square
  const sky = tex('sky', 512, 256, SKY), vista = tex('vista', 512, 256, VISTA);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, sx = Math.sin(a), sz = Math.cos(a); G.place(-sx * 5600, -400, -sz * 5600, 12000, 4600, a, 0, 0, M); G.draw(R.g, R.quad, M, { tex: sky, lit: 0 }); G.place(-sx * 4300, -500, -sz * 4300, 9000, 3400, a, 0, 0, M); G.draw(R.g, R.quad, M, { tex: vista, lit: 0 }); }
  G.draw(R.g, R.town, G.IDENT, { lit: 1 });
  // the kitchens' fronts (in first person they fold up, nearest first, when you come out onto the square)
  for (const k of H.KITCHENS) { const w = k.w, d = Math.hypot(k.x - me.x, k.y - me.y), a = fp && !chase ? Paper.unfold(PT.streetBorn, d / 2600) : 1, o = H.before(w, 1); cut(frontTex(w, P.unlocked(w, 0), t), o.x, o.y, 340, 340, { ry: k.ry, lift: -10, rx: -(1 - a) * Math.PI / 2 }); }
  // folding doors: each boss door opens like a pop-up book when Max comes close, and wide when he hops in
  for (const k of H.KITCHENS) {
    const w = k.w, p = H.stopAt(w, 2), d = Math.hypot(me.x - p.x, me.y - p.y), hopIn = S.hop && S.hop.p.w === w && S.hop.p.s === 2 ? 1 : 0, a = Math.max(hopIn, fp && hot('door' + w) && P.unlocked(w, 0) ? 0.3 : 0, P.unlocked(w, 2) ? clamp(1 - (d - 90) / 120, 0, 1) * 0.55 : 0);
    if (a <= 0.01) continue; const col = ['#ff2f7e', '#2fd6ff', '#8a3a1a', '#4fb52f', '#3a54cf'][w], hy = w === 4 ? 26 : 0, nn = H.normal(k.ry), tt = H.along(k.ry), c0 = H.before(w, w === 4 ? -24 : 2);
    const dark = tex('doorway', 8, 8, (g) => { g.fillStyle = '#2b1030'; g.fillRect(0, 0, 8, 8); }), leaf = tex('door' + w, 32, 84, (g) => { g.fillStyle = col; g.fillRect(0, 0, 32, 84); g.lineWidth = 5; g.strokeStyle = OUT; g.strokeRect(2.5, 2.5, 27, 79); g.fillStyle = '#bdf0ff'; g.fillRect(8, 10, 16, 26); });
    G.place(c0.x - nn.x * 1.5, hy, c0.y - nn.y * 1.5, 60, 84, k.ry, 0, 0, M); G.draw(R.g, R.quad, M, { tex: dark, lit: 0 });
    for (const side of [-1, 1]) { const ang = side * a * 1.9, sd = side * 30 - side * 15 * Math.cos(ang), out = 15 * Math.abs(Math.sin(ang)) - 1; G.place(c0.x + tt.x * sd + nn.x * out, hy, c0.y + tt.y * sd + nn.y * out, 30, 84, k.ry - ang, 0, 0, M); G.draw(R.g, R.quad, M, { tex: leaf, lit: 0 }); }
  }
  // plates on the pavement (flat on the ground), facing out of their kitchen; in first person their tickets stand on sticks behind them
  const on = H.standing(me);
  for (const p of Wk.STOPS) { const hs = H.stopAt(p.w, p.s), o = { open: S.open(p), next: p === n, on: on === hs, stars: P.stars(p.w, p.s), crown: P.crown(p.w, p.s) }; G.place(hs.x, 0.9, hs.y, 62, 62, H.KITCHENS[p.w].ry, -Math.PI / 2, 0, M); G.draw(R.g, R.quad, M, { tex: plateTex(p, o), lit: 0 }); }
  if (fp) Paper.drawStopSigns(S, t);
  // pop-up props: things near you stand up as you come near; in CHASE, things between Max and the camera fold down flat out of the way. A poked one wobbles.
  for (const q of HD.PROPS3) {
    if (!seen(q.x, q.y, q.w)) continue;
    const d = Math.hypot(q.x - me.x, q.y - me.y), front = chase && (q.x - me.x) * f.x + (q.y - me.y) * f.y < -40 && d < 320, near = !front && d < (chase ? 560 : 900), a = popUp(q.id, q.x, q.y, near, dt), k = hot(q.id) ? 1.07 : 1, wob = Paper.wobble(q.id);
    cut(propArt(R, cutTex, q), q.x, q.y, q.w * k, q.h * k, { board: a > 0.3, rz: wob, ry: a > 0.02 ? facing(q.x, q.y) : 0, rx: (1 - a) * (front ? Math.PI / 2 : -Math.PI / 2) });
  }
  // the shops' signs over their doors, the fountain's spray, the pigeons and the stickers
  for (const q of HD.BUILDINGS) { if (!q.shop || !seen(q.x, q.y, q.w)) continue; const nn = H.normal(q.ry), k = hot('shop-' + q.id) ? 1.05 : 1; cut(cutTex('shop/' + q.shop, 240, 70, HD.signArt(q.shop, q.col)), q.x + nn.x * 4, q.y + nn.y * 4, 124 * k, 36 * k, { ry: q.ry, lift: 90, rz: Paper.wobble('shop-' + q.id) }); }
  if (seen(0, 0, 120)) { const sp = reduced() ? 1 : 1 + Math.sin(t * 7) * 0.06; cut(cutTex('spray', 120, 100, spray), 0, 0, 60 * sp, 46 / sp, { lift: 80 }); }
  for (const b of birds) { if (b.gone) continue; const k = (H.SIZE.pigeon * H.METRE) / (b.p.coo ? 52 : 56); /* the bird fills about 55 of its 100 px (MAX-185) */ if (seen(b.x, b.y)) cut(cutTex('pigeon' + (b.p.coo ? 'coo' : ''), 120, 100, HD.pigeonArt(b.p.coo)), b.x, b.y, 120 * k * b.face, 100 * k, { lift: b.lift, rz: b.fly ? Math.sin(t * 30) * 0.2 : b.peck }); }
  const found = stickers(); for (const q of H.STICKERS) if (!found[q.id] && seen(q.x, q.y)) cut(cutTex('stk/' + q.id, 64, 64, HD.stickerArt(['#ff7fb0', '#3fc6c0', '#ffd23f'][H.STICKERS.indexOf(q)], ['?', '!', '*'][H.STICKERS.indexOf(q)])), q.x, q.y, H.SIZE.sticker * H.METRE, H.SIZE.sticker * H.METRE, { board: true, lift: 2 + (reduced() ? 0 : Math.abs(Math.sin(t * 2.4)) * 3) });
  cars(t, S);
  // everybody: shadows first, then the cutouts, far ones first (in first person you are the camera, so Max is not drawn; in CHASE he is)
  const all = Paper.crowd(S).filter((p) => p.hx != null && seen(p.hx, p.hy)).map((p) => ({ p, x: p.hx, y: p.hy })); if (chase) all.push({ me: true, x: me.x, y: me.y }); if (S.two()) all.push({ buddy: true, x: PT.bud.x, y: PT.bud.y });
  for (const o of all) shadow(o.x, o.y, (o.me || o.buddy ? 60 : 80) * SC);
  const depth = (o) => (o.x - eye[0]) * f.x + (o.y - eye[2]) * f.y; all.sort((a, b) => depth(b) - depth(a));
  const rx = -f.y, ry = f.x; // the camera's right, on the ground
  for (const o of all) {
    if (o.me) { drawMe(S, t, dt); continue; }
    if (o.buddy) { cut(chefTex(R.buddy, chefId(1), 'down', me.moving ? me.walk : 0, t), o.x, o.y, H.standeeH('chef'), H.standeeH('chef') * (R.buddy.k || 1), { board: true }); continue; }
    if (o.p.poke != null) { drawPoke(o.p, t, fp && hot('p_' + o.p.id)); continue; }
    const p = o.p, walking = p.stroller && !(p.stop > 0), bob = reduced() ? 0 : Math.abs(Math.sin(t * 3 + p.hx)) * (walking ? 8 : 3) * SC, talk = p.said != null && p.said < 1.4 && !reduced() ? Math.sin(t * 18) * 0.04 : 0;
    const hd = p.heading, flip = p.stroller && hd != null ? (Math.sin(hd) * rx - Math.cos(hd) * ry < 0 ? -1 : 1) : 1, sp = spinOf(p, t, flip), k = fp && hot('p_' + p.id) ? 1.06 : 1;
    const ht = H.standeeH(Paper.kindOf(p)); // full adult height, the art's own aspect (MAX-185)
    soft(personTex(p), p.hx, p.hy, ht * H.STANDEE.aspect * k, ht * k, { lift: bob, sx: flip * sp * (1 + talk), board: true });
  }
  flush(); // the standees close to your eyes, faded (MAX-167)
  Xmas.street(t, eye[0] + R.view.f[0] * 450, eye[2] + R.view.f[2] * 450, PT.lite); // MAX CHRISTMAS: lights across Main Street, snow (nothing out of season)
  if (fp) Paper.drawWords(dt);
}
// ================= LITTLE THINGS ON THE SQUARE (MAX-178) =================
// The fountain, the bandstand, the bus stop and the shops say something when poked; pigeons peck round the fountain and flap off when you
// come close (one is Inspector Coo, on duty); three stickers hide round town for the curious. Found stickers are kept in settings.paper.
const spray = (g) => { g.translate(60, 96); g.fillStyle = 'rgba(191,234,255,.9)'; g.strokeStyle = '#3a8fd0'; g.lineWidth = 3; for (const [x, h, w] of [[-30, 50, 12], [0, 86, 16], [30, 50, 12]]) { g.beginPath(); g.ellipse(x, -h / 2, w, h / 2, 0, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#fff'; for (const [x, y] of [[-40, -70], [42, -66], [-12, -92], [18, -84]]) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } };
const stickers = () => { const s = MAX.save.get('settings'); s.paper = s.paper || {}; return (s.paper.stickers = s.paper.stickers || {}); };
const birds = HD.PIGEONS.map((p) => ({ p, x: p.x, y: p.y, lift: 0, fly: 0, gone: false, face: 1, peck: 0, back: 0 }));
function pigeons(t, dt) {
  const me = Paper.PT.tw;
  for (const b of birds) {
    if (b.fly) { b.fly += dt; b.lift += dt * 260; b.x += dt * 180 * b.face; b.y -= dt * 90; if (b.lift > 900) { b.gone = true; b.fly = 0; b.back = 5 + Math.random() * 3; } continue; }
    if (b.gone) { b.back -= dt; if (b.back <= 0 && Math.hypot(me.x - b.p.x, me.y - b.p.y) > 300) Object.assign(b, { x: b.p.x, y: b.p.y, lift: 0, gone: false }); continue; }
    b.peck = reduced() ? 0 : Math.max(0, Math.sin(t * 5 + b.p.x)) * 0.35; b.face = Math.sin(t * 0.4 + b.p.y) < 0 ? -1 : 1;
    if (Math.hypot(me.x - b.x, me.y - b.y) < 110 && !b.p.coo) { b.fly = 0.001; b.face = me.x < b.x ? 1 : -1; K.sfx('whoosh'); }
  }
}
const Lines = HD.LINES;
let pokeList = null;
function pokeables(t) {
  pigeons(t, Math.min(0.05, t - (pokeables.t || t))); pokeables.t = t;
  if (!pokeList) {
    pokeList = [
      { id: 'fountain', kind: 'fountain', name: 'FOUNTAIN', x: 0, y: H.FOUNTAIN.r - 10, w: 200, h: 120, lines: Lines.fountain, words: ['SPLOSH!', 'WISH!'], sound: 'ui_ok' },
      { id: 'bandstand', kind: 'bandstand', name: 'BANDSTAND', x: H.BANDSTAND.x, y: H.BANDSTAND.y + H.BANDSTAND.r - 10, w: 190, h: 200, lines: Lines.bandstand, words: ['TOOT!', 'BA-DUM!'], sound: 'ui_ok' },
      { id: 'busstop', kind: 'busstop', name: 'BUS STOP', x: 400, y: 925, w: 150, h: 128, lines: Lines.busstop, words: ['BUS?', 'BEEP?'], sound: 'ui_ok' },
    ];
    for (const q of HD.BUILDINGS) if (q.shop) { const nn = H.normal(q.ry); pokeList.push({ id: 'shop-' + q.id, kind: 'shop', name: q.shop, x: q.x + nn.x * 6, y: q.y + nn.y * 6, lift: 90, w: 124, h: 36, lines: Lines.shop, words: ['KNOCK!', 'HELLO?'], sound: 'ui_back' }); }
    birds.forEach((b, i) => pokeList.push({ id: 'bird' + i, kind: 'pigeon', name: b.p.coo ? 'INSPECTOR COO' : 'PIGEON', get x() { return b.x; }, get y() { return b.y; }, get lift() { return b.lift; }, w: 40, h: 36, lines: Lines.pigeon, words: ['COO!', 'FLAP!'], sound: 'whoosh', fn: () => { if (!b.p.coo && !b.fly) { b.fly = 0.001; b.face = Math.random() < 0.5 ? -1 : 1; return 'Flap flap flap. It will be back. They always come back.'; } return null; } }));
    for (const q of H.STICKERS) pokeList.push({ id: q.id, kind: 'sticker', name: 'STICKER?', x: q.x, y: q.y, w: 26, h: 26, lines: [q.what], words: ['YOINK!', 'MINE!'], sound: 'star', get gone() { return !!stickers()[q.id]; },
      fn: () => { const s = stickers(); if (s[q.id]) return 'You already have this one. It is in your heart. And your pocket.'; s[q.id] = 1; MAX.save.commit(); const n = H.STICKERS.filter((z) => s[z.id]).length; K.toast('STICKER ' + n + ' OF ' + H.STICKERS.length + '!', q.what); return q.what + (n === H.STICKERS.length ? ' That is all three! You are the sticker champion of town.' : ' (' + n + ' of ' + H.STICKERS.length + ')'); } });
  }
  return pokeList.concat(HD.PROPS3).filter((q) => !q.gone && !(q.kind === 'pigeon' && birds[+q.id.slice(4)].gone));
}
// ================= TRAFFIC (MAX-178) =================
// Silly paper cars drive Main Street and Market Lane, keeping to their side of the road. You can walk across anywhere (there are zebra
// crossings for the tidy): a car that would hit somebody hops right over them, as paper cars do. A hot-dog van, a taxi that is not sure,
// a tiny car with a duck, and a bicycle.
const CAR = { speed: 380, gap: 5 };
// MAX-185: drawn at a real car's proportions (4.5 m long, 1.65 m tall: hood.js SIZE.car) on a 180 x 66 canvas, so nothing is squashed.
const tyre = (g, x) => { g.beginPath(); g.arc(x, 53, 12, 0, TAU); g.fillStyle = OUT; g.fill(); g.beginPath(); g.arc(x, 53, 5, 0, TAU); g.fillStyle = '#d8d0e0'; g.fill(); };
const body = (g, col) => { g.lineJoin = 'round'; g.beginPath(); g.roundRect(8, 28, 164, 26, 12); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke(); };
const glass = (g, x, w) => { g.beginPath(); g.roundRect(x, 10, w, 22, 7); g.fillStyle = '#bdf0ff'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OUT; g.stroke(); };
const CARS = [
  (g) => { glass(g, 112, 50); body(g, '#ff8a1f'); g.beginPath(); g.roundRect(20, 6, 84, 20, 10); g.fillStyle = '#e8a05a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OUT; g.stroke(); g.beginPath(); g.roundRect(26, 11, 72, 9, 4); g.fillStyle = C.red; g.fill(); g.stroke(); g.fillStyle = C.yellow; for (let x = 32; x < 94; x += 12) g.fillRect(x, 14, 6, 3); tyre(g, 44); tyre(g, 140); }, // the hot-dog van
  (g) => { glass(g, 40, 100); body(g, C.yellow); g.beginPath(); g.roundRect(70, 0, 40, 12, 4); g.fillStyle = '#fff6e0'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OUT; g.stroke(); txt(g, 'TAXI?', 90, 6.5, 9, { fill: OUT, lw: 0 }); g.fillStyle = OUT; for (let x = 16; x < 166; x += 16) g.fillRect(x, 38, 8, 5); tyre(g, 44); tyre(g, 140); }, // the unsure taxi
  (g) => { glass(g, 56, 64); body(g, '#3fc6c0'); g.fillStyle = C.yellow; g.beginPath(); g.arc(84, 5, 6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(92, 10, 10, 6, 0, 0, TAU); g.fill(); g.lineWidth = 2.5; g.strokeStyle = OUT; g.stroke(); g.fillStyle = '#ff8a1f'; g.fillRect(74, 3, 5, 3); tyre(g, 44); tyre(g, 140); }, // the duck car
];
CARS.push((g) => { g.lineWidth = 5; g.strokeStyle = OUT; for (const x of [44, 136]) { g.beginPath(); g.arc(x, 64, 24, 0, TAU); g.stroke(); } g.strokeStyle = '#e8343a'; g.beginPath(); g.moveTo(44, 64); g.lineTo(84, 30); g.lineTo(136, 64); g.moveTo(84, 30); g.lineTo(122, 30); g.moveTo(70, 18); g.lineTo(84, 64); g.stroke(); g.strokeStyle = OUT; g.beginPath(); g.moveTo(116, 18); g.lineTo(130, 18); g.stroke(); g.beginPath(); g.roundRect(60, 12, 26, 8, 4); g.fillStyle = OUT; g.fill(); }); // the bicycle
function cars(t, S) {
  const PT = Paper.PT, who = [PT.tw].concat(Paper.crowd(S).filter((p) => p.hx != null).map((p) => ({ x: p.hx, y: p.hy }))), rx = -Rm.heading(PT.yaw).y, ry = Rm.heading(PT.yaw).x;
  H.CAR_LANES.forEach((l, i) => {
    const len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), per = len / CAR.speed + CAR.gap, tt = t + i * 4.7, u = tt % per, k = (u * CAR.speed) / len; if (k > 1) return;
    const dx = l.x1 - l.x0, dy = l.y1 - l.y0, x = l.x0 + dx * k, y = l.y0 + dy * k, c = (Math.floor(tt / per) + i) % CARS.length, bike = c === 3;
    const hop = H.hop(x, y, dx, dy, who), bob = reduced() ? 0 : Math.abs(Math.sin(t * 9 + i)) * 2.5, flip = dx * rx + dy * ry < 0 ? -1 : 1; // nose first, whichever way you look at it
    const Z = bike ? H.SIZE.bike : H.SIZE.car, ch = Z.h * H.METRE, cw = bike ? (ch * 180) / 92 : Z.len * H.METRE; // a real car's size; the bike keeps its art's aspect
    shadow(x, y, cw * 0.85 * (1 - Math.min(0.6, hop / 300))); cut(cutTex('car' + c + (bike ? '' : 'r'), 180, bike ? 92 : 66, CARS[c]), x, y, cw, ch, { sx: -flip, board: true, lift: bob + hop, rz: hop > 4 ? -flip * 0.12 : 0 });
  });
}
/** A district's silly thing, and what it does when poked (k: seconds since). */
function drawPoke(p, t, hot) {
  const q = POKE[p.poke], k = p.said == null ? 9 : p.said, a = Math.max(0, 1 - k / 1.2), tx = cutTex('poke/' + q.kind, q.w, q.h, q.draw), still = reduced();
  const o = { board: true, ry: facing(p.hx, p.hy), lift: 0, sx: 1, rz: 0 };
  if (!still && a > 0) {
    if (q.kind === 'shake') o.sx = Math.cos(k * 18); // spins like a top
    if (q.kind === 'cat') o.rz = Math.sin(k * 30) * 0.25 * a;
    if (q.kind === 'pinata') o.rz = Math.sin(k * 9) * 0.6 * a;
    if (q.kind === 'pot') { o.lift = Math.abs(Math.sin(k * 14)) * 30 * a; o.sx = 1 + Math.sin(k * 28) * 0.08 * a; }
    if (q.kind === 'rocket') o.lift = Math.sin(Math.min(1, k / 1.2) * Math.PI) * 320;
  } else if (!still && q.kind === 'cat') o.rz = Math.sin(t * 4) * 0.06; // it never stops waving
  cut(tx, p.hx, p.hy, q.w * POKE_K * (hot ? 1.07 : 1), q.h * POKE_K * (hot ? 1.07 : 1), o);
  if (p.said != null && !p.burst) { p.burst = true; const s = project(p.hx, p.hy, q.h * POKE_K * 0.65); if (MAX.fx && s.w > 0) MAX.fx.burst(q.kind === 'pinata' ? 'confetti' : 'stars', s.x, s.y, { n: 36 }); K.sfx('trick'); }
  if (p.said == null) p.burst = false;
}
/** Cardboard standees spin round when somebody talks to them and when a passer-by turns back: 1 -> -1 -> 1 across the width. */
const spins = new Map();
function spinOf(p, t, way = p.dir) {
  let s = spins.get(p.id); if (!s) spins.set(p.id, (s = { dir: way, said: null, t: -9 }));
  if (p.said != null && s.said == null) s.t = t; if (way !== s.dir) { s.t = t; s.dir = way; } s.said = p.said;
  const k = (t - s.t) / 0.45; return k >= 1 || reduced() ? 1 : Math.cos(k * TAU);
}
const chefId = (i) => (MAX.chefPick ? MAX.chefPick.ids()[i] : i);
/** Max in CHASE: a cardboard standee seen from behind, bobbing while he walks; he jumps into a door. */
function drawMe(S, t, dt) {
  const me = Paper.PT.tw, s = R.me, hop = S.hop, k = hop ? clamp(hop.t / 0.3, 0, 1) : 0, jump = hop ? Math.sin(k * Math.PI) * 70 * SC : 0, sq = hop ? 1 - k * 0.6 : 1;
  const tx = chefTex(s, chefId(0), 'up', me.moving ? me.walk * (me.auto ? 1.6 : 1) : 0, t);
  cut(tx, me.x, me.y, H.standeeH('chef'), H.standeeH('chef') * (s.k || 1), { board: true, lift: jump, sx: sq });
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
  const fp = true, PT = Paper.PT; PT.active = true; PT.chase = m === 'chase'; // CHASE (MAX-178): PAPER TOWN with the camera behind Max
  if (ui.age < 0.05 && !R.fresh) { R.swoop = R.cam ? 0.55 : 1; R.fresh = true; if (fp) fresh(S); } if (ui.age >= 0.05) R.fresh = false; // a big swoop the first time, a little one back from a shift
  try { render(c, S, t, dt, fp); } catch (e) { failed = true; setR(null); PT.active = false; console.warn('[overworld3d] 3D failed, back to the 2D street', e); return drawStreet(c, S); }
  { // the fork is the cursor; the HUD is slim and fades while you walk (MAX-155), the goal and the counter after it too (see below)
    Paper.overlay(c, S, t, dt); c.globalAlpha = PT.hudA; drawHud(c, S, null, PT.area === 'room' ? WORLDS[PT.w].name.toUpperCase() : 'FIVE STOVE STREET'); c.globalAlpha = 1;
    if (c.canvas && hid !== c.canvas) { hid = c.canvas; hid.style.cursor = 'none'; }
  }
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
  if (PT.area === 'room') { PT.area = 'street'; Paper.outOn(S, PT.w); } // out of that kitchen's door
  PT.streetBorn = ui.t; Paper.lookDown(S); // the next shift in view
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
  MAX.overworld.town = { get area() { return Paper.PT.active ? (Paper.PT.area === 'room' ? 'room' + Paper.PT.w : 'street') : null; }, get yaw() { return Paper.PT.yaw; }, get aim() { return Paper.PT.aim && Paper.PT.aim.id; }, get lite() { return Paper.PT.lite; }, get said() { return !!Paper.PT.say || MAX.overworld.crowd.some((q) => q.said != null); }, get caseOn() { return Case.CASE.on; }, get zoom() { return !!Paper.PT.dz; }, get hot() { const f = Paper.PT.fork; return f && f.hot ? f.hot.tg.id : null; }, get zoomAt() { const d = Paper.PT.dz; return d && project(d.x, d.y, d.h); }, get hud() { return Paper.PT.hudA; }, get probe() { return probe; }, set probe(v) { probe = v; }, set pose(v) { Paper.PT.pose = v; }, get upm() { return Paper.PT.area === 'room' ? 100 : 100 * SC; }, road: { z0: H.MAIN.y0, z1: H.MAIN.y1 }, hood: H, get pigeons() { return birds.filter((b) => b.fly || b.gone).length; }, get chase() { return Paper.PT.chase; }, get stickers() { return Object.keys(stickers()).length; }, rects: () => Paper.lastRects().map((q) => ({ id: q.tg.id, x: q.x, y: q.y, w: q.w, h: q.h, d: Math.hypot(R.eye[0] - q.tg.x, R.eye[2] - q.tg.y), standee: !!(q.tg.person || q.tg.friend || /^(cust-|rf-|p_)/.test(q.tg.id)), alpha: presence(q.tg.x, q.tg.y) })), face(y) { Paper.PT.yaw = y; },
    targets: () => Paper.lastTargets().map((q) => { const a = project(q.x, q.y, (q.lift || 0) + q.h * 0.8); return { id: q.id, x: a.x, y: a.y, w: a.w }; }), get me() { return Paper.PT.area === 'room' ? Paper.PT.me : Paper.PT.tw; } };
}
