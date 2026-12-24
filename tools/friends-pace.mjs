// The Regulars at bot pace (MAX-082): the QA bot plays the campaign in order, then Endless, for --shifts sittings, while the real
// friendship rules (MAX.bonds) count its plates on a pretend save. Prints when each heart scene opens. The bot is not changed or told anything.
// usage: node tools/friends-pace.mjs [--shifts 40] [--skill novice|average|expert] [--difficulty chill|cook|max] [--seed 1000] [--json]
// Player model: saves the seat for the friend (joined, not away) with the fewest hearts open, ties by file order; opens every heart the moment it is ready,
// and lets in every band member (MAX-133) the moment she knocks.
// A lost campaign shift is replayed (it still counts as a sitting). Endless: kitchens in turn, the run lasts until the bot loses or 15 minutes.
import { createRequire } from 'module'; import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const a = process.argv.slice(2), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d);
const o = { shifts: +opt('shifts', 40), skill: opt('skill', 'average'), difficulty: opt('difficulty', 'cook'), seed: +opt('seed', 1000) };
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: 320, height: 180 } });
let errors = 0; pg.on('pageerror', (e) => { errors++; console.log('PAGE ERROR', e.message); });
await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForTimeout(400);
const log = await pg.evaluate(async (o) => {
  MAX.manual = true; MAX.headless = true; MAX.noSave = true; MAX.ui.show(null);
  const E = MAX.bonds, B = MAX.BONDS, st = E.fresh(), cleared = new Set(), met = new Set(), ctx = { cleared: (k) => !k || cleared.has(k), met: (w) => met.has(w) }, out = [];
  const pickSeat = () => E.ids.filter((w) => E.joined(w, ctx) && !E.away(w, ctx)).sort((x, y) => (st.opened[x] || 0) - (st.opened[y] || 0))[0];
  let w = 0, s = 0, ew = 0, n = 0;
  while (n < o.shifts) {
    const campaign = w < 5, world = campaign ? w : ew % 5, shift = campaign ? s : 1;
    st.seat = pickSeat(); const seats = E.seats(st, ctx, E.menuOf(world, shift, !campaign)), ses = E.session(seats), before = Object.assign({}, st.pts);
    const perk = E.perk(st, ctx), plates = { all: 0, max: 0 };
    const offs = [MAX.on('serve', (d) => { if (!d.recipe) return; plates.all++; if (d.q === 'max') plates.max++; E.serve(st, ses, d.recipe, d.q); }), MAX.on('wave', (d) => E.wave(st, ses, d.n))];
    MAX.bot.start({ name: o.skill }); MAX.bot.stuck = 0;
    MAX.startShift({ world, shift, players: 1, difficulty: o.difficulty, endless: !campaign, seed: o.seed + n * 31, upgrades: perk ? [perk] : [] });
    const g = MAX.game; let t = 0, stars = 0; const off2 = MAX.on('shiftend', (d) => (stars = d.stars));
    while (g.mode === 'play' && t < (campaign ? 400 : 900)) { MAX.update(1 / 60); t += 1 / 60; }
    if (g.mode === 'play') { if (MAX.quitToTitle) MAX.quitToTitle(); } // Endless cap: the player closes up
    offs.forEach((f) => f()); off2(); E.end(st, ses);
    const key = world + '-' + shift; if (campaign && stars > 0) { cleared.add(key); if (++s > 2) { s = 0; w++; } } else if (!campaign) ew++;
    for (const who of E.due(ctx)) met.add(who);
    const opened = []; for (let more = true; more;) { more = false; for (const who of E.ready(st, ctx)) { E.open(st, who, ctx); opened.push(who + ' ' + st.opened[who]); more = true; } }
    const gain = {}; for (const who of seats) if (who) gain[who] = (st.pts[who] || 0) - (before[who] || 0);
    out.push({ n: ++n, where: campaign ? key : 'endless ' + world + ' wave ' + g.wave, stars, seats, gain, plates, perk, opened, total: Object.values(st.opened).reduce((x, y) => x + y, 0) });
  }
  MAX.bot.stop(); return out;
}, o);
const SCENES = await pg.evaluate(() => MAX.bonds.ids.length * MAX.BOND_RULES.need.length);
console.log(`Regulars pace: ${o.shifts} sittings, bot ${o.skill} on ${o.difficulty}, seeds from ${o.seed}. Hearts per heart need: ${await pg.evaluate(() => MAX.BOND_RULES.need.join('/'))}`);
let dry = 0, longest = 0; const per = [];
for (const r of log) {
  if (r.opened.length) dry = 0; else if (r.total < SCENES) longest = Math.max(longest, ++dry); // dry spells only count while scenes are left
  console.log(`${String(r.n).padStart(2)} ${r.where.padEnd(20)} stars ${r.stars} plates ${String(r.plates.all).padStart(2)} (max ${String(r.plates.max).padStart(2)}) ` + r.seats.map((w) => (w ? w + ' +' + r.gain[w] : '-')).join(', ').padEnd(46) + (r.perk ? ' perk ' + r.perk : '') + (r.opened.length ? '  OPENS ' + r.opened.join(', ') : ''));
  const g = r.seats.filter(Boolean).map((w) => r.gain[w]); per.push(...g);
}
const camp = log.filter((r) => !r.where.startsWith('endless')), atCamp = camp.length ? camp[camp.length - 1].total : 0, all = log.find((r) => r.total >= SCENES);
const cg = camp.flatMap((r) => r.seats.filter(Boolean).map((w) => r.gain[w]));
console.log(`\nscenes opened: ${log[log.length - 1].total} of ${SCENES} (${atCamp} by the end of the campaign part, ${camp.length} sittings)\nall ${SCENES} open after sitting: ${all ? all.n : 'not yet'}\naverage points per seated friend per campaign sitting: ${(cg.reduce((x, y) => x + y, 0) / Math.max(1, cg.length)).toFixed(1)}, per sitting overall: ${(per.reduce((x, y) => x + y, 0) / per.length).toFixed(1)}\nlongest run of sittings with no new scene: ${longest}`);
if (a.includes('--json')) console.log(JSON.stringify(log));
await b.close(); process.exit(errors ? 1 : 0);
