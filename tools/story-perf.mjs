// Time to draw one whole frame of a story scene, pixels included (read back after each frame): node tools/story-perf.mjs [--w 1280 --h 720] [--scenes intro,4-1-post] [--engine chromium]
// This container draws in software: compare runs here, do not read them as Mac numbers. Target with Encora at 1280x720: 8 ms.
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), { chromium } = req('playwright-core'), opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), pg = await b.newPage({ viewport: { width: +opt('w', 1280), height: +opt('h', 720) } }), url = pathToFileURL(await ensureBuilt()).href;
for (const key of opt('scenes', 'intro,0-1-post,4-1-post').split(',')) {
  await pg.goto(url + '?splash=0&scene=' + key); await pg.waitForFunction(() => MAX.vn.active && !MAX.ui.kit.wiping());
  const rows = await pg.evaluate(() => {
    MAX.manual = true; const c = document.getElementById('game').getContext('2d'), out = [], q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
    for (let i = 0; MAX.vn.line && !MAX.vn.line.goal; i++) {
      const a = [], l = MAX.STORY.scenes[MAX.vn.scene][MAX.vn.line.i] || { who: '(choice)', mood: '' }; /* a choice node has no line */ for (let n = 0; n < 70; n++) { const t = performance.now(); MAX.ui.update(1 / 60); MAX.draw(); c.getImageData(0, 0, 1, 1); a.push(performance.now() - t); }
      out.push(`${l.who} ${l.mood}`.padEnd(18) + `turn ${q(a.slice(0, 25), 0.5).toFixed(1)}  steady ${q(a.slice(30), 0.5).toFixed(1)}  95% ${q(a.slice(1), 0.95).toFixed(1)}  worst ${Math.max(...a).toFixed(1)}`);
      for (let n = 0; n < 2; n++) { MAX.vn.key('Space'); MAX.vn.keyup('Space'); MAX.ui.update(1 / 60); }
    }
    return out;
  }); console.log(key + '\n  ' + rows.join('\n  '));
}
await b.close();
