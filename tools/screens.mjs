// Screenshot every menu screen. usage: node tools/screens.mjs <outDir> [--w 1600 --h 900] [--only title,map] [--wide 1.2] (--wide imitates a Mac's wider Arial Black)
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { pathToFileURL, fileURLToPath } from 'url';
import { wideFont } from './wide-font.mjs';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const [out, ...r] = process.argv.slice(2), opt = (k, d) => { const i = r.indexOf('--' + k); return i < 0 ? d : r[i + 1]; }, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), w = +opt('w', 1600), h = +opt('h', 900);
fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: w, height: h } });
const bad = new Set(); pg.on('console', (m) => m.type() === 'error' && bad.add('CONSOLE ' + m.text().slice(0, 300))); pg.on('pageerror', (e) => bad.add('PAGE ' + (e.stack || '').slice(0, 400)));
await wideFont(pg, +opt('wide', 1)); await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(600);
const SEED = `(()=>{const S=MAX.save;MAX.noSave=true;S.set('stars',{'0-0':3,'0-1':2,'0-2':1,'1-0':2});S.set('best',{'0-0':1840});const c={},f={};for(const id of ['smash','cheesefries','lucy','hotchicken','onigiri','soba','dragonramen','skyscraper'])c[id]=3;f.lucy=1;f.dragonramen=1;S.set('cook',c);S.set('facts',f);S.set('run',{upgrades:['pyro','backdraft','zen','zen','cannon'],cleared:{}});S.set('endless',[{name:'MAX',score:12840,wave:9,players:1},{name:'ZOE',score:9120,wave:7,players:2},{name:'CHF',score:4410,wave:4,players:1}]);})()`;
const st = `{served:14,bestCombo:9,dish_max:5,dish_perfect:6,lost:1,burnt:2,tricks:3,crits:21}`;
const LIST = {
  title: ["MAX.ui.show('title')"], players: ["MAX.ui.show('players',{next:'map'})"], map: ["MAX.ui.show('map')"], howto: ["MAX.ui.show('howto')"], cookbook: ["MAX.ui.show('cookbook',{sel:'dragonramen'})"], settings: ["MAX.ui.show('settings')"], endless: ["MAX.ui.show('endless')"],
  draftflip: ["MAX.ui.show('draft')", 430], draft: ["MAX.ui.show('draft',{cards:['meteor','slowlow','propane'].map(i=>MAX.UPGRADES[i]),n:3})", 1500],
  results3: [`MAX.ui.show('results',{score:2460,starsN:3,stats:${st},goals:[800,1500,2300],world:0,shift:0,newBest:true,draft:true,head:MAX.FLAVOR.newspaper[2],rankName:'Commander Crunch'})`, 5000], results0: [`MAX.ui.show('results',{score:310,starsN:0,stats:${st},goals:[800,1500,2300],world:2,shift:1,head:'TOAST RESIGNS, CITES IMPOSSIBLE STANDARDS',rankName:'Potato Intern'})`, 5000], bosslost: [`MAX.ui.show('results',{score:1310,starsN:0,boss:true,mercy:20,stats:${st},goals:[800,1500,2300],world:0,shift:2,head:'TOAST RESIGNS, CITES IMPOSSIBLE STANDARDS',rankName:'Potato Intern'})`, 5000],
  results1: [`MAX.ui.show('results',{score:1010,starsN:1,stats:${st},goals:[800,1500,2300],world:3,shift:1,head:'LOCAL KITCHEN SOMEHOW STILL STANDING AFTER GRAVY INCIDENT',rankName:'Sauce Boss'})`, 5000], results2: [`MAX.ui.show('results',{score:11790,starsN:2,boss:true,stats:${st},goals:[8000,10500,12300],world:4,shift:2,newBest:true,draft:true,head:MAX.FLAVOR.newspaper[5],rankName:'Commander Crunch'})`, 5000], crown: [`MAX.ui.show('results',{score:22460,starsN:3,crown:true,stats:${st},goals:[8000,15000,22300],world:1,shift:0,newBest:true,head:MAX.FLAVOR.newspaper[1],rankName:'Commander Crunch'})`, 5000],
  endlessover: [`MAX.ui.show('results',{endless:true,score:10480,wave:8,rank:1,stats:${st},world:1,name:['M','A','X'],slot:0})`, 2500],
};
const only = opt('only'); await pg.evaluate(SEED);
for (const k in LIST) { if (only && !only.split(',').includes(k)) continue; await pg.evaluate('void ' + LIST[k][0]); await pg.waitForTimeout(LIST[k][1] || 1300); await pg.screenshot({ path: path.join(out, k + '.png') }); }
for (const e of bad) console.log(e); console.log('done'); await b.close();
