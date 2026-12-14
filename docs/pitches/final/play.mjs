// Plays whole duels in the built game from file://, in real time, with a real mouse, real keys and a fake pad. Build first. node docs/pitches/final/play.mjs [folder for pictures]
// The player watches her pupils (g.tell) and presses 0.4 s later; the loser presses at GOOD every time and starts with two nerve.
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const { chromium } = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js')('playwright-core'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), shots = process.argv[2];
async function play(name, input, opt) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.addInitScript(() => { window.__pad = { buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], connected: true, index: 0, id: 'fake', mapping: 'standard' }; window.__padOn = false; navigator.getGamepads = () => (window.__padOn ? [window.__pad] : []); });
  await p.goto(pathToFileURL(path.join(root, 'dist/max-cooking.html')).href); await p.waitForFunction('window.MAX && MAX.modes'); if (input === 'pad') await p.evaluate(() => { window.__padOn = true; });
  await p.evaluate((o) => { window.R = []; window.D = MAX.modes.oneMoreSecond.start({ seed: o.seed, nerve: o.nerve, done: (r) => R.push(r), leave: () => R.push('left') }); let last = 0; window.F = []; const f = (t) => { if (last) F.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }, opt);
  const press = async () => { if (input === 'mouse') await p.mouse.click(640, 670); else if (input === 'keys') await p.keyboard.press('Space'); else { await p.evaluate(() => { __pad.buttons[0].pressed = true; }); await p.waitForTimeout(80); await p.evaluate(() => { __pad.buttons[0].pressed = false; }); } };
  await p.waitForTimeout(600); if (input === 'mouse') { await p.mouse.click(640, 300); await p.mouse.move(640, 320); await p.mouse.down(); await p.mouse.move(820, 260, { steps: 8 }); if (shots) await p.screenshot({ path: `${shots}/${name}-pull.png` }); await p.mouse.up(); await p.waitForTimeout(500); }
  await press(); const t0 = Date.now(); let pulled = 0, seen = 0, n = 0;
  while (Date.now() - t0 < 280e3) {
    const s = await p.evaluate(() => ({ mode: D.g.mode, tell: D.g.tell, stage: D.g.stage, rounds: D.g.rounds, over: R.length, face: D.g.face })); if (s.over) break;
    if (shots && s.mode === 'result' && seen !== s.rounds) { seen = s.rounds; await p.waitForTimeout(500); await p.screenshot({ path: `${shots}/${name}-${++n}.png` }); }
    if (s.mode === 'cook' && pulled !== s.rounds && (opt.loser ? s.stage > 0 : s.tell > 0.6)) { pulled = s.rounds; if (!opt.loser) await p.waitForTimeout(400); await press(); } await p.waitForTimeout(40);
  }
  const first = await p.evaluate(() => [...R]); await p.waitForTimeout(2200); if (shots) await p.screenshot({ path: `${shots}/${name}-end.png` }); await press(); await p.waitForTimeout(1500); const again = await p.evaluate(() => [D.g.mode, D.g.rounds, D.g.nerve, D.g.sauce]); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  const out = await p.evaluate(() => { F.sort((a, b) => a - b); return { calls: R, canvases: document.querySelectorAll('canvas').length, title: MAX.game.mode, manual: !!MAX.manual, frames: F.length, frame50: F[F.length >> 1].toFixed(1), frame95: F[Math.floor(F.length * 0.95)].toFixed(1) }; }); await b.close(); console.log(name, JSON.stringify({ seconds: Math.round((Date.now() - t0) / 1000), first, again, ...out, errors }));
}
await Promise.all([play('mouse', 'mouse', { seed: 5 }), play('keys', 'keys', { seed: 12 }), play('pad', 'pad', { seed: 21 }), play('loser', 'keys', { seed: 8, nerve: 2, loser: true })]);
