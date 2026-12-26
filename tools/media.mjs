// Regenerates every picture in README.md from the real game, with the bot playing. Run it again after the game changes.
//   node tools/media.mjs [--only hero,greed,gameplay,max,story,duel,xmas,cast,town,case,...] [--out docs/media]
// Needs ./tools/setup.sh, plus ffmpeg and gifsicle for the GIF: sudo apt-get install -y ffmpeg gifsicle
// town and case are PAPER TOWN, which needs WebGL: they come from WebKit in real time (the rest from Chromium with a fixed clock), so they vary a little per run.
// The clock and the random numbers are fixed, so a moment found in one run can be replayed and filmed in the next.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';

const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js');
const { chromium } = req('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const only = opt('only') && opt('only').split(',');
const out = path.resolve(root, opt('out', 'docs/media'));
const wanted = (name) => !only || only.includes(name);
fs.mkdirSync(out, { recursive: true });

const GIF_LIMIT = 4e6, TOTAL_LIMIT = 8e6;
const MAXER = { name: 'average', greed: 1.64 }; // the stock bot, but it waits for MAX

// A moment: start(opts) the shift, play until when(event name, event data, game) is true, then `after` more seconds.
// Shifts are tried with seeds 1, 2, 3... until the moment happens.
// Worlds get a busy kitchen without a full-screen banner, so that the place itself can be seen.
const COOK = { name: 'average' };
const busy = `e==='serve'&&d.q==='perfect'&&!d.allMax&&!(g.maxT>0)&&!(g.tacoTime>0)&&g.meter<0.9&&g.customers.length>=3&&g.streak>=2&&g.t>30&&g.stations.filter(s=>s.item&&s.item.cooker).length>=2&&!g.stations.some(s=>s.fire>0)`;
const STILLS = {
  diner: { opts: { world: 0, shift: 1, players: 2 }, when: busy, after: 0.3, bot: COOK },
  neon: { opts: { world: 1, shift: 1, players: 2 }, when: busy, after: 0.3, bot: COOK },
  inferno: { opts: { world: 2, shift: 1, players: 2 }, when: busy, after: 0.3, bot: COOK },
  volcano: { opts: { world: 3, shift: 1, players: 2 }, when: busy, after: 0.3, bot: COOK },
  orbit: { opts: { world: 4, shift: 1, players: 2 }, when: busy, after: 0.3, bot: COOK },
  boss: { opts: { world: 1, shift: 2, players: 2 }, when: `e==='boss_attack'&&g.boss.hp<0.7&&g.boss.hp>0.3&&g.customers.length>=2&&!(g.maxT>0)&&!g.stations.some(s=>s.fire>0)`, after: 0.6, bot: COOK },
  max: { opts: { world: 2, shift: 1, players: 2 }, when: `e==='serve'&&d.q==='max'&&g.maxT>0&&g.maxT<6.8`, after: 0.25 },
  taco: { opts: { world: 1, shift: 1, players: 2 }, when: `e==='taco_catch'`, after: 0.5 },
};
// The GIF, clip by clip: seconds before and after the moment. zoom > 1 moves the camera in on the event.
const CLIPS = [
  { opts: { world: 0, shift: 1 }, when: `e==='pull'&&d.q==='max'&&g.t>15&&d.y>380`, before: 1.6, after: 0.6, zoom: 2.4 },
  { opts: { world: 0, shift: 1 }, when: `e==='serve'&&d.q==='max'&&g.t>15`, before: 0.2, after: 0.9, zoom: 1.25 },
  { opts: { world: 2, shift: 1, players: 2 }, when: `e==='maxstart'`, before: 0.1, after: 1.5, zoom: 1 },
  { opts: { world: 1, shift: 1, players: 2 }, when: `e==='taco_catch'`, before: 1.0, after: 1.1, zoom: 1 },
  { opts: { world: 4, shift: 2, players: 2 }, when: `e==='boss_hit'&&d.q==='max'`, before: 0.5, after: 1.0, zoom: 1.2 },
];
const GIF = { w: 640, h: 360, fps: 12.5 };

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
const errors = new Set();
page.on('console', (m) => m.type() === 'error' && errors.add(m.text().slice(0, 300)));
page.on('pageerror', (e) => errors.add((e.stack || String(e)).slice(0, 400)));

await page.addInitScript(() => {
  let s = 1, clock = 1000;
  window.__seed = (n) => { s = n >>> 0; clock = 1000; };
  window.__advance = (ms) => { clock += ms; };
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => clock;
  window.requestAnimationFrame = () => 0;
});
await page.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0&xmas=0'); // README pictures stay out of the Christmas season (MAX-141)
await page.waitForTimeout(400);

await page.evaluate(() => {
  MAX.noSave = true; MAX.manual = true;
  const DT = 1 / 60, cv = document.getElementById('game');
  let heard = [];
  const emit = MAX.emit;
  MAX.emit = function (e, d) { heard.push([e, d || {}]); return emit.apply(this, arguments); };
  const M = (window.M = {
    tick() { __advance(DT * 1000); MAX.fx.update(DT); MAX.ui.update(DT); MAX.update(DT * MAX.fx.timeScale); },
    run(sec) { for (let i = 0; i < Math.round(sec * 60); i++) M.tick(); },
    start(opts, seed, bot) {
      __seed(seed); MAX.fx.reset(); MAX.ui.show(null); window.__allMax = -9e9;
      MAX.startShift(Object.assign({ players: 1, seed }, opts));
      MAX.bot.start(Object.assign({}, bot));
    },
    /** First { seed, tick, at } where the moment happens, or null. shot: also a picture of that very frame (for moments that hang on more than the seed, like a bark). */
    find(opts, when, bot, seeds, shot) {
      const ok = new Function('e', 'd', 'g', 'return ' + when);
      for (let seed = 1; seed <= seeds; seed++) {
        M.start(opts, seed, bot);
        for (let tick = 1; tick < 12000 && MAX.game.mode === 'play'; tick++) {
          heard = []; M.tick();
          const hit = heard.find(([e, d]) => ok(e, d, MAX.game)) || (ok('frame', {}, MAX.game) && ['frame', {}]); // 'frame': once a tick, for moments that are a state, not an event
          if (hit) return { seed, tick, x: hit[1].x, y: hit[1].y, shot: shot ? M.grab(1280, 720) : null };
        }
      }
      return null;
    },
    replay(opts, f, bot, beforeSec) { M.start(opts, f.seed, bot); const n = f.tick - Math.round(beforeSec * 60); for (let i = 0; i < n; i++) M.tick(); },
    /** The game canvas, or a part of it (logical 1600x900 units), scaled to w x h. */
    grab(w, h, crop, type = 'image/webp', q = 0.86, src = null) {
      if (!src) MAX.draw(); const from = src || cv, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'), k = from.width / 1600, r = crop || [0, 0, 1600, 900]; g.imageSmoothingQuality = 'high';
      g.drawImage(from, r[0] * k, r[1] * k, r[2] * k, r[3] * k, 0, 0, w, h); return c.toDataURL(type, q);
    },
  });
});

const sizes = {};
function save(name, dataUrl, dir = out) {
  const file = path.join(dir, name); fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  if (dir === out) { sizes[name] = fs.statSync(file).size; console.log(name.padEnd(16), (sizes[name] / 1024).toFixed(0) + ' KB'); }
}
async function find(name, m, seeds = 60) {
  const f = await page.evaluate(([o, w, b, n]) => M.find(o, w, b, n), [m.opts, m.when, m.bot || MAXER, seeds]);
  if (!f) throw new Error(`${name}: the moment never happened in ${seeds} shifts`);
  return f;
}

// ---- Title screen, hero banner and link preview --------------------------------------------------------------------
if (wanted('title')) {
  save('title.webp', await page.evaluate(() => { __seed(7); MAX.fx.reset(); MAX.quitToTitle(); M.run(2.4); return M.grab(1280, 720); }));
}
// The client wants no raccoons: Bandit stays out of the banner until he has been redrawn as a fox (MAX-077).
const fox = !/raccoon/i.test(fs.readFileSync(path.join(root, 'src/art/people.js'), 'utf8'));
/** The logo is lifted from the real title screen; the cast is drawn on top by the game's own art. */
const hero = (w, h, type, radius) => page.evaluate(([w, h, type, radius, fox]) => {
  __seed(7); MAX.fx.reset(); MAX.quitToTitle(); M.run(2.4);
  const c = document.createElement('canvas'), S = 1.25; c.width = w * S; c.height = h * S; const g = c.getContext('2d'); g.scale(S, S);
  g.beginPath(); g.roundRect(0, 0, w, h, radius); g.clip();
  const k = w / 1600, H = h / k; g.scale(k, k); // from here on: 1600 wide
  // Lift the logo off the title screen: draw the screen with and without it (at age 0 it has not popped in yet) and keep what differs.
  const cx = 835, cy = 275, z = 0.76, chef = MAX.drawChef, food = MAX.drawFood; MAX.drawChef = MAX.drawFood = () => {};
  const screen = (age) => { const a = document.createElement('canvas'); a.width = 2400; a.height = 1350; const l = a.getContext('2d', { willReadFrequently: true }); l.scale(1.5, 1.5); MAX.ui.age = age; MAX.ui.draw(l); return [a, l]; };
  const [logo, lc] = screen(5), [, bc] = screen(0); MAX.drawChef = chef; MAX.drawFood = food;
  const A = lc.getImageData(0, 0, 2400, 1350), B = bc.getImageData(0, 0, 2400, 1350).data;
  for (let i = 0; i < B.length; i += 4) { const d = Math.abs(A.data[i] - B[i]) + Math.abs(A.data[i + 1] - B[i + 1]) + Math.abs(A.data[i + 2] - B[i + 2]); A.data[i + 3] = (i / 4) % 2400 > 1590 ? 0 : Math.min(255, d * 12); }
  lc.putImageData(A, 0, 0);
  g.fillStyle = '#ff4f6d'; g.fillRect(0, 0, 1600, H); g.fillStyle = '#ff6f5a'; const t = MAX.ui.t * 0.06;
  g.beginPath(); for (let i = 0; i < 18; i++) { const q = t + (i / 18) * Math.PI * 2, e = q + Math.PI / 18; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(q) * 1900, cy + Math.sin(q) * 1900); g.lineTo(cx + Math.cos(e) * 1900, cy + Math.sin(e) * 1900); g.closePath(); } g.fill();
  g.drawImage(logo, cx - 580 * z, cy - 380 * z, 1600 * z, 900 * z);
  const put = (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); };
  [['cheese', 'raw', 70, 75], ['beef', 'grill', 420, 110], ['egg', 'pan', 1180, 70], ['strawberry', 'raw', 1535, 95]].forEach(([a, st, x, y], i) => put(x, y, 1, () => { g.rotate(Math.sin(i * 2.1) * 0.35); MAX.drawFood(g, a, st, 105); }));
  // Bosses small in the middle, story portraits big at the sides, Encora biggest of all.
  // Two rows, so that all five fit between Rosa and Bandit.
  [['volcano', 742, 92], ['inferno', 862, 92], ['diner', 682, 14], ['neon', 800, 8], ['orbit', 922, 22]].forEach(([id, x, y]) => put(x, H - y, 0.42, () => (MAX.bossFit || MAX.drawBoss)(g, id, { t: 1.3, hp: 1, attack: 0, hurt: 0, eat: 0 })));
  const who = (id, x, s, mood, flip) => put(x, H + 4, s, () => { if (flip) g.scale(-1, 1); MAX.art.portrait[id](g, { t: 1.3, mood, talk: 0 }); });
  if (fox) who('bandit', 1128, 0.72, 'smug', true);
  who('rosa', 478, 0.74, 'happy'); who('max', 190, 1.02, 'happy'); who('encora', 1345, 1.22, 'smug');
  return c.toDataURL(type, 0.9);
}, [w, h, type, radius, fox]);
if (wanted('hero')) save('hero.webp', await hero(1280, 608, 'image/webp', 28));
if (wanted('social')) save('social.jpg', await hero(1280, 640, 'image/jpeg', 0));

