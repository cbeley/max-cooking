// ALIVE: the springs, blinks, glances and acted changes of mood behind the cast. The same machine moves everybody; `move` in each definition says how.
// Nothing here draws. Time comes only from step(dt) and chance from the character's own seed, so the same calls always give the same picture.
import { clamp, lerp, rgb, css, mix } from '../../encora/ink.js';
import { MOODS } from './pose.js';

const { sin, cos, abs, max, min, hypot, floor, sqrt, PI } = Math;
const FAST = new Set(['eoL', 'eoR', 'gx', 'gy', 'pu', 'low', 'lowL', 'lowR', 'esL', 'esR', 'mo', 'mw', 'mc', 'sq', 'cr', 'to']), SLOW = new Set(['x', 'y', 'ca', 'lean', 'melt', 'twist', 'tear', 'hair', 'bl']);
const SWITCH = new Set(['star', 'spiral', 'flame', 'heart', 'lf', 'rf', 'cr', 'gr', 'mq', 'prop', 'aura']);
/** How a body moves unless its definition says otherwise. k, z = stiffness and damping; wind, over = how far it winds up and overshoots; blink = [least, most] seconds between. */
export const MOVE = { bpm: 62, sway: 0.6, bounce: 0.6, lift: 6, k: 240, z: 0.46, wind: 0.3, over: 0.26, antic: 0.11, squash: 0.15, shut: true, blink: [1.8, 4.6], blinkFor: 0.085, dbl: false, dart: 0.07, idle: [3.5, 7.5], talk: 0.62, gaze: 9, blend: 0.3 };

const node = () => ({ x: 0, y: 0, vx: 0, vy: 0, o: 0, vo: 0 });
export function makeRig(D, o = {}) {
  const S = { D, m: { ...MOVE, ...D.move }, keys: Object.keys(D.base), v: { ...D.base }, d: {}, t: 0, tgt: D.faces.neutral, acts: null, actT: 0, face: 'neutral', mood: 'neutral', look: '', colour: '', talk: 0, quiet: 0, beat: 0, blinkT: 1.7, blink: 0, dbl: 0, idleT: 4, hold: 0, gaze: [0, 0], first: true, seed: 1 + ((o.seed || 7) * 7919 + 104729) % 2147483000, idle: o.idle !== false, D2: { grabs: [], ripples: [], wav: 0, t: 0 }, locks: (D.locks || []).map((L) => L.pts.map(node)), ear: [{ a: 0, v: 0 }, { a: 0, v: 0 }], b1: node(), b2: node(), hv: [0, 0], warm: 0 };
  S.acted = S.keys.filter((k) => !SWITCH.has(k) && !/^[LR]\d/.test(k)); snap(S, 'neutral'); return S;
}
export function rnd(S) { S.seed = (S.seed * 16807) % 2147483647; return (S.seed & 0xfffff) / 0x100000; }
/** Deals a list like cards: everything once before anything twice, and never the same twice running. */
export function deal(S, key, list) { const H = S.hands || (S.hands = {}), h = H[key] || (H[key] = { left: [], last: null }); if (!h.left.length) h.left = list.slice(); let i = floor(rnd(S) * h.left.length); if (h.left[i] === h.last && h.left.length > 1) i = (i + 1) % h.left.length; return (h.last = h.left.splice(i, 1)[0]); }

