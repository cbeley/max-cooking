// Real keys meet the regulars (MAX-042): each one walks in, and a keyboard-only chef deals with them.
// Setup (which shift, which regular) is done in code; all play is real keyboard events, following the on-screen arrow,
// plus answering Mom's call with E (MAX-043), plus walking to Counter Cat to shoo her with E and to the pass to skip the blogger's story with E.
// usage: node tools/regulars-keys.mjs [--shot dir] [--only chad,cat]   exit 1 on any failure or console error.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, shotDir = arg('shot', null), only = arg('only', null)?.split(',');
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const pg = await browser.newPage({ viewport: { width: 1600, height: 900 } }); let errors = 0;
pg.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('  CONSOLE ERROR:', m.text()); } }); pg.on('pageerror', (e) => { errors++; console.log('  PAGE ERROR:', e.message); });
await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 8000 }); await pg.waitForTimeout(800);
const snap = async (name) => { if (shotDir) await pg.screenshot({ path: path.join(shotDir, name + '.png') }); };
const DRIVER = () => {
  const g = MAX.game, S = MAX.sim, ch = g.chefs[0]; if (!ch || g.mode !== 'play' || g.frozen) return { idle: true };
  const st = window.__goal ? window.__goal() : MAX.nextStep(0); if (!st) return { dx: 0, dy: 0 };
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
    if (st.verb === 'press' && ch.target === key) out.action = true; else if (ready || st.verb === 'chop' && ch.actTarget === key) { if (st.verb === 'chop' || st.verb === 'extinguish') out.action = true; else out.grab = true; }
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
async function keys(want) { for (const k of [...held]) if (!want.has(k)) { await pg.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await pg.keyboard.down(k); held.add(k); } }
async function play(until, maxMs, onTick) {
  const t0 = Date.now(); let tapUp = 0;
  while (Date.now() - t0 < maxMs) {
    if (await pg.evaluate(() => MAX.game.mode !== 'play' || MAX.game.over)) break;
    if (await pg.evaluate(until)) break; if (onTick) await onTick();
    const d = await pg.evaluate(DRIVER), want = new Set();
    if (!d.idle) { if (d.dx > 0) want.add('KeyD'); if (d.dx < 0) want.add('KeyA'); if (d.dy > 0) want.add('KeyS'); if (d.dy < 0) want.add('KeyW'); if (d.action) want.add('KeyE'); if (d.grab) { if (tapUp <= 0) { want.add('Space'); tapUp = 2; } } else tapUp = 0; }
    if (tapUp > 0 && !want.has('Space')) tapUp--;
    await keys(want); await pg.waitForTimeout(45);
    if (held.has('Space')) { await pg.waitForTimeout(50); await pg.keyboard.up('Space'); held.delete('Space'); await pg.waitForTimeout(80); }
    if (held.has('KeyE') && d.action && d.dbg === 'press') { await pg.waitForTimeout(60); await pg.keyboard.up('KeyE'); held.delete('KeyE'); }
  }
  await keys(new Set());
}
const RUNS = [ // id, world, shift, what counts as dealt with
  ['pam', 0, 1], ['wendell', 0, 1], ['rita', 0, 1], ['debate', 1, 1], ['fred', 0, 1], ['chad', 1, 0], ['blogger', 1, 0], ['annie', 1, 1], ['gary', 2, 0], ['inspector', 2, 1], ['purist', 3, 0], ['judge', 3, 1], ['cat', 0, 1], ['mom', 1, 1],
];
let fails = 0;
for (const [id, world, shift] of RUNS) {
  if (only && !only.includes(id)) continue; const t = Date.now();
  await pg.evaluate(([id, world, shift]) => {
    window.__goal = null; window.__log = []; MAX.noSave = true; MAX.ui.show(null); MAX.startShift({ world, shift, players: 1, difficulty: 'chill', regular: id === 'mom' ? null : id, seed: 900 + world }); if (id === 'mom') MAX.game.ev.callAt = 4;
    if (!window.__on) { window.__on = 1; MAX.on('regular', (d) => window.__log.push(d)); MAX.on('momcall', (d) => window.__log.push(Object.assign({}, d, { id: 'mom' }))); } MAX.bot.stop(); MAX.ui.demo = false; MAX.ui.countdown = 0; MAX.game.frozen = false;
    if (id === 'blogger') window.__goal = () => { const c = MAX.game.customers.find((q) => q.special === 'blogger' && q.story > 0); if (!c) return MAX.nextStep(0); const p = MAX.game.stations.filter((s) => s.type === 'pass').sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; return { x: p.x, y: p.y, station: p, verb: 'press', label: 'press' }; };
    if (id === 'cat') window.__goal = () => { const c = MAX.game.cat; if (!c || c.phase === 'hop' || c.phase === 'leave') return { verb: 'wait' }; return { x: c.st.x, y: c.st.y, station: c.st, verb: 'press', label: 'press' }; };
  }, [id, world, shift]);
  const done = id === 'mom' ? () => window.__log.some((d) => d.id === 'mom' && d.what === 'answer') : id === 'cat' ? () => window.__log.some((d) => d.id === 'cat' && (d.what === 'shoo' || d.what === 'bribe')) : id === 'blogger' ? () => window.__log.some((d) => d.what === 'skip') && window.__log.some((d) => d.id === 'blogger' && d.what === 'serve') : (id_ => new Function('return window.__log.some((d) => d.id === "' + id_ + '" && d.what === "serve")'))(id);
  let shot = false;
  await play(done, 150000, async () => { if (id === 'mom' && (await pg.evaluate(() => !!(MAX.game.call && MAX.game.call.state === 'ring' && MAX.game.call.t > 1)))) { await snap('mom-1-waiting'); shot = true; await pg.keyboard.down('KeyE'); await pg.waitForTimeout(80); await pg.keyboard.up('KeyE'); } if (!shot && (await pg.evaluate((id) => id === 'mom' ? false : id === 'cat' ? !!(MAX.game.cat && MAX.game.cat.phase === 'stare' && MAX.game.cat.push > 0.3) : MAX.game.customers.some((c) => c.special === id && c.state === 'wait' && c.t > 3), id))) { shot = true; await snap(id + '-1-waiting'); } });
  const ok = await pg.evaluate(done); await pg.waitForTimeout(id === 'judge' ? 250 : 500); await snap(id + '-2-after');
  const log = await pg.evaluate(() => window.__log.map((d) => d.id + ':' + d.what + (d.k ? ' x' + d.k.toFixed(2) : '') + (d.text ? ' "' + d.text + '"' : '')).join(' | '));
  console.log((ok ? 'PASS  ' : 'FAIL  ') + id.padEnd(10) + ((Date.now() - t) / 1000).toFixed(0).padStart(4) + 's  ' + log.slice(0, 260)); if (!ok) fails++;
}
await browser.close(); console.log(fails || errors ? `${fails} failed, ${errors} console errors` : 'all regulars met with real keys'); process.exit(fails || errors ? 1 : 0);