// ---- Stills --------------------------------------------------------------------------------------------------------
for (const [name, m] of Object.entries(STILLS)) {
  if (!wanted(name)) continue;
  const f = await find(name, m); console.log(`  ${name}: seed ${f.seed}, ${(f.tick / 60).toFixed(1)} s`);
  save(name + '.webp', await page.evaluate(([o, f, b, a]) => { M.replay(o, f, b, 0); M.run(a); return M.grab(1280, 720); }, [m.opts, f, m.bot || MAXER, m.after]));
}

// ---- The rule of the game in one strip: the same burger patty at four moments, photographed on the stove ----------
if (wanted('greed')) {
  save('greed.webp', await page.evaluate(() => {
    const S = 1.5, c = document.createElement('canvas'); c.width = 1200 * S; c.height = 330 * S; const g = c.getContext('2d'); g.scale(S, S); g.imageSmoothingQuality = 'high';
    const cv = document.getElementById('game'), k = cv.width / 1600, P = [['GOOD', 'x1', 1.2, '#63c93c'], ['PERFECT', 'x1.5', 1.48, '#ffc21f'], ['MAX!!!', 'x2.25', 1.63, '#ff2f7e'], ['ON FIRE', 'oops', 0, '#ff5a1f']];
    M.start({ world: 0, shift: 0 }, 1, { name: 'average', greed: 99 });
    let st; const pot = () => MAX.game.stations.find((s) => s.item && s.item.cooker && s.item.p > 0);
    P.forEach(([label, mult, p, col], i) => {
      const there = () => (i === 3 ? st.fire > 0 : (st = pot()) && st.item.p >= p);
      for (let n = 0; !there(); n++) { if (n > 6000) throw new Error('greed: never reached ' + label); M.tick(); }
      if (i === 3) M.run(0.9);
      const pin = MAX.game.chefs[0], x = pin.x; pin.x = -900; MAX.draw(); pin.x = x; // the cook steps out of the picture
      const X = i * 302 + 4, W = 286;
      g.save(); g.beginPath(); g.roundRect(X + 4, 6, W, 310, 26); g.fillStyle = '#2b1030'; g.fill(); g.beginPath(); g.roundRect(X + 10, 12, W - 12, 298, 21); g.clip();
      g.drawImage(cv, (st.x - 84) * k, (st.y - 137) * k, 168 * k, 136 * k, X + 10, 12, W - 12, 222);
      g.fillStyle = col; g.fillRect(X, 238, W + 10, 80); g.fillStyle = '#2b1030'; g.fillRect(X, 234, W + 10, 6);
      g.font = '900 38px "Arial Black",Impact,"Helvetica Neue",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#2b1030';
      const s = label + '  ' + mult, w = Math.min(1, (W - 34) / g.measureText(s).width); g.translate(X + 4 + W / 2, 276); g.scale(w, w); g.strokeText(s, 0, 2); g.fillStyle = '#fff'; g.fillText(s, 0, 0); g.restore();
    });
    return c.toDataURL('image/webp', 0.88);
  }));
}

