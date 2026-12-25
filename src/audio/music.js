// MAX COOKING music: synth kit, songs, scheduler and director. Owner: Agent 8.
// Recorded instruments come from samples.js (REC below); until they are decoded, or if they cannot be, the synthesised ones play.
// Sections: 1 DSP + sample banks | 2 notation + harmony | 3 songs | 4 engine (mixer, player) | 5 stingers | 6 live API + director
(function () {
'use strict';
const MAX = window.MAX = window.MAX || {};
const TAU = Math.PI * 2, SR = 44100;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ───────────────────────── 1. DSP: every sound is computed once into a buffer, then played cheaply ───────────────────────── */
const cache = {};
function buf(sec, ch, fn) {
  const n = Math.ceil(sec * SR), b = new AudioBuffer({ length: n, numberOfChannels: ch, sampleRate: SR });
  for (let c = 0; c < ch; c++) fn(b.getChannelData(c), n, c);
  return b;
}
function finish(b, peak, fade) { // normalise and fade the tail so nothing ever ends on a step
  let m = 0; const n = b.length, f = Math.floor((fade || .01) * SR);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); }
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= peak / (m || 1) * Math.min(1, (n - i) / f); }
  return b;
}
function svf(fc, q) { // state variable filter: returns fn(x, mode) mode 0 lp, 1 bp, 2 hp
  const g = Math.tan(Math.PI * Math.min(fc, SR * .45) / SR), k = 1 / q, a = 1 / (1 + g * (g + k)); let s1 = 0, s2 = 0;
  return (x, mode) => { const v3 = x - s2, v1 = a * s1 + g * a * v3, v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; return mode === 0 ? v2 : mode === 1 ? v1 * k : x - k * v1 - v2; };
}
const E = Math.exp;
function drumHit(sec, peak, seed, fn) { const r = rng(seed); return finish(buf(sec, 1, (d, n) => { const s = fn(() => r() * 2 - 1); for (let i = 0; i < n; i++) d[i] = s(i / SR, i); }), peak); }
function tone(f0, f1, tau) { let p = 0; return (t) => Math.sin(p += TAU * (f1 + (f0 - f1) * E(-t / tau)) / SR); }
const METAL = [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523];
function metal(f) { const p = METAL.map(() => 0); return () => { let y = 0; for (let k = 0; k < 6; k++) { p[k] = (p[k] + f * METAL[k] / SR) % 1; y += p[k] < .5 ? 1 : -1; } return y / 6; }; }
const DRUM = {
  kick: () => drumHit(.42, .95, 3, (w) => { const o = tone(210, 48, .028), c = svf(3500, .8); return (t) => Math.tanh(2.1 * o(t) * E(-t / .13)) * .9 + c(w(), 1) * E(-t / .004) * .7; }),
  kickE: () => drumHit(.6, .95, 4, (w) => { const o = tone(260, 44, .035), c = svf(2500, .8); return (t) => Math.tanh(2.8 * o(t) * E(-t / .2)) * .9 + c(w(), 1) * E(-t / .005) * .6; }),
  kickA: () => drumHit(.3, .95, 5, (w) => { const o = tone(150, 62, .02), c = svf(1800, 1); return (t) => Math.tanh(1.6 * o(t) * E(-t / .085)) + c(w(), 1) * E(-t / .008) * .9; }),
  snare: () => drumHit(.32, .9, 7, (w) => { const a = tone(290, 188, .02), b = tone(420, 332, .02), n = svf(3800, .6), h = svf(900, .7); return (t) => { const x = h(w(), 2); return Math.tanh(1.5 * (a(t) * E(-t / .07) * .8 + b(t) * E(-t / .04) * .4 + (n(x, 1) * 1.3 + x * .35) * E(-t / .085))); }; }),
  snareG: () => drumHit(.42, .9, 8, (w) => { const a = tone(260, 172, .025), n = svf(2600, .5), h = svf(500, .7); return (t) => { const x = h(w(), 2), g = t < .19 ? .75 + .25 * E(-t / .03) : .75 * E(-(t - .19) / .022); return Math.tanh(1.7 * (a(t) * E(-t / .1) + n(x, 1) * g * .9 + x * .18 * g)); }; }),
  snareB: () => drumHit(.25, .9, 9, (w) => { const a = tone(330, 215, .012), n = svf(4600, .7); return (t) => Math.tanh(1.3 * (a(t) * E(-t / .05) * .7 + n(w(), 1) * 1.5 * E(-t / .06))); }),
  clap: () => drumHit(.34, .9, 11, (w) => { const n = svf(1350, 1.1), n2 = svf(2600, .7); return (t) => { let e = 0; for (const o of [0, .011, .021]) if (t >= o) e = Math.max(e, E(-(t - o) / .005)); if (t > .03) e = Math.max(e, .75 * E(-(t - .03) / .07)); const x = w(); return (n(x, 1) * 1.3 + n2(x, 1) * .6) * e; }; }),
  hat: () => drumHit(.09, .8, 13, (w) => { const m = metal(420), h = svf(7800, .8); return (t) => h(m() * .7 + w() * .6, 2) * E(-t / .017); }),
  hat2: () => drumHit(.09, .8, 17, (w) => { const m = metal(446), h = svf(7200, .8); return (t) => h(m() * .6 + w() * .7, 2) * E(-t / .021); }),
  ohat: () => drumHit(.4, .8, 19, (w) => { const m = metal(430), h = svf(7000, .8); return (t) => h(m() * .8 + w() * .5, 2) * E(-t / .12); }),
  ride: () => drumHit(.9, .8, 23, (w) => { const m = metal(610), h = svf(5200, .9), b = metal(395); return (t) => h(m() + w() * .25, 2) * (E(-t / .02) * .7 + E(-t / .3) * .35) + h(b(), 1) * E(-t / .1) * .2; }),
  crash: () => drumHit(2.2, .85, 29, (w) => { const m = metal(377), h = svf(3600, .6), m2 = metal(523); return (t) => h(m() * .5 + m2() * .4 + w() * .9, 2) * (E(-t / .55) * .8 + E(-t / .06) * .5) * Math.min(1, t / .002); }),
  shaker: () => drumHit(.13, .8, 31, (w) => { const n = svf(6200, .9); return (t) => n(w(), 1) * Math.min(1, t / .022) * E(-Math.max(0, t - .022) / .024); }),
  tamb: () => drumHit(.22, .8, 37, (w) => { const m = metal(1130), h = svf(7600, 1.4); return (t) => h(m() + w() * .5, 1) * (E(-t / .015) + .5 * E(-t / .06)) * (1 + .5 * Math.sin(TAU * 43 * t)); }),
  rim: () => drumHit(.08, .85, 41, (w) => { const a = tone(1900, 1680, .004), b = tone(560, 520, .01), n = svf(3000, 1); return (t) => a(t) * E(-t / .009) * .6 + b(t) * E(-t / .014) * .7 + n(w(), 1) * E(-t / .003) * .6; }),
  tom: () => drumHit(.5, .92, 43, (w) => { const a = tone(210, 112, .05), n = svf(1500, .7); return (t) => Math.tanh(1.8 * a(t) * E(-t / .15)) + n(w(), 1) * E(-t / .012) * .5; }),
  conga: () => drumHit(.34, .9, 47, (w) => { const a = tone(330, 292, .015), b = tone(640, 590, .01), n = svf(1800, 1); return (t) => a(t) * E(-t / .085) + b(t) * E(-t / .03) * .3 + n(w(), 1) * E(-t / .006) * .7; }),
  slapc: () => drumHit(.16, .9, 53, (w) => { const a = tone(520, 430, .01), n = svf(2300, 1.6); return (t) => a(t) * E(-t / .025) * .6 + n(w(), 1) * E(-t / .022) * 1.4; }),
  bell: () => drumHit(.32, .8, 59, () => { let p = 0, q = 0; const n = svf(1500, 1.2); return (t) => { p = (p + 562 / SR) % 1; q = (q + 845 / SR) % 1; return n((p < .5 ? 1 : -1) + (q < .5 ? 1 : -1), 1) * (E(-t / .012) * .7 + E(-t / .075) * .5); }; }),
  timb: () => drumHit(.4, .9, 61, (w) => { const a = tone(430, 395, .01), b = tone(690, 655, .01), n = svf(4200, .8); return (t) => a(t) * E(-t / .1) + b(t) * E(-t / .07) * .55 + n(w(), 1) * E(-t / .03) * .7; }),
  guiro: () => drumHit(.2, .8, 67, (w) => { const n = svf(3900, 2.4); return (t) => n(w(), 1) * E(-((t * 105) % 1) / .22) * Math.min(1, t / .015) * (t < .15 ? 1 : E(-(t - .15) / .012)); }),
  guiroS: () => drumHit(.08, .8, 71, (w) => { const n = svf(4400, 2.4); return (t) => n(w(), 1) * E(-((t * 125) % 1) / .22) * E(-t / .028); }),
  block: () => drumHit(.1, .85, 73, () => { const a = tone(1020, 960, .004), b = tone(1660, 1560, .004); return (t) => a(t) * E(-t / .018) + b(t) * E(-t / .009) * .4; }),
  boom: () => drumHit(1.5, .95, 79, (w) => { const a = tone(140, 34, .12), n = svf(420, .7); return (t) => Math.tanh(2.2 * a(t) * E(-t / .42)) + n(w(), 0) * E(-t / .1) * 1.2; }),
  zap: () => drumHit(.22, .8, 83, () => { const a = tone(2600, 160, .03); return (t) => Math.tanh(1.6 * a(t)) * E(-t / .05); }),
  hey: () => drumHit(.42, .9, 97, (w) => { // a small crowd shouting HEY: detuned glottal saws through vowel formants
    const v = [138, 151, 172, 196, 231, 262].map((f, i) => ({ f, p: i / 6, o: i * .004 })), a = svf(560, 5), b = svf(1900, 7), c = svf(2650, 7), h = svf(3000, .8);
    return (t) => { let x = 0; for (const q of v) if (t > q.o) { q.p = (q.p + q.f * (1 + .16 * E(-t / .03) - .25 * Math.max(0, t - .16)) / SR) % 1; x += q.p * 2 - 1; } const n = w(), e = Math.min(1, t / .012) * (t < .17 ? 1 : E(-(t - .17) / .05)); x = x * .3 + n * .12; return Math.tanh(1.5 * (a(x, 1) * 1.3 + b(x, 1) * 1.5 + c(x, 1) * .8 + x * .05)) * e + h(n, 2) * E(-t / .015) * .25; }; }),
  rattle: () => drumHit(.8, .7, 103, (w) => { const n = svf(2600, 3); return (t) => n(w(), 1) * E(-((t * 24) % 1) / .2) * E(-t / .25); }),
  cast: () => drumHit(.08, .8, 107, (w) => { const n = svf(2900, 2.2); return (t) => n(w(), 1) * (E(-t / .006) + (t > .0045 ? .6 * E(-(t - .0045) / .006) : 0)); }),
  noise: () => drumHit(2, .7, 89, (w) => () => w()),
};
const drum = (n, v, live) => { const q = REC.d[n]; if (!q) return cache['d:' + n] || (live ? (stats.late++, make('d:' + n)) : make('d:' + n)); const p = LAYERS[n]; if (!p) return q[rr++ % q.length]; let i = 0; while (i < p.length && v > p[i]) i++; return i < p.length ? q[i] : q[p.length + rr++ % (q.length - p.length)]; };
// Recorded drums and instruments: one MP3 decoded once, then cut up. LAYERS: up to which strength each softer recording is used; the rest take turns.
const REC = { d: {}, i: {} }, LAYERS = { cast: [.6], snare: [.36, .6], snareB: [.36, .8], kickA: [.7], hat: [.3], ride: [.6], conga: [.5] }; let rr = 0;
const HOLD = { trp: [.45, 1.15], sax: [.45, 1.15], tbn: [.4, .95], oca: [.45, 1.15], reed: [.45, 1.15], mut: [.45, 1.15], vln: [.5, 1.15] }; // seconds: the part that repeats under a long note
function revBuf(b, sec) { const n = Math.floor(sec * SR), o = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: SR }), x = b.getChannelData(0), y = o.getChannelData(0); for (let i = 0; i < n; i++) y[i] = x[n - 1 - i] * Math.min(1, (n - i) / 200) * Math.min(1, i / 2000); return o; }
function unpack(all) {
  const X = all.getChannelData(0), M = MAX.samples; let c = 0; while (c < SR / 4 && Math.abs(X[c]) < .3) c++; const off = c - Math.round(M.click * SR); // the click tells how much silence this decoder put in front
  const part = ([at, len]) => { const a = off + Math.round(at * SR), n = Math.round(len * SR), b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: SR }), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (X[a + i] || 0) * Math.min(1, (n - i) / 400); return b; };
  const level = (b, rms, late) => { const d = b.getChannelData(0), a = Math.floor((late ? .15 : .04) * SR), z = Math.min(d.length, a + (late ? .6 : .3) * SR); let e = 0; for (let i = a; i < z; i++) e += d[i] * d[i]; const g = rms / Math.sqrt(e / (z - a) + 1e-9); for (let i = 0; i < d.length; i++) d[i] *= g; return b; };
  const di = {}, ii = {};
  for (const k in M.d) di[k] = M.d[k].map(part);
  for (const k in M.i) ii[k] = M.i[k].map((q) => {
    const H = HOLD[k], b = level(part(q), .2, H), z = { b, f: q[2] }; if (!H) return z;
    const d = b.getChannelData(0), a = Math.floor(H[0] * SR), e = Math.floor(H[1] * SR), w = Math.floor(.16 * SR); for (let i = 0; i < w; i++) { const t = i / w; d[e - w + i] = d[e - w + i] * Math.sqrt(1 - t) + d[a - w + i] * Math.sqrt(t); }
    z.ls = a / SR; z.le = e / SR; return z;
  });
  di.snareB = di.snare.slice(0, 3); di.revc = [revBuf(di.crash[0], 1.5)]; staged = { i: ii, d: di };
}
// The recordings may arrive after this file: in the built page they are a second script after the game, so the title draws first (MAX-131).
// Until they are decoded the synthesised instruments play; a playing song switches to the band on its next bar line (commit, called by Player.next).
let staged = null, arrived;
const ready = new Promise((ok) => { arrived = ok; });
function decode() { try {
  if (!MAX.samples || typeof OfflineAudioContext === 'undefined') return Promise.resolve(false);
  const s = atob(MAX.samples.mp3), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); MAX.samples.mp3 = '';
  return new Promise((ok, no) => { const p = new OfflineAudioContext(1, 1, SR).decodeAudioData(u.buffer, ok, no); if (p && p.then) p.then(ok, no); }).then((b) => { unpack(b); return true; }).catch((e) => { console.info('music: recorded instruments unavailable, synthesising', e); return false; });
} catch (e) { return Promise.resolve(false); } }
if (MAX.samples || typeof document === 'undefined' || document.readyState === 'complete') arrived(decode());
else { // catch the moment samples.js assigns MAX.samples; a page that never sends them (tools/sheet.html, Node tests) gives up at load
  let got = false; Object.defineProperty(MAX, 'samples', { configurable: true, enumerable: true, get: () => undefined, set(v) { got = true; Object.defineProperty(MAX, 'samples', { value: v, writable: true, configurable: true, enumerable: true }); setTimeout(() => arrived(decode())); } }); // samples.js adds the MP3 text after the index: decode once it has finished
  addEventListener('load', () => { if (!got) arrived(false); });
}
ready.then(() => { if (!eng || !eng.players.some((p) => p.alive)) commit(); });
/** The band takes over from the synthesisers. Called on a bar line, or at once when nothing is playing. */
function commit(at) {
  if (!staged) return; REC.i = staged.i; REC.d = staged.d; staged = null; stats.bandAt = at == null ? null : +at.toFixed(3); replan();
  if (eng) eng.mix.gain.setValueAtTime(.74, at == null ? 0 : at); // the stand-ins played quieter to match the band
}
const STANDIN = .56; // the synthesised stand-ins measure 2.2 LU louder than the band in the title song; the bus compressor takes back about half of a trim (tools/audio-slow-start.mjs)

