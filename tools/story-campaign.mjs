// Plays the whole campaign from a fresh save and checks the story: every scene in story.js once, in order, never two without a break, none after a loss.
// Menus and scenes are driven with real key presses. Shifts are played by the bot at high speed, and every shift is also lost once on purpose first.
// usage: node tools/story-campaign.mjs [--shot dir] [--route seconds|oneplate|late|lukewarm|mums|royale|honk|branches] [--difficulty cook|story]   about 4 minutes
// --difficulty story (MAX-144): the whole campaign on STORY, where a shift ends after 3 dishes; prints the bot's seconds of shift play.
// --route (MAX-123): MAX.story.autopick follows that ending's route from tools/story-paths.mjs (everything else option 1), and the ending must play.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
import { ROUTES, ROUTE_END } from './story-paths.mjs';
import { playMini, playShowdown, playConcert } from './minis-player.mjs';
const di = process.argv.indexOf('--difficulty'), DIFF = di < 0 ? 'cook' : process.argv[di + 1], ri = process.argv.indexOf('--route'), route = ri < 0 ? 'seconds' : process.argv[ri + 1]; if (!ROUTES[route]) throw new Error('no route ' + route + '; one of ' + Object.keys(ROUTES));
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers'; process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js'), pw = req('playwright-core'), i = process.argv.indexOf('--shot'), dir = i < 0 ? null : process.argv[i + 1]; if (dir) fs.mkdirSync(dir, { recursive: true });
// the map is PAPER TOWN, which needs WebGL (MAX-189): WebKit has it in our containers; --engine chromium on a desktop with a GPU
const ei = process.argv.indexOf('--engine'), ENGINE = ei < 0 ? 'webkit' : process.argv[ei + 1];
const b = ENGINE === 'chromium' ? await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }) : await pw[ENGINE].launch(), pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); }, snap = (n) => dir && pg.screenshot({ path: path.join(dir, n + '.png') });
pg.on('pageerror', (e) => fail('page error: ' + e.message)); pg.on('console', (m) => m.type() === 'error' && fail('console error: ' + m.text()));
await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0'); await pg.waitForFunction(() => MAX.ui.screen === 'title'); await pg.waitForTimeout(900);
await pg.evaluate((d) => { MAX.save.set('difficulty', d); window.log = []; // on CHILL a shift cannot be lost; on STORY it is lost by ending it before its 3 dishes
  MAX.on('scene_start', (d) => log.push(d.key)); MAX.story.autopick = (node) => (window.ROUTE[node.choice] || node.options[0].id); MAX.on('scene_end', () => log.push('|')); const show = MAX.ui.show; MAX.ui.show = (n, d) => { log.push('@' + (n || 'shift')); show(n, d); }; }, DIFF);
const press = async (k) => { await pg.keyboard.press(k); await pg.waitForTimeout(60); }, until = (fn, a, ms = 20000) => pg.waitForFunction(fn, a, { timeout: ms, polling: 40 });
// MAX-154: the campaign takes the second card, unless it is one the bot cannot drive. With Roller Skates (faster, less grip) the bot
// steers without any sense of momentum and keeps sliding past stations on the Orbital Bistro's floaty floor: 5-1 COOK cleared 12/20 with
// them, 20/20 without, and the campaign keeps its upgrades through every retry. A player brakes early; the bot does not (MAX-156).
// MAX-064 made Roller Skates hold their line and stop like plain shoes: 5-1 COOK expert clears 20/20 with them, so the campaign drafts
// them again. The list stays for the next upgrade the bot cannot drive.
await pg.evaluate(() => { window.NO_DRAFT = []; });
let swoons = 0, hearts = 0, played = 0; const minis = [], duels = []; // duels: the ONE MORE SECOND finishing moves and rematches (MAX-132), played with the space bar // presses on a friend's word screen: LISTEN, then the gift
/** Reads whatever scenes are on until something else is on the screen. A friend's word on the way (MAX-082) is answered with LISTEN. */
async function read(target, shot) { let n = 0; for (let t = 0; t < 900; t++) { const s = await pg.evaluate(() => ({ on: MAX.vn.active, line: MAX.vn.line, screen: MAX.ui.screen, wipe: MAX.ui.kit.wiping(), mode: MAX.game.mode, duel: !!(MAX.modes.running && MAX.modes.running.g && MAX.modes.running.g.boss) }));
    if (s.duel) { const g = await pg.evaluate(() => [MAX.modes.running.g.boss.who, MAX.modes.running.g.rival]), r = await playShowdown(pg, { snap: (n) => shot && snap(shot + '-showdown-' + n) }); duels.push(g[0] + (g[1] ? ' rematch ' : ' ') + r.score); continue; } if (!s.on && !s.wipe && (s.screen || 'shift') === target) return; if (!s.on && !s.wipe && s.screen === 'word') { await pg.waitForTimeout(900); hearts++; await press('Enter'); await pg.waitForTimeout(400); continue; } if (!s.on && !s.wipe && s.screen === 'swoon') { await pg.waitForTimeout(900); swoons++; await press('Enter'); await pg.waitForTimeout(400); continue; } /* FULL HEART (MAX-177): LISTEN, later CONTINUE */ if (s.on && !s.wipe) { if (s.line.goal) { await pg.waitForTimeout(1300); if (shot) await snap(shot + '-goal-' + n++); } await press('Space'); } await pg.waitForTimeout(60); } throw new Error('never reached ' + target); }
