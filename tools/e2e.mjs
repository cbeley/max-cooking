// Real-input end-to-end test: plays MAX COOKING with ONLY real keyboard, mouse and (stubbed) gamepad events.
// Reading MAX.game / MAX.ui state is allowed for assertions and to "see the screen" like a human; nothing mutates state directly.
// The hand-play driver follows the same on-screen arrow a player sees (MAX.nextStep) and presses real keys.
// usage: node tools/e2e.mjs [--shot dir] [--only name,name] [--query xmas=1] [--engine webkit|chromium] ; prints PASS/FAIL per step, exit 1 on any
// failure or console error. The town is PAPER TOWN, which needs WebGL (MAX-189): the default engine is WebKit, the one with WebGL in our
// containers; --engine chromium where Chromium has a GPU (a desktop).
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
import { playMini, playShowdown, playConcert } from './minis-player.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js');
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const pw = req('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const shotDir = arg('shot', null); if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
const only = arg('only', null)?.split(',');
const timeline = +arg('timeline', 0); // seconds between screenshots during the first hand-play (also plays the full first 60 s); needs --shot
const URL_ = pathToFileURL(await ensureBuilt()).href + '?splash=0' + (arg('query', '') ? '&' + arg('query', '') : ''); // --query xmas=0 or xmas=1: the season off or on (MAX-141)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = []; let consoleErrors = 0;

const ENGINE = arg('engine', 'webkit');
const browser = ENGINE === 'chromium' ? await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] }) : await pw[ENGINE].launch();

async function newSession({ pad = false, ctx = null, w = 1600, h = 900 } = {}) {
  const context = ctx || (await browser.newContext({ viewport: { width: w, height: h } }));
  const pg = await context.newPage();
  pg.on('console', (m) => { if (m.type() === 'error') { consoleErrors++; console.log('  CONSOLE ERROR:', m.text()); } });
  pg.on('pageerror', (e) => { consoleErrors++; console.log('  PAGE ERROR:', e.message); });
  if (pad) await pg.addInitScript(() => {
    window.__pad = null; // set by the test: {axes:[..], pressed:Set}
    navigator.getGamepads = () => {
      if (!window.__pad) return [null, null, null, null];
      const btn = (i) => ({ pressed: window.__pad.pressed.has(i), touched: false, value: window.__pad.pressed.has(i) ? 1 : 0 });
      return [{ id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: window.__pad.axes, buttons: Array.from({ length: 17 }, (_, i) => btn(i)) }, null, null, null];
    };
  });
  await pg.goto(URL_); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 8000 });
  await pg.waitForTimeout(900);
  return pg;
}
const snap = async (pg, name) => { if (shotDir) await pg.screenshot({ path: path.join(shotDir, name + '.png') }); };
const state = (pg) => pg.evaluate(() => ({ card: [MAX.ui.cardGo, MAX.ui.cardT], wipe: MAX.ui.kit.wiping(), at: [MAX.game.world, MAX.game.shift, MAX.game.difficulty], vn: MAX.vn.active, screen: MAX.ui.screen, mode: MAX.game && MAX.game.mode, countdown: MAX.ui.countdown, frozen: MAX.game && MAX.game.frozen, over: MAX.game && MAX.game.over }));
async function waitFor(pg, fn, arg_, ms = 8000, what = 'condition') {
  try { await pg.waitForFunction(fn, arg_, { timeout: ms, polling: 50 }); } catch (e) { throw new Error('timeout waiting for ' + what + ' | state=' + JSON.stringify(await state(pg))); }
}
/** A friend with a question waits in the town; on the way to the next shift (ENTER, then ENTER on the town map) she is heard out first (MAX-168, MAX-181). */
async function walkInto(pg, id) {
  await waitFor(pg, (id) => MAX.ui.screen === 'map' && MAX.overworld.three && !MAX.ui.kit.wiping() && MAX.overworld.crowd.some((q) => q.id === id), id, 15000, id + ' in the town'); await pg.waitForTimeout(500);
  await press(pg, 'Enter'); await waitFor(pg, () => MAX.ui.screen === 'townmap' && !MAX.ui.kit.wiping(), null, 4000, 'the town map'); await pg.waitForTimeout(300); await press(pg, 'Enter');
}
const inStreet = (pg, id) => pg.evaluate((id) => MAX.overworld.crowd.some((q) => q.id === id), id);
/** PAPER TOWN is the map screen (MAX-189): wait until it draws. */
const inTown = (pg) => waitFor(pg, () => MAX.ui.screen === 'map' && MAX.overworld.three && !MAX.ui.kit.wiping(), null, 15000, 'PAPER TOWN');
/** A shift by mouse: the MAP button over the town opens the town map (MAX-181), and a click on the shift's plate (or the boss's door) cooks it. */
async function clickStop(pg, w, s) {
  await inTown(pg); await pg.waitForTimeout(400); await click(pg, 104, 106); await waitFor(pg, () => MAX.ui.screen === 'townmap' && !MAX.ui.kit.wiping(), null, 4000, 'the town map from its button'); await pg.waitForTimeout(300);
  const [x, y] = await pg.evaluate(([w, s]) => { const p = MAX.overworld.walk.stopAt(w, s); return [p.x, p.y]; }, [w, s]); await click(pg, x, y);
}
/** The next shift by keys (or the pad's A, as tap): ENTER on the street opens the town map with it picked, ENTER cooks it (MAX-181). */
async function enterNext(pg, tap = () => press(pg, 'Enter')) {
  await inTown(pg); await pg.waitForTimeout(400); await tap(); await waitFor(pg, () => MAX.ui.screen === 'townmap' || !MAX.ui.screen || MAX.vn.active, null, 4000, 'the town map from ENTER');
  if (await pg.evaluate(() => MAX.ui.screen === 'townmap')) { await pg.waitForTimeout(300); await tap(); }
}
async function click(pg, lx, ly) { // logical 1600x900 coords -> real mouse events
  const r = await pg.evaluate(() => { const b = document.getElementById('game').getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; });
  const x = r.l + (lx / 1600) * r.w, y = r.t + (ly / 900) * r.h;
  await pg.mouse.move(x, y, { steps: 3 }); await pg.waitForTimeout(80); await pg.mouse.down(); await pg.waitForTimeout(60); await pg.mouse.up(); await pg.waitForTimeout(120);
}
const press = async (pg, key, ms = 60) => { await pg.keyboard.down(key); await pg.waitForTimeout(ms); await pg.keyboard.up(key); await pg.waitForTimeout(60); };
const screen = (pg) => pg.evaluate(() => MAX.ui.screen);
/** Settings row i's middle: with the 3D town there is a Town row and the rows pack tighter (ui.js SCREENS.settings). */
const rowY = async (pg, i) => ((await pg.evaluate(() => !!(MAX.overworld.can3d && MAX.overworld.can3d()))) ? 178 + i * 45 : 180 + i * 50);

// ---- title -> players -> map -> shift, by mouse only ----
const talking = (pg) => pg.evaluate(() => MAX.ui.inScene);
/** Reads a scene the way a player does: Space finishes a line, Space again goes on, also through the goal card. Returns how many lines there were. */
async function readScene(pg, { by = 'key', shot = null } = {}) {
  await waitFor(pg, () => MAX.vn.line && !MAX.ui.kit.wiping(), null, 8000, 'a scene'); const of = (await pg.evaluate(() => MAX.vn.line)).of; let n = 0, last = -1;
  // Lines can be hidden on this road and a choice can add lines (MAX-123), so follow whatever is on, not a fixed count. A choice gets ticket 1.
  for (let t = 0; t < 120 && (await talking(pg)); t++) {
    const s = await pg.evaluate(() => ({ line: MAX.vn.line, choice: MAX.vn.choice, wipe: MAX.ui.kit.wiping() })); if (s.wipe) { await pg.waitForTimeout(150); continue; }
    if (s.choice) { if (s.choice.ready) { if (by === 'mouse') await click(pg, 800 - (s.choice.n === 3 ? 466 : 305), 580); else await press(pg, 'Digit1'); } await pg.waitForTimeout(300); continue; }
    if (s.line && s.line.i !== last) { last = s.line.i; n++; await pg.waitForTimeout(260); if (shot && n === 3) await snap(pg, shot); }
    if (by === 'mouse') await click(pg, 700, 780); else await press(pg, 'Space'); await pg.waitForTimeout(130);
  }
  must(!(await talking(pg)), 'the scene did not end'); return Math.max(n, of ? 1 : 0);
}
/** Skips a scene by holding Escape, if one is playing or about to. */
async function skipScene(pg, ms = 1600) {
  try { await pg.waitForFunction(() => MAX.vn.active && !MAX.ui.kit.wiping(), null, { timeout: ms, polling: 50 }); } catch (e) { return false; }
  for (let n = 0; n < 16 && (await pg.evaluate(() => MAX.vn.active)); n++) { await pg.waitForTimeout(300); if (await pg.evaluate(() => MAX.ui.kit.wiping())) continue; if (await pg.evaluate(() => !!MAX.vn.choice)) { await pg.waitForFunction(() => !MAX.vn.choice || MAX.vn.choice.ready, null, { timeout: 3000 }); await press(pg, 'Digit1'); await pg.waitForTimeout(900); continue; } /* holding Esc stops at a choice (MAX-123): pick the first ticket */ if (await pg.evaluate(() => MAX.vn.line && MAX.vn.line.goal)) { await pg.waitForTimeout(400); await press(pg, 'Escape'); } else await press(pg, 'Escape', 850); }
  await waitFor(pg, () => !MAX.vn.active, null, 9000, 'the scene to be skipped'); return true;
}
/** PICK YOUR CHEF (MAX-085) comes after WHO'S COOKING: LET'S COOK takes the saved chefs as they are. */
async function throughChefs(pg, how = 'mouse') {
  await waitFor(pg, () => MAX.ui.screen === 'chefs' && !MAX.ui.kit.wiping(), null, 4000, 'chef picker'); await pg.waitForTimeout(500);
  if (how === 'mouse') await click(pg, 800, 830); else if (how === 'key') await press(pg, 'Enter'); else await how();
  await waitFor(pg, () => MAX.ui.screen !== 'chefs', null, 4000, 'leaving the chef picker');
}
/** From the town to the title: Esc, twice if a quit shift left you in its dining room (Esc there steps out to the street). */
async function toTitle(pg) { for (let i = 0; i < 4 && (await screen(pg)) !== 'title'; i++) { if (!(await pg.evaluate(() => MAX.ui.kit.wiping()))) await press(pg, 'Escape'); await pg.waitForTimeout(900); } await waitFor(pg, () => MAX.ui.screen === 'title', null, 5000, 'title'); }
async function mouseToShift(pg, { players = 1, diff = 'chill', world = 0, shift = 0, chefs = 'mouse' } = {}) {
  if (await pg.evaluate(() => !MAX.story.seen('intro'))) { // a fresh save goes from PLAY through the opening into 1-1; leave by the pause menu to reach the menus
    await click(pg, 1330, 200); must(await skipScene(pg, 4000), 'PLAY on a fresh save did not start the opening'); await waitGo(pg); await press(pg, 'Escape'); await pg.waitForTimeout(500); await click(pg, 520, 696);
    await waitFor(pg, () => MAX.ui.screen === 'map', null, 5000, 'map after quitting the first shift'); await pg.waitForTimeout(900); await toTitle(pg); await pg.waitForTimeout(900);
  }
  await click(pg, 1330, 200); await waitFor(pg, () => MAX.ui.screen === 'players', null, 4000, 'players screen');
  await pg.waitForTimeout(700); // entrance animation
  await click(pg, 215 + ['story', 'chill', 'cook', 'max'].indexOf(diff) * 390, 695);
  await click(pg, players === 1 ? 470 : 1130, 370); await throughChefs(pg, chefs); await waitFor(pg, () => MAX.ui.screen === 'map', null, 4000, 'map screen');
  await pg.waitForTimeout(900);
  await clickStop(pg, world, shift);
  await skipScene(pg); await waitFor(pg, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 6000, 'shift start');
}
/** The shift card waits for a press (MAX-119): read it, press Space, then READY SET COOK. */
async function waitGo(pg, key = 'Space') {
  await waitFor(pg, () => MAX.ui.cardWaits || (!MAX.ui.screen && !MAX.ui.kit.wiping() && !MAX.vn.active && MAX.ui.countdown <= 0 && !MAX.game.frozen && MAX.game.mode === 'play'), null, 12000, 'the shift card'); // not the menu's idle game under a wipe
  if (await pg.evaluate(() => MAX.ui.cardWaits)) { await waitFor(pg, () => !MAX.ui.cardWaits || MAX.ui.cardT > 1.2, null, 8000, 'the prompt on the shift card'); await press(pg, key); } // a player presses once the prompt shows
  await waitFor(pg, () => MAX.ui.countdown <= 0 && !MAX.game.frozen && MAX.game.mode === 'play', null, 12000, 'countdown to finish');
}
/** Reads every scene that is on, one after the other, by pressing Space (or clicking) like a player. Returns the keys it saw. */
async function readAll(pg, by = 'key') {
  await waitFor(pg, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'a scene'); const keys = [];
  for (let n = 0; n < 300 && (await talking(pg)); n++) { const k = await pg.evaluate(() => MAX.vn.scene); if (k && keys.at(-1) !== k) keys.push(k); await pg.waitForTimeout(280); if (await pg.evaluate(() => MAX.ui.kit.wiping())) continue; const ch = await pg.evaluate(() => MAX.vn.choice); if (ch) { if (ch.ready) { if (by === 'mouse') await click(pg, ch.n === 3 ? 334 : 495, 520); else await press(pg, 'Digit1'); } continue; } /* a choice (MAX-123): ticket 1 */ if (by === 'mouse') await click(pg, 700, 780); else await press(pg, 'Space'); }
  must(!(await talking(pg)), 'the scenes did not end: ' + JSON.stringify(await pg.evaluate(() => ({ key: MAX.vn.scene, line: MAX.vn.line, choice: MAX.vn.choice, screen: MAX.ui.screen })))); return keys;
}
/** A friend may want a word after the scene (MAX-082). Says LATER with Escape, the way a player in a hurry would. */
async function passWord(pg, ms = 2500) {
  try { await pg.waitForFunction(() => MAX.ui.screen === 'word' && !MAX.ui.kit.wiping(), null, { timeout: ms, polling: 50 }); } catch (e) { return false; }
  await pg.waitForTimeout(700); await press(pg, 'Escape'); return true;
}
async function toDraft(pg) { await passWord(pg); await waitFor(pg, () => MAX.ui.screen === 'draft', null, 6000, 'draft screen'); }