// ---- The story and the duel (MAX-135) -----------------------------------------------------------------------------
// A scene of the opening, the moment Encora hands out the goose: the player's pick is 'one', and the line is typed out in full.
if (wanted('story')) {
  save('story.webp', await page.evaluate(() => {
    __seed(3); MAX.fx.reset(); MAX.quitToTitle(); M.run(0.5); MAX.ui.show(null);
    const vn = MAX.vn, want = /ONE perfect goose/, said = () => { const h = vn.history.filter(Boolean); return h.length ? h[h.length - 1].text : ''; };
    vn.play(MAX.STORY.scenes.intro, Object.assign(MAX.story.stage('intro'), { autopick: () => 'one', choose: () => {} }));
    for (let i = 0; i < 80 && !want.test(said()); i++) { M.run(0.35); vn.key('Space'); vn.keyup('Space'); }
    if (!want.test(said())) throw new Error('story: never reached the goose');
    M.run(3); const shot = M.grab(1280, 720); vn.skip(); M.run(1); return shot;
  }));
}
// ONE MORE SECOND: both yolks on, the player holding SPACE, her pupils still big and a line in her bubble.
if (wanted('duel')) {
  save('duel.webp', await page.evaluate(() => {
    __seed(5); MAX.fx.reset(); MAX.quitToTitle(); M.run(0.5); MAX.ui.show('duel');
    const d = MAX.modes.oneMoreSecond.start({ seed: 7, sauce: 2 }), g = d.g, key = (type) => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ' }));
    d.manual = true; key('keydown'); let ok = false;
    for (let i = 0; i < 60 * 40 && !ok; i++) { d.run(1 / 60); ok = g.mode === 'cook' && g.tell === 0 && g.heat > 0.45 && g.bub && g.bub.age * 34 > g.bub.text.length + 4 && g.bub.age < g.bub.life - 0.4 && (!g.bub2 || g.bub2.age * 34 > g.bub2.text.length + 4) && !(g.pour > 0) && !g.words.length && g.yolk.every((y) => y.in); }
    if (!ok) throw new Error('duel: never caught her talking over two yolks');
    d.paint(); const shot = M.grab(1280, 720, null, 'image/webp', 0.86, d.canvas); key('keyup'); d.stop(); MAX.ui.show('title'); return shot;
  }));
}

