// The first press on a slow connection (MAX-131): the page arrives over gzip HTTP throttled like a weak mobile link, the title is drawn before the
// recorded instruments have arrived, and the player presses at once. The title song must start within 150 ms on the synthesised stand-ins, keep
// playing without a gap while the recordings arrive and decode, and hand over to the band on a bar line.
// usage: node tools/audio-slow-start.mjs [--rates 44100,48000,96000] [--kbps 1600] ; exit 1 on a late start, silence, a gap or a console error
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { ensureBuilt } from './build.mjs';
import { tap, take, rms, gap, loud } from './music-tap.mjs';
if (process.platform === 'linux') process.env.PULSE_SERVER = 'unix:/nonexistent'; // see audio-e2e.mjs (MAX-111)
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const rates = arg('rates', '44100,48000,96000').split(',').map(Number), kbps = +arg('kbps', 1600);
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), { chromium } = req('playwright-core');
const gz = zlib.gzipSync(fs.readFileSync(await ensureBuilt()), { level: 9 });
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'gzip' }); r.end(gz); }).listen(0), port = srv.address().port;
let failed = 0;
for (const rate of rates) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 640, height: 360 } }), pg = await ctx.newPage(), bad = [];
  const fail = (s) => { bad.push(s); console.log(`  FAIL ${rate} ${s}`); };
  pg.on('console', (m) => m.type() === 'error' && fail('console: ' + m.text())); pg.on('pageerror', (e) => fail('page: ' + e.message));
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (kbps * 1000) / 8, uploadThroughput: 100000 });
  await pg.addInitScript((r) => { const N = window.AudioContext; window.AudioContext = class extends N { constructor(o) { super({ ...(o || {}), sampleRate: r }); window.__ac = this; } }; }, rate);
  await pg.addInitScript(() => { const look = () => { if (window.MAX && MAX.ui && MAX.ui.screen === 'title' && MAX.splash && MAX.splash.state === 'wait' && MAX.audio.musicBus) console.log('max:title-waits'); else requestAnimationFrame(look); }; requestAnimationFrame(look); });
  const titled = new Promise((ok) => pg.on('console', (m) => m.text() === 'max:title-waits' && ok()));
  const t0 = Date.now(); pg.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'commit' }).catch(() => {});
  // Every page.evaluate counts as a user gesture and would let the sound start by itself: the page reports the waiting splash on the console instead.
  await Promise.race([titled, new Promise((_, no) => setTimeout(() => no(new Error('the title never came')), 60000))]);
  const drawn = Date.now() - t0; await pg.waitForTimeout(150);
  await tap(pg); await pg.evaluate(() => { window.__press = null; addEventListener('keydown', (e) => { window.__press = window.__press || { stamp: e.timeStamp, now: performance.now() }; }, true); });
  const early = await pg.evaluate(() => !MAX.music.recorded); await pg.keyboard.press('Space'); await pg.waitForTimeout(1500);
  const [M0] = await take(pg), k = await pg.evaluate(() => { const a = MAX.audio.context.getOutputTimestamp(); return { ...window.__press, ctx: a.contextTime, perf: a.performanceTime, track: MAX.music.track }; });
  const i = M0.findIndex((v) => Math.abs(v) > 0.003), heard = i < 0 ? NaN : k.perf + (i / rate - k.ctx) * 1000 - Math.min(k.stamp, k.now);
  if (!early) fail('the recordings were already there at the press: this run proves nothing, lower --kbps');
  if (!(heard < 150)) fail('first press to title music: ' + (Number.isNaN(heard) ? 'never' : Math.round(heard) + ' ms'));
  const all = [M0]; let n = 0; while (!(await pg.evaluate(() => MAX.music.recorded)) && n++ < 300) { await pg.waitForTimeout(200); all.push((await take(pg))[0] || new Float32Array(0)); }
  const at = await pg.evaluate(() => ({ band: MAX.music._.stats.bandAt, now: MAX.audio.context.currentTime, track: MAX.music.track, late: MAX.music._.stats.late, borrowed: MAX.music._.stats.borrowed }));
  await pg.waitForTimeout(5000); all.push((await take(pg))[0]);
  const M = new Float32Array(all.reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of all) { M.set(a, o); o += a.length; }
  const s = i < 0 ? 0 : i, cut = at.band == null ? -1 : Math.round(at.band * rate) - (Math.round(k.ctx * rate) - M0.length), g = gap(M.subarray(s), rate, -56);
  const before = cut > s + rate ? loud(M.subarray(s, cut), rate) : NaN, after = cut > 0 ? loud(M.subarray(cut), rate) : NaN;
  if (at.band == null) fail('the band never took over on a bar line'); if (g > 0.5) fail('gap of ' + g.toFixed(2) + ' s in the title song'); if (!(rms(M.subarray(s)) > 0.01)) fail('music is silent'); if (at.track !== 'title') fail('plays ' + at.track);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${rate} title drawn ${drawn} ms | press to music ${Math.round(heard)} ms on ${early ? 'stand-ins' : 'the band'} | band took over at ${at.band == null ? 'never' : at.band.toFixed(2) + ' s (a bar line)'} | longest gap ${g.toFixed(2)} s | music ${before.toFixed(1)} LUFS on stand-ins, ${after.toFixed(1)} with the band | late builds ${at.late}, borrowed ${at.borrowed}`);
  failed += bad.length; await b.close();
}
srv.close(); process.exit(failed ? 1 : 0);