// ---- the human: follow the arrow, press real keys ----
const DRIVER = () => {
  const g = MAX.game, S = MAX.sim, ch = g.chefs[0]; if (!ch || g.mode !== 'play' || g.frozen) return { idle: true };
  const st = MAX.nextStep(0); if (!st) return { dx: 0, dy: 0 };
  const T = S.T, tile = (v, o) => Math.floor((v - o) / T), c0 = tile(ch.x, S.OX), r0 = tile(ch.y, S.OY);
  if (st.verb === 'wait') return { dx: 0, dy: 0 };
  const tx = st.x, ty = st.y, gc = tile(tx, S.OX), gr = tile(ty, S.OY), onto = !!st.loose;
  const adj = onto ? c0 === gc && r0 === gr : Math.abs(c0 - gc) + Math.abs(r0 - gr) === 1;
  const key = st.station ? st.station : null;
  if (adj) {
    const dx = tx - ch.x, dy = ty - ch.y, face = Math.abs(dx) > Math.abs(dy) ? { dx: Math.sign(dx), dy: 0 } : { dx: 0, dy: Math.sign(dy) };
    const cx = S.OX + (c0 + 0.5) * T, cy = S.OY + (r0 + 0.5) * T; // keep roughly centred in lane while facing
    const ready = onto ? ch.loose : ch.target === key && ch.targetOk;
    const out = { ...face, dbg: st.label };
    if (ready || st.verb === 'chop' && ch.actTarget === key) { if (st.verb === 'chop' || st.verb === 'extinguish') out.action = true; else out.grab = true; }
    else if (onto) { out.dx = Math.sign(tx - ch.x) * (Math.abs(tx - ch.x) > 8 ? 1 : 0); out.dy = Math.sign(ty - ch.y) * (Math.abs(ty - ch.y) > 8 ? 1 : 0); }
    return out;
  }
  // BFS to a tile beside the goal
  const C = S.COLS, R = S.ROWS, from = new Int16Array(C * R).fill(-1), q = [r0 * C + c0]; from[q[0]] = q[0]; let end = -1;
  for (let i = 0; i < q.length; i++) {
    const c = q[i] % C, r = (q[i] / C) | 0;
    if (onto ? c === gc && r === gr : Math.abs(c - gc) + Math.abs(r - gr) === 1) { end = q[i]; break; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + a, nr = r + b, k = nr * C + nc; if (nc < 0 || nr < 0 || nc >= C || nr >= R || from[k] >= 0 || S.isSolid(nc, nr)) continue; from[k] = q[i]; q.push(k); }
  }
  if (end < 0) return { dx: 0, dy: 0, stuck: true };
  let n = end; while (from[n] !== q[0] && n !== q[0]) n = from[n];
  const nc = n % C, nr = (n / C) | 0, cx = S.OX + (nc + 0.5) * T, cy = S.OY + (nr + 0.5) * T, dx = cx - ch.x, dy = cy - ch.y;
  const horiz = nc !== c0, off = horiz ? dy : dx, along = horiz ? dx : dy;
  const o = { dx: 0, dy: 0 };
  if (Math.abs(off) > 16 && !(Math.abs(along) > 60 && Math.abs(off) < 30)) { if (horiz) o.dy = Math.sign(dy); else o.dx = Math.sign(dx); } else { if (horiz) o.dx = Math.sign(dx); else o.dy = Math.sign(dy); }
  return o;
};
const held = new Set();
async function applyKeys(pg, want, map) { // want: set of key names
  for (const k of [...held]) if (!want.has(k)) { await pg.keyboard.up(k); held.delete(k); }
  for (const k of want) if (!held.has(k)) { await pg.keyboard.down(k); held.add(k); }
}
async function releaseAll(pg) { for (const k of [...held]) { await pg.keyboard.up(k); held.delete(k); } }
/** Drive chef 0 with real keys until stop(page-state) is true or the shift ends. */
async function play(pg, { until = null, maxMs = 200000, onTick = null } = {}) {
  const t0 = Date.now(); let tapUp = 0;
  while (Date.now() - t0 < maxMs) {
    const s = await pg.evaluate(() => ({ mode: MAX.game.mode, over: MAX.game.over, screen: MAX.ui.screen })); // observe only
    if (s.mode !== 'play' || s.over || s.screen) break;
    if (until && (await pg.evaluate(until))) break;
    const d = await pg.evaluate(DRIVER); const want = new Set();
    if (!d.idle) {
      if (d.dx > 0) want.add('KeyD'); if (d.dx < 0) want.add('KeyA'); if (d.dy > 0) want.add('KeyS'); if (d.dy < 0) want.add('KeyW');
      if (d.action) want.add('KeyE');
      if (d.grab) { if (tapUp <= 0) { want.add('Space'); tapUp = 2; } } else tapUp = 0;
    }
    if (held.has('Space') && !want.has('Space') ) { /* released by applyKeys */ }
    if (tapUp > 0 && !want.has('Space')) tapUp--;
    await applyKeys(pg, want); if (onTick) await onTick(); await pg.waitForTimeout(45);
    if (held.has('Space')) { await pg.waitForTimeout(50); await pg.keyboard.up('Space'); held.delete('Space'); await pg.waitForTimeout(80); }
  }
  await releaseAll(pg);
}

// ---------------- step runner ----------------
async function step(name, fn) {
  if (only && !only.some((o) => name.includes(o))) return;
  const t = Date.now();
  try { const note = await fn(); results.push({ name, ok: true }); console.log(`PASS  ${name}${note ? '  (' + note + ')' : ''}  [${((Date.now() - t) / 1000).toFixed(1)}s]`); }
  catch (e) { results.push({ name, ok: false, why: e.message }); console.log(`FAIL  ${name}\n      ${e.message}`); }
}
const must = (c, msg) => { if (!c) throw new Error(msg); };

