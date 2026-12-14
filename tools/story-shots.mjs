// Pictures of story scenes as the player sees them: node tools/story-shots.mjs out-dir [--scenes intro,boss-1-in] [--lines 0,3,last,goal] [--w 1280 --h 720] [--wide 1.2] [--all]
// A fresh save each time, real key presses. Without --all it takes a small tour; --all takes the last line and the goal card of every scene.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
import { wideFont } from './wide-font.mjs';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), { chromium } = req('playwright-core');
const out = process.argv[2], opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), url = pathToFileURL(await ensureBuilt()).href; let bad = 0;
const all = process.argv.includes('--all'), scenes = opt('scenes', 'intro,boss-0-in,1-1-post,2-0-post,boss-2-in,3-1-pre,4-0-post,4-1-post,ending').split(',');
const pg = await b.newPage({ viewport: { width: +opt('w', 1280), height: +opt('h', 720) } }); pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); }); pg.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('CONSOLE ERROR', m.text()); } });
await wideFont(pg, +opt('wide', 1)); await pg.goto(url); await pg.waitForTimeout(600);
const list = all ? await pg.evaluate(() => MAX.STORY.order) : scenes, want = opt('lines', all ? 'last' : '0,mid,last').split(',');
for (const key of list) {
  await pg.goto(url + '?splash=0&scene=' + key); await pg.waitForFunction(() => MAX.vn.active && !MAX.ui.kit.wiping()); const n = await pg.evaluate((k) => MAX.STORY.scenes[k].length, key), stops = want.map((w) => (w === 'last' ? n - 1 : w === 'mid' ? n >> 1 : +w));
  for (let i = 0; i < n; i++) {
    await pg.waitForFunction((i) => MAX.vn.line && MAX.vn.line.i === i, i); await pg.waitForTimeout(300);
    if (stops.includes(i)) { await pg.waitForFunction(() => MAX.vn.line.done); await pg.waitForTimeout(500); await pg.screenshot({ path: path.join(out, `${key}-${i}.png`) }); }
    else { await pg.keyboard.press('Space'); await pg.waitForTimeout(160); } if (i < n - 1) await pg.keyboard.press('Space');
  }
}
await b.close(); process.exit(bad ? 1 : 0);