// Detuned ensembles as seamless 2 s loops: one source node gives a full stereo stack.
function ens(m, spec, det, wide) {
  const T = 2, n = T * SR, k0 = Math.round(hz(m) * T), L = 2048, tab = new Float32Array(L + 1), f = k0 / T;
  const H = Math.min(160, Math.floor(11500 / f)), r = rng(91 + m);
  for (let h = 1; h <= H; h++) { const a = spec(h, h * f) * (h > H * .8 ? (H - h + 1) / (H * .2 + 1) : 1); if (a) for (let i = 0; i <= L; i++) tab[i] += a * Math.sin(TAU * h * i / L); }
  const vs = det.map((c, i) => ({ k: k0 + Math.round(k0 * (Math.pow(2, c / 1200) - 1)), p: i ? r() : 0, pan: det.length > 1 ? (i / (det.length - 1) * 2 - 1) * (i % 2 ? -1 : 1) * wide : 0 }));
  const b = buf(T, wide ? 2 : 1, (d, N, ch) => {
    for (const v of vs) { const g = wide ? Math.sqrt((1 + (ch ? v.pan : -v.pan)) / 2) : 1; let p = v.p * L; const inc = v.k * L / n; for (let i = 0; i < n; i++) { const j = p | 0; d[i] += g * (tab[j] + (tab[j + 1] - tab[j]) * (p - j)); p += inc; if (p >= L) p -= L; } }
  });
  let e = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) e += d[i] * d[i]; }
  const g = .22 / Math.sqrt(e / n / b.numberOfChannels); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= g; }
  return { b, f, lp: 1 };
}
function ks(m, o) { // Karplus-Strong pluck; integer period, tuning fixed by playback rate
  const P = Math.round(SR / hz(m) - .5), n = Math.ceil(o.len * SR), r = rng(7 + m), x = new Float32Array(n), ex = new Float32Array(P), lp = svf(o.bright, .7);
  for (let i = 0; i < P * 2; i++) { const v = lp(r() * 2 - 1, 0); if (i >= P) ex[i - P] = v; }
  const pk = Math.max(1, Math.floor(P * o.pick)); let mean = 0; for (let i = 0; i < P; i++) mean += ex[i] / P;
  for (let i = 0; i < P; i++) x[i] = (ex[i] - mean) - .9 * (ex[(i + P - pk) % P] - mean);
  const g = Math.pow(.001, 1 / (o.t60 * SR / P)), s = o.damp;
  for (let i = P; i < n; i++) x[i] = g * ((1 - s) * x[i - P] + s * (i > P ? x[i - P - 1] : 0));
  const f = SR / (P + s), body = o.body ? svf(o.body, 1.5) : null, th = o.thump ? tone(o.thump * 1.6, o.thump, .01) : null;
  const dub = o.dub || 0, b = finish(buf(o.len, dub ? 2 : 1, (d, N, c) => {
    const ra = dub ? 1 + (c ? dub : -dub) : 1, off = c ? .009 * SR : 0;
    for (let i = 0; i < n; i++) { const q = (i - off) * ra, j = Math.floor(q); let y = j >= 0 && j + 1 < n ? x[j] + (x[j + 1] - x[j]) * (q - j) : 0; if (dub) y = y * .75 + x[i] * .5; if (body) y += body(y, 1) * .8; if (th) y += th(i / SR) * E(-i / SR / .03) * (o.tg || .5); d[i] = o.drive ? Math.tanh(y * o.drive) : y; }
  }), .85, .05);
  return { b, f };
}
function fm(m, len, parts) { // parts: [ratio, modRatio, index, indexTau, ampTau, gain]
  const f = hz(m);
  return { f, b: finish(buf(len, 2, (d, n, c) => { for (const [ra, mr, ix, it, at, g] of parts) { const w = TAU * f * ra * (c ? 1.0012 : .9988) / SR, wm = TAU * f * mr / SR; for (let i = 0; i < n; i++) { const t = i / SR; d[i] += g * Math.min(1, t / .0015) * E(-t / at) * Math.sin(w * i + ix * E(-t / it) * Math.sin(wm * i)); } } }), .8, .06) };
}
const formant = (list) => (h, f) => list.reduce((s, [c, w, g]) => s + g * E(-Math.pow((f - c) / w, 2)), .015) * Math.pow(h, -.25);
const saw = (h) => 1 / h;
const BANK = { // [lo, hi, step, make]
  ssaw: [42, 90, 6, (m) => ens(m, saw, [-17, -10, -5, 0, 6, 11, 18], .85)],
  brass: [42, 90, 6, (m) => ens(m, (h) => 1 / Math.pow(h, .9), [-6, 0, 5], .45)],
  reed: [48, 90, 6, (m) => ens(m, (h) => (h % 2 ? 1 : .45) / Math.pow(h, .75), [-9, 0, 11], .6)],
  organ: [42, 90, 6, (m) => ens(m, (h) => ({ 1: 1, 2: .8, 3: .6, 4: .4, 6: .22, 8: .16 })[h] || 0, [0, 4], .5)],
  vox: [52, 88, 4, (m) => ens(m, formant([[760, 190, 1], [1180, 230, .7], [2750, 380, .3], [3500, 400, .16]]), [-7, 0, 8], .4)],
  choir: [48, 84, 4, (m) => ens(m, formant([[500, 170, 1], [950, 220, .45], [2500, 400, .16]]), [-14, -6, 0, 7, 15], .9)],
  ther: [52, 90, 6, (m) => ens(m, (h) => ({ 1: 1, 2: .22, 3: .12, 4: .05, 5: .02 })[h] || 0, [0, 3], .25)],
  bassR: [26, 56, 6, (m) => ens(m, (h) => h === 1 ? 1.1 : .75 / h, [0], 0)],
  bassS: [26, 56, 6, (m) => ens(m, (h) => h === 1 ? 1.2 : 1 / Math.pow(h, .85), [0, 9], 0)],
  puls: [42, 90, 6, (m) => ens(m, (h) => Math.sin(h * Math.PI * .3) / h, [-4, 4], .6)],
  slap: [26, 56, 4, (m) => ks(m, { len: 1.3, bright: 5200, pick: .12, t60: 2.2, damp: .32, thump: 70, tg: .3, drive: 1.5 })],
  upr: [26, 56, 4, (m) => ks(m, { len: 1.1, bright: 1500, pick: .3, t60: 1.5, damp: .5, thump: 95, tg: .9, drive: 1.2 })],
  twang: [38, 92, 4, (m) => ks(m, { len: 1.8, bright: 5800, pick: .11, t60: 3, damp: .3, body: 1900, drive: 1.5 })],
  scratch: [48, 84, 4, (m) => ks(m, { len: .28, bright: 6500, pick: .1, t60: .45, damp: .42, body: 2300, drive: 1.4 })],
  mand: [52, 96, 4, (m) => BANK.mando[3](m)], vln: [52, 96, 5, (m) => ens(m, (h) => Math.pow(h, -1.1) * (h % 2 ? 1 : .7), [-12, -5, 3, 10], .7)],
  mando: [52, 96, 4, (m) => ks(m, { len: .9, bright: 8500, pick: .14, t60: 1.5, damp: .28, body: 1300, dub: .0016 })],
  koto: [48, 92, 4, (m) => ks(m, { len: 1.4, bright: 7000, pick: .06, t60: 2, damp: .25, body: 950 })],
  nylon: [40, 88, 4, (m) => ks(m, { len: 1.5, bright: 2800, pick: .25, t60: 2, damp: .45, body: 420 })],
  trp: [42, 90, 6, (m) => BANK.brass[3](m)], trps: [42, 90, 6, (m) => BANK.brass[3](m)], tbn: [42, 90, 6, (m) => BANK.brass[3](m)], sax: [48, 90, 6, (m) => BANK.reed[3](m)], piano: [40, 90, 5, (m) => BANK.ep[3](m)], sub: [26, 56, 6, (m) => ens(m, (h) => [0, 1, .28, .08][h] || 0, [0], 0)],
  oca: [52, 90, 6, (m) => BANK.ther[3](m)], mut: [48, 90, 6, (m) => BANK.brass[3](m)], mar: [48, 92, 4, (m) => fm(m, .8, [[1, 1, .3, .1, .16, 1], [3.95, 1, .1, .1, .05, .3]])], timp: [36, 60, 6, (m) => ({ f: hz(m), b: drumHit(1, .9, m, (w) => { const a = tone(hz(m) * 1.05, hz(m), .04); return (t) => a(t) * E(-t / .3) + w() * E(-t / .006) * .4; }) })],
  ep: [40, 90, 5, (m) => fm(m, 2, [[1, 1, 1.5, .5, .85, 1], [1, 14, .5, .05, .16, .35], [2, 2, .4, .3, .4, .12]])],
  bell: [54, 98, 5, (m) => fm(m, 2, [[1, 3.5, 1.9, .35, .55, 1], [2.005, 7, .7, .12, .22, .35], [1, 1, .2, .5, .9, .3]])],
};
const keyOf = (bank, midi) => { const [lo, hi, st] = BANK[bank]; return bank + clamp(lo + Math.round((midi - lo) / st) * st, lo, hi); };
const stats = { built: 0, buildMs: 0, late: 0, lateMs: 0, borrowed: 0, freed: 0 };
function make(k) { // build one synthesised sound now. Called by the idle jobs; from a playing song only when nothing near it exists yet (counted as late)
  const t = typeof performance !== 'undefined' ? performance.now() : 0, d = k.startsWith('d:') ? k.slice(2) : null;
  const v = d ? (DRUM[d] ? DRUM[d]() : DRUM.rim()) : BANK[k.replace(/\d+$/, '')][3](+k.match(/\d+$/)[0]);
  stats.built++; stats.buildMs += (typeof performance !== 'undefined' ? performance.now() : 0) - t; return cache[k] = v;
}
function sample(bank, midi, live) {
  const z = REC.i[bank]; if (z) { const f = hz(midi); let b = z[0], m = 9; for (const q of z) { const d = Math.abs(Math.log2(f / q.f)) * (f < q.f ? 1 : 1.15); if (d < m) { m = d; b = q; } } return b; }
  const k = keyOf(bank, midi); if (cache[k]) return cache[k];
  if (live) { // a song asked for a sound the plan did not foresee: borrow the nearest one of the same bank (played at another speed) and build the right one soon
    const st = BANK[bank][2]; for (let j = 1; j <= 3; j++) for (const s of [-1, 1]) { const q = cache[keyOf(bank, midi + s * j * st)]; if (q) { stats.borrowed++; soon(k); return q; } }
    const t = performance.now(), v = make(k); stats.late++; stats.lateMs += performance.now() - t; return v;
  }
  return make(k);
}
// Instrument = bank + strip (g gain, pan, rev/dly sends, hp clean-up, pump) + envelope (a,d,s,r) + filter [base, env amount, decay, Q, attack]
const INS = {
  bassR: { bank: 'bassR', g: .62, pan: 0, rev: 0, a: .004, d: .25, s: .75, r: .035, f: [260, 1500, .11, 2], pump: 1, pri: 2, hp: 30 },
  bassS: { bank: 'bassS', g: .52, pan: 0, rev: 0, a: .003, d: .16, s: .6, r: .03, f: [210, 2300, .09, 4], pump: 1, pri: 2, hp: 30 },
  slap: { bank: 'slap', loop: 0, g: 1, pan: 0, rev: .02, a: .001, d: 9, s: 1, r: .03, pump: 1, pri: 2, hp: 32 },
  upr: { bank: 'upr', loop: 0, g: .56, pan: 0, rev: .04, a: .001, d: 9, s: 1, r: .05, pri: 2, hp: 32 },
  ssaw: { bank: 'ssaw', g: .42, pan: 0, rev: .22, dly: .12, a: .006, d: .2, s: .75, r: .09, f: [1600, 5200, .22, .8], pump: 1, hp: 190 },
  stab: { bank: 'ssaw', g: .42, pan: .08, rev: .2, dly: .1, a: .003, d: .1, s: .35, r: .07, f: [700, 5200, .1, 1.2], pump: 1, hp: 220 },
  pad: { bank: 'ssaw', g: .2, pan: 0, rev: .4, a: .22, d: 1, s: .9, r: .35, f: [900, 900, 1.2, .6, .5], pump: 1, hp: 220 },
  brassS: { bank: 'brass', g: .5, pan: -.16, rev: .18, dly: .05, a: .014, d: .16, s: .72, r: .05, f: [900, 4600, .2, .9, .035], vib: .0035, hp: 160 },
  brass: { layers: [['brassS', .72, 0], ['trpA', .92, 0]] },
  trp: { bank: 'trp', short: 'trps', g: .52, pan: -.2, rev: .2, dly: .05, a: .012, d: .12, s: .8, r: .05, f: [1500, 6500, .3, 1.1, .02], vib: .008, hp: 220, pri: 1 },
  trp2: { bank: 'trp', short: 'trps', g: .46, pan: .26, rev: .2, dly: .05, a: .014, d: .12, s: .8, r: .05, f: [1300, 5600, .3, 1.1, .024], vib: .007, hp: 220 },
  reed: { bank: 'reed', g: .34, pan: .2, rev: .16, dly: .05, a: .022, d: .2, s: .85, r: .045, f: [2400, 1500, .2, .7], vib: .003, hp: 190 },
  organL: { bank: 'organ', g: .52, pan: .04, rev: .2, dly: .06, a: .005, d: .06, s: .9, r: .04, vib: .007, hp: 150, pri: 1 },
  organ: { bank: 'organ', g: .34, pan: -.24, rev: .14, a: .004, d: .05, s: .85, r: .03, hp: 170 },
  vox: { bank: 'vox', g: .55, pan: 0, rev: .2, dly: .16, a: .022, d: .2, s: .85, r: .06, f: [1300, 4500, .3, .7, .05], vib: .006, hp: 200, pri: 1 },
  choir: { bank: 'choir', g: .4, pan: 0, rev: .5, a: .12, d: .5, s: .9, r: .3, hp: 200, pump: 1 },
  ther: { bank: 'ther', g: .5, pan: .05, rev: .34, dly: .22, a: .05, d: .3, s: .95, r: .1, vib: .011, hp: 180, glide: .07, pri: 1 },
  puls: { bank: 'puls', g: .24, pan: .3, rev: .14, dly: .24, a: .003, d: .07, s: .28, r: .04, f: [900, 3800, .07, 2.5], pump: 1, hp: 240 },
  arp2: { bank: 'puls', g: .22, pan: -.35, rev: .2, dly: .3, a: .003, d: .06, s: .2, r: .05, f: [700, 2800, .06, 5], pump: 1, hp: 260 },
  twang: { bank: 'twang', loop: 0, g: .62, pan: .1, rev: .26, dly: .16, a: .001, d: 9, s: 1, r: .07, hp: 130, pri: 1, vib: .002 },
  chug: { bank: 'twang', loop: 0, g: .34, pan: -.36, rev: .14, a: .001, d: .12, s: .25, r: .03, hp: 190, strum: .006 },
  scratch: { bank: 'scratch', loop: 0, g: .44, pan: .42, rev: .07, a: .001, d: 9, s: 1, r: .015, hp: 340, strum: .005 },
  mando: { bank: 'mand', loop: 0, g: .36, pan: -.14, rev: .18, dly: .05, a: .001, d: 9, s: 1, r: .06, hp: 210, strum: .007, pri: 1 },
  koto: { bank: 'koto', loop: 0, g: .46, pan: .32, rev: .24, dly: .2, a: .001, d: 9, s: 1, r: .1, hp: 190 },
  nylon: { bank: 'nylon', loop: 0, g: .55, pan: .22, rev: .2, dly: .12, a: .001, d: 9, s: 1, r: .08, hp: 140, strum: .009 },
  subb: { bank: 'sub', g: .5, pan: 0, rev: 0, a: .006, d: .3, s: .7, r: .035, pump: 1, pri: 2, hp: 28 },
  slapL: { layers: [['slap', .72, 0], ['subb', .85, 0]] }, uprL: { layers: [['upr', 1.1, 0], ['subb', .6, 0]] },
  trpA: { bank: 'trp', short: 'trps', g: .5, pan: -.22, rev: .16, dly: .05, a: .003, d: .3, s: .9, r: .05, f: [2600, 8500, .5, .6], vib: .004, hp: 220, pri: 1 },
  saxA: { bank: 'sax', g: .5, pan: .2, rev: .16, dly: .05, a: .003, d: .3, s: .92, r: .05, f: [2400, 8000, .5, .6], vib: .005, hp: 120, pri: 1 },
  tbnA: { bank: 'tbn', g: .46, pan: .04, rev: .16, a: .003, d: .3, s: .9, r: .05, f: [1500, 5200, .4, .6], vib: .003, hp: 90 },
  tbnL: { bank: 'tbn', g: .62, pan: 0, rev: .18, dly: .04, a: .003, d: .3, s: .95, r: .06, f: [3800, 8000, .5, .6], vib: .006, hp: 90, pri: 1 },
  horns: { layers: [['trpA', 1.2, 0], ['saxA', .95, 0], ['tbnA', .8, -12]] }, hornsH: { layers: [['saxA', .8, 0], ['trpA', .45, 0]] },
  mutL: { bank: 'mut', g: 1, pan: .06, rev: .26, dly: .14, a: .004, d: .3, s: .9, r: .06, f: [3000, 7000, .5, .6], vib: .005, hp: 220, pri: 1 },
  mutA: { bank: 'mut', g: .5, pan: -.24, rev: .3, dly: .16, a: .004, d: .3, s: .9, r: .06, f: [3000, 7000, .5, .6], vib: .005, hp: 200, pri: 1 },
  oca: { bank: 'oca', g: .46, pan: .06, rev: .26, dly: .08, a: .012, d: .3, s: .92, r: .07, hp: 260, pri: 1 },
  mar: { bank: 'mar', loop: 0, g: .4, pan: .3, rev: .2, a: .001, d: 9, s: 1, r: .12, hp: 150 },
  acc: { bank: 'reed', g: .46, pan: -.08, rev: .15, dly: .04, a: .008, d: .2, s: .9, r: .035, f: [3000, 4600, .4, .6], hp: 170, pri: 1 },
  accL: { bank: 'reed', g: .76, pan: .04, rev: .16, dly: .05, a: .006, d: .2, s: .92, r: .035, f: [3000, 4600, .4, .6], hp: 170, pri: 1 },
  timp: { bank: 'timp', loop: 0, g: .6, pan: .12, rev: .24, a: .001, d: 9, s: 1, r: .2, hp: 50 },
  growl: { layers: [['tbnA', 1.1, 0], ['gtrL', .8, 0]] }, gtrL: { bank: 'twang', loop: 0, g: .5, pan: .2, rev: .14, a: .001, d: 9, s: 1, r: .05, hp: 80 },
  pianoM: { bank: 'piano', loop: 0, g: .46, pan: -.08, rev: .14, dly: .04, a: .001, d: 9, s: 1, r: .07, hp: 120, pri: 1 }, pianoL: { layers: [['pianoM', 1, 0], ['pianoM', .6, 12]] },
  piano: { bank: 'piano', loop: 0, g: .5, pan: -.2, rev: .12, a: .001, d: 9, s: 1, r: .09, hp: 110, strum: .003 },
  gtr: { bank: 'twang', loop: 0, g: .42, pan: -.34, rev: .12, a: .001, d: .35, s: .5, r: .04, hp: 180, strum: .006 },
  ep: { bank: 'ep', loop: 0, g: .36, pan: -.18, rev: .2, dly: .06, a: .001, d: 9, s: 1, r: .09, hp: 170, pump: 1 },
  vln: { bank: 'vln', g: .82, pan: .12, rev: .32, dly: .1, a: .035, d: .4, s: .95, r: .16, hp: 230, pri: 1 }, vlnS: { bank: 'vln', g: 1.4, pan: -.2, rev: .26, dly: .08, a: .008, d: .09, s: .35, r: .06, hp: 260 },
  bell: { bank: 'bell', loop: 0, g: .34, pan: .18, rev: .34, dly: .24, a: .001, d: 9, s: 1, r: .16, hp: 320 },
};
const KIT = { // drum strips
  kick: [.76, 0, 0], kickE: [.68, 0, 0], kickA: [.8, 0, .02], snare: [.86, .02, .13], snareG: [.6, 0, .24], snareB: [.84, .04, .12], clap: [.5, -.06, .18],
  hat: [.7, .26, .03], hat2: [.6, .26, .03], ohat: [.4, .26, .04], ride: [.62, .34, .08], crash: [.36, -.22, .14], shaker: [.42, -.36, .03], tamb: [.3, .4, .08],
  rim: [.42, -.2, .14], tom: [.6, -.12, .13], conga: [.48, -.34, .1], slapc: [.42, -.3, .12], bell: [.26, .3, .08], timb: [.4, .34, .14], guiro: [.3, .42, .05],
  snap: [.5, .16, .22], revc: [.26, 0, .12], cast: [.36, .3, .1],
  guiroS: [.28, .42, .05], block: [.32, -.4, .16], hey: [.62, 0, .22], rattle: [.3, .34, .2], boom: [.8, 0, .16], zap: [.24, -.3, .25],
};