// =============== MAIN FLOW: one persistent context so localStorage survives reloads ===============
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
let pg = await newSession({ ctx });
await snap(pg, '01-title');
let served = 0;
await step('title shows, no console errors, canvas fits window', async () => {
  const r = await pg.evaluate(() => { const b = document.getElementById('game').getBoundingClientRect(); return { w: b.width, h: b.height, sc: MAX.ui.screen }; });
  must(r.sc === 'title', 'screen=' + r.sc); must(Math.abs(r.w / r.h - 16 / 9) < 0.02, 'aspect ' + r.w / r.h);
});
await step('mouse: title -> players -> difficulty -> map -> shift 1-1 (countdown starts)', async () => {
  await mouseToShift(pg, { players: 1, diff: 'chill' });
  const s = await pg.evaluate(() => ({ d: MAX.game.difficulty, w: MAX.game.world, s: MAX.game.shift, p: MAX.game.players, cd: MAX.ui.countdown }));
  must(s.d === 'chill' && s.w === 0 && s.s === 0 && s.p === 1, JSON.stringify(s)); await snap(pg, '02-countdown');
});
await step('countdown finishes and kitchen is playable', async () => { await waitGo(pg); await snap(pg, '03-play'); });
await step('hand-play 1-1 with real keys until >= 2 dishes served', async () => {
  await pg.evaluate(() => { window.__served = 0; MAX.on('serve', () => window.__served++); }); // observer only
  const tl0 = Date.now(); let tlN = 0;
  await play(pg, { until: timeline && shotDir ? () => window.__served >= 2 && false : () => window.__served >= 2, maxMs: timeline && shotDir ? 60000 : 90000, onTick: timeline && shotDir ? async () => { if ((Date.now() - tl0) / 1000 >= tlN * timeline) { await snap(pg, 'tl-' + String(tlN++).padStart(2, '0')); } } : null });
  served = await pg.evaluate(() => window.__served); await snap(pg, '04-served');
  must(served >= 2, 'only served ' + served + ' dishes in 90s; score=' + await pg.evaluate(() => MAX.game.score));
  return 'served ' + served;
});
await step('the phantom knife (MAX-121): walk away mid-chop and the knife stops, progress waits', async () => {
  const mid = () => MAX.game.stations.some((s) => s.type === 'board' && s.item && MAX.sim.choppable(s.item) && s.item.chop > 0.15 && s.item.chop < 0.75 && MAX.sim.boardBusy(s));
  await play(pg, { until: mid, maxMs: 90000 }); must(await pg.evaluate(mid), 'never caught a chop half done');
  const away = await pg.evaluate(() => { const c = MAX.game.chefs[0]; return Math.abs(c.fx) > Math.abs(c.fy) ? (c.fx > 0 ? 'KeyA' : 'KeyD') : c.fy > 0 ? 'KeyW' : 'KeyS'; });
  await releaseAll(pg); await pg.keyboard.down(away); await pg.waitForTimeout(500); await pg.keyboard.up(away); await pg.waitForTimeout(350);
  const look = () => { const b = MAX.game.stations.find((s) => s.type === 'board' && s.item && MAX.sim.choppable(s.item) && s.item.chop > 0); return b ? { busy: MAX.sim.boardBusy(b), chop: b.item.chop, act: MAX.game.chefs[0].chopT } : null; };
  const a = await pg.evaluate(look); await pg.waitForTimeout(1200); const b = await pg.evaluate(look); await snap(pg, '04b-phantom-knife');
  must(a && b, 'the half-chopped food went missing'); must(!a.busy && !b.busy, 'the knife is still moving: ' + JSON.stringify(b)); must(a.chop === b.chop && b.act === 0, 'it kept chopping by itself: ' + JSON.stringify([a, b]));
  return 'left at ' + Math.round(b.chop * 100) + '%';
});
await step('pause (Escape) and resume (mouse RESUME button)', async () => {
  await press(pg, 'Escape'); await waitFor(pg, () => MAX.game.mode === 'pause' && MAX.ui.screen === 'pause', null, 2000, 'pause');
  const t0 = await pg.evaluate(() => MAX.game.t); await pg.waitForTimeout(600); const t1 = await pg.evaluate(() => MAX.game.t); must(t1 === t0, 'clock advanced while paused'); await snap(pg, '05-pause');
  await pg.waitForTimeout(400); await click(pg, 520, 258); await waitFor(pg, () => MAX.game.mode === 'play' && !MAX.ui.screen, null, 2000, 'resume');
});
await step('pause and resume with P / Escape keys', async () => {
  await press(pg, 'KeyP'); await waitFor(pg, () => MAX.game.mode === 'pause', null, 2000, 'pause via P'); await press(pg, 'Escape'); await waitFor(pg, () => MAX.game.mode === 'play', null, 2000, 'resume via Escape');
});
await step('window blur mid-shift pauses; shift resumes cleanly', async () => {
  await pg.evaluate(() => window.dispatchEvent(new Event('blur'))); // CDP cannot truly defocus a headless page; the game listens for this event
  await waitFor(pg, () => MAX.game.mode === 'pause', null, 2000, 'auto-pause on blur'); await pg.waitForTimeout(300); await click(pg, 520, 258);
  await waitFor(pg, () => MAX.game.mode === 'play', null, 2000, 'resume after blur');
});
await step('window resize mid-shift keeps canvas fitted and clicks aligned', async () => {
  await pg.setViewportSize({ width: 900, height: 700 }); await pg.waitForTimeout(400);
  let r = await pg.evaluate(() => { const b = document.getElementById('game').getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height, iw: innerWidth, ih: innerHeight }; });
  must(r.w <= r.iw + 1 && r.h <= r.ih + 1 && Math.abs(r.w / r.h - 16 / 9) < 0.02, JSON.stringify(r)); await snap(pg, '06-resized');
  await press(pg, 'Escape'); await waitFor(pg, () => MAX.game.mode === 'pause', null, 2000, 'pause at 900x700'); await pg.waitForTimeout(400); await click(pg, 520, 258);
  await waitFor(pg, () => MAX.game.mode === 'play', null, 2000, 'RESUME click lands after resize');
  await pg.setViewportSize({ width: 1600, height: 900 }); await pg.waitForTimeout(300);
});
await step('mute: M key toggles and persists in settings', async () => {
  const m0 = await pg.evaluate(() => !!MAX.save.get('settings').mute); await press(pg, 'KeyM'); await pg.waitForTimeout(150);
  const m1 = await pg.evaluate(() => !!MAX.save.get('settings').mute); must(m0 !== m1, 'mute did not toggle (' + m0 + '->' + m1 + ')');
  const out = await pg.evaluate(() => MAX.audio.master ? (MAX.audio.master.gain.value) : 'n/a'); await press(pg, 'KeyM'); await pg.waitForTimeout(150);
  must((await pg.evaluate(() => !!MAX.save.get('settings').mute)) === m0, 'second M did not restore'); return 'master gain while muted=' + out;
});
/** CLIP IT (MAX-036): does what `act` does make the browser download a clip and a card? Keeps them in --shot. */
async function clipSaved(pg, act, minSecs) {
  const got = []; const take = (d) => got.push(d); pg.on('download', take);
  try {
    await pg.evaluate(() => { MAX.clip.last = null; }); await act();
    await waitFor(pg, () => MAX.clip.last, null, 20000, 'the clip to be saved');
    for (let i = 0; i < 50 && got.length < 2; i++) await pg.waitForTimeout(100);
  } finally { pg.off('download', take); }
  const last = await pg.evaluate(() => MAX.clip.last), names = got.map((d) => d.suggestedFilename());
  must(names.some((n) => /^max-cooking-\d{8}-\d{6}-clip\.(mp4|webm)$/.test(n)), 'no clip downloaded: ' + JSON.stringify(names));
  must(names.some((n) => /-card\.png$/.test(n)), 'no share card downloaded: ' + JSON.stringify(names));
  must(last.seconds >= minSecs && last.bytes > 100000, 'clip too short or empty: ' + JSON.stringify(last));
  for (const d of got) { const f = await d.path(); must(f && fs.statSync(f).size > 10000, d.suggestedFilename() + ' is empty'); if (shotDir) await d.saveAs(path.join(shotDir, d.suggestedFilename())); }
  return last.seconds + ' s, ' + Math.round(last.bytes / 1024) + ' KB' + (last.audio ? ', with sound' : ', no sound');
}
await step('clip (MAX-036): C in a shift saves the last seconds as a video and a share card', async () => clipSaved(pg, () => press(pg, 'KeyC'), 8));
await step('play the shift out by hand to SHIFT END -> results screen', async () => {
  await play(pg, { maxMs: 180000 });
  await waitFor(pg, () => MAX.ui.screen === 'results', null, 30000, 'results screen'); await pg.waitForTimeout(500); await snap(pg, '07-results-early');
  const r = await pg.evaluate(() => ({ stars: MAX.ui.data.starsN, score: MAX.ui.data.score, draft: MAX.ui.data.draft }));
  return `score ${r.score}, stars ${r.stars}`;
});
let starsAfter = 0;
await step('clip (MAX-036): the CLIP IT sticker on the results (mouse) saves the end of the shift', async () => {
  await click(pg, 800, 450); await waitFor(pg, () => MAX.ui.age > 4, null, 6000, 'the tally'); await snap(pg, '07b-results-clip');
  return clipSaved(pg, () => click(pg, 62, 62), 8);
});
await step('results: tally can be skipped with the mouse, then CONTINUE (mouse): story, then the draft', async () => {
  await click(pg, 800, 450); await pg.waitForTimeout(1200); await snap(pg, '08-results');
  const d = await pg.evaluate(() => ({ stars: MAX.ui.data.starsN, draft: MAX.ui.data.draft, win: MAX.ui.data.starsN > 0 }));
  starsAfter = await pg.evaluate(() => MAX.progress.total());
  must(d.draft, 'no upgrade draft offered after clearing 1-1 (stars=' + d.stars + ')');
  await click(pg, 1384, 806); must(await skipScene(pg, 4000), 'no scene after clearing 1-1'); await toDraft(pg);
});
await step('upgrade draft: pick a card with the mouse', async () => {
  await pg.waitForTimeout(2200); await snap(pg, '09-draft'); const n0 = await pg.evaluate(() => MAX.save.get('run').upgrades.length);
  await click(pg, 800, 430); await pg.waitForTimeout(1500); const n1 = await pg.evaluate(() => MAX.save.get('run').upgrades.length);
  must(n1 === n0 + 1, 'upgrade not recorded (' + n0 + '->' + n1 + ') screen=' + await screen(pg));
});
await step('after draft: map or next shift reachable, start shift 1-2 with mouse', async () => {
  let sc = await screen(pg); await snap(pg, '10-after-draft');
  if (sc === 'results') { await waitFor(pg, () => MAX.ui.screen === 'results', null, 2000); await pg.waitForTimeout(1200); await click(pg, 1384, 806); await pg.waitForTimeout(1500); sc = await screen(pg); }
  if (sc === 'map') { await pg.waitForTimeout(800); await clickStop(pg, 0, 1); await skipScene(pg, 3000); }
  await waitFor(pg, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.shift === 1, null, 8000, 'shift 1-2 to start (screen=' + sc + ')'); await waitGo(pg);
  must(await pg.evaluate(() => MAX.game.upgrades.length >= 1), 'drafted upgrade not active in next shift');
});
await step('restart from pause menu (mouse) resets shift clock', async () => {
  await play(pg, { maxMs: 6000 }); const t0 = await pg.evaluate(() => MAX.game.t); must(t0 > 3, 't0=' + t0);
  await press(pg, 'Escape'); await pg.waitForTimeout(500); await click(pg, 520, 378);
  await waitFor(pg, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.t < 3 && MAX.game.score === 0, null, 6000, 'restarted shift');
  must(await pg.evaluate(() => MAX.game.shift === 1), 'restarted into wrong shift');
});
await step('quit to map from pause (mouse), then BACK to title (mouse)', async () => {
  await waitGo(pg); await press(pg, 'Escape'); await pg.waitForTimeout(500); await click(pg, 520, 696);
  await waitFor(pg, () => MAX.ui.screen === 'map', null, 5000, 'map after quit'); await pg.waitForTimeout(900); await snap(pg, '11-map');
  await click(pg, 1495, 834); await waitFor(pg, () => MAX.ui.screen === 'title', null, 5000, 'title after BACK');
  // BACK from map goes to players on some builds; accept either route to title
});
await step('settings by mouse: change music slider, SFX slider, reduced motion', async () => {
  await pg.waitForTimeout(900); await click(pg, 1330, 676); await waitFor(pg, () => MAX.ui.screen === 'settings', null, 3000, 'settings'); await pg.waitForTimeout(600);
  await click(pg, 700 + 420 * 0.25, (await rowY(pg, 0)) + 2); await click(pg, 700 + 420 * 0.5, (await rowY(pg, 1)) + 4); await click(pg, 1065, (await rowY(pg, 4)) + 10); await snap(pg, '12-settings');
  const s = await pg.evaluate(() => MAX.save.get('settings')); must(Math.abs(s.music - 0.25) < 0.06 && Math.abs(s.sfx - 0.5) < 0.06 && s.reduced === true, JSON.stringify(s));
  await click(pg, 800, 822); await waitFor(pg, () => MAX.ui.screen === 'title', null, 3000, 'back from settings');
});
const before = await pg.evaluate(() => ({ settings: MAX.save.get('settings'), total: MAX.progress.total(), run: MAX.save.get('run').upgrades.length, diff: MAX.save.get('difficulty'), best: MAX.progress.best(0, 0) }));
await pg.close();
pg = await newSession({ ctx });
await step('reload: settings survive', async () => { const s = await pg.evaluate(() => MAX.save.get('settings')); must(JSON.stringify(s) === JSON.stringify(before.settings), 'before ' + JSON.stringify(before.settings) + ' after ' + JSON.stringify(s)); });
await step('reload: stars, best score, upgrades, difficulty survive (title shows progress)', async () => {
  const a = await pg.evaluate(() => ({ total: MAX.progress.total(), run: MAX.save.get('run').upgrades.length, diff: MAX.save.get('difficulty'), best: MAX.progress.best(0, 0) }));
  must(a.total === before.total && a.total >= 1, 'stars ' + before.total + ' -> ' + a.total); must(a.run === before.run && a.diff === before.diff && a.best === before.best, JSON.stringify({ before, a })); await snap(pg, '13-title-after-reload');
  return a.total + ' stars';
});
await step('keyboard-only menu: Enter through title/players/map reaches a shift', async () => {
  await press(pg, 'Enter'); await waitFor(pg, () => MAX.ui.screen === 'players', null, 3000, 'players'); await pg.waitForTimeout(700);
  await press(pg, 'Enter'); await throughChefs(pg, 'key'); await waitFor(pg, () => MAX.ui.screen === 'map', null, 3000, 'map'); await pg.waitForTimeout(900);
  await enterNext(pg); await waitFor(pg, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 5000, 'shift from keyboard menus');
  await waitGo(pg); await press(pg, 'Escape'); await pg.waitForTimeout(500); await press(pg, 'ArrowDown'); await press(pg, 'ArrowDown'); await press(pg, 'ArrowDown'); await press(pg, 'ArrowDown'); await press(pg, 'Enter');
  await waitFor(pg, () => MAX.ui.screen === 'map' || MAX.ui.screen === 'title', null, 5000, 'quit via keyboard menu');
});
await step('the town (MAX-189): the map is PAPER TOWN; ENTER opens the town map with the next shift picked, ENTER cooks it', async () => {
  for (let i = 0; i < 3 && (await screen(pg)) !== 'title'; i++) { await press(pg, 'Escape'); await pg.waitForTimeout(800); }
  await press(pg, 'Enter'); await waitFor(pg, () => MAX.ui.screen === 'players', null, 3000, 'players'); await pg.waitForTimeout(700); await press(pg, 'Enter'); await throughChefs(pg, 'key'); await inTown(pg); await pg.waitForTimeout(600); await snap(pg, '14-street');
  must(await pg.evaluate(() => MAX.overworld.town.area === 'street' && !MAX.overworld.noTown), 'not the 3D street: ' + JSON.stringify(await pg.evaluate(() => [MAX.overworld.town.area, MAX.overworld.noTown])));
  const want = await pg.evaluate(() => MAX.progress.next()), t0 = Date.now(); await enterNext(pg);
  await waitFor(pg, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 6000, 'the next shift from ENTER'); const ms = Date.now() - t0, got = await pg.evaluate(() => ({ world: MAX.game.world, shift: MAX.game.shift }));
  must(got.world === want.world && got.shift === want.shift, 'ENTER started ' + JSON.stringify(got) + ', next was ' + JSON.stringify(want)); await waitGo(pg);
  await press(pg, 'Escape'); await pg.waitForTimeout(500); await click(pg, 520, 696); await waitFor(pg, () => MAX.ui.screen === 'map', null, 5000, 'the street after QUIT'); // the mouse was used here, so QUIT by mouse
  return 'ENTER, ENTER to the shift in ' + ms + ' ms';
});
await step('quit to title ends the run and title is interactive again', async () => {
  for (let i = 0; i < 3 && (await screen(pg)) !== 'title'; i++) { await pg.waitForTimeout(800); await press(pg, 'Escape'); await pg.waitForTimeout(800); }
  must((await screen(pg)) === 'title', 'screen=' + await screen(pg)); must((await pg.evaluate(() => MAX.game.mode)) !== 'play', 'game still in play mode behind title');
});
await ctx.close();

