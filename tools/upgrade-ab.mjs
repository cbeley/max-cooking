// A/B every upgrade against a same-seed baseline with the bot. usage: node tools/upgrade-ab.mjs [--seeds 12] [--seed0 5000] [--shifts 0-1,1-1,...] [--only id,id] [--copies 1]
import { createRequire } from 'module'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core'), a = process.argv.slice(2), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERROR', e.stack));
await pg.goto(pathToFileURL(await ensureBuilt()).href); await pg.waitForTimeout(400);
const shifts = opt('shifts', '0-1,0-2,1-1,1-2,2-1,2-2,3-1,3-2,4-0,4-2').split(',').map((s) => s.split('-').map(Number)), seeds = +opt('seeds', 12), seed0 = +opt('seed0', 5000), copies = +opt('copies', 1);
const run = (ups) => pg.evaluate(([ups, shifts, seeds, seed0]) => {
  MAX.manual = MAX.headless = MAX.noSave = true; MAX.ui.show(null); MAX.bot.start({ greed: 1.42 }); const out = [];
  for (const [w, s] of shifts) for (let i = 0; i < seeds; i++) { MAX.startShift({ world: w, shift: s, players: 1, seed: seed0 + i * 131, upgrades: ups }); const g = MAX.game; let t = 0; while (g.mode === 'play' && t++ < 24000) MAX.update(1 / 60); out.push({ score: g.score, hp: g.boss ? Math.max(0, g.boss.hp) : null, served: g.stats.served, burnt: g.stats.burnt }); }
  return out;
}, [ups, shifts, seeds, seed0]);
const base = await run([]), mean = (l) => l.reduce((x, y) => x + y, 0) / l.length, N = base.filter((r) => r.hp == null), B = base.filter((r) => r.hp != null); console.log(`baseline: normal score ${Math.round(mean(N.map((r) => r.score)))}, boss wins ${B.filter((r) => r.hp <= 0).length}/${B.length}, boss hp left ${mean(B.map((r) => r.hp)).toFixed(3)}\nupgrade        build     score%  (+-se)   bossHP diff (+-se)  wins  served burnt`);
const rows = [], ids = opt('only') ? opt('only').split(',') : await pg.evaluate(() => Object.keys(MAX.UPGRADES));
for (const id of ids) {
  const r = await run(Array(copies).fill(id)), ds = [], dh = [], bs = mean(N.map((x) => x.score)); let wins = 0; r.forEach((q, i) => { if (q.hp == null) ds.push((q.score - base[i].score) / bs); else { dh.push(q.hp - base[i].hp); wins += q.hp <= 0; } });
  const se = (l) => Math.sqrt(mean(l.map((v) => (v - mean(l)) ** 2)) / l.length); rows.push({ id, tag: await pg.evaluate((i) => MAX.UPGRADES[i].tag, id), s: mean(ds) * 100, ss: se(ds) * 100, h: mean(dh), hs: se(dh), wins, sv: mean(r.map((q) => q.served)) - mean(base.map((q) => q.served)), bu: mean(r.map((q) => q.burnt)) - mean(base.map((q) => q.burnt)) });
}
for (const r of rows.sort((x, y) => y.s - x.s)) console.log(r.id.padEnd(14) + r.tag.padEnd(9) + r.s.toFixed(1).padStart(7) + ('  ' + r.ss.toFixed(1)).padStart(7) + r.h.toFixed(3).padStart(13) + ('  ' + r.hs.toFixed(3)).padStart(9) + String(r.wins).padStart(6) + r.sv.toFixed(2).padStart(8) + r.bu.toFixed(2).padStart(7));
await b.close();