/* ───────────────────────── 2. Notation and harmony ─────────────────────────
 Pitched strings: bars split by |, tokens "<ticks><what><marks>". what = note name (f#5), "." rest, "x" chord hit, or chord-relative:
 r root, o octave, f fifth, q fifth below, t third, s seventh, w sixth, n approach to the next root. Marks: ! accent, ~ slide from the last note, * tremolo picking, ^ scoop up into the note, & hammer on from a step below, _ fall off at the end.
 Drum strings: one character per tick, X x o - falling velocity. */
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const pcOf = (s) => (PC[s[0].toLowerCase()] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus4: [0, 5, 7], '7s4': [0, 5, 7, 10], dim: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], add9: [0, 4, 7, 14], '7b9': [0, 4, 7, 10, 13] };
const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], hm: [0, 2, 3, 5, 7, 8, 11] };
const MOTIF = [0, 2, 4, 5, 4, 7]; // the MAX motif as scale steps: do mi sol la sol DO
const memo = {};
function chordOf(s) {
  if (memo['c' + s]) return memo['c' + s];
  const [a, sl] = s.split('/'), m = /^([A-G][#b]?)(.*)$/.exec(a);
  if (!m || !QUAL[m[2]]) throw new Error('bad chord ' + s);
  const root = pcOf(m[1]); return memo['c' + s] = { name: s, root, bass: sl ? pcOf(sl) : root, iv: QUAL[m[2]] };
}
function parse(str, spb) { // → array of bars of {k,d,w|n,a,g,tr}
  const key = spb + str; if (memo[key]) return memo[key];
  return memo[key] = str.split('|').map((b) => {
    let k = 0; const out = [];
    for (const t of b.trim().split(/\s+/)) {
      const m = /^(\d+)?([a-g][#b]?\d|[.xrofqtswn])([!~*^_&]*)$/.exec(t); if (!m) throw new Error('bad token "' + t + '" in ' + b);
      const d = +(m[1] || 1), w = m[2];
      if (w !== '.') out.push({ k, d, w, n: /\d$/.test(w) ? pcOf(w) + 12 * (+w.slice(-1) + 1) : null, a: m[3].includes('!'), g: m[3].includes('~'), tr: m[3].includes('*'), b: /[\^_&]/.test(m[3]) ? m[3].replace(/[!~*]/g, '') : undefined });
      k += d;
    }
    if (k !== spb) throw new Error('bar has ' + k + ' ticks, wants ' + spb + ': ' + b);
    return out;
  });
}
function chordsOf(str, spb) { const key = 'h' + spb + str; return memo[key] || (memo[key] = str.split('|').map((b) => { const c = b.trim().split(/\s+/), L = spb / c.length; return c.map((s, i) => ({ k: i * L, d: L, c: chordOf(s) })); })); }
function voicing(c, center) {
  const key = 'v' + c.name + center; if (memo[key]) return memo[key];
  let iv = c.iv; if (iv.length >= 4 || c.bass !== c.root) iv = iv.filter((x, i) => i > 0 || iv.length < 4); if (iv.length > 4) iv = iv.filter((x) => x !== 7);
  const p = iv.map((x) => (c.root + x) % 12).sort((a, b) => a - b); let best = null, bs = 1e9;
  for (let i = 0; i < p.length; i++) for (let o = 1; o < 8; o++) {
    const v = []; let last = p[i] + 12 * o; v.push(last); for (let j = 1; j < p.length; j++) { let q = p[(i + j) % p.length]; while (q <= last % 12 + 12 * Math.floor(last / 12)) q += 12; last = q; v.push(q); }
    const s = Math.abs(v.reduce((a, b) => a + b, 0) / v.length - center); if (s < bs) { bs = s; best = v; }
  }
  return memo[key] = best;
}
const near = (pc, ref) => pc + 12 * Math.round((ref - pc) / 12);
const chordAt = (hb, k) => { let c = hb[0].c; for (const h of hb) if (h.k <= k) c = h.c; return c; };
const below = (n, c) => { for (let m = n - 3; m > n - 10; m--) if (c.iv.some((x) => (c.root + x) % 12 === m % 12)) return m; return n - 12; };
const third = (n, c, key, scale) => { // duet line: a diatonic third below, or the nearest chord tone when the third would fight the chord
  const has = (m) => c.iv.some((x) => (c.root + x) % 12 === m % 12); for (const m of [n - 3, n - 4]) if (SCALE[scale].includes(((m - key) % 12 + 12) % 12)) return has(m) || !has(n) ? m : below(n, c); return below(n, c); };
const base = (s) => s.replace(/\d+$/, '');
const pick = (on, sec) => on[sec] !== undefined ? on[sec] : on[base(sec)] !== undefined ? on[base(sec)] : on['*'];
const VEL = { X: 1, x: .78, o: .52, '-': .3 };

/* ───────────────────────── 3. Songs ───────────────────────── */
// feel: seconds that backbeat, bass and lead lean behind the beat. part.by: another instrument for some sections.
// part: {i:instrument | d:drum, lo:intensity it enters at, v:level, on:{section:string}, c:voicing centre, lead, harm, walk, arp}
const S = {};
const oct = (str, d) => str.replace(/([a-g][#b]?)(\d)/g, (_, n, o) => n + (+o + d)); // the same tune d octaves higher
S.title = { // the call never changes, the answer leaps higher every time: a sixth, a seventh, an octave. Somebody is turning up the heat.
  bpm: 116, key: 'G', scale: 'maj', spb: 16, swing: .16, gain: 1.3, feel: { back: .006, bass: .003, lead: .007 }, form: ['I', 'C1', 'V', 'P', 'C2', 'B', 'P2', 'C3+2'], loop: 2, max: 'C', rest: .85,
  secs: {
    I: { ch: 'G|Em7|Cmaj7|D7', stop: 1 }, C: { ch: 'G|Em7|Cmaj7|D|G|E7|Am7 D7|G' }, C3: { ch: 'G|Em7|Cmaj7|D|G|E7|Am7 D7|G A7' },
    V: { ch: 'Em7|A7|Em7|A7|Em7|A7|Em7|B7' }, P: { ch: 'Cmaj7|C#dim|D7s4|D7', stop: 1 }, B: { ch: 'Cmaj7|Bm7|Am7|G|D#maj7|F|Am7|B7' },
  },
  parts: [
    { d: 'kick', v: 1, on: { I: 'X..X..X...X.x...|X..x..x.X.......|X..X..X...X.x...|X..X..X.........', C: 'X.....x.X.x.....|X..x..x.X.......', C2: 'X...X...X...X..x|X...X...X...X...', C3: 'X...X...X...X..x|X...X.x.X...X...', V: 'X.....x...X.....|X..x......x..x..', P: 'X...X...X...X...|X...X...X...X...|X...X...X...X...|X...X...X.X.X...', B: 'X.........x.....|X.......x.......' } },
    { d: 'snare', v: 1, on: { I: 'x..x..x...x.x...|....X..-.-..X..-|x..x..x...x.x...|X..X..X.o.oxxxXX', C: '....X..-.-..X..-', V: '.......-.-.....-', P: '....X.......X...|....X.......X..o|....X...x...X.x.|X.x.X.x.xxXXX...', B: '........x......-' } },
    { d: 'rim', v: 1.4, on: { I: null, C: null, P: null, V: '....X.......X...', B: '....o.......o..o' } }, { d: 'snap', lo: .1, v: 1.5, on: { I: null, C: null, P: null, V: '....X.......X...', B: '....X.......X...' } },
    { d: 'clap', lo: .3, v: .9, on: { I: '................|....X.......X...|................|................', C1: null, C: '....X.......X...', V: null, B: null, P: '................|................|....X.......X...|X...X...X.X.X...' } },
    { d: 'hat', v: .9, on: { I: '................|x-o-x-o-x-o-x-o-|................|................', '*': 'x-o-x-o-x-o-x-o-', P: 'x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.|x-x-x-x-x-x-x-x-|x-x-x-x-x-x-x...', B: 'x...o...x...o...' } },
    { d: 'ohat', lo: .3, v: .75, on: { I: null, C1: '..............x.', C: '..X...X...X...X.', V: '................|..............x.', P: null, B: null } },
    { d: 'tamb', lo: .45, v: .85, on: { I: null, C1: null, C: '....X.......X...', V: null, B: null, P: 'x.x.x.x.x.x.x.x.' } }, { d: 'shaker', lo: .5, v: .9, on: { I: null, '*': 'o-x-o-x-o-x-o-x-' } }, { d: 'conga', lo: .6, v: .7, on: { I: null, B: null, '*': '...o..x....o..xx' } },
    { d: 'revc', v: 1, on: { '*': null, P: '................|................|................|....X...........', B: '................|................|................|....X...........|................|................|................|....X...........' } },
    { d: 'hey', lo: .4, v: .45, on: { '*': null, P: '................|................|................|............X...', C2: '................|............X...|................|............X...|................|................|................|............X...', C3: '................|............X...|................|............X...|................|............X...|................|................' } },
    { i: 'slapL', v: 1.3, on: {
      I: '3g1! 3g1! 2b1! 2. 2e2! 2d2 2b1|3e1! 3e1 2g1 2. 2b1 2d2 2b1|3c2! 3c2! 2e2! 2. 2g2! 2e2 2c2|3d2! 3d2! 2d2! 2. 2a1 2b1 2c2',
      C: '3g1! 3g1 2b1 2. 2d2 2e2 2d2|3e1! 3e1 2g1 2. 2b1 2d2 2b1|3c2! 3c2 2e2 2. 2g2 2e2 2c2|3d2! 3d2 2f#2 2. 2d2 2c2 2a1|3g1! 3g1 2b1 2. 2g1 2f#1 2f1|3e1! 3e1 2g#1 2. 2b1 2d2 2g#1|3a1! 3a1 2c2 3d2! 3d2 2f#1|3g1! 3g1! 4g1! 2d2 2e2 2f#2',
      C3: '3g1! 1g2 2g1 2b1 2. 2d2 2e2 2d2|3e1! 1e2 2e1 2g1 2. 2b1 2d2 2b1|3c2! 1g2 2c2 2e2 2. 2g2 2e2 2c2|3d2! 1a2 2d2 2f#2 2. 2d2 2c2 2a1|3g1! 1g2 2g1 2b1 2. 2g1 2f#1 2f1|3e1! 1e2 2e1 2g#1 2. 2b1 2d2 2g#1|3a1! 3a1 2c2 3d2! 3d2 2f#1|3g1! 3g1! 2g1! 2a1! 2c#2 2e2 2c#2',
      V: '2e1! 2. 1e1 1g1 2a1 1. 1b1 1d2 1. 2e2! 2.|2a1! 2. 1a1 1c#2 2e2 1. 1g2 1e2 1. 2c#2 2b1',
      P: '2c2! 2c2 2c2 2c2 2c2! 2c2 2c2 2c2|2c#2! 2c#2 2c#2 2c#2 2c#2! 2c#2 2c#2 2c#2|2d2! 2d2 2d2 2d2 2d2! 2d2 2d2 2d2|2d2! 2d2 2d2 2d2 2d2! 2d2! 4.', B: '6r 2r 4f 2. 2n' } },
    { i: 'scratch', lo: .18, v: .8, c: 67, on: { I: '16.|2. 1x 1. 2. 2x! 1. 1x 2x 2. 2x|16.|16.', C: '2. 1x 1. 2. 2x! 1. 1x 2x 2. 2x', V: '1x 1. 1x! 1x 2. 1x 1x 1. 1x! 2. 1x 1x 2x', P: '2x 2. 2x 2. 2x 2. 2x 2.|2x 2. 2x 2. 2x 2. 2x 2.|2x 2. 2x 2. 2x 2. 2x 2.|2x 2. 2x 2. 2x 6.', B: null } },
    { i: 'ep', lo: .15, v: .58, c: 60, on: { I: null, C: '6x 4x 6x', V: '3x! 5. 2x! 6.', P: '16x|16x|16x|12x 4.', B: '6x 2. 8x' } },
    { i: 'piano', lo: .3, v: .9, c: 67, on: { I: null, C1: null, C: '2. 2x! 1. 1x 2. 2. 2x! 1. 1x 2.', V: null, P: '4x! 4x 4x 4x|4x! 4x 4x 4x|4x! 4x 4x 4x|4x! 4x 2x! 2x! 4.', B: null } },
    { i: 'pad', lo: .3, v: .62, c: 62, on: { P: '16x|16x|16x|12x 4.', C1: null, C: '16x', B: '16x' } }, { i: 'choir', lo: .5, v: .22, c: 67, on: { C2: '16x', C3: '16x', B: '16x' } },
    { i: 'horns', lead: 1, lo: .12, v: 1, by: { V: 'saxA', P: 'saxA', B: 'trpA' }, on: {
      I: '3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6g5!^ 10.|3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6a5!^ 10.',
      C: '3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6g5!^ 10.|3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6a5!^ 10.|3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6b5!^ 2. 2g#5 2e5 4d5|3c5! 3e5 2a5! 3f#5! 3e5 2f#5|3g5! 3g5! 4g5!_ 6.',
      C2: '3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6g5!^ 10.|3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6a5!^ 10.|3b4! 3b4! 2d5! 2. 2e5! 2d5 2b4|6b5!^ 2. 2b5 2g#5 4e5&|3c5! 3e5 2a5! 3f#5! 3e5 2f#5|3g5! 3g5! 4b5!_ 6.',
      C3: '3b4! 3b4! 2d5!& 2. 2e5! 2d5 2b4|6g5!^ 2. 2b5 2a5 4g5|3b4! 3b4! 2d5!& 2. 2e5! 2d5 2b4|6a5!^ 2. 2b5 2a5 4f#5|3b4! 3b4! 2d5!& 2. 2e5! 2d5 2b4|6b5!^ 2. 2b5 2g#5 4e5&|3c5! 3e5 2a5! 3f#5! 3a5 2f#5|3g5! 3g5! 2g5! 2a5! 2g5 2e5 2c#5',
      V: '2. 2g4 1a4 1b4 2. 3d5! 1b4 4a4|1g4 1a4 4b4!^ 10.|2. 2g4 1a4 1b4 2. 3d5! 1e5 4d5|1b4 1a4 4c#5!^ 10.|2. 2g4 1a4 1b4 2. 3d5! 1b4 4a4|1g4 1a4 2b4 2. 2e5! 2d5 2b4 2a4 2g4|2. 2g4 1a4 1b4 2. 3d5! 1e5 4g5!&|2b4 2d#5 4f#5!^ 8.',
      P: '4e5! 2. 2d5 4e5 4g5|4e5! 2. 2d5 4e5 4a#5!|4a5! 2. 2g5 4a5 4c6!|12a5!_ 4.',
      B: '6b4 6b4 4d5|4. 4e5 4d5 4b4|12g5^ 4e5|10d5 6.|6a#4 6a#4 4d5|4. 4f5 4d5 4c5|12g5^ 4a5|8f#5 8a5' } },
    { i: 'twang', lo: .12, v: .95, on: { // the guitar answers in the gaps, differently every time
      I: '16.|8. 2e5 1g5& 1e5 2d5 2b4|16.|16.', V: null, B: null, P: null,
      C: '16.|8. 2e5 1g5& 1e5 2d5 2b4|16.|8. 2f#5 1a5& 1f#5 2e5 2d5|16.|16.|16.|10. 1b4 1d5 2e5& 2g5', C2: '16.|8. 1g5& 1e5 1d5 1e5 2g5& 2b5|16.|8. 1a5& 1f#5 1d5 1f#5 4a5^|16.|16.|16.|10. 1d5 1e5 2g5& 2b5', C3: null } },
    { i: 'saxA', lo: .45, v: 1, harm: 1, on: { C2: 1, C3: 1, P: 1 } },
    { i: 'trpA', lo: .4, v: 1.3, c: 67, on: { I: null, C: null, V: '16.|10. 1x! 1. 2x! 2.|16.|10. 1x! 1. 2x! 2.|16.|16.|16.|8. 2x 2x 4x!', B: null, P: '16.|16.|8. 4x 4x|2x! 2x! 2x! 2x! 4x! 4.' } },
    { i: 'organ', lo: .6, v: .7, c: 72, on: { C2: '16x', C3: '2. 2x 2. 2x 2. 2x 2. 2x', B: '16x' } },
    { i: 'bell', lo: .2, v: .42, on: { B: '10. 2g5 2b5 2d6|2f#6 14.|10. 2c6 2b5 2g5|8. 2d5 2g5 2b5 2d6|10. 2a#5 2d6 2g6|2f6 14.|16.|16.' } }, { i: 'puls', lo: .78, v: .7, arp: [0, 1, 2, 3, 2, 1], every: 1, c: 76, on: { C3: 1 } },
  ],
};
const STROLL = '4g5! 6e5 2. 2c5 2d5|2e5 2d5 2c5 2a4 8.|4a5! 6f5 2. 2d5 2e5|2f5 2e5 2d5 2b4 8.|4g5! 6e5 2. 2c5 2d5|2e5 2g5 4a#5!^ 8.|', HOME = '4a5! 4c6 4g#5! 4f5|4g5 4e5 4c5! 4.';
S.map = { // hands in pockets, whistling: a yoo-hoo and four steps down the stairs, then half a bar of nothing for somebody else to answer. An ocarina whistles it, a sleepy trombone walks behind, then they go together
  bpm: 92, key: 'C', scale: 'maj', spb: 16, swing: .32, gain: 1.35, tone: [1, 3.5], feel: { back: .009, bass: .003, lead: .014 }, form: ['A', 'A2', 'B', 'A3', 'C', 'A4'], loop: 0, max: 'A3', hook: 'A', rest: .74,
  secs: {
    A: { ch: 'C6|Am7|Dm7|G7|C6|C7|Fmaj7|Fm6 G7' }, A2: { ch: 'C6|Am7|Dm7|G7|C6|C7|Fmaj7 Fm6|C6 C7' }, A3: { ch: 'C6|Am7|Dm7|G7|C6|C7|Fmaj7|Fm6 G7' }, A4: { ch: 'C6|Am7|Dm7|G7|C6|C7|Fmaj7 Fm6|C6' },
    B: { ch: 'Fmaj7|G|Em7|Am7|Dm7|Fm6|Em7 A7|Dm7 G7' }, C: { ch: 'Fmaj7|Em7|Fmaj7|Em7 A7|Dm7|Em7|Fmaj7|G7s4' },
  },
  parts: [
    { d: 'kickA', v: .8, on: { '*': 'X.......x..-....|X.......x.....o.', C: 'X...............' } }, { d: 'block', v: .75, on: { '*': 'x...o...x...o...|x...o...x...o.o.', B: null, C: null } }, { d: 'rim', v: .9, on: { '*': '....o.......x...', B: '....x.......x..o', C: null } },
    { d: 'snareB', lo: .3, v: .6, on: { '*': null, A3: '....x..-....x.-.', A4: '....x..-....x.-.', B: '....o..-....o.--' } }, { d: 'shaker', lo: .15, v: 1.3, on: { '*': 'o-x-o-x-o-x-o-x-', C: 'o...x...o...x...' } }, { d: 'tamb', lo: .4, v: .7, on: { '*': null, A3: '....x.......x...', A4: '....x.......x...' } },
    { d: 'conga', lo: .55, v: .7, on: { '*': '......x.x.....xo', C: null } }, { d: 'ride', lo: .3, v: .6, on: { '*': null, C: 'o...o...o...o...' } },
    { i: 'uprL', v: 1.2, on: { '*': '4r! 4. 4f 2. 2n|4r! 2. 2r 4f 2o 2n', B: '6r! 2f 4o 2f 2n', C: '8r! 4. 4f' } },
    { i: 'nylon', lo: .1, v: 1.2, c: 62, on: { '*': '4. 3x! 1x 4. 3x! 1x|4. 3x! 1x 2. 2x 2x! 2x', B: '4x 2. 2x 2x! 2. 2x 2x', C: null } }, { i: 'ep', lo: .3, v: .5, c: 60, on: { '*': '16x', A: null } }, { i: 'pad', lo: .45, v: .5, c: 62, on: { '*': null, B: '16x', C: '16x', A4: '16x' } },
    { i: 'oca', lead: 1, lo: .12, v: 1.25, by: { A2: 'tbnL', B: 'nylon', C: 'mar' }, on: {
      A: STROLL + '4a5! 2g5 2a5 4c6 4a5|4g#5! 4f5 2g5 2f5 4d5', A2: oct(STROLL + HOME, -2),
      A3: STROLL.replace('2e5 2d5 2c5 2a4 8.', '2e5 2d5 2c5 2a4 2. 1c5 1d5 2e5 2a5&').replace('2f5 2e5 2d5 2b4 8.', '2f5 2e5 2d5 2b4 2. 1d5 1f5 2g5 2b5&').replace('4a#5!^ 8.', '4a#5!^ 2. 1g5 1a#5 4c6^') + '4a5! 2g5 2a5 4c6 4a5|4g#5! 4f5 2g5 2f5 4d5', A4: STROLL + HOME,
      B: '4c5 4e5 8a5!|4b4 4d5 8g5!|4g4 4b4 4e5 4g5|6e5! 2c5 8a4|4d5 4f5 8a5!|4c5 4f5 8g#5!|4g5 4e5 4c#5 4e5|2f5 2a5 4c6 6b5! 2g5',
      C: '2c5 2e5 2a5! 2e5 2g5 2e5 2c5 2a4|2b4 2d5 2g5! 2d5 2e5 2d5 2b4 2g4|2c5 2e5 2a5! 2e5 2c6 2a5 2g5 2e5|2d5 2g5 4b5! 2c#5 2e5 4a5!|2a4 2d5 2f5! 2d5 2a5 2f5 2d5 2a4|2b4 2e5 2g5! 2e5 2b5 2g5 2e5 2b4|2c5 2f5 2a5! 2f5 2c6 2a5 2f5 2c5|2d5 2f5 4g5! 8c6' } },
    { i: 'mar', lo: .1, v: .95, on: { A: '16.|8. 1e5 1g5 2a5! 2g5 2e5|16.|8. 1d5 1f5 2b5! 2g5 2f5|16.|8. 2a#5! 1g5 1e5 4c5|16.|12. 1g4 1b4 1d5 1f5', '*': null, A4: '16.|8. 1c5 1e5 2a5! 2e5 2c5|16.|8. 1b4 1d5 2g5! 2f5 2d5|16.|8. 2a#5! 1g5 1e5 4c5|16.|10. 2c6! 4c6!' } },
    { i: 'oca', lo: .1, v: .85, on: { '*': null, A2: '16.|8. 1c6^ 1. 1c6^ 1. 2e6! 2c6_|16.|8. 1b5^ 1. 1b5^ 1. 2d6! 2b5_|16.|10. 2a#5 4c6!_|16.|8. 2g5 2c6! 4.', B: '8. 2. 2e6! 2c6 2a5_|16.|8. 2. 2b5! 2g5 2e5_|16.|8. 2. 2f5 2a5 2d6!_|8. 2. 2f5 2g#5 2c6!_|16.|16.', C: '12. 1c6^ 1. 2e6_|16.|16.|16.|12. 1a5^ 1. 2d6_|16.|16.|16.' } },
    { i: 'tbnA', lo: .2, v: .9, on: { '*': null, A3: '8c4 8g3|8a3 8e3|8d4 8a3|8g3 8d3|8c4 8g3|8a#3 8e3|8f3 8a3|8g#3 8g3', A4: '8e4 8c4|8c4 8a3|8f4 8d4|8d4 8b3|8e4 8c4|8e4 8a#3|8a3 8g#3|8g3 4c3! 4.', B: '16a3|16g3|16g3|16a3|16f3|16f3|8g3 8g3|8f3 8f3' } },
    { i: 'nylon', lo: .25, v: .9, on: { '*': null, A3: '16.|16.|16.|16.|16.|16.|16.|12. 1g5 1f5 1d5 1b4', C: '16a3|16g3|16a3|8g3 8g3|16f3|16g3|16f3|16g3' } }, { i: 'bell', lo: .3, v: .4, on: { '*': null, C: '4e6 12.|4d6 12.|4e6 12.|4d6 4. 4c#6 4.|4a5 12.|4b5 12.|4c6 12.|4c6 4. 4d6 4.' } },
  ],
};
const DINER = '2b4! 1c#5 3e5! 2. 1c#5 3e5|6c#6!^ 6.|2a#4! 1c#5 3e5! 2. 1c#5 3e5|6b5!^ 6.|2b4! 1c#5 3e5! 2. 1c#5 3e5|6d6!^ 6.|3c#6! 2a5 1e5 3f#5 3a5|3c6! 2a5 1e5 3f#5 3a5|2b5! 1g#5 3e5 2f5! 1g#5 3b5|2a#5 1f#5 3e5 2d#5 1f#5 3a5|';
S.diner = { // swing on a ragtime circle of chords: the same call over moving ground, a band that answers, and one sad chord (bar 8) that makes the way home sweet
  bpm: 160, key: 'E', scale: 'maj', blues: 1, spb: 12, swing: 0, gain: 1.5, feel: { back: .005, bass: .002, lead: .008 }, form: ['A', 'A2', 'B', 'A3', 'S', 'A4'], loop: 0, max: 'A', hook: 'A',
  secs: { A: { ch: 'E6|C#7|F#7|B7|E6|E7|A|Am6|E6 C#7|F#7 B7|E6|B7' }, B: { ch: 'C#m|C#m|F#7|F#7|A|Am6|B7|B7' }, S: { ch: 'E7|E7|A7|A7|E7|C#7|F#7|B7' } },
  parts: [
    { d: 'kickA', v: .9, on: { '*': 'X.....x.....|X.....x.x...', A3: 'X..x..X..x..', S: 'X...........' } }, { d: 'snareB', v: 1, on: { '*': '...X.-...X.-|...X.-.-.X.o', A: '...x.-...x.-|...x.-.-.x.o', B: '...X.oX..X..|...X.oX..X.o', S: null } },
    { d: 'ride', v: .9, on: { '*': 'x..x.ox..x.o', B: null, S: null } }, { d: 'hat', lo: .2, v: .8, on: { '*': '...x.....x..' } }, { d: 'tom', v: .5, on: { A: null, B: 'x.oo.ox.oo.o', S: null } }, { d: 'snap', v: 1.4, on: { A: '...X.....X..', A2: null, A3: null, A4: null, S: '...X.....X..' } },
    { d: 'tamb', lo: .6, v: .8, on: { '*': 'o.oX.oo.oX.o', S: null } }, { d: 'clap', lo: .5, v: .8, on: { A3: '...X.....X..', A4: '...X.....X..', S: '...X.....X..' } }, { d: 'revc', lo: .3, v: 1, on: { '*': null, B: '............|............|............|............|............|............|............|.X..........' } },
    { d: 'hey', lo: .55, v: .36, on: { '*': null, A3: '............|......X.....|............|......X.....|............|......X.....|............|............|............|............|.........X..|............' } },
    { i: 'uprL', v: .88, on: {
      A: '3e2! 3g#2 3b2 2c2 1c2|3c#2! 3f2 3g#2 3g2|3f#2! 3a#2 3c#3 2c3 1c3|3b2! 3a2 3f#2 3d#2|3e2! 3g#2 3b2 3c#3|3d3! 3b2 3g#2 2e2 1g#2|3a2! 3c#3 3e3 3c#3|3c3! 3a2 3f#2 3a2|3b2! 3g#2 3c#2 3f2|3f#2! 3a#2 3b2 3d#2|3e2! 3g#2 3b2 2g#2 1e2|3b1! 3d#2 3f#2 3b2',
      B: '3r! 2r 1f 3o 2f 1r', S: '3r! 9.|3r! 9.|3r! 9.|3r! 9.|3r! 9.|3r! 9.|3r! 3t 3f 3o|3b2! 3a2 3f#2 3d#2' } },
    { i: 'chug', lo: .18, v: 1, c: 59, on: { '*': '3. 2x! 1. 3. 2x! 1x', B: '2x 1x 2x! 1x 2x 1x 2x! 1x', S: '2x! 10.' } },
    { i: 'piano', lo: .3, v: .8, c: 64, on: { A: null, '*': '2. 1x 3. 2. 1x! 3.', B: '3x! 2. 1x 3. 2. 1x', S: null } }, { i: 'organ', lo: .55, v: .7, c: 69, on: { A: null, A2: null, B: '12x', A3: '12x', A4: '12x' } },
    { i: 'twang', lead: 1, lo: .12, v: 1.15, by: { A2: 'saxA', B: 'horns', A3: 'horns', S: 'piano' }, on: {
      A: DINER + '2g#5! 1f#5 3e5! 2. 1g#5 3e5!|12.', A2: oct(DINER, -1) + '2g#4! 1f#4 3e4! 3e4!_ 3.|12.', A3: oct(DINER.replace('6d6!^ 6.', '6d6!^ 2b5 1g#5 3e5&'), -1) + '2g#4! 1f#4 3e4! 3g#4! 3b4!_|12.',
      A4: DINER.replace('6c#6!^ 6.', '6c#6!^ 2b5 1g#5 3f5&').replace('6b5!^ 6.', '6b5!^ 2a5 1f#5 3d#5&') + '2g#5! 1f#5 3e5! 3e5! 3e5!_|12.',
      B: '9g#4!^ 3e4|6c#4 6e4|9a#4!^ 3f#4|6c#4 6e4|6a4! 6c#5|6c5! 6a4|12b4!^|6a4 6f#4_',
      S: '3. 1g5 2g#5! 1b5 2e5 3c#5|2b4 1g#4 3e4! 6.|3. 1c5 2c#5! 1e5 2a5 3g5|2e5 1c#5 3a4! 6.|3. 1g5 2g#5! 1b5 2e6 3d6|2c#6! 1b5 2g#5 1f5 3c#5 3.|2a#4 1c#5 2e5 1f#5 2a#5 1c#6 3e6!|3d#6! 3b5! 2a5 1f#5 3d#5' } },
    { i: 'piano', lo: .12, v: 1, on: { // answers: piano, then trumpet, then guitar
      A: '12.|6. 2g#5 1f5 3c#5|12.|6. 2f#5 1d#5 3b4|12.|6. 2g#5 1e5 3d5|12.|12.|12.|12.|12.|2b4 1d#5 2f#5 1a5 2b5 1a5 3f#5', A4: '12.|12.|12.|12.|12.|6. 2b5 1g#5 3e5|12.|12.|12.|12.|12.|2b5! 1a5 2f#5 1d#5 2b4 1d#5 3f#5', '*': null } },
    { i: 'trpA', lo: .12, v: .95, on: { '*': null, A2: '12.|6. 2g#4 1b4 3c#5!^|12.|6. 2f#4 1a4 3b4!^|12.|6. 2g#4 1b4 3d5!^|12.|12.|12.|12.|12.|3. 3a4! 3f#4! 3d#4!_' } },
    { i: 'twang', lo: .12, v: .62, on: { '*': null, A3: '12.|6. 1g#5 1b5 1g#5 3f5|12.|6. 1f#5 1a5 1f#5 3d#5|12.|12.|12.|12.|12.|12.|12.|2b4 1b4 2d#5 1d#5 2f#5 1a5 3b5!^', B: '12e4*|12g#4*|12f#4*|12a#4*|12e4*|12f#4*|12d#4*|12f#4*' } },
    { i: 'saxA', lo: .5, v: .8, harm: 1, on: { A3: 1, A4: 1, B: 1 } }, { i: 'trpA', lo: .6, v: .8, c: 66, on: { A: null, A4: '12.|12.|12.|12.|12.|12.|12x!|12x!|6x 6x!|6x 6x!|12.|12.', S: '2x! 10.' } },
  ],
};
const RAIN = '3a4! 3g#4 2e4 8c#4|2. 2b3 2c#4 2e4 6f#4!^ 2e4|3g#4! 3e4 2c#4 8b3|2. 2a3 2b3 2c#4 8e4!^|3a4! 3g#4 2e4 8c#4|2. 2b3 2c#4 2e4 4g#4! 4b4&|3g#4! 3b4 2g#4 4a#4! 2f#4 2e4|2d4 2f#4 4a4! 8b4^';
S.neon = { // city pop on a wet street: the tune FALLS like rain, four notes down, and each time the sax climbs back up to meet the next drop. Low sax first, slap bass always, a muted trumpet across the road
  bpm: 106, key: 'F#', scale: 'min', spb: 16, swing: .1, gain: 1.2, feel: { back: .007, bass: .002, lead: .012 }, form: ['A', 'V', 'B', 'A2', 'S', 'K', 'B2'], loop: 0, max: 'B', hook: 'A',
  secs: {
    A: { ch: 'Dmaj7|E|C#m7|F#m7|Dmaj7|E7|C#m7 F#7|Bm7 E7s4' }, V: { ch: 'Bm9|E7s4|C#m7|F#7b9|Bm9|E7s4|Cmaj7|E7s4' }, B: { ch: 'Bm7|E|Amaj7|F#m7|Bm7|C#7|F#m7|Dm6 E7' },
    S: { ch: 'F#m7|F#m7|Bm7|C#7', stop: 1 }, K: { ch: 'Dmaj9|Dm6|C#m7|F#m7|Bm7|Dm6|E7s4|C#7' },
  },
  parts: [
    { d: 'kick', v: .95, on: { A: 'X.....x.X.......|X..x....X.x.....', V: 'X......x..x.....|X..x......x..x..', B: 'X...X...X...X...|X...X...X...X..x', S: 'X..X..X...X.....|X..X..X...X.....|X..X..X...X.....|X...X...X...X...', K: 'X.........x.....' } },
    { d: 'snare', v: 1, on: { A: null, A2: '....X..-.-..X..-', V: '....X..-.-..X.-.', B: '....X.......X..-', S: '................|................|................|X...X...X.X.XXXX', K: '........x.......' } },
    { d: 'snap', v: 1.5, on: { A: '....X.......X...', A2: null, V: null, B: null, S: '....X.......X...', K: '....X.......X...' } }, { d: 'rim', v: 1, on: { '*': null, A: '....x.......x..o', A2: null } },
    { d: 'clap', lo: .3, v: .8, on: { '*': null, A2: '....X.......X...', B: '....X.......X...' } },
    { d: 'hat', v: .85, on: { '*': 'x-o-x-o-x-o-x-o-', V: 'x-ox-ox-x-ox-ox-', B: 'x-.-x-.-x-.-x-.-', S: null, K: 'o...o...o...o...' } }, { d: 'ohat', lo: .25, v: .8, on: { '*': null, A2: '......x.......x.', V: '..............x.', B: '..X...X...X...X.' } },
    { d: 'shaker', lo: .45, v: .9, on: { '*': 'o-x-o-x-o-x-o-x-', S: null } }, { d: 'tamb', lo: .5, v: .8, on: { '*': null, B: '..x...x...x...x.' } }, { d: 'conga', lo: .55, v: .7, on: { '*': '...o..x....o..xx', K: null } },
    { d: 'revc', v: 1, on: { '*': null, V: '................|................|................|................|................|................|................|....X...........', S: '................|................|................|....X...........', K: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'slapL', v: 1.02, on: {
      A: '2r! 1. 1r 2o! 1. 1r 2. 1f 1s 2o! 2n|3r! 1. 1r 1o! 2. 1r 1. 1s 1f 2o! 2n', V: '3r! 1. 1r! 3. 2o! 1. 1f 2r 2n|3r! 1. 1r! 1. 1o! 1. 2s 1. 1f 2r 2n', B: '2r! 2o! 2r 2o! 2r 2o! 1r 1s 2o!|2r! 2o! 2r 2o! 2r 1o! 1o 2f 2n', K: '10r! 2. 2f 2o',
      S: '1f#2! 1f#2 1f#3! 1. 1f#2 1e3 1f#3! 1. 2c#3 1e3 1f#3! 1a3! 1f#3 1e3 1c#3|1f#2! 1f#2 1f#3! 1. 1f#2 1e3 1f#3! 1. 1a3! 1g#3 1f#3 1e3 2c#3! 2a2|1b2! 1b2 1b3! 1. 1b2 1a3 1b3! 1. 2f#3 1a3 1b3! 1d4! 1b3 1a3 1f#3|2c#3! 2c#3 2f3! 2f3 2g#3! 2g#3 1b3! 1b3 1b3! 1b3' } },
    { i: 'ep', lo: .1, v: .85, c: 64, on: { A: '3x! 3. 2x 2. 6x', V: '1. 2x! 4. 2x 1. 2x! 4.', B: '3x! 3x 2. 2x! 6x', S: null, K: '16x' } }, { i: 'pad', lo: .3, v: .6, c: 64, on: { '*': null, A2: '16x', B: '16x', K: '16x' } },
    { i: 'scratch', lo: .25, v: .8, c: 69, on: { A: null, A2: '2. 1x 1x! 2. 1x 1. 2. 1x 1x! 2. 2x!', V: '2. 1x 1x! 1. 1x 2. 1x 1x 1. 1x! 2. 2x', B: '2. 2x! 2. 2x! 2. 2x! 1x 1x 2x!', K: null, S: null } },
    { i: 'saxA', lead: 1, lo: .12, v: 1.55, by: { V: 'mutA', B: 'hornsH', K: 'saxA' }, on: {
      A: RAIN, A2: oct(RAIN, 1).replace('8c#5|2. 2b4', '4c#5 2e5 2c#5|2. 2b4').replace('8b4|2. 2a4', '4b4 2c#5 2e5|2. 2a4').replace('8e5!^|', '4e5!^ 2f#5 2g#5|'),
      V: '1d5! 1. 2d5 1. 1c#5 2b4 2d5! 6.|4. 2b4 2d5 4e5!^ 2d5 2b4|1e5! 1. 2e5 1. 1c#5 2b4 2e5! 6.|4. 2c#5 2e5 4g5!^ 2f#5 2c#5|1f#5! 1. 2f#5 1. 1e5 2d5 2f#5! 6.|4. 2d5 2e5 4a5! 2e5 2d5|6g5! 2e5 8b4|2. 2b4 2d5 2e5 8a5!^',
      B: '6b5! 2a5 4f#5 4d5|6g#5! 2f#5 4e5 4b4|2. 2e5 2a5 2b5 8c#6!^|2b5 2a5 4f#5 8a5|6b5! 2a5 4f#5 4d5|6g#5! 2f5 4c#5 4g#5|2. 2f#5 2a5 2b5 8c#6!^|2d6! 2b5 4f5 4e5! 4g#5',
      B2: '6b5! 2a5 4f#5 2d5 2f#5|6g#5! 2f#5 4e5 2b4 2d5|2. 2e5 2a5 2b5 6c#6!^ 2b5|2c#6 2b5 2a5 2f#5 8a5!|6b5! 2a5 4f#5 2d5 2f#5|6g#5! 2f5 4c#5 2g#5 2b5|2. 2f#5 2a5 2b5 8c#6!^|2d6! 2b5 4f5 4e5! 4g#5',
      S: '16.', K: '12c#5^ 4e5|8d5 8b4|12b4 4c#5|8a4^ 8.|12d5^ 4f#5|8f5! 8d5|8e5 4a5 4b5|4g#5 4f5 8c#5' } },
    { i: 'mutA', lo: .14, v: 1, on: { '*': null, A2: '16.|16.|16.|8. 1. 1e5 1a5 1b5 2c#6^ 2a5|16.|16.|16.|16.', B: '16.|16.|10. 1a5 1b5 2e5 2c#5|12. 1c#6 1a5 2f#5|16.|16.|10. 1a5 1b5 2e5 2c#5|16.' } },
    { i: 'bell', lo: .12, v: .55, on: { A: '16.|16.|8. 2b5 2g#5 2e5 2c#5|16.|16.|16.|16.|8. 2d6 2b5 2a5 2e5', K: '2. 2a5 2e6 2c#6 2f#6 2c#6 2a5 2e5|2. 2a5 2f6 2d6 2b5 2a5 2f5 2d5|2. 2g#5 2e6 2b5 2g#6 2e6 2b5 2g#5|2. 2a5 2e6 2c#6 2a5 2e5 2c#5 2a4|2. 2a5 2d6 2f#6 2a5 2d6 2f#5 2a5|2. 2b5 2f6 2d6 2b5 2a5 2f5 2d5|2. 2a5 2d6 2e6 2a6 2e6 2d6 2a5|2g#5 2b5 2c#6 2f6 8g#6', '*': null } },
    { i: 'trpA', lo: .4, v: .85, c: 68, on: { '*': null, A2: '16.|16.|16.|16.|16.|16.|16.|8. 2x! 2. 4x!', S: '3x! 13.|3x! 13.|3x! 13.|2x! 2. 2x! 2. 2x! 2. 2x! 2x!' } }, { i: 'tbnA', lo: .45, v: .7, c: 57, on: { '*': null, B: '8x 8x', S: '3x! 13.|3x! 13.|3x! 13.|16.', K: '16x' } },
    { i: 'saxA', lo: .5, v: .8, harm: 1, on: { '*': null, B: 1, A2: 1 } }, { i: 'choir', lo: .5, v: .3, c: 67, on: { '*': null, K: '16x' } },
  ],
};
const HEAT = '2f5! 2e5 2f5 4a5! 2. 2a5 2g5|2f5 2e5 4d5! 8.|2e5! 2d5 2e5 4g5! 2. 2g5 2f5|2e5 2d5 4c#5! 8.|2a#5! 2a5 2a#5 4d6! 2. 2d6 2c6|2a5 2g5 4f5! 8.|2e5! 2g5 2a#5 4a5! 2g5 2e5 2c#5|2d5! 2. 2d5! 2. 4d5! 4.';
S.inferno = { // cumbia at a street party next to a volcano-hot grill: the accordion pushes one neighbour-note figure around the chords, the brass shouts back, the güiro never stops, and for eight bars the sun comes out in F major
  bpm: 102, key: 'D', scale: 'min', spb: 16, swing: .12, gain: 1.2, feel: { back: .004, bass: .002, lead: .008 }, form: ['A', 'A2', 'B', 'C', 'A3', 'B2'], loop: 0, max: 'A3', hook: 'A',
  secs: { A: { ch: 'Dm|Dm|A7|A7|Gm|Dm|A7|Dm' }, B: { ch: 'Bb|C|F|D7|Gm|C|Bb|A7' }, C: { ch: 'Dm|C|Bb|A7|Dm|C|Bb|A7' } },
  parts: [
    { d: 'kick', v: .9, on: { '*': 'X...x...X...x...', B: 'X...X...X...X..x', C: 'X.......X.......' } }, { d: 'guiro', v: 1.2, on: { '*': 'X...X...X...X...' } }, { d: 'guiroS', v: 1.1, on: { '*': '..xx..xx..xx..xx' } },
    { d: 'snare', v: .9, on: { A: '................|............x.xx', A2: '......x.......x.|......x.....x.xx', A3: '......x.......x.|......x.....x.xx', B: '....x.......x...|....x.......x..x', C: null } }, { d: 'rim', v: 1.1, on: { '*': null, C: 'x..x..x...x.x...' } },
    { d: 'bell', lo: .12, v: 1, on: { '*': 'x...x...x...x...', B: 'x.o.x.oox.o.x.oo', C: null } }, { d: 'conga', lo: .1, v: 1, on: { '*': '......xX......xX' } }, { d: 'slapc', lo: .2, v: .9, on: { '*': '....x.......x...' } },
    { d: 'tom', lo: .35, v: .7, on: { '*': '................|................|................|..........x.xx.x' } }, { d: 'shaker', lo: .4, v: .9, on: { '*': 'x-o-x-o-x-o-x-o-' } }, { d: 'clap', lo: .4, v: .8, on: { '*': null, A3: '....X.......X...', B: '....X.......X...', C: '....X.......X...' } },
    { d: 'hey', lo: .3, v: .42, on: { '*': null, A2: '................|........X...X...|................|................|................|........X...X...|................|................', A3: '................|........X...X...|................|................|................|........X...X...|................|................', C: '................|............X...|................|............X...|................|............X...|................|............X...' } },
    { d: 'revc', v: 1, on: { '*': null, C: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'uprL', v: 1.1, on: { '*': '4r! 2t 2f 4o! 2f 2t|4r! 2t 2f 4o! 2f 2n', B: '4r! 2. 2f 4o! 2. 2f|4r! 2. 2f 4o! 2f 2n', C: '4r! 4. 4r! 2. 2n' } },
    { i: 'nylon', lo: .1, v: 1.1, c: 64, on: { '*': '2. 2x! 2. 2x! 2. 2x! 2. 2x!', C: null } }, { i: 'piano', lo: .3, v: .8, c: 68, on: { '*': null, A2: '2x 2. 1x! 1. 2x 2. 1x! 1. 2x 2x!', A3: '2x 2. 1x! 1. 2x 2. 1x! 1. 2x 2x!', B: '2x! 2x 2. 2x! 2. 2x! 2x 2.' } },
    { i: 'accL', lead: 1, lo: .12, v: 1.3, by: { A2: 'horns', B: 'hornsH', C: 'nylon' }, on: {
      A: HEAT, A3: HEAT.replace('4d5! 8.', '4d5! 2. 1d5 1e5 1f5 1g5 2a5').replace('4c#5! 8.', '4c#5! 2. 1c#5 1d5 1e5 1f5 2g5').replace('4f5! 8.', '4f5! 2. 1f5 1g5 1a5 1c6 2d6'),
      B: '6f5! 2d5 4f5 4a#5|6g5! 2e5 4g5 4c6|6a5! 2c6 4a5 4f5|2. 2d5 2f#5 2a5 8c6!^|6a#5! 2a5 4g5 4d5|6c6! 2a#5 4g5 4e5|6a#5! 2a5 4f5 4d5|4c#5 4e5 4g5! 4a5!',
      C: '1d5! 1f5 1a5 1f5 2d5 2. 1a4 1d5 2f5! 4e5&|1c5! 1e5 1g5 1e5 2c5 2. 1g4 1c5 2e5! 4d5&|1a#4! 1d5 1f5 1d5 2a#4 2. 1f4 1a#4 2d5! 4c5&|2c#5! 2e5 2g5 2e5 4a5! 4.|1d5! 1f5 1a5 1d6 2a5 2. 2f5 2a5 4d6!^|1c5! 1e5 1g5 1c6 2g5 2. 2e5 2g5 4c6!^|1a#4! 1d5 1f5 1a#5 2f5 2. 2d5 2f5 4a#5!^|2a5! 2g5 2e5 2c#5 2e5 2g5 4a5!' } },
    { i: 'horns', lo: .12, v: .8, on: { '*': null, A: '16.|8. 2a4! 2a4 4d5!_|16.|8. 2g4! 2g4 4c#5!_|16.|8. 2a4! 2c5 4d5!_|16.|2d5! 2. 2d5! 2. 4d5!_ 4.', A3: '16.|8. 2a4! 2a4 4d5!_|16.|8. 2g4! 2g4 4c#5!_|16.|8. 2a4! 2c5 4d5!_|16.|2d5! 2. 2d5! 2. 4d5!_ 4.', C: '16.|10. 2g4! 4e4!_|16.|8. 2a4! 2c#5! 4e5!^|16.|10. 2g4! 4e4!_|16.|8d5 8e5!^' } },
    { i: 'acc', lo: .12, v: 1, on: { '*': null, A2: '16.|8. 1a5! 1g5 1f5 1e5 2f5 2d5|16.|8. 1g5! 1f5 1e5 1d5 2e5 2c#5|16.|8. 1a5! 1a#5 1a5 1g5 2f5 2d5|16.|16.', B: '2. 2d5! 2. 2d5! 2. 2f5! 2. 2f5!|2. 2e5! 2. 2e5! 2. 2g5! 2. 2g5!|2. 2f5! 2. 2f5! 2. 2a5! 2. 2a5!|2. 2f#5! 2. 2f#5! 2. 2a5! 2. 2a5!|2. 2d5! 2. 2d5! 2. 2g5! 2. 2g5!|2. 2e5! 2. 2e5! 2. 2g5! 2. 2g5!|2. 2d5! 2. 2d5! 2. 2f5! 2. 2f5!|2. 2e5! 2. 2e5! 2. 2g5! 2. 2g5!' } },
    { i: 'acc', lo: .35, v: .6, c: 64, on: { '*': null, C: '16x' } }, { i: 'trpA', lo: .5, v: .8, harm: 3, on: { A2: 1, B: 1 } }, { i: 'trpA', lo: .5, v: .75, harm: 3, on: { A3: 1 } }, { i: 'tbnA', lo: .45, v: .8, c: 55, on: { '*': null, B: '6x! 2. 6x 2.' } }, { i: 'choir', lo: .55, v: .25, c: 67, on: { '*': null, B: '16x' } },
  ],
};
const LAVA = '1a4! 1b4 1c5 1b4! 1c5 1d5 1c5! 1d5 1e5 1d5! 1e5 1f5|9g#5*! 3e5|1b5! 1g#5 1e5 1d5 1b4 1g#4 1e4 1g#4 1b4 3d5|3c5! 3b4 3a4! 3.|1d5! 1e5 1f5 1e5! 1f5 1g5 6a5*!|1c6! 1a5 1e5 1c5 1a4 1e4 1a4 1c5 1e5 3a5!|1g#4! 1a4 1b4 6e5*! 1d5 1b4 1g#4|';
S.volcano = { // a tarantella that runs away: the mandolin climbs two steps up and one back until the top blows in a trembling note and lava runs down. Every section is faster than the last, the eruption stops the band dead, then everything goes off at once
  bpm: 150, key: 'A', scale: 'hm', spb: 12, swing: 0, gain: 1.62, feel: { back: .003, bass: .002, lead: .004 }, form: ['I', 'A', 'A2', 'B', 'E', 'A3', 'Z'], loop: 0, max: 'A3', hook: 'A',
  secs: { I: { ch: 'Am|Am|E7|E7', stop: 1, tempo: .93 }, A: { ch: 'Am|E7|E7|Am|Dm|Am|E7|Am' }, A2: { ch: 'Am|E7|E7|Am|Dm|Am|E7|Am', tempo: 1.04 }, B: { ch: 'Dm|Am|E7|Am|F|C|E7|E7', tempo: 1.07 },
    E: { ch: 'E7|Dm|D7|C|E7|F|E7|E7', stop: 1, tempo: 1.08 }, A3: { ch: 'Am|E7|E7|Am|Dm|Am|E7|Am', tempo: 1.12 }, Z: { ch: 'Am|Dm|E7|Am', stop: 1, tempo: 1.15 } },
  parts: [
    { d: 'kick', v: .6, on: { '*': 'X.....X.....', I: 'X...........|X...........|X.....X.....|X.....X.....', E: 'X...........', Z: 'X.....X.....|X.....X.....|X..X..X..X..|X..X..X.....' } },
    { d: 'snareB', v: .8, on: { '*': '...X.....X..', I: null, A2: '...X.o...X.o', A3: '...X.o...X.o', E: '............|............|............|............|............|............|X.xX.xX.xX.x|XxxXxxXXXXXX', Z: '...X.....X..|...X.....X..|...X.o...X.o|X..X..X.....' } },
    { d: 'cast', v: .7, on: { I: 'X.xX.xX.xX.x|X.xX.xX.xX.x|X.xX.xX.xX.x|X.xX.xxxxxxX', '*': 'X.xX.xX.xX.x', A: 'X.xX.xX.xX.x|xxxxxxxxxX.x|X.xX.xX.xX.x|X.xX.xX..X..|X.xX.xX.xX.x|X.xX.xxxxxxX|X.x...xxxxxx|X..X..X.....', E: 'x.......xxxx|x.....xxxxxx|x..xxxxxxxxx|xxxxxxxxxxxx|X.xX.xX.xX.x|X.xX.xX.xX.x|xxxxxxxxxxxx|XXXXXXXXX...' } },
    { d: 'tamb', lo: .2, v: .9, on: { '*': 'XooXooXooXoo', I: '............|............|XooXooXooXoo|XooXooXooXoo', E: null } }, { d: 'clap', lo: .45, v: .7, on: { '*': null, A2: '...X.....X..', A3: '...X.....X..', Z: '...X.....X..' } },
    { d: 'boom', v: .55, on: { '*': null, E: 'X...........|............|X...........|............|X...........|............|X...........|............' } }, { d: 'tom', lo: .3, v: .9, on: { '*': null, E: '............|............|............|............|............|............|X..X..X.xX.x|X.xX.xXxxXXX' } },
    { d: 'revc', v: 1, on: { '*': null, B: '............|............|............|............|............|............|............|.X..........' } },
    { i: 'upr', v: .8, on: { '*': '2r! 1. 2q 1. 2r! 1. 2f 1n', I: '2r! 1. 2q 1. 2r! 1. 2q 1.', E: '3e2! 9.', Z: '2r! 1. 2q 1. 2r! 1. 2f 1n|2r! 1. 2q 1. 2r! 1. 2f 1n|2r! 1. 2q 1. 2r! 1. 2f 1n|3a1! 3a1! 3a1! 3.' } },
    { i: 'reed', lo: .08, v: .75, c: 64, on: { '*': '3. 2x! 1. 3. 2x! 1.', I: '3. 2x! 1x 3. 2x! 1x', B: null, E: '3x! 9.', Z: '3. 2x! 1. 3. 2x! 1.|3. 2x! 1. 3. 2x! 1.|3. 2x! 1. 3. 2x! 1.|3x! 3x! 3x! 3.' } },
    { i: 'mando', lead: 1, lo: .12, v: 1.3, by: { B: 'accL' }, on: {
      I: '12.|12.|12.|6. 1e4 1g#4 1b4 1d5 1e5 1g#5', A: LAVA + '3a4! 3e5! 3a5! 3.', A2: LAVA + '3a4! 3e5! 1a5 1b5 1c6 3a5!',
      A3: LAVA.replace('1g#4! 1a4 1b4 6e5*!', '1g#4! 1a4 1b4 6b5*!') + '3a5! 3e5! 3a4! 3.',
      B: '2f5! 1f5 2f5! 1f5 2a5! 1g5 3f5|2e5! 1e5 2e5! 1e5 2c5! 1d5 3e5|12.|12.|2a5! 1a5 2a5! 1a5 2c6! 1b5 3a5|2g5! 1g5 2g5! 1g5 2e5! 1f5 3g5|12.|12.',
      E: '12e5*|12f5*|12f#5*|12g5*|12g#5*|12a5*|12b5*|3e6! 9.', Z: '1a5! 1g#5 1a5 1b5 1c6 1b5 1a5 1g#5 1a5 1e5 1c5 1a4|1d5! 1e5 1f5 1a5 1d6 1a5 1f5 1e5 1d5 1f5 1a5 1d6|1e6! 1d6 1b5 1g#5 1e5 1d5 1b4 1g#4 1e4 1g#4 1b4 1d5|3a5! 3a4! 3a5! 3.' } },
    { i: 'mando', lo: .12, v: 1.1, on: { '*': null, B: '12.|12.|1b4! 1c5 1d5 1c5! 1d5 1e5 6g#5*!|1a5! 1g#5 1a5 1e5 1c5 1a4 3e5! 3.|12.|12.|1e5! 1f5 1g#5 1f5! 1g#5 1a5 6b5*!|1d6! 1b5 1g#5 1e5 1d5 1b4 1g#4 1b4 1d5 3e5!' } }, // the mandolin answers the accordion's stamping with the hook's climb
    { i: 'acc', lo: .12, v: 1, on: { '*': null, A: '12.|12.|12.|9. 1e5 1d5 1c5|12.|12.|12.|9. 1e4 1g#4 1b4', A2: '12.|12.|12.|9. 1e5 1d5 1c5|12.|12.|12.|12.' } },
    { i: 'acc', lo: .4, v: .8, harm: 3, on: { '*': null, A2: 1, A3: 1, Z: 1 } }, { i: 'brass', lo: .6, v: .8, c: 65, on: { '*': null, A3: '3x! 9.|12.|12.|3x! 3x! 3x! 3.|3x! 9.|12.|12.|3x! 3x! 3x! 3.', E: '12.|12.|12.|12.|12.|12.|12.|3x! 9.' } },
    { i: 'nylon', lo: .35, v: .8, c: 62, on: { '*': '2. 1x 1x! 1. 1x 2. 1x 1x! 1. 1x', I: '12.|12.|2. 1x 1x! 1. 1x 2. 1x 1x! 1. 1x', E: null, Z: null } }, { i: 'choir', lo: .55, v: .3, c: 66, on: { '*': null, E: '12x', A3: '12x' } },
  ],
};
const LIFTOFF = '3d5! 3e5 2g5 3a5! 3b5 2d6|8c#6!^ 4. 2b5 2a5|3a5! 3f#5 2e5 3f#5! 3a5 2c#6|8b5!^ 8.|3d5! 3e5 2g5 3a5! 3b5 2d6|6e6!^ 2d6 4c#6 4a5|3b5! 3a5 2f#5 4e5! 2f#5 2a5|';
S.orbit = { // space disco: strings play short licks in the verse, the pre-chorus climbs, the band holds its breath for two beats while the strings run up, and the chorus lifts off in a pentatonic climb that hangs at the top
  bpm: 120, key: 'D', scale: 'maj', spb: 16, swing: .03, gain: 1.05, feel: { back: .004, bass: .002, lead: .008 }, form: ['I', 'V', 'P', 'C', 'B', 'P2', 'C2'], loop: 1, max: 'C', hook: 'C',
  secs: { I: { ch: 'Bm7|Bm7|Gmaj7|F#7', stop: 1 }, V: { ch: 'Bm7|Bm7|Gmaj7|Gmaj7|Em7|Em7|F#7s4|F#7' }, P: { ch: 'Em7|F#m7|Gmaj7|A7', stop: 1 }, C: { ch: 'G|A|F#m7|Bm7|G|A|Bm7 A/C#|D' }, B: { ch: 'Gmaj7|F#m7|Em7|Dmaj7|Gmaj7|F#m7|Em7|A7s4', stop: 1 } },
  parts: [
    { d: 'kick', v: 1, on: { '*': 'X...X...X...X...', I: '................|................|X...X...X...X...|X...X...X...X...', P: 'X...X...X...X...|X...X...X...X...|X...X...X...X...|X...X...........', B: 'X.........X.....' } },
    { d: 'clap', v: .9, on: { '*': '....X.......X...', I: null, P: '....X.......X...|....X.......X...|....X.......X...|....X...........', B: '........X.......', C: 'X...X...X...X...|....X.......X...' } },
    { d: 'snare', lo: .25, v: .7, on: { '*': null, P: '................|................|x.x.x.x.x.x.xxxx|XxXx............', C: '....X.......X...' } },
    { d: 'ohat', v: .9, on: { '*': '..X...X...X...X.', I: null, P: '..X...X...X...X.|..X...X...X...X.|..X...X...X...X.|..X.............', B: null } }, { d: 'hat', lo: .2, v: .8, on: { '*': 'x-o-x-o-x-o-x-o-', I: null, P: null, B: '..x...x...x...x.' } },
    { d: 'tamb', lo: .45, v: .7, on: { '*': null, C: 'x.x.x.x.x.x.x.x.', C2: 'xxxxxxxxxxxxxxxx' } }, { d: 'shaker', lo: .6, v: .8, on: { '*': 'o-x-o-x-o-x-o-x-', P: null, B: null } }, { d: 'conga', lo: .5, v: .7, on: { '*': null, V: '...o..x....o..xx', B: '...o..x....o..xx' } },
    { d: 'revc', v: 1, on: { '*': null, I: '................|................|................|....X...........', B: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'slapL', v: 1, on: { '*': '2r! 2o 2r 2o 2r 2o 2r 2o', I: '16.|16.|2r! 2o 2r 2o 2r 2o 2r 2o|2r! 2o 2r 2o 2r 2o 2r 2o', P: '2r! 2o 2r 2o 2r 2o 2r 2o|2r! 2o 2r 2o 2r 2o 2r 2o|2r! 2o 2r 2o 2r 2o 2r 2o|2r! 2o 2r 2o 8.', C: '2r! 2o 2r 2o 2r 2o 1r 1o 2n', B: '8r! 8.' } },
    { i: 'arp2', lo: .1, v: 1, arp: [0, 2, 1, 3, 2, 1, 3, 2], every: 1, c: 69, on: { '*': null, I: 1, V: 1, B: 1 } }, { i: 'pad', lo: .15, v: .9, c: 64, on: { '*': '16x', P: '16x|16x|16x|8x 8.' } },
    { i: 'ep', lo: .2, v: .7, c: 62, on: { '*': null, V: '3x! 3x 2. 2x! 6.', C: '2. 2x! 2. 2x! 2. 2x! 2. 2x!' } }, { i: 'stab', lo: .35, v: .7, c: 67, on: { '*': null, C: '2. 2x! 2. 2x 2. 2x! 2. 2x' } },
    { i: 'vln', lead: 1, lo: .12, v: 1.3, by: { V: 'vlnS' }, on: {
      I: '16b4!^|16d5|16d5|8c#5 8a#4^',
      V: '1b4! 1. 1d5 1. 1f#5! 1. 1e5 1d5 1b4! 1. 1. 1a4 2b4 2.|16.|1b4! 1. 1d5 1. 1f#5! 1. 1e5 1d5 1b4! 1. 1. 1d5 2e5 2.|16.|1e5! 1. 1g5 1. 1b5! 1. 1a5 1g5 1e5! 1. 1. 1d5 2e5 2.|16.|2b4! 2c#5 2e5 2f#5! 2b5 2a5 2f#5 2e5|4f#5! 4. 4a#5!^ 4.',
      P: '8e5! 8g5|8f#5! 8a5|8g5! 8b5|4a5!^ 4. 1a4 1b4 1c#5 1d5 1e5 1f#5 1g5 1a5', C: LIFTOFF + '4d6! 4a5 8d6!_', C2: LIFTOFF + '4d6! 4a5 4d6! 4f#6!^',
      B: '16b5^|16a5|16g5|16f#5|16d6^|16c#6|16b5|8a5 8.' } },
    { i: 'vln', lo: .4, v: .75, dbl: -12, on: { '*': null, C: 1, C2: 1, P: 1 } }, { i: 'vln', lo: .55, v: .6, harm: 3, on: { '*': null, C2: 1, B: 1 } },
    { i: 'bell', lo: .15, v: .7, on: { '*': null, V: '16.|8. 2f#6 2e6 2d6 2b5|16.|8. 2f#6 2d6 2b5 2a5|16.|8. 2g6 2e6 2d6 2b5|16.|16.', B: '2b5 2d6 2f#6 2d6 2b5 2d6 2f#6 2a6|2a5 2c#6 2f#6 2c#6 2a5 2c#6 2e6 2a6|2g5 2b5 2e6 2b5 2g5 2b5 2d6 2g6|2f#5 2a5 2d6 2a5 2f#5 2a5 2c#6 2f#6|16.|16.|16.|16.' } },
    { i: 'choir', lo: .3, v: .8, c: 69, on: { '*': null, C: '16.|16.|16.|8. 8x|16.|16.|16.|8. 8x', C2: '16x', B: '16x' } }, // the crowd answers each long note of the chorus
    { i: 'puls', lo: .7, v: .7, arp: [3, 2, 1, 0, 2, 1], every: 1, c: 80, on: { '*': null, C: 1, C2: 1 } },
  ],
};
const LAP = '3a4! 3c#5 2e5! 2f#5 2e5 4a5!'; // the MAX motif (do mi sol la sol DO) on the title's 3+3+2 call
S.results = { // a victory lap, a tone above the title: the MAX motif is the call, and every answer jumps higher (B, C sharp, then the top E sharp) before the band strolls home (MAX MODE lifts it a step, as everywhere)
  bpm: 124, key: 'A', scale: 'maj', spb: 16, swing: .14, gain: 1.22, feel: { back: .006, bass: .003, lead: .007 }, form: ['A', 'A2', 'B', 'A2'], loop: 0, max: 'A2', hook: 'A', rest: .8,
  secs: { A: { ch: 'A|E/G#|F#m7|D E7|A|C#7|D Dm6|E7 A' }, B: { ch: 'D|E|C#m7|F#m7|Bm7|E7|A|E7s4' } },
  parts: [
    { d: 'kick', v: 1, on: { '*': 'X.....x.X.x.....|X..x..x.X.......', B: 'X...X...X...X...' } }, { d: 'snare', v: 1, on: { '*': '....X..-.-..X..-', B: '....X.......X...|....X.......X...|....X.......X...|....X.......X...|....X.......X...|....X.......X...|....X.......X...|....X...X.x.XxXX' } },
    { d: 'clap', lo: .3, v: .9, on: { '*': '....X.......X...', A: null } }, { d: 'hat', v: .9, on: { '*': 'x-o-x-o-x-o-x-o-' } }, { d: 'ohat', lo: .3, v: .75, on: { '*': '..............x.', B: '..X...X...X...X.' } },
    { d: 'tamb', lo: .45, v: .85, on: { '*': '....X.......X...', B: 'x.x.x.x.x.x.x.x.' } }, { d: 'shaker', lo: .5, v: .9, on: { '*': 'o-x-o-x-o-x-o-x-' } },
    { d: 'hey', lo: .4, v: .45, on: { '*': null, A2: '................|................|................|................|................|................|................|........X...X...' } },
    { d: 'revc', v: 1, on: { '*': null, B: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'slapL', v: 1.3, on: { '*': '3r! 3r 2t 2. 2f 2o 2n', B: '2r! 2. 2r 2o 2r 2f 2o 2n' } },
    { i: 'scratch', lo: .18, v: .8, c: 67, on: { '*': '2. 1x 1. 2. 2x! 1. 1x 2x 2. 2x', B: null } },
    { i: 'ep', lo: .15, v: .58, c: 60, on: { '*': '6x 4x 6x', B: '8x 8x' } }, { i: 'piano', lo: .3, v: .9, c: 67, on: { '*': '2. 2x! 1. 1x 2. 2. 2x! 1. 1x 2.', A: null } },
    { i: 'organ', lo: .55, v: .7, c: 72, on: { '*': null, A2: '16x', B: '8x 8x' } }, { i: 'choir', lo: .5, v: .22, c: 67, on: { '*': null, B: '16x' } },
    { i: 'horns', lead: 1, lo: .12, v: 1, by: { B: 'saxA' }, on: {
      A: `${LAP}|2. 2a5 2g#5 2e5 4b5!^ 4.|${LAP}|2. 2a5 2b5 2a5 4c#6!^ 4.|${LAP}|2. 2g#5 2b5 2c#6 4f6!^ 4.|4f#5! 4a5 4f5! 4d5|2e5! 2g#5 2b5 2d6 6c#6!_ 2.`,
      B: '4f#5! 4a5 6d6 2c#6|4b5! 4g#5 8e5|4e5! 4g#5 6c#6 2b5|4a5! 4c#6 8f#5|2d5 2f#5 2a5 2d6 4c#6 4a5|3b5! 3d6 2e6 2d6 2b5 4g#5|12a5! 4.|2. 2e5 2a5 2b5 8d6' } },
    { i: 'twang', lo: .12, v: .95, on: { '*': '16.|12. 2e5 2a5&|16.|12. 2f#5 2a5&|16.|12. 2f5 2g#5&|16.|16.', B: null } }, // the guitar answers the answer
    { i: 'saxA', lo: .45, v: 1, harm: 1, on: { '*': null, A2: 1 } }, { i: 'trpA', lo: .4, v: 1.2, c: 67, on: { '*': null, B: '16.|16.|16.|16.|16.|16.|8. 2x! 2x! 4x!|2x! 2. 2x! 10.' } },
    { i: 'puls', lo: .78, v: .7, arp: [0, 1, 2, 3, 2, 1], every: 1, c: 76, on: { '*': null, A2: 1 } },
  ],
};

// SAVE ME A SEAT (MAX-071): the Five Courses and Seconds, back on stage. Warm, strutting disco-soul in F with a lump in its throat; words in src/content/pantheon.js.
// The hook: "Save me a seat!" (A A C F) and "Save me a plate!" one step higher, then "I know I'm late" twice, the second time over a borrowed B flat minor.
// "One more?" rises a fifth (C G); the crowd answers with the same two notes upside down (G C). The last chorus goes up a tone.
// Each part belongs to the woman who plays it (`who`); in the concert (src/modes/concert) she is only heard once she is on stage, in the order
// drums (Hangry), bass (Umami), keys (Mise), voices (Midnight), guitar (Flambe), and Encora, the voice. Until Encora comes, somebody in the crowd whistles the tune.
// Everywhere else (jukebox, tests) the whole band plays.
const SEAT = {
  V: '2. 2a4 1a4 1a4 2c5 2a4 2d5! 4.|1c5 1c5 2a4 2c5 2d5! 2c5 2a4 4g4|2. 2a4 1a4 1c5 2d5 2f5! 2e5 4d5|1d5 1d5 2c5 2a4 2f5! 2e5 2c5 4c5',
  L: '2. 2f4 2g4 2a4 4bb4! 4.|2. 2g4 2a4 2bb4 4c5! 4.|2. 2a4 2c5 2d5 2e5! 2d5 2c5 2a4|2bb4 2a4 2g4 4c5! 6.',
  C: '2a4! 1a4 1c5 8f5!^ 4.|2bb4! 1bb4 1d5 8g5!^ 4.|2a4! 1a4 1c5 8f5! 4.|2bb4! 1bb4 1db5 8g5!_ 4.|2a5! 1g5 1f5 4e5! 2g5 1f5 1e5 4d5!|1c5 1d5 2f5 4g5! 2f5 2e5 4c5|4c5! 12g5!^|16.',
  B: '2. 1c5 1c5 2d5 2c5 8a4|2. 1c5 1c5 2d5 2c5 8d5|2. 1d5 1d5 2f5 2e5 8d5|2. 1c5 1c5 2bb4 2g4 4f4 4.',
  E: '8. 2c5 2d5 4f5!|4a5! 12g5!|16f5!|16.', '*': null,
};
S.concert = {
  bpm: 116, key: 'F', scale: 'maj', spb: 16, swing: .06, gain: 1.15, feel: { back: .006, bass: .003, lead: .008 }, form: ['I', 'V', 'L', 'C', 'B', 'X', 'C3+2', 'E+2', 'Z'], loop: 8, max: 'C', hook: 'C', rest: .8, drummer: 'hangry',
  secs: {
    I: { ch: 'F|Fmaj7', stop: 1 }, V: { ch: 'Dm7|G7|Dm7|Bbmaj7 C7' }, L: { ch: 'Bbmaj7|C/Bb|Am7 Dm7|Gm7 C7s4' }, C: { ch: 'F|Gm7|Bbmaj7|Bbm6|Am7 Dm7|Gm7 C7|C7s4|F' },
    B: { ch: 'Dm7|Bbmaj7|Gm7|C7s4', stop: 1 }, X: { ch: 'C7s4|C7s4|C7s4|C7s4|C7s4|C7', stop: 1, only: ['crowd'] }, E: { ch: 'Bbmaj7|C7s4|F|F', stop: 1 }, Z: { ch: 'F', stop: 1, only: [] },
  },
  parts: [
    // the room: a fridge hums one note, the door opens on a full chord; the crowd claps, shouts and answers
    { i: 'organ', v: .55, c: 62, on: { '*': null, I: '16f3|12f3 4.', B: '16x' } }, { i: 'pad', v: .62, c: 62, on: { '*': null, I: '16.|16x', B: '16x' } }, { i: 'bell', v: .55, on: { '*': null, I: '16.|2f5! 2a5 2c6 10e6' } },
    { d: 'clap', who: 'crowd', v: .62, on: { '*': '....X.......X...', I: null, B: null, E: null, X: '................|................|................|................|X.x.....X.x.....|X...X...X...X...' } },
    { d: 'hey', who: 'crowd', v: .5, on: { '*': null, C: '................|................|................|................|................|................|................|X.X.X.X.........', X: '................|................|................|................|X.x.....X.x.....|X...X...X...X...' } },
    { i: 'vox', who: 'crowd', v: .75, chart: 1, on: { '*': null, C: '16.|16.|16.|16.|16.|16.|16.|2g5! 2c5 2g5! 6c5! 4.', X: '16.|16.|16.|16.|2g4 2c4 4. 2g4 2c4 4.|4g4! 4c4! 4g4! 4c4!' } },
    // the tune: whistled from the crowd until Encora sings it; her strings an octave up
    { i: 'oca', lead: 1, without: 'encora', v: .85, on: SEAT }, { i: 'saxA', lead: 1, who: 'encora', v: 1.05, on: SEAT }, { i: 'vln', who: 'encora', v: .75, dbl: 12, on: { '*': null, C: 1, E: 1 } },
    // Hangry: drums
    { d: 'kick', who: 'hangry', v: 1, on: { '*': 'X...X...X...X...', B: 'X.......X.......', E: '................|................|X...............|................' } },
    { d: 'snare', who: 'hangry', v: 1, on: { '*': '....X.......X...', B: '........x.......', E: '................|x.x.x.x.xxxxXXXX|................|................' } },
    { d: 'hat', who: 'hangry', v: .85, on: { '*': 'x-x-x-x-x-x-x-x-', B: null, E: null } }, { d: 'ohat', who: 'hangry', v: .7, on: { '*': '..X...X...X...X.', V: '..x...x...x...x.', B: null, E: null } },
    { d: 'tamb', who: 'hangry', v: .7, on: { '*': null, C: '....X.......X...' } }, { d: 'crash', who: 'hangry', v: .9, on: { '*': null, E: '................|................|X...............|................' } },
    // Umami: the bass, octaves that strut
    { i: 'slapL', who: 'umami', v: 1.2, on: { '*': '2r! 2o 2r 2o 2r! 2o 2r 2o', V: '3r! 1r 2o 2. 2r 2f 2o 2t', L: '4r! 2r 2o 4r! 2f 2n', B: '12r! 4.', E: '16.|16r|16r!|16.' } },
    // Mise: keys, exactly on time
    { i: 'ep', who: 'mise', v: .6, c: 62, on: { '*': '2. 2x! 2. 2x 2. 2x! 2. 2x', L: '4x! 4x 4x 4x', B: '16x', E: '16x|16x|16x|16.' } }, { i: 'piano', who: 'mise', v: .8, c: 67, on: { '*': null, C: '3x! 3x 2x 3. 3x! 2.' } },
    // Midnight: the voices, a third under the tune, and the oohs
    { i: 'choir', who: 'midnight', v: .45, c: 65, on: { '*': null, L: '16x', C: '16x', B: '16x' } }, { i: 'vox', who: 'midnight', v: .5, harm: 3, on: { '*': null, L: 1, C: 1 } },
    // Flambe: chicken-scratch guitar, and a lick after every SEAT and PLATE
    { i: 'scratch', who: 'flambe', v: .8, c: 67, on: { '*': '1x 1. 1x! 1x 2. 1x 1x 1. 1x! 2. 1x 1x 2x', I: null, B: null, E: null } },
    { i: 'twang', who: 'flambe', v: .9, on: { '*': null, C: '12. 2c6 2a5|12. 2d6 2bb5|12. 2c6 2f5|12. 2db6 2bb5|16.|16.|16.|12. 2a5 2c6&', L: '16.|16.|16.|10. 2g5 2bb5 2c6&' } },
    // the last line: five lines of five notes, all at once, stacking into one chord; then everybody sings MORE!
    { i: 'trpA', who: 'hangry', v: .8, on: { '*': null, E: '4. 2a4 2c5 4d5! 4.|4c5 12d5!|16c5!|16.' } }, { i: 'tbnA', who: 'umami', v: .9, on: { '*': null, E: '2. 2d4 4f4! 4. 4f4|4g4 12bb4!|16f4!|16.' } },
    { i: 'pianoM', who: 'mise', v: .8, c: 65, on: { '*': null, E: '2d5! 2d5 2d5 2. 4bb4! 4.|4. 12g4!|16x|16.' } }, { i: 'vox', who: 'midnight', v: .8, on: { '*': null, E: '8. 4bb4 4c5|2d5 2c5 12f5!|16a4!|16.' } },
    { i: 'gtrL', who: 'flambe', v: .8, on: { '*': null, E: '1f5! 1g5 1a5 1bb5 12c6*|16c6*|16f5!*|16.' } },
  ],
};

const WORLDS = ['diner', 'neon', 'inferno', 'volcano', 'orbit'];
// Bosses, written out by hand: each quotes its world's song as a battle hymn, in that world's meter and timbre.
const CHASE = '3e3! 2. 1g3 3a3! 2a#3! 1a3|3g3! 2. 1e3 6.|3e3! 2. 1g3 3a3! 2a#3! 1a3|3g3! 2. 1a3 3a#3! 3b3!|3a3! 2. 1c4 3d4! 2d#4! 1d4|3c4! 2. 1a3 6.|3c4! 2. 1e4 3g4! 2a#4! 1g4|3b3! 3d#4! 3f#4! 3a4!_';
const BOSS = {
  diner: { // big band car chase. The happy call of the diner song stays note for note in minor, and its sweet answer turns into a wrong, grinning blue note
    bpm: 184, key: 'E', scale: 'min', blue5: 1, blues: 1, spb: 12, swing: 0, gain: 1.22, feel: { back: .004, bass: .002, lead: .005 }, form: ['R', 'H', 'V', 'R2', 'H2', 'K', 'H3+1'], loop: 0, max: 'H2', hook: 'H',
    secs: { R: { ch: 'Em|Em|Em|Em|Am|Am|C7|B7' }, H: { ch: 'Em|C7|F#m7b5|B7|Em|E7|Am|F7|Em C7|F#m7b5 B7|Em|B7' }, V: { ch: 'Em|Em|Am|Am|Em|Em|F7|B7' }, K: { ch: 'Em|Em|C7|C7|F#m7b5|F#m7b5|B7|B7', stop: 1 } },
    parts: [
      { d: 'kickA', v: .95, on: { '*': 'X..x..X..x.x', V: 'X...........|X.....x.x...', K: 'X.....X.....' } }, { d: 'snareB', v: 1, on: { '*': '...X.-...X.o|...X.o...X.-', V: '...X.....X..', K: '............|............|............|............|x..x..x..x..|x..x..x..x..|xoxxoxxoxxox|xxxxxxXXXXXX' } },
      { d: 'tom', v: .55, on: { R: 'X.xo.xX.xo.x', H: null, V: null, K: 'X.xo.xX.xo.x' } }, { d: 'ride', v: .9, on: { '*': null, H: 'x..x.ox..x.o' } }, { d: 'hat', lo: .2, v: .8, on: { '*': '...x.....x..' } }, { d: 'snap', v: 1.5, on: { '*': null, V: '...X.....X..' } },
      { d: 'tamb', lo: .5, v: .8, on: { '*': 'o.oX.oo.oX.o', V: null, K: null } }, { d: 'clap', lo: .45, v: .8, on: { '*': null, H2: '...X.....X..', H3: '...X.....X..' } }, { d: 'rattle', lo: .2, v: 1, on: { '*': null, R: '............|......X.....|............|............|............|......X.....|............|............', V: '............|............|............|......X.....|............|............|............|............' } },
      { d: 'revc', v: 1, on: { '*': null, K: '............|............|............|............|............|............|............|.X..........' } }, { d: 'hey', lo: .5, v: .42, on: { '*': null, H2: '............|......X.....|............|......X.....|............|......X.....|............|............|............|............|............|............', H3: '............|......X.....|............|......X.....|............|......X.....|............|............|............|............|............|............' } },
      { i: 'uprL', v: .95, on: { '*': '3r! 3t 3f 3w|3o! 3w 3f 3n', R: '3r! 2. 1r 3o! 2f 1r', V: '3r! 9.|3r! 2. 1r 3f! 3n', K: '2r! 1r 2r 1r 2r! 1r 2r 1r' } },
      { i: 'timp', lo: .1, v: .95, on: { '*': null, R: '3e3! 9.|9. 3b2!|3e3! 9.|6. 3b2! 3b2!|12.|12.|12.|3b2! 3b2! 3b2! 3b2!', K: '3e3! 3. 3b2! 3.|3e3! 3. 3b2! 3.|3e3! 3. 3e3! 3.|3e3! 3. 3e3! 3.|3e3! 3. 3e3! 3.|3e3! 3. 3e3! 3.|12b2*|12b2*' } },
      { i: 'chug', lo: .18, v: 1, c: 59, on: { '*': '3. 2x! 1. 3. 2x! 1x', V: null, K: null } }, { i: 'piano', lo: .3, v: .8, c: 64, on: { '*': null, H: '2. 1x 3. 2. 1x! 3.', V: '3x! 9.' } }, { i: 'organ', lo: .45, v: .7, c: 67, on: { '*': null, H2: '12x', H3: '12x', K: '12x' } },
      { i: 'growl', lead: 1, lo: .12, v: 1.25, by: { H: 'horns', V: 'saxA', K: 'horns' }, on: {
        R: CHASE, H: '2b4! 1c5 3e5! 2. 1c5 3e5|6a#5!^ 6.|2a4! 1c5 3e5! 2. 1c5 3e5|6b5!^ 6.|2b4! 1c5 3e5! 2. 1c5 3e5|6d6!^ 6.|3c6! 2a5 1e5 3f#5 3a5|3c6! 2a5 1f5 3d#5 3a5|2b5! 1g5 3e5 2a#5! 1g5 3e5|2a5 1f#5 3e5 2d#5 1f#5 3a5|2g5! 1f#5 3e5! 2. 1g5 3e5!|3b5! 3a5! 3f#5! 3d#5!_',
        V: '3. 1b4 2d5! 1e5 2g5 3a#5!^|2a5 1g5 3e5! 6.|3. 1e5 2g5! 1a5 2c6 3d#6!^|2d6 1c6 3a5! 6.|3. 1b4 2d5! 1e5 2g5 3a#5!^|2a5 1g5 2e5 1d5 2b4 1d5 3e5!|2f5! 1a5 3c6! 2d#6! 1c6 3a5|2b5! 1a5 2f#5 1d#5 3b4!_ 3.',
        K: '4b4! 2c5 6e5!|4. 2c5 6e5!|12a#5!^|12.|4a4! 2c5 6e5!|4. 2c5 6e5!|12b5!^|3b4! 3d#5! 3f#5! 3a5!' } },
      { i: 'trpA', lo: .12, v: 1, on: { '*': null, R: '12.|6. 3a#5!^ 3g5!_|12.|12.|12.|6. 3d#6!^ 3c6!_|12.|12.', H: '12.|6. 2e5 1g5 3a#5!_|12.|6. 2d#5 1f#5 3a5!_|12.|6. 2e5 1g#5 3b5!_|12.|12.|12.|12.|12.|12.' } },
      { i: 'twang', lo: .2, v: .58, on: { '*': null, H: '12e4*|12g4*|12e4*|12d#4*|12e4*|12g#4*|12a4*|12a4*|6e4* 6g4*|6e4* 6d#4*|12e4*|12d#4*', K: '12e4*|12e4*|12g4*|12a#4*|12a4*|12c5*|12b4*|3b4* 3d#5* 3f#5* 3a5*' } },
      { i: 'trpA', lo: .5, v: .8, c: 70, on: { '*': null, R2: '3x! 9.|12.|3x! 9.|12.|3x! 9.|12.|3x! 3. 3x! 3.|3x! 3x! 3x! 3x!', V: '3x! 9.|12.|3x! 9.|12.|3x! 9.|12.|3x! 3. 3x! 3.|3x! 9.' } }, { i: 'hornsH', lo: .4, v: .95, on: { '*': null, R2: oct(CHASE, 1) } },
      { i: 'saxA', lo: .5, v: .8, harm: 1, on: { '*': null, H2: 1, H3: 1, K: 1 } }, { i: 'choir', lo: .4, v: .32, c: 64, on: { '*': null, R: '12x', K: '12x', H3: '12x' } },
    ],
  },
};
const STALK = '2f4! 1. 1f4 2ab4! 2f4 1. 1c5! 2b4 2bb4 2ab4|2f4! 1. 1f4 2eb4! 2f4 6. 2c4|2f4! 1. 1f4 2ab4! 2f4 1. 1c5! 2db5 2c5 2ab4|2e4! 1. 1e4 2g4! 2bb4 2. 2c5!^ 4.|2f4! 1. 1f4 2ab4! 2f4 1. 1c5! 2b4 2bb4 2ab4|2f4! 1. 1f4 2eb4! 2f4 6. 2c4|2f4! 1. 1f4 2gb4! 2bb4 1. 1db5! 2f5 2db5 2bb4|2e4! 2g4 2bb4 2c5 2e5! 2g5 4bb5!_';
const DROPS = '3ab5! 3g5 2eb5 8c5_|16.|3g5! 3eb5 2c5 8bb4_|16.|3ab5! 3g5 2eb5 4c5 2. 1eb5 1f5|2. 1f5 1gb5 4g5!^ 2f5 2eb5 4db5|3c5! 3eb5 2g5 4a5! 2c6 2a5|';
BOSS.neon = { // film noir on a wet street: a muted trumpet slinks the rain tune a semitone lower, every falling phrase stops the band dead, and the band climbs back up in the gap
  bpm: 128, key: 'F', scale: 'min', spb: 16, swing: .06, gain: 1.05, feel: { back: .008, bass: .002, lead: .012 }, form: ['I', 'R', 'H', 'R2', 'H2', 'D', 'H3+3'], loop: 1, max: 'H2', hook: 'H',
  secs: { I: { ch: 'Fm|Fm|Gbmaj7|C7', stop: 1 }, R: { ch: 'Fm|Fm|Dbmaj7|C7|Fm|Fm|Gbmaj7|C7' }, H: { ch: 'Dbmaj7|Eb|Cm7|Fm7|Dbmaj7|Eb7|Cm7 F7|Bbm7 C7' }, D: { ch: 'Abmaj7 Eb/G|Cm Abmaj7|Fm7 Eb/G|Cm Abmaj7|Dbmaj7 Cm7|Bbm7 Abmaj7|Gbmaj7|C7', stop: 1 } },
  parts: [
    { d: 'kick', v: 1, on: { I: 'X...............|X...............|X...............|X.......X.X.X.X.', R: 'X..x..X...X..x..|X..x..X...X.....', H: 'X...X...X...X...', D: 'X.........x.....|X...............|X.........x.....|X...............|X.........x.....|X...............|X.......x.......|X...X...X...X.x.' } },
    { d: 'snareG', v: 1, on: { I: null, '*': '....X.......X...', H: '....X.......X..x|....X.......X...', D: '........X.......|........X.......|........X.......|........X.......|........X.......|........X.......|....x.......X...|X.x.X.x.XxXxXXXX' } },
    { d: 'rim', v: 1, on: { '*': null, I: '....x.......x..o', D: '....o..x....o...' } }, { d: 'clap', lo: .3, v: .8, on: { '*': null, H: '....X.......X...', H3: '....X..x....X...' } },
    { d: 'hat', v: .85, on: { I: '................|x-o-x-o-x-o-x-o-', '*': 'x-o-x-o-x-o-x-o-', H: 'x.x.x.x.x.x.x.x.', H3: 'xoxoxoxoxoxoxoxo', D: '..x...x...x...x.' } }, { d: 'ohat', lo: .35, v: .8, on: { '*': null, H: '..X...X...X...X.', R2: '..............X.' } },
    { d: 'shaker', lo: .55, v: .9, on: { '*': 'o-x-o-x-o-x-o-x-', I: null, D: null } }, { d: 'tom', lo: .3, v: .7, on: { '*': null, R2: '................|................|................|..........x.xx.x' } },
    { d: 'revc', v: 1, on: { '*': null, I: '................|................|................|....X...........', D: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'slapL', v: 1.05, on: { I: '2r! 2. 2r 2. 2r 2. 2r 2n', R: oct(STALK, -2), D: '6r! 2. 4f 4o', H: '2r! 1. 1r 1o! 1. 2r 1. 1r 1o! 1r 2f 2n', '*': '2r! 1. 1r 1o! 1. 2r 1. 1r 1o! 1r 2f 2n' } },
    { i: 'ep', lo: .1, v: .8, c: 63, on: { I: '16x', R: '1. 2x! 5. 2x 6.', H: '3x! 3x 2. 2x! 6x', D: '16x' } }, { i: 'pad', lo: .3, v: .6, c: 63, on: { '*': null, I: '16x', D: '16x', H2: '16x', H3: '16x' } },
    { i: 'stab', lo: .2, v: .85, c: 66, on: { '*': null, R: '16.|8. 2x! 2x! 4.|16.|12. 2x! 2x!|16.|8. 2x! 2x! 4.|16.|16.', R2: '16.|8. 2x! 2x! 4.|16.|12. 2x! 2x!|16.|8. 2x! 2x! 4.|16.|16.', H: '16.|16.|16.|16.|16.|3x! 3x 10.|3x! 3x 2x 8.|3x! 3x 2x 8.' } },
    { i: 'mutL', lead: 1, lo: .12, v: 1.4, by: { I: 'brassS', R: 'brassS' }, on: {
      I: '16.|16.|16.|10. 2c5! 2e5 2g5!', R: STALK, R2: STALK.replace('4bb5!_', '2bb5! 2c6!_'),
      H: DROPS + '2bb5! 2ab5 2f5 2db5 4c5! 4e5!^', H2: DROPS + '2bb5! 2ab5 2f5 2db5 2c5! 2e5 2g5 2bb5!_',
      D: '8ab5! 8g5|8eb5 8c5_|8ab5! 8g5|8eb5 8c5_|8f5! 8eb5|8db5 8c5|16bb4!^|8c5 8e5!^' } },
    { i: 'brassS', lo: .12, v: 1, on: { '*': null, H: '16.|2. 2bb4! 2c5 2eb5 6f5!^ 2eb5|16.|2. 2ab4! 2bb4 2c5 8eb5!^|16.|16.|16.|16.' } }, // the band answers each falling phrase by climbing back
    { i: 'saxA', lo: .5, v: .75, harm: 1, on: { '*': null, H2: 1, H3: 1 } }, { i: 'bell', lo: .2, v: .5, on: { '*': null, D: '2. 2c6 2ab5 2eb5 8.|2. 2c6 2g5 2eb5 8.|2. 2ab5 2f5 2c5 8.|2. 2g5 2eb5 2c5 8.|2. 2f5 2db5 2ab4 8.|2. 2f5 2db5 2bb4 8.|2. 2db6 2bb5 2f5 8.|2. 2c6 2bb5 2g5 2e5 2c5 2bb4 2g4' } },
    { i: 'choir', lo: .45, v: .3, c: 65, on: { '*': null, D: '16x', H3: '16x' } }, { i: 'puls', lo: .6, v: .6, arp: [0, 2, 1, 3], every: 2, c: 72, on: { '*': null, R2: 1, H3: 1 } },
  ],
};
const MONTUNO = '1c5! 1. 1g4 1c5 1. 1eb5 1. 1c5 1d5! 1. 1eb5 1. 1g5! 1. 1f5 1eb5|1d5! 1. 1c5 1d5 1. 1eb5 1. 1d5 1c5! 1. 1g4 1. 1c5! 3.|1c5! 1. 1ab4 1c5 1. 1eb5 1. 1c5 1gb5! 1. 1eb5 1. 1c5! 1. 1eb5 1gb5|1f5! 1. 1d5 1b4 1. 1ab4 1. 1b4 1d5! 1. 1f5 1. 1ab5! 1g5 1f5 1d5';
const SHOUT = '2eb5! 2d5 2eb5 4g5! 2. 2g5 2f5|2eb5 2d5 4c5! 2. 1c6! 1. 2c6! 2.|2d5! 2c5 2d5 4f5! 2. 2f5 2eb5|2d5 2c5 4b4! 2. 1b5! 1. 2b5! 2.|2ab5! 2g5 2ab5 4c6! 2. 2c6 2bb5|2g5 2f5 4eb5! 2. 1c6! 1. 2c6! 2.|2d5! 2f5 2ab5 4g5! 2f5 2d5 2b4|2c5! 2. 2c5! 2. 4c5!_ 4.';
BOSS.inferno = { // a mambo at the grill, in C minor, a step below the world: the piano montuno is the fuse, the brass shouts the world's neighbour-note tune with stabs in its rests, the timbales take a solo while a trombone growls the tune down low
  bpm: 112, key: 'C', scale: 'hm', spb: 16, swing: .04, gain: 1.55, tone: [-1, 3.5], feel: { back: .004, bass: .003, lead: .004 }, form: ['I', 'R', 'H', 'R2', 'H2', 'K', 'H3'], loop: 1, max: 'H2', hook: 'H',
  secs: { I: { ch: 'Cm|Cm|Ab7|G7b9', stop: 1 }, R: { ch: 'Cm|Cm|Ab7|G7b9|Cm|Cm|Ab7|G7b9' }, H: { ch: 'Cm|Cm|G7|G7|Fm|Cm|G7b9|Cm' }, K: { ch: 'Cm|Cm|Ab7|Ab7|Fm|Fm|G7b9|G7b9', stop: 1 } },
  parts: [
    { d: 'block', v: .9, on: { '*': 'X..X..X...X.X...', H: null, H2: null } }, { d: 'bell', lo: .1, v: 1.1, on: { '*': 'X.x.X.xxX.x.X.xx', I: '................|................|X.x.X.x.X.x.X.x.|X.x.X.x.X.x.X.xx', K: 'X.x.X.x.X.x.X.x.' } },
    { d: 'kickA', v: .9, on: { '*': 'X..x....X..x....', I: null, H: 'X..x..x.X..x..x.' } }, { d: 'conga', lo: .1, v: 1, on: { '*': '..x.o.xX..x.o.xX', I: null } }, { d: 'slapc', lo: .2, v: .8, on: { '*': '....x.......x...', I: null } },
    { d: 'timb', lo: .15, v: .9, on: { '*': '....x.......x...', I: null, R: '....x.......x...|....x.......x...|....x.......x...|....x.....x.xxXX', H: '....X.......X..x', K: 'X.xxX.x.XxX.x.xx|x.X.xxX.x.X.XxXx|X.xxX.x.XxX.x.xx|XxXxX.x.xxX.XxXx|X.xxX.x.XxX.x.xx|x.X.xxX.x.X.XxXx|X.x.X.x.XxXxXxXx|XXXXXXXXXXXXXXXX' } },
    { d: 'shaker', lo: .2, v: 1, on: { '*': 'x-o-x-o-x-o-x-o-', I: null, K: null } }, { d: 'clap', lo: .5, v: .7, on: { '*': null, H2: '....X.......X...', H3: '....X.......X...' } },
    { d: 'revc', v: 1, on: { '*': null, I: '................|................|................|....X...........', R2: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'uprL', v: 1, on: { '*': '3. 3f! 2r 3. 3o! 2n', I: null, K: '3. 3f! 2r 3. 3r! 2n' } },
    { i: 'piano', lo: .1, v: .7, c: 63, on: { '*': null, H: '1. 1x 1. 1x! 2. 1x 1. 2x 1. 1x 2. 2x!', H2: '1. 1x 1. 1x! 2. 1x 1. 2x 1. 1x 2. 2x!', K: '2x! 6. 2x! 6.' } },
    { i: 'pianoL', lead: 1, lo: .12, v: 1, by: { H: 'brass', H2: 'brass', H3: 'brass', K: 'tbnL' }, on: {
      I: MONTUNO, R: MONTUNO + '|' + MONTUNO.replace(/\|[^|]*$/, '|1f5! 1. 1d5 1b4 1. 1ab4 1. 1b4 1g4! 1. 1b4 1d5 1f5! 1ab5 1b5 1d6'), H: SHOUT, H2: SHOUT, H3: SHOUT,
      K: '2eb4! 2d4 2eb4 4g4! 6.|16.|2eb4! 2d4 2eb4 4gb4! 6.|16.|2ab4! 2g4 2ab4 4c5! 6.|16.|2b4! 2c5 2d5 4f5! 2ab5 2g5 2f5|2d5! 2b4 2g4 2f4 8d4!_' } },
    { i: 'tbnA', lo: .3, v: .8, harm: 1, on: { '*': null, H: 1, H2: 1, H3: 1 } },
    { i: 'trpA', lo: .2, v: 1, c: 69, on: { '*': null, R: '16.|10. 2x! 2x! 2.|16.|10. 1x! 1. 2x! 2.', R2: '16.|10. 2x! 2x! 2.|16.|10. 1x! 1. 2x! 2.' } },
    { i: 'saxA', lo: .3, v: .9, on: { '*': null, R2: '3c5! 3. 2g4 3bb4! 3. 2c5|3eb5! 3. 2d5 4c5! 4.|3c5! 3. 2ab4 3c5! 3. 2eb5|3d5! 3. 2b4 4g4! 4.' } }, // a counter-riff under the montuno
    { i: 'pianoM', lo: .4, v: .7, on: { '*': null, H3: oct(MONTUNO, 1).split('|').slice(0, 2).join('|') + '|16.|16.|16.|16.|16.|16.' } }, // the fuse comes back over the last shout
    { i: 'choir', lo: .5, v: .3, c: 64, on: { '*': null, K: '16x', H3: '16x' } },
  ],
};
const MAGMA = '2g3! 1g3 2bb3! 1g3 2c4! 1db4 3d4!|2f4! 1d4 2c4 1bb3 2g3! 1f3 3g3!|2eb3! 1eb3 2g3! 1eb3 2bb3! 1b3 3c4!|2d4! 1c4 2a3 1f#3 3d3! 3.|2g3! 1g3 2bb3! 1g3 2c4! 1db4 3d4!|2f4! 1d4 2c4 1bb3 2g3! 1f3 3g3!|2ab3! 1ab3 2c4! 1ab3 2eb4! 1e4 3f4!|2f#4! 1d4 2c4 1a3 2f#3! 1a3 3d4!';
const ERUPT = '1g4! 1a4 1bb4 1a4! 1bb4 1c5 1bb4! 1c5 1d5 1c5! 1d5 1eb5|9f#5!^ 3d5|1a5! 1f#5 1d5 1c5 1a4 1f#4 1d4 1f#4 1a4 3c5|3bb4! 3a4 3g4! 3.|1c5! 1d5 1eb5 1d5! 1eb5 1f5 6g5!^|1bb5! 1g5 1d5 1bb4 1g4 1d4 1g4 1bb4 1d5 3g5!|1f#4! 1g4 1a4 6d5! 1c5 1a4 1f#4|3g4! 3d5! 3g5! 3.';
BOSS.volcano = { // the mountain god in a heavy 12/8 shuffle: a riff whose middle creeps up like magma, then a rock organ plays the volcano's climb a whole step lower while the brass stamps in the rests; in the dark the world's mandolin trembles the climb alone, and the last chorus runs away like the world song
  bpm: 132, key: 'G', scale: 'hm', spb: 12, swing: 0, gain: 1.25, tone: [-1, 3], feel: { back: .008, bass: .003, lead: .006 }, form: ['R', 'H', 'R2', 'H2', 'K', 'H3'], loop: 0, max: 'H2', hook: 'H',
  secs: { R: { ch: 'Gm|Gm|Eb|D7|Gm|Gm|Ab|D7' }, H: { ch: 'Gm|D7|D7|Gm|Cm|Gm|D7|Gm' }, K: { ch: 'Eb|Eb|Cm|Cm|Ab|Ab|D7|D7', stop: 1 }, H3: { ch: 'Gm|D7|D7|Gm|Cm|Gm|D7|Gm', tempo: 1.07 } },
  parts: [
    { d: 'kick', v: .9, on: { '*': 'X.....X..x..', H: 'X..X..X..X..', K: 'X...........|............|X...........|............|X...........|............|X.....X.....|X..X..X..X..' } },
    { d: 'snare', v: 1, on: { '*': '......X.....', H: '...X.....X..', K: '............|............|............|............|............|............|......X.....|X.xX.xX.xXXX' } },
    { d: 'hat', v: .85, on: { '*': 'x.ox.ox.ox.o', K: null } }, { d: 'ride', lo: .3, v: .8, on: { '*': null, H: 'x..x..x..x..' } }, { d: 'crash', lo: .5, v: .5, on: { '*': null, R2: 'X...........|............|............|............|X...........|............|............|............' } },
    { d: 'tom', lo: .25, v: .9, on: { '*': null, R: '............|............|............|.........xxx', R2: '............|............|............|.........xxx' } }, { d: 'tamb', lo: .45, v: .8, on: { '*': null, H: 'XooXooXooXoo' } },
    { d: 'boom', v: .6, on: { '*': null, K: 'X...........|............|X...........|............|X...........|............|............|............' } },
    { d: 'revc', v: 1, on: { '*': null, H2: '............|............|............|............|............|............|............|.X..........' } },
    { i: 'slapL', v: 1, on: { '*': '2r! 1r 2r 1o 2r! 1r 2f 1n', R: oct(MAGMA, -1), R2: oct(MAGMA, -1), K: '12r!|12r|12r!|12r|12r!|12r|6r! 6r|2r! 1r 2r 1r 2r! 1r 2r 1r' } },
    { i: 'gtrL', lo: .15, v: .9, on: { '*': null, R: MAGMA, R2: MAGMA } }, { i: 'chug', lo: .2, v: 1, c: 57, on: { '*': null, H: '2x! 1x 2x 1. 2x! 1x 2x 1.' } },
    { i: 'organL', lead: 1, lo: .12, v: 1, by: { R: 'organ', K: 'mando' }, on: {
      R: oct(MAGMA, 1), R2: oct(MAGMA, 1), H: ERUPT, H2: ERUPT, H3: ERUPT.replace('3g4! 3d5! 3g5! 3.', '3g5! 3d5! 3g4! 3.'),
      K: '1g4! 1a4 1bb4 1a4! 1bb4 1c5 6eb5*|12.|1eb4! 1f4 1g4 1f4! 1g4 1ab4 6c5*|12.|1c5! 1d5 1eb5 1d5! 1eb5 1f5 6ab5*|12.|1f#4! 1g4 1a4 1c5! 1d5 1eb5 6f#5*|12f#5*' } },
    { i: 'brass', lo: .3, v: .85, c: 64, on: { '*': null, H: '12.|12.|12.|9. 3x!|12.|12.|12.|9. 3x!', H3: '12.|12.|12.|9. 3x!|12.|12.|12.|3x! 3x! 3x! 3.' } }, // the stamp in the rest
    { i: 'organ', lo: .3, v: .7, c: 60, on: { '*': null, H2: '12x', H3: '12x', K: '12x' } }, { i: 'choir', lo: .4, v: .4, c: 62, on: { '*': null, K: '12x', H3: '12x' } }, { i: 'saxA', lo: .55, v: .7, harm: 1, on: { '*': null, H2: 1, H3: 1 } },
  ],
};
const tp = (str, d) => str.replace(/([a-g][#b]?)(\d)/g, (_, n, o) => { const m = pcOf(n) + 12 * (+o + 1) + d; return ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'][m % 12] + (Math.floor(m / 12) - 1); }); // the same tune d semitones away
const BEAM = tp(LIFTOFF + '4d6! 4a5 8d6!_', -10);
BOSS.orbit = { // the mothership: a theremin-like lead sings orbit's lift-off chorus an octave down so that it lands on C sharp minor and never gets home, over a sequencer that does not stop; in the last chorus the world's violins come back above it
  bpm: 132, key: 'C#', scale: 'min', spb: 16, swing: 0, gain: 1.05, feel: { back: .004, bass: .001, lead: .01 }, form: ['I', 'R', 'H', 'R2', 'H2', 'K', 'H3'], loop: 1, max: 'H2', hook: 'H',
  secs: { I: { ch: 'C#m|C#m|A|G#7', stop: 1 }, R: { ch: 'C#m|C#m|A|B|C#m|C#m|F#m|G#7' }, H: { ch: 'A|B|G#m7|C#m|A|B|F#m7 G#7|C#m' }, K: { ch: 'A|A|F#m|F#m|D|D|G#7|G#7', stop: 1 } },
  parts: [
    { d: 'kickE', v: .85, on: { '*': 'X..x..x.X..x....', I: 'X...X...X...X...|X...X...X...X...|X..x..x.X..x....|X..x..x.X..x....', H: 'X...X...X...X...', K: 'X...............|X...............|X...............|X...............|X...............|X...............|X...X...X...X...|X.X.X.X.XXXXXXXX' } },
    { d: 'snareG', v: 1, on: { '*': '....X.......X...', I: '....o.......o...|....o.......o...|....x.......x...|....X.......X..x', K: '........X.......|........X.......|........X.......|........X.......|........X.......|........X.......|....X.......X...|X.x.X.x.XxXxXXXX' } },
    { d: 'clap', lo: .3, v: .8, on: { '*': null, H: '....X.......X...', H3: '....X..x....X..x' } }, { d: 'hat', v: .8, on: { '*': 'xoxoxoxoxoxoxoxo', I: 'x-x-x-x-x-x-x-x-|x-x-x-x-x-x-x-x-|xoxoxoxoxoxoxoxo|xoxoxoxoxoxoxoxo', K: '..x...x...x...x.' } }, { d: 'ohat', lo: .35, v: .8, on: { '*': null, H: '..X...X...X...X.' } },
    { d: 'zap', lo: .3, v: .9, on: { '*': '......x.......x.', I: '................|......x.........|................|......x.......x.', K: '................|..............x.' } }, { d: 'shaker', lo: .6, v: .8, on: { '*': 'x-x-x-x-x-x-x-x-', I: null, K: null } },
    { d: 'revc', v: 1, on: { '*': null, I: '................|................|................|....X...........', R2: '................|................|................|................|................|................|................|....X...........' } },
    { i: 'bassS', v: 1, on: { '*': '1r! 1o 1. 1r 1. 1r 1o! 1. 1f 1. 1r 1o 1. 1f 1o 1n', I: '4r! 4. 4r! 4.|4r! 4. 4r! 4.|1r! 1o 1. 1r 1. 1r 1o! 1. 1f 1. 1r 1o 1. 1f 1o 1n|1r! 1o 1. 1r 1. 1r 1o! 1. 1f 1. 1r 1o 1. 1f 1o 1n', K: '8r! 8.', H: '2r! 1o 1r 2r 1o 1r 2r! 1o 1r 2o 2n' } },
    { i: 'arp2', v: 1.1, arp: [0, 1, 2, 3, 2, 1, 0, 2], every: 1, c: 66, on: { '*': 1, K: null } }, { i: 'pad', lo: .2, v: .7, c: 62, on: { '*': '16x' } },
    { i: 'stab', lo: .25, v: .8, c: 64, on: { '*': null, R: '16.|10. 2x! 2x! 2.|16.|10. 1x! 1. 2x! 2.', R2: '16.|10. 2x! 2x! 2.|16.|10. 1x! 1. 2x! 2.', H: '2. 2x! 2. 2x 2. 2x! 2. 2x' } },
    { i: 'ther', lead: 1, lo: .12, v: .85, on: {
      I: '16.|8c#5 8g#5~|16a5~|8g#5 8c5~', R: '8c#5 8g#5~|16c#6~|8b5 8a5~|16f#5~|8c#5 8g#5~|8e6~ 8c#6~|8a5 8f#5~|8g#5 8c5~', R2: '8c#5 8g#5~|16c#6~|8b5 8a5~|16f#5~|8c#5 8g#5~|8e6~ 8c#6~|8a5 8f#5~|4g#5 4b5~ 4d#6~ 4f#6~',
      H: BEAM, H2: BEAM, H3: BEAM, K: '16e5~|16c#5~|16a4~|16c#5~|16f#5~|16a5~|8c6~ 8g#5~|16g#4~' } },
    { i: 'vln', lo: .3, v: .9, dbl: 12, on: { '*': null, H3: 1 } }, { i: 'choir', lo: .4, v: .45, c: 64, on: { '*': null, K: '16x', H3: '16x' } }, { i: 'bell', lo: .5, v: .5, dbl: 12, on: { '*': null, H2: 1 } },
  ],
};
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const bosses = {};
function bossSong(world) {
  if (!S[world] || world === 'boss') world = 'inferno';
  return bosses[world] || (bosses[world] = { name: 'boss', ...BOSS[world] });
}
// TACO TIME: a mariachi band barges into whatever is playing: same key centre (major), same tempo and meter.
const tacos = {};
function tacoSong(W) {
  const r = pcOf(W.key), id = r + '/' + W.spb; if (tacos[id]) return tacos[id];
  const t16 = W.spb === 16, up = r > 5 ? r - 12 : r, N = (d, q) => NAMES[(r + d) % 12] + q, P = (a, b) => t16 ? a : b, tr = (str) => parse(str, W.spb).map((b) => b.map((e) => ({ ...e, n: e.n + up })));
  const I = N(0, ''), V = N(7, '7'), F = N(5, '');
  return tacos[id] = {
    name: 'taco', key: W.key, scale: 'maj', spb: W.spb, form: ['T'], secs: { T: { ch: [I, I, V, V, F, I, V, I].join('|') } },
    parts: [
      { d: 'kickA', v: .95, on: { T: P('X.......X.......', 'X.....X.....') } }, { d: 'snareB', v: .7, on: { T: P('....x.xx....x.xx', '...x.x...x.x') } }, { d: 'clap', v: .8, on: { T: P('....X.......X...', '...X.....X..') } }, { d: 'shaker', v: 1, on: { T: P('X-x-X-x-X-x-X-x-', 'X-xX-xX-xX-x') } },
      { d: 'hey', v: 1, on: { T: P('X...............|............X...|................|............X...|X...............|............X...|................|X...X...X.......', 'X...........|.........X..|............|.........X..|X...........|.........X..|............|X..X..X.....') } },
      { i: 'upr', v: 1, on: { T: P('4r! 2. 2r 4f! 4o|4r! 2. 2r 4f! 2t 2n', '3r! 2. 1r 3f! 3o|3r! 2. 1r 3f! 2t 1n') } }, { i: 'bassR', v: .5, on: { T: P('4o! 4. 4o! 4.', '3o! 3. 3o! 3.') } },
      { i: 'nylon', v: 1.35, c: 64, on: { T: P('2. 2x! 1x 1x 2x! 2. 2x! 1x 1x 2x!', '2. 1x! 1x 1x 1x! 2. 1x! 1x 1x 1x!') } }, { i: 'mando', v: .6, c: 72, on: { T: P('2x 2x! 1x 1x 2x! 2x 2x! 1x 1x 2x!', '2x 1x! 1x 1x 1x! 2x 1x! 1x 1x 1x!') } },
      { i: 'trp', lead: 1, v: 1.25, on: { T: tr(P(
        '3c5! 3e5! 2g5! 2a5! 2g5! 4c6!|2. 2g5! 1g5 1g5 2a5! 2g5 2e5 4c5|3b4! 3d5! 2f5! 2g5! 2f5! 4b5!|2. 2f5! 1f5 1f5 2g5! 2f5 2d5 4b4|3f5! 3a5! 2c6! 2d6! 2c6! 4a5|2. 2g5! 1g5 1g5 2a5! 2g5 2e5 4c5|2d5! 2f5 2a5! 2g5 2f5! 2d5 2b4! 2d5|2c5! 2. 2g5! 2. 4c6! 4.',
        '3c5! 2e5! 1g5 2a5! 1g5 3c6!|1. 1g5 1g5 2a5! 1g5 2e5 1g5 3c5|3b4! 2d5! 1f5 2g5! 1f5 3b5!|1. 1f5 1f5 2g5! 1f5 2d5 1f5 3b4|3f5! 2a5! 1c6 2d6! 1c6 3a5|1. 1g5 1g5 2a5! 1g5 2e5 1g5 3c5|2d5! 1f5 2a5! 1g5 2f5! 1d5 3b4|2c5! 1. 2g5! 1. 3c6! 3.')) } },
      { i: 'trp2', v: 1.15, harm: 3, on: { T: 1 } }, { i: 'reed', v: .55, c: 67, on: { T: P('8x 8x', '6x 6x') } },
    ],
  };
}
Object.keys(S).forEach((k) => { S[k].name = k; });
// MAX CHRISTMAS (MAX-141): while MAX.season.on the title song wears a Santa hat: sleigh bells all the way through, and the bells answer each chorus with a jingle.
let xmasTitle = null;
const xmas = () => xmasTitle || (xmasTitle = Object.assign({}, S.title, { parts: S.title.parts.concat([
  { d: 'tamb', lo: .2, v: 1.1, on: { I: '................|x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.', B: 'x...x...x...x...', '*': 'X.x.x.x.X.x.x.x.' } },
  { i: 'bell', lo: .2, v: .5, on: { C: '4b5 4b5 8b5|4b5 4b5 8b5|16.|16.|4b5 4b5 8b5|4b5 4b5 8b5|16.|16.', '*': null } },
]) }));
const seasonal = (name) => name === 'title' && !!(MAX.season && MAX.season.on && !MAX.season.newyear); // MAX NEW YEAR (MAX-174): the sleigh bells rest from 31 December
const songFor = (name, o) => name === 'boss' ? bossSong(typeof (o && o.world) === 'number' ? WORLDS[o.world] : (o && o.world) || 'inferno') : seasonal(name) ? xmas() : S[name];

const FILL = {
  16: { snare: ['........x.xxX.XX', '........xxoxxoXX', '............XXXX', '........X..X..X.'], tom: ['..............X.', '..........x..x..', '........X.x.....', '.........xx.xx.X'] },
  12: { snare: ['......x.xXXX', '......XxxXxx', '.........XXX', '......X.XX.X'], tom: ['......X.x...', '........x..x', '......xxx...', '.......x..x.'] },
};
// One bar of any song as a flat event list. Pure, so the live player, the offline renderer and the linter all share it.
// st: {I, max, tr, first, lay:{}, r:rng, thin, ten}
function buildBar(song, secT, bar, st) {
  const [sec, tr0] = secT.split('+'), sd = song.secs[sec] || song.secs[base(sec)], spb = song.spb, tpb = spb / 4, H = chordsOf(sd.ch, spb), nb = H.length, hb = H[bar % nb], nx = H[(bar + 1) % nb][0].c;
  const tr = (+tr0 || 0) + st.tr, ev = [], I = st.max ? 1 : st.I, last = bar === nb - 1 && !sd.stop, full = !st.thin;
  const add = (part, k, d, n, v, x) => ev.push({ k, d, n: n.map((q) => q + tr), v, i: (part.by && pick(part.by, sec)) || part.i, g: x && x.g, s: part.lead ? 'lead' : part.harm ? 'harm' : part.arp ? 'arp' : 'part', tk: x && x.tk, b: x && x.b });
  const hit = (d, k, v, rate) => ev.push({ k, d: 1, dr: d, v, rate: rate || 1 });
  const band = st.band, drums = !band || !song.drummer || band.has(song.drummer); // the concert (MAX-071): a part with `who` plays once she is on stage; `without` until she is
  const lp = song.parts.find((p) => p.lead), lg = lp && pick(lp.on, sec), lead = lg ? (typeof lg === 'string' ? parse(lg, spb) : lg) : null;
  const leadBar = lead ? lead[bar % lead.length] : [];
  song.parts.forEach((p, pi) => {
    const on = pick(p.on, sec); if (on == null) return;
    if (sd.only && !sd.only.includes(p.who)) return; if ((band && p.who && p.who !== 'crowd' && !band.has(p.who)) || (p.without && (!band || band.has(p.without)))) return;
    let w = 1; const lo = p.lo || 0;
    if (lo) {
      const was = st.lay[pi]; st.lay[pi] = was ? I > lo - .07 : I > lo + .01; w = st.lay[pi] ? clamp(.7 + (I - lo) * 1.1, .7, 1) : 0;
      if (!w && p.lead && bar < 2) w = .5; // below the hook layer the motif still peeks out at the top of a section
      if (!w) return;
    }
    if (st.thin && (p.harm || p.arp || lo > .5)) return;
    if (p.d) {
      const bars = on.split('|'), s = bars[bar % bars.length], core = /kick|snare|clap|rim|tom/.test(p.d);
      if (s.length !== spb) throw new Error(song.name + ' ' + p.d + ' bar length ' + s.length);
      if (st.thin && /snare|clap/.test(p.d)) return;
      for (let k = 0; k < spb; k++) { const v = VEL[s[k]]; if (!v || (last && full && core && !/kick/.test(p.d) && k >= spb / 2)) continue; hit(p.d === 'hat' && k % 2 ? 'hat2' : p.d, k, v * p.v * w * (.94 + .12 * st.r()), /tom|conga|timb/.test(p.d) ? [1, 1, 1.26, .84][(k * 7 + bar) % 4] : 1 + (st.r() - .5) * .03); }
      return;
    }
    const vel = p.v * w;
    if (p.harm || p.dbl !== undefined) { for (const e of leadBar) if (e.n != null) { const c = chordAt(hb, e.k), n = p.harm === 3 ? third(e.n, c, pcOf(song.key), song.scale) : p.harm ? below(e.n, c) : e.n + p.dbl; add(p, e.k, e.d, [n], vel * (e.a ? 1 : .84), { b: e.b }); } return; }
    if (p.arp) { for (let k = 0, j = bar * 3; k < spb; k += p.every, j++) { const v = voicing(chordAt(hb, k), p.c), a = p.arp[j % p.arp.length]; add(p, k, p.every, [a < v.length ? v[a] : v[a - v.length] + 12], vel * (k % tpb ? .72 : 1)); } return; }
    if (p.walk && on === 1) { // walking bass: root, chord tones, chromatic approach
      const c = hb[0].c, R = near(c.bass, 43), up = bar % 2 ? -1 : 1, nr = near(nx.bass, 43), third = R + c.iv[1], fif = R + 7, alt = c === nx || c.name === nx.name;
      const line = up > 0 ? [R, third, fif, alt ? R + 9 : nr + (nr > R + 4 ? -1 : 1)] : [alt ? R + 12 : R, alt ? R + 9 : fif, alt ? fif : third, nr === R ? third : nr + (nr > R ? -1 : 1)];
      line.forEach((n, i) => { add(p, i * 3, 3, [n], vel * (i % 2 ? .92 : 1)); if (i === 3 && st.r() > .5) add(p, i * 3 + 2, 1, [n], vel * .55); }); return;
    }
    const bars = typeof on === 'string' ? parse(on, spb) : on, B = bars[bar % bars.length];
    for (const e of B) {
      const c = chordAt(hb, e.k), v = vel * (e.a ? 1 : .84);
      if (e.w === 'x') { add(p, e.k, e.d, voicing(c, p.c), v * .62); continue; }
      let n = e.n;
      if (n == null) { const R = near(c.bass, /upr|slap/.test(p.i) ? 41 : 39), sv = c.iv[3], fi = c.iv[2]; let next = nx; for (const h of hb) if (h.k > e.k) { next = h.c; break; } const q = near(next.bass, 39); n = { r: R, o: R + 12, f: R + fi, q: R + fi - 12, t: R + c.iv[1], s: R + (sv >= 9 && sv < 12 ? sv : 12), w: R + 9, n: q === R ? R + fi : q + (q > R ? -1 : 1) }[e.w]; }
      if (e.tr) for (let j = 0; j < e.d; j++) add(p, e.k + j, 1, [n], v * (j % 3 ? .7 : 1)); else add(p, e.k, e.d, [n], p.lead && !e.a ? v * clamp(1 + (n - 72) * .008, .9, 1.12) * (e.d === 1 && e.k % tpb ? .9 : 1) : v, { g: e.g, tk: e.w === 'n' && e.n == null, b: e.b });
    }
  });
  if (last && full && drums) { const F = FILL[spb], q = Math.floor(st.r() * 4), sn = (song.parts.find((p) => /snare/.test(p.d)) || { d: 'snare' }).d; const s = F.snare[q], t = F.tom[q]; for (let k = 0; k < spb; k++) { if (VEL[s[k]]) hit(sn, k, VEL[s[k]] * .85); if (VEL[t[k]] && I > .2) hit('tom', k, VEL[t[k]] * .9, 1.5 - k / spb * .9); } }
  if (bar === 0 && st.first && I > .22 && drums && !sd.only) hit('crash', 0, I > .5 ? .85 : .55);
  if (st.max) { // MAX MODE rhythm section on top of the full arrangement
    for (let b = 0; b < 4; b++) { hit('kickE', b * tpb, .55); if (b % 2) hit('clap', b * tpb, .9); hit('ohat', b * tpb + Math.ceil(tpb / 2), .95); if (tpb === 4) { hit('tamb', b * tpb, .5); hit('tamb', b * tpb + 2, .8); } }
    for (const e of leadBar) if (e.n != null) ev.push({ k: e.k, d: e.d, n: [e.n + tr, e.n + tr + 12], v: e.a ? .85 : .7, i: 'ssaw', s: 'lead' });
    for (let b = 0; b < 4; b++) { const k = b * tpb + Math.ceil(tpb / 2); ev.push({ k, d: 1, n: voicing(chordAt(hb, k), 67).map((x) => x + tr), v: .5, i: 'stab', s: 'part' }); }
  }
  if (st.ten) for (let b = 0; b < 4; b++) { // last seconds: ticking block and a throbbing root octave
    hit('block', b * tpb, .95, 1.1); hit('block', b * tpb + Math.ceil(tpb / 2), .55, .9);
    for (let j = 0; j < tpb; j++) ev.push({ k: b * tpb + j, d: 1, n: [near(chordAt(hb, b * tpb).root, 64) + tr + (j % 2 ? 12 : 0)], v: .45 + .3 * st.ten, i: 'puls', s: 'arp' });
  }
  return { ev, hb, tr, spb, tpb, nb };
}

/* ───────────────────────── 4. Engine: mixer, voices, players ───────────────────────── */
let irBuf = null;
function ir() {
  if (irBuf) return irBuf; const r = rng(1234);
  const taps = Array.from({ length: 18 }, (_, i) => [.007 + .0052 * i + .004 * r(), (r() < .5 ? -1 : 1) * Math.pow(.86, i)]); // walls first, then a tail whose highs die sooner than its lows
  return irBuf = finish(buf(1.8, 2, (d, n, c) => {
    const lo = svf(900, .6), hi = svf(6500, .6), hp = svf(230, .6), hh = svf(900, .6); for (let i = 0; i < n; i++) { const t = i / SR, w = r() * 2 - 1, e = Math.min(1, Math.max(0, t - .012) / .03); d[i] = hp(e * (lo(w, 0) * 1.5 * E(-t / .36) + hh(hi(w, 0), 2) * .8 * E(-t / .2)), 2); }
    for (const [at, g] of taps) { const k = Math.floor((at + (c ? .0031 : 0)) * SR); for (let j = 0; j < 14; j++) d[k + j] += g * .55 * E(-j / 4) * (c && k % 2 ? -1 : 1); }
  }), .34, .1);
}
/** ConvolverNode throws unless its buffer matches the device rate (Macs usually run at 48 kHz), so resample the 44.1 kHz impulse. */
function irFor(rate) {
  const a = ir(); if (rate === SR) return a;
  const n = Math.ceil(a.length * rate / SR), b = new AudioBuffer({ length: n, numberOfChannels: a.numberOfChannels, sampleRate: rate }), k = SR / rate; // k also keeps the reverb level equal across rates
  for (let c = 0; c < a.numberOfChannels; c++) { const x = a.getChannelData(c), y = b.getChannelData(c); for (let i = 0; i < n; i++) { const p = i * k, j = Math.floor(p), f = p - j; y[i] = ((x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f) * k; } }
  return b;
}
function clipCurve() { const n = 4097, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a < .62 ? a : .62 + .25 * Math.tanh((a - .62) / .25)); } return c; }
const VOICE_CAP = 72, NOFEEL = {};

class Engine {
  constructor(ctx, dest) {
    this.ctx = ctx; this.live = typeof OfflineAudioContext === 'undefined' || !(ctx instanceof OfflineAudioContext); this.r = rng(4242); this.ends = []; this.peakVoices = 0; this.dropped = 0; this.players = []; this.tempoMul = 1;
    const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    this.G = G; this.out = G(1, dest);
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = .5; this.lp.connect(this.out);
    this.clip = ctx.createWaveShaper(); this.clip.curve = clipCurve(); this.clip.connect(this.lp);
    this.half = G(.5, this.clip); // shaper input range is doubled so it bends instead of hard clipping
    this.comp = ctx.createDynamicsCompressor(); const c = this.comp; c.threshold.value = -15; c.knee.value = 10; c.ratio.value = 2.6; c.attack.value = .012; c.release.value = .16; this.glue = G(.72, this.half); c.connect(this.glue);
    this.duckG = G(1, c); this.mix = G(.74 * (REC.d.kick ? 1 : STANDIN), this.duckG);
    this.rev = ctx.createConvolver(); this.rev.normalize = false; try { this.rev.buffer = irFor(ctx.sampleRate); } catch (e) { console.warn('music: no reverb', e); } // dry music beats no music
    this.revOut = G(.38, this.mix); this.rev.connect(this.revOut);
    this.stingOut = G(.62, c); this.stingRev = G(1, this.rev);
    this.lfo = ctx.createOscillator(); this.lfo.frequency.value = 5.6; this.lfo.start();
    this.stingP = { out: this.stingOut, rev: this.stingRev, dly: null, pump: this.stingOut, strips: {} };
  }
  strip(P, key, g, pan, rev, dly, hp, pump) {
    let s = P.strips[key]; if (s) return s;
    const c = this.ctx; s = P.strips[key] = this.G(g); let o = s;
    if (hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; f.Q.value = .6; o.connect(f); o = f; }
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o.connect(p); o = p; }
    o.connect(pump ? P.pump : P.out); if (rev) o.connect(this.G(rev, P.rev)); if (dly && P.dly) o.connect(this.G(dly, P.dly));
    return s;
  }
  claim(t, end, pri) {
    const e = this.ends; let n = 0; for (let i = e.length - 1; i >= 0; i--) { if (e[i] <= t - .3) { e[i] = e[e.length - 1]; e.pop(); } else if (e[i] > t) n++; }
    if (n >= VOICE_CAP - (pri ? 0 : 12)) { this.dropped++; return false; }
    e.push(end); if (n + 1 > this.peakVoices) this.peakVoices = n + 1; return true;
  }
  drum(P, name, t, v, rate) {
    const b = drum(name, v, this.live), K = KIT[name]; if (!this.claim(t, t + Math.min(.35, b.duration), 1)) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = v; s.connect(g); g.connect(this.strip(P, 'd:' + name, K[0], K[1], K[2])); s.start(t);
    if (/^kick/.test(name) && P.pumpIt) P.pumpIt(t, v);
  }
  note(P, name, t, notes, dur, vel, from, art) { // one amp + filter envelope shared by all notes of a chord
    if (INS[name].layers) { for (const [l, g, o] of INS[name].layers) this.note(P, l, t, o ? notes.map((n) => n + o) : notes, dur, vel * g, from && from + o, art); return; }
    const I = INS[name], bank = I.short && dur < .24 ? I.short : I.bank, c = this.ctx, end = t + dur, stop = end + I.r * 7; if (!this.claim(t, end + I.r * 2, I.pri)) return;
    const a = c.createGain(), q = a.gain, lvl = vel / Math.sqrt(notes.length); q.value = 0; q.setValueAtTime(0, t); q.linearRampToValueAtTime(lvl, t + I.a);
    if (I.s < 1) q.setTargetAtTime(lvl * I.s, t + I.a, I.d); q.setTargetAtTime(0, Math.max(end, t + I.a + .004), I.r);
    let dst = a;
    if (I.f) { const [lo, amt, dec, Q, atk] = I.f, f = c.createBiquadFilter(), F = f.frequency, top = Math.min(16000, lo + amt * (.35 + .65 * vel)); f.type = 'lowpass'; f.Q.value = Q; F.value = lo; F.setValueAtTime(atk ? lo : top, t); if (atk) F.linearRampToValueAtTime(top, t + atk); F.setTargetAtTime(lo, t + (atk || .002), dec); f.connect(a); dst = f; }
    a.connect(this.strip(P, name, I.g, I.pan, I.rev, I.dly, I.hp, I.pump));
    notes.forEach((m, i) => {
      const S0 = sample(bank, m, this.live), s = c.createBufferSource(), rate = hz(m) / S0.f, at = t + (I.strum ? i * I.strum : 0); s.buffer = S0.b; s.playbackRate.value = rate;
      if (from && I.glide) { s.playbackRate.setValueAtTime(hz(from) / S0.f, at); s.playbackRate.setTargetAtTime(rate, at, I.glide * .5); }
      if (art && dur > .07) { // bends, as a player would make them
        const q = s.playbackRate; if (art.includes('^')) { q.setValueAtTime(rate * .915, at); q.linearRampToValueAtTime(rate, at + Math.min(.1, dur * .45)); } if (art.includes('&')) { q.setValueAtTime(rate * .891, at); q.setValueAtTime(rate, at + Math.min(.055, dur * .4)); }
        if (art.includes('_')) { q.setValueAtTime(rate, at + dur * .55); q.exponentialRampToValueAtTime(rate * .78, end + I.r * 3); }
      }
      if (I.vib && dur > .22) { const g = c.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0, t + .1); g.gain.linearRampToValueAtTime(rate * I.vib, t + .1 + Math.min(.25, dur * .5)); this.lfo.connect(g); g.connect(s.playbackRate); s.onended = () => { try { this.lfo.disconnect(g); } catch (e) { } }; }
      s.connect(dst); if (S0.lp) { s.loop = true; s.start(at, (this.r() * 1.9)); } else { if (S0.ls) { s.loop = true; s.loopStart = S0.ls; s.loopEnd = S0.le; } s.start(at); } s.stop(stop + .01);
    });
  }
  riser(t0, t1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), L = t1 - t0; s.buffer = drum('noise', 1, this.live); s.loop = true; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(500, t0); f.frequency.exponentialRampToValueAtTime(8500, t1);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.4, t1 - .02); g.gain.linearRampToValueAtTime(0, t1); s.connect(f); f.connect(g); g.connect(this.stingOut); g.connect(this.stingRev); s.start(t0); s.stop(t1 + .02);
    const n = Math.max(3, Math.round(L / .075)); for (let i = 0; i < n; i++) this.drum(this.stingP, 'snare', t0 + L * i / n, .15 + .5 * i / n, 1 + i / n * .5);
  }
  duck(t, depth, hold) { const g = this.duckG.gain; g.setTargetAtTime(depth, t, .03); g.setTargetAtTime(1, t + hold, .25); }
  update(until) { for (const p of this.players) while (p.alive && p.t < until) p.next(false); }
}

class Player {
  constructor(eng, song, t0, o) {
    const c = eng.ctx; this.E = eng; this.song = song; this.t = t0; this.tick = 0; this.bar = 0; this.fi = 0; this.beatN = o.beat || 0; this.alive = true; this.max = false; this.tr = 0; this.thin = 0; this.strips = {}; this.I = o.I == null ? .5 : o.I; this.ten = 0;
    this.st = { lay: {}, r: rng(99 + song.bpm) }; this.mul = eng.tempoMul; this.first = true; this.reqs = []; this.taco = null; this.tbar = 0; this.clock = []; this.lastLead = 0; this.log = o.log || null; this.b0 = this.beatN; this.band = o.band || null;
    let to = eng.mix; if (song.tone) for (const [type, f, g] of [['lowshelf', 105, song.tone[0]], ['highshelf', 2600, song.tone[1]]]) if (g) { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.gain.value = g; q.connect(to); to = q; (this.eq = this.eq || []).push(q); }
    this.out = eng.G(song.gain, to); this.rev = eng.G(song.gain, eng.rev); this.pump = eng.G(1, this.out);
    this.dly = eng.G(1); this.dl = c.createDelay(1.5); this.dr = c.createDelay(1.5); const fb = eng.G(.36), lp = c.createBiquadFilter(), hp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; hp.type = 'highpass'; hp.frequency.value = 350;
    this.dly.connect(hp); hp.connect(lp); lp.connect(this.dl); this.dl.connect(this.dr); this.dr.connect(fb); fb.connect(lp);
    const pl = (n, p) => { if (c.createStereoPanner) { const s = c.createStereoPanner(); s.pan.value = p; n.connect(s); s.connect(this.out); } else n.connect(this.out); }; pl(this.dl, -.7); pl(this.dr, .7);
    this.setDelay(true);
  }
  beatDur() { return 60 / (this.song.bpm * this.mul); }
  setDelay(now) { const d = this.beatDur() * (this.song.spb === 16 ? .75 : 2 / 3); for (const n of [this.dl, this.dr]) if (now) n.delayTime.value = d; else n.delayTime.setTargetAtTime(d, this.t, .1); }
  pumpIt(t, v) { const g = this.pump.gain; g.setTargetAtTime(1 - .42 * Math.min(1, v), t, .006); g.setTargetAtTime(1, t + .045, .075); }
  timeTo(minT) { let t = this.t, k = this.tick; const tpb = this.song.spb / 4, d = this.beatDur() / tpb; while (k % tpb || t < minT) { t += d; k++; } return t; } // next beat at or after minT
  goto(sec) { const i = this.song.form.findIndex((s) => s === sec); this.fi = Math.max(0, i); this.bar = 0; this.tick = 0; this.first = true; }
  ask(r) { this.reqs.push(r); }
  apply(r) { // quantised requests take effect exactly on a beat
    const E = this.E, t = this.t;
    if (r.k === 'max') { this.max = true; this.maxBars = 0; this.tr = 2; this.goto(this.song.max); if (r.boom !== 0) { E.drum(E.stingP, 'boom', t, .9); E.drum(E.stingP, 'crash', t, 1); } }
    if (r.k === 'calm') { this.max = false; this.tr = 0; this.thin = 2; const i = this.song.form.findIndex((s) => base(s) === base(this.song.hook || this.song.max)); this.fi = Math.max(0, i); this.bar = 0; this.tick = 0; this.first = false; this.softFrom = 4; E.drum(E.stingP, 'crash', t, .5, .7); }
    if (r.k === 'taco') { this.taco = tacoSong(this.song); this.tbar = 0; this.tick = 0; this.tfirst = true; this.lastLead = 0; E.drum(E.stingP, 'crash', t, .7, 1.1); }
    if (r.k === 'untaco') { this.taco = null; this.bar -= this.bar % 4; this.first = true; this.thin = 0; this.lastLead = 0; }
    if (r.k === 'max' || r.k === 'calm') { this.roll = false; if (this.taco) { this.tbar = 0; this.thin = 0; } } this.setDelay(false);
  }
  next(silent) {
    const S1 = this.song, spb = S1.spb, tpb = spb / 4, E = this.E;
    if (this.tick % tpb === 0 && this.reqs.length) { const due = this.reqs.filter((r) => this.t >= r.at - .004 && (r.k !== 'untaco' || this.tick === 0)); if (due.length) { this.reqs = this.reqs.filter((r) => !due.includes(r)); for (const r of due) this.apply(r); } }
    if (this.tick === 0) {
      if (staged && E.live) commit(this.t); // the recordings came in while this song played on stand-ins: the band takes over on this bar line
      this.rebuild = false; const st = this.st; st.band = this.band; st.I = this.softFrom ? Math.min(this.I, .72 - .1 * this.softFrom) : this.I; if (this.softFrom) this.softFrom--; st.max = this.max; st.tr = this.tr; st.first = this.first; st.thin = this.thin > 0; st.ten = this.ten; if (this.thin) this.thin--;
      const T = this.taco; if (T) { st.I = 1; st.thin = false; st.first = this.tfirst; this.tfirst = false; }
      this.cur = T ? buildBar(T, 'T', this.tbar, { ...st, lay: {} }) : buildBar(S1, this.max ? S1.max : S1.form[this.fi], this.bar, st); this.by = []; for (const e of this.cur.ev) (this.by[e.k] || (this.by[e.k] = [])).push(e); this.first = false;
      this.cur.sec = T ? 'TACO' : this.max ? S1.max : S1.form[this.fi]; if (!T) { const q = this.cur.sec.split('+')[0], sd = S1.secs[q] || S1.secs[base(q)]; this.secMul = sd.tempo || 1; }
    }
    if (this.rebuild && this.tick % tpb === 0 && !this.taco) { // somebody walked on stage: her part comes in on this beat, not at the next bar line
      this.rebuild = false; const st = this.st; st.band = this.band; st.first = false; const b = buildBar(S1, this.max ? S1.max : S1.form[this.fi], this.bar, st); b.sec = this.cur.sec; this.cur = b; this.by = []; for (const e of b.ev) if (e.k >= this.tick) (this.by[e.k] || (this.by[e.k] = [])).push(e);
    }
    const want = E.tempoMul * (this.max ? 1.05 : 1) * (this.secMul || 1); this.mul += (want - this.mul) * (this.max ? .3 : .04);
    const d = this.beatDur() / tpb, t = this.t, sw = S1.swing && this.tick % 2 ? S1.swing * d : 0;
    if (this.tick % tpb === 0) { this.clock.push({ t, b: this.beatN, d: d * tpb, c: chordAt(this.cur.hb, this.tick), tr: this.cur.tr }); if (this.clock.length > 24) this.clock.shift(); this.beatN++; }
    const L = this.by[this.tick];
    if (L && !silent) for (const e of L) {
      const hum = (E.r() - .5) * .005, fe = S1.feel || NOFEEL;
      if (this.roll && !/lead/.test(e.s || '')) continue; // band drops out under the riser
      if (e.dr) { E.drum(this, e.dr, t + sw + (/kick/.test(e.dr) ? 0 : Math.max(0, hum) + (/snare|clap|snap/.test(e.dr) ? fe.back || 0 : 0)), e.v, e.dr === 'revc' ? 1.5 / ((spb - this.tick) * d) : e.rate); if (this.log) this.log.push({ t: t + sw, dr: e.dr, v: e.v }); }
      else { const slide = e.g && this.lastLead ? this.lastLead : 0, gate = /bass|slap|upr/.test(e.i) ? .86 : e.s === 'lead' ? .93 : e.s === 'arp' ? .8 : .9; E.note(this, e.i, t + sw + Math.max(0, hum) + (e.s === 'lead' || e.s === 'harm' ? fe.lead || 0 : gate === .86 ? fe.bass || 0 : 0), e.n, Math.max(.05, e.d * d * gate - sw), e.v, slide, e.b); if (e.s === 'lead') this.lastLead = e.n[0]; if (this.log) this.log.push({ t: t + sw, n: e.n, d: e.d * d, i: e.i, s: e.s, v: e.v }); }
    }
    this.t += d; if (++this.tick >= spb) { this.tick = 0; if (this.taco) this.tbar++; else if (++this.bar >= this.cur.nb) { this.bar = 0; this.first = true; if (!this.max && ++this.fi >= S1.form.length) this.fi = S1.loop || 0; } }
  }
  stop(t, fade) { for (const g of [this.out.gain, this.rev.gain]) { g.setValueAtTime(this.song.gain, t); g.setTargetAtTime(0, t, fade); } this.alive = false; this.deadAt = t + fade * 8 + 2; }
  kill() { for (const n of [this.out, this.rev, this.pump, ...(this.eq || [])]) n.disconnect(); }
  at(now) { let c = this.clock[0]; for (const x of this.clock) if (x.t <= now) c = x; return c; }
}

/* ───────────────────────── 5. Stingers: always in the key and chord sounding now ───────────────────────── */
function sting(E, P, name, t, o) {
  const X = E.stingP, c = P && P.at(t), song = P ? P.song : S.title, tr = c ? c.tr : 0, key = pcOf(song.key), sc = SCALE[song.scale], ch = c ? c.c : chordOf(song.key + (song.scale === 'maj' ? '' : 'm'));
  const tones = (lo, n) => { const out = []; for (let m = lo; out.length < n; m++) if (ch.iv.some((x) => (ch.root + x + tr) % 12 === m % 12)) out.push(m); return out; };
  const deg = (d, oc) => 12 * oc + 12 + key + tr + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), N = (i, at, n, d, v) => E.note(X, i, t + at, Array.isArray(n) ? n : [n], d, v);
  const motif = (i, oc, st, v) => MOTIF.forEach((m, j) => N(i, [0, 3, 6, 8, 10, 12][j] * st, deg(m, oc), j === 5 ? st * 7 : st * 1.8, v));
  switch (name) {
    case 'perfect': { const a = tones(76, 3); N('bell', 0, a[0], .12, .55); N('bell', .07, a[2], .3, .6); break; }
    case 'max': { const a = tones(72, 6); a.slice(0, 5).forEach((n, i) => N('bell', i * .045, n, .2, .6)); N('stab', .2, [a[1], a[3], a[5]], .3, .95); E.drum(X, 'crash', t + .2, .4, 1.3); break; }
    case 'combo': { const n = clamp((o && o.n) || 1, 1, 15), pent = song.scale === 'maj' ? [0, 1, 2, 4, 5] : [0, 2, 3, 4, 6], k = n - 1, d = pent[k % 5] + 7 * Math.floor(k / 5); N('koto', 0, deg(d, 4), .25, .8); N('bell', 0, deg(d, 5), .2, .35); if (n % 5 === 0) tones(72, 4).forEach((m, i) => N('brass', .08 + i * .05, m, .2, .6)); break; }
    case 'allmax': { const a = tones(60, 9); a.forEach((n, i) => N('bell', i * .035, n + 12, .25, .55)); N('brass', 0, [a[2], a[3], a[4]], .14, .95); N('brass', .2, [a[3], a[4], a[5]], .5, 1); E.drum(X, 'crash', t, .6, 1.15); E.duck(t, .7, .35); break; }
    case 'lost': { N('reed', 0, [deg(2, 4), deg(2, 4) + 1], .14, .6); N('reed', .16, [deg(0, 4), deg(0, 4) + 1], .3, .6); break; }
    case 'combobreak': { [4, 2, 0].forEach((d, i) => N('brass', i * .09, deg(d, 4) - i, .12, .5)); break; }
    case 'fail': { const b = deg(0, 4); [7, 6, 5].forEach((n, i) => N('brass', i * .3, [b + n, b + n - 4], .26, .85)); N('brass', .9, [b + 4, b], 1.1, .85); N('bassR', .9, b - 24, 1, .9); E.drum(X, 'boom', t + .9, .6); break; }
    case 'win': { const st = .075; motif('brass', 4, st, 1); motif('ssaw', 5, st, .7); const r = deg(0, 4), q = song.scale === 'maj' ? 4 : 3; N('brass', 12 * st, [r, r + q, r + 7, r + 12], .9, .95); N('bassR', 0, deg(0, 2), .35, .9); N('bassR', 12 * st, deg(0, 2), .9, 1); [0, 3, 6, 8, 10, 12].forEach((k, i) => E.drum(X, i > 4 ? 'boom' : 'snare', t + k * st, .7)); E.drum(X, 'crash', t + 12 * st, 1); break; }
    case 'star': { const n = clamp((o && o.n) || 1, 1, 3), r = deg([0, 2, 4][n - 1], 4); E.drum(X, 'boom', t, .7); E.drum(X, 'crash', t, .5 + n * .14, .9 + n * .1); N('brass', 0, [r, r + 12], n === 3 ? .9 : .35, .95); N('bell', .02, [r + 12, r + 24], .6, .7); if (n === 3) tones(72, 6).forEach((m, i) => N('bell', .1 + i * .05, m, .4, .6)); break; }
    case 'bossin': { const r = deg(0, 3); E.duck(t, .25, 1.5); E.drum(X, 'boom', t, 1); E.drum(X, 'boom', t + .7, 1, .9); N('brass', 0, [r, r + 1, r + 12], .5, 1); N('brass', .7, [r - 1, r + 5, r + 11], 1.2, 1); N('choir', 0, [r + 12, r + 18], 1.9, 1); E.drum(X, 'crash', t + .7, .9, .75); break; }
    case 'bosshit': { N('stab', 0, tones(60, 3), .1, .8); E.drum(X, 'tom', t, .8, .8); break; }
    case 'bossattack': { const r = deg(0, 3); [0, .12, .24].forEach((a, i) => N('brass', a, [r + i, r + i + 6], .1, .8)); break; }
    case 'bossdown': { E.duck(t, .12, 2.2); E.drum(X, 'boom', t, 1); E.drum(X, 'crash', t, 1, .7); for (let i = 0; i < 12; i++) N('bell', i * .05, deg(14 - i, 4), .15, .5); sting(E, P, 'win', t + .75, o); break; }
    case 'maxready': { tones(67, 4).forEach((n, i) => N('puls', i * .07, n, .1, .9)); N('ssaw', .3, tones(72, 3), .35, .7); break; }
    case 'fire': { N('reed', 0, [deg(0, 5), deg(0, 5) + 6], .09, .5); N('reed', .12, [deg(0, 5), deg(0, 5) + 6], .09, .5); break; }
    case 'sorry': { E.drum(X, 'hey', t, .8, 1.4); N('mutA', .02, [deg(4, 4), deg(4, 4) - 1], .12, .7); N('mutA', .16, [deg(3, 4), deg(3, 4) - 1], .3, .6); break; } // Flambe burns a plate: SORRY! on the beat (the concert)
    case 'tick': { N('bell', 0, deg(0, (o && o.n) <= 3 ? 6 : 5), .1, .6); break; }
  }
}

/* ───────────────────────── 5b. Plan: build only the synthesised sounds the next songs can ask for (MAX-130) ───────────────────────── */
// Every bank over its whole range is about 90 MB of 2 s loops. A song uses a few dozen of them: walk every bar it can play (all layers on, MAX MODE,
// last seconds, TACO TIME, both transpositions) and every stinger that can sound over it, in each of its chords, and keep only those keys.
// Stingers come from the kitchen (and the stars on the results screen), so the title and the map need none.
const STINGS = ['perfect', 'max', 'combo', 'allmax', 'lost', 'combobreak', 'fail', 'win', 'star', 'bossin', 'bosshit', 'bossattack', 'bossdown', 'maxready', 'fire', 'tick', 'sorry'];
const used = new WeakMap();
const STUNG = { title: [], map: [], results: ['star'], concert: ['max', 'sorry'] }; // MAX-180: the concert's plates are SFX now, no 'perfect' bell
function uses(song) {
  if (!song) return []; if (used.has(song)) return used.get(song); const out = new Set(), stings = STUNG[song.name] || STINGS;
  const note = (name, notes) => { const I = INS[name]; if (!I) return; if (I.layers) { for (const [l, , o] of I.layers) note(l, o ? notes.map((n) => n + o) : notes); return; } for (const b of [I.bank, I.short]) if (b) for (const m of notes) out.add(keyOf(b, m)); };
  const hit = (n) => out.add('d:' + n), taco = tacoSong(song), trs = new Set();
  const walk = (S1, secs, st) => { for (const sec of secs) { const q = sec.split('+')[0], sd = S1.secs[q] || S1.secs[base(q)], nb = chordsOf(sd.ch, S1.spb).length;
    for (let bar = 0; bar < nb; bar++) { const b = buildBar(S1, sec, bar, { lay: {}, r: rng(1), I: 1, first: true, thin: false, ten: 0, ...st }); trs.add(b.tr); for (const e of b.ev) if (e.dr) hit(e.dr); else note(e.i, e.n); } } };
  const form = [...new Set(song.form)];
  for (const ten of [0, 1]) { walk(song, form, { tr: 0, ten }); walk(song, [song.max], { tr: 2, ten, max: true }); for (const tr of [0, 2]) walk(taco, ['T'], { tr, ten }); }
  ['boom', 'crash', 'noise', 'snare'].forEach(hit); // MAX MODE entrance and its riser
  const E = { stingP: {}, note: (P, i, t, n) => note(i, n), drum: (P, n) => hit(n), duck() {} }, chords = new Set([chordOf(song.key + (song.scale === 'maj' ? '' : 'm'))]);
  for (const S1 of [song, taco]) for (const k in S1.secs) for (const bar of chordsOf(S1.secs[k].ch, S1.spb)) for (const h of bar) chords.add(h.c);
  for (const P of [null, ...[...chords].flatMap((c) => [...trs].map((tr) => ({ song, at: () => ({ c, tr }) })))]) for (const name of stings) for (let n = 1; n <= (/combo|star|tick/.test(name) ? 15 : 1); n++) sting(E, P, name, 0, { n }); // null: between songs
  const list = [...out]; used.set(song, list); return list;
}
const covered = (k) => (k.startsWith('d:') ? !!REC.d[k.slice(2)] : !!REC.i[k.replace(/\d+$/, '')]); // the band plays it, no stand-in needed
let planned = [], queue = [], busy = false;
/** Keep the sounds of these songs (first song first) and free everything else. A sound still playing keeps its buffer until its note ends. */
function plan(songs) { planned = songs.filter(Boolean); replan(); }
function replan() {
  const want = new Set(); for (const s of planned) for (const k of uses(s)) if (!covered(k)) want.add(k);
  for (const k in cache) if (!want.has(k)) { delete cache[k]; stats.freed++; }
  queue = [...want].filter((k) => !cache[k]); kick();
}
function soon(k) { if (!queue.includes(k)) queue.unshift(k); kick(); }
function kick() { if (busy || !queue.length || typeof setTimeout === 'undefined' || typeof AudioBuffer === 'undefined') return; busy = true; setTimeout(work, 30); }
function work() { // 5 ms slices, so the screen keeps its frame rate
  const t = performance.now(); if (!irBuf) ir();
  while (queue.length && performance.now() - t < 5) { const k = queue.shift(); if (!cache[k] && !covered(k)) try { make(k); } catch (e) { console.warn('music: could not build', k, e); } }
  if (queue.length) setTimeout(work, 12); else busy = false;
}

/* ───────────────────────── 6. Live API, scheduler, director ───────────────────────── */
let band = null, eng = null, cur = null, idleBeat = { b: 0, t: 0, bpm: 120 }, curName = null, curOpt = {}, wantIntensity = null, wantTension = null, smooth = .35, maxOn = false, tacoOn = false, tacoIdle = 0, hold = 0, timer = null, worker = null, paused = false, pend = null, acc = 0, lastDir = 0, stingLast = {};
const nowT = () => eng.ctx.currentTime;
const wall = () => (typeof performance !== 'undefined' ? performance.now() : 0), idle = (ahead) => idleBeat.b + (wall() - idleBeat.t) / 60000 * idleBeat.bpm + (ahead || 0) * idleBeat.bpm / 60;
/** Forget the current player, but let the beat counter run on from where it was, at the same speed. */
function drop() { if (!cur) return; const b = api.beat, bpm = api.bpm; cur = null; idleBeat = { b, t: wall(), bpm }; }
function pump() {
  if (!eng) return; const now = nowT(), hidden = typeof document !== 'undefined' && document.hidden, ahead = hidden ? 1.6 : .18;
  try { director(now); } catch (e) { if (!pump.warned) { pump.warned = 1; console.warn('music director', e); } }
  if (eng.ctx.state && eng.ctx.state !== 'running') return;
  if (pend && now >= pend.at - .12) { const p = pend; pend = null; begin(p.name, p.o, Math.max(now + .03, p.at)); }
  for (const p of eng.players) if (p.alive && p.t < now - .01) { if (now - p.t > 30) p.t = now; while (p.t < now + .01) p.next(true); } // woke up late: jump ahead in silence instead of machine-gunning the backlog
  eng.update(now + ahead);
  eng.players = eng.players.filter((p) => { if (!p.alive && now > p.deadAt) { p.kill(); return false; } return true; });
}
function startTimer() {
  if (timer) return; timer = setInterval(pump, 40);
  try { worker = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},40)'], { type: 'text/javascript' }))); worker.onmessage = pump; worker.onerror = () => { worker = null; }; } catch (e) { worker = null; } // worker ticks are not throttled in background tabs
}
function begin(name, o, t) {
  const song = songFor(name, o); if (!song) return;
  cur = new Player(eng, song, t, { I: level(), beat: Math.max(0, Math.ceil(idle(t - nowT()) - .2)), band: song === S.concert ? band : null }); cur.name = name; eng.players.push(cur); if (maxOn) { cur.max = true; cur.tr = 2; }
}
const level = () => clamp(wantIntensity != null ? wantIntensity : smooth, 0, 1);
const api = MAX.music = {
  tracks: ['title', 'map', 'diner', 'neon', 'inferno', 'volcano', 'orbit', 'boss', 'results', 'concert'], worlds: WORLDS,
  stingers: STINGS,
  init(ctx, dest) { if (eng || !ctx) return; eng = new Engine(ctx, dest || ctx.destination); api._engine = eng; startTimer(); subscribe(); if (curName) { const n = curName, o = curOpt; curName = null; api.play(n, { ...o, soon: true }); } }, // the first song after the engine starts has waited long enough (splash): no look-ahead, scheduled at once
  play(track, o) { // quantised to the next beat of whatever is playing
    track = track || null; o = o || {}; if (track === 'boss' && o.world == null && MAX.game) o = { ...o, world: worldId() };
    const key = track + (track === 'boss' ? worldId(o.world) : ''); if (track && !songFor(track, o)) return; if (key === curName + (curName === 'boss' ? worldId(curOpt.world) : '') && (cur || pend || !eng)) return;
    curName = track; curOpt = o; tacoOn = false; if (!WORLDS.includes(track) && track !== 'boss') maxOn = false; if (!eng) return;
    const now = nowT(); let at = Math.max(now + (o.soon ? .02 : .06), hold); pend = null; if (S[track] && S[track].rest) smooth = S[track].rest;
    if (cur) { at = Math.max(at, cur.timeTo(now + .12)); const late = cur.timeTo(now + .12); cur.stop(late - .012, hold > now ? .05 : .03); drop(); }
    if (track) { if (at - now < .15) begin(track, o, at); else pend = { name: track, o, at }; }
    if (o.soon) pump();
  },
  setIntensity(v) { wantIntensity = v == null ? null : clamp(+v || 0, 0, 1); },
  setTension(v) { wantTension = v == null ? null : clamp(+v || 0, 0, 1); },
  setMax(on) {
    on = !!on; if (on === maxOn) return; maxOn = on; if (!eng || !cur) return; const now = nowT();
    if (on) { const at = cur.timeTo(now + .42); cur.reqs = cur.reqs.filter((r) => r.k !== 'calm'); cur.ask({ k: 'max', at }); cur.roll = true; eng.riser(now + .02, at); } else if (cur.max) cur.ask({ k: 'calm', at: cur.timeTo(now + .1) }); else { cur.reqs = cur.reqs.filter((r) => r.k !== 'max'); cur.roll = false; }
  },
  setTaco(on) { // enters on the next beat, leaves on the next bar line
    on = !!on; if (on === tacoOn) return; tacoOn = on; tacoIdle = 0; if (!eng || !cur) return; const now = nowT();
    if (on) { cur.reqs = cur.reqs.filter((r) => r.k !== 'untaco'); cur.ask({ k: 'taco', at: cur.timeTo(now + .06) }); } else { cur.reqs = cur.reqs.filter((r) => r.k !== 'taco'); if (cur.taco) cur.ask({ k: 'untaco', at: now }); }
  },
  /** n MIDI notes from `lo` up that belong to the chord sounding now (the song's key chord when nothing plays): SFX pitched to the song (MAX-180). */
  chordTones(lo, n) {
    const P = eng && cur && cur.clock.length ? cur : null, c = P ? P.at(nowT()) : null, song = P ? P.song : S.title, tr = c ? c.tr : 0, ch = c ? c.c : chordOf(song.key + (song.scale === 'maj' ? '' : 'm')), out = [];
    for (let m = lo; out.length < n && m < lo + 36; m++) if (ch.iv.some((x) => (((ch.root + x + tr) % 12) + 12) % 12 === m % 12)) out.push(m); return out;
  },
  stinger(name, o) {
    if (!eng || eng.ctx.state === 'suspended') return; const now = nowT(); if (now - (stingLast[name] || -9) < (name === 'fire' ? 2.5 : .07)) return; stingLast[name] = now;
    let t = now + .005; if (cur && cur.clock.length && o && o.beat) { const c = cur.at(now); t = c.t + Math.ceil((t - c.t) / c.d) * c.d; } // on the next beat
    else if (cur && cur.clock.length) { const c = cur.at(now), g = c.d / 8, q = c.t + Math.ceil((t - c.t) / g) * g; if (q - t < .07) t = q; } // snap to the next 32nd when it is imperceptibly close
    sting(eng, cur, name, t, o);
  },
  setPaused(on) { if (!eng || on === paused) return; paused = on; const t = nowT(); eng.lp.frequency.cancelScheduledValues(t); eng.lp.frequency.setTargetAtTime(on ? 420 : 20000, t, on ? .07 : .12); eng.lp.Q.setTargetAtTime(on ? 3 : .5, t, .05); eng.out.gain.setTargetAtTime(on ? .6 : 1, t, .08); },
  get beat() {
    if (!eng || !cur || !cur.clock.length) return idle(); // silent clock so visuals can bob before unlock and between tracks
    const c0 = eng.ctx, now = c0.currentTime - (c0.outputLatency || c0.baseLatency || 0), c = cur.at(now); return Math.max(0, c.b + (now - c.t) / c.d);
  },
  get bpm() { return cur ? cur.song.bpm * cur.mul : 120; }, get track() { return curName; }, get intensity() { return level(); }, get section() { return cur && cur.cur ? cur.cur.sec : ''; }, get isMax() { return !!(cur && cur.max); }, get isTaco() { return !!(cur && cur.taco); },
  async renderOffline(track, seconds, o) { // o: {intensity, max, maxAt, maxEnd, tacoAt, tacoEnd, world, sampleRate, tension, stingers:[[t,name,opt]], from:formIndex}
    await ready; commit(); rr = 0; o = o || {}; const sr = o.sampleRate || 44100, ctx = new OfflineAudioContext(2, Math.ceil(seconds * sr), sr), en = new Engine(ctx, ctx.destination), p = new Player(en, songFor(track, o), .02, { I: o.intensity == null ? .7 : o.intensity, log: o.log });
    if (o.from) p.fi = o.from; if (o.max) { p.max = true; p.tr = 2; } if (o.taco) p.ask({ k: 'taco', at: 0 }); if (o.tension) { p.ten = o.tension; en.tempoMul = 1.06; } en.players.push(p);
    const ev = (o.stingers || []).slice(), Q = .25; let m1 = o.maxAt, m2 = o.maxEnd, c1 = o.tacoAt, c2 = o.tacoEnd;
    const chunk = (t) => { if (m1 != null && t >= m1) { const at = p.timeTo(t + .42); p.ask({ k: 'max', at }); p.roll = true; en.riser(t + .02, at); m1 = null; } if (m2 != null && t >= m2) { p.ask({ k: 'calm', at: p.timeTo(t + .1) }); m2 = null; } if (c1 != null && t >= c1) { p.ask({ k: 'taco', at: p.timeTo(t + .06) }); c1 = null; } if (c2 != null && t >= c2) { p.ask({ k: 'untaco', at: t }); c2 = null; } while (ev.length && ev[0][0] < t + Q) { const [a, n, x] = ev.shift(); en.update(a); sting(en, p, n, Math.max(a, t), x); } en.update(Math.min(seconds, t + Q + .1)); };
    chunk(0); if (ctx.suspend) for (let t = Q; t < seconds - .01; t += Q) ctx.suspend(t).then(() => { chunk(t); ctx.resume(); }); else for (let t = Q; t < seconds; t += Q) chunk(t);
    const b = await ctx.startRendering(); b.stats = { voices: en.peakVoices, dropped: en.dropped }; return b;
  },
  ready, get recorded() { return !!REC.d.kick; },
  /** The concert (MAX-071): who is on stage. null = everybody (the default). Parts come in or drop out on the next beat. */
  setBand(list) { band = list ? new Set(list) : null; if (cur) { cur.band = band; cur.rebuild = true; } },
  /** Beats since the current song began, as heard now; null before it has started. */
  get pos() { if (!eng || !cur || !cur.clock.length) return null; return api.beat - cur.b0; },
  /** Build the sounds a song needs now, before it plays (with what plays now kept). */
  prepare(track) { const s = songFor(track); if (s) plan([s, cur && cur.song, S.results, S.map]); },
  /** Where a song's sections start and where its tune has notes, in beats from its start: { bpm, beats, secs:[{ sec, b, bars }], notes:[{ b, a, n, sec }] }. */
  layout(track) {
    const s = songFor(track); if (!s) return null; const secs = [], notes = []; let b = 0;
    for (const f of s.form) {
      const q = f.split('+')[0], sd = s.secs[q] || s.secs[base(q)], nb = chordsOf(sd.ch, s.spb).length; secs.push({ sec: f, b, bars: nb });
      const tr = +(f.split('+')[1] || 0), mel = [s.parts.find((p) => p.lead), ...s.parts.filter((p) => p.chart)].filter(Boolean);
      for (const p of mel) { const on = pick(p.on, q); if (typeof on !== 'string') continue; const bars = parse(on, s.spb); for (let bar = 0; bar < nb; bar++) for (const e of bars[bar % bars.length]) if (e.n != null) notes.push({ b: b + bar * 4 + e.k * 4 / s.spb, a: e.a, n: e.n + tr, d: e.d * 4 / s.spb, sec: f, by: p.who || 'tune' }); }
      b += nb * 4;
    }
    notes.sort((x, y) => x.b - y.b); return { bpm: s.bpm, beats: b, secs, notes };
  },
  _: { REC, unpack, S, songFor, uses, plan, stats, queue: () => queue.length, keyOf, tacoSong, buildBar, parse, chordsOf, SCALE, pcOf, chordAt, rng, KIT, INS, MOTIF, cache, sample, drum },
};
const worldId = (w) => { if (w == null) w = MAX.game && MAX.game.world; if (w && typeof w === 'object') w = w.id; return typeof w === 'number' ? WORLDS[w] || 'diner' : WORLDS.includes(w) ? w : 'diner'; };

// Director: turns the state of the kitchen into one smoothed intensity number plus a few switches.
let subbed = false, lastMode = null, ended = false;
const demo = () => !!(MAX.ui && MAX.ui.demo); // attract mode keeps the title song
function ingame() { const g = MAX.game; return !!g && /^(play|pause)/.test(g.mode || '') && !demo(); }
function target() {
  const g = MAX.game, cs = (g.customers || []).filter((c) => c && (!c.state || c.state === 'wait')); let low = 1;
  for (const c of cs) { const p = c.patience != null ? c.patience : 1, m = c.maxPatience || c.patienceMax || c.time || (p > 1 ? p : 1); low = Math.min(low, clamp(p / m, 0, 1)); }
  const fires = (g.stations || []).reduce((n, s) => n + (s && (s.fire > 0 || s.fire === true) ? 1 : 0), 0);
  let x = .4 + Math.min(.28, (g.streak || 0) * .035) + Math.min(.16, cs.length * .04) + (cs.length ? (1 - low) * .16 : 0) + Math.min(.14, fires * .07);
  if (!g.endless && g.timeLeft != null && g.timeLeft < 30) x += .12; const b = g.boss; if (b) { const hp = b.hpMax || b.maxHp || b.maxhp ? b.hp / (b.hpMax || b.maxHp || b.maxhp) : b.hp; x += .15 + .3 * (1 - clamp(hp == null ? 1 : hp, 0, 1)); } return clamp(x, 0, 1);
}
function director(now) {
  if (now - lastDir < .1) return; const dt = Math.min(.5, now - lastDir); lastDir = now; subscribe(); const g = MAX.game;
  if (g && g.mode !== lastMode) { lastMode = g.mode; api.setPaused(g.mode === 'pause'); }
  let ten = 0;
  if (ingame()) {
    const x = target(); smooth += (x - smooth) * (1 - Math.exp(-dt / (x > smooth ? 1.6 : 5))); // rises in a couple of seconds, relaxes slowly
    if (g.timeLeft != null && g.timeLeft > 0 && g.timeLeft <= 20 && !g.endless) ten = clamp(1 - g.timeLeft / 20, .1, 1);
  } else if (S[curName] && S[curName].rest) smooth += (S[curName].rest - smooth) * .1;
  if (wantTension != null) ten = wantTension; eng.tempoMul = 1 + ten * .09;
  if (!tacoOn || !g || g.mode !== 'play' || g.tacoTime == null || g.tacoTime > 0) tacoIdle = 0; else if ((tacoIdle += dt) > .6) api.setTaco(false); // never strand the band if taco_end got lost
  if (cur) { cur.I = level(); cur.ten = ten; }
  foresee();
}
// Which songs can start next, nearest first: what plays now, then where this screen leads. Re-planned whenever the answer changes.
let planKey = '';
function foresee() {
  if (!curName && planKey) return; // between songs (a shift just ended): keep what is planned until the next song is chosen
  const ui = MAX.ui || {}, g = MAX.game || {}, P = MAX.progress, t = curName || 'title'; let w = worldId(t === 'boss' ? curOpt.world : undefined), boss = g.shift === 2;
  const nx = () => { try { const n = P && P.next && P.next(); if (n) { w = WORLDS[n.world] || w; boss = n.shift === 2; } } catch (e) { /* progress is optional */ } };
  if (ui.screen === 'map' && ui.data && ui.data.sel) { w = WORLDS[ui.data.sel.w] || w; boss = ui.data.sel.s === 2; } else if (t === 'title' || t === 'results') nx();
  const shift = boss ? 'boss' : w, next = { title: ['map', shift], map: [shift, 'title'], results: ['map', shift], boss: ['results', 'map'] }[t] || ['results', 'map'];
  const names = [t === 'boss' ? 'boss' : t, ...next], key = names.join() + w; if (key === planKey) return; planKey = key;
  plan(names.map((n) => (n === 'boss' ? bossSong(w) : songFor(n))));
}
function subscribe() {
  if (subbed || typeof MAX.on !== 'function') return; subbed = true;
  const on = (e, f) => MAX.on(e, (d) => { try { if (!demo()) f(d || {}); } catch (x) { console.warn('music', e, x); } }), st = (n, o) => api.stinger(n, o), isMax = (q) => q === 'max' || q === 3 || (typeof q === 'number' && q >= 1 && q !== 1 && q !== 2);
  on('shiftstart', () => { ended = false; hold = 0; maxOn = tacoOn = false; smooth = .42; wantIntensity = null; if (!cur) curName = null; const g = MAX.game || {}, boss = g.boss || (g.level && g.level.boss && !g.endless); if (cur && curName === worldId()) { cur.stop(nowT() + .02, .05); drop(); curName = null; } if (boss && eng) hold = nowT() + 1.9; api.play(boss ? 'boss' : worldId(), { world: worldId() }); });
  on('pull', (d) => { if (d.q === 'perfect') st('perfect'); else if (d.q === 'max') st('max'); });
  on('combo', (d) => { if (d.n > 1) st('combo', { n: d.n - 1 }); }); on('combobreak', () => st('combobreak'));
  on('serve', (d) => { if (d.allMax || isMax(d.q)) st('allmax'); }); on('customer_lost', () => st('lost')); on('burnt', () => st('fire'));
  on('maxready', () => st('maxready')); on('maxstart', () => api.setMax(true)); on('maxend', () => api.setMax(false)); on('taco_catch', () => api.setTaco(true)); on('taco_end', () => api.setTaco(false));
  on('boss_in', () => { st('bossin'); if (eng) hold = nowT() + 1.9; api.play('boss', { world: worldId() }); }); on('boss_hit', () => st('bosshit')); on('boss_attack', () => st('bossattack'));
  on('boss_defeat', () => { st('bossdown'); if (eng) hold = nowT() + 2.8; });
  on('tick', (d) => { if (d.left <= 5 && d.left > 0) st('tick', { n: d.left }); });
  on('shiftend', (d) => { if (ended) return; ended = true; maxOn = tacoOn = false; const win = (d.stars || 0) > 0, n = eng ? nowT() : 0; const p = cur; if (n >= hold || !win) { st(win ? 'win' : 'fail'); if (eng) hold = n + (win ? 1.9 : 2.2); } if (p) { p.stop(n + .02, .08); drop(); } pend = null; curName = null; });
  on('star', (d) => st('star', { n: d.n || d.i || 1 }));
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', subscribe);
plan([songFor('title')]); // the title song first; the director plans the rest as screens and worlds change
})();