// ---------------------------------------------------------------- colour
const WHITE = [255, 255, 255], raw = (D, colour, look) => { const m = { ...D.colours.base, ...D.colours[colour], ...(D.looks && D.looks[look]) }, o = {}; for (const k in m) o[k] = rgb(m[k]); return o; };
/** Raw colours to css strings. Every colour also gets a shade (S) and a light (H) unless the palette names its own. */
export function cook(r) { const o = {}; for (const k in r) { o[k] = css(r[k]); if (!r[k + 'S'] && !/[SH]$/.test(k)) o[k + 'S'] = css(mix(r[k], r.ink, 0.32)); if (!r[k + 'H'] && !/[SH]$/.test(k)) o[k + 'H'] = css(mix(r[k], WHITE, 0.45)); } o.tear = '#8fe9ff'; o.maw = css(mix(r.ink, r.lip, 0.28)); o.lipH = css(mix(r.lip, WHITE, 0.58)); return o; }
function recolour(S, dt) {
  const key = S.colour + '/' + S.look; if (dt == null || key !== S.pkey) { S.pkey = key; S.want = raw(S.D, S.colour, S.look); S.mixT = 0; S.mixing = true; if (dt == null) S.raw = raw(S.D, S.colour, S.look); else for (const k in S.want) if (!S.raw[k]) S.raw[k] = S.want[k].slice(); }
  if (dt == null) { S.mixing = false; S.p = cook(S.raw); return; } if (!S.mixing) return; S.mixT += dt; let left = 0;
  for (const k in S.want) { const when = S.D.wash ? S.D.wash(k, S) : null, u = when ? clamp((S.mixT - when[0]) / when[1]) * 0.2 : 1 - Math.pow(1 - S.m.blend, dt * 60); for (let i = 0; i < 3; i++) { S.raw[k][i] += (S.want[k][i] - S.raw[k][i]) * u; left = max(left, abs(S.want[k][i] - S.raw[k][i])); } }
  if (left < 1) { S.raw = raw(S.D, S.colour, S.look); S.mixing = false; } S.p = cook(S.raw);
}

