// A few synthesised sounds. Everything she does happens twice, so every sound plays twice.
(function () {
  'use strict';
  const E = window.ENC; let ac = null, out, siz, muted = false, last = -1;
  const S = (E.sound = { start() { if (ac) return ac.resume(); try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } out = ac.createGain(); out.gain.value = 0.35; out.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1 : 0.25); const b = ac.createBufferSource(); b.buffer = n; b.loop = true; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3200; siz = ac.createGain(); siz.gain.value = 0; b.connect(f).connect(siz).connect(out); b.start(); },
  mute() { muted = !muted; if (out) out.gain.value = muted ? 0 : 0.35; } });
  function tone(f, t, d, v, type, f2) { const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, T + d); o.connect(g).connect(out); o.start(T); o.stop(T + d + 0.02); }
  const twice = (f, gap) => { f(0); f(gap || 0.11); };
  S.frame = function (w) {
    if (!ac) { w.events.length = 0; return; } const cooking = w.phase === 'cook' || w.phase === 'yours' || w.phase === 'theirs'; siz.gain.setTargetAtTime(cooking ? 0.12 + w.stage * 0.1 : 0.02, ac.currentTime, 0.1);
    const s = Math.floor(w.t * (w.stage === 3 && cooking ? 2 : 1)); if (s !== last) { last = s; if (cooking) twice((d) => tone(d ? 1500 : 2100, d, 0.04, 0.16, 'square'), 0.16); }
    for (const [e, d] of w.events.splice(0)) {
      if (e === 'say') for (let i = 0; i < 7; i++) tone(300 + Math.random() * 190, i * 0.085, 0.1, 0.12, 'triangle', 240 + Math.random() * 120);
      if (e === 'stage') twice((q) => [0, 4, 7, 12].slice(0, d + 1).forEach((n, i) => tone(392 * Math.pow(2, n / 12), q + i * 0.07, 0.3, 0.22)), 0.2);
      if (e === 'pull') twice((q) => tone(200, q, 0.16, 0.3, 'sine', 900)); if (e === 'burn') twice((q) => { tone(170, q, 0.6, 0.5, 'sawtooth', 40); }, 0.18);
      if (e === 'poke') twice((q) => tone(620 + d * 70, q, 0.09, 0.25, 'sine', 900 + d * 70)); if (e === 'cheat') twice((q) => tone(1320, q, 0.5, 0.12, 'sine', 990), 0.24); if (e === 'level') for (let i = 0; i < 12; i++) twice((q) => tone(330 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), q + i * 0.06, 0.5, 0.13), 0.09);
    }
  };
})();
