// PAPER TOWN (MAX-153): checks the 3D overworld in WebKit (the only engine here with WebGL, drawn in software), with real keys and mouse.
// Chromium in the container has no WebGL, so tools/e2e.mjs only ever sees the 2D street; this script covers the 3D path.
// usage: node tools/town3d.mjs [--shot DIR] [--only name,name] [--xmas 0|1] [--keep]   --xmas: force MAX CHRISTMAS off or on (default: by today's date)   prints PASS/FAIL per step and ms/frame; exit 1 on any failure or console error.
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js');
const { webkit } = req('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const shotDir = arg('shot', null); if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
const only = arg('only', null)?.split(',');
const xmas = arg('xmas', null); // MAX-158
const URL_ = pathToFileURL(await ensureBuilt()).href + '?splash=0' + (xmas != null ? '&xmas=' + xmas : '');
let errors = 0; const results = [];

const browser = await webkit.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const pg = await ctx.newPage();
pg.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('  CONSOLE ERROR:', m.text()); } });
pg.on('pageerror', (e) => { errors++; console.log('  PAGE ERROR:', e.message); });
// a save that has played a little: worlds 1 and 2 open (PAPER TOWN is the only town and never folds, MAX-189)
await pg.addInitScript(() => { try { if (!sessionStorage.getItem('t3d')) { sessionStorage.setItem('t3d', '1'); localStorage.clear(); } } catch (e) { /* fine */ } });
await pg.goto(URL_); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 15000 });
await pg.evaluate(() => { const b = MAX.save.get('story'); for (const k of Object.keys(MAX.STORY.scenes)) b.seen[k] = 1; MAX.save.commit(); }); // no story scenes: this checks the town, tools/story-campaign.mjs checks the story

