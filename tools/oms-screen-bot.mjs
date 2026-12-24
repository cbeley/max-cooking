// A stranger who only reads the screen plays ONE MORE SECOND with real keys (MAX-118). Its whole policy is the colour of the eye meter at the top:
// green = hold Space, gold = keep holding, red = let go. It never reads the game's state; the state is read only afterwards, to count the score.
// usage: node tools/oms-screen-bot.mjs [--secs 120] [--seed 1] [--shot DIR]
import { createRequire } from 'module'; import fs from 'fs'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), { chromium } = req('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, secs = +arg('secs', 120), shot = arg('shot', '');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0&mode=oms&seed=' + arg('seed', 1)); await pg.waitForTimeout(1500); if (shot) fs.mkdirSync(shot, { recursive: true });
// The pixel inside the meter's lower right corner, in 1600x900 units: (1005, 120).
const look = () => pg.evaluate(() => { const cv = document.querySelector('canvas[style*="z-index:5"]') || document.querySelectorAll('canvas')[1], k = cv.width / 1600, d = cv.getContext('2d').getImageData(Math.round(1005 * k), Math.round(120 * k), 1, 1).data; return [d[0], d[1], d[2]]; });
const kind = ([r, g, b]) => (g > 150 && r < 110 && b > 100 ? 'green' : r > 190 && g < 90 ? 'red' : r > 200 && g > 130 && b < 80 ? 'gold' : 'none');
let holding = false, n = 0; const seen = {}; const t0 = Date.now();
while (Date.now() - t0 < secs * 1000) {
  const k = kind(await look()); seen[k] = (seen[k] || 0) + 1;
  if (k === 'red' && holding) { await pg.keyboard.up('Space'); holding = false; }
  else if ((k === 'green' || k === 'gold') && !holding) { await pg.keyboard.down('Space'); holding = true; }
  else if (k === 'none' && !holding && (await pg.evaluate(() => 0))) { /* nothing on screen to read: wait */ }
  if (k === 'none' && holding === false && ++n % 40 === 0) { await pg.keyboard.down('Space'); await pg.waitForTimeout(80); await pg.keyboard.up('Space'); } // a stranger pokes a key when nothing is asked of them
  if (shot && Object.values(seen).reduce((a, b) => a + b) % 60 === 0) await pg.screenshot({ path: shot + '/' + String(Date.now() - t0).padStart(6, '0') + '.png' });
  await pg.waitForTimeout(40);
}
const r = await pg.evaluate(() => { const g = MAX.modes.running.g; return { rounds: g.rounds, right: g.right || 0, wins: g.wins, nerve: g.nerve, sauce: g.sauce, mode: g.mode }; });
console.log(JSON.stringify({ ...r, seen, errors: errs.length })); for (const e of errs) console.log('ERROR', e); await b.close(); process.exit(errs.length ? 1 : 0);