// ---- A Christmas kitchen (MAX-141): the season switched on by hand, a busy diner in Santa hats ---------------------
if (wanted('xmas')) {
  // A Christmas line in the speech bubble, typed out, while no ALL MAX!!! banner covers the kitchen (1.9 s of effects time, a little more in real time).
  const m = { opts: { world: 0, shift: 1, players: 2 }, when: `(e==='serve'&&d.allMax&&(window.__allMax=performance.now())&&false)||e==='frame'&&performance.now()-window.__allMax>2250&&!(g.tacoTime>0)&&g.t>15&&g.customers.length>=1&&!g.stations.some(s=>s.fire>0)&&MAX.story.barking&&MAX.story.barking.t>2.25&&MAX.story.barking.t<2.3&&/Christmas|Santa|MAX-mas|Ho ho|everybody hug|Yule|chimney|present|Bells|sugarplum|Hats on|Gran|Wrapped/.test(MAX.story.barking.text)`, bot: COOK };
  await page.evaluate(() => MAX.season.force(true));
  // Barks remember what was said in earlier shifts, so a replay would not say the same line: the picture is taken while searching.
  const f = await page.evaluate(([o, w, b]) => M.find(o, w, b, 60, true), [m.opts, m.when, m.bot]); if (!f) throw new Error('xmas: no Christmas line in 60 shifts');
  console.log(`  xmas: seed ${f.seed}, ${(f.tick / 60).toFixed(1)} s`); save('xmas.webp', f.shot);
  await page.evaluate(() => MAX.season.force(false));
}