const sleep = (ms) => pg.waitForTimeout(ms);
const snap = async (name) => { if (shotDir) await pg.screenshot({ path: path.join(shotDir, name + '.png') }); };
const press = async (key, ms = 70) => { await pg.keyboard.down(key); await sleep(ms); await pg.keyboard.up(key); await sleep(60); };
const hold = async (key, ms) => { await pg.keyboard.down(key); await sleep(ms); await pg.keyboard.up(key); };
async function click(lx, ly) {
  const r = await pg.evaluate(() => { const b = document.getElementById('game').getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; });
  const x = r.l + (lx / 1600) * r.w, y = r.t + (ly / 900) * r.h; await pg.mouse.move(x, y, { steps: 3 }); await sleep(80); await pg.mouse.down(); await sleep(60); await pg.mouse.up(); await sleep(120);
}
async function waitFor(fn, a, ms = 8000, what = 'condition') {
  try { await pg.waitForFunction(fn, a, { timeout: ms, polling: 50 }); } catch (e) { throw new Error('timeout waiting for ' + what + ' | ' + JSON.stringify(await pg.evaluate(() => ({ screen: MAX.ui.screen, three: MAX.overworld.three, area: MAX.overworld.town && MAX.overworld.town.area })))); }
}
const must = (ok, msg) => { if (!ok) throw new Error(msg); };
async function step(name, fn) {
  if (only && !only.includes(name.split(' ')[0])) return;
  const t0 = Date.now(); try { const said = await fn(); results.push([name, 'PASS']); console.log('PASS', name, ((Date.now() - t0) / 1000).toFixed(1) + 's' + (typeof said === 'string' ? ' (' + said + ')' : '')); } catch (e) { results.push([name, 'FAIL']); console.log('FAIL', name, '\n   ', e.message); await snap('FAIL-' + name.split(' ')[0]); }
}
/** Frame times over `ms` of real time, measured inside the page. */
const frames = (ms) => pg.evaluate((ms) => new Promise((res) => { const g = []; let last = performance.now(); const t0 = last; const f = (now) => { g.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(f); else { g.sort((a, b) => a - b); res({ n: g.length, avg: +(g.reduce((a, b) => a + b, 0) / g.length).toFixed(1), p50: +g[g.length >> 1].toFixed(1), p90: +g[Math.floor(g.length * 0.9)].toFixed(1) }); } }; requestAnimationFrame(f); }), ms);
/** After a shift has started: straight back to the street, as if it was played. */
const backToMap = async () => { await waitFor(() => MAX.ui.screen == null && !MAX.ui.kit.wiping(), null, 8000, 'the shift on screen'); await pg.evaluate(() => MAX.ui.show('map')); await waitFor(() => MAX.ui.screen === 'map' && MAX.overworld.three, null, 8000, 'the street again'); await sleep(900); };
/** Milliseconds from the ENTER keydown to the shift's screen, measured in the page (screenshots do not count). */
// ENTER to the shift (MAX-163). Timed in GAME time: the UI clock advances at most 0.05 s a frame, so on a machine slowed down by other tests
// it measures what the game makes the player sit through (the run, the hop, the wipe), not how slow the machine is. That is what the limits
// check, so a real regression (a longer animation, an extra banner, a slower run) still fails. A real stall shows as one long frame instead:
// no frame in the window may take longer than STALL. Wall time is printed with the frame count, not judged (a hang still fails the 15 s wait).
// The listener waits for the Enter keydown itself, so a late keydown from an earlier step cannot disarm it.
const STALL = 700;
const armGo = () => pg.evaluate(() => {
  window.__go = null; const s = { wall: 0, game: 0, frames: 0, long: 0, last: 0 };
  const h = (e) => { if (e.code !== 'Enter' && e.code !== 'NumpadEnter') return; removeEventListener('keydown', h, true); s.wall = s.last = performance.now(); s.game = MAX.ui.t; };
  addEventListener('keydown', h, true);
  const f = (now) => { if (s.wall) { s.frames++; s.long = Math.max(s.long, now - s.last); s.last = now; if (MAX.ui.screen !== 'map' && MAX.ui.screen !== 'townmap') { window.__go = { game: Math.round((MAX.ui.t - s.game) * 1000), wall: Math.round(now - s.wall), frames: s.frames, long: Math.round(s.long) }; return; } } requestAnimationFrame(f); };
  requestAnimationFrame(f);
});
const goMs = () => pg.evaluate(() => window.__go);
/** Did the shift start in time? limit: game milliseconds. */
function goOk(g, limit, where) {
  console.log('   ENTER to the shift (' + where + '):', g.game, 'ms game time,', g.wall, 'ms wall,', g.frames, 'frames, longest', g.long, 'ms');
  must(g.game < limit, where + ': ' + g.game + ' ms of game time (limit ' + limit + ')'); must(g.long < STALL, where + ': a ' + g.long + ' ms frame (stall limit ' + STALL + ')');
}
const toMap = async () => { await pg.evaluate(() => MAX.ui.go('map')); await waitFor(() => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping() && MAX.overworld.three, null, 10000, 'the 3D town'); await sleep(900); };

const town = () => pg.evaluate(() => ({ area: MAX.overworld.town.area, yaw: MAX.overworld.town.yaw, aim: MAX.overworld.town.aim, me: [Math.round(MAX.overworld.town.me.x), Math.round(MAX.overworld.town.me.y)], screen: MAX.ui.screen }));
await step('street: PAPER TOWN opens in first person', async () => { await toMap(); const s = await town(); must(s.area === 'street', 'area ' + s.area); await sleep(700); await snap('01-street'); console.log('   frames on the street:', JSON.stringify(await frames(3000))); });
await step('turn: arrows turn you, up walks forward', async () => { const a = await town(); await hold('ArrowRight', 400); const b = await town(); must(b.yaw > a.yaw + 0.3, 'yaw ' + a.yaw + ' -> ' + b.yaw); await hold('ArrowLeft', 400); await hold('ArrowUp', 300); const c = await town(); must(c.me[0] !== b.me[0] || c.me[1] !== b.me[1], 'did not walk'); await snap('02-walked'); });
await step('room: Q goes into the next shift\'s dining room; it unfolds', async () => { await press('KeyQ'); await sleep(250); await snap('03-assembling'); await waitFor(() => MAX.overworld.town.area === 'room0', null, 3000, 'room0'); await sleep(900); await snap('04-diner'); console.log('   frames in the diner:', JSON.stringify(await frames(3000))); });
await step('look about the room', async () => { await hold('ArrowLeft', 500); await sleep(300); await snap('05-diner-left'); await hold('ArrowRight', 1000); await sleep(300); await snap('06-diner-right'); await hold('ArrowLeft', 500); });

