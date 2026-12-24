// How far does the tune stand above the band? Renders each section twice, tune alone and band alone, and compares loudness from 250 Hz to 5 kHz (where both the tune and small speakers live).
// usage: node tools/music-balance.mjs title,neon,boss:diner [--intensity .6] [--parts: level of every part alone]      tune = the lead part; compare with title and diner, which the client approved.
import { createRequire } from 'module'; import fs from 'fs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const a = process.argv.slice(2), i = a.indexOf('--intensity'), I = i < 0 ? .6 : +a[i + 1];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), pg = await b.newPage(); pg.on('pageerror', (e) => console.log('PAGE ERROR', e.stack));
await pg.goto('about:blank'); for (const f of ['src/audio/samples.js', 'src/audio/music.js']) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
await pg.evaluate(() => { window.level = async (name, o, keep, from, sec) => {
  const s = MAX.music._.songFor(name, o), all = s.parts; s.parts = all.filter(keep); const r = await MAX.music.renderOffline(name, sec, { ...o, from }); s.parts = all;
  const c = new OfflineAudioContext(1, r.length, 44100), q = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(); q.buffer = r; h.type = 'highpass'; h.frequency.value = 250; l.type = 'lowpass'; l.frequency.value = 5000; q.connect(h); h.connect(l); l.connect(c.destination); q.start();
  const d = (await c.startRendering()).getChannelData(0), w = 4410, e = []; for (let i = 0; i + w < d.length; i += w) { let x = 0; for (let j = 0; j < w; j++) x += d[i + j] * d[i + j]; e.push(x / w); } const top = Math.max(...e), on = e.filter((x) => x > top * .02); return 10 * Math.log10(on.reduce((p, x) => p + x, 0) / (on.length || 1) + 1e-10); // only the moments when it plays
}; });
for (const t of a[0].split(',')) {
  const [name, world] = t.split(':'), rows = await pg.evaluate(async ([name, o, parts]) => {
    const s = MAX.music._.songFor(name, o), out = []; for (let f = 0; f < s.form.length; f++) { if (s.form.indexOf(s.form[f]) !== f) continue; const k = s.form[f].split('+')[0], sd = s.secs[k] || s.secs[k.replace(/\d+$/, '')], sec = Math.min(24, sd.ch.split('|').length * 240 / s.bpm - .2);
      const lead = await level(name, o, (p) => p.lead, f, sec), band = await level(name, o, (p) => !p.lead, f, sec); let x = ''; if (parts) for (const p of s.parts) { const v = await level(name, o, (q) => q === p, f, sec); if (v > -60) x += ` ${p.i || p.d} ${v.toFixed(0)}`; } out.push(`${s.form[f].padEnd(6)} tune ${lead.toFixed(1).padStart(6)}  band ${band.toFixed(1).padStart(6)}  tune over band ${(lead - band).toFixed(1).padStart(5)} dB${x}`); } return out;
  }, [name, { world, intensity: I }, a.includes('--parts')]);
  console.log(t + '\n  ' + rows.join('\n  '));
}
await b.close();
