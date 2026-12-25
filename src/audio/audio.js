// Audio: context, buses, every SFX and the cooker loops. Music lives in js/audio/music.js. Owner: agent 6.
// SFX for perfect/max/combo are deliberately percussive: the music engine plays the in-key stingers.
(function () {
  'use strict';
  const MAX = window.MAX || (window.MAX = {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rnd = (a, b) => a + Math.random() * (b - a);

  // ---------------------------------------------------------------- buffers
  function noiseBuf(ac, sec) { const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  /** Seamless loop: the tail is cross-faded into the head. */
  function loopBuf(ac, sec, gen) {
    const sr = ac.sampleRate, n = Math.floor(sr * sec), x = Math.floor(sr * 0.2), raw = new Float32Array(n + x), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    gen(raw, sr); let pk = 0; for (let i = 0; i < n; i++) { const k = i < x ? i / x : 1; d[i] = raw[i] * Math.sqrt(k) + (i < x ? raw[n + i] * Math.sqrt(1 - k) : 0); pk = Math.max(pk, Math.abs(d[i])); }
    for (let i = 0; i < n; i++) d[i] *= 0.9 / (pk || 1); return b;
  }
  const pops = (r, sr, rate, len, vol, f) => { const n = r.length; for (let k = 0; k < (n / sr) * rate; k++) { const at = Math.floor(Math.random() * n), L = Math.floor(sr * len * rnd(0.4, 1.4)), v = vol * Math.pow(Math.random(), 2), w = (f * rnd(0.6, 1.6) * 6.283) / sr; for (let i = 0; i < L && at + i < n; i++) r[at + i] += v * Math.sin(i * w) * Math.pow(1 - i / L, 2) * Math.min(1, i / 8); } };
  const hiss = (r, vol, lp, hp) => { let a = 0, h = 0; for (let i = 0; i < r.length; i++) { a += (Math.random() * 2 - 1 - a) * lp; h += (a - h) * hp; r[i] += (a - h) * vol; } };
  const LOOPS = {
    pan: { v: 0.2, f: 5200, gen: (r, sr) => { hiss(r, 0.5, 0.7, 0.25); pops(r, sr, 45, 0.006, 0.9, 2600); } },
    pot: { v: 0.34, f: 1500, gen: (r, sr) => { hiss(r, 0.18, 0.06, 0.004); pops(r, sr, 22, 0.07, 0.8, 260); pops(r, sr, 14, 0.04, 0.5, 520); } },
    grill: { v: 0.24, f: 3400, gen: (r, sr) => { hiss(r, 0.4, 0.35, 0.06); pops(r, sr, 26, 0.012, 1, 1200); } },
    fryer: { v: 0.2, f: 7000, gen: (r, sr) => { hiss(r, 0.5, 0.95, 0.5); pops(r, sr, 90, 0.01, 0.8, 1900); } },
    oven: { v: 0.34, f: 520, gen: (r, sr) => { hiss(r, 0.8, 0.03, 0.002); for (let i = 0; i < r.length; i++) r[i] *= 0.8 + 0.2 * Math.sin((i / sr) * 6.283 * 2); } },
    fire: { v: 0.5, f: 2600, gen: (r, sr) => { hiss(r, 0.7, 0.08, 0.004); hiss(r, 0.12, 0.6, 0.2); pops(r, sr, 16, 0.016, 0.9, 900); } },
  };

  // ---------------------------------------------------------------- kit: bound to one context so it can render offline too
  function makeKit(ac, out) {
    const white = noiseBuf(ac, 2); let voices = 0;
    const route = (g, pan) => { if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -0.8, 0.8); g.connect(p); p.connect(out); return p; } g.connect(out); return null; };
    function env(g, t, a, d, v) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, d / 4.5); }
    function play(src, g, t, stop, extra) { voices++; src.start(t); src.stop(stop); src.onended = () => { voices--; src.disconnect(); g.disconnect(); extra.forEach((n) => n && n.disconnect()); }; }
    /** Pitched voice. f→f2 glide over d. */
    function tone(t, o) { if (voices > 56) return; const s = ac.createOscillator(), g = ac.createGain(), a = o.a || 0.003, d = o.d || 0.15; s.type = o.w || 'sine'; s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.g || d)); let last = s, fl = null, l = null, lg = null; if (o.lp) { fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lp2) fl.frequency.exponentialRampToValueAtTime(o.lp2, t + d); fl.Q.value = o.q || 1; s.connect(fl); last = fl; } if (o.vib) { l = ac.createOscillator(); lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vd || o.f * 0.05; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + a + d * 1.6); } env(g, t, a, d, o.v); last.connect(g); const p = route(g, o.p); play(s, g, t, t + a + d * 1.6, [fl, l, lg, p]); }
    /** Filtered noise voice. */
    function noise(t, o) { if (voices > 56) return; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), a = o.a || 0.002, d = o.d || 0.1; s.buffer = white; s.loop = true; f.type = o.w || 'bandpass'; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + a + d); f.Q.value = o.q || 0.8; env(g, t, a, d, o.v); s.connect(f); f.connect(g); const p = route(g, o.p); voices++; s.start(t, Math.random() * 1.5); s.stop(t + a + d * 1.6); s.onended = () => { voices--; s.disconnect(); f.disconnect(); g.disconnect(); if (p) p.disconnect(); }; }
    // ---- The mallet (MAX-180): the game's chimes are one warm instrument, a soft vibraphone/marimba made by FM. A sine whose brightness
    // (a modulator at the same pitch, index o.b) lasts only the first 50 ms, a quiet wooden 4th partial for the strike, a low-pass so nothing
    // pierces, and a send to a small stereo room. Pitches come from the chord the music plays now (chord()), so every chime is in the song.
    const room = ac.createConvolver(), roomIn = ac.createGain();
    { const sr = ac.sampleRate, n = Math.floor(sr * 0.8), ir = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.3; d[i] = lp * Math.exp(-i / (sr * 0.17)) * Math.min(1, i / (sr * 0.006)); } } room.buffer = ir; }
    roomIn.gain.value = 0.55; roomIn.connect(room); room.connect(out);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    /** n notes of the chord sounding now, from MIDI lo up (C major before any music). */
    const chord = (lo, n) => { try { const c = MAX.music && MAX.music.chordTones && MAX.music.chordTones(lo, n); if (c && c.length === n) return c; } catch (e) { /* no music yet */ } const out = []; for (let m = lo; out.length < n; m++) if ([0, 4, 7].includes(m % 12)) out.push(m); return out; };
    /** One mallet note. o: {f, v, d (ring), b (brightness 0..3), r (modulator ratio, 1 warm, 1.41 woody), wet, lp, f2 (pitch drop to), p} */
    function mallet(t, o) {
      if (voices > 56) return; const f = o.f, d = o.d || 0.45, car = ac.createOscillator(), mod = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), lp = ac.createBiquadFilter(), w = ac.createGain(), stop = t + 0.005 + d * 1.6;
      car.frequency.setValueAtTime(f, t); if (o.f2) car.frequency.exponentialRampToValueAtTime(o.f2, t + d * 0.6); mod.frequency.setValueAtTime(f * (o.r || 1), t);
      const ix = (o.b == null ? 1.2 : o.b) * f * (o.r || 1); mg.gain.setValueAtTime(ix, t); mg.gain.setTargetAtTime(0, t + 0.004, 0.018); mod.connect(mg); mg.connect(car.frequency);
      lp.type = 'lowpass'; lp.frequency.value = o.lp || Math.min(4200, f * 7); lp.Q.value = 0.5; env(g, t, 0.005, d, o.v); car.connect(lp); lp.connect(g);
      const pn = route(g, o.p); w.gain.value = o.wet == null ? 0.3 : o.wet; g.connect(w); w.connect(roomIn); mod.start(t); mod.stop(stop); play(car, g, t, stop, [mod, mg, lp, w, pn]);
      if (o.v > 0.02) tone(t, { f: f * 4, d: 0.025, v: o.v * 0.1, p: o.p }); // the strike
    }
    /** A soft sparkle an octave or two above: two quiet chord tones, barely there. */
    const sparkle = (t, v, p, lo) => chord(lo || 79, 2).forEach((m, i) => mallet(t + i * 0.03, { f: hz(m), v: v * (i ? 0.7 : 1), d: 0.4, b: 0.4, wet: 0.5, p: (p || 0) + (i ? 0.3 : -0.3) }));
    const boom = (t, v, f, d, p) => { tone(t, { f: f || 150, f2: 38, g: (d || 0.3) * 0.5, d: d || 0.3, v, p }); };
    const click = (t, v, f, p) => noise(t, { w: 'bandpass', f: f || 3000, q: 1.5, d: 0.025, v, p });
    const clap = (t, v, p) => { for (let i = 0; i < 3; i++) noise(t + i * 0.011, { f: 1500, q: 1.1, d: i === 2 ? 0.13 : 0.02, v, p }); };
    const shing = (t, v, p) => sparkle(t, v * 0.5, p, 79); // MAX-180: the old metal shing is the mallet's sparkle now
    const cheer = (t, v, d) => { for (const [f, q] of [[700, 1.6], [1250, 2], [2300, 1.4]]) noise(t, { f, f2: f * 1.15, q, a: d * 0.22, d: d, v: v * 0.8 }); for (let i = 0; i < 14 * d; i++) click(t + rnd(0.05, d * 0.9), v * rnd(0.2, 0.6), rnd(1100, 2100), rnd(-0.7, 0.7)); for (let i = 0; i < 4; i++) { const f = rnd(420, 760); tone(t + rnd(0, d * 0.4), { w: 'sawtooth', f, f2: f * 1.5, lp: 1800, d: 0.3, a: 0.07, v: v * 0.09, p: rnd(-0.7, 0.7) }); } };
    const growl = (t, v, f, d) => { for (const k of [1, 1.013, 0.5]) tone(t, { w: 'sawtooth', f: f * k, f2: f * k * 0.55, g: d, d, a: 0.07, lp: 900, lp2: 220, q: 5, vib: 27, vd: f * 0.22, v: v * 0.5 }); noise(t, { f: 520, f2: 170, q: 1.2, a: 0.07, d, v: v * 0.8 }); };

    // Each recipe: (t, o, p) with p = pan. o.n = combo / tier, o.q = quality.
    const R = {
      grab(t, o, p) { tone(t, { f: 260, f2: 620, g: 0.05, d: 0.08, v: 0.26, p }); click(t, 0.18, 2400, p); },
      drop(t, o, p) { tone(t, { f: 230, f2: 95, g: 0.06, d: 0.1, v: 0.36, p }); click(t, 0.2, 1100, p); if (o.station === 'trash') { noise(t + 0.05, { f: 420, d: 0.16, v: 0.3, p }); tone(t + 0.17, { w: 'sawtooth', f: 130, f2: 70, lp: 600, d: 0.17, v: 0.22, vib: 30, vd: 25, p }); } },
      throw(t, o, p) { noise(t, { f: 500, f2: 2700, q: 1.6, a: 0.05, d: 0.16, v: 0.4, p }); tone(t, { w: 'triangle', f: 300, f2: 820, g: 0.16, d: 0.16, v: 0.16, p }); },
      catch(t, o, p) { clap(t, 0.28, p); tone(t, { f: 190, f2: 90, d: 0.09, v: 0.34, p }); },
      chop(t, o, p) { const k = Math.pow(2, Math.min(o.n || 0, 14) / 14), c = o.crit; tone(t, { w: 'triangle', f: 330 * k, f2: 120 * k, g: 0.045, d: 0.07, v: 0.42, p }); click(t, 0.5, 2100 * k, p); noise(t, { w: 'highpass', f: 5000, d: 0.02, v: 0.16, p }); if (c) { shing(t, 0.11, p); clap(t, 0.16, p); } },
      chopdone(t, o, p) { for (let i = 0; i < 3; i++) { tone(t + i * 0.045, { w: 'triangle', f: 330 + i * 130, f2: 150 + i * 60, d: 0.06, v: 0.3, p }); click(t + i * 0.045, 0.3, 2100 + i * 700, p); } },
      cookstart(t, o, p) { noise(t, { w: 'highpass', f: 2600, f2: 5200, a: 0.012, d: 0.42, v: o.cooker === 'oven' ? 0.08 : 0.26, p }); if (o.cooker === 'pot') for (let i = 0; i < 3; i++) tone(t + i * 0.06, { f: 260 + i * 60, f2: 620 + i * 70, d: 0.06, v: 0.22, p }); else if (o.cooker === 'oven') { boom(t, 0.3, 110, 0.16, p); click(t, 0.22, 700, p); } else tone(t, { f: 210, f2: 110, d: 0.07, v: 0.22, p }); },
      stage_good(t, o, p) { click(t, 0.26, 1700, p); tone(t, { w: 'triangle', f: 900, d: 0.09, v: 0.15, p }); },
      stage_perfect(t, o, p) { shing(t, 0.2, p); click(t, 0.3, 4200, p); click(t + 0.07, 0.22, 5200, p); },
      stage_max(t, o, p) { for (let i = 0; i < 6; i++) click(t + i * 0.042, 0.2 + i * 0.05, 1900 + i * 620, p); noise(t, { f: 700, f2: 5200, q: 1.4, a: 0.22, d: 0.1, v: 0.28, p }); },
      pull_good(t, o, p) { noise(t, { f: 900, f2: 2600, d: 0.12, v: 0.26, p }); click(t, 0.25, 1500, p); },
      pull_perfect(t, o, p) { clap(t, 0.3, p); shing(t + 0.01, 0.24, p); boom(t, 0.32, 170, 0.16, p); },
      pull_max(t, o, p) { boom(t, 0.75, 210, 0.55, p); noise(t, { w: 'lowpass', f: 5200, f2: 260, d: 0.6, v: 0.5, p }); clap(t, 0.4, p); shing(t + 0.03, 0.26, p); for (let i = 0; i < 9; i++) click(t + 0.12 + i * 0.045 + rnd(0, 0.02), 0.22 * (1 - i / 11), rnd(2400, 6500), rnd(-0.6, 0.6)); },
      pull_raw(t, o, p) { tone(t, { w: 'square', f: 190, f2: 140, lp: 800, d: 0.1, v: 0.14, p }); },
      burnt(t, o, p) { noise(t, { w: 'lowpass', f: 2600, f2: 240, d: 0.5, v: 0.4, p }); tone(t, { w: 'sawtooth', f: 320, f2: 75, lp: 1100, g: 0.45, d: 0.45, v: 0.22, p }); },
      fire(t, o, p) { noise(t, { w: 'lowpass', f: 340, f2: 2100, a: 0.11, d: 0.5, v: 0.6, p }); boom(t, 0.42, 130, 0.4, p); for (let i = 0; i < 3; i++) tone(t + i * 0.15, { w: 'square', f: i % 2 ? 620 : 830, lp: 2200, d: 0.1, v: 0.12, p }); },
      spray(t, o, p) { noise(t, { w: 'highpass', f: 1900, a: 0.02, d: 0.15, v: 0.17, p }); },
      extinguish(t, o, p) { noise(t, { w: 'highpass', f: 5200, f2: 900, a: 0.01, d: 0.6, v: 0.34, p }); tone(t + 0.1, { f: 420, f2: 190, d: 0.16, v: 0.16, p }); },
      plate(t, o, p) { const ns = chord(55, 2); noise(t, { w: 'lowpass', f: 1400, d: 0.03, v: 0.16, p }); mallet(t, { f: hz(ns[0]), v: 0.075, d: 0.22, b: 1.6, r: 1.41, wet: 0.15, p }); if (o.done) mallet(t + 0.08, { f: hz(ns[1]), v: 0.08, d: 0.35, b: 1, p }); }, // a wooden tok, and a second note when the dish is complete
      serve(t, o, p) { // MAX-180: the plate lands (a soft tap), then the mallet rolls up the chord; a combo starts each roll a chord tone higher
        const n = Math.min(o.n || 1, 5), q = o.q, k = q === 'max' || o.trick || q === 'perfect' ? 3 : 2, ns = chord(60, 3 + n).slice(n - 1, n - 1 + k);
        noise(t, { w: 'lowpass', f: 900, d: 0.05, v: 0.22, p }); tone(t, { f: 180, f2: 110, d: 0.06, v: 0.14, p });
        ns.forEach((m, i) => mallet(t + 0.06 + i * 0.065, { f: hz(m), v: 0.11 - i * 0.01, d: 0.5, b: 1.2, p: (p || 0) + (i - 1) * 0.15 }));
        if (q === 'max' || o.trick) { sparkle(t + 0.25, 0.05, p, ns[ns.length - 1] + 12); cheer(t + 0.05, 0.26, 1.2); } else if (q === 'perfect') { sparkle(t + 0.22, 0.03, p, ns[ns.length - 1] + 12); cheer(t + 0.05, 0.12, 0.7); } },
      // The concert (MAX-180): a plate served on the beat is a soft mallet note in the song's chord, not a ding. Sine and a quiet octave, low-passed,
      // gone in a fifth of a second, well under the music. o.notes: MIDI notes (MAX.music.chordTones), o.q: max | perfect | good.
      beat(t, o, p) { // the concert: o.note (MIDI, a chord tone that climbs with the streak), o.q
        const m = o.note || chord(60, 1)[0], q = o.q, v = q === 'max' ? 0.13 : q === 'perfect' ? 0.115 : 0.095; mallet(t, { f: hz(m), v, d: 0.5, b: q === 'good' ? 0.8 : 1.3, p });
        if (q === 'max') sparkle(t + 0.01, 0.045, p, m + 12); else if (q === 'perfect') sparkle(t + 0.01, 0.025, p, m + 12); },
      /** A burnt plate in the concert: a soft low thud (Flambe's SORRY! is the music's). */
      beat_miss(t, o, p) { const m = (o.note || 60) - 12; mallet(t, { f: hz(m), f2: hz(m) * 0.92, v: 0.12, d: 0.13, b: 2, r: 1.41, wet: 0.15, lp: 900, p }); noise(t, { w: 'lowpass', f: 500, d: 0.05, v: 0.1, p }); }, // a friendly bonk
      trick(t) { noise(t, { f: 400, f2: 3400, a: 0.16, d: 0.12, v: 0.34 }); clap(t + 0.2, 0.34); },
      wrong(t, o, p) { for (const d of [0, 0.15]) { tone(t + d, { w: 'sawtooth', f: 150, lp: 900, d: 0.13, v: 0.26, p }); tone(t + d, { w: 'sawtooth', f: 159, lp: 900, d: 0.13, v: 0.26, p }); } },
      deny(t, o, p) { tone(t, { w: 'square', f: 170, f2: 130, lp: 700, d: 0.08, v: 0.18, p }); },
      customer_in(t, o, p) { const ns = chord(67, 2); mallet(t, { f: hz(ns[1]), v: 0.075, d: 0.4, b: 0.9, p }); mallet(t + 0.14, { f: hz(ns[0]), v: 0.07, d: 0.5, b: 0.9, p }); }, // the shop door's two-note bell
      customer_lost(t, o, p) { tone(t, { w: 'sawtooth', f: 280, f2: 85, lp: 900, g: 0.5, d: 0.5, a: 0.03, vib: 7, vd: 14, v: 0.3, p }); noise(t + 0.34, { w: 'lowpass', f: 800, d: 0.14, v: 0.5, p }); },
      combo(t, o) { const n = Math.min(o.n || 1, 10); for (let i = 0; i < 2; i++) click(t + i * 0.05, 0.26, 1400 + n * 330 + i * 600); noise(t, { f: 900 + n * 200, f2: 2400 + n * 400, a: 0.07, d: 0.06, v: 0.2 }); },
      combobreak(t) { for (let i = 0; i < 8; i++) tone(t + i * 0.02, { f: rnd(1400, 3600), d: 0.12, v: 0.07, p: rnd(-0.6, 0.6) }); noise(t, { w: 'highpass', f: 3000, d: 0.22, v: 0.28 }); tone(t, { w: 'triangle', f: 330, f2: 70, g: 0.4, d: 0.4, v: 0.3 }); },
      combosave(t) { boom(t, 0.3, 240, 0.15); shing(t, 0.14); },
      maxready(t) { for (let i = 0; i < 4; i++) { boom(t + i * 0.09, 0.18 + i * 0.06, 110 + i * 35, 0.09); click(t + i * 0.09, 0.22, 1800 + i * 700); } },
      maxstart(t) { noise(t, { f: 300, f2: 6200, q: 1.1, a: 0.24, d: 0.12, v: 0.38 }); boom(t + 0.26, 0.85, 260, 0.9); noise(t + 0.26, { w: 'lowpass', f: 8000, f2: 200, d: 1.1, v: 0.5 }); clap(t + 0.26, 0.4); shing(t + 0.28, 0.3); cheer(t + 0.3, 0.26, 1.5); },
      maxend(t) { noise(t, { f: 4200, f2: 260, q: 1.2, a: 0.02, d: 0.65, v: 0.32 }); boom(t + 0.1, 0.32, 120, 0.35); },
      boss_in(t) { for (let i = 0; i < 3; i++) { boom(t + i * 0.42, 0.75, 95, 0.4); noise(t + i * 0.42, { w: 'lowpass', f: 420, d: 0.25, v: 0.42 }); } growl(t + 1.25, 0.62, 98, 1.3); },
      boss_hit(t, o, p) { const k = o.q === 'max' ? 1 : o.q === 'perfect' ? 0.8 : 0.6; boom(t, 0.75 * k, 180, 0.3, p); clap(t, 0.34 * k, p); noise(t + 0.05, { f: 420, f2: 190, q: 2, d: 0.13, v: 0.4 * k, p }); tone(t + 0.11, { w: 'sawtooth', f: 165, f2: 95, lp: 620, d: 0.2, vib: 22, vd: 30, v: 0.3 * k, p }); },
      boss_wind(t) { growl(t, 0.34, 70, 0.7); for (let i = 0; i < 4; i++) tone(t + i * 0.14, { w: 'square', f: 440, lp: 1500, d: 0.07, v: 0.12 }); },
      boss_attack(t) { growl(t, 0.62, 125, 0.75); boom(t + 0.1, 0.75, 130, 0.55); noise(t + 0.1, { w: 'lowpass', f: 1500, f2: 120, d: 0.6, v: 0.42 }); },
      boss_defeat(t) { growl(t, 0.6, 150, 1.5); for (let i = 0; i < 6; i++) { boom(t + 0.35 + i * 0.17, 0.5, 170 - i * 12, 0.3, i % 2 ? 0.4 : -0.4); noise(t + 0.35 + i * 0.17, { w: 'lowpass', f: 3200, f2: 200, d: 0.26, v: 0.3 }); } cheer(t + 1.3, 0.4, 2.4); },
      gimmick(t, o) { if (o.kind === 'quake') { noise(t, { w: 'lowpass', f: 160, f2: 80, a: 0.15, d: 1.4, v: 0.8 }); for (let i = 0; i < 9; i++) click(t + 0.1 + i * 0.12, 0.2, rnd(800, 2600), rnd(-0.6, 0.6)); } else if (o.kind === 'flare') { noise(t, { w: 'lowpass', f: 300, f2: 2600, a: 0.2, d: 0.55, v: 0.5 }); boom(t + 0.2, 0.36, 140, 0.35); } else tone(t, { w: 'triangle', f: 240, f2: 420, d: 0.25, v: 0.16 }); },
      tick(t, o) { const u = (o.left || 9) <= 3; tone(t, { w: 'square', f: u ? 1250 : 940, lp: 2200, d: 0.045, v: u ? 0.17 : 0.12 }); click(t, 0.18, 2200); },
      shiftstart(t) { chord(60, 4).forEach((m, i) => mallet(t + i * 0.08, { f: hz(m), v: 0.1, d: 0.5, b: 1.1, p: -0.3 + i * 0.2 })); noise(t, { f: 600, f2: 2400, a: 0.1, d: 0.15, v: 0.14 }); },
      shiftend(t, o) { tone(t, { w: 'square', f: 1480, f2: 1400, lp: 3000, vib: 38, vd: 110, a: 0.01, d: 0.55, v: 0.14 }); tone(t, { w: 'square', f: 1560, lp: 3000, vib: 34, vd: 110, a: 0.01, d: 0.55, v: 0.1 }); if ((o.stars || 0) > 0) cheer(t + 0.45, 0.2 + 0.07 * o.stars, 1.1 + o.stars * 0.5); },
      step(t, o, p) { noise(t, { w: 'lowpass', f: rnd(500, 850), d: 0.045, v: 0.26, p }); },
      dash(t, o, p) { noise(t, { f: 650, f2: 2900, q: 1.1, a: 0.025, d: 0.15, v: 0.34, p }); tone(t, { f: 180, f2: 340, d: 0.09, v: 0.14, p }); },
      bump(t, o, p) { tone(t, { f: 190, f2: 430, g: 0.07, d: 0.16, vib: 18, vd: 60, v: 0.34, p }); click(t, 0.2, 800, p); },
      stun(t, o, p) { for (let i = 0; i < 4; i++) tone(t + i * 0.09, { f: i % 2 ? 950 : 1240, f2: 1100, d: 0.1, v: 0.12, p }); boom(t, 0.35, 160, 0.16, p); },
      singe(t, o, p) { noise(t, { w: 'highpass', f: 3200, d: 0.22, v: 0.26, p }); tone(t, { w: 'triangle', f: 480, f2: 980, g: 0.1, d: 0.14, v: 0.2, p }); },
      crash(t, o, p) { for (let i = 0; i < 7; i++) tone(t + rnd(0, 0.09), { f: rnd(1200, 3200), d: 0.14, v: 0.09, p }); noise(t, { w: 'highpass', f: 2400, d: 0.2, v: 0.3, p }); },
      wave(t) { for (let i = 0; i < 2; i++) boom(t + i * 0.16, 0.36, 150, 0.2); clap(t + 0.32, 0.3); },
      newrecipe(t) { noise(t, { f: 2200, f2: 4200, d: 0.12, v: 0.2 }); clap(t + 0.1, 0.18); shing(t + 0.12, 0.14); },
      taco_in(t, o, p) { for (let i = 0; i < 9; i++) noise(t + i * 0.055, { f: 1500 + i * 130, q: 1.2, a: 0.012, d: 0.035, v: 0.2, p }); chord(67, 6).forEach((m, i) => mallet(t + i * 0.05, { f: hz(m), v: 0.06, d: 0.3, b: 0.8, p: -0.5 + i * 0.2 })); },
      taco_catch(t, o, p) { for (let i = 0; i < 9; i++) { click(t + i * 0.021 + rnd(0, 0.009), 0.62 - i * 0.045, rnd(1200, 4200), p); noise(t + i * 0.024, { w: 'lowpass', f: rnd(900, 2400), d: 0.03, v: 0.4, p }); } boom(t, 0.6, 200, 0.22, p); shing(t + 0.12, 0.3, p); for (let i = 0; i < 9; i++) tone(t + 0.16 + i * 0.04, { f: rnd(1500, 3400), d: 0.2, v: 0.055, p: rnd(-0.6, 0.6) }); cheer(t + 0.15, 0.2, 1); },
      taco_miss(t, o, p) { noise(t, { f: 1700, f2: 320, q: 1.3, a: 0.04, d: 0.34, v: 0.24, p }); tone(t + 0.04, { f: 620, f2: 250, g: 0.36, d: 0.36, a: 0.03, vib: 8, vd: 18, v: 0.13, p }); },
      splash(t, o, p) { noise(t, { f: 1500, f2: 420, q: 0.9, d: 0.22, v: 0.36, p }); },
      ui_move(t) { click(t, 0.2, 2300); tone(t, { w: 'triangle', f: 640, d: 0.035, v: 0.11 }); },
      ui_ok(t) { click(t, 0.3, 1700); tone(t, { w: 'triangle', f: 520, f2: 1040, g: 0.05, d: 0.1, v: 0.24 }); },
      ui_back(t) { click(t, 0.2, 1200); tone(t, { w: 'triangle', f: 560, f2: 280, g: 0.06, d: 0.1, v: 0.22 }); },
      whoosh(t) { noise(t, { f: 380, f2: 2600, q: 1.1, a: 0.12, d: 0.22, v: 0.34 }); },
      card(t) { noise(t, { f: 2600, f2: 1100, q: 1, a: 0.01, d: 0.09, v: 0.34 }); click(t + 0.06, 0.3, 1500); tone(t + 0.06, { f: 180, f2: 90, d: 0.06, v: 0.24 }); },
      star(t, o) { boom(t, 0.5, 190, 0.25); clap(t, 0.28); shing(t + 0.01, 0.28); },
      count(t) { tone(t, { w: 'square', f: rnd(1050, 1180), lp: 3200, d: 0.022, v: 0.08 }); click(t, 0.1, 3600); },
      ready(t) { boom(t, 0.4, 170, 0.16); click(t, 0.34, 1100); tone(t, { w: 'triangle', f: 440, d: 0.15, v: 0.24 }); },
      go(t) { boom(t, 0.6, 230, 0.4); clap(t, 0.36); tone(t, { w: 'triangle', f: 880, lp: 2600, d: 0.36, v: 0.22 }); noise(t, { w: 'highpass', f: 4200, d: 0.3, v: 0.09 }); },
      stamp(t) { boom(t, 0.7, 140, 0.22); noise(t, { w: 'lowpass', f: 1400, d: 0.07, v: 0.5 }); click(t + 0.012, 0.3, 900); },
      cheer(t, o) { cheer(t, o.vol || 0.35, 1.6); },
    };
    return { ac, R, get voices() { return voices; } };
  }

  /** sfx → its limiter, + music → master → compressor → transparent-until-hot soft clip → out. */
  function makeBus(ac, o) {
    const sfx = ac.createGain(), music = ac.createGain(), master = ac.createGain(), comp = ac.createDynamicsCompressor(), clip = ac.createWaveShaper(), lim = ac.createWaveShaper();
    // MAX-180: the SFX get their own ceiling, so that many hits landing together (a rhythm game, a busy kitchen) never stack into a spike over the music.
    // A soft knee with no memory: untouched below 0.4 (-8 dBFS), then rounded off towards 0.56 (-5 dBFS). (A DynamicsCompressor adds its own make-up gain, which changes every quiet sound.)
    { const m = 2049, lc = new Float32Array(m); for (let i = 0; i < m; i++) { const x = (i / (m - 1)) * 2 - 1, v = Math.abs(x); lc[i] = Math.sign(x) * (v < 0.4 ? v : 0.4 + 0.16 * Math.tanh((v - 0.4) / 0.16)); } lim.curve = lc; lim.oversample = '4x'; }
    comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16;
    const n = 2049, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x), y = a < 0.6 ? a : 0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34); cv[i] = Math.sign(x) * y; } clip.curve = cv;
    if (o && o.noLimit) sfx.connect(master); else { sfx.connect(lim); lim.connect(master); } music.connect(master); master.connect(comp); comp.connect(clip); clip.connect(ac.destination);
    return { sfx, music, master, out: clip };
  }
  function makeLoop(ac, name, out) { const L = LOOPS[name], s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = loopBuf(ac, 2.6, L.gen); s.loop = true; f.type = 'lowpass'; f.frequency.value = L.f; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); return { g, f, L, n: 0, on: 0 }; }

  // ---------------------------------------------------------------- public object
  const TRIM = { music: 1.15, sfx: 1.15 }; // balance behind the sliders, set with tools/music-mix.mjs: music clearly present, hits about level with it or just above
  const vol = { music: 0.7, sfx: 0.9 }; let ac = null, bus = null, kit = null, loops = null, muted = false, inited = false, timer = 0;
  const last = {}, GAP = { step: 0.07, count: 0.03, ui_move: 0.03, spray: 0.09, drop: 0.03, customer_in: 0.1, stage_good: 0.08, deny: 0.12, bump: 0.12, boss_hit: 0.05, beat: 0.05, beat_miss: 0.08, serve: 0.05, plate: 0.04 };
  const ready = () => ac && ac.state === 'running';
  let held = false, engineOn = false, armed = false;
  function build() {
    if (ac) return true;
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return false;
    try { ac = new K({ latencyHint: 'interactive' }); bus = makeBus(ac); kit = makeKit(ac, bus.sfx); apply(0); loops = {}; for (const k in LOOPS) loops[k] = makeLoop(ac, k, bus.sfx); } catch (e) { ac = null; return false; }
    if (!timer) timer = setInterval(stir, 70);
    return true;
  }
  /** Start the music engine, once the context really runs: the title then starts on a live clock and its downbeat is not skipped by a late first tick. */
  function engine() {
    if (engineOn || !ac) return;
    if (ac.state !== 'running') { if (!armed) { armed = true; ac.addEventListener('statechange', () => { if (ac.state === 'running' && !held) engine(); }); } return; }
    engineOn = true; if (MAX.music && MAX.music.init) { try { MAX.music.init(ac, bus.music); } catch (e) { console.error('[music.init]', e); } } }
  const audio = (MAX.audio = {
    /** Subscribe to engine events. Idempotent; main.js calls it once everything is loaded. */
    init() { if (inited || typeof MAX.on !== 'function') return; inited = true; wire(); },
    /** Build the context, buses and cooker loops without a gesture. The browser keeps the context 'suspended' until a gesture; nothing is heard and no music engine runs yet. The splash calls this at load so a press only has to resume. */
    prepare() { audio.init(); return build(); },
    /** While held (splash waiting for the first press), the music engine is not started, so the song begins on a running clock, on its downbeat. */
    hold(b) { held = !!b; if (!held && ac) { engine(); wake(); } },
    /** Must be reached from a user gesture. Cheap to call on every key press. */
    unlock() { audio.init(); if (!build()) return; if (!held) engine(); wake(); },
    /** Play a one-shot. o: {x (logical px, pans), n, q, vol...}. Unknown names are ignored. */
    sfx(name, o) {
      if (!ready() || muted || !kit) return; const fn = Object.prototype.hasOwnProperty.call(kit.R, name) ? kit.R[name] : null; if (!fn) return;
      const t = ac.currentTime + 0.003; if (last[name] != null && t - last[name] < (GAP[name] || 0.02)) return; last[name] = t; o = o || {}; fn(t, o, typeof o.x === 'number' ? ((o.x - 800) / 800) * 0.6 : 0);
    },
    music(track) { if (MAX.music && MAX.music.play) MAX.music.play(track); },
    setIntensity(v) { if (MAX.music && MAX.music.setIntensity) MAX.music.setIntensity(v); },
    setMax(b) { if (MAX.music && MAX.music.setMax) MAX.music.setMax(b); },
    mute(b) { muted = !!b; apply(0.03); },
    volume(kind, v) { if (!(kind in vol)) return 0; if (typeof v === 'number' && isFinite(v)) { vol[kind] = clamp(v, 0, 1); apply(0.03); } return vol[kind]; },
    get muted() { return muted; }, get context() { return ac; }, get musicBus() { return bus && bus.music; }, get sfxBus() { return bus && bus.sfx; }, get output() { return bus && bus.out; },
    /** QA: render one SFX ('pull_max') or loop ('loop:pan') offline; resolves {peak, rms}, or with o.raw the left channel as numbers (tools/sfx-measure.mjs). Names list: audio.names(). */
    names() { const K = new OfflineAudioContext(1, 1, 44100); return Object.keys(makeKit(K, K.destination).R).concat(Object.keys(LOOPS).map((k) => 'loop:' + k)); },
    async renderOffline(names, sec, o) { const K = new OfflineAudioContext(2, Math.ceil(44100 * (sec || 3)), 44100), b = makeBus(K, o), k = makeKit(K, b.sfx); b.sfx.gain.value = (o && o.gain) || 1; for (const n of [].concat(names)) { if (n.startsWith('loop:')) makeLoop(K, n.slice(5), b.sfx).g.gain.value = LOOPS[n.slice(5)].v; else k.R[n](0.02, o || {}, 0); } const r = await K.startRendering(); if (o && o.raw) return Array.from(r.getChannelData(0)); let peak = 0, s = 0, end = 0; for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= 9)) return { peak: NaN, rms: NaN }; if (a > peak) peak = a; s += a * a; } end = Math.max(end, Math.abs(d[d.length - 1])); } return { peak: +peak.toFixed(3), rms: +Math.sqrt(s / r.length / 2).toFixed(4), tail: +end.toFixed(4) }; },
  });
  /** The browser can stop the sound by itself: 'suspended' (autoplay rules, sleep) or Safari's 'interrupted' (phone call, other app). Ask for it back. */
  let triedAt = 0;
  function wake() { if (!ac || ac.state === 'running' || ac.state === 'closed') return; triedAt = performance.now(); try { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* next key press tries again */ } }
  for (const e of ['focus', 'pageshow']) addEventListener(e, () => wake()); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  function apply(tc) { if (!bus) return; const t = ac.currentTime, set = (p, v) => { if (tc) p.setTargetAtTime(v, t, tc); else p.value = v; }; set(bus.sfx.gain, vol.sfx * vol.sfx * TRIM.sfx); set(bus.music.gain, vol.music * vol.music * TRIM.music); set(bus.master.gain, muted ? 0 : 1); }

  /** Cooker + fire beds follow the kitchen: louder with more cookers, brighter as food nears MAX. */
  function stir() {
    if (!ready()) { const u = navigator.userActivation; if (!held && !document.hidden && performance.now() - triedAt > 1000 && (!u || u.hasBeenActive)) wake(); return; } const g = MAX.game, on = g && g.mode === 'play' && !g.frozen && Array.isArray(g.stations); for (const k in loops) { loops[k].n = 0; loops[k].hot = 0; }
    if (on) for (const s of g.stations) { const L = loops[s.type]; if (s.fire > 0) loops.fire.n += s.fire; else if (L && s.item && !s.item.burnt) { L.n++; L.hot = Math.max(L.hot, s.p || 0); } }
    const t = ac.currentTime; for (const k in loops) { const L = loops[k], v = L.n ? L.L.v * Math.min(1.6, Math.sqrt(L.n)) * (k === 'fire' ? 1 : 0.75 + 0.35 * clamp(L.hot - 0.6, 0, 1)) : 0; if (Math.abs(v - L.on) > 0.004) { L.on = v; L.g.gain.setTargetAtTime(v, t, v ? 0.09 : 0.06); } if (L.n && k !== 'fire') L.f.frequency.setTargetAtTime(L.L.f * (0.7 + 0.6 * clamp(L.hot / 1.6, 0, 1)), t, 0.2); }
  }

  function wire() {
    const on = (e, f) => MAX.on(e, (d) => f(d || {})), S = audio.sfx; let streak = 0, lastChop = 0;
    for (const e of ['grab', 'drop', 'throw', 'catch', 'chopdone', 'cookstart', 'burnt', 'fire', 'plate', 'wrong', 'deny', 'customer_in', 'customer_lost', 'combobreak', 'combosave', 'maxready', 'maxstart', 'maxend', 'boss_in', 'boss_hit', 'boss_defeat', 'gimmick', 'tick', 'shiftstart', 'shiftend', 'step', 'dash', 'bump', 'stun', 'singe', 'wave', 'newrecipe', 'taco_in', 'taco_catch', 'taco_miss']) on(e, (d) => S(e, d));
    on('chop', (d) => { const now = performance.now(); streak = now - lastChop < 700 ? streak + 1 : 0; lastChop = now; S('chop', { x: d.x, crit: d.crit, n: streak }); });
    on('cookstage', (d) => { if (d.stage !== 'burnt') S('stage_' + d.stage, d); });
    on('pull', (d) => S('pull_' + (d.q || 'raw'), d));
    on('extinguish', (d) => S(d.done === false ? 'spray' : 'extinguish', d));
    on('serve', (d) => { S('serve', { x: d.x, q: d.q, trick: d.trick, n: d.combo }); if (d.trick) S('trick'); });
    on('combo', (d) => { if ((d.n || 0) > 1) S('combo', { n: d.mult || d.n }); });
    on('boss_attack', (d) => S(d.phase === 'warn' || d.warn || d.telegraph ? 'boss_wind' : 'boss_attack', d));
  }
})();