// ---------------------------------------------------------------- acting
/** Straight to a face, hair settled: for stills. */
export function snap(S, name) {
  S.cut = (S.cut || 0) + 1; S.face = name; if (MOODS.includes(name)) S.mood = name; S.acts = S.then = null; S.tgt = S.D.faces[name] || S.D.faces.neutral; S.v = { ...S.tgt }; for (const k of S.keys) S.d[k] = 0; S.colour = S.D.tint[name] || 'base'; recolour(S);
  S.ph = null; S.first = true; for (const q of [S.b1, S.b2]) q.x = q.y = q.vx = q.vy = 0; physics(S, 1 / 60); S.hv[0] = S.hv[1] = 0; S.blink = S.hold = 0; S.bit = null; S.idleT = 2.6; S.blinkT = 1.7; S.quiet = 0; S.warm = S.colour === 'love' ? 1 : 0;
}
/** Acted, not cut: wind up, go too far, settle. */
export function act(S, name, o = {}) {
  const f = S.D.faces[name] || S.D.faces.neutral, B = { ...f }, v = S.v, m = S.m; S.face = name; S.colour = o.colour || S.D.tint[name] || 'base'; S.actT = 0; S.quiet = 0; if (o.soft || !m.over) { B.speed = o.speed || f.speed || 1; S.acts = [[0, B]]; return; }
  const A = { ...B }, X = { ...B }; for (const k of S.acted) { const d = B[k] - v[k]; A[k] = v[k] - d * m.wind; X[k] = B[k] + d * m.over; } if (m.shut) A.eoL = A.eoR = 0.02;
  A.sq -= m.squash; A.bsq -= m.squash * 0.66; X.sq += m.squash * 0.7; X.bsq += m.squash * 0.5; A.speed = 2; X.speed = 1.8; B.speed = 1; const a = o.antic == null ? m.antic : o.antic; S.acts = [[0, A], [a, X], [a + 0.14, B]];
}
/** A change of mood, through the beat between: what crosses the face on the way there. */
export function feel(S, mood) {
  if (mood === S.mood) return; const from = S.mood, V = S.D.via || {}, via = V[from + '>' + mood] || V[mood]; S.bit = null; S.mood = mood; S.hold = 0; S.idleT = S.m.idle[0] + rnd(S) * (S.m.idle[1] - S.m.idle[0]);
  if (via && S.D.faces[via[0]]) { act(S, via[0], { antic: 0.06, colour: S.D.tint[mood] }); S.then = [via[1], mood]; } else { S.then = null; act(S, mood); }
}
/** Little turns in more than one step: D.bits = { name: [[when, face or (S) => {}], ...] }. */
export function bit(S, name) { const B = S.D.bits && S.D.bits[name]; if (!B) return; S.bit = { t: 0, q: B.slice() }; S.hold = 99; }
const turn = (S, q) => (typeof q === 'function' ? q(S) : q === '.' ? (S.hold = 0.1) : act(S, q, { colour: S.D.tint[S.mood] }));
function direct(S, dt) {
  if (S.then && (S.then[0] -= dt) <= 0) { const m = S.then[1]; S.then = null; act(S, m); } if (S.hold > 0 && (S.hold -= dt) <= 0) { S.hold = 0; act(S, S.mood); S.idleT = S.m.idle[0] + rnd(S) * (S.m.idle[1] - S.m.idle[0]); }
  if (S.bit && S.talk > 0.05) { S.bit = null; S.hold = 0.05; } if (S.bit) { S.bit.t += dt; while (S.bit && S.bit.q.length && S.bit.t >= S.bit.q[0][0]) turn(S, S.bit.q.shift()[1]); if (S.bit && !S.bit.q.length) S.bit = null; }
  const I = S.D.idles && S.D.idles[S.mood]; if (S.idle && I && !S.then && !S.hold && S.talk < 0.05 && !S.drag) { S.idleT -= dt; if (S.idleT <= 0) { const n = deal(S, S.mood, I); if (n[0] === '!') bit(S, n.slice(1)); else { act(S, n, { colour: S.D.tint[S.mood] }); S.hold = S.D.faces[n].hold || 1 + rnd(S) * 0.9; } } } else if (S.talk > 0.05) S.idleT = max(S.idleT, 1.6);
  if (S.acts) { S.actT += dt; while (S.acts.length && S.actT >= S.acts[0][0]) S.tgt = S.acts.shift()[1]; if (!S.acts.length) S.acts = null; }
}
export function step(S, dt, o = {}) {
  const { v, d, m, D } = S, look = o.gaze || [0, 0], t = (S.t += dt); if (o.look !== undefined) S.look = o.look || ''; S.talk = o.talk || 0; S.quiet = S.talk > 0.02 || S.drag ? 0 : S.quiet + dt; if (o.mood) feel(S, o.mood); direct(S, dt); recolour(S, dt);
  const g = S.tgt, still = g.still ? 0.12 : 1, amp = still * (o.calm ? 0.3 : 1), quick = g.speed || 1; S.beat += dt * (o.bpm || m.bpm) / 60; const b = S.beat, bounce = abs(sin(b * PI)), sway = sin(b * PI / 2), sway2 = sin(b * PI / 2 - 0.7), A = m.sway * amp, B = m.bounce * amp;
  S.blinkT -= dt; if (S.blinkT < 0) { S.blink = m.blinkFor; const gap = m.blink[0] + rnd(S) * (m.blink[1] - m.blink[0]); S.blinkT = m.dbl && S.dbl ? 0.2 : gap; S.dbl = !S.dbl; } S.blink -= dt; const shut = S.blink > 0 && !g.stare;
  S.gaze[0] += (clamp(look[0] ?? look.x ?? 0, -1, 1) - S.gaze[0]) * min(1, dt * m.gaze); S.gaze[1] += (clamp(look[1] ?? look.y ?? 0, -1, 1) - S.gaze[1]) * min(1, dt * m.gaze); const lx = S.gaze[0], ly = S.gaze[1], dart = g.noLook || g.still ? 0 : m.dart * sin(floor(t * 1.3) * 12.9), n = g.noLook ? 0.1 : 1, M = { t, dt, b, bounce, sway, sway2, A, B, amp, lx, ly, g };
  for (const k of S.keys) {
    let T = g[k], kk = m.k, z = m.z; if (FAST.has(k)) { kk *= 2.6; z += 0.04; } else if (SLOW.has(k)) { kk *= 0.5; z -= 0.04; }
    switch (k) {
      case 'x': T += sway * 10 * A + lx * 18; break; case 'y': T += -bounce * m.lift * B + sin(t * 1.7) * 3 * still; break; case 'ca': T += sway * 0.03 * A; break; case 'hx': T += sway2 * 7 * A + lx * 24; break; case 'hy': T += ly * 12; break;
      case 'ha': T += -sway2 * 0.04 * A + lx * 0.05; break; case 'sq': T += (bounce - 0.6) * 0.035 * B; break; case 'bsq': T += (bounce - 0.5) * 0.04 * B; break; case 'turn': T += lx * 0.5; break; case 'nod': T += ly * 0.6 + S.talk * 0.12; break;
      case 'gx': T += lx * n + dart; break; case 'gy': T += ly * n * 0.9; break; case 'eoL': case 'eoR': if (shut) T = 0; break; case 'bhL': case 'bhR': T += S.talk * 0.22; break;
      case 'ry': case 'ly': T += sway2 * 5 * A; break; case 'ra': T += sway * 0.08 * A; break; case 'la': if (g.lf >= 0.2) T += -sway * 0.08 * A; break;
      case 'mo': if (S.talk > 0.02) T = max(T * 0.45, 0.08) + S.talk * m.talk; break; case 'mw': if (S.talk > 0.02) T *= 1 - S.talk * 0.16; break; case 'gr': if (S.talk > 0.02) T *= 0.3; break;
    }
    if (D.tune) T = D.tune(k, T, M, S); kk *= quick; d[k] += (kk * (T - v[k]) - 2 * z * sqrt(kk) * d[k]) * dt; v[k] += d[k] * dt;
  }
  v.eoL = max(v.eoL, 0); v.eoR = max(v.eoR, 0); v.mo = max(v.mo, 0); v.mw = max(v.mw, 0.12); v.lp = max(v.lp, 0.2); v.pu = max(v.pu, 0.05); v.mq = max(v.mq, 1.4); bends(S, dt); physics(S, dt);
}