// ---- The street cast (MAX-072, MAX-159, MAX-161): everybody who stands about FIVE STOVE STREET, full body, by the game's own art ----
if (wanted('cast')) {
  save('cast.webp', await page.evaluate(() => {
    const W = 1280, H = 560, S = 1.25, c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const g = c.getContext('2d'); g.scale(S, S);
    g.beginPath(); g.roundRect(0, 0, W, H, 28); g.clip(); g.fillStyle = '#ff4f6d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff6f5a';
    g.beginPath(); for (let i = 0; i < 20; i++) { const q = (i / 20) * Math.PI * 2, e = q + Math.PI / 20; g.moveTo(W / 2, H * 0.42); g.lineTo(W / 2 + Math.cos(q) * 1600, H * 0.42 + Math.sin(q) * 1600); g.lineTo(W / 2 + Math.cos(e) * 1600, H * 0.42 + Math.sin(e) * 1600); g.closePath(); } g.fill();
    // Back row: the regulars and the bosses. Front row: the goddesses, the band, their manager and the judge.
    const back = ['ethel', 'dennis', 'colette', 'baron', 'brenda', 'dj', 'scorchard', 'nonna', 'glorbulon', 'gerald', 'loin', 'mayor'].filter((w) => MAX.art.figure[w]);
    const front = ['minnie', 'al', 'midnight', 'umami', 'hangry', 'encora', 'flambe', 'mise', 'saffron'].filter((w) => MAX.art.figure[w]);
    const row = (ids, y, z, x0, x1) => ids.forEach((who, i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / ids.length; g.save(); g.translate(x, y); g.scale(z, z); MAX.drawFigure(g, who, { t: 1.3 + i * 0.7, mood: 1 }); g.restore(); });
    g.fillStyle = 'rgba(43,16,48,.18)'; g.fillRect(0, 300, W, H - 300);
    row(back, 300, 1.65, 20, W - 20); row(front, H - 14, 2.15, 30, W - 30);
    g.lineWidth = 8; g.strokeStyle = '#2b1030'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 26); g.stroke();
    return c.toDataURL('image/webp', 0.88);
  }));
}

