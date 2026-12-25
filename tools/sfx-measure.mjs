// How loud and how sharp each one-shot SFX is (MAX-180): renders every sound offline through the real SFX bus at the default SFX slider
// and prints its peak, its loudest 100 ms (K-weighted dB, like the ear) and how much of it is above 4 kHz (the piercing "ding" part).
// usage: node tools/sfx-measure.mjs [--only serve,plate,beat] [--json] [--no-limit: without the SFX bus limiter, for A/B]   Compare with the concert's music: node tools/concert-mix.mjs
import { open, kw, band, frames, peak } from './music-tap.mjs';
const a = process.argv.slice(2), noLimit = a.includes('--no-limit'), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, rate = 44100;
const errs = [], { b, pg } = await open(rate, 'dist/max-cooking.html?splash=0', (t, m) => { if (t === 'error') errs.push(m); });
await pg.waitForTimeout(1200);
const names = opt('only', null) ? opt('only').split(',') : await pg.evaluate(() => MAX.audio.names().filter((n) => !n.startsWith('loop:')));
const gain = await pg.evaluate(() => MAX.audio.volume('sfx') ** 2 * 1.15), out = {}, f = (x, w = 7) => (isFinite(x) ? x.toFixed(1) : '-').padStart(w);
console.log('sound            peak dBFS  loudest 100ms dB  above 4 kHz dB (from its whole)');
for (const n of names) {
  const d = Float32Array.from(await pg.evaluate(([n, gain, noLimit]) => MAX.audio.renderOffline(n, 2.5, { gain, raw: true, q: 'max', n: 4, notes: [60, 64], noLimit }), [n, gain, noLimit]));
  const m = Math.max(...frames(kw(d, rate), rate, 0.1)), hi = Math.max(...frames(kw(band(d, 4000, 16000, rate), rate), rate, 0.1)), p = 20 * Math.log10(peak(d) + 1e-9);
  out[n] = { peak: +p.toFixed(1), loud: +m.toFixed(1), high: +(hi - m).toFixed(1) }; console.log(`${n.padEnd(16)} ${f(p, 9)}  ${f(m, 16)}  ${f(hi - m, 14)}`);
}
if (a.includes('--json')) console.log(JSON.stringify(out));
for (const e of errs) console.log('ERROR', e); await b.close(); process.exit(errs.length ? 1 : 0);