await step('poke: ENTER pokes what the crosshair is on, the prompt said POKE or TALK, a word pops, somebody talks, and no map (MAX-198)', async () => {
  await sleep(2300); // let Encora's hello pass
  const aim = (await town()).aim, word = await pg.evaluate(() => MAX.overworld.town.enter); must(aim && /^(POKE|TALK)$/.test(word), 'aim ' + aim + ', ENTER says ' + word);
  await press('Enter'); await sleep(250); await snap('07-poke-enter'); must((await pg.evaluate(() => MAX.ui.screen)) !== 'townmap', 'ENTER opened the town map');
  const said = await pg.evaluate(() => MAX.overworld.town.said); must(said, 'no line after poking ' + aim); await sleep(1200);
  await press('KeyE'); await sleep(250); must((await pg.evaluate(() => MAX.ui.screen)) !== 'townmap', 'E opened the town map'); await sleep(900); return word + ' ' + aim; // E: the same button
});
await step('poke: a mouse click on the jukebox pokes it', async () => {
  const tg = (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => q.id === 'jukebox') || (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => q.id.startsWith('cust'));
  must(tg && tg.w > 0, 'no jukebox or guest in view'); await click(tg.x, tg.y); await sleep(300); await snap('08-poke-mouse'); const said = await pg.evaluate(() => MAX.overworld.town.said); must(said, 'no line after clicking ' + tg.id); await sleep(800);
});
await step('ticket: ENTER on the next shift\'s ticket says COOK and cooks it; back in the room after (MAX-198)', async () => {
  const id = await pg.evaluate(() => 'ticket' + MAX.overworld.model.next().s); for (let i = 0; i < 12; i++) { await pg.evaluate((id) => MAX.overworld.town.lookAt(id), id); await sleep(300); if ((await town()).aim === id) break; await hold('ArrowUp', 250); } // walk up to the pass until nobody stands in front of it
  const aim = (await town()).aim, w = await pg.evaluate(() => MAX.overworld.town.enter); must(aim === id && /^COOK (\d-\d|BOSS \d)$/.test(w), 'aim ' + aim + ', ENTER says ' + w); await snap('09-ticket');
  await armGo(); await press('Enter'); await waitFor(() => window.__go != null, null, 15000, 'the shift from the ticket'); const g = await goMs();
  await backToMap(); const s = await town(); must(s.area === 'room0', 'back in the room after the shift: ' + s.area); goOk(g, 1300, 'ticket'); return 'ENTER ' + w;
});
await step('room M then ENTER: the town map opens with the next shift picked; ENTER starts it within about a second (MAX-181)', async () => {
  await press('KeyM'); await waitFor(() => MAX.ui.screen === 'townmap', null, 3000, 'the town map'); must((await pg.evaluate(() => MAX.townmap.sel)) === (await pg.evaluate(() => MAX.overworld.walk.STOPS.indexOf(MAX.overworld.model.next()))), 'the next shift is not picked'); await snap('12a-map');
  await armGo(); await press('Enter'); await sleep(120); await snap('12-go'); await waitFor(() => window.__go != null, null, 15000, 'the shift'); const g = await goMs();
  await backToMap(); const s = await town(); must(s.area === 'room0', 'back in the room after the shift: ' + s.area); await snap('13-back-in-room'); goOk(g, 1300, 'room');
});
await step('street: out (Esc); ENTER never opens the map, whatever it is on (MAX-198); M opens it and closes it where you stood; M then ENTER cooks', async () => {
  await press('Escape'); await sleep(900); must((await town()).area === 'street', 'not on the street'); await snap('14-out'); await sleep(700);
  const word = () => pg.evaluate(() => MAX.overworld.town.enter); // turn until ENTER only pokes, talks or does nothing (a shift's sign would run you there and cook)
  for (let i = 0; i < 40 && !/^(POKE|null)$/.test(String(await word())); i++) { await hold('ArrowRight', 90); await sleep(80); }
  const w0 = await word(); must(/^(POKE|null)$/.test(String(w0)), 'ENTER says ' + w0); const at0 = (await town()).me.join();
  for (let k = 0; k < 3; k++) { await press('Enter'); await sleep(350); must((await pg.evaluate(() => MAX.ui.screen)) === 'map', 'ENTER opened ' + (await pg.evaluate(() => MAX.ui.screen))); }
  must((await town()).me.join() === at0, 'ENTER ran somewhere'); await snap('14b-enter-no-map');
  await press('KeyM'); await waitFor(() => MAX.ui.screen === 'townmap', null, 3000, 'the map from M');
  await press('KeyM'); await waitFor(() => MAX.ui.screen === 'map', null, 3000, 'back from the map'); await sleep(400); { const s = await town(); must(s.area === 'street' && s.me.join() === at0, 'not where you stood: ' + JSON.stringify(s)); }
  await press('KeyM'); await waitFor(() => MAX.ui.screen === 'townmap', null, 3000, 'the map'); await armGo(); await press('Enter'); await sleep(300); await snap('15-run'); await waitFor(() => window.__go != null, null, 15000, 'the shift'); const g = await goMs();
  await backToMap(); goOk(g, 1500, 'street'); return 'ENTER on the street said ' + w0; // back on the map first, so a slow ENTER never leaves the next step inside a shift
});
await step('walk into the diner door from the square', async () => {
  await pg.evaluate(() => { const me = MAX.overworld.town.me, d = MAX.overworld.town.hood.before(0, 90); me.x = d.x; me.y = d.y; me.auto = null; MAX.overworld.town.face(0); }); await sleep(200);
  await hold('ArrowUp', 1100); await waitFor(() => MAX.overworld.town.area === 'room0', null, 3000, 'into the diner'); await sleep(900);
  await press('KeyQ'); await sleep(900); must((await town()).area === 'street', 'Q back to the street');
});
await step('rooms: every kitchen dressed its own way', async () => {
  await pg.evaluate(() => { const st = MAX.save.get('stars'); for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) if (w < 4) st[w + '-' + s] = 3; MAX.save.commit(); }); await toMap();
  for (let w = 1; w <= 5; w++) { await press('Digit' + w); await sleep(1100); must((await town()).area === 'room' + (w - 1), 'room ' + w); await snap('20-room' + w); await hold('ArrowRight', 450); await sleep(250); await snap('21-room' + w + '-side'); await hold('ArrowLeft', 450); }
  console.log('   frames in a room:', JSON.stringify(await frames(3000)));
  await press('Digit0'); await sleep(900); await snap('22-street-late'); console.log('   frames on the street:', JSON.stringify(await frames(3000)));
});
/** Turn (right) until the target `id` is on screen; returns it, or null. */
async function find(id, tries = 40) { for (let i = 0; i < tries; i++) { const tg = (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => (typeof id === 'string' ? q.id === id : id.test(q.id)) && q.w > 0 && q.x > 160 && q.x < 1440 && q.y > 200 && q.y < 760); if (tg) return tg; await hold('ArrowRight', 110); await sleep(60); } return null; }
await step('friend: poking a friend in a room zooms in with speed lines, and she talks (MAX-155)', async () => {
  for (let w = 1; w <= 5; w++) {
    await press('Digit' + w); await sleep(1300); const f = await find(/^(rf-|p_seat-)/, 30); if (!f) continue;
    await click(f.x, f.y); await sleep(200); must(await pg.evaluate(() => MAX.overworld.town.zoom), 'no zoom'); await snap('33-friend-zoom'); console.log('   zoom centre on screen:', JSON.stringify(await pg.evaluate(() => MAX.overworld.town.zoomAt)));
    { const h = await pg.evaluate(() => MAX.overworld.town.hot); console.log('   clicked', f.id, '- under the fork during the zoom:', h); must(h !== f.id || !(await pg.evaluate(() => MAX.overworld.town.zoom)), 'the fork still names the friend that was clicked, not what is under it now'); } await sleep(500); await snap('34-friend-line');
    must(await pg.evaluate(() => MAX.overworld.town.said), 'the friend said nothing'); await sleep(900); must(!(await pg.evaluate(() => MAX.overworld.town.zoom)), 'the zoom did not end'); return;
  }
  throw new Error('no friend in any room');
});
await step('hud: the HUD fades while you walk and comes back when you stop (MAX-155)', async () => {
  await press('Digit1'); await sleep(1500); await pg.keyboard.down('ArrowLeft'); await sleep(600); const a = await pg.evaluate(() => MAX.overworld.town.hud); await snap('35-walking-hud'); await pg.keyboard.up('ArrowLeft');
  await sleep(1500); const b = await pg.evaluate(() => MAX.overworld.town.hud); must(a < 0.6 && b > 0.95, 'hud ' + a + ' -> ' + b);
});
await step('xmas: MAX CHRISTMAS dresses the town in season, and leaves no trace out of it (MAX-158)', async () => {
  const on = await pg.evaluate(() => MAX.season.on); console.log('   season on:', on);
  for (let w = 1; w <= 5; w++) {
    await press('Digit' + w); await sleep(1300); must((await town()).area === 'room' + (w - 1), 'room ' + w);
    if (!on) { must(!(await pg.evaluate(() => MAX.overworld.town.targets().some((q) => q.id === 'xtree'))), 'a tree out of season in room ' + w); continue; }
    await pg.evaluate(() => MAX.overworld.town.face(-0.12)); await sleep(500); const tr = (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => q.id === 'xtree' && q.w > 0); must(tr, 'no tree in room ' + w);
    await snap('40-xmas-room' + w); await click(tr.x, tr.y + 40); await sleep(600); must(await pg.evaluate(() => MAX.overworld.town.said), 'the tree said nothing in room ' + w); await snap('41-xmas-tree-joke' + w); await sleep(2900);
  }
  await press('Digit0'); await sleep(1000); must((await town()).area === 'street', 'street');
  for (const [x, y, yaw, name] of [[-1300, 505, 1.57, '42-xmas-street-down'], [0, 300, 0, '43-xmas-street-kitchens'], [1300, 905, -1.57, '44-xmas-street-back']]) {
    await pg.evaluate(([x, y, yaw]) => { const me = MAX.overworld.town.me; me.x = x; me.y = y; me.auto = null; MAX.overworld.town.face(yaw); }, [x, y, yaw]); await sleep(900); await snap(name);
  }
  if (on) console.log('   frames on the street in season:', JSON.stringify(await frames(3000)));
});
await step('FIVE STOVE SQUARE: every kitchen a short walk from the plaza; pigeons flap off; a hidden sticker (MAX-178)', async () => {
  await press('Digit0'); await sleep(700);
  const secs = await pg.evaluate(() => { const H = MAX.overworld.town.hood; return [0, 1, 2, 3, 4].map((w) => H.secs(H.SPAWN, H.before(w, 0))); }); console.log('   plaza to each door, as the crow flies (s):', secs.map((s) => s.toFixed(1)).join(' '));
  must(Math.max(...secs) < 8, 'a kitchen is too far');
  await pg.evaluate(() => { const me = MAX.overworld.town.me; me.x = 1100; me.y = 1000; me.auto = null; }); await waitFor(() => MAX.overworld.town.pigeons === 0, null, 20000, 'the pigeons coming back'); // any that flew earlier come home while you are away
  await pg.evaluate(() => { const me = MAX.overworld.town.me; me.x = -90; me.y = 380; me.auto = null; MAX.overworld.town.face(0); }); await sleep(300); const b0 = await pg.evaluate(() => MAX.overworld.town.pigeons);
  await hold('ArrowUp', 500); await sleep(300); await snap('45-square-pigeons'); must((await pg.evaluate(() => MAX.overworld.town.pigeons)) > b0, 'no pigeon flew');
  await pg.evaluate(() => { const me = MAX.overworld.town.me; me.x = -560; me.y = -100; me.auto = null; MAX.overworld.town.face(0); }); await sleep(900);
  const st = (await pg.evaluate(() => MAX.overworld.town.targets())).find((q) => q.id === 'stk-alley' && q.w > 0); must(st, 'no sticker in view'); await click(st.x, st.y); await sleep(500); await snap('46-square-sticker');
  must((await pg.evaluate(() => MAX.overworld.town.stickers)) >= 1, 'the sticker was not kept'); await sleep(1500);
});
await step('people are full height: the art each standee is sized from still fills the share hood.js STANDEE says (MAX-185)', async () => {
  const r = await pg.evaluate(() => {
    const fill = (W, Hh, x, y, fn) => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'); g.translate(x, y); fn(g); const d = g.getImageData(0, 0, W, Hh).data; let y0 = Hh, y1 = 0; for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) { if (j < y0) y0 = j; if (j > y1) y1 = j; } return y1 - y0 + 1; };
    const med = (a) => a.sort((p, q) => p - q)[a.length >> 1], S = MAX.overworld.town.hood.STANDEE;
    const figs = Object.keys(MAX.art.figure).map((w) => fill(240, 250, 120, 242, (g) => { g.scale(1.15, 1.15); MAX.drawFigure(g, w, { t: 1.2, mood: 1, hat: false }); })); // a figure's mood is 0..1, as the street passes it (street.js figMood)
    const walkers = Object.keys(MAX.art.customer).map((k) => fill(240, 250, 120, 242, (g) => { g.scale(0.9, 0.9); MAX.art.customer[k](g, { t: 1.5, mood: 1, eat: 0, angry: false }); })); // the drawing itself, not the sprite cache: only its shape counts here
    const chef = fill(160, 160, 80, 148, (g) => MAX.drawChef(g, 0, { t: 1, id: 0, dir: 'down', walk: 0, carry: false, act: 0, dash: false, max: false, sad: false }));
    return { fig: [med(figs), 250 / S.fig], walker: [med(walkers), 250 / S.walker], chef: [chef, 160 / S.chef] };
  });
  console.log('   figure height in px (measured, expected):', JSON.stringify(r));
  for (const [k, [got, want]] of Object.entries(r)) must(Math.abs(got / want - 1) < 0.12, k + ' art fills ' + got + ' px, hood.js STANDEE expects ' + want.toFixed(0) + ': people would not be 1.7 m');
});
await step('chase camera still there (Settings > Town: CHASE)', async () => { await pg.evaluate(() => { MAX.save.get('settings').town = 'chase'; MAX.save.commit(); }); await toMap(); must((await town()).area === 'street' && (await pg.evaluate(() => MAX.overworld.three && MAX.overworld.town.chase)), 'chase: the square, the camera behind Max'); await snap('23-chase'); await pg.evaluate(() => { MAX.save.get('settings').town = '3d'; MAX.save.commit(); }); });

