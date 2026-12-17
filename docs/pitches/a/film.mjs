// Film her frame by frame: node film.mjs <query> <outDir> <seconds> <fps> <width> <height> "<setup js; may push [time, fn]>"
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL, fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.HOME + '/.cache/max-cooking/pw/x.js')('playwright-core');
const [query, out, secs, fps, w, h, setup] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.stack)); await p.goto(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html')).href + '?manual&' + query);
await p.evaluate((s) => { window.cues = []; (0, eval)('(K,g,cue)=>{' + s + '}')(window.PITCH, window.PITCH.g, (t, f) => window.cues.push([t, f])); }, setup || '');
for (let i = 0; i < secs * fps; i++) { await p.evaluate(([t, d]) => { window.cues = window.cues.filter((c) => (c[0] <= t ? (c[1](), false) : true)); window.PITCH.run(d); window.PITCH.paint(); }, [i / fps, 1 / fps]); await p.screenshot({ path: `${out}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
console.log(await p.evaluate(() => JSON.stringify({ mode: PITCH.g.mode, sauce: PITCH.g.sauce, nerve: PITCH.g.nerve }))); await b.close();
