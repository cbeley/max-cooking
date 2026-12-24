// Renders music offline in Chromium and measures it. node tools/music-measure.mjs [--only title,diner] [--sec 24] [--out dir] [--quick] [--taco] [--seams]
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'); const { chromium } = req('playwright-core');
import { maths } from './music-tap.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 1100, height: 800 } }); let bad = 0; pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); }); pg.on('console', (m) => { if (m.type() !== 'debug') console.log(m.text()); });
await pg.goto(pathToFileURL(path.join(root, 'tools/music-player.html')).href); await pg.waitForTimeout(3000); await pg.addScriptTag({ content: '(()=>{' + maths + '})()' });
await pg.evaluate(() => {
  window.last = null; window.measure = async (t, sec, o) => {
    const t0 = performance.now(), log = [], buf = await MAX.music.renderOffline(t, sec, { ...o, log }), ms = performance.now() - t0, L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, sr = 44100;
    let hot = 0, pk = 0, e = 0, nan = 0, jump = 0, jt = 0, diff = 0, side = 0, dc = 0; for (let i = 0; i < n; i++) { const l = L[i], r = R[i]; if (!(l === l && r === r)) nan++; pk = Math.max(pk, Math.abs(l), Math.abs(r)); if (Math.abs(l) > .62 || Math.abs(r) > .62) hot++; e += (l * l + r * r) / 2; dc += l; side += (l - r) * (l - r) / 4; if (i > 1) { const d = Math.abs(l - 2 * L[i - 1] + L[i - 2]); if (d > jump) { jump = d; jt = i / sr; } } }
    let sil = 0, run = 0; const W = 2205; for (let i = 0; i + W < n; i += W) { let s = 0; for (let j = i; j < i + W; j++) s += L[j] * L[j] + R[j] * R[j]; if (Math.sqrt(s / W / 2) < .004) { run += .05; sil = Math.max(sil, run); } else run = 0; }
    const N = 4096, B = [0, 0, 0, 0, 0], ed = [20, 120, 350, 2000, 6000, 20000], re = new Float32Array(N), im = new Float32Array(N); // band energy split
    for (let s = 0; s + N < n; s += N * 4) { for (let i = 0; i < N; i++) { re[i] = (L[s + i] + R[s + i]) * .5 * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0; } fft(re, im); for (let k = 1; k < N / 2; k++) { const f = k * sr / N, p = re[k] * re[k] + im[k] * im[k]; for (let q = 0; q < 5; q++) if (f >= ed[q] && f < ed[q + 1]) B[q] += p; } }
    const T = B.reduce((x, y) => x + y, 0), rms = 10 * Math.log10(e / n); last = buf;
    const mono = L.map((v, i) => (v + R[i]) / 2);
    return { lufs: loud(mono, sr), small: small(mono, sr), hot: 100 * hot / n, pk: 20 * Math.log10(pk), rms, crest: 20 * Math.log10(pk) - rms, nan, sil, jump, jt, width: Math.sqrt(side / e), bands: B.map((x) => 100 * x / T), rt: sec * 1000 / ms, voices: buf.stats.voices, dropped: buf.stats.dropped, notes: log.length, dc: dc / n };
  };
  window.fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]];[im[i], im[j]] = [im[j], im[i]]; } } for (let l = 2; l <= n; l <<= 1) { const w = -2 * Math.PI / l, h = l / 2; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += l) { const x = re[i + h] * c - im[i + h] * s, y = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - x; im[i + h] = im[i] - y; re[i] += x; im[i] += y; } } } };
});
const only = opt('only', '').split(',').filter(Boolean), sec = +opt('sec', 24), worlds = ['diner', 'neon', 'inferno', 'volcano', 'orbit'];
const list = [...['title', 'map', ...worlds, 'results', 'concert'].map((t) => [t, {}]), ...worlds.map((w) => ['boss', { world: w }])].filter(([t, o]) => !only.length || only.includes(t) || only.includes(t + ':' + o.world));
if (a.includes('--seams')) { // loop points: how sharp is the waveform where the form wraps round, against the ordinary section changes (same fill, crash and kick)?
  for (const [t, o] of list) { const r = await pg.evaluate(async ([t, o]) => {
    const M = MAX.music, s = M._.songFor(t, o), bars = (f) => { const k = f.split('+')[0]; return (s.secs[k] || s.secs[k.replace(/\d+$/, '')]).ch.split('|').length; }, bar = 240 / s.bpm, starts = []; let n = 0; for (const f of s.form) { starts.push(n); n += bars(f); }
    const b = await M.renderOffline(t, bar * (n + 1), { ...o, intensity: .9 }), x = b.getChannelData(0), y = b.getChannelData(1), sr = 44100;
    const at = (T) => { let m = 0; for (let i = Math.max(2, Math.floor((T - .012) * sr)); i < (T + .002) * sr && i < x.length; i++) m = Math.max(m, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]), Math.abs(y[i] - 2 * y[i - 1] + y[i - 2])); return m; }, L = starts.slice(1).map((k) => at(.02 + k * bar)).sort((p, r) => p - r); // 12 ms before the beat up to the first 2 ms of the new hits
    return { q: at(.02 + n * bar), med: L[L.length >> 1], max: L[L.length - 1] };
  }, [t, o]); const ok = r.q <= r.max * 1.25 + .02; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'LOOK'} ${(t + (o.world ? ':' + o.world : '')).padEnd(14)} loop point ${r.q.toFixed(3)}   other section changes: median ${r.med.toFixed(3)}, sharpest ${r.max.toFixed(3)}`); }
  await b.close(); process.exit(bad ? 1 : 0);
}
const modes = a.includes('--quick') ? [['high', { intensity: .9 }]] : [['low', { intensity: .1 }], ['mid', { intensity: .5 }], ['high', { intensity: .9 }], ['MAX', { max: true }], ...(a.includes('--taco') ? [['taco', { taco: true }], ['tacoM', { taco: true, max: true }]] : [])];
console.log('track          mode  peak   rms  loud small  crest  width  sub%  bass%  mid%  pres%  air%  silence  jump@      voices drop  xRT  bent%');
for (const [t, o] of list) for (const [mn, m] of modes) {
  const r = await pg.evaluate(([t, s, o]) => measure(t, s, o), [t, sec, { ...o, ...m }]); const f = (x, w, d = 1) => x.toFixed(d).padStart(w);
  if (r.nan || r.pk > -1 || r.sil > (t === 'concert' ? 4.5 : .6)) bad++; // the concert's blackout is two bars of silence on purpose (docs/story/pantheon.md, part 5)
  console.log((t + (o.world ? ':' + o.world : '')).padEnd(14), mn.padEnd(4), f(r.pk, 5), f(r.rms, 6), f(r.lufs, 5), f(r.small, 5), f(r.crest, 5), f(r.width, 6, 2), ...r.bands.map((x) => f(x, 6)), f(r.sil, 7, 2), f(r.jump, 6, 2) + '@' + f(r.jt, 5), String(r.voices).padStart(5), String(r.dropped).padStart(4), f(r.rt, 6, 0), f(r.hot, 6, 2), r.nan ? 'NaN!' : '');
}
await b.close(); process.exit(bad ? 1 : 0);
