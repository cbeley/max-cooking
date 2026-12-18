// Bot plays until each regular (MAX-042) and meme event (MAX-043) is at a telling moment, and screenshots it. usage: node tools/regulars-shots.mjs <outDir> [--only chad,cat]
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const [out, ...r] = process.argv.slice(2), opt = (k, d) => { const i = r.indexOf('--' + k); return i < 0 ? d : r[i + 1]; };
fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
const bad = new Set(); pg.on('console', (m) => m.type() === 'error' && bad.add('CONSOLE ' + m.text().slice(0, 300))); pg.on('pageerror', (e) => bad.add('PAGE ' + (e.stack || '').slice(0, 400)));
await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(500);
const W = (id, world, shift, pred, after = 4) => [id, { world, shift, regular: id }, pred, after];
const S = [
  W('pam', 0, 1, 'g.customers.some(c=>c.special==="pam"&&c.notes>=1)'), W('wendell', 0, 1, 'g.customers.some(c=>c.special==="wendell"&&c.state==="wait")', 40),
  W('rita', 0, 1, 'g.customers.some(c=>c.special==="rita"&&c.state==="eat")', 10), W('debate', 1, 1, 'g.customers.some(c=>c.special==="debate"&&c.state==="wait")', 30),
  W('fred', 2, 1, 'g.customers.some(c=>c.special==="fred"&&c.fires>0)', 20), W('chad', 1, 0, 'g.customers.some(c=>c.special==="chad"&&c.state==="wait"&&c.tip>1.5)', 1),
  W('blogger', 1, 0, 'g.customers.some(c=>c.special==="blogger"&&c.story>0&&c.story<3)', 1), W('annie', 1, 1, 'g.customers.some(c=>c.special==="annie"&&c.state==="wait"&&c.patience<0.8)', 1),
  W('gary', 2, 0, 'g.customers.some(c=>c.special==="gary"&&c.rep>=1&&c.state==="wait")', 20), W('inspector', 2, 1, 'g.customers.some(c=>c.special==="inspector"&&c.strikes>=1)', 2),
  W('purist', 3, 0, 'g.customers.some(c=>c.special==="purist"&&c.state==="wait")', 60), W('judge', 3, 1, 'g.stats.tasteburst>0', 12),
  ['momring', { world: 1, shift: 1 }, 'g.t>20&&(g.ev.callAt=Math.min(g.ev.callAt,g.t),g.call&&g.call.t>1.2)', 1], ['momtalk', { world: 1, shift: 1 }, 'g.t>20&&(g.ev.callAt=Math.min(g.ev.callAt,g.t),g.call&&g.call.t>0.5&&MAX.memeEvents.action(g,g.chefs[0]))', 30],
  ['breadhat', { world: 0, shift: 1 }, 'g.t>15&&(g.chefs[0].hat=g.chefs[0].hat||9.5)<9', 1], ['letcook', { world: 2, shift: 1 }, 'g.hush&&g.customers.some(c=>c.state==="wait")', 2],
  W('cat', 0, 1, 'g.cat&&g.cat.phase==="stare"&&g.cat.push>0.6', 1), ['catpush', { world: 0, shift: 1, regular: 'cat' }, 'g.cat&&g.cat.phase==="push"', 20],
];
for (const [name, o, pred, after] of S) {
  if (opt('only') && !opt('only').split(',').includes(name)) continue;
  const t = await pg.evaluate(([o, pred, after]) => {
    MAX.noSave = true; MAX.manual = true; MAX.fx.reset(); MAX.ui.show(null); MAX.startShift(Object.assign({ players: 1, seed: 4242, difficulty: 'cook' }, o)); MAX.bot.start('expert'); const g = MAX.game, ok = new Function('g', 'return ' + pred), tick = () => { const d = 1 / 60; MAX.fx.update(d); MAX.ui.update(d); MAX.update(d * MAX.fx.timeScale); };
    let n = 0; while (!ok(g) && n++ < 15000 && g.mode === 'play') tick(); for (let i = 0; i < after; i++) tick(); MAX.draw(); return g.t.toFixed(1) + (n >= 15000 || g.mode !== 'play' ? ' NOT REACHED' : '');
  }, [o, pred, after]);
  await pg.screenshot({ path: path.join(out, name + '.png') }); console.log(name, t);
}
for (const e of bad) console.log(e); await b.close(); process.exit(bad.size ? 1 : 0);
