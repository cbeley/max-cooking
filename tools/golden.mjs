// Golden comparison: does the game still behave exactly as it did? The proof that moving code around changed nothing (docs/ARCHITECTURE.md).
//   node tools/golden.mjs                        quick, no browser: 6 recorded shifts against tests/golden/golden.json (`npm test` does this too)
//   node tools/golden.mjs --quick --against REF  the same plus a handful of pictures, compared with the game at git commit REF. For every commit
//   node tools/golden.mjs --full --against REF   40 whole shifts (tests/golden/full.json: every kitchen with 1 and 2 players, three difficulties, endless,
//                                                upgrades), every picture, every drawing and all the music. For every step and merge
//   node tools/golden.mjs --full                 the 40 shifts only, no browser
//   node tools/golden.mjs --update               record both files again. ONLY when rules, numbers or kitchens changed on purpose;
//                                                say so in the commit. Never while code is being moved
// For the move, REF is the commit before step 1. Nothing is stored: both versions are drawn in the same browser on this machine.
// Exit code 1 on any difference. Differing pictures are saved so you can look at them.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lists, record, replay } from '../tests/helpers/trace.mjs';
import { ensureBuilt } from './build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  args = process.argv.slice(2),
  has = (f) => args.includes('--' + f),
  against = has('against') ? args[args.indexOf('--against') + 1] : null;
const QUICK = path.join(root, 'tests/golden/golden.json'),
  FULL = path.join(root, 'tests/golden/full.json'),
  started = Date.now();
if (has('against') && (!against || against.startsWith('--'))) {
  console.error('--against needs a git commit, for example --against main');
  process.exit(2);
}

const RUNS = [
  { name: 'diner, one player', seconds: 140, shift: { world: 0, shift: 1, players: 1, seed: 101, difficulty: 'cook' } },
  {
    name: 'neon, two players, chill',
    seconds: 75,
    shift: { world: 1, shift: 1, players: 2, seed: 202, difficulty: 'chill' },
  },
  { name: 'inferno boss, one player', seconds: 90, shift: { world: 2, shift: 2, players: 1, seed: 303, difficulty: 'cook' } },
  {
    name: 'volcano, two players, MAX',
    seconds: 140,
    shift: { world: 3, shift: 1, players: 2, seed: 404, difficulty: 'max' },
  },
  {
    name: 'orbit boss, two players, with upgrades',
    seconds: 90,
    shift: {
      world: 4,
      shift: 2,
      players: 2,
      seed: 505,
      difficulty: 'cook',
      bossLosses: 1,
      upgrades: ['cannon', 'stickyhands', 'meteor', 'overdrive', 'robochop'],
    },
  },
  {
    name: 'endless, one player, with upgrades',
    seconds: 150,
    shift: {
      world: 0,
      shift: 0,
      players: 1,
      seed: 606,
      difficulty: 'cook',
      endless: true,
      upgrades: ['skyhigh', 'insurance', 'charcoal', 'backdraft', 'preheat'],
    },
  },
];
/** Every kitchen twice, then endless in every world twice. Difficulties and upgrades take turns. */
function fullShifts() {
  const out = [],
    level = ['cook', 'chill', 'max'],
    builds = [
      [],
      ['zen', 'hothands', 'goodvibes'],
      ['pyro', 'asbestos', 'propane', 'widemax'],
      ['rocket', 'bigknife', 'knifeshow', 'triple'],
      ['inflation', 'overtime', 'influencer', 'tipjar', 'heavyfood'],
    ];
  let n = 0;
  for (const players of [1, 2])
    for (let world = 0; world < 5; world++)
      for (let shift = 0; shift < 4; shift++, n++)
        out.push({
          world,
          shift: shift % 3,
          endless: shift === 3,
          players,
          seed: 1000 + n,
          difficulty: level[n % 3],
          upgrades: builds[n % 5],
        });
  return out;
}
const title = (s) =>
    `${s.world + 1}-${s.endless ? 'endless' : s.shift + 1}, ${s.players}P, ${s.difficulty}${s.upgrades.length ? ', ' + s.upgrades.join('+') : ''}`,
  playFull = (shift) => replay(shift, 'player', { seconds: shift.endless ? 120 : 400 });