// ---- PAPER TOWN (MAX-153): the 3D street and a CASE CLOSED, from WebKit -----------------------------------------------
// Chromium here has no WebGL, so these two come from WebKit (./tools/setup.sh installs it), in real time like tools/town3d.mjs.
// A save two worlds in, with the band met: the friends of the next shift and the visitors stand in the park. WebKit's PNG is made a webp by Chromium.
if (wanted('town') || wanted('case')) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
  process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
  const wk = await req('playwright-core').webkit.launch(), pg = await (await wk.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  pg.on('console', (m) => m.type() === 'error' && errors.add('webkit: ' + m.text().slice(0, 300))); pg.on('pageerror', (e) => errors.add('webkit: ' + (e.stack || String(e)).slice(0, 400)));
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('media')) { sessionStorage.setItem('media', '1'); localStorage.clear(); } } catch (e) { /* fine */ } });
  await pg.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0&xmas=0'); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 20000 });
  await pg.evaluate(() => {
    const S = MAX.save; S.get('settings').town = '3d'; // a slow software renderer must not fold the town back to 2D
    const st = S.get('stars'); for (const k of ['0-0', '0-1', '0-2', '1-0', '1-1']) st[k] = 3;
    const b = S.get('story'); for (const k of Object.keys(MAX.STORY.scenes)) if (/^(intro|0-|boss-0|1-0|1-1)/.test(k)) b.seen[k] = 1; b.seen.dare = 1; b.seen['mini-doris'] = 1;
    b.met = Object.assign(b.met || {}, { al: 1, midnight: 1, umami: 1, hangry: 1, flambe: 1, mise: 1 }); S.commit();
  });
  const sleep = (ms) => pg.waitForTimeout(ms);
  const webp = async (png) => page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 1280, 720); return c.toDataURL('image/webp', 0.86); }, png.toString('base64'));
  const shoot = async (name) => save(name + '.webp', await webp(await pg.screenshot()));
  /** Stands at x, y on the street and looks at tx, ty (street units, src/ui/overworld3d/walk.js). */
  const stand = (x, y, tx, ty) => pg.evaluate(([x, y, tx, ty]) => { const me = MAX.overworld.me; me.x = x; me.y = y; me.auto = null; MAX.overworld.town.face(Math.atan2(tx - x, -(ty - y))); }, [x, y, tx, ty]);
  const targets = () => pg.evaluate(() => MAX.overworld.town.targets());
  async function click(x, y) { await pg.mouse.move(x, y, { steps: 3 }); await sleep(80); await pg.mouse.down(); await sleep(60); await pg.mouse.up(); await sleep(150); }
  async function find(id) { for (let i = 0; i < 50; i++) { const t = (await targets()).find((q) => (typeof id === 'string' ? q.id === id : id.test(q.id)) && q.w > 0 && q.x > 160 && q.x < 1440 && q.y > 200 && q.y < 760); if (t) return t; await pg.keyboard.down('ArrowRight'); await sleep(110); await pg.keyboard.up('ArrowRight'); await sleep(80); } throw new Error('PAPER TOWN: no ' + id + ' in view'); }
  await pg.evaluate(() => MAX.ui.go('map')); await pg.waitForFunction(() => MAX.ui.screen === 'map' && MAX.overworld.three && !MAX.ui.kit.wiping(), null, { timeout: 20000 });
  await sleep(2500); // the town unfolds and Encora says hello
  if (wanted('town')) { // Down the street: the kitchens on the left, the friends in a row along the park. Passers-by wander, so wait until none stands in front of the lens.
    await stand(700, 560, 1250, 700); await sleep(2500);
    for (let i = 0; i < 40 && !(await pg.evaluate(() => MAX.overworld.crowd.every((q) => !/^walk/.test(q.id) || Math.hypot(q.x - MAX.overworld.me.x, q.y - MAX.overworld.me.y) > 380))); i++) await sleep(500);
    await shoot('town'); }
  if (wanted('case')) {
    // The diner's MISSING SPICE: read the case file, open it, ask a customer, then catch the jukebox.
    await pg.keyboard.press('Digit1'); await pg.waitForFunction(() => MAX.overworld.town.area === 'room0', null, { timeout: 8000 }); await sleep(2500);
    const file = await find('casefile'); await click(file.x, file.y); await sleep(250); await click(file.x, file.y); await sleep(600);
    if (!(await pg.evaluate(() => MAX.overworld.town.caseOn))) throw new Error('PAPER TOWN: the case did not open');
    const cust = await find(/^cust-/); await click(cust.x, cust.y); await sleep(900);
    const jb = await find('jukebox'); await click(jb.x, jb.y); await sleep(380);
    if (await pg.evaluate(() => MAX.overworld.town.caseOn)) throw new Error('PAPER TOWN: the jukebox did not close the case');
    await pg.mouse.move(800, 600); await shoot('case'); // the fork cursor out of the banner's way
  }
  await wk.close();
}

