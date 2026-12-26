// Touch play on emulated tablets (MAX-076): node tools/touch.mjs [--engines chromium,webkit] [--secs 70] [--shot DIR]
// A real touchscreen tap on the real game: title menu by tap, then a shift played ONLY by tapping where the help arrow points
// (stations, the pass), then pause by tap. Exit 1 on any failure. This container draws in software: read timings as relative.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const pw = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js')('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const engines = arg('engines', 'chromium,webkit').split(','), secs = +arg('secs', 70), shot = arg('shot', ''); if (shot) fs.mkdirSync(shot, { recursive: true });
let bad = 0; const ok = (name, c, note = '') => { console.log((c ? 'PASS ' : 'FAIL ') + name + (note ? '  (' + note + ')' : '')); if (!c) bad++; };
for (const name of engines) {
  console.log('== ' + name);
  const opts = name === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] } : {};
  let b; try { b = await pw[name].launch(opts); } catch (e) { console.log('FAIL launch ' + e.message.split('\n')[0]); bad++; continue; }
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), errs = [];
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(1500);
  const tap = async (x, y) => { const r = await pg.evaluate(() => { const b = document.getElementById('game').getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; }); await pg.touchscreen.tap(r.l + (x / 1600) * r.w, r.t + (y / 900) * r.h); };
  const screen = () => pg.evaluate(() => MAX.ui.screen);
  ok('no touch buttons before a finger is used', await pg.evaluate(() => MAX.touch && MAX.touch.used === false));
  for (let i = 0; i < 3 && (await screen()) === 'title'; i++) { await tap(1327, 196); await pg.waitForTimeout(1500); } // PLAY on the title (retried: a busy machine can miss the first tap)
  const s1 = await screen(); ok('title: tap PLAY opens the next screen', s1 && s1 !== 'title', s1);
  ok('a finger switches the touch scheme on', await pg.evaluate(() => MAX.touch.used));
  await pg.reload(); await pg.waitForTimeout(1200); await tap(800, 700); // a fresh page, then one tap so the touch scheme is on, as it would be for a real player
  // The town by finger: PAPER TOWN, which needs WebGL (MAX-189). Tapping a shift's plate walks there and starts it. An engine with no WebGL
  // here (this container's Chromium) shows NO 3D, NO TOWN instead, and nothing starts: that is checked instead, and said.
  await pg.evaluate(() => { MAX.noSave = true; MAX.ui.show('map'); }); await pg.waitForTimeout(3200);
  if (shot) await pg.screenshot({ path: path.join(shot, name + '-town.png') });
  if (await pg.evaluate(() => MAX.overworld.noTown)) {
    await tap(1000, 600); await pg.waitForTimeout(1500); const sc = await screen();
    ok('town: no WebGL in this ' + name + ', so NO 3D, NO TOWN shows and a tap starts nothing', sc === 'map', sc + ': ' + (await pg.evaluate(() => MAX.overworld.noTown)));
  } else {
    // a tap on a thing in the town pokes it, the same as ENTER on it, and never opens the map (MAX-198)
    await pg.waitForTimeout(2500); const tg = (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => q.w > 0 && q.x > 300 && q.x < 1300 && q.y > 260 && q.y < 700 && !/^(st\d|door|ticket|p_)/.test(q.id));
    if (tg) { await tap(tg.x, tg.y); await pg.waitForTimeout(400); const sc = await screen(), said = await pg.evaluate(() => MAX.overworld.town.said); ok('town (PAPER TOWN): a tap on the ' + tg.id + ' pokes it, no map', sc === 'map' && said, sc + ' said=' + said); await pg.waitForTimeout(1500); }
    else ok('town (PAPER TOWN): something to poke in view', false, 'no target');
    // a finger's way to a shift: the MAP button over the town, then the next shift's plate on the town map (MAX-181)
    for (let i = 0; i < 3 && (await screen()) === 'map'; i++) { await tap(104, 106); await pg.waitForTimeout(1500); }
    const at = await pg.evaluate(() => { const p = MAX.overworld.model.next(); return [p.x, p.y]; });
    for (let i = 0; i < 3 && (await screen()) === 'townmap'; i++) { await tap(at[0], at[1]); await pg.waitForTimeout(3000); }
    const sc = await screen(); ok('town (PAPER TOWN): MAP, then a tap on the next shift reaches it', sc && sc !== 'map' && sc !== 'townmap', sc);
  }
  await pg.reload(); await pg.waitForTimeout(1200); await tap(800, 700);
  await pg.evaluate(() => { MAX.noSave = true; MAX.ui.show(null); MAX.startShift({ world: 0, shift: 0, players: 1, upgrades: [], seed: 11, difficulty: 'chill' }); }); for (let i = 0; i < 30 && (await pg.evaluate(() => MAX.ui.countdown)) > 0; i++) { if (i === 1) ok('the shift card starts with a tap', await pg.evaluate(() => MAX.ui.cardWaits || MAX.ui.countdown > 0)); await tap(800, 450); await pg.waitForTimeout(300); } // the card waits for a tap, then counts down
  if (shot) await pg.screenshot({ path: path.join(shot, name + '-start.png') });
  const t0 = Date.now(); let taps = 0, last = null, shots = 0;
  while ((Date.now() - t0) / 1000 < secs || ((Date.now() - t0) / 1000 < secs * 3 && !(await pg.evaluate(() => MAX.game.stats.served >= 3)))) { // at least secs of real time, and on a busy machine until 3 dishes are out
    const st = await pg.evaluate(() => { const g = MAX.game; if (g.mode !== 'play') return { mode: g.mode }; const n = MAX.nextStep(0), t = MAX.touch; return { mode: 'play', busy: !!t.tgt, step: n && { x: n.x, y: n.y, v: n.verb, id: n.station ? n.station.id : n.loose ? 'l' : null } }; });
    if (st.mode !== 'play') break;
    if (!st.busy && st.step && st.step.v !== 'wait') { await tap(st.step.x, st.step.y); taps++; if (shot && shots < 2 && taps > 6 + shots * 10) { await pg.waitForTimeout(250); await pg.screenshot({ path: path.join(shot, name + '-play' + shots++ + '.png') }); } }
    await pg.waitForTimeout(150);
  }
  const r = await pg.evaluate(() => ({ score: MAX.game.score, served: MAX.game.stats.served, t: MAX.game.t, mode: MAX.game.mode }));
  ok('a shift played only by taps serves dishes', r.served >= 2 && r.score > 0, `${taps} taps, served ${r.served}, score ${r.score}, ${r.t.toFixed(0)} s in`);
  if (r.mode === 'play') { await tap(210, 58); await pg.waitForTimeout(500); ok('pause by tap', (await screen()) === 'pause'); await tap(800, 360); await pg.waitForTimeout(500); }
  ok('no console errors', !errs.length, errs.slice(0, 2).join(' | ')); await b.close();
}
process.exit(bad ? 1 : 0);