// =============== 2 PLAYERS ON ONE KEYBOARD ===============
await step('2 players: WASD moves chef 1 only, arrows move chef 2 only, both at once', async () => {
  const p = await newSession({ w: 1600, h: 900 });
  await mouseToShift(p, { players: 2, diff: 'chill' }); await waitGo(p);
  const pos = () => p.evaluate(() => MAX.game.chefs.map((c) => [Math.round(c.x), Math.round(c.y)]));
  must((await p.evaluate(() => MAX.game.players)) === 2 && (await pos()).length === 2, 'not 2 chefs');
  const a = await pos(); await p.keyboard.down('KeyW'); await p.waitForTimeout(500); await p.keyboard.up('KeyW'); await p.waitForTimeout(500); const b = await pos();
  must(b[0][1] < a[0][1] - 20, 'chef1 did not move up with W ' + JSON.stringify([a, b])); must(Math.abs(b[1][0] - a[1][0]) + Math.abs(b[1][1] - a[1][1]) < 4, 'chef2 moved with WASD');
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(500); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(500); const c = await pos();
  must(c[1][1] < b[1][1] - 20, 'chef2 did not move with arrows ' + JSON.stringify([b, c])); must(Math.abs(c[0][1] - b[0][1]) < 4, 'chef1 moved with arrows');
  await p.keyboard.down('KeyA'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.up('KeyA'); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(500); const d = await pos();
  must(d[0][0] < c[0][0] - 10 && d[1][0] > c[1][0] + 10, 'simultaneous opposite movement failed ' + JSON.stringify([c, d])); await snap(p, '14-two-players');
  await p.keyboard.down('Enter'); await p.waitForTimeout(80); await p.keyboard.up('Enter'); await p.keyboard.down('Slash'); await p.waitForTimeout(80); await p.keyboard.up('Slash'); // P2 grab/action must not throw
  await p.close();
});

// =============== CHOOSE YOUR CHEF (MAX-085) ===============
await step('pick Bandit with real keys, then cook and serve a dish as him', async () => {
  const p = await newSession({ w: 1600, h: 900 });
  await mouseToShift(p, { players: 1, diff: 'chill', chefs: async () => {
    for (let i = 0; i < 3; i++) await press(p, 'ArrowRight');
    must((await p.evaluate(() => MAX.ui.data.cur[0])) === 3, 'three presses right should land on Bandit'); await snap(p, 'chef-pick-bandit'); await press(p, 'Enter');
  } });
  must(JSON.stringify(await p.evaluate(() => MAX.save.get('chefs'))) === '[3,1]', 'the pick was not saved: ' + JSON.stringify(await p.evaluate(() => MAX.save.get('chefs'))));
  await waitGo(p); must((await p.evaluate(() => MAX.game.chefs[0].cook)) === 3, 'the shift did not start with Bandit');
  await p.evaluate(() => { window.__served = 0; MAX.on('serve', () => window.__served++); }); // observer only
  await play(p, { until: () => window.__served >= 1, maxMs: 90000 }); await snap(p, 'chef-bandit-served');
  const n = await p.evaluate(() => window.__served); must(n >= 1, 'Bandit served nothing in 90 s; score=' + (await p.evaluate(() => MAX.game.score)));
  await p.close(); return 'served ' + n;
});

// =============== GAMEPAD (stubbed navigator.getGamepads) ===============
let padPg = null, padTap = null;
await step('gamepad: A navigates menus to a shift, stick and D-pad move the chef', async () => {
  const p = (padPg = await newSession({ pad: true })); await mouseToShift(p); await press(p, 'Escape'); await p.waitForTimeout(500); await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map'); await p.waitForTimeout(900); await toTitle(p); await p.waitForTimeout(900); const tap = (padTap = async (b, ms = 120) => { await p.evaluate((b) => window.__pad.pressed.add(b), b); await p.waitForTimeout(ms); await p.evaluate((b) => window.__pad.pressed.delete(b), b); await p.waitForTimeout(180); });
  await p.evaluate(() => { window.__pad = { axes: [0, 0, 0, 0], pressed: new Set() }; }); await p.waitForTimeout(300);
  await tap(0); await waitFor(p, () => MAX.ui.screen === 'players', null, 3000, 'players via pad A'); await p.waitForTimeout(700);
  await tap(0); await throughChefs(p, () => tap(0)); await waitFor(p, () => MAX.ui.screen === 'map', null, 3000, 'map via pad A'); await p.waitForTimeout(900);
  await enterNext(p, () => tap(0)); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 5000, 'shift via pad A'); await waitGo(p);
  const y0 = await p.evaluate(() => MAX.game.chefs[0].y); await p.evaluate(() => (window.__pad.axes = [0, -1, 0, 0])); await p.waitForTimeout(500); await p.evaluate(() => (window.__pad.axes = [0, 0, 0, 0]));
  const y1 = await p.evaluate(() => MAX.game.chefs[0].y); must(y1 < y0 - 20, 'stick up did not move chef ' + y0 + '->' + y1);
  const x0 = await p.evaluate(() => MAX.game.chefs[0].x); await p.evaluate(() => window.__pad.pressed.add(15)); await p.waitForTimeout(400); await p.evaluate(() => window.__pad.pressed.delete(15));
  must((await p.evaluate(() => MAX.game.chefs[0].x)) > x0 + 15, 'dpad right did not move chef'); await snap(p, '15-gamepad');
});
await step('gamepad: Start pauses the shift', async () => { await padTap(9); await waitFor(padPg, () => MAX.game.mode === 'pause', null, 2000, 'Start pauses'); await padPg.waitForTimeout(500); });
await step('gamepad: Start again resumes the shift (B also resumes)', async () => {
  await padTap(9); try { await waitFor(padPg, () => MAX.game.mode === 'play', null, 1500, 'Start resumes'); }
  catch (e) { await padTap(1); await waitFor(padPg, () => MAX.game.mode === 'play', null, 1500, 'B resumes'); throw new Error('Start does NOT resume (B does): ' + e.message); }
});
if (padPg) await padPg.close();