// ---- Gameplay GIF -------------------------------------------------------------------------------------------------
if (wanted('gameplay')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-gif-')); let n = 0;
  for (const [i, m] of CLIPS.entries()) {
    const f = await find('clip ' + (i + 1), m); console.log(`  clip ${i + 1}: seed ${f.seed}, ${(f.tick / 60).toFixed(1)} s, at ${Math.round(f.x)},${Math.round(f.y)}`);
    await page.evaluate(([o, f, b, s]) => { M.replay(o, f, b, s); M.left = 0; }, [m.opts, f, MAXER, m.before]);
    const w = 1600 / m.zoom, h = 900 / m.zoom, crop = [Math.max(0, Math.min(1600 - w, f.x - w / 2)), Math.max(0, Math.min(900 - h, f.y - h / 2)), w, h];
    for (let k = 0; k < Math.round((m.before + m.after) * GIF.fps); k++) {
      const png = await page.evaluate(([w, h, crop, fps]) => { M.left += 60 / fps; while (M.left >= 1) { M.tick(); M.left--; } return M.grab(w, h, crop, 'image/png'); }, [GIF.w, GIF.h, crop, GIF.fps]);
      save(String(n++).padStart(4, '0') + '.png', png, tmp);
    }
  }
  const raw = path.join(tmp, 'raw.gif'), gif = path.join(out, 'gameplay.gif');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(GIF.fps), '-i', path.join(tmp, '%04d.png'), '-filter_complex', '[0]split[a][b];[a]palettegen=max_colors=144:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', raw]);
  for (const lossy of [30, 60, 90, 130, 180]) { execFileSync('gifsicle', ['-O3', '--lossy=' + lossy, raw, '-o', gif], { stdio: ['ignore', 'ignore', 'ignore'] }); if (fs.statSync(gif).size <= GIF_LIMIT) break; }
  sizes['gameplay.gif'] = fs.statSync(gif).size; console.log('gameplay.gif', (sizes['gameplay.gif'] / 1024).toFixed(0) + ' KB', n, 'frames'); fs.rmSync(tmp, { recursive: true });
}

await browser.close();
const total = fs.readdirSync(out).reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0);
console.log(`total ${(total / 1e6).toFixed(2)} MB`);
if ((sizes['gameplay.gif'] || 0) > GIF_LIMIT) errors.add('gameplay.gif is over 4 MB');
if (total > TOTAL_LIMIT) errors.add('docs/media is over 8 MB');
for (const e of errors) console.error('ERROR', e);
process.exit(errors.size ? 1 : 0);
