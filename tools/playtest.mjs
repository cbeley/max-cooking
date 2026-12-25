// Bot plays every shift headlessly at high speed; proof that the game is winnable.
// usage: node tools/playtest.mjs [--seed 1000 (first seed)] [--daily 14 --from 2027-01-01] [--calm (CHILL's ORDERS WAIT, MAX-038)] [--runs 3] [--players 1] [--draft] [--only 0-2] [--greed 1.42] [--endless] [--json]
//   --skill novice|average|expert   --difficulty chill|cook|max   --chefs 3,2 (who players 1 and 2 cook as; MAX-085)
//   --twists  deal TWIST! cards and the Tasteburst Judge, as the real game does (MAX-044)
//   --draft   carries upgrades from shift to shift the way a campaign does (otherwise none)
//   --no-momentum  the bot does not brake ahead on low-grip floors (as before MAX-156), for A/B
//   --upgrades skates,sneakers   every run starts with these upgrades (MAX-156: balance with speed upgrades)
import { createRequire } from 'module'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const a = process.argv.slice(2), has = (k) => a.includes('--' + k), opt = (k, d) => (has(k) ? a[a.indexOf('--' + k) + 1] : d), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = new Map();
const note = (s) => errs.set(s, (errs.get(s) || 0) + 1); pg.on('console', (m) => m.type() === 'error' && note(m.text().slice(0, 400))); pg.on('pageerror', (e) => note((e.stack || '' + e).slice(0, 400)));
await pg.goto(pathToFileURL(await ensureBuilt()).href); await pg.waitForTimeout(400);
const play = (o) => pg.evaluate((o) => { if (o.tw) o.twists = o.seed || true; // --twists: deal TWIST! cards and the judge as the real game does (MAX-044)
  MAX.manual = true; MAX.headless = true; MAX.noSave = true; MAX.ui.show(null); MAX.bot.start(o.skill); MAX.bot.stuck = 0;
  const burns = {}, off = [MAX.on('burnt', (d) => (burns[d.ing] = (burns[d.ing] || 0) + 1))]; MAX.startShift(o); const g = MAX.game; let sim = 0, last = 0, sig = '', locks = [], lost = [];
  let given = 0; off.push(MAX.on('shiftend', (d) => (given = d.stars))); // the stars the game really gives
  off.push(MAX.on('customer_lost', (d) => lost.push(d.recipe + '@' + Math.round(g.t))));
  while (g.mode === 'play' && sim < (o.cap || 400)) {
    MAX.update(1 / 60); sim += 1 / 60;
    // Soft-lock: orders are waiting but nothing in any hand, station or plate has changed for 25 s.
    if (Math.round(sim * 60) % 30 === 0) {
      const it = (i) => (i ? i.uid + ':' + (i.parts ? i.parts.length : i.state + (i.chop || 0).toFixed(1) + (i.p >= 1 ? Math.min(2, i.p).toFixed(1) : (i.p || 0).toFixed(1))) : '-'), s = g.chefs.map((c) => it(c.item)).join() + g.stations.map((q) => it(q.item) + (q.fire > 0 ? 'f' : '')).join('') + g.stats.served;
      if (s !== sig || !g.customers.some((c) => c.state === 'wait' || c.boss)) { sig = s; last = sim; } else if (sim - last > 25) { const c = g.chefs[0], p = MAX.sim.plan(c, 1.4); locks.push({ t: Math.round(g.t), at: [Math.round(c.x), Math.round(c.y)], plan: p && p.text, item: c.item && (c.item.ing || c.item.kind) }); last = sim; }
    }
  }
  off.forEach((f) => f()); let stars = 0; for (const s of g.stars) if (g.score >= s) stars++; const beaten = g.boss ? g.boss.hp <= 0 : null; if (g.mode !== 'play') stars = given; else if (g.boss) stars = 0;
  return { score: g.score, goals: g.stars, stars, hp: g.boss ? Math.max(0, g.boss.hp) : null, st: Object.assign({}, g.stats), t: Math.round(g.t), wave: g.wave, locks, lost, burns, stuck: MAX.bot.stuck, ended: g.mode !== 'play', seed: g.seed, name: g.level.name };
}, o);
const TW = has('twists'), runs = +opt('runs', 3), players = +opt('players', 1), only = opt('only', null), skill = Object.assign({ name: opt('skill', 'average') }, has('greed') ? { greed: +opt('greed') } : {}, has('no-momentum') ? { momentum: false } : {}), difficulty = opt('difficulty', 'cook'), chefs = opt('chefs', null) ? opt('chefs').split(',').map(Number) : undefined, rows = [], pad = (v, n) => String(v).padStart(n), avg = (l, f) => l.reduce((n, r) => n + f(r), 0) / l.length; let allLocks = 0; const tot = { n: 0, ok: 0, three: 0, b: 0, bw: 0 };
if (has('daily')) { // TODAY'S SPECIAL (MAX-048): --daily N plays N days from --from YYYY-MM-DD (default 2027-01-01), each set up as the game does
  const n = +opt('daily', 14), [y, m, d0] = opt('from', '2027-01-01').split('-').map(Number), days = [];
  console.log(`TODAY'S SPECIAL: ${n} days from ${y}-${m}-${d0}, skill ${skill.name}, difficulty ${difficulty}, players ${players}\nday         world specials                stars score   served lost burnt  time`);
  for (let i = 0; i < n; i++) {
    const day = await pg.evaluate(([y, m, d]) => MAX.daily.of(MAX.daily.key(new Date(y, m - 1, d))), [y, m, d0 + i]);
    const r = await play({ world: day.world, shift: day.shift, seed: day.seed, upgrades: day.specials, daily: day.key, players, difficulty, chefs, skill }); days.push(r); for (const k of r.locks) allLocks++;
    console.log(`${day.key}  ${day.world + 1}     ${pad(day.specials.join(','), 22)}  ${r.stars}     ${pad(r.score, 7)} ${pad(r.st.served, 6)} ${pad(r.st.lost || 0, 4)} ${pad(r.st.burnt || 0, 5)}  ${r.t}s${r.locks.length ? ' LOCKS ' + r.locks.length : ''}${r.ended ? '' : ' NEVER ENDED'}`);
  }
  console.log(`days with 1+ star: ${days.filter((r) => r.stars > 0).length}/${n}, 3 stars: ${days.filter((r) => r.stars === 3).length}/${n}; soft-locks: ${allLocks}`);
} else if (has('endless')) { for (let w = 0; w < 5; w++) for (let i = 0; i < runs; i++) { const r = await play({ world: w, shift: 1, players, endless: true, difficulty, seed: 1000 + i * 77, skill, cap: 900 }); console.log(`endless w${w + 1} seed ${1000 + i * 77}: wave ${r.wave}, score ${r.score}, ${r.t}s, served ${r.st.served}, locks ${r.locks.length}`); } }
else {
  const fixed = opt('upgrades', '') ? opt('upgrades').split(',') : [];  // --upgrades: the same few for every run
  console.log(`players ${players}, runs ${runs}, skill ${skill.name}${has('greed') ? ' greed ' + skill.greed : ''}, difficulty ${difficulty}, upgrades ${has('draft') ? 'drafted' : fixed.join(',') || 'none'}\nshift   score(avg)  goals               stars      served lost wrong burnt fires stuck LOCKS boss-hp`);
  const owned = Array.from({ length: runs }, () => []);
  for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) {
    if (only && only !== w + '-' + s) continue; const l = [];
    for (let i = 0; i < runs; i++) { const r = await play({ tw: TW, calm: has('calm'), world: w, shift: s, players, difficulty, chefs, seed: +opt('seed', 1000) + i * 77 + w * 10 + s, skill, upgrades: has('draft') ? owned[i] : fixed.slice() }); l.push(r); if (has('draft') && r.stars > 0) owned[i].push(await pg.evaluate(([o, sd]) => { const c = MAX.draftUpgrades(o, 3, MAX.art.rng(sd)); return c[0].id; }, [owned[i], w * 100 + s * 10 + i + 1])); }
    for (const q of l) if (q.hp == null) { tot.n++; tot.ok += q.stars > 0; tot.three += q.stars === 3; } else { tot.b++; tot.bw += q.stars > 0; }
    const locks = l.reduce((n, r) => n + r.locks.length, 0); allLocks += locks;
    console.log(`${w + 1}-${s + 1}  ${pad(Math.round(avg(l, (r) => r.score)), 9)}   ${pad(l[0].goals.join('/'), 18)}  ${pad(l.map((r) => r.stars).join(','), 9)}  ${pad(avg(l, (r) => r.st.served).toFixed(1), 6)} ${pad(avg(l, (r) => r.st.lost).toFixed(1), 4)} ${pad(avg(l, (r) => r.st.wrong).toFixed(1), 5)} ${pad(avg(l, (r) => r.st.burnt).toFixed(1), 5)} ${pad(avg(l, (r) => r.st.fires).toFixed(1), 5)} ${pad(avg(l, (r) => r.stuck).toFixed(1), 5)} ${pad(locks, 5)} ${l[0].hp == null ? '' : l.map((r) => r.hp.toFixed(2)).join(',')}`);
    for (const r of l) for (const k of r.locks) console.log('      LOCK seed', r.seed, JSON.stringify(k)); if (l.some((r) => !r.ended)) console.log('      SHIFT NEVER ENDED'); if (has('json')) console.log(JSON.stringify(l));
  }
  console.log('soft-locks: ' + allLocks + `\nnormal shifts with 1+ star: ${tot.ok}/${tot.n}, with 3 stars: ${tot.three}/${tot.n}; boss wins: ${tot.bw}/${tot.b}`);
}
for (const [e, n] of errs) console.log('ERROR x' + n, e); await b.close(); process.exit(errs.size || allLocks ? 1 : 0);