// =============== DIFFICULTY, HELP ARROWS AND BOSS CHATTER, with real clicks ===============
// Set up by hand: some stars, so that the first boss is open, and a boss loss that is brought forward. Everything else is a real click.
{
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }), p = await newSession({ ctx }); await p.evaluate(() => { const s = MAX.save.get('story').seen; for (const k of [...MAX.STORY.order, 'dare']) s[k] = 1; MAX.save.commit(); }); // the story has its own step below
  const saved = () => p.evaluate(() => MAX.save.get('difficulty')), setting = (k) => p.evaluate((k) => MAX.save.get('settings')[k], k);
  const ORDER = ['story', 'chill', 'cook', 'max'], cycle = async (where, x, y) => { // story -> chill -> cook -> max -> story, from wherever it is
    const i0 = ORDER.indexOf(await saved()); for (let k = 1; k <= 4; k++) { const want = ORDER[(i0 + k) % 4]; await click(p, x, y); must((await saved()) === want, `${where}: wanted ${want}, got ${await saved()}`); }
  };
  /** How often the HUD asks for the next step: only while it draws arrows. */
  const asks = () => p.evaluate(async () => { const real = MAX.nextStep; let n = 0; MAX.nextStep = (i) => (n++, real(i)); await new Promise((r) => setTimeout(r, 700)); MAX.nextStep = real; return n; });
  /** Does a taunt appear on the screen when the boss attacks? */
  const speaks = () => p.evaluate(async () => {
    const C = CanvasRenderingContext2D.prototype, real = C.fillText, drawn = new Set(); C.fillText = function (t, ...r) { drawn.add(String(t)); return real.call(this, t, ...r); };
    MAX.emit('boss_attack', { x: 800, y: 600 }); await new Promise((r) => setTimeout(r, 900)); C.fillText = real; const all = [...drawn];
    return MAX.FLAVOR.bosses.diner.taunts.some((t) => all.some((d) => d.length > 5 && t.toLowerCase().includes(d.toLowerCase())));
  });

  await step('a fresh save starts on STORY with arrows and chatter on', async () => {
    must((await saved()) === 'story' && (await setting('arrows')) === true && (await setting('barks')) === true, JSON.stringify(await p.evaluate(() => MAX.save.data.settings)));
  });
  await step('difficulty: the title button', async () => { await cycle('title', 575, 826); });
  await step('settings: difficulty, help arrows and boss chatter switches', async () => {
    await click(p, 1330, 676); await waitFor(p, () => MAX.ui.screen === 'settings', null, 3000, 'settings'); await p.waitForTimeout(600); await snap(p, '16-settings');
    await cycle('settings', 990, 660); // below the chef row (MAX-085)
    for (const [k, i] of [['arrows', 5], ['barks', 6]]) { await click(p, 1065, (await rowY(p, i)) + 12); must((await setting(k)) === false, k + ' did not switch off'); }
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem(MAX.save.KEY)).settings); must(kept.arrows === false && kept.barks === false, 'not saved ' + JSON.stringify(kept));
    await click(p, 1065, (await rowY(p, 5)) + 12); must((await setting('arrows')) === true, 'arrows did not switch on again');
    await click(p, 800, 822); await waitFor(p, () => MAX.ui.screen === 'title', null, 3000, 'title'); await p.waitForTimeout(900);
  });
  await step('difficulty: the four cards on the players screen and the map button', async () => {
    await click(p, 1330, 200); await waitFor(p, () => MAX.ui.screen === 'players', null, 4000, 'players'); await p.waitForTimeout(700);
    for (const want of ['story', 'chill', 'cook', 'max', 'chill']) { await click(p, 215 + ORDER.indexOf(want) * 390, 695); must((await saved()) === want, 'card ' + want + ' gave ' + (await saved())); }
    await click(p, 470, 370); await throughChefs(p); await inTown(p); await p.waitForTimeout(900); await cycle('map', 124, 40); // the difficulty button over PAPER TOWN
  });
  await step('arrows: on in a shift, off and on again from the pause menu', async () => {
    await clickStop(p, 0, 0); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 6000, 'shift start'); await waitGo(p); await p.waitForTimeout(300);
    must((await asks()) > 0, 'no arrows although they are on'); await snap(p, '17-arrows-on');
    const flip = async () => { await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); await click(p, 1335, 806); await snap(p, '18-pause'); await click(p, 520, 258); await waitFor(p, () => MAX.game.mode === 'play' && !MAX.ui.screen, null, 2000, 'resume'); await p.waitForTimeout(200); };
    await flip(); must((await setting('arrows')) === false && (await asks()) === 0, 'arrows still drawn after ARROWS OFF'); await snap(p, '19-arrows-off');
    await flip(); must((await setting('arrows')) === true && (await asks()) > 0, 'arrows did not come back');
  });
  await step('difficulty in the pause menu: harder waits for the next shift, easier starts now', async () => {
    const pause = async () => { await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); }, go = async () => { await click(p, 520, 258); await waitFor(p, () => MAX.game.mode === 'play' && !MAX.ui.screen, null, 2000, 'resume'); }, now = () => p.evaluate(() => MAX.game.difficulty);
    await pause(); await click(p, 1010, 806); must((await saved()) === 'cook', 'cook not saved'); await go(); must((await now()) === 'chill', 'a harder mode started at once');
    await pause(); await click(p, 520, 378); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.difficulty === 'cook', null, 6000, 'RESTART on cook'); await waitGo(p);
    await pause(); await click(p, 1010, 806); await click(p, 1010, 806); must((await saved()) === 'story', 'story not saved'); await go(); must((await now()) === 'story', 'the easier mode did not start');
    await pause(); await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map');
  });
  await step('boss lost on COOK: TAKE IT EASIER goes on in CHILL with the boss as full as it was', async () => {
    await p.evaluate(() => { MAX.progress.record(0, 0, 1, 10, 'cook'); MAX.progress.record(0, 1, 1, 10, 'cook'); }); await p.waitForTimeout(900);
    await inTown(p); await click(p, 124, 40); await click(p, 124, 40); /* the difficulty button over PAPER TOWN */ must((await saved()) === 'cook', 'cook on the map');
    await clickStop(p, 0, 2); await waitFor(p, () => !MAX.ui.screen && MAX.game.boss && MAX.game.mode === 'play', null, 6000, 'boss shift');
    await waitGo(p); must(!(await speaks()), 'the boss talks although chatter is off');
    await p.evaluate(() => (MAX.save.get('settings').barks = true)); must(await speaks(), 'the boss is silent although chatter is on');
    await p.evaluate(() => { const b = MAX.game.boss; b.hpLeft = b.hpMax * 0.6; b.hp = 0.6; MAX.game.timeLeft = 0.5; });
    await waitFor(p, () => MAX.ui.screen === 'results' && MAX.ui.data.starsN === 0, null, 12000, 'lost results'); await p.waitForTimeout(2200); await snap(p, '20-lost');
    for (const want of ['max', 'story', 'chill', 'cook']) { await click(p, 400, 850); must((await saved()) === want, `results: wanted ${want}, got ${await saved()}`); }
    await click(p, 1368, 806); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.boss, null, 6000, 'boss again');
    const s = await p.evaluate(() => ({ d: MAX.game.difficulty, hp: MAX.game.boss.hp, shift: MAX.game.shift })); must(s.d === 'chill' && s.shift === 2 && Math.abs(s.hp - 0.6) < 0.02 && (await saved()) === 'chill', JSON.stringify(s));
    await waitGo(p); await p.waitForTimeout(500); await snap(p, '21-easier'); return 'boss at ' + Math.round(s.hp * 100) + '%';
  });
  await step('between shifts (MAX-120): a lost shift and an endless kitchen go straight on, with no scene and no draft', async () => {
    const watch = () => p.evaluate(() => { window.__w = []; window.__sc = 0; MAX.on('scene_start', () => window.__sc++); clearInterval(window.__wi); window.__wi = setInterval(() => { const s = MAX.ui.screen || 'shift'; if (window.__w.at(-1) !== s) window.__w.push(s); }, 20); });
    const seen = () => p.evaluate(() => [window.__w.join(' '), window.__sc]);
    await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); await click(p, 1010, 806); await click(p, 520, 258); // chill -> COOK, for the next shift
    await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map'); await p.waitForTimeout(900);
    must((await p.evaluate(() => MAX.save.get('difficulty'))) === 'cook', 'not on cook'); await clickStop(p, 0, 0); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.shift === 0, null, 6000, '1-1'); await waitGo(p); await watch();
    await p.evaluate(() => { MAX.game.score = 0; MAX.game.timeLeft = 0.3; }); await waitFor(p, () => MAX.ui.screen === 'results' && MAX.ui.data.starsN === 0, null, 12000, 'lost results'); await p.waitForTimeout(1800);
    await press(p, 'Enter'); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.shift === 0, null, 6000, 'RETRY'); let [w, n] = await seen(); must(w === 'shift results shift' && n === 0, 'lost: ' + w + ', ' + n + ' scenes');
    await waitGo(p); await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map');
    await waitFor(p, () => !MAX.ui.kit.wiping(), null, 3000, 'the wipe'); await p.waitForTimeout(400); await p.evaluate(() => MAX.ui.kit.play({ world: 0, shift: 1, endless: true })); await waitGo(p); await watch(); // the endless door needs a finished campaign; the rest is real input
    await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 2000, 'pause'); await p.waitForTimeout(500); await click(p, 520, 696); // CLOSE UP
    await waitFor(p, () => MAX.ui.screen === 'results' && MAX.ui.data.endless, null, 8000, 'endless results'); await p.waitForTimeout(1800); await snap(p, '22-endless-results');
    if (await p.evaluate(() => !!MAX.ui.data.name)) { await press(p, 'KeyA'); await press(p, 'KeyB'); await press(p, 'KeyC'); await press(p, 'Enter'); await waitFor(p, () => MAX.ui.screen === 'endless', null, 6000, 'the wall'); }
    else { await press(p, 'Enter'); await waitFor(p, () => !MAX.ui.screen && MAX.game.endless && MAX.game.mode === 'play', null, 6000, 'AGAIN'); }
    [w, n] = await seen(); must(n === 0 && !/draft|scene/.test(w), 'endless: ' + w + ', ' + n + ' scenes'); return w;
  });
  await ctx.close();
}

// =============== STORY: no clock, three dishes (MAX-144) ===============
await step('STORY (MAX-144): no clock, three plates fill by hand with real keys, ALL SERVED!, stars from the cooking', async () => {
  const p = await newSession(); await mouseToShift(p, { diff: 'story' }); must(await p.evaluate(() => MAX.game.difficulty === 'story' && MAX.game.dishGoal === 3), 'not a STORY shift');
  await waitFor(p, () => MAX.ui.cardWaits && MAX.ui.cardT > 1.2, null, 8000, 'the shift card'); await snap(p, '30-story-card'); await press(p, 'Space'); await waitGo(p);
  const left = await p.evaluate(() => { window.__d = []; MAX.on('serve', () => window.__d.push(MAX.game.timeLeft)); MAX.on('tick', () => window.__d.push('tick')); return MAX.game.timeLeft; });
  await play(p, { until: () => MAX.game.dishes.length >= 1, maxMs: 120000 }); await p.waitForTimeout(400); await snap(p, '31-story-plate-1');
  await play(p, { maxMs: 240000 }); await waitFor(p, () => MAX.ui.screen === 'results', null, 15000, 'results'); await p.waitForTimeout(4200); await snap(p, '32-story-results');
  const r = await p.evaluate(() => ({ d: window.__d, t: Math.round(MAX.game.t), left: MAX.game.timeLeft, dishes: MAX.game.dishes.map((x) => x.q), stars: MAX.ui.data.starsN, goals: MAX.ui.data.goals, served: MAX.game.stats.served }));
  must(r.dishes.length === 3 && r.served === 3, 'served ' + r.served + ': ' + r.dishes); must(r.left === left && !r.d.includes('tick'), 'the clock moved: ' + JSON.stringify([left, r.left, r.d]));
  must(r.stars >= 1 && String(r.goals[0]).includes('SERVE'), JSON.stringify(r)); await p.context().close(); return `${r.t} s of shift, dishes ${r.dishes}, ${r.stars} stars`;
});

// =============== JUST ONE MORE SHIFT (MAX-048) ===============
await step("JUST ONE MORE (MAX-048): today's special from the title, a stamp, R for again; hold R in a shift; R on the pause menu and on results", async () => {
  const p = await newSession(); await mouseToShift(p, { diff: 'story' }); await press(p, 'Escape'); await p.waitForTimeout(500); await click(p, 520, 696);
  await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map'); await p.waitForTimeout(900); await toTitle(p); await p.waitForTimeout(1200);
  await snap(p, '40-title-daily'); await click(p, 1462, 64); await waitFor(p, () => MAX.ui.screen === 'daily', null, 4000, "today's special"); await p.waitForTimeout(800); await snap(p, '41-daily');
  const day = await p.evaluate(() => MAX.oneMore.today()); await press(p, 'Enter'); await waitGo(p);
  const g0 = await p.evaluate(() => ({ daily: MAX.game.daily, seed: MAX.game.seed, world: MAX.game.world, ups: MAX.game.upgrades.map((u) => u.id || u) }));
  must(g0.daily === day.key && g0.seed === day.seed && g0.world === day.world, 'not the day\'s shift: ' + JSON.stringify([g0, day]));
  await play(p, { maxMs: 240000 }); await waitFor(p, () => MAX.ui.screen === 'dailyres', null, 15000, "today's results"); await p.waitForTimeout(2600); await snap(p, '42-daily-results');
  const r = await p.evaluate((k) => ({ best: MAX.progress.daily(k), stamps: MAX.progress.stamps(), total: MAX.progress.total(), served: MAX.game.stats.served }), day.key);
  must(r.best && r.stamps === 1 && r.total === 0, 'daily not kept, or it counted for the campaign: ' + JSON.stringify(r));
  await press(p, 'KeyR'); await waitGo(p); must(await p.evaluate((s) => MAX.game.daily && MAX.game.seed === s, day.seed), 'R did not start the same special');
  // hold R in the kitchen: half a second, then the same shift starts over
  await p.waitForTimeout(1500); await p.keyboard.down('KeyR'); await p.waitForTimeout(250); const early = await p.evaluate(() => MAX.game.t); await p.waitForTimeout(700); await p.keyboard.up('KeyR');
  await waitGo(p); const late = await p.evaluate(() => ({ t: MAX.game.t, seed: MAX.game.seed })); must(late.t < early && late.seed === day.seed, 'holding R did not start again: ' + JSON.stringify([early, late]));
  // a tap of R does nothing in the kitchen
  await p.waitForTimeout(800); await press(p, 'KeyR', 80); await p.waitForTimeout(900); const tap = await p.evaluate(() => MAX.game.t); must(tap > 1.4, 'a tap of R restarted: ' + tap);
  await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 3000, 'pause'); await press(p, 'KeyR'); await waitGo(p); must(await p.evaluate(() => MAX.game.t < 1.5 && !!MAX.game.daily), 'R on the pause menu did not restart');
  // a campaign shift: R on the results, before the tally is done, is straight back in
  await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 3000, 'pause'); await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map'); await p.waitForTimeout(900);
  await clickStop(p, 0, 0); await skipScene(p); await waitGo(p); await play(p, { maxMs: 240000 }); await waitFor(p, () => MAX.ui.screen === 'results', null, 15000, 'results'); await p.waitForTimeout(700);
  await press(p, 'KeyR'); await waitFor(p, () => !MAX.ui.screen || MAX.ui.screen === 'draft' || MAX.ui.screen === 'scene' || MAX.vn.active, null, 6000, 'R on results');
  const where = await p.evaluate(() => MAX.ui.screen || (MAX.vn.active ? 'scene' : 'kitchen'));
  await p.context().close(); return `day ${day.key} ${day.name}, world ${day.world}, specials ${day.specials}; best ${r.best.s}, ${r.best.n} stars, ${r.served} served; R on campaign results -> ${where}`;
});

