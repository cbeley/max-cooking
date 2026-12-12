// Plays the REAL game with real key presses and measures what comes out of the music bus, at several device sample rates.
// usage: node tools/audio-e2e.mjs [--rates 44100,48000,96000] ; exit 1 if any screen is silent or any console error appears.
import { createRequire } from 'module';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
const req = createRequire((process.env.PW_DIR || '/tmp/claude-1000/s/794222425642/scratchpad/pw') + '/x.js');
const { chromium } = req('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--rates'), rates = (i > 0 ? process.argv[i + 1] : '44100,48000,96000').split(',').map(Number);
let bad = 0;
for (const rate of rates) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { if (m.type() === 'error') bad++; console.log(`  [${rate}] ${m.type()}: ${m.text()}`); } });
  pg.on('pageerror', (e) => { bad++; console.log(`  [${rate}] PAGE ERROR ${e.message}`); });
  await pg.addInitScript((r) => { const N = window.AudioContext; window.AudioContext = class extends N { constructor(o) { super({ ...(o || {}), sampleRate: r }); } }; }, rate);
  await pg.goto(pathToFileURL(path.join(root, 'index.html')).href); await pg.waitForTimeout(1200);
  const level = (name, sec = 2.5) => pg.evaluate(async ([sec]) => {
    const ac = MAX.audio.context; if (!ac) return { rms: 0, why: 'no AudioContext' };
    const an = ac.createAnalyser(); an.fftSize = 2048; MAX.audio.musicBus.connect(an); const d = new Float32Array(2048); let s = 0, n = 0, pk = 0; const t = performance.now();
    while (performance.now() - t < sec * 1000) { an.getFloatTimeDomainData(d); for (const v of d) { s += v * v; pk = Math.max(pk, Math.abs(v)); } n += d.length; await new Promise((r) => setTimeout(r, 40)); }
    MAX.audio.musicBus.disconnect(an); return { rms: Math.sqrt(s / n), pk, state: ac.state, track: MAX.music.track, engine: !!MAX.music._engine, mode: MAX.game && MAX.game.mode };
  }, [sec]).then((r) => { const ok = r.rms > 0.005; if (!ok) bad++; console.log(`${ok ? 'ok    ' : 'SILENT'} ${rate} ${name.padEnd(9)} rms=${r.rms.toFixed(4)} peak=${(r.pk || 0).toFixed(3)} ${JSON.stringify({ state: r.state, track: r.track, engine: r.engine, mode: r.mode, why: r.why })}`); });
  await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowUp'); await pg.waitForTimeout(600);
  await level('title');
  await pg.evaluate(() => { MAX.startShift({ world: 0, shift: 1, players: 1, upgrades: [] }); MAX.game.mode = 'play'; MAX.game.frozen = false; }); await pg.waitForTimeout(800); await level('shift');
  await pg.evaluate(() => { MAX.startShift({ world: 1, shift: 2, players: 1, upgrades: [] }); MAX.game.mode = 'play'; MAX.game.frozen = false; }); await pg.waitForTimeout(3200); await level('boss');
  await b.close();
}
console.log(bad ? `FAIL (${bad})` : 'PASS'); process.exit(bad ? 1 : 0);