if (has('update')) {
  const runs = RUNS.map(({ name, seconds, shift }) => {
    const inputs = record(shift, seconds),
      result = replay(shift, inputs);
    console.log(`${name}: score ${result.score}, ${result.stats.served} served, ${result.mode}`);
    return { name, shift, inputs, result };
  });
  fs.writeFileSync(QUICK, JSON.stringify({ lists: lists(), runs }, null, 1) + '\n');
  fs.writeFileSync(
    FULL,
    '[\n' +
      fullShifts()
        .map((shift) => JSON.stringify({ shift, result: playFull(shift) }))
        .join(',\n') +
      '\n]\n',
  );
  console.log(
    `recorded again in ${Math.round((Date.now() - started) / 1000)}s: tests/golden/golden.json and full.json`,
  );
  process.exit(0);
}

let bad = 0,
  checked = 0;
function compare(name, was, now) {
  checked++;
  if (isDeepStrictEqual(was, now)) return;
  bad++;
  const i = was.checkpoints.findIndex((c, k) => c !== now.checkpoints[k]);
  console.log(
    `DIFFERENT  ${name}\n  ${i < 0 ? 'only the ending or the totals differ' : `the same until ${i ? was.checkpoints[i - 1].split(' ')[0] : 'the start'}, then  was: ${was.checkpoints[i]}   now: ${now.checkpoints[i] || 'already over'}`}\n  score ${was.score} -> ${now.score}, served ${was.stats.served} -> ${now.stats.served}`,
  );
}
const order = JSON.parse(fs.readFileSync(QUICK, 'utf8')),
  now = lists();
for (const [name, ids] of Object.entries(order.lists)) {
  checked++;
  if (
    !isDeepStrictEqual(
      now[name].filter((id) => ids.includes(id)),
      ids,
    )
  ) {
    bad++;
    console.log(`DIFFERENT  order of ${name}; chance picks by position, so this changes games`);
  }
}
for (const { name, shift, inputs, result } of order.runs) compare(name, result, replay(shift, inputs));
if (has('full'))
  for (const { shift, result } of JSON.parse(fs.readFileSync(FULL, 'utf8')))
    compare(title(shift), result, playFull(shift));
console.log(`simulation: ${checked} checks, ${bad} different, ${((Date.now() - started) / 1000).toFixed(1)}s`);
if (against) bad += await compareInBrowser(against);
console.log(bad ? `GOLDEN: ${bad} DIFFERENT` : 'GOLDEN: identical');
process.exit(bad ? 1 : 0);

// ---- Pictures and music, from the real page opened as a file -----------------------------------------------------------------
async function compareInBrowser(ref) {
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'max-golden-')),
    tar = path.join(old, 'game.tar'),
    out = path.join(os.tmpdir(), 'max-golden-diff');
  let differ = 0;
  execFileSync('git', ['archive', '--output', tar, ref], { cwd: root });
  execFileSync('tar', ['-xf', tar, '-C', old]);
  // before-modules opens its source page; anything newer is built by its own tools
  let before = path.join(old, 'index.html');
  if (fs.existsSync(path.join(old, 'app.html'))) {
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(old, 'node_modules'));
    execFileSync('node', ['tools/build.mjs'], { cwd: old });
    before = path.join(old, 'dist/max-cooking.html');
  }
  const { chromium } = createRequire(import.meta.url)('@playwright/test'),
    system = process.env.CHROME || '/usr/bin/chromium',
    browser = await chromium.launch({
      ...(fs.existsSync(system) ? { executablePath: system } : {}),
      args: ['--no-sandbox'],
    });
  try {
    const [was, is] = [await look(browser, before, has('full')), await look(browser, await ensureBuilt(), has('full'))];
    fs.rmSync(out, { recursive: true, force: true });
    for (const name of new Set([...Object.keys(was.pictures), ...Object.keys(is.pictures)]))
      if (was.pictures[name] !== is.pictures[name]) {
        differ++;
        fs.mkdirSync(out, { recursive: true });
        for (const [tag, set] of [
          ['before', was],
          ['after', is],
        ])
          if (set.pictures[name])
            fs.writeFileSync(
              path.join(out, `${name}-${tag}.png`),
              Buffer.from(set.pictures[name].split(',')[1], 'base64'),
            );
        console.log(`DIFFERENT  picture ${name}: see ${out}/${name}-before.png and -after.png`);
      }
    for (const name of Object.keys(was.sound)) {
      const a = was.sound[name],
        b = is.sound[name];
      if (!b || Math.abs(a.rms - b.rms) > a.rms * 0.05 || Math.abs(a.peak - b.peak) > a.peak * 0.1) {
        differ++;
        console.log(`DIFFERENT  music ${name}: loudness ${a.rms} -> ${b && b.rms}, peak ${a.peak} -> ${b && b.peak}`);
      }
    }
    for (const e of is.errors) {
      differ++;
      console.log('ERROR  ' + e);
    }
    console.log(
      `browser, against ${ref}: ${Object.keys(is.pictures).length} pictures, ${Object.keys(is.sound).length} tracks, ${differ} different, ${((Date.now() - started) / 1000).toFixed(1)}s`,
    );
  } finally {
    await browser.close();
    fs.rmSync(old, { recursive: true, force: true });
  }
  return differ;
}

