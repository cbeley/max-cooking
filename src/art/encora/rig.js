// ENCORA, ALIVE: springs, hair that drags, double blinks, acted changes of mood, idle mischief, pokes and pulls. Nothing here draws.
// Time comes only from update(dt), and chance from her own seed, so the same calls always give the same Encora.
import { clamp, lerp, backOut, ease } from './ink.js';
import { BASE, KEYS, FACES, TRUTH, COLOURS, MOODS, tweak } from './faces.js';
import { LOCKS } from './hair.js';
import { headAt } from './body.js';
import { rawPalette, blendInto, cook, ghostPalette } from './palette.js';

const { sin, cos, abs, max, min, hypot, floor } = Math;
const FAST = new Set(['eoL', 'eoR', 'gx', 'gy', 'pu', 'puR', 'low', 'lowL', 'lowR', 'esL', 'esR', 'mo', 'mw', 'mc', 'sq', 'cr', 'to']), SLOW = new Set(['x', 'y', 'ca', 'lean', 'melt', 'twist', 'soot', 'tear', 'hair', 'bl', 'boatA']);
const ONOFF = new Set(['star', 'spiral', 'flame', 'heart', 'lf', 'rf', 'soot', 'cr', 'gr', 'mq', 'clk', 'mic', 'drink']);
const BODY = ['x', 'y', 'lean', 'ca', 'sh', 'hx', 'hy', 'ha', 'sq', 'bsq', 'boatA', 'hair', 'lx', 'ly', 'la', 'lf', 'lb', 'ld', 'rx', 'ry', 'ra', 'rf', 'rb', 'rd', ...Array.from({ length: 15 }, (_, i) => ['L' + i, 'R' + i]).flat()];
const ACTED = KEYS.filter((k) => !ONOFF.has(k) && !/^[LR]\d/.test(k)), LATE = 16;
/** The beat between two moods: what crosses her face on the way there. [face, seconds] */
const VIA = { love: ['innocent', 0.34], angry: ['deadpan', 0.42], sad: ['longing', 0.3], smug: ['suspicious', 0.26], tipsy: ['dizzy', 0.5], 'sad>happy': ['innocent', 0.36], 'angry>happy': ['flinch', 0.3], 'angry>neutral': ['boop', 0.3], 'shocked>neutral': ['deadpan', 0.45], 'angry>sad': ['scandal', 0.3] };
/** Left alone, she cannot leave it alone. */
const IDLE = { neutral: ['!slow', '!toss', '!watch', '!goose', 'wink', 'smug', 'tempt', 'suspicious', 'kiss'], happy: ['laugh', 'wink', 'tongue', '!toss', '!slow'], angry: ['rage', 'suspicious', 'bite'], sad: ['cry', 'longing'], shocked: ['scandal', 'flinch'], smug: ['wink', 'bored', 'meme', '!watch', '!toss', '!goose'], tipsy: ['dizzy', 'tongue', 'laugh', 'bliss', '!goose'], love: ['kiss', 'bliss', 'innocent', '!slow'] };
/** Little turns in more than one step: [when, what happens]. `!name` in IDLE, or event { type: 'bit', name }. */
const toss = (S) => { S.d.ha -= 3.4; S.d.hx -= 420; S.d.hy -= 220; }, soft = (S, n, speed = 0.4) => { act(S, n, { soft: true, colour: S.colour }); S.tgt.speed = S.acts[0][1].speed = speed; };
export const BITS = {
  slow: [[0, (S) => soft(S, 'slow', 0.22)], [0.75, (S) => soft(S, 'tempt', 0.3)], [1.9, (S) => (S.hold = 0.1)]], // the slow blink: closes, waits, and opens on you
  toss: [[0, (S) => act(S, 'toss', { colour: S.colour })], [0.5, (S) => { act(S, 'tossed', { antic: 0.04, colour: S.colour }); toss(S); }], [1.15, (S) => toss(S)], [2.1, (S) => (S.hold = 0.1)]],
  watch: [[0, (S) => act(S, 'watch', { colour: S.colour })], [1.1, (S) => act(S, 'watch2', { antic: 0.06, colour: S.colour })], [2, (S) => act(S, 'watch', { antic: 0.04, colour: S.colour })], [2.5, (S) => act(S, 'bored', { colour: S.colour })], [3.6, (S) => (S.hold = 0.1)]], // two watches, one second apart. Neither is right
  goose: [[0, (S) => { S.guest = 0.001; }], [0.7, (S) => act(S, 'suspicious', { mod: { gx: 1.1, turn: 0.7, ha: 0.12 }, colour: S.colour })], [1.5, (S) => { act(S, 'hush', { antic: 0.04, colour: S.colour }); S.shoo = true; }], [2.9, (S) => act(S, 'neutral', { mod: { mw: 1.2, mc: 1.4, gr: 0.2 }, colour: S.colour })], [4, (S) => (S.hold = 0.1)]],
};
export function bit(S, name) { if (!BITS[name]) return; S.bit = { t: 0, q: BITS[name].slice() }; S.hold = 99; }

