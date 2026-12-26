// The game as a phone app (MAX-196): node tools/phone.mjs [--shot DIR]
// iPhone and Pixel profiles in Chromium and WebKit: the page behaves like an app (no zoom, no scroll, no selection), the picture fits the
// screen in both orientations, a phone held upright gets the turn-sideways cover, the FULL SCREEN button on the title, pause and Settings
// really enters full screen where the browser can (Chromium) and says what to do where it cannot (iPhone Safari), and the web app manifest
// is there. What only a real phone can show (notch insets, orientation lock, Add to Home Screen opening full screen): docs/ARCHITECTURE.md.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const pw = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js')('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const shot = arg('shot', ''); if (shot) fs.mkdirSync(shot, { recursive: true });
let bad = 0; const ok = (name, c, note = '') => { console.log((c ? 'PASS ' : 'FAIL ') + name + (note ? '  (' + note + ')' : '')); if (!c) bad++; };
const url = pathToFileURL(await ensureBuilt()).href + '?splash=0';
for (const [eng, prof] of [['webkit', 'iPhone 13'], ['webkit', 'Pixel 5'], ['chromium', 'Pixel 5'], ['chromium', 'iPhone 13']]) {
  const tag = eng + ' ' + prof; console.log('== ' + tag);
  let b; try { b = await pw[eng].launch(eng === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] } : {}); } catch (e) { console.log('FAIL launch ' + e.message.split('\n')[0]); bad++; continue; }
  const dev = pw.devices[prof], pg = await (await b.newContext({ ...dev })).newPage(), errs = [];
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(url); await pg.waitForTimeout(3000);
  const snap = (n) => shot ? pg.screenshot({ path: path.join(shot, (eng + '-' + prof + '-' + n).replace(/ /g, '') + '.png') }) : null;
  const cvBox = () => pg.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, iw: innerWidth, ih: innerHeight }; });
  const tapAt = async (x, y) => { const r = await cvBox(); await pg.touchscreen.tap(r.l + (x / 1600) * r.w, r.t + (y / 900) * r.h); };
  // the page is an app
  const app = await pg.evaluate(() => { const cs = getComputedStyle(document.body), m = document.querySelector('meta[name=viewport]').content; return { sel: cs.userSelect || cs.webkitUserSelect, over: getComputedStyle(document.documentElement).overscrollBehaviorY, m, cap: !!document.querySelector('meta[name=apple-mobile-web-app-capable]'), mw: !!document.querySelector('meta[name=mobile-web-app-capable]') }; });
  ok('viewport: no pinch zoom, covers the notch', /user-scalable=no/.test(app.m) && /maximum-scale=1/.test(app.m) && /viewport-fit=cover/.test(app.m), app.m);
  ok('no text selection, no overscroll bounce, app meta tags', app.sel === 'none' && app.over === 'none' && app.cap && app.mw, JSON.stringify(app));
  ok('the page cannot scroll', await pg.evaluate(() => { scrollTo(0, 99); return scrollY === 0 && document.documentElement.scrollHeight <= innerHeight + 1; }));
  // held upright: the cover, and a way past it
  ok('upright phone: the turn-your-phone cover is up', await pg.evaluate(() => document.getElementById('turn').style.display === 'flex'));
  await snap('portrait');
  await pg.setViewportSize({ width: dev.viewport.height, height: dev.viewport.width }); await pg.waitForTimeout(1500);
  ok('sideways: the cover is gone', await pg.evaluate(() => document.getElementById('turn').style.display === 'none'));
  const r = await cvBox(); ok('the picture fills the screen (16:9, touches two edges)', Math.abs(r.w / r.h - 16 / 9) < 0.02 && (Math.abs(r.w - r.iw) < 2 || Math.abs(r.h - r.ih) < 2), JSON.stringify(r));
  ok('the web app manifest is there: fullscreen, landscape, icons', await pg.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); if (!l) return false; const j = JSON.parse(await (await fetch(l.href)).text()); return j.display === 'fullscreen' && j.orientation === 'landscape' && j.icons.length >= 2 && !!document.querySelector('link[rel=apple-touch-icon]'); }));
  // FULL SCREEN, by finger, on the title
  const kind = await pg.evaluate(() => MAX.fullscreen.kind());
  ok('the browser kind is detected', eng === 'chromium' ? kind === 'api' : kind !== 'api', kind);
  await tapAt(1478, 56); await pg.waitForTimeout(1200); await snap('title-after-tap');
  const st = await pg.evaluate(() => ({ act: MAX.fullscreen.active(), hint: MAX.fullscreen.hint(), screen: MAX.ui.screen }));
  if (kind === 'api') ok('FULL SCREEN by tap: the page is full screen', st.act, JSON.stringify(st));
  else ok('FULL SCREEN by tap where there is none: it says what to do, never nothing', !!st.hint && (kind !== 'ios' || /Add to Home Screen/.test(st.hint)), st.hint);
  ok('the tap stayed on the button (still the title)', st.screen === 'title');
  if (kind === 'api') { await tapAt(1478, 56); await pg.waitForTimeout(800); ok('EXIT FULL SCREEN leaves it', !(await pg.evaluate(() => MAX.fullscreen.active()))); }
  for (const s of ['settings', 'pause']) { await pg.evaluate((s) => MAX.ui.show(s), s); await pg.waitForTimeout(900); await snap(s); ok(s + ': the same button is there', await pg.evaluate(() => MAX.ui.screen) === s); }
  ok('no errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close();
}
console.log(bad ? bad + ' FAILED' : 'PHONE PASS'); process.exit(bad ? 1 : 0);
