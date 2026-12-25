// Real frame times of the REAL game loop (requestAnimationFrame) at a chosen device pixel ratio, per world, in the busiest case:
// boss shift, 2 players, stations on fire, MAX MODE and TACO TIME held on together, bot playing.
// usage: node tools/perf.mjs [--engine chromium|firefox|webkit] [--dpr 2] [--w 1440 --h 900] [--secs 8] [--worlds 0,1,2,3,4] [--runs 1] [--calm] [--res N|auto]
//        --res passes ?res= to the game (src/app/view.js): a fixed backing scale, or auto to run the frame governor, which is off under automation
//        node tools/perf.mjs --mem [--minutes 20]       memory over a long endless run (Chromium only; drives the sim faster than real time)
//        node tools/perf.mjs --cold                     first-seen-sprite hitches: frames right after the sprite cache is emptied
//        node tools/perf.mjs --start [--kbps 1600]       start-up: from file://, then over gzip HTTP throttled to --kbps: bytes, page loaded, first frame, title ready
//        node tools/perf.mjs --ablate [--frames 90] [--whole]     full cost of a frame (drawing plus the canvas finishing its raster), then the same with one part
//                                                       switched off at a time: the difference is what that part costs. Frames are driven by hand, so it is precise
// CAUTION: this container renders in software. Compare numbers between runs here, do not read them as Mac numbers.
import { createRequire } from 'module';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js');
const pw = req('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const has = (k) => process.argv.includes('--' + k), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const engine = arg('engine', 'chromium'), dpr = +arg('dpr', 2), W = +arg('w', 1440), H = +arg('h', 900), secs = +arg('secs', 8), runs = +arg('runs', 1);
const worlds = arg('worlds', '0,1,2,3,4').split(',').map(Number), NAMES = ['diner', 'neon', 'inferno', 'volcano', 'orbit'];
async function launch() {
  const o = engine === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files', '--js-flags=--expose-gc', '--enable-precise-memory-info'] } : {};
  const b = await pw[engine].launch(o), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr }), pg = await ctx.newPage(), errs = [];
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(e.message));
  // Canvas bitmaps live outside the JS heap: keep a weak list of every canvas the game makes, to add up their pixels later
  await pg.addInitScript(() => { const all = (window.__canvases = []), make = document.createElement.bind(document); document.createElement = (t, o) => { const e = make(t, o); if (String(t).toLowerCase() === 'canvas') all.push(new WeakRef(e)); return e; };
    window.__canvasMB = () => { let px = 0, n = 0; for (const r of all) { const c = r.deref(); if (c && c.width * c.height > 0) { px += c.width * c.height; n++; } } const g = document.getElementById('game'); return { n, MB: +((px * 4) / 1048576).toFixed(1), screenMB: +((g.width * g.height * 4) / 1048576).toFixed(1) }; }; });
  await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0' + (arg('res') ? '&res=' + arg('res') : '')); await pg.waitForTimeout(600);
  return { b, pg, errs };
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const f1 = (v) => v.toFixed(1);
// Installed in the page: wraps the real loop's hooks to time update / render / ui, and records every rAF interval.
const INSTRUMENT = () => {
  const T = (window.__perf = { raf: [], upd: [], ren: [], ui: [], fxu: [], last: 0, on: false });
  const wrap = (o, k, arr) => { const f = o[k]; o[k] = function () { if (!T.on) return f.apply(this, arguments); const t = performance.now(); try { return f.apply(this, arguments); } finally { arr.push(performance.now() - t); } }; };
  wrap(MAX, 'update', T.upd); wrap(MAX, 'render', T.ren); wrap(MAX.ui, 'draw', T.ui); wrap(MAX.fx, 'update', T.fxu);
  const loop = (now) => { if (T.on && T.last) T.raf.push(now - T.last); T.last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
};
// Keeps the busiest case alive: MAX MODE, Taco Time and several fires, re-armed every 100 ms.
const BUSY = (w, calm) => {
  MAX.noSave = true; MAX.ui.show(null); MAX.startShift({ world: w, shift: calm ? 1 : 2, players: 2, upgrades: [], seed: 777 }); MAX.game.mode = 'play'; MAX.game.frozen = false; MAX.bot.start('average');
  if (!calm) window.__busy = setInterval(() => { const g = MAX.game; if (g.mode !== 'play') return; g.maxT = Math.max(g.maxT, 5); g.maxDur = Math.max(g.maxDur || 0, 8); g.tacoTime = Math.max(g.tacoTime, 5); let n = 0; for (const s of g.stations) if (s.type !== 'crate' && s.type !== 'counter' && n++ < 4) { s.fire = Math.max(s.fire || 0, 0.7); s.fireAge = 0; } if (g.boss) g.boss.hp = Math.max(g.boss.hp, 0.5 * (g.boss.max || g.boss.hp)); g.timeLeft = Math.max(g.timeLeft, 30); }, 100);
};
async function frames(pg, w, calm, warm) {
  await pg.evaluate(([w, calm, f]) => { eval('(' + f + ')')(w, calm); }, [w, calm, BUSY.toString()]);
  await pg.waitForTimeout(warm); // sprite caches fill, shift intro passes
  await pg.evaluate(() => { for (const k of ['raf', 'upd', 'ren', 'ui', 'fxu']) __perf[k].length = 0; __perf.on = true; });
  await pg.waitForTimeout(secs * 1000);
  const r = await pg.evaluate(() => { __perf.on = false; clearInterval(window.__busy); const g = MAX.game; return { ...__perf, view: { ...MAX.view.stats, level: MAX.view.level, skip: MAX.view.skip }, state: { mode: g.mode, maxT: g.maxT, taco: g.tacoTime, boss: !!g.boss, fires: g.stations.filter((s) => s.fire > 0).length, chefs: g.chefs.length, customers: g.customers.length, items: g.items.length } }; });
  return r;
}
function row(label, r) {
  const rf = r.raf, js = r.upd.map((v, i) => v + (r.ren[i] || 0) + (r.ui[i] || 0));
  return `${label.padEnd(9)} frames=${String(rf.length).padStart(4)}  rAF ms  median ${f1(q(rf, 0.5)).padStart(5)}  p95 ${f1(q(rf, 0.95)).padStart(5)}  worst ${f1(Math.max(0, ...rf)).padStart(5)} | js ms (update+render+ui) median ${f1(q(js, 0.5)).padStart(5)} p95 ${f1(q(js, 0.95)).padStart(5)} worst ${f1(Math.max(0, ...js)).padStart(5)} | render median ${f1(q(r.ren, 0.5))} ui ${f1(q(r.ui, 0.5))} update ${f1(q(r.upd, 0.5))} fx ${f1(q(r.fxu, 0.5))}`;
}
if (has('mem')) {
  if (engine !== 'chromium') { console.log('--mem needs Chromium (performance.memory, gc)'); process.exit(2); }
  const { b, pg, errs } = await launch(), minutes = +arg('minutes', 12);
  const out = await pg.evaluate(async ([minutes]) => {
    MAX.noSave = true; MAX.manual = true; MAX.ui.show(null); MAX.startShift({ world: 2, shift: 1, players: 2, endless: true, upgrades: [], seed: 5 }); MAX.game.frozen = false; MAX.game.mode = 'play'; MAX.bot.start('average'); const g = MAX.game, rows = [], gc = () => window.gc && window.gc();
    const count = () => ({ items: g.items.length, customers: g.customers.length, chefs: g.chefs.length, hazards: (g.hazards || []).length });
    for (let m = 0; m <= minutes; m++) {
      if (m) for (let i = 0; i < 3600; i++) { g.frozen = false; if (g.mode !== 'play') { g.mode = 'play'; } g.lives = 3; /* waves must advance as in real play (new recipes, new sprites), so the clock runs; three hearts keep the kitchen open */ if (g.mode === 'play') MAX.update(1 / 60); if (i % 4 === 0) MAX.draw(); if (MAX.fx && i % 3 === 0) MAX.fx.update(1 / 20); if (i % 600 === 0) await new Promise((r) => setTimeout(r)); }
      gc(); await new Promise((r) => setTimeout(r, 50)); gc(); const cv = __canvasMB(); rows.push({ min: m, heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), canvases: cv.n, canvasMB: cv.MB, wave: g.wave, score: g.score, mode: g.mode, sprites: MAX.spriteCount ? MAX.spriteCount() : -1, ...count() });
    } return rows;
  }, [minutes]);
  for (const r of out) console.log(JSON.stringify(r)); const d = out[out.length - 1].heapMB - out[Math.min(3, out.length - 1)].heapMB;
  console.log(`JS heap change from minute 3 to ${minutes}: ${d >= 0 ? '+' : ''}${d.toFixed(1)} MB (note: canvas/sprite bitmaps are not in the JS heap)`); if (errs.length) console.log('ERRORS', errs.slice(0, 5)); await b.close(); process.exit(errs.length ? 1 : 0);
}
if (has('start')) {
  const http = await import('node:http'), zlib = await import('node:zlib'), fs = await import('node:fs');
  const file = await ensureBuilt(), raw = fs.readFileSync(file), gz = zlib.gzipSync(raw, { level: 9 }), kbps = +arg('kbps', 1600);
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'gzip' }); r.end(gz); }).listen(0);
  const port = srv.address().port, b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--js-flags=--expose-gc'] });
  console.log(`page ${(raw.length / 1024).toFixed(0)} KB, gzip ${(gz.length / 1024).toFixed(0)} KB`);
  for (const [label, url, throttle] of [['file://', pathToFileURL(file).href, 0], ['http gzip, unthrottled', `http://127.0.0.1:${port}/`, 0], [`http gzip at ${kbps} kbit/s, 150 ms`, `http://127.0.0.1:${port}/`, kbps]]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }), pg = await ctx.newPage();
    if (throttle) { const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (throttle * 1000) / 8, uploadThroughput: 100000 }); }
    await pg.addInitScript(() => { window.__t = { frames: [] }; const raf = window.requestAnimationFrame.bind(window); let n = 0; const tick = (t) => { if (n++ < 3 || window.__t.frames.length < 3) window.__t.frames.push(performance.now());
        if (!window.__t.title && window.MAX && MAX.ui && MAX.ui.screen === 'title' && MAX.draw) window.__t.title = performance.now(); if (!window.__t.band && window.MAX && MAX.music && MAX.music.recorded) window.__t.band = performance.now(); if (n < 4000 && !(window.__t.title && window.__t.band)) raf(tick); }; raf(tick);
      new PerformanceObserver((l) => { for (const e of l.getEntries()) (window.__t.long ||= []).push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); });
    await pg.goto(url + '?splash=0', { waitUntil: 'load', timeout: 120000 });
    const r = await pg.evaluate(async () => { const t0 = performance.now(); while (!(window.MAX && MAX.ui && MAX.ui.screen === 'title' && MAX.music.recorded) && performance.now() - t0 < 20000) await new Promise((r) => setTimeout(r, 20)); await new Promise((r) => setTimeout(r, 3000)); if (window.gc) { gc(); gc(); }
      const nav = performance.getEntriesByType('navigation')[0]; return { response: Math.round(nav.responseEnd), dom: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), firstFrame: Math.round(window.__t.frames.find((f) => f > nav.domContentLoadedEventStart) || 0), title: Math.round(window.__t.title || 0), band: Math.round(window.__t.band || 0), long: window.__t.long || [], heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
    console.log(`${label.padEnd(34)} bytes in ${String(r.response).padStart(6)} ms | script run, page ready ${String(r.dom).padStart(6)} ms | title drawn ${String(r.title).padStart(6)} ms | recorded band ready ${String(r.band).padStart(6)} ms | JS heap ${r.heapMB} MB | long tasks (start ms, length ms): ${r.long.slice(0, 8).map((x) => x.join('+')).join(' ')}`);
    await ctx.close();
  }
  srv.close(); await b.close(); process.exit(0);
}
if (has('ablate')) {
  // Parts that can be switched off from outside. Each entry: label and a function body run in the page that returns an undo function.
  const PARTS = {
    backdrop: "const f = MAX.drawBackdrop; MAX.drawBackdrop = () => {}; return () => (MAX.drawBackdrop = f);",
    floor: "const f = MAX.drawFloor; MAX.drawFloor = () => {}; return () => (MAX.drawFloor = f);",
    stations: "const f = MAX.drawStation; MAX.drawStation = () => {}; return () => (MAX.drawStation = f);",
    chefs: "const f = MAX.drawChef; MAX.drawChef = () => {}; return () => (MAX.drawChef = f);",
    customers: "const f = MAX.drawCustomer; MAX.drawCustomer = () => {}; return () => (MAX.drawCustomer = f);",
    boss: "const f = MAX.drawBoss; MAX.drawBoss = () => {}; return () => (MAX.drawBoss = f);",
    'fx under': "const f = MAX.fx.drawUnder; MAX.fx.drawUnder = () => {}; return () => (MAX.fx.drawUnder = f);",
    'fx over (particles)': "const f = MAX.fx.drawOver; MAX.fx.drawOver = () => {}; return () => (MAX.fx.drawOver = f);",
    'fx screen (MAX overlay)': "const f = MAX.fx.drawScreen; MAX.fx.drawScreen = () => {}; return () => (MAX.fx.drawScreen = f);",
    'hud and menus': "const f = MAX.ui.draw; MAX.ui.draw = () => {}; return () => (MAX.ui.draw = f);",
    'story scene': "const f = MAX.vn && MAX.vn.draw; if (!f) return () => {}; MAX.vn.draw = () => {}; return () => (MAX.vn.draw = f);",
  };
  const n = +arg('frames', 90), { b, pg, errs } = await launch();
  console.log(`engine=${engine} dpr=${dpr} viewport=${W}x${H}, ${n} frames each, ${has('calm') ? 'calm shift' : 'boss + 2P + fires + MAX MODE + TACO TIME'}; ms per frame including raster`);
  for (const w of worlds) {
    await pg.evaluate(([w, calm, f]) => { eval('(' + f + ')')(w, calm); }, [w, has('calm'), BUSY.toString()]); await pg.waitForTimeout(2500);
    const measure = (body) => pg.evaluate(async ([n, body]) => {
      MAX.manual = true; const undo = new Function(body)(), cv = document.getElementById('game'), cx = cv.getContext('2d'), out = [];
      for (let i = 0; i < n + 10; i++) { MAX.fx.update(1 / 60); MAX.ui.update(1 / 60); MAX.update(1 / 60); const t = performance.now(); MAX.draw(); cx.getImageData(0, 0, 1, 1); if (i >= 10) out.push(performance.now() - t); if (i % 15 === 0) await new Promise((r) => setTimeout(r)); }
      undo(); MAX.manual = false; out.sort((a, b) => a - b); return { med: out[out.length >> 1], p95: out[Math.floor(out.length * 0.95)], canvas: cv.width + 'x' + cv.height };
    }, [n, body]);
    // Other processes share the machine: every part is measured against a baseline taken right next to it, in several rounds.
    const rounds = +arg('rounds', 3), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], base = [], rows = [];
    for (const [label, body] of Object.entries(has('whole') ? {} : PARTS)) { // --whole: only the whole frame
      const on = [], off = [];
      for (let i = 0; i < rounds; i++) { on.push((await measure('return () => {};')).med); off.push((await measure(body)).med); }
      base.push(...on); rows.push([label, med(on) - med(off), med(off)]);
    }
    const all = await measure('return () => {};'); if (!base.length) for (let i = 0; i < rounds; i++) base.push((await measure('return () => {};')).med);
    console.log(`${NAMES[w].padEnd(8)} canvas ${all.canvas}  whole frame median ${f1(med(base))} ms (p95 of one run ${f1(all.p95)} ms)`);
    for (const [label, d, r] of rows) console.log(`         ${label.padEnd(24)} costs ${f1(d).padStart(6)} ms   (${f1(r)} ms without it)`);
    await pg.evaluate(() => clearInterval(window.__busy));
  }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5)); await b.close(); process.exit(errs.length ? 1 : 0);
}
if (has('cold')) {
  const { b, pg, errs } = await launch(); await pg.evaluate(INSTRUMENT);
  for (const w of worlds) {
    // Start the shift, empty the sprite cache, and look at the first seconds: that is what a player sees when art is first needed.
    await pg.evaluate(([w, f]) => { eval('(' + f + ')')(w, false); }, [w, BUSY.toString()]); await pg.waitForTimeout(500);
    await pg.evaluate(() => { MAX.clearSprites(); for (const k of ['raf', 'upd', 'ren', 'ui', 'fxu']) __perf[k].length = 0; __perf.on = true; }); await pg.waitForTimeout(3000);
    const r = await pg.evaluate(() => { __perf.on = false; clearInterval(window.__busy); return __perf; }), big = r.raf.filter((v) => v > 33).length;
    console.log(`${NAMES[w].padEnd(8)} first 3 s after empty cache: ${r.raf.length} frames, ${big} longer than 33 ms, worst rAF ${f1(Math.max(...r.raf))} ms, worst render() ${f1(Math.max(...r.ren))} ms, median ${f1(q(r.raf, 0.5))}`);
  }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5)); await b.close(); process.exit(0);
}
console.log(`engine=${engine} dpr=${dpr} viewport=${W}x${H} ${secs}s per world, ${has('calm') ? 'calm shift' : 'boss + 2P + fires + MAX MODE + TACO TIME'}, ${runs} run(s)`);
const { b, pg, errs } = await launch(); await pg.evaluate(INSTRUMENT);
console.log('canvas', await pg.evaluate(() => { const c = document.getElementById('game'); return c.width + 'x' + c.height; }));
for (const w of worlds) for (let i = 0; i < runs; i++) { const r = await frames(pg, w, has('calm'), 2500); console.log(row(NAMES[w] + (runs > 1 ? '#' + (i + 1) : ''), r), `canvas ${r.view.w}x${r.view.h}${r.view.level || r.view.skip ? ` governor L${r.view.level}${r.view.skip ? ' half-rate' : ''}` : ''}`, has('v') ? JSON.stringify(r.state) : ''); }
if (errs.length) { console.log('ERRORS', errs.slice(0, 5)); }
await b.close(); process.exit(errs.length ? 1 : 0);