await step('no 2D street (MAX-189), no cases (MAX-197): an old save that chose 2D gets PAPER TOWN back and loses its case times, keeps its stickers; minutes of slow frames make the picture smaller, never flat', async () => {
  await pg.evaluate(() => { const st = MAX.save.get('settings'); st.town = '2d'; st.paper = Object.assign(st.paper || {}, { cases: { 0: 12.5, 1: 30 }, spice: 2, stickers: Object.assign((st.paper || {}).stickers || {}, { old: 1 }) }); MAX.save.commit(); }); await toMap();
  must(await pg.evaluate(() => MAX.overworld.three && MAX.save.get('settings').town === undefined), 'the 2D choice was not dropped: ' + JSON.stringify(await pg.evaluate(() => MAX.save.get('settings').town)));
  { const pp = await pg.evaluate(() => JSON.parse(localStorage.getItem('max-cooking-save')).settings.paper); must(pp && !('cases' in pp) && !('spice' in pp) && pp.stickers && pp.stickers.old === 1, 'the case times were not dropped, or the stickers went too: ' + JSON.stringify(pp)); }
  await pg.evaluate(() => { window.__busy = true; const busy = () => { if (!window.__busy) return; const t = performance.now(); while (performance.now() - t < 70); requestAnimationFrame(busy); }; requestAnimationFrame(busy); });
  await sleep(15000); const s = await town(); await snap('40-slow'); await pg.evaluate(() => { window.__busy = false; });
  must(s.area === 'street' && (await pg.evaluate(() => MAX.overworld.three && MAX.save.get('settings').town === undefined)), 'slow frames folded the town: ' + JSON.stringify(s));
});
await step('no WebGL (MAX-189): the map says NO 3D, NO TOWN and why, and nothing starts a shift; BACK goes to the title', async () => {
  const c2 = await browser.newContext({ viewport: { width: 1600, height: 900 } }), p2 = await c2.newPage(); const logs = [];
  p2.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('  CONSOLE ERROR (no GL):', m.text()); } else logs.push(m.text()); }); p2.on('pageerror', (e) => { errors++; console.log('  PAGE ERROR (no GL):', e.message); });
  await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/i.test(k) ? null : g.call(this, k, ...a); }; });
  await p2.goto(URL_); await p2.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 15000 });
  await p2.evaluate(() => { const b = MAX.save.get('story'); for (const k of Object.keys(MAX.STORY.scenes)) b.seen[k] = 1; MAX.save.commit(); MAX.ui.go('map'); }); await p2.waitForTimeout(1500);
  const r = await p2.evaluate(() => ({ screen: MAX.ui.screen, three: MAX.overworld.three, why: MAX.overworld.noTown, area: MAX.overworld.town && MAX.overworld.town.area }));
  if (shotDir) await p2.screenshot({ path: path.join(shotDir, '41-no-webgl.png') }); console.log('   no WebGL:', JSON.stringify(r), '| console:', logs.filter((l) => /overworld3d/.test(l)).join(' / '));
  must(r.screen === 'map' && !r.three && r.why && !r.area, 'not the no-3D screen: ' + JSON.stringify(r)); must(logs.some((l) => /no 3D town/.test(l)), 'the reason was not logged');
  for (const k of ['Enter', 'Space', 'KeyE', 'KeyQ', 'Digit1', 'KeyM', 'ArrowUp']) { await p2.keyboard.press(k); await p2.waitForTimeout(250); }
  await p2.mouse.click(800, 500); await p2.waitForTimeout(1500);
  must(await p2.evaluate(() => MAX.ui.screen === 'map' && MAX.game.mode !== 'play'), 'something started without a town: ' + (await p2.evaluate(() => MAX.ui.screen + ' ' + MAX.game.mode)));
  await p2.keyboard.press('Escape'); await p2.waitForFunction(() => MAX.ui.screen === 'title' && !MAX.ui.kit.wiping(), null, { timeout: 5000 }); await c2.close();
});

if (process.argv.includes('--keep')) { console.log('kept open'); await new Promise(() => {}); }
await browser.close();
for (const [n, r] of results) if (r !== 'PASS') console.log('  failed:', n);
const bad = results.some((r) => r[1] !== 'PASS') || errors > 0; console.log(bad ? 'TOWN3D FAIL' : 'TOWN3D PASS', results.filter((r) => r[1] === 'PASS').length + '/' + results.length, 'console errors:', errors);
process.exit(bad ? 1 : 0);