const shift = async () => { await until(() => MAX.ui.cardWaits || (!MAX.ui.screen && !MAX.ui.kit.wiping() && MAX.game.mode === 'play' && !MAX.game.frozen && MAX.ui.countdown <= 0)); if (await pg.evaluate(() => MAX.ui.cardWaits)) { await until(() => !MAX.ui.cardWaits || MAX.ui.cardT > 1.2); await press('Space'); } await until(() => !MAX.ui.screen && MAX.game.mode === 'play' && !MAX.game.frozen && MAX.ui.countdown <= 0); }; // the shift card waits for a press (MAX-119)
/** The bot cooks, as fast as the simulation goes. It gives its result to the normal game flow. */
const cook = () => pg.evaluate(() => { const g = MAX.game; MAX.bot.start('expert'); MAX.bot.active = false; for (let n = 0; n < 60 * 600 && g.mode === 'play'; n++) MAX.update(1 / 60); MAX.input.override = null; return { over: g.over, score: g.score, hp: g.boss && g.boss.hp, t: g.t }; });

await pg.evaluate((r) => { window.ROUTE = r; }, ROUTES[route]); await press('Enter'); await read('shift', 'intro'); let redo = 0;
/** THE FINALE (MAX-179): after the last ending comes the party, the credits (unskippable the first time: SPACE hurries them) and THE END,
 *  then the title, or the map when the reunion concert waits there. Never the upgrade draft, never a silent map. */