async function look(browser, file, full) {
  const pictures = {},
    errors = [];
  let sound = {};
  for (const clock of full ? [0, 12345.6] : [0]) {
    // the clock stands still, so every animation is caught at two moments
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.addInitScript((at) => {
      let s = 12345;
      Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
      window.__reseed = () => {
        s = 12345;
      };
      performance.now = () => at;
      Date.now = () => 1.7e12 + at;
      window.requestAnimationFrame = () => 0;
      window.setInterval = () => 0;
      const st = window.setTimeout;
      window.setTimeout = (f, ms) => (ms > 20 ? 0 : st(f, ms));
    }, clock);
    // no splash: newer Chromium refuses sound without a press, and the splash would wait for one forever. Builds without a splash ignore it
    await page.goto(pathToFileURL(file).href + '?splash=0&xmas=0'); // xmas=0: the Christmas season (MAX-141) is never part of the comparison
    Object.assign(
      pictures,
      await page.evaluate(
        ([at, tag, full]) => {
          const MAX = window.MAX,
            cv = document.getElementById('game'),
            out = {};
          MAX.noSave = true;
          MAX.manual = true;
          const snap = (name) => {
              out[name + tag] = cv.toDataURL();
            },
            frame = () => {
              const d = 1 / 60;
              MAX.fx.update(d);
              MAX.ui.update(d);
              MAX.update(d * MAX.fx.timeScale);
            };
          // name, shift, when to look, frames later, something to do first
          const MOMENTS = [
            ['intro', { world: 0, shift: 0 }, () => true, 70],
            ['tutorial', { world: 0, shift: 0 }, (g) => g.t > 3, 5],
            ['serve', { world: 0, shift: 1 }, (g) => g.stats.served >= 3, 9],
            ['combo', { world: 1, shift: 1 }, (g) => g.streak >= 4, 14],
            ['maxmode', { world: 3, shift: 1, players: 2 }, (g) => g.maxT > 0, 50],
            [
              'fire',
              { world: 4, shift: 1 },
              (g) => g.t > 6,
              20,
              (g) => MAX.sim.ignite(g.stations.find((s) => s.type === 'oven')),
            ],
            ['bossintro', { world: 1, shift: 2 }, () => true, 70],
            ...[0, 1, 2, 3, 4].map((world) => [
              'boss' + (world + 1),
              { world, shift: 2, players: 1 + (world % 2) },
              (g) => g.hazards.length > 0,
              40,
            ]),
            [
              'taco',
              { world: 1, shift: 0 },
              (g) => g.t > 25,
              34,
              (g) => {
                g.tacoTime = 8;
                MAX.emit('taco_catch', { x: 700, y: 500 });
              },
            ],
            ['arrows', { world: 1, shift: 1, players: 2, difficulty: 'chill' }, (g) => g.t > 9, 6],
            ['endless', { world: 2, shift: 1, endless: true }, (g) => g.wave >= 2, 30],
            [
              'dare',
              { world: 2, shift: 1 },
              (g) => g.t > 25,
              5,
              (g) => {
                if (g.customers[0]) g.customers[0].dare = true;
              },
            ],
            [
              'pause',
              { world: 0, shift: 1, upgrades: ['pyro', 'zen', 'zen', 'cannon'] },
              (g) => g.t > 12,
              5,
              () => MAX.pause(),
            ],
            ['results', { world: 0, shift: 0 }, (g) => g.over, 300],
          ];
          const few = at ? ['tutorial', 'boss1', 'endless'] : ['serve', 'boss1', 'maxmode', 'taco'];
          for (const [name, shift, when, after, setup] of full && !at
            ? MOMENTS
            : MOMENTS.filter(([n]) => few.includes(n))) {
            window.__reseed();
            MAX.fx.reset();
            MAX.ui.show(null);
            MAX.startShift({ players: 1, seed: 4242, ...shift });
            MAX.ui.cardGo = true; // the shift card waits for a press since MAX-119: press at once. Builds without it ignore this
            MAX.bot.start('average');
            MAX.bot.active = false;
            const g = MAX.game;
            let n = 0;
            while (!when(g) && n++ < 12000) frame();
            if (n >= 12000) throw new Error('never reached the moment: ' + name);
            if (setup) setup(g);
            for (let i = 0; i < after; i++) frame();
            MAX.draw();
            snap(name);
          }
          MAX.bot.stop();
          MAX.quitToTitle();
          for (const name of ['title', 'players', 'map', 'endless', 'howto', 'cookbook', 'draft', 'settings']) {
            window.__reseed();
            MAX.fx.reset();
            MAX.ui.show(name);
            for (let i = 0; i < 90; i++) {
              MAX.fx.update(1 / 60);
              MAX.ui.update(1 / 60);
              MAX.draw();
            }
            snap('screen-' + name);
          }
          // Every drawing in the game on a few contact sheets.
          const c = cv.getContext('2d'),
            sheet = (name, size, list) => {
              c.setTransform(cv.width / 1600, 0, 0, cv.height / 900, 0, 0);
              c.globalAlpha = 1;
              c.fillStyle = '#cbb';
              c.fillRect(0, 0, 1600, 900);
              const across = Math.floor(1600 / size);
              list.forEach((f, i) => {
                c.save();
                c.translate(((i % across) + 0.5) * size, (Math.floor(i / across) + 0.5) * size);
                f();
                c.restore();
              });
              snap('sheet-' + name);
            };
          sheet(
            'food',
            100,
            Object.values(MAX.INGREDIENTS).flatMap((v) => [
              ...v.states.map((s) => () => MAX.drawFood(c, v.id, s, 90)),
              () => MAX.drawFood(c, v.id, v.states[0], 90, { burnt: true }),
            ]),
          );
          sheet(
            'dishes',
            130,
            Object.keys(MAX.RECIPES).map((id) => () => MAX.drawDish(c, id, 120)),
          );
          sheet(
            'icons',
            80,
            Object.keys(MAX.art.icon).map((id) => () => MAX.drawIcon(c, id, 64)),
          );
          const people = Object.keys(MAX.art.customer).flatMap((id) =>
            [
              [1, false],
              [0.3, false],
              [0, true],
            ].map(([mood, angry]) => () => {
              c.translate(0, 55);
              c.scale(0.8, 0.8);
              MAX.drawCustomer(c, id, { t: 2.5, mood, eat: 0, angry });
            }),
          );
          for (let i = 0; i * 84 < people.length; i++)
            sheet('customers' + (i + 1), 130, people.slice(i * 84, (i + 1) * 84));
          const moods = ['neutral', 'happy', 'sad', 'angry', 'shocked', 'smug', 'love', 'tipsy'];
          for (const mood of moods) {
            const draw = (who) => () => {
              c.translate(0, 110);
              c.scale(0.42, 0.42);
              MAX.art.portrait[who](c, { t: 2.5, mood, talk: 0.5 });
            };
            sheet('portraits-' + mood, 225, Object.keys(MAX.art.portrait || {}).map(draw));
          }
          const prop = (id) => () => MAX.art.prop[id](c, { t: 2.5, dial: 0.7, knobs: 3 });
          sheet('props', 300, Object.keys(MAX.art.prop || {}).map(prop));
          sheet(
            'bosses',
            300,
            MAX.WORLDS.flatMap((w) =>
              [{ hp: 1 }, { hp: 0.3, attack: 1 }, { hp: 0.6, hurt: 1 }].map((o) => () => {
                c.translate(0, 130);
                c.scale(0.8, 0.8);
                (MAX.bossFit || MAX.drawBoss)(c, w.id, { t: 2.5, attack: 0, hurt: 0, eat: 0, ...o }); // as the kitchen shows them (MAX-080: MAX.drawBoss is unscaled now)
              }),
            ),
          );
          return out;
        },
        [clock, clock ? '-later' : '', full],
      ),
    );
    if (full && !clock)
      sound = await page.evaluate(async () => {
        const out = {};
        for (const track of [
          'title',
          'map',
          'results',
          ...window.MAX.WORLDS.map((w) => w.id),
          ...window.MAX.WORLDS.map((w) => 'boss:' + w.id),
        ]) {
          const [name, world] = track.split(':'),
            buf = await window.MAX.music.renderOffline(name, 12, { world, intensity: 0.8 });
          let sum = 0,
            peak = 0;
          for (let ch = 0; ch < buf.numberOfChannels; ch++)
            for (const v of buf.getChannelData(ch)) {
              sum += v * v;
              peak = Math.max(peak, Math.abs(v));
            }
          out[track] = { rms: +Math.sqrt(sum / buf.length / buf.numberOfChannels).toFixed(4), peak: +peak.toFixed(3) };
        }
        return out;
      });
    await page.close();
  }
  return { pictures, sound, errors };
}
