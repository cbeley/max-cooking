// Pictures of story choices (MAX-123) as the player sees them, with real key presses: the tickets, ORDER UP!, and the toast.
// usage: node tools/choice-shots.mjs out-dir [--scenes intro,0-1-pre,2-1-post] [--pick 2] [--w 1280 --h 720] [--wide 1.2]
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
const pg = await b.newPage({ viewport: { width: +opt('w', 1280), height: +opt('h', 720) } }); pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); }); pg.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('CONSOLE', m.text()); } });
await wideFont(pg, +opt('wide', 1)); await pg.goto(url + '?splash=0'); await pg.waitForFunction(() => MAX.ui.screen === 'title'); await pg.waitForTimeout(600);
const tag = opt('w', 1280) + (opt('wide', 1) > 1 ? '-wide' : '');
for (const key of opt('scenes', 'intro,0-0-post,0-1-pre,boss-0-down,2-1-post,4-1-pre').split(',')) {
  await pg.evaluate((k) => MAX.story.replay(k), key); await pg.waitForFunction(() => MAX.vn.active && !MAX.ui.kit.wiping(), null, { timeout: 8000 });
  for (let n = 0; n < 40 && !(await pg.evaluate(() => MAX.vn.choice)); n++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(160); }
  await pg.waitForFunction(() => MAX.vn.choice && MAX.vn.choice.ready, null, { timeout: 5000 }); await pg.waitForTimeout(500);
  await pg.mouse.move(10, 10); await pg.screenshot({ path: path.join(out, `${key}-${tag}-tickets.png`) });
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(250); await pg.screenshot({ path: path.join(out, `${key}-${tag}-selected.png`) });
  await pg.keyboard.press('Digit' + opt('pick', 2)); await pg.waitForTimeout(280); await pg.screenshot({ path: path.join(out, `${key}-${tag}-orderup.png`) });
  await pg.waitForTimeout(1100); await pg.screenshot({ path: path.join(out, `${key}-${tag}-toast.png`) });
  for (let n = 0; n < 40 && (await pg.evaluate(() => MAX.vn.active)); n++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(140); }
  await pg.waitForTimeout(600); console.log('shot', key);
}
await b.close(); if (bad) { console.log(bad + ' errors'); process.exit(1); }