// ---------------------------------------------------------------- hands on
function bends(S, dt) {
  const B = S.D2; B.t = S.t; if (B.ripples.length) { for (const r of B.ripples) r.t += dt; B.ripples = B.ripples.filter((r) => r.t < 1.2); }
  if (B.grabs.length) { for (const r of B.grabs) if (r.free) { r.vx += (-620 * r.dx - 7 * r.vx) * dt; r.vy += (-620 * r.dy - 7 * r.vy) * dt; r.dx += r.vx * dt; r.dy += r.vy * dt; r.age += dt; } B.grabs = B.grabs.filter((r) => !r.free || r.age < 1.1); }
}
export function event(S, e) {
  if (typeof e === 'string') e = { type: e }; if (e.type === 'bit') { bit(S, e.name); return; } S.bit = null; const { x = 0, y = S.D.head.y } = e, P = S.D.poked || {}, c = { antic: 0.03, colour: S.colour };
  if (e.type === 'poke') { S.D2.ripples.push({ x, y, a: 15, t: 0 }); S.d.hx += (S.v.x - x) * 6; S.d.hy -= 160; act(S, P[hit(S, x, y)] || P.body || 'shocked', c); S.hold = 1.3; } else if (e.type === 'grab') { S.drag = { x, y, dx: 0, dy: 0, vx: 0, vy: 0, r: 120, age: 0 }; S.D2.grabs.push(S.drag); act(S, P.grab || 'shocked', c); S.hold = 99; } else if (e.type === 'drag' && S.drag) { const l = hypot(e.dx, e.dy) || 1, k = 330 * Math.tanh(l / 330) / l; S.drag.dx = e.dx * k; S.drag.dy = e.dy * k; } else if (e.type === 'release' && S.drag) { S.drag.free = true; S.drag = null; act(S, P.release || 'angry', c); S.hold = 1.4; } else if (e.type === 'face') { act(S, e.face, e); S.hold = e.hold || 1.2; } else if (e.type === 'jump') { S.d.y -= 420; S.d.hy -= 300; S.d.sq += 2.4; }
}
export function hit(S, x, y) { const h = headAt(S), X = (x - h.x) / h.s, Y = (y - h.y) / h.s; if (abs(X) < 26 && abs(Y - 46) < 24) return 'nose'; if (hypot(abs(X) - 57, Y) < 42) return 'eye'; if (abs(X) < 50 && abs(Y - 104) < 32) return 'mouth'; if (abs(X) < 116 && Y > -80 && Y < 160) return 'cheek'; if (abs(X) < 190 && Y < 60) return 'hair'; return 'body'; }