await step('ORDERS WAIT (MAX-038) on the CHILL pause menu, and a topper for a full stamp card (MAX-150)', async () => {
  const p = await newSession(); await mouseToShift(p, { diff: 'chill' }); await waitGo(p); await p.waitForTimeout(3000);
  await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 3000, 'pause'); await p.waitForTimeout(500); await snap(p, '50-pause-calm');
  await click(p, 520, 806); must(await p.evaluate(() => MAX.save.get('settings').calm === true && MAX.game.calm === true), 'ORDERS WAIT did not switch on');
  await press(p, 'Escape'); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 3000, 'resume');
  const p0 = await p.evaluate(() => MAX.game.customers.filter((c) => c.state === 'wait').map((c) => [c.uid, c.patience]));
  await p.waitForTimeout(6000); const p1 = await p.evaluate(() => MAX.game.customers.filter((c) => c.state === 'wait').map((c) => [c.uid, c.patience, c.waited || 0]));
  must(p1.length && p1.every((c) => { const was = p0.find((q) => q[0] === c[0]); return !was || c[1] === was[1]; }) && p1.some((c) => c[2] > 3), 'patience moved: ' + JSON.stringify([p0, p1]));
  // by keys: down to the switch, Enter turns it off again
  await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'pause', null, 3000, 'pause'); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && (await p.evaluate(() => MAX.ui.kit.focus())) !== 'calm'; i++) await press(p, 'ArrowDown');
  await press(p, 'Enter'); must(await p.evaluate(() => MAX.save.get('settings').calm === false && MAX.game.calm === false), 'Enter on ORDERS WAIT did not switch it off');
  // the topper: a full card (set in the save: nobody plays seven days in a test), then wear it from TODAY'S SPECIAL
  await click(p, 520, 696); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map'); await p.waitForTimeout(900); await toTitle(p);
  await p.evaluate(() => { MAX.save.data.daily.stamps = 7; MAX.save.commit(); }); await p.waitForTimeout(900);
  await click(p, 1462, 64); await waitFor(p, () => MAX.ui.screen === 'daily', null, 4000, "today's special"); await p.waitForTimeout(700);
  must(await p.evaluate(() => MAX.oneMore.worn() === ''), 'wearing something already'); await click(p, 1018, 610); await p.waitForTimeout(300); await snap(p, '51-toppers');
  must(await p.evaluate(() => MAX.oneMore.worn() === 'cherry'), 'the cherry was not put on: ' + (await p.evaluate(() => MAX.progress.wear())));
  await click(p, 1106, 610); must(await p.evaluate(() => MAX.oneMore.worn() === 'cherry'), 'a locked topper could be worn');
  await click(p, 1120, 744); await waitGo(p); await p.waitForTimeout(800); await snap(p, '52-cherry-in-kitchen'); const worn = await p.evaluate(() => MAX.oneMore.worn());
  await p.context().close(); must(worn === 'cherry', 'the topper came off on the way in: ' + worn); return `ORDERS WAIT on by mouse, off by keys; ${worn} worn`;
});

// =============== ONE MORE SECOND ===============
/** Plays the duel to its end with the space bar like a person who watches her pupils: hold to cook, let go once they are tiny (MAX-118). Returns true for a win. */
async function duel(pg) {
  await waitFor(pg, () => MAX.modes.running, null, 5000, 'the duel'); await pg.waitForTimeout(800); let won = null, held = false;
  for (let k = 0; k < 4000; k++) {
    const g = await pg.evaluate(() => { const r = MAX.modes.running; return r && { mode: r.g.mode, tell: r.g.tell, mt: r.g.mt, won: r.g.won, mine: r.g.mode === 'hold' && r.g.hold.who === 1 }; }); if (!g) { if (held) await pg.keyboard.up('Space'); return won; }
    if (g.mode === 'over' && g.mt > 1.7) { won = !!g.won; if (held) { await pg.keyboard.up('Space'); held = false; } await press(pg, 'Space'); }
    else if ((g.mode === 'attract' || g.mode === 'cook' || g.mode === 'intro') && !held && !(g.mode === 'cook' && g.tell > 0.6)) { await pg.keyboard.down('Space'); held = true; }
    else if (g.mode === 'cook' && g.tell > 0.6 && held) { await pg.waitForTimeout(250); await pg.keyboard.up('Space'); held = false; }
    else if (g.mode === 'result' && held) { await pg.keyboard.up('Space'); held = false; }
    await pg.waitForTimeout(50);
  } throw new Error('the duel never ended');
}
await step('one more second: from the title and back, by mouse, keys and gamepad, with music', async () => {
  const p = await newSession({ pad: true }), heard = () => p.evaluate(() => MAX.music.track), inDuel = () => waitFor(p, () => MAX.modes.running, null, 4000, 'the duel'), home = async (how) => { await waitFor(p, () => !MAX.modes.running && MAX.ui.screen === 'title' && !MAX.ui.kit.wiping(), null, 4000, 'title after ' + how); await p.waitForTimeout(900); must((await screen(p)) === 'title', how + ' also pressed something on the title'); must((await heard()) === 'title', 'title music after ' + how); };
  const pad = async (i) => { await p.evaluate((i) => { window.__pad = { axes: [0, 0, 0, 0], pressed: new Set([i]) }; }, i); await p.waitForTimeout(150); await p.evaluate(() => window.__pad.pressed.clear()); await p.waitForTimeout(150); };
  await click(p, 1330, 338); await inDuel(); await p.waitForTimeout(700); must((await heard()) === 'map', 'duel music: ' + (await heard())); await snap(p, 'oms-1'); await click(p, 800, 820); await waitFor(p, () => MAX.modes.running.g.mode === 'cook', null, 4000, 'a round by mouse'); await click(p, 118, 178); await home('LEAVE');
  const at = () => p.evaluate(() => MAX.ui.kit.focus()); await press(p, 'ArrowUp'); await press(p, 'ArrowUp'); must((await at()) === 'play', 'ArrowUp goes to ' + (await at())); await press(p, 'ArrowDown'); must((await at()) === 'oms', 'ArrowDown from PLAY goes to ' + (await at())); await press(p, 'Enter'); await inDuel(); await p.waitForTimeout(400); await press(p, 'Escape'); await home('Escape');
  await p.evaluate(() => { window.__pad = { axes: [0, 0, 0, 0], pressed: new Set() }; }); await p.waitForTimeout(200); await pad(0); await inDuel(); await p.waitForTimeout(400); await pad(0); await waitFor(p, () => MAX.modes.running.g.mode !== 'attract', null, 3000, 'a round by pad'); await pad(1); await home('pad B'); await p.close();
});

// =============== MINI-GAMES IN THE STORY (MAX-125): asked for on the map, played or skipped with real keys ===============
// Set up by hand: the save is put just after the shift that leads to each one. Everything after that is a real key or click.
await step('mini-games: Brenda asks after 2-1 and DORIS DELIVERY is played to its stamp; Nonna asks after her boss and MANGIA! is skipped from inside', async () => {
  const p = await newSession(), reach = (w, s) => p.evaluate(([w, s]) => { const S = MAX.STORY, st = MAX.save.get('story'), end = S.order.indexOf(w + '-' + s + '-post'), d = MAX.save.get('stars'); S.order.forEach((k, i) => { if (i <= end) st.seen[k] = 1; }); st.seen.dare = 1; for (let a = 0; a <= w; a++) for (let b = 0; b < 3; b++) if (a < w || b <= s) d[a + '-' + b] = 2; MAX.save.commit(); MAX.ui.go('map'); }, [w, s]);
  await reach(1, 0); const r = await playMini(p, 'doris', { snap: (n) => snap(p, 'mini-' + n) }); must(r.fed > 5, 'DORIS DELIVERY: only ' + r.fed + ' tables fed'); await p.waitForTimeout(1500); must((await screen(p)) === 'map' && !(await inStreet(p, 'mini-doris')), 'Brenda asked twice');
  await reach(3, 2); await walkInto(p, 'mini-mangia'); await waitFor(p, () => MAX.ui.screen === 'mini' && MAX.ui.data.id === 'mangia' && !MAX.ui.kit.wiping(), null, 8000, 'Nonna to ask'); await p.waitForTimeout(900); await press(p, 'Enter');
  await waitFor(p, () => MAX.modes.running && MAX.modes.running.g.phase === 'play', null, 8000, 'MANGIA! to start'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(600); await p.keyboard.up('ArrowLeft'); must((await p.evaluate(() => MAX.modes.running.g.x)) < 700, 'ArrowLeft did not move Max'); await snap(p, 'mini-mangia-play');
  await click(p, 104, 52); await waitFor(p, () => !MAX.modes.running && MAX.ui.screen === 'mini' && MAX.ui.data.say === 'skip' && !MAX.ui.kit.wiping(), null, 6000, 'her word after SKIP'); await p.waitForTimeout(700); await press(p, 'Enter'); await waitFor(p, () => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping(), null, 6000, 'the map');
  await p.reload(); await p.waitForTimeout(900); await p.evaluate(() => MAX.ui.go('map')); await p.waitForTimeout(2200); must((await screen(p)) === 'map' && !(await p.evaluate(() => MAX.overworld.crowd.some((q) => /^mini-/.test(q.id)))), 'a mini-game was asked for again after a reload'); await p.close();
  return 'DORIS DELIVERY ' + r.score + ' points, ' + r.rank;
});

// =============== THE ENCORE (MAX-071): after the ending, with the five Courses met, the map starts the reunion concert; played with the space bar ===============
await step('the encore: the ending seen and the five Courses met, the map plays concert-pre, the CONCERT with the space bar to its stamp (song and band joining), concert-post, then the map; once', async () => {
  const p = await newSession(); await p.evaluate(() => { window.__keys = []; MAX.on('scene_start', (d) => window.__keys.push(d.key)); window.__band = []; const sb = MAX.music.setBand; MAX.music.setBand = (l) => { window.__band.push(l ? l.length : -1); sb(l); }; // observers only
    const S = MAX.STORY, st = MAX.save.get('story'), d = MAX.save.get('stars'); S.order.forEach((k) => { st.seen[k] = 1; }); st.seen.dare = 1; st.endings.seconds = 1; for (const w of MAX.PANTHEON.friends) st.met[w] = 1; for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) d[a + '-' + b] = 2; MAX.save.commit(); MAX.ui.go('map'); }); // set-up only: a save that has seen the ending and met the band
  await waitFor(p, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'concert-pre'); await p.waitForTimeout(800); await snap(p, 'encore-pre');
  for (let n = 0; n < 40 && !(await p.evaluate(() => MAX.modes.running)); n++) { await press(p, 'Space'); await p.waitForTimeout(220); }
  const r = await playConcert(p, { snap: (n) => snap(p, 'encore-' + n), shots: [12, 30, 52, 70] }); await p.waitForTimeout(300);
  const music = await p.evaluate(() => [MAX.music.track, window.__band.join()]); must(r && r.plates > 60 && r.maxes + r.perfects + r.goods > r.plates * 0.6, 'the show by keys: ' + JSON.stringify(r)); must(/^0,1,2,3,4,5,6/.test(music[1]), 'the band never came on one by one: ' + music[1]);
  await waitFor(p, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'concert-post'); await p.waitForTimeout(900); await snap(p, 'encore-post');
  for (let n = 0; n < 40 && (await p.evaluate(() => MAX.vn.active)); n++) { await press(p, 'Space'); await p.waitForTimeout(220); }
  await waitFor(p, () => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping(), null, 8000, 'the map'); const keys = await p.evaluate(() => window.__keys.join()), seen = await p.evaluate(() => MAX.save.get('story').seen);
  must(/concert-pre.*concert-post/.test(keys) && seen['concert-post'] && seen['concert-encore'], 'scenes ' + keys);
  await p.reload(); await p.waitForTimeout(900); await p.evaluate(() => MAX.ui.go('map')); await p.waitForTimeout(2500); must((await screen(p)) === 'map' && !(await p.evaluate(() => MAX.vn.active || MAX.modes.running)), 'the concert came again after a reload'); await p.close();
  return r.rank + ', ' + r.score + ' points, ' + r.maxes + ' MAX!!! of ' + r.plates + ', band joins ' + music[1] + ', music after the show: ' + music[0];
});

