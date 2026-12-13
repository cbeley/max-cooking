// usage: node tools/shot.mjs "dist/max-cooking.html?bot=1" out.png [--w 1600 --h 900 --wait 800 --eval "js"] (--eval may return a value/promise; it's printed)
import { createRequire } from 'module';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js');
const { chromium } = req('playwright-core');
const [page0, out, ...r] = process.argv.slice(2);
const opt = (k, d) => { const i = r.indexOf('--' + k); return i < 0 ? d : r[i + 1]; };
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [file, query] = page0.split('?');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const pg = await b.newPage({ viewport: { width: +opt('w', 1600), height: +opt('h', 900) } });
let bad = 0;
pg.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('CONSOLE ERROR', m.text()); } else if (m.type() === 'log') console.log(m.text()); });
pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); });
await ensureBuilt(); // also for tools/sheet.html, which uses dist/max-cooking.js
await pg.goto(pathToFileURL(path.join(root, file)).href + (query ? '?' + query : ''));
await pg.waitForTimeout(+opt('wait', 800));
const ev = opt('eval'); if (ev) { const v = await pg.evaluate(ev); if (v !== undefined) console.log(typeof v === 'string' ? v : JSON.stringify(v)); await pg.waitForTimeout(150); }
await pg.screenshot({ path: out, fullPage: file.includes('sheet') });
await b.close(); process.exit(bad ? 1 : 0);
