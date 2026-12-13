// Runs the REAL game from file:// in Chromium, Firefox and WebKit (Playwright builds; see docs/handoff/compat.md for setup).
// usage: node tools/browsers.mjs [--engines chromium,firefox,webkit] [--rate 48000] [--dpr 2] [--out dir]
// For each engine: title, a shift, a boss, music-bus level, console errors, a few API probes. Exit 1 on any error or silent music.
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js');
const pw = req('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const engines = arg('engines', 'chromium,firefox,webkit').split(','), rate = +arg('rate', 48000), dpr = +arg('dpr', 2), out = arg('out', '/tmp/mc-browsers');
fs.mkdirSync(out, { recursive: true });
let bad = 0;
for (const name of engines) {
  const opts = name === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] } : {};
  let b; try { b = await pw[name].launch(opts); } catch (e) { console.log(`${name}: LAUNCH FAILED ${e.message.split('\n')[0]}`); bad++; continue; }
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: dpr }), pg = await ctx.newPage(), errs = [];
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.addInitScript((r) => { const N = window.AudioContext || window.webkitAudioContext; if (!N) return; const W = class extends N { constructor(o) { super({ ...(o || {}), sampleRate: r }); } }; window.AudioContext = W; if (window.webkitAudioContext) window.webkitAudioContext = W; }, rate);
  await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(1500);
  const res = { engine: name, version: b.version(), ua: await pg.evaluate(() => navigator.userAgent.slice(-40)) };
  res.probe = await pg.evaluate(() => ({ dpr: devicePixelRatio, canvas: [document.getElementById('game').width, document.getElementById('game').height], roundRect: !!CanvasRenderingContext2D.prototype.roundRect, worker: (() => { try { const w = new Worker(URL.createObjectURL(new Blob(['postMessage(1)'], { type: 'text/javascript' }))); w.terminate(); return true; } catch (e) { return String(e.name); } })(), ls: (() => { try { localStorage.setItem('t', '1'); localStorage.removeItem('t'); return true; } catch (e) { return String(e.name); } })() }));
  await pg.screenshot({ path: path.join(out, name + '-title.png') });
  await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowUp'); await pg.waitForTimeout(600);
  const level = (label, sec = 2) => pg.evaluate(async ([sec]) => {
    const ac = MAX.audio.context; if (!ac) return { rms: 0, why: 'no AudioContext' };
    const an = ac.createAnalyser(); an.fftSize = 2048; MAX.audio.musicBus.connect(an); const d = new Float32Array(2048); let s = 0, n = 0, pk = 0; const t = performance.now(), c0 = ac.currentTime;
    while (performance.now() - t < sec * 1000) { an.getFloatTimeDomainData(d); for (const v of d) { s += v * v; pk = Math.max(pk, Math.abs(v)); } n += d.length; await new Promise((r) => setTimeout(r, 40)); }
    MAX.audio.musicBus.disconnect(an); return { rms: Math.sqrt(s / n), pk, state: ac.state, rate: ac.sampleRate, clockAdvanced: +(ac.currentTime - c0).toFixed(2), track: MAX.music.track, mode: MAX.game && MAX.game.mode };
  }, [sec]).then((r) => { const ok = r.rms > 0.005; if (!ok) bad++; res[label] = (ok ? 'ok ' : 'SILENT ') + JSON.stringify({ ...r, rms: +r.rms.toFixed(4), pk: +(r.pk || 0).toFixed(3) }); });
  await level('titleAudio');
  await pg.evaluate(() => { MAX.ui.show(null); MAX.startShift({ world: 0, shift: 1, players: 2, upgrades: [] }); MAX.game.mode = 'play'; MAX.game.frozen = false; MAX.bot.start(); }); await pg.waitForTimeout(4000);
  await pg.screenshot({ path: path.join(out, name + '-shift.png') }); await level('shiftAudio');
  // real key presses reach the input table (bot off so nothing overrides): codes, right-Shift, Slash, Period, Enter, and release on blur / Cmd chords
  await pg.evaluate(() => { MAX.bot.stop && MAX.bot.stop(); MAX.input.override = null; MAX.bot.active = false; MAX.input.clear(); });
  const held = async (codes) => { for (const c of codes) await pg.keyboard.down(c); const r = await pg.evaluate(() => [...MAX.input.down]); for (const c of codes) await pg.keyboard.up(c); return r; };
  const want = ['KeyA', 'Space', 'ShiftLeft', 'ArrowLeft', 'Enter', 'Slash', 'ShiftRight', 'Period'], got = await held(want);
  res.keys = want.every((c) => got.includes(c)) ? 'ok all ' + want.length + ' codes seen' : 'MISSING ' + want.filter((c) => !got.includes(c)).join(',');
  if (!want.every((c) => got.includes(c))) bad++;
  await pg.keyboard.down('KeyD'); await pg.evaluate(() => window.dispatchEvent(new Event('blur'))); const afterBlur = await pg.evaluate(() => MAX.input.down.size); await pg.keyboard.up('KeyD');
  res.blurReleasesKeys = afterBlur === 0 ? 'ok' : 'STUCK ' + afterBlur; if (afterBlur) bad++;
  await pg.evaluate(() => { MAX.game.mode = 'play'; });
  await pg.evaluate(() => { MAX.ui.show(null); MAX.startShift({ world: 3, shift: 2, players: 2, upgrades: [] }); MAX.game.mode = 'play'; MAX.game.frozen = false; MAX.bot.start(); }); await pg.waitForTimeout(6000);
  await pg.screenshot({ path: path.join(out, name + '-boss.png') }); await level('bossAudio');
  res.errors = errs; bad += errs.length; console.log(JSON.stringify(res, null, 1));
  await b.close();
}
console.log(bad ? `FAIL (${bad})` : 'PASS'); process.exit(bad ? 1 : 0);