// =============== RIVAL REMATCH (MAX-132): pick "Rematch!" in Brenda's last word, play the short duel on COOK with real keys, hear her line ===============
await step('rematch: ticket 3 in boss-0-down makes Brenda a rival, the SHOWDOWN plays on COOK with the space bar, her line follows, the result is kept', async () => {
  const p = await newSession(); await p.evaluate(() => { const S = MAX.STORY, st = MAX.save.get('story'), d = MAX.save.get('stars'), end = S.order.indexOf('boss-0-in'); S.order.forEach((k, i) => { if (i <= end) st.seen[k] = 1; }); st.seen.dare = 1; for (let b = 0; b < 3; b++) d['0-' + b] = 2; MAX.save.set('difficulty', 'cook'); MAX.save.commit();
    MAX.ui.kit.go(null, null, () => { MAX.ui.show('scene'); MAX.story.run(['boss-0-down'], () => MAX.ui.go('map')); }); }); // set-up only: the scene a cleared boss plays
  await waitFor(p, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'her last word');
  for (let n = 0; n < 80 && !(await p.evaluate(() => MAX.modes.running)); n++) { const ch = await p.evaluate(() => MAX.vn.choice); if (ch) { if (ch.ready) { await press(p, 'Digit3'); } } else if (await p.evaluate(() => MAX.vn.active && !MAX.ui.kit.wiping())) await press(p, 'Space'); await p.waitForTimeout(250); }
  must(await p.evaluate(() => MAX.save.get('story').picks.stool === 'race'), 'ticket 3 was not the rematch');
  const r = await playShowdown(p, { snap: (n) => snap(p, 'rematch-' + n), late: 60 }); must(r && r.bites.length === 3 && r.maxes >= 2, 'a sharp thumb on COOK: ' + JSON.stringify(r));
  await waitFor(p, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'her line after the rematch'); await p.waitForTimeout(1200); await snap(p, 'rematch-line');
  const said = await p.evaluate(() => MAX.vn.history.filter(Boolean).map((h) => h.text).join('|')); must(/short-order kid|dust/.test(said), 'her line never came: ' + said.slice(-200));
  for (let n = 0; n < 40 && (await p.evaluate(() => MAX.vn.active)); n++) { await press(p, 'Space'); await p.waitForTimeout(250); }
  await waitFor(p, () => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping(), null, 8000, 'the map');
  const k = await p.evaluate(() => MAX.save.get('story').duels.brenda); must(k === (r.won ? 'win' : 'lose'), 'kept ' + k + ' for ' + JSON.stringify(r)); await p.close();
  return 'rematch ' + r.rank + ' (' + r.bites + '), kept as ' + k;
});

// =============== THE STORY, from a fresh save, with real keys ===============
await step('story: PLAY -> opening -> 1-1 on STORY, then results, story, draft, next shift: never interleaved (MAX-120), bosses too', async () => {
  const p = await newSession({ w: 1280, h: 720 }); const seen = () => p.evaluate(() => Object.keys(MAX.save.get('story').seen));
  await p.evaluate(() => { window.__screens = []; window.__scenes = 0; MAX.on('scene_start', () => window.__scenes++); setInterval(() => { const s = MAX.vn.active && !MAX.ui.screen ? 'scene' : MAX.ui.screen || 'shift'; if (window.__screens.at(-1) !== s) window.__screens.push(s); }, 20); }); // observer only
  const way = () => p.evaluate(() => window.__screens.splice(0).filter((x) => x !== 'word' && x !== 'townmap').filter((x, i, a) => x !== 'map' || a[i - 1] !== 'map').join(' ')); // a friend's word is the Regulars' test; the town map is how PAPER TOWN gets to a shift (MAX-181), and closing it shows the same map again
  must((await p.evaluate(() => MAX.save.get('difficulty'))) === 'story', 'a new save is not on STORY');
  const t0 = Date.now(); await press(p, 'Enter'); await readScene(p, { shot: 's1-opening' }); const sec = ((Date.now() - t0) / 1000).toFixed(1); await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.world === 0 && MAX.game.shift === 0, null, 6000, '1-1 after the opening');
  must((await way()) === 'title scene shift', 'menus between PLAY and the first shift'); let losses = 0, times = [], fin = null;
  // what the player sees from the end of each shift to the start of the next one, and the scenes on the way
  const want = [['0-0-post', '0-1-pre'], ['0-1-post'], ['boss-0-down', '0-2-post', '1-0-pre']], order = ['shift results scene draft shift', 'shift results scene draft map dare duel dare map scene shift', 'shift results showdown scene draft shift'];
  for (let s = 0; s < 3; s++) {
    await waitFor(p, () => MAX.ui.cardWaits, null, 8000, 'the shift card to wait'); await p.waitForTimeout(2500); must(await p.evaluate(() => MAX.ui.cardWaits), 'the shift card went by itself'); await snap(p, 's' + (s + 1) + '-card');
    await waitGo(p); const g0 = Date.now(); await way();
    await play(p, { maxMs: 200000 }); await waitFor(p, () => MAX.ui.screen === 'results' || MAX.vn.active, null, 30000, 'the end of the shift'); times.push(Math.round((Date.now() - g0) / 1000));
    must(!(await talking(p)), 'a scene came before the results of 1-' + (s + 1)); const r = await p.evaluate(() => ({ stars: MAX.ui.data.starsN })); must(r.stars > 0, 'STORY lost a shift'); await p.waitForTimeout(4200); await snap(p, 's' + (s + 1) + '-results');
    await press(p, 'Enter'); if (s === 2) { const f = await playShowdown(p, { snap: (n) => snap(p, 'showdown-' + n), late: 400 }); must(f && f.won && f.bites.length === 3, 'the finishing move on STORY: ' + JSON.stringify(f)); fin = f; } // MAX-132: a late thumb still feeds her on STORY
    const keys = await readAll(p, s === 1 ? 'mouse' : 'key'); must(keys.join() === want[s].join(), 'scenes ' + keys + ', wanted ' + want[s]);
    await toDraft(p); await p.waitForTimeout(1600); await snap(p, 's' + (s + 1) + '-draft'); await press(p, 'Digit2');
    if (s === 1) {
      await waitFor(p, () => MAX.ui.screen === 'map', null, 6000, 'map'); await snap(p, 's2-street'); await walkInto(p, 'dare'); await waitFor(p, () => MAX.ui.screen === 'dare', null, 6000, 'the dare'); await p.waitForTimeout(1800); await snap(p, 's2-dare'); await press(p, 'Enter'); const won = await duel(p); await waitFor(p, () => MAX.ui.screen === 'dare' && ['win', 'lose'].includes(MAX.ui.data.say), null, 5000, 'her last word'); must((await p.evaluate(() => MAX.ui.data.say)) === (won ? 'win' : 'lose'), 'wrong last word'); await p.waitForTimeout(1500); await snap(p, 's2-dare-after'); await press(p, 'Enter'); await waitFor(p, () => MAX.ui.screen === 'map', null, 5000, 'map after the dare'); await p.waitForTimeout(1800); must((await screen(p)) === 'map' && !(await inStreet(p, 'dare')), 'she dared twice');
      await enterNext(p); must((await readAll(p)).join() === 'boss-0-in', 'the boss scene before the boss');
    }
    await waitFor(p, (n) => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.shift === n, (s + 1) % 3, 8000, 'the next shift'); await waitFor(p, () => MAX.ui.cardWaits, null, 8000, 'its card'); await p.waitForTimeout(200);
    const w = (await way()).replace('scene word draft', 'scene draft'); must(w === order[s], 'after 1-' + (s + 1) + ': ' + w + ', wanted ' + order[s]); // a friend's word (MAX-082) may come in the story's slot, after the scenes and before the draft
  }
  const got = await seen(), need = ['intro', ...want[0], ...want[1], 'dare', 'boss-0-in', ...want[2]];
  must(got.join(' ') === need.join(' '), 'scenes so far: ' + got.join(' ') + ', wanted ' + need.join(' '));
  must((await p.evaluate(() => window.__scenes)) === 8, 'a scene played twice'); await p.reload(); await p.waitForTimeout(900); must((await seen()).length === 9, 'the story did not survive a reload'); await p.close();
  return `goal known after ${sec} s, shifts took ${times.join('/')} s on STORY, 8 scenes, ${losses} lost, finishing move ${fin.rank} (${fin.bites})`;
});

// =============== CHOICES HAVE CONSEQUENCES (MAX-123): real keys through the first choice, then it is remembered ===============
await step('choices: PLAY -> the geese choice -> held Esc stops at it, key 2 picks, the road and the toast follow', async () => {
  const p = await newSession({ w: 1280, h: 720 }); await press(p, 'Enter');
  await waitFor(p, () => MAX.vn.active && !MAX.ui.kit.wiping(), null, 8000, 'the opening');
  await p.keyboard.down('Escape'); await waitFor(p, () => !!MAX.vn.choice, null, 6000, 'held Esc to stop at the choice'); await p.keyboard.up('Escape');
  must(await p.evaluate(() => MAX.vn.choice.id === 'goose' && MAX.vn.choice.picked < 0 && !MAX.save.get('story').picks.goose), 'skipping chose for the player');
  await press(p, 'Digit2'); must(await p.evaluate(() => MAX.vn.choice.picked < 0), 'a press before the tickets landed picked one');
  await waitFor(p, () => MAX.vn.choice && MAX.vn.choice.ready, null, 3000, 'the tickets to land'); await p.waitForTimeout(300); await snap(p, 'choice-tickets');
  await press(p, 'Digit2'); await p.waitForTimeout(350); await snap(p, 'choice-orderup'); await waitFor(p, () => !MAX.vn.choice, null, 3000, 'the scene to go on');
  const r = await p.evaluate(() => ({ pick: MAX.save.get('story').picks.goose, found: MAX.save.get('story').found['goose.two'], geese: MAX.story.road().flags.geese, text: MAX.vn.history.filter(Boolean).map((h) => h.text).join('|') }));
  must(r.pick === 'two' && r.found === 1 && r.geese === 4, 'the pick was not kept: ' + JSON.stringify(r));
  for (let n = 0; n < 30 && !(await p.evaluate(() => /four geese/.test(MAX.vn.history.filter(Boolean).map((h) => h.text).join('|')))); n++) { await press(p, 'Space'); await p.waitForTimeout(250); }
  must(await p.evaluate(() => /four geese/.test(MAX.vn.history.filter(Boolean).map((h) => h.text).join('|'))), 'the option\'s own lines never played'); await p.waitForTimeout(500); await snap(p, 'choice-toast');
  await p.reload(); await p.waitForTimeout(900); must((await p.evaluate(() => MAX.save.get('story').picks.goose)) === 'two', 'the pick did not survive a reload'); await p.close();
  return 'goose=two kept, geese 4, Esc stopped at the choice';
});