// ---------------------------------------------------------------- where things are
export const headAt = ({ v, D }) => ({ x: v.x * 1.25 + v.hx, y: D.head.y + v.y * 1.25 + v.hy + v.lean * 168, s: D.head.s + v.lean * 0.64, a: v.ha });
export const chestAt = ({ v }) => ({ x: v.x, y: v.y - v.bsq * 34 + v.lean * 66, s: 1 + v.lean * 0.3, a: v.ca });
function physics(S, dt) {
  const { v, t, D } = S, h = headAt(S), ph = S.ph || h; S.hv[0] = S.first ? 0 : lerp(S.hv[0], (h.x - ph.x) / dt, 0.25); S.hv[1] = S.first ? 0 : lerp(S.hv[1], (h.y - ph.y) / dt, 0.25); S.ph = h;
  for (const [o, k, z, f] of [[S.b1, 190, 9, 0.05], [S.b2, 95, 5.5, 0.11]]) { o.vx += (-k * o.x - z * o.vx - S.hv[0] * f * 60) * dt; o.vy += (-k * o.y - z * o.vy - S.hv[1] * f * 46) * dt; o.x = clamp(o.x + o.vx * dt, -90, 90); o.y = clamp(o.y + o.vy * dt, -50, 60); }
  S.ear.forEach((e) => { e.v += (-38 * sin(e.a) - 1.7 * e.v - S.hv[0] * 0.05) * dt; e.a += e.v * dt; }); const cs = cos(h.a), sn = sin(h.a);
  (D.locks || []).forEach((L, i) => {
    const N = S.locks[i], sd = L.a[0] > 0 ? 1 : -1, face = L.front ? 0.1 : 0.45, lim = (o) => (sd > 0 ? clamp(o, -face, 0.6) : clamp(o, -0.6, face)); let px = h.x + (L.a[0] * v.fw * cs - L.a[1] * sn) * h.s, py = h.y + (L.a[0] * sn + L.a[1] * cs) * h.s, up = lim(clamp(-S.hv[0] * 0.0009, -0.45, 0.45) - h.a * 0.5); N[0].x = px; N[0].y = py; const len = clamp(1 + S.hv[1] * 0.00012, 0.86, 1.12);
    for (let j = 1; j < N.length; j++) { const n = N[j], A = L.down[j - 1]; if (S.first) { n.o = up; n.vo = 0; } else { const k = 300 / (1 + j * 0.16); n.vo = clamp(n.vo + (k * (up - n.o) - 1.15 * sqrt(k) * n.vo) * dt, -9, 9); n.o = lim(n.o + n.vo * dt); } up = n.o; const r = A.r + n.o + v.hair * (A.r < 0 ? -0.9 : 0.9) * (j / N.length) + sin(t * 1.15 + i * 1.9 - j * 0.6) * 0.028 * S.m.sway, g = A.l * h.s * len; n.x = px += sin(r) * g; n.y = py += cos(r) * g; }
  }); S.first = false;
}
