// CLIP IT (MAX-036) on the real game: what recording costs, and whether a saved clip and card are real files.
//   node tools/clip-check.mjs [--out DIR] [--secs 12] [--dpr 1] [--w 1600 --h 900] [--as webm|recorder|none]
// --as pretends the browser lacks things: webm (no H.264 encoder), recorder (no WebCodecs: MediaRecorder), none (neither: card only).
// Plays a shift with the bot twice, recording off (?clips=0) and on (?clips=1), and compares frame times, main-thread time per
// captured frame and JS heap. Then presses C, keeps the two downloads in --out and checks the video with ffprobe when it is there.
// CAUTION: this container encodes and renders in software; a Mac encodes H.264 in hardware. Compare the two runs, not with a Mac.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js');
const { chromium } = req('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const as = arg('as', ''), out = arg('out', fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'))), secs = +arg('secs', 12), dpr = +arg('dpr', 1), W = +arg('w', 1600), H = +arg('h', 900);
fs.mkdirSync(out, { recursive: true });
const url = pathToFileURL(await ensureBuilt()).href + '?splash=0';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
let bad = 0;

async function run(clips) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, acceptDownloads: true }), pg = await ctx.newPage();
  if (as) await pg.addInitScript((as) => {
    if (as === 'webm') { const f = VideoEncoder.isConfigSupported.bind(VideoEncoder); VideoEncoder.isConfigSupported = (c) => (/^avc/.test(c.codec) ? Promise.resolve({ supported: false }) : f(c)); }
    if (as === 'recorder' || as === 'none') delete window.VideoEncoder;
    if (as === 'none') delete window.MediaRecorder;
  }, as);
  pg.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('  CONSOLE ERROR', m.text()); } });
  pg.on('pageerror', (e) => { bad++; console.log('  PAGE ERROR', e.message); });
  await pg.goto(url + '&clips=' + clips); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title');
  await pg.keyboard.press('Shift'); // a gesture, so the sound starts and there is audio to record
  await pg.evaluate(() => {
    MAX.noSave = true; MAX.ui.show(null); MAX.startShift({ world: 0, shift: 1, players: 1, upgrades: [], seed: 777 }); MAX.ui.countdown = 0; MAX.game.frozen = false; MAX.bot.start('average');
    const T = (window.__t = { raf: [], last: 0 }); const loop = (now) => { if (T.last) T.raf.push(now - T.last); T.last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  });
  await pg.waitForTimeout(2000);
  await pg.evaluate(() => { __t.raf.length = 0; if (window.gc) gc(); __t.heap0 = performance.memory && performance.memory.usedJSHeapSize; });
  await pg.waitForTimeout(secs * 1000);
  const r = await pg.evaluate(() => { if (window.gc) gc(); return { raf: __t.raf, heap: performance.memory ? (performance.memory.usedJSHeapSize - __t.heap0) / 1048576 : null, on: MAX.clip.on, way: MAX.clip.way, seconds: MAX.clip.seconds, bytes: MAX.clip.bytes, stats: { ...MAX.clip.stats } }; });
  console.log(`clips=${clips}  rAF median ${q(r.raf, 0.5).toFixed(1)} ms  p95 ${q(r.raf, 0.95).toFixed(1)} ms  frames ${r.raf.length}  heap change ${r.heap == null ? '?' : r.heap.toFixed(1) + ' MB'}`
    + (clips ? `  | recording ${r.on} via ${r.way}, buffer ${r.seconds.toFixed(1)} s ${(r.bytes / 1048576).toFixed(2)} MB, main thread per captured frame avg ${r.stats.ms.toFixed(2)} ms worst ${r.stats.worst.toFixed(1)} ms, captured ${r.stats.frames}, dropped ${r.stats.dropped}` : ''));
  return { pg, ctx, r };
}

await run(0).then(({ ctx }) => ctx.close());
const { pg, ctx, r } = await run(1);
if (!r.on && as !== 'none') { console.log('FAIL: not recording'); bad++; }
const files = [];
pg.on('download', async (d) => { const f = path.join(out, d.suggestedFilename()); await d.saveAs(f); files.push(f); });
await pg.keyboard.press('KeyC');
await pg.waitForFunction(() => MAX.clip.last, null, { timeout: 20000 });
for (let i = 0; i < 100 && files.length < (as === 'none' ? 1 : 2); i++) await pg.waitForTimeout(100);
await pg.waitForTimeout(500);
console.log('saved', JSON.stringify(await pg.evaluate(() => MAX.clip.last)));
await pg.screenshot({ path: path.join(out, 'after-save.png') });
for (const f of files) {
  console.log('  ' + f + '  ' + (fs.statSync(f).size / 1024).toFixed(0) + ' KB');
  if (/\.(mp4|webm)$/.test(f)) try {
    const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,nb_read_frames,sample_rate,channels:format=duration', '-count_frames', '-of', 'json', f]).toString());
    console.log('  ffprobe: ' + p.streams.map((s) => s.codec_name + (s.width ? ` ${s.width}x${s.height} ${s.nb_read_frames} frames` : ` ${s.sample_rate} Hz x${s.channels}`)).join(', ') + `, ${(+p.format.duration).toFixed(2)} s`);
    execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'null', '-'], { stdio: 'pipe' }); console.log('  ffmpeg decodes it without errors');
  } catch (e) { if (e.code === 'ENOENT') console.log('  (no ffprobe here)'); else { bad++; console.log('  FAIL ffprobe/ffmpeg: ' + (e.stderr || e.message).toString().slice(0, 400)); } }
}
if (files.length < (as === 'none' ? 1 : 2)) { bad++; console.log('FAIL: expected a clip and a card, got ' + files.length); }
await ctx.close(); await browser.close();
console.log(bad ? 'FAILED' : 'PASS'); process.exit(bad ? 1 : 0);