// =============== THE REGULARS (MAX-082): real keys to the first heart scene, then the FRIENDS book ===============
await step('friends: cook 1-1 by hand until a heart fills, LISTEN with Enter, read the scene, get the gift, open FRIENDS', async () => {
  const p = await newSession();
  await p.evaluate(() => { window.__adds = []; MAX.on('serve', () => setTimeout(() => window.__adds.push(JSON.stringify(MAX.save.get('bonds').pts)))); });
  await mouseToShift(p, { players: 1, diff: 'chill' }); let tries = 0;
  for (;;) {
    must(tries++ < 4, 'no heart after 4 shifts: ' + JSON.stringify(await p.evaluate(() => MAX.save.get('bonds'))));
    await waitGo(p); if (tries === 1) { await play(p, { until: () => MAX.game.timeLeft < 60, maxMs: 120000 }); await snap(p, 'f1-kitchen-seats'); }
    await play(p, { maxMs: 200000 }); await waitFor(p, () => MAX.ui.screen === 'results' || MAX.vn.active, null, 30000, 'results');
    await p.waitForTimeout(4200); await snap(p, 'f2-results-bars'); await press(p, 'Enter'); await skipScene(p, 3000);
    try { await p.waitForFunction(() => MAX.ui.screen === 'word' && !MAX.ui.kit.wiping(), null, { timeout: 8000, polling: 50 }); break; } catch (e) { /* no heart yet: next shift */ }
    if (await screen(p) === 'draft') { await p.waitForTimeout(2200); await press(p, 'Enter'); await p.waitForTimeout(1500); }
    if (await screen(p) === 'results') { await press(p, 'Enter'); await p.waitForTimeout(1500); }
    await skipScene(p, 3000); await waitFor(p, () => (!MAX.ui.screen && MAX.game.mode === 'play') || (MAX.ui.screen === 'word' && !MAX.ui.kit.wiping()), null, 8000, 'next shift'); if ((await screen(p)) === 'word') break; // the word can come late in WebKit
  }
  await p.waitForTimeout(900); await snap(p, 'f3-wants-a-word'); const who = await p.evaluate(() => MAX.ui.data.who);
  await press(p, 'Enter'); const lines = await readScene(p, { shot: 'f4-heart-scene' });
  await waitFor(p, () => MAX.ui.screen === 'word' && MAX.ui.data.gift === 0, null, 6000, 'the gift'); await p.waitForTimeout(1500); await snap(p, 'f5-gift');
  must((await p.evaluate((w) => MAX.save.get('bonds').opened[w], who)) === 1, 'heart not opened');
  await press(p, 'Enter'); await waitFor(p, () => ['draft', 'map'].includes(MAX.ui.screen) || !MAX.ui.screen, null, 8000, 'the upgrades after the heart');
  await p.reload(); await p.waitForTimeout(1200); must((await p.evaluate((w) => MAX.save.get('bonds').opened[w], who)) === 1, 'heart lost on reload');
  await click(p, 1196, 64); await waitFor(p, () => MAX.ui.screen === 'friends', null, 4000, 'FRIENDS'); await p.waitForTimeout(900); await snap(p, 'f6-friends');
  await press(p, 'ArrowRight'); await p.waitForTimeout(300); await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'title', null, 4000, 'back to the title');
  return who + ' heart 1, ' + lines + ' lines, ' + tries + ' shift(s)';
});

await step('trial: the TASTE TRIAL plays by mouse, pad and keys, a wrong card is a joke and a hint, ESC skips, under 2 minutes (MAX-173)', async () => {
  // PAPER TOWN opens it after the diner's case (tools/town3d.mjs plays that); here it is opened directly, to play the trial itself
  const p = await newSession({ pad: true }); await p.evaluate(() => MAX.ui.go('map')); await inTown(p); await p.waitForTimeout(1200);
  const st = () => p.evaluate(() => MAX.trial.state()), T = await p.evaluate(() => MAX.trial.TRIALS[0]), t0 = Date.now();
  const want = (b) => { const beat = T.beats[b], ci = beat.claims.findIndex((q) => q.lie); return { ci, card: T.cards.findIndex((c) => c.id === beat.claims[ci].lie) }; };
  const cardX = (i) => 700 - ((T.cards.length - 1) * 250) / 2 + i * 250, beatOn = (b) => waitFor(p, (b) => MAX.trial.state().phase === 'beat' && MAX.trial.state().beat === b, b, 12000, 'hot take ' + (b + 1));
  await p.evaluate(() => MAX.trial.open(0, ['cust-1'])); await waitFor(p, () => MAX.ui.screen === 'trial' && !MAX.ui.kit.wiping(), null, 6000, 'the trial'); await p.waitForTimeout(1400); await snap(p, 'trial-1-intro');
  await press(p, 'Enter'); await beatOn(0); await p.waitForTimeout(900); await snap(p, 'trial-2-take');
  // beat 1 by mouse: tap the card, the arrow until the take, then the take
  let w = want(0), s; await click(p, cardX(w.card), 750); s = await st(); must(s.card === w.card, 'a tap did not pick the card: ' + JSON.stringify(s));
  for (let k = 0; k < 6 && (s = await st()).claim !== w.ci; k++) await click(p, 1440, 190);
  await click(p, 800, 200); await p.waitForTimeout(600); await snap(p, 'trial-3-callout'); s = await st(); must(s.beat === 1 && s.wrong === 0, 'the tapped card did not win beat 1: ' + JSON.stringify(s));
  // beat 2 by pad: a wrong pick first (A on a true take), then D-pad to the card and the take, A
  const tap = async (i) => { await p.evaluate((i) => window.__pad.pressed.add(i), i); await p.waitForTimeout(110); await p.evaluate((i) => window.__pad.pressed.delete(i), i); await p.waitForTimeout(110); };
  await p.evaluate(() => { window.__pad = { axes: [0, 0, 0, 0], pressed: new Set() }; }); await beatOn(1); w = want(1);
  const okClaim = T.beats[1].claims.findIndex((q) => !q.lie); for (let k = 0; k < 6 && (s = await st()).claim !== okClaim; k++) await tap(13);
  await tap(0); await p.waitForTimeout(800); s = await st(); must(s.wrong === 1 && s.beat === 1 && s.phase === 'miss', 'a wrong card was not a miss: ' + JSON.stringify(s)); await snap(p, 'trial-4-miss-and-hint');
  await beatOn(1); for (let k = 0; k < 6 && (s = await st()).card !== w.card; k++) await tap(15); for (let k = 0; k < 6 && (s = await st()).claim !== w.ci; k++) await tap(13);
  await tap(0); await p.waitForTimeout(500); s = await st(); must(s.beat === 2, 'the pad did not win beat 2: ' + JSON.stringify(s)); await p.evaluate(() => { window.__pad = null; });
  // the rest by keys
  for (let b = 2; b < T.beats.length; b++) { await beatOn(b); w = want(b); for (let k = 0; k < 6 && (s = await st()).card !== w.card; k++) await press(p, 'ArrowRight'); for (let k = 0; k < 6 && (s = await st()).claim !== w.ci; k++) await press(p, 'ArrowDown'); await press(p, 'Enter'); await p.waitForTimeout(400); }
  await waitFor(p, () => MAX.trial.state().phase === 'reveal', null, 10000, 'the reveal'); await p.waitForTimeout(900); await snap(p, 'trial-5-reveal');
  await waitFor(p, () => MAX.trial.state().phase === 'stamp', null, 15000, 'the stamp'); await p.waitForTimeout(1300); await snap(p, 'trial-6-stamp'); s = await st(); must(s.done && s.wrong === 1, 'stamp: ' + JSON.stringify(s));
  await press(p, 'Enter'); await waitFor(p, () => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping(), null, 8000, 'back to the map'); const secs = (Date.now() - t0) / 1000; must(secs < 120, 'the trial took ' + secs.toFixed(0) + ' s');
  await p.evaluate(() => MAX.trial.open(0, [])); await waitFor(p, () => MAX.ui.screen === 'trial' && !MAX.ui.kit.wiping(), null, 6000, 'the trial again'); await p.waitForTimeout(400); await press(p, 'Escape');
  await waitFor(p, () => MAX.ui.screen === 'map', null, 6000, 'ESC out of the trial'); await p.close(); return 'played in ' + secs.toFixed(0) + ' s, 1 wrong card, skipped with ESC';
});
await step('town map (MAX-181): opens with the next shift picked; keys pick, a click cooks, a locked one says why, Esc goes back, pad A cooks; M opens and closes it', async () => {
  const p = await newSession({ pad: true }); const sel = () => p.evaluate(() => MAX.townmap.sel);
  const toMap = async () => { await p.evaluate(() => { const st = MAX.save.get('stars'); st['0-0'] = 2; MAX.save.commit(); MAX.ui.go('map'); }); await waitFor(p, () => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping(), null, 8000, 'the street'); await p.waitForTimeout(600); };
  const open = async () => { await p.evaluate(() => MAX.townmap.open(MAX.overworld.model)); await waitFor(p, () => MAX.ui.screen === 'townmap', null, 3000, 'the map'); await p.waitForTimeout(300); };
  await toMap();
  await inTown(p); await press(p, 'KeyM'); await waitFor(p, () => MAX.ui.screen === 'townmap', null, 3000, 'M to open the town map'); await press(p, 'KeyM'); await waitFor(p, () => MAX.ui.screen === 'map', null, 3000, 'M to close it'); // in PAPER TOWN, M is the map (the 2D street, where it muted, is gone: MAX-189)
  await open(); const nx = await p.evaluate(() => MAX.overworld.walk.STOPS.indexOf(MAX.overworld.model.next())); must((await sel()) === nx, 'the next shift is not picked: ' + (await sel()) + ' vs ' + nx); await snap(p, 'tm1-map');
  await press(p, 'ArrowLeft'); must((await sel()) !== nx, 'LEFT did not pick another'); await press(p, 'ArrowRight'); must((await sel()) === nx, 'RIGHT did not come back');
  const lk = await p.evaluate(() => { const q = MAX.overworld.walk.stopAt(4, 2); return [q.x, q.y]; }); await click(p, lk[0], lk[1]); await p.waitForTimeout(300);
  must((await screen(p)) === 'townmap', 'a locked shift started something'); await snap(p, 'tm2-locked');
  await press(p, 'Escape'); await waitFor(p, () => MAX.ui.screen === 'map', null, 3000, 'Esc back to the street');
  await open(); const pl = await p.evaluate(() => { const q = MAX.overworld.walk.stopAt(0, 0); return [q.x, q.y]; }); await click(p, pl[0], pl[1]); await skipScene(p, 3000); // 1-1's story scene, if it has not been seen
  await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play' && MAX.game.world === 0 && MAX.game.shift === 0, null, 8000, '1-1 from a click on the map');
  await p.reload(); await p.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 8000 }); await toMap(); await open();
  await p.evaluate(() => { window.__pad = { axes: [0, 0, 0, 0], pressed: new Set() }; }); await p.waitForTimeout(200);
  await p.evaluate(() => window.__pad.pressed.add(0)); await p.waitForTimeout(150); await p.evaluate(() => window.__pad.pressed.delete(0)); await skipScene(p, 3000);
  await waitFor(p, () => !MAX.ui.screen && MAX.game.mode === 'play', null, 8000, 'the next shift from pad A on the map');
  await p.close(); return 'next picked ' + nx;
});

await browser.close();
console.log('\n=== SUMMARY ===');
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '\n        ' + r.why}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`${results.length - failed}/${results.length} steps passed, ${consoleErrors} console errors`);
process.exit(failed || consoleErrors ? 1 : 0);