const node = () => ({ x: 0, y: 0, vx: 0, vy: 0, o: 0, vo: 0 });
const snapshot = () => ({ v: { ...BASE }, locks: LOCKS.map((L) => { const a = L.pts.map(node); a.on = 1; return a; }), ear: [{ a: 0, v: 0 }, { a: 0, v: 0 }], b1: node(), b2: node(), hv: [0, 0] });
export function makeRig(o = {}) {
  const S = { ...snapshot(), t: 0, d: {}, tgt: FACES.neutral, acts: null, actT: 0, second: 0, face: 'neutral', mood: 'neutral', look: '', colour: 'lounge', sauce: 0, sauceT: 0, talk: 0, beat: 0, phase: 0, blinkT: 1.7, blink: 0, dbl: 0, idleT: 4, hold: 0, gaze: [0, 0], open: 0, spare: 0, peek: 0, peekT: 2.5, first: true, seed: 1 + ((o.seed || 7) * 7919 + 104729) % 2147483000, idle: o.idle !== false, D: { grabs: [], ripples: [], wav: 0, t: 0 }, hist: Array.from({ length: LATE }, snapshot), hi: 0, ht: 0, truth: { ...FACES.longing }, keep: [{}, {}, {}, {}] };
  for (const k of KEYS) S.d[k] = 0; recolour(S, true); S.ghost = { ...snapshot(), ear: S.ear, D: { grabs: [], ripples: [], wav: 0, t: 0 } }; snap(S, 'neutral'); return S;
}
export function rnd(S) { S.seed = (S.seed * 16807) % 2147483647; return (S.seed & 0xfffff) / 0x100000; }
/** Deals a list like cards: everything comes up once before anything comes up again, and never the same twice running. */
export function deal(S, key, list) { const H = S.hands || (S.hands = {}), h = H[key] || (H[key] = { left: [], last: null }); if (!h.left.length) h.left = list.slice(); let i = floor(rnd(S) * h.left.length); if (h.left[i] === h.last && h.left.length > 1) i = (i + 1) % h.left.length; return (h.last = h.left.splice(i, 1)[0]); }
function recolour(S, now) {
  const key = S.colour + S.look; if (now || key !== S.pkey) { S.pkey = key; S.want = rawPalette(S.colour, S.look); S.mixing = 1; if (now) S.raw = rawPalette(S.colour, S.look); } if (!S.mixing && !now) return;
  if (!now) { blendInto(S.raw, S.want, 0.3); S.mixing *= 0.7; if (S.mixing < 0.01) { S.raw = rawPalette(S.colour, S.look); S.mixing = 0; } } else S.mixing = 0; S.p = cook(S.raw); S.gp = ghostPalette(S.raw);
}
/** Straight to a face, hair settled: for stills. */
export function snap(S, name) {
  S.cut = (S.cut || 0) + 1; S.face = name; if (MOODS.includes(name)) S.mood = name; S.acts = null; S.second = 0; S.tgt = FACES[name] || FACES.neutral; S.v = { ...S.tgt }; for (const k of KEYS) S.d[k] = 0; S.colour = COLOURS[name] || 'lounge'; recolour(S, true); S.ph = null; S.first = true; for (const q of [S.b1, S.b2]) q.x = q.y = q.vx = q.vy = 0; physics(S, 1 / 60); S.hv[0] = S.hv[1] = 0;
  S.truth = { ...FACES[TRUTH[name] || name] }; for (const h of S.hist) keep(S, h); S.blink = 0; S.hold = 0; S.bit = null; S.guest = 0; S.idleT = 2.6; S.blinkT = 1.7; S.peek = 0; S.peekT = 2.5;
}
/** Acted, not cut: wind up, go too far, settle, and then do it again a little, because everything of hers happens twice. */
export function act(S, name, o = {}) {
  const f = FACES[name] || FACES.neutral, B = o.mod ? tweak(name, o.mod) : { ...f }, v = S.v, A = { ...B }, X = { ...B }; S.face = name; S.colour = o.colour || COLOURS[name] || S.colour; S.actT = 0;
  if (o.soft) { B.speed = 0.5; S.acts = [[0, B]]; return; }
  for (const k of ACTED) { const d = B[k] - v[k]; A[k] = v[k] - d * 0.3; X[k] = B[k] + d * 0.26; } A.eoL = A.eoR = 0.02; // she winds up with her eyes shut
  A.sq -= 0.15; A.bsq = -0.1; X.sq += 0.11; X.bsq = 0.08; A.speed = 2; X.speed = 1.8; B.speed = 1; for (const Z of [A, X, B]) { Z.noLook = f.noLook; Z.still = f.still; } const a = o.antic == null ? 0.11 : o.antic; S.acts = [[0, A], [a, X], [a + 0.14, B]]; S.second = a + 0.48;
}
/** A change of mood, through the beat between. */
export function feel(S, mood) {
  if (mood === S.mood) return; S.bit = null; S.guest = 0; const from = S.mood; S.mood = mood; S.hold = 0; S.idleT = 4 + rnd(S) * 3; const via = VIA[from + '>' + mood] || VIA[mood]; if (via && from !== mood && MOODS.includes(mood)) { act(S, via[0], { antic: 0.06, colour: COLOURS[mood] }); S.then = [via[1], mood]; } else { S.then = null; act(S, mood, { antic: mood === 'shocked' ? 0.05 : 0.11 }); }
  S.peekT = min(S.peekT, 0.5); // the truth comes out soon after
}
function direct(S, dt) {
  if (S.then && (S.then[0] -= dt) <= 0) { const m = S.then[1]; S.then = null; act(S, m); }
  if (S.hold > 0 && (S.hold -= dt) <= 0) { S.hold = 0; act(S, S.mood); S.idleT = 3.5 + rnd(S) * 4; }
  if (S.bit && S.talk > 0.05) { S.bit = null; S.hold = 0.05; S.shoo = true; }
  if (S.bit) { S.bit.t += dt; while (S.bit && S.bit.q.length && S.bit.t >= S.bit.q[0][0]) S.bit.q.shift()[1](S); if (!S.bit.q.length) S.bit = null; }
  if (S.guest) { S.guest += dt; if (S.guest > 4.2) { S.guest = 0; S.shoo = false; } }
  if (S.idle && !S.then && !S.hold && S.talk < 0.05 && IDLE[S.mood] && !S.drag) { S.idleT -= dt; if (S.idleT <= 0) { const n = deal(S, S.mood, IDLE[S.mood]); if (n[0] === '!') bit(S, n.slice(1)); else { act(S, n, { colour: COLOURS[S.mood] }); S.hold = 0.9 + rnd(S) * 0.8; } } } else if (S.talk > 0.05) S.idleT = max(S.idleT, 1.6);
  if (S.acts) { S.actT += dt; while (S.acts.length && S.actT >= S.acts[0][0]) S.tgt = S.acts.shift()[1]; if (S.second && S.actT > S.second) { S.second = 0; S.d.sq += 2.2; S.d.hy -= 120; S.d.y -= 120; S.d.ha += (rnd(S) - 0.5) * 1.1; } }
}
export function step(S, dt, o = {}) {
  S.t += dt; const { v, d, t } = S, look = o.gaze || S.gaze; S.look = o.look === undefined ? S.look : o.look || ''; if (o.sauce != null) S.sauceT = clamp(o.sauce, 0, 5); S.sauce += clamp(S.sauceT - S.sauce, -dt * 1.6, dt * 1.6); S.talk = o.talk || 0; if (o.mood) feel(S, o.mood); direct(S, dt); if (o.colour) S.colour = o.colour; recolour(S);
  const sc = S.sauce, g = S.tgt; S.beat += dt * (o.bpm || 62 + sc * 9) / 60; const b = S.beat, bounce = abs(sin(b * Math.PI)), sway = sin(b * Math.PI / 2 + S.phase), sway2 = sin(b * Math.PI / 2 - 0.7 + S.phase), amp = (0.62 + sc * 0.3) * (g.still ? 0.12 : 1) * (o.calm ? 0.3 : 1), quick = g.speed || 1;
  const tell = o.pupil == null ? -1 : o.tell || 0; // in the duel her pupils belong to the fire: no face may hide them, and no blink either once they start to shrink
  S.blinkT -= dt; if (tell > 0.15) S.blinkT = max(S.blinkT, 0.3); if (S.blinkT < 0) { S.blink = 0.085; S.blinkT = S.dbl ? 1.8 + rnd(S) * 3 : 0.2; S.dbl = !S.dbl; } S.blink -= dt; const shut = S.blink > 0;
  S.gaze[0] += (clamp(look[0] ?? look.x ?? 0, -1, 1) - S.gaze[0]) * min(1, dt * 9); S.gaze[1] += (clamp(look[1] ?? look.y ?? 0, -1, 1) - S.gaze[1]) * min(1, dt * 9); const lx = S.gaze[0], ly = S.gaze[1], dart = g.noLook || g.still ? 0 : 0.07 * sin(floor(t * 1.3) * 12.9);
  for (const k of KEYS) {
    let T = g[k], kk = 240, z = 0.46; if (FAST.has(k)) { kk = 620; z = 0.5; } else if (SLOW.has(k)) { kk = 120; z = 0.42; }
    switch (k) {
      case 'x': T += sway * 10 * amp + lx * 18; break; case 'y': T += -bounce * 6 * amp + sin(t * 1.7) * 3; break; case 'ca': T += sway * 0.03 * amp; break;
      case 'hx': T += sway2 * 7 * amp + lx * 24; break; case 'hy': T += ly * 12; break; case 'ha': T += -sway2 * 0.04 * amp + lx * 0.05 + sc * sin(t * 0.9) * 0.016; break;
      case 'sq': T += (bounce - 0.6) * 0.035 * amp; break; case 'bsq': T += (bounce - 0.5) * 0.04 * amp; break; case 'turn': T += lx * 0.5; break; case 'nod': T += ly * 0.6 + S.talk * 0.12; break;
      case 'gx': T += lx * (g.noLook ? 0.1 : 1) + dart; break; case 'gy': T += ly * (g.noLook ? 0.1 : 0.9); break; case 'bl': T += sc * 0.1; break; case 'puR': T += sc * 0.1; break;
      case 'eoL': case 'eoR': T = shut ? 0 : T * (1 - sc * (k === 'eoR' ? 0.045 : 0.018)); break; case 'bhL': case 'bhR': T += S.talk * 0.22; break;
      case 'ry': case 'ly': T += sway2 * 5 * amp; break; case 'ra': T += sway * 0.08 * amp; break; case 'la': T += k === 'la' && g.lf < 0.2 ? 0 : -sway * 0.08 * amp; break;
      case 'mo': if (S.talk > 0.02) T = max(T * 0.45, 0.08) + S.talk * 0.62; break; case 'mw': if (S.talk > 0.02) T *= 1 - S.talk * 0.16; break; case 'gr': if (S.talk > 0.02) T *= 0.3; break;
      case 'clk': T = o.clock == null ? T : o.clock; break;
    }
    if (tell >= 0) { if (k === 'pu') T = o.pupil; else if (k === 'puR' || k === 'star' || k === 'spiral' || k === 'heart' || k === 'flame') T = 0; else if (k === 'ir') T = 1.12; else if (k === 'gy') T = clamp(T, -0.4, 0.3); else if (k === 'gx') T = clamp(T, -0.5, 0.5); else if ((k === 'eoL' || k === 'eoR') && !shut) T = max(T, 0.6 + 0.4 * tell); else if (k === 'lowR' || k === 'lowL') T = max(T, 0); }
    kk *= quick; d[k] += (kk * (T - v[k]) - 2 * z * Math.sqrt(kk) * d[k]) * dt; v[k] += d[k] * dt;
  }
  v.eoL = max(v.eoL, 0); v.eoR = max(v.eoR, 0); v.mo = max(v.mo, 0); v.mw = max(v.mw, 0.12); v.lp = max(v.lp, 0.2); v.pu = max(v.pu, 0.08); v.mq = max(v.mq, 1.4);
  const q = t % 4.4; S.open = sc < 4.6 ? 0 : clamp((sc - 4.6) * 4) * (q < 0.6 ? 0 : q < 3.4 ? backOut((q - 0.6) * 2.4) : 1 - ease((q - 3.4) * 2.4));
  S.peekT -= dt * (1 + sc * 0.4); if (S.peekT < -2.2) S.peekT = 4 + rnd(S) * 4; S.peek += ((S.peekT < 0 ? 1 : 0) - S.peek) * min(1, dt * 5);
  bends(S, dt); physics(S, dt);
  const tr = FACES[TRUTH[S.face] || S.face] || FACES.longing, k = min(1, dt * 5); for (const q of ACTED) S.truth[q] += (tr[q] - S.truth[q]) * k; for (const q of ONOFF) S.truth[q] = tr[q];
  S.ht += dt; if (S.ht >= 1 / 32) { S.ht %= 1 / 32; S.hi = (S.hi + 1) % LATE; keep(S, S.hist[S.hi]); }
}
function keep(S, h) { for (const k of BODY) h.v[k] = S.v[k]; S.locks.forEach((L, i) => { const M = h.locks[i]; M.on = L.on; for (let j = 0; j < L.length; j++) { M[j].x = L[j].x; M[j].y = L[j].y; } }); h.b1.x = S.b1.x; h.b1.y = S.b1.y; h.b2.x = S.b2.x; h.b2.y = S.b2.y; }
/** The afterimage: her body of half a second ago, with the face she is not telling you about. */
export function afterimage(S) {
  const G = S.ghost, h = S.hist[(S.hi + 1) % LATE]; for (const k of KEYS) G.v[k] = S.truth[k]; for (const k of BODY) G.v[k] = h.v[k]; G.v.turn = S.truth.turn; G.locks = h.locks; G.b1 = h.b1; G.b2 = h.b2; G.t = S.t - 0.5; G.sauce = min(S.sauce, 3.9); G.look = S.look; G.p = S.gp; G.open = 0; return G;
}
// ---------------------------------------------------------------- hands on
function bends(S, dt) {
  const D = S.D; D.t = S.t; D.wav = max(0, S.sauce - 2.4) * 1.8; if (D.ripples.length) { for (const r of D.ripples) r.t += dt; D.ripples = D.ripples.filter((r) => r.t < 1.2); }
  if (D.grabs.length) { for (const r of D.grabs) if (r.free) { r.vx += (-620 * r.dx - 7 * r.vx) * dt; r.vy += (-620 * r.dy - 7 * r.vy) * dt; r.dx += r.vx * dt; r.dy += r.vy * dt; r.age += dt; } D.grabs = D.grabs.filter((r) => !r.free || r.age < 1.1); }
}
const POKED = { nose: 'boop', eye: 'flinch', cheek: 'scandal', mouth: 'bite', hair: 'rage', crown: 'scandal', body: 'scandal' };
export function event(S, e) {
  if (typeof e === 'string') e = { type: e }; if (e.type === 'bit') { bit(S, e.name); return; } S.bit = null; S.guest = 0; const { x = 0, y = -250 } = e;
  if (e.type === 'poke') { S.D.ripples.push({ x, y, a: 15, t: 0 }); S.d.hx += (S.v.x - x) * 6; S.d.ha += (S.v.x - x) * 0.03; S.d.hy -= 160; act(S, POKED[hit(S, x, y)] || 'scandal', { antic: 0.03, colour: S.colour }); S.hold = 1.3; } else if (e.type === 'grab') { S.drag = { x, y, dx: 0, dy: 0, vx: 0, vy: 0, r: 120, age: 0 }; S.D.grabs.push(S.drag); act(S, 'scandal', { mod: { hx: 0, hy: 0, turn: 0 }, antic: 0.02, colour: S.colour }); S.hold = 99; } else if (e.type === 'drag' && S.drag) { const l = hypot(e.dx, e.dy) || 1, k = 330 * Math.tanh(l / 330) / l; S.drag.dx = e.dx * k; S.drag.dy = e.dy * k; } else if (e.type === 'release' && S.drag) { const far = hypot(S.drag.dx, S.drag.dy); S.drag.free = true; S.drag = null; act(S, far > 170 ? 'dizzy' : 'deadpan', { antic: 0.2, colour: S.colour }); S.hold = 1.4; } else if (e.type === 'face') { act(S, e.face, e); S.hold = e.hold || 1.2; } else if (e.type === 'jump') { S.d.y -= 420; S.d.hy -= 300; S.d.sq += 2.4; }
}
/** Which part of her is at x, y (her space). */
export function hit(S, x, y) {
  const v = S.v, h = headAt(v), dx = (x - h.x) / h.s, dy = (y - h.y) / h.s, X = dx * cos(h.a) + dy * sin(h.a), Y = -dx * sin(h.a) + dy * cos(h.a), J = v.jaw * 80;
  if (abs(X - v.turn * 27) < 24 && abs(Y - 46) < 24) return 'nose'; if (hypot(abs(X - v.turn * 20) - 57, Y + 2) < 42) return 'eye'; if (abs(X - v.turn * 15) < 48 && abs(Y - 106 - J * 0.4) < 30 + J * 0.3) return 'mouth';
  if (abs(X) < 112 && Y > -90 && Y < 158 + J) return 'cheek'; if (abs(X) < 140 && Y < -165 && Y > -300) return 'crown'; if (abs(X) < 190 && Y < 150 && Y > -190) return 'hair'; if (abs(x - v.x) < 170 && y > -70) return 'body'; return null;
}
/** Hair, earrings and the boat drag behind the skull. */
export function physics(S, dt) {
  const { v, t, sauce: sc } = S, h = headAt(v), ph = S.ph || h; S.hv[0] = lerp(S.hv[0], (h.x - ph.x) / dt, 0.25); S.hv[1] = lerp(S.hv[1], (h.y - ph.y) / dt, 0.25); S.ph = h; if (S.first) S.hv[0] = S.hv[1] = 0;
  for (const [o, k, z, f] of [[S.b1, 190, 9, 0.05], [S.b2, 95, 5.5, 0.11]]) { o.vx += (-k * o.x - z * o.vx - S.hv[0] * f * 60) * dt; o.vy += (-k * o.y - z * o.vy - S.hv[1] * f * 46) * dt; o.x = clamp(o.x + o.vx * dt, -90, 90); o.y = clamp(o.y + o.vy * dt, -50, 60); }
  S.ear.forEach((e) => { e.v += (-38 * sin(e.a) - 1.7 * e.v - S.hv[0] * 0.05) * dt; e.a += e.v * dt; });
  const cs = cos(h.a), sn = sin(h.a), fl = max(clamp((sc - 3.2) / 1.3) ** 1.5, clamp(v.hair) * 0.62);
  LOCKS.forEach((L, i) => {
    const N = S.locks[i]; let px = h.x + (L.a[0] * v.fw * cs - L.a[1] * sn) * h.s, py = h.y + (L.a[0] * sn + L.a[1] * cs) * h.s; const on = N.on = L.s ? clamp((sc - L.s) * 1.6, 0, 1.05) : 1; N[0].x = px; N[0].y = py; const sd = L.a[0] > 0 ? 1 : -1;
    // Every node only springs its angle, so a lock swings, whips and follows through but always keeps its curl.
    const face = L.front ? 0.14 : 0.5, lim = (o) => (sd > 0 ? clamp(o, -face, 0.6) : clamp(o, -0.6, face)); let up = lim(clamp(-S.hv[0] * 0.0009, -0.45, 0.45) - h.a * 0.5); const len = clamp(1 + S.hv[1] * 0.00012 * (S.first ? 0 : 1), 0.86, 1.12);
    for (let j = 1; j < N.length; j++) {
      const n = N[j], A = L.down[j - 1], B = L.upw[j - 1]; let dr = B.r - A.r; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI;
      if (S.first) { n.o = up; n.vo = 0; } else { const k = 300 / (1 + j * 0.16); n.vo = clamp(n.vo + (k * (up - n.o) - 1.15 * Math.sqrt(k) * n.vo) * dt, -9, 9); n.o = lim(n.o + n.vo * dt); } up = n.o;
      const r = A.r + dr * fl + v.hair * 0.12 * sd + n.o + sin(t * (1.15 + sc * 0.3) + i * 1.9 - j * 0.6) * (0.028 + sc * 0.026) * min(1, (N.length - j) / 5), sg = lerp(A.l, B.l, fl) * h.s * on * len; n.x = px += sin(r) * sg; n.y = py += cos(r) * sg;
    }
  });
  S.first = false;
}
