// The first minutes as a stranger sees them, with real keys: splash, title, PLAY, the opening, shift 1-1 and the scene after it, one picture every second.
// node tools/first-minutes.mjs out-dir [--secs 300] [--read 2.6] [--w 1280 --h 720]      a "reader" presses Space --read seconds after a line is complete.
// The shift itself is played by pressing the keys the help arrows ask for: the bot's decisions are sent as real key presses.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), { chromium } = req('playwright-core'), opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : +process.argv[i + 1]; };
const dir = process.argv[2], secs = opt('secs', 300), wait = opt('read', 1.2); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), pg = await b.newPage({ viewport: { width: opt('w', 1280), height: opt('h', 720) } }); let bad = 0;
pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); }); pg.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('CONSOLE ERROR', m.text()); } });
await pg.goto(pathToFileURL(await ensureBuilt()).href); const t0 = Date.now(), now = () => (Date.now() - t0) / 1000; let shot = 0, last = '', down = new Set(), doneAt = null, resAt = null, scenes = 0, ended = false;
while (now() < secs && !ended) {
  const s = await pg.evaluate(() => {
    const g = MAX.game, l = MAX.vn.line, play = !MAX.ui.screen && g.mode === 'play' && !MAX.vn.active;
    return { splash: MAX.splash.state, screen: MAX.ui.screen, scene: MAX.vn.scene || '', line: l && l.i, done: l && l.done, goal: l && l.goal, active: MAX.vn.active, play, card: MAX.ui.cardWaits, count: MAX.ui.countdown, left: g.timeLeft, score: g.score, music: MAX.audio.context && MAX.audio.context.state };
  }), name = [s.splash === 'wait' ? 'SPLASH' : s.active ? `${s.scene} line ${s.line}${s.goal ? ' GOAL' : ''}` : s.play ? 'SHIFT' : s.screen].join(' ');
  if (name !== last) { console.log(now().toFixed(1).padStart(6), name, s.play ? '' : s.music || ''); last = name; doneAt = null; if (s.active && s.line === 0) scenes++; }
  if (now() > shot) { await pg.screenshot({ path: path.join(dir, String(shot).padStart(3, '0') + '.png') }); shot++; }
  if (s.splash === 'wait') { if (now() > 2.5) await pg.keyboard.press('Space'); }
  else if (s.active) { if (s.goal ? (doneAt = doneAt || now()) && now() - doneAt > 3 : s.done && (doneAt = doneAt || now()) && now() - doneAt > wait) { await pg.keyboard.press('Space'); doneAt = null; } }
  else if (s.screen === 'title') { if ((doneAt = doneAt || now()) && now() - doneAt > 1.5) { await pg.keyboard.press('Enter'); doneAt = now() + 5; } }
  else if (s.screen === 'results') { if (!resAt) resAt = now(); if (now() - resAt > 6) { await pg.keyboard.press('Enter'); resAt = now(); } }
  else if (s.card) { if ((doneAt = doneAt || now()) && now() - doneAt > 3) { await pg.keyboard.press('Space'); doneAt = null; } } // the shift card waits for a press (MAX-119)
  else if (s.screen === 'draft') { await pg.waitForTimeout(1500); await pg.screenshot({ path: path.join(dir, 'zz-draft.png') }); ended = true; }
  else if (s.play) { // ask the bot what it would press, then press it
    if (!down.started) { down.started = true; await pg.evaluate(() => { const o = MAX.input.override; MAX.bot.start('average'); window.__ask = MAX.input.override; MAX.input.override = o; MAX.bot.active = false; }); }
    const want = await pg.evaluate(() => { const p = [0, 1].map(() => ({ x: 0, y: 0, grab: false, action: false, dash: false, max: false })), r = window.__ask(p, MAX.game, Math.min(0.1, Math.max(0.001, MAX.game.t - (window.__t || 0)))) || p; window.__t = MAX.game.t; return r[0]; });
    const on = new Set(); if (want.x > 0.4) on.add('KeyD'); if (want.x < -0.4) on.add('KeyA'); if (want.y > 0.4) on.add('KeyS'); if (want.y < -0.4) on.add('KeyW'); if (want.grab) on.add('Space'); if (want.action) on.add('KeyE');
    for (const k of [...down]) if (!on.has(k)) { await pg.keyboard.up(k); down.delete(k); } for (const k of on) if (!down.has(k)) { await pg.keyboard.down(k); down.add(k); }
  }
  if (!s.play && down.size) { for (const k of down) await pg.keyboard.up(k); down.clear(); }
  if (!s.play) await pg.waitForTimeout(60);
}
await b.close(); console.log(`${shot} pictures, ${scenes} scenes`); process.exit(bad ? 1 : 0);
