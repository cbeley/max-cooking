// Films the short gameplay clips on the promo page (docs/promo/media/*.mp4) from the real game, with the bot playing.
//   node tools/promo-clips.mjs [--only pull,max,taco,boss,social]
// social is the link preview picture (media/social.jpg): the promo page itself, with its button held at MAX!!!. It runs tools/promo.mjs first.
// Needs ./tools/setup.sh and ffmpeg with libx264. Same method as tools/media.mjs: fixed clock and random numbers, the bot finds
// the moment, then the moment is replayed and filmed frame by frame, so every clip is the game exactly as it plays.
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
const out = path.join(root, 'docs/promo/media');
const only = process.argv.includes('--only') && process.argv[process.argv.indexOf('--only') + 1].split(',');
const MAXER = { name: 'average', greed: 1.64 }; // the stock bot, but it waits for MAX
const W = 800, H = 450, FPS = 30;
// before/after: seconds around the moment. zoom > 1 moves the camera in on it.
const CLIPS = {
  pull: { opts: { world: 0, shift: 1 }, when: `e==='pull'&&d.q==='max'&&g.t>15&&d.y>380`, before: 2.2, after: 0.8, zoom: 2.2 },
  max: { opts: { world: 2, shift: 1, players: 2 }, when: `e==='maxstart'`, before: 0.3, after: 2.7, zoom: 1 },
  taco: { opts: { world: 1, shift: 1, players: 2 }, when: `e==='taco_catch'`, before: 1.4, after: 1.6, zoom: 1 },
  boss: { opts: { world: 4, shift: 2, players: 2 }, when: `e==='boss_hit'&&d.q==='max'`, before: 1.2, after: 1.8, zoom: 1.15 },
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = new Set();
page.on('pageerror', (e) => errors.add((e.stack || String(e)).slice(0, 400)));
await page.addInitScript(() => {
  let s = 1, clock = 1000;
  window.__seed = (n) => { s = n >>> 0; clock = 1000; };
  window.__advance = (ms) => { clock += ms; };
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => clock;
  window.requestAnimationFrame = () => 0;
});
await page.goto(pathToFileURL(await ensureBuilt()).href + '?splash=0');
await page.waitForTimeout(400);
await page.evaluate(() => {
  MAX.noSave = true; MAX.manual = true;
  const DT = 1 / 60, cv = document.getElementById('game'), emit = MAX.emit;
  let heard = [];
  MAX.emit = function (e, d) { heard.push([e, d || {}]); return emit.apply(this, arguments); };
  const M = (window.M = {
    tick() { __advance(DT * 1000); MAX.fx.update(DT); MAX.ui.update(DT); MAX.update(DT * MAX.fx.timeScale); },
    start(opts, seed, bot) { __seed(seed); MAX.fx.reset(); MAX.ui.show(null); MAX.startShift(Object.assign({ players: 1, seed }, opts)); MAX.bot.start(Object.assign({}, bot)); },
    find(opts, when, bot, seeds) {
      const ok = new Function('e', 'd', 'g', 'return ' + when);
      for (let seed = 1; seed <= seeds; seed++) {
        M.start(opts, seed, bot);
        for (let tick = 1; tick < 12000 && MAX.game.mode === 'play'; tick++) {
          heard = []; M.tick();
          const hit = heard.find(([e, d]) => ok(e, d, MAX.game));
          if (hit) return { seed, tick, x: hit[1].x, y: hit[1].y };
        }
      }
      return null;
    },
    replay(opts, f, bot, before) { M.start(opts, f.seed, bot); const n = f.tick - Math.round(before * 60); for (let i = 0; i < n; i++) M.tick(); M.left = 0; },
    frame(w, h, crop, fps) {
      M.left += 60 / fps; while (M.left >= 1) { M.tick(); M.left--; }
      MAX.draw(); const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'), k = cv.width / 1600; g.imageSmoothingQuality = 'high';
      g.drawImage(cv, crop[0] * k, crop[1] * k, crop[2] * k, crop[3] * k, 0, 0, w, h); return c.toDataURL('image/png');
    },
  });
});

fs.mkdirSync(out, { recursive: true });
for (const [name, m] of Object.entries(CLIPS)) {
  if (only && !only.includes(name)) continue;
  const f = await page.evaluate(([o, w, b]) => M.find(o, w, b, 60), [m.opts, m.when, MAXER]);
  if (!f) { errors.add(`${name}: the moment never happened in 60 shifts`); continue; }
  await page.evaluate(([o, f, b, s]) => M.replay(o, f, b, s), [m.opts, f, MAXER, m.before]);
  const w = 1600 / m.zoom, h = 900 / m.zoom, x = f.x == null ? 800 : f.x, y = f.y == null ? 450 : f.y,
    crop = [Math.max(0, Math.min(1600 - w, x - w / 2)), Math.max(0, Math.min(900 - h, y - h / 2)), w, h],
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-promo-')), frames = Math.round((m.before + m.after) * FPS);
  for (let i = 0; i < frames; i++) {
    const png = await page.evaluate(([w, h, c, fps]) => M.frame(w, h, c, fps), [W, H, crop, FPS]);
    fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    if (i === Math.round(m.before * FPS)) fs.copyFileSync(path.join(tmp, String(i).padStart(4, '0') + '.png'), path.join(tmp, 'poster.png'));
  }
  const mp4 = path.join(out, name + '.mp4'), poster = path.join(out, name + '.webp');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.png'), '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4]);
  execFileSync('cwebp', ['-quiet', '-q', '70', path.join(tmp, 'poster.png'), '-o', poster]);
  fs.rmSync(tmp, { recursive: true });
  console.log(`${name}: seed ${f.seed}, ${(f.tick / 60).toFixed(1)} s, ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB`);
}
if (!only || only.includes('social')) {
  execFileSync(process.execPath, [path.join(root, 'tools/promo.mjs')], { stdio: 'inherit' });
  const p = await browser.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 0.75 });
  p.on('pageerror', (e) => errors.add(String(e)));
  await p.addInitScript(() => { const d = new Date(2026, 11, 18, 20, 0); Date = class extends Date { constructor(...a) { super(...(a.length ? a : [d])); } }; }); // an evening greeting, whenever it is taken
  await p.goto(pathToFileURL(path.join(root, 'docs/promo/index.html')).href, { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  const b = await p.locator('#play').boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.waitForFunction(() => document.querySelector('#play').dataset.s === '3', null, { timeout: 8000 });
  await p.waitForTimeout(500);
  const jpg = path.join(out, 'social.jpg');
  await p.screenshot({ path: jpg, type: 'jpeg', quality: 84 });
  console.log(`social.jpg ${(fs.statSync(jpg).size / 1024).toFixed(0)} KB`);
}
await browser.close();
for (const e of errors) console.error('ERROR', e);
process.exit(errors.size ? 1 : 0);