let finaleSaid = '';
async function finale() {
  await pg.waitForTimeout(1500); await snap('party'); const id = await pg.evaluate(() => MAX.ui.data.id); await press('Space');
  await until(() => MAX.ui.screen === 'credits' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(1500); await snap('credits');
  if (await pg.evaluate(() => !MAX.finale.rolling.first)) fail('the first credits could be skipped');
  await press('Escape'); await pg.waitForTimeout(300); if (await pg.evaluate(() => MAX.ui.screen) !== 'credits') fail('ESC skipped the first credits');
  const t0 = Date.now(); for (let i = 0; i < 400 && (await pg.evaluate(() => MAX.ui.screen)) === 'credits'; i++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(250); }
  await until(() => MAX.ui.screen === 'theend' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(1600); await snap('theend');
  await press('Enter'); await until(() => (MAX.ui.screen === 'title' || MAX.ui.screen === 'map') && !MAX.ui.kit.wiping()); const home = await pg.evaluate(() => MAX.ui.screen);
  const due = await pg.evaluate(() => MAX.concert && MAX.concert.due()); if ((home === 'map') !== !!due) fail('after THE END: ' + home + (due ? ', with the concert waiting' : ''));
  if (home === 'title') { await pg.evaluate(() => MAX.ui.go('map')); await until(() => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping()); } // the rest of this tool starts on the map
  finaleSaid = `party ${id}, credits ${Math.round((Date.now() - t0) / 1000)} s hurried, then ${home}`;
}
for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) {
  const at = `${w + 1}-${s + 1}`, was = await pg.evaluate(() => [MAX.game.world, MAX.game.shift]); if (was[0] !== w || was[1] !== s) fail(`expected shift ${at}, got ${was}`);
  await shift(); let n = await pg.evaluate(() => log.filter((k) => /^[^@|]/.test(k)).length);
  await pg.evaluate(() => { MAX.game.score = 0; MAX.sim.endShift(); }); await until(() => MAX.ui.screen === 'results'); await pg.waitForTimeout(200); await press('Enter'); await pg.waitForTimeout(900); // lost on purpose: the first Enter ends the count, RETRY follows
  for (let k = 0; k < 8 && (await pg.evaluate(() => MAX.ui.screen === 'results' || MAX.ui.kit.wiping())); k++) { if (await pg.evaluate(() => MAX.ui.screen === 'results' && !MAX.ui.kit.wiping())) await press('Enter'); await pg.waitForTimeout(900); } // RETRY (WebKit is slower: the count may still be running)
  try { await until(() => !MAX.ui.screen); } catch (e) { throw new Error('no retry after losing ' + at + ': ' + JSON.stringify(await pg.evaluate(() => ({ screen: MAX.ui.screen, data: Object.keys(MAX.ui.data || {}), vn: MAX.vn.active, mode: MAX.game.mode })))); } if ((await pg.evaluate(() => log.filter((k) => /^[^@|]/.test(k)).length)) !== n) fail('a scene played after losing ' + at);
  for (let go = 0; ; go++) {
    await shift(); const r = await cook(); await until(() => MAX.ui.screen === 'results' || MAX.vn.active); await read('results', 'down-' + at); const stars = await pg.evaluate(() => MAX.ui.data.starsN); played += r.t; if (stars > 0) { console.log(`${at}: ${stars} stars, ${Math.round(r.score)}, ${Math.round(r.t)} s`); break; }
    console.log(`${at}: try ${go + 1} without a star, ${Math.round(r.score)}${r.hp != null ? ', boss at ' + Math.round(r.hp * 100) + '%' : ''}`); // MAX-154: say which shifts needed retries
    redo++; if (go > 6) throw new Error('the bot cannot clear ' + at); await pg.waitForTimeout(4000); await press('Enter'); await pg.waitForTimeout(700);
  }
  if (at === '5-3') { const help = await pg.evaluate(() => (MAX.game.upgrades || []).includes('help-nightshift')), want = ROUTES[route].sign === 'crew'; if (help !== want) fail(`5-3: the Night Shift ${help ? 'came' : 'did not come'} on route ${route}`); } // MAX-175
  if (at === '5-3') { await pg.waitForTimeout(4000); await press('Enter'); await pg.waitForTimeout(300); await read('party', 'post-' + at); await finale(); continue; } // MAX-179: the ending's party, the credits, THE END
  await pg.waitForTimeout(4000); await press('Enter'); await pg.waitForTimeout(300); await read('draft', 'post-' + at); await pg.waitForTimeout(1500); await press('Digit' + (await pg.evaluate(() => { const c = (MAX.ui.data.cards || []).map((u) => u.id), i = [1, 0, 2].find((k) => c[k] && !NO_DRAFT.includes(c[k])); return (i == null ? 1 : i) + 1; }))); for (let t = 0; t < 600 && !(await pg.evaluate(() => (MAX.ui.screen === 'map' || (!MAX.ui.screen && MAX.game.mode === 'play')) && !MAX.ui.kit.wiping() && !MAX.vn.active)); t++) { if (await pg.evaluate(() => MAX.vn.active && !MAX.ui.kit.wiping())) await press('Space'); await pg.waitForTimeout(80); } // the next shift's scene may come first (the Regulars, MAX-082)
  const onMap = await pg.evaluate(() => MAX.ui.screen === 'map'); // MAX-120: straight on to the next shift, except where the map has something (the dare, the end) const onMap = await pg.evaluate(() => MAX.ui.screen === 'map'); // MAX-120: straight on to the next shift, except where the map has something (the dare, the end)
  if (onMap) { await pg.waitForTimeout(700); await snap('map-' + at);
  if (at === '1-2') { await until(() => MAX.overworld.crowd.some((q) => q.id === 'dare') && !MAX.ui.kit.wiping()); await pg.waitForTimeout(400); await press('Enter'); await until(() => MAX.ui.screen === 'townmap' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(300); await press('Enter'); /* she is heard out on the way to the next shift (MAX-181) */ await until(() => MAX.ui.screen === 'dare'); await pg.waitForTimeout(2000); await snap('dare'); await press('Enter'); await until(() => MAX.modes.running); await pg.waitForTimeout(500); await press('Escape'); await until(() => MAX.ui.screen === 'dare' && MAX.ui.data.say === 'later' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(700); await press('Enter'); await until(() => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(1500); if ((await pg.evaluate(() => MAX.ui.screen)) !== 'map') fail('she dared twice'); } // Encora's one dare, accepted and left early
  const mini = { '2-1': 'doris', '4-3': 'mangia' }[at]; if (mini) { const r = await playMini(pg, mini, { snap: (n) => snap('mini-' + n) }); minis.push(mini + ' ' + r.score + ' (' + r.rank + ')'); await pg.waitForTimeout(1500); if ((await pg.evaluate(() => MAX.ui.screen)) !== 'map') fail(mini + ' was asked twice'); } // the mini-games (MAX-125), played with real keys
  if (w * 3 + s < 14) { await press('Enter'); await pg.waitForTimeout(700); if (await pg.evaluate(() => MAX.ui.screen === 'townmap')) { await press('Enter'); await pg.waitForTimeout(700); } await read('shift'); } // in PAPER TOWN, ENTER off a plate opens the town map with the next shift picked; ENTER cooks it (MAX-181)
  }
}
// THE ENCORE (MAX-071): with the five Courses met (each let in at her knock), the map after the ending plays concert-pre, the concert and concert-post; real keys
let encore = 'not due (the five Courses were not all met)';
if (await pg.evaluate(() => MAX.PANTHEON.friends.every((w) => MAX.save.get('story').met[w]))) {
  await until(() => (MAX.vn.active && !MAX.ui.kit.wiping()) || MAX.modes.running, null, 15000); for (let n = 0; n < 60 && !(await pg.evaluate(() => MAX.modes.running)); n++) { await press('Space'); await pg.waitForTimeout(200); }
  const r = await playConcert(pg, { snap: (n) => snap('encore-' + n), shots: [40] }); await until(() => MAX.vn.active && !MAX.ui.kit.wiping(), null, 10000);
  for (let n = 0; n < 60 && (await pg.evaluate(() => MAX.vn.active)); n++) { await press('Space'); await pg.waitForTimeout(200); } await until(() => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping());
  if (!(await pg.evaluate(() => MAX.save.get('story').seen['concert-post']))) fail('the encore did not finish'); encore = r.rank + ', ' + r.score + ' points';
}
// endless: its scene comes the first time it is opened after the ending, and only then
for (let k = 0; k < 2; k++) { await pg.evaluate(() => MAX.ui.go('endless')); await pg.waitForTimeout(1600); await read('endless', 'endless'); await pg.waitForTimeout(900); }
const { log, order, left, ended } = await pg.evaluate(() => { const S = MAX.STORY, P = MAX.plot, st = MAX.story.road(), e = P.ending(st), end = S.order.indexOf('4-2-post');
  const order = S.order.filter((k, i) => i <= end).map((k) => P.resolve(k, st)).concat(e.scenes.slice(1).map((k) => P.resolve(k, st)), P.stingers(st).map((x) => x.scene), ['endless']);
  return { log, order, left: order.filter((k) => !MAX.save.get('story').seen[k]), ended: Object.keys(MAX.save.get('story').endings) }; }), got = log.filter((k) => /^[^@|]/.test(k) && order.includes(k)); // heart scenes (MAX-082) are not campaign scenes
const wantEnd = route === 'honk' ? ['seconds', 'honk'] : [ROUTE_END[route] || route]; if (wantEnd.some((id) => !ended.includes(id))) fail(`route ${route}: endings recorded ${ended}, wanted ${wantEnd}`);
if (got.join() !== order.join()) fail('order\n  got    ' + got.join(' ') + '\n  wanted ' + order.join(' ')); if (left.length) fail('never seen: ' + left);
const flow = log.filter((k) => k !== '|' && k !== '@scene'); // MAX-120 (replaces 'never two scenes in a row'): between shifts the story comes in one block after the results and before the draft.
let mark = null; flow.forEach((k, j) => { if (k[0] === '@') { mark = k; return; } if (mark === '@shift') fail('a scene interrupted a shift or came before its results: ' + k); if (mark === '@draft') fail('a scene after the upgrade draft: ' + k); });
if (!finaleSaid) fail('the finale never played'); await pg.evaluate(() => MAX.ui.go('story')); await pg.waitForTimeout(1500); await snap('story-full'); if (minis.length !== 2) fail('mini-games played: ' + minis); if (duels.filter((d) => !/rematch/.test(d)).length !== 5) fail('finishing moves played: ' + duels); await b.close(); console.log(`${DIFF}: the bot played ${Math.round(played)} s of shifts (${(played / 60).toFixed(1)} min), lost-on-purpose tries not counted`); console.log(bad ? `${bad} problems` : `story campaign OK, route ${route}, endings ${ended}: ${got.length} scenes, each once and in order, ${redo} extra tries by the bot, ${hearts} presses on a friend's word, ${swoons} full-heart offers, mini-games ${minis.join(', ')}, showdowns ${duels.join(', ')}, finale: ${finaleSaid}, encore: ${encore}`); process.exit(bad ? 1 : 0);
