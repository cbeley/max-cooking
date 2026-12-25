// Level check for SAVE ME A SEAT, the concert (MAX-180): plays the real rhythm game in the browser, presses every plate on the beat
// (and, with --sloppy, burns one plate in five), and records the music bus, the SFX bus and the output on the audio thread.
// usage: node tools/concert-mix.mjs [--sec 40] [--rate 48000] [--sloppy] [--sfx 0.9 (the SFX slider)] [--json]
// Prints loudness (K-weighted, LUFS-like dB), peaks, how far each hit pokes out over the music, and the share of the SFX above 4 kHz (the "ding").
import { open, tap, take, kw, band, frames, loud, peak, pct } from './music-tap.mjs';
const a = process.argv.slice(2), has = (k) => a.includes('--' + k), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const sec = +opt('sec', 40), rate = +opt('rate', 48000), sloppy = has('sloppy'), sfxVol = opt('sfx', null);
const errs = [], { b, pg } = await open(rate, 'dist/max-cooking.html?splash=0&mode=concert&help=0&seed=7', (t, m) => { if (t === 'error') errs.push(m); });
await pg.waitForTimeout(1500);
await pg.keyboard.press('Space'); await pg.evaluate(() => MAX.audio.unlock()); // the concert takes the key itself, so the sound is switched on here
for (let i = 0; i < 40 && !(await pg.evaluate(() => MAX.audio.context && MAX.audio.context.state === 'running')); i++) await pg.waitForTimeout(100);
if (sfxVol != null) await pg.evaluate((v) => MAX.audio.volume('sfx', v), +sfxVol);
for (let i = 0; i < 40 && !(await pg.evaluate(() => MAX.modes.running && MAX.modes.running.g.phase === 'play')); i++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(250); }
await tap(pg);
// The player: presses each plate on its beat (MAX!!!), or with --sloppy a fifth of them late enough to burn.
await pg.evaluate((sloppy) => {
  const run = MAX.modes.running, g = run.g, C = MAX.modes.concert; let k = 0;
  window.__hits = 0; window.__play = setInterval(() => { if (g.phase !== 'play') return; const n = g.notes.find((x) => !x.st); if (!n) return; const late = ((g.pos - n.b) * 60) / g.bpm, burn = sloppy && k % 5 === 4;
    if (late >= (burn ? 0.24 : 0)) { C.act(g, 'a', true); C.act(g, 'a', false); k++; window.__hits++; } }, 4);
}, sloppy);
await pg.waitForTimeout(2000); await take(pg); await pg.waitForTimeout(sec * 1000);
const [M, S, O] = await take(pg), st = await pg.evaluate(() => { const g = MAX.modes.running.g; return { hits: window.__hits, maxes: g.maxes, perfects: g.perfects, goods: g.goods, burnt: g.burnt, band: g.band.length }; });
const f = (x, w = 7) => (isFinite(x) ? x.toFixed(1) : '-').padStart(w), dbp = (x) => 20 * Math.log10(x + 1e-9);
const mk = frames(kw(M, rate), rate, 0.4), hits = frames(kw(S, rate), rate, 0.05).map((v, i) => v - (mk[Math.floor(i / 8)] ?? -20)).filter((v, i, l) => i && v - l[i - 1] > 6 && v > -20);
const hiS = loud(band(S, 4000, 16000, rate), rate), hiM = loud(band(M, 4000, 16000, rate), rate), lS = loud(S, rate), lM = loud(M, rate);
const r = { music: lM, sfx: lS, out: loud(O, rate), musicPeak: dbp(peak(M)), sfxPeak: dbp(peak(S)), outPeak: dbp(peak(O)), sfxUnderMusic: lM - lS, hitMedian: pct(hits, 0.5), hitTop10: pct(hits, 0.9), hits: hits.length, sfxHigh: hiS, musicHigh: hiM, highShare: hiS - lS, ...st };
console.log(`concert ${sloppy ? 'sloppy' : 'on the beat'}, ${sec} s at ${rate} Hz, SFX slider ${sfxVol ?? 'default'}: ${st.hits} presses (${st.maxes} MAX, ${st.perfects} PERFECT, ${st.goods} GOOD, ${st.burnt} burnt), band ${st.band}`);
console.log(`loudness dB  music ${f(lM)}  sfx ${f(lS)}  output ${f(r.out)}   sfx under music ${f(r.sfxUnderMusic, 5)}`);
console.log(`peak dBFS    music ${f(r.musicPeak)}  sfx ${f(r.sfxPeak)}  output ${f(r.outPeak)}`);
console.log(`hits over the music dB: median ${f(r.hitMedian)}, loudest 10% ${f(r.hitTop10)} (${hits.length} hits heard)`);
console.log(`above 4 kHz: sfx ${f(hiS)} (${f(r.highShare, 5)} dB from its whole), music ${f(hiM)}`);
if (has('json')) console.log(JSON.stringify(r));
for (const e of errs) console.log('ERROR', e);
await b.close(); process.exit(errs.length ? 1 : 0);
