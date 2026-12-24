// Bot plays to chosen moments and screenshots them. usage: node tools/playshot.mjs <outDir> [--w 1600 --h 900] [--only boss1,arrows] [--wide 1.2]
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL, fileURLToPath } from 'url';
import { wideFont } from './wide-font.mjs';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const [out, ...r] = process.argv.slice(2), opt = (k, d) => { const i = r.indexOf('--' + k); return i < 0 ? d : r[i + 1]; }, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: +opt('w', 1600), height: +opt('h', 900) } });
const bad = new Set(); pg.on('console', (m) => m.type() === 'error' && bad.add('CONSOLE ' + m.text().slice(0, 300))); pg.on('pageerror', (e) => bad.add('PAGE ' + (e.stack || '').slice(0, 400)));
await wideFont(pg, +opt('wide', 1)); await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(500);
// shot: [name, startShift opts, predicate on g, frames to run on after it is true, setup code]
const S = [
  ['intro', { world: 0, shift: 0 }, 'true', 70], ['ready', { world: 0, shift: 0 }, 'true', 110], ['tutorial', { world: 0, shift: 0 }, 'g.t>3', 5], ['serve', { world: 0, shift: 1 }, 'g.stats.served>=3', 9], ['combo', { world: 1, shift: 1 }, 'g.streak>=5', 14],
  ['maxmode', { world: 3, shift: 1, players: 2 }, 'g.maxT>0', 50], ['fire', { world: 4, shift: 1 }, 'g.stations.filter(s=>s.fire>0).length>0', 20], ['bossintro', { world: 1, shift: 2 }, 'true', 70], ['boss', { world: 0, shift: 2 }, 'g.boss&&g.boss.hp<0.7', 12], ['boss5', { world: 4, shift: 2, players: 2 }, 'g.hazards.length>0&&g.t>20', 40],
  ['boss2', { world: 1, shift: 2 }, 'g.boss&&g.hazards.length>0&&g.t>10', 30], ['boss3', { world: 2, shift: 2 }, 'g.boss&&g.t>24', 30,'MAX.emit("boss_attack",{x:800,y:600})'], ['boss4', { world: 3, shift: 2, players: 2 }, 'g.boss&&g.t>14', 30,'MAX.emit("boss_attack",{x:800,y:600})'], ['taco', { world: 1, shift: 0 }, 'g.t>30', 34, 'MAX.game.tacoTime=8;MAX.emit("taco_catch",{x:700,y:500})'], ['arrows', { world: 1, shift: 1, players: 2, difficulty: 'chill' }, 'g.t>9', 6, 'MAX.bot.active=false;MAX.input.override=(p)=>p'],
  // Boss HUD at its busiest: every boss mid-taunt with its longest line; raised arms and crowded tickets on the odd ones.
  ...[0, 1, 2, 3, 4].flatMap((w) => [1, 2].map((p) => ['taunt' + (w + 1) + 'p' + p, { world: w, shift: 2, players: p }, 'g.t>' + (12 + p * 9), 24, 'const b=MAX.FLAVOR.bosses[MAX.game.worldId],T=b.taunts;b.taunts=[T.slice().sort((x,y)=>y.length-x.length)[0]];MAX.game.boss.attack=1;MAX.emit("boss_attack",{x:800,y:600});b.taunts=T'])),
  // Arrows with the bot hands off, at moments that point at different things.
  ...[['arrowcrate', 1, 'g.t>1', 0, 0], ['arrowpass', 1, 'g.chefs[0].item&&g.chefs[0].item.dish', 0, 1], ['arrowchop', 1, 'g.chefs[0].chopping', 0, 1], ['arrowsame', 2, 'g.t>9', 1, 1], ['arrow2pass', 2, 'g.chefs.some(h=>h.item&&h.item.dish)', 2, 1], ['arrowboss', 1, 'g.chefs[0].item&&g.chefs[0].item.dish', 0, 2]].map(([n, p, q, w, sh]) => [n, { world: w, shift: sh, players: p, difficulty: 'chill' }, q, 4, 'MAX.input.override=(p)=>{for(const q of p){q.x=q.y=0;q.grab=q.action=q.dash=q.max=false}return p}']),
  // Help arrows on level 2, level 5 and a boss (MAX-090), at default settings, and the screens that show the difficulty (MAX-091).
  ...[['level2a', 0, 1, 1, 'g.t>45'], ['level2b', 0, 1, 1, 'g.stations.some(s=>s.item&&s.item.p>1.4)&&g.chefs[0].item'], ['level5a', 1, 1, 1, 'g.t>40'], ['level5b', 1, 1, 2, 'g.t>60'], ['bossa', 0, 2, 1, 'g.boss.hunger>0'], ['bossb', 1, 2, 1, 'g.hazards.length>0&&MAX.nextStep(0).verb=="run"']].map(([n, w, sh, p, q]) => [n, { world: w, shift: sh, players: p, difficulty: 'chill' }, q, 6, 'MAX.input.override=(p)=>{for(const q of p){q.x=q.y=0;q.grab=q.action=q.dash=q.max=false}return p}', 'novice']),
  ['tacofly', { world: 1, shift: 0 }, 'g.taco&&g.taco.t>1', 20], ['tacobar', { world: 2, shift: 1, players: 2 }, 'g.t>30', 150, 'MAX.game.tacoTime=8;MAX.emit("taco_catch",{x:700,y:500})'],
  ['endless', { world: 2, shift: 1, endless: true }, 'g.wave>=3', 30], ['dare', { world: 2, shift: 1 }, 'g.t>30', 5, 'for(const c of MAX.game.customers.slice(0,1))c.dare=true'], ['pause', { world: 0, shift: 1, upgrades: ['pyro', 'zen', 'zen', 'cannon', 'bigknife'] }, 'g.t>20', 5, 'MAX.pause()'],
];
for (const [name, o, pred, after, setup, skill] of S) {
  if (opt('only') && !opt('only').split(',').includes(name)) continue;
  const t = await pg.evaluate(([o, pred, after, setup, skill]) => {
    MAX.noSave = true; MAX.manual = true; MAX.fx.reset(); MAX.ui.show(null); MAX.save.get('learned'); MAX.startShift(Object.assign({ players: 1, seed: 4242 }, o)); MAX.bot.start(skill); MAX.bot.active = false; MAX.ui.cardGo = true; /* the shift card waits for a press since MAX-119: press at once (MAX-148) */ const g = MAX.game, ok = new Function('g', 'return ' + pred), tick = () => { const d = 1 / 60; MAX.fx.update(d); MAX.ui.update(d); MAX.update(d * MAX.fx.timeScale); };
    let n = 0; while (!ok(g) && n++ < 15000 && g.mode === 'play') tick(); if (setup) new Function(setup)(); for (let i = 0; i < after; i++) tick(); MAX.draw(); return g.t.toFixed(1) + (n >= 15000 || (g.mode !== 'play' && g.mode !== 'pause') ? ' NOT REACHED' : '');
  }, [o, pred, after, setup, skill]);
  await pg.screenshot({ path: path.join(out, name + '.png') }); console.log(name, t);
}
for (const e of bad) console.log(e); await b.close(); process.exit(bad.size ? 1 : 0);
