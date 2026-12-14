// Draws the stickers of the making-of page (docs/making-of/media/stickers/*.webp) with the game's own art: a white die-cut edge, no background.
// usage: node tools/making-of-stickers.mjs [name ...]    Run it again after an art change, then look at the results.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureBuilt } from './build.mjs';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs/making-of/media/stickers');
const face = (who, mood) => ({ kind: 'portrait', who, mood, w: 520, h: 620, y: 590, scale: 0.8 });
const small = (kind, id, state) => ({ kind, id, state });
const STICKERS = {
  'max-happy': face('max', 'happy'),
  'max-shocked': face('max', 'shocked'),
  'max-sad': face('max', 'sad'),
  'rosa-happy': face('rosa', 'happy'),
  'rosa-angry': face('rosa', 'angry'),
  'rosa-smug': face('rosa', 'smug'),
  'bandit-smug': face('bandit', 'smug'),
  'bandit-shocked': face('bandit', 'shocked'),
  'baron-shocked': face('baron', 'shocked'),
  'dj-happy': face('dj', 'happy'),
  'dj-shocked': face('dj', 'shocked'),
  'brenda-shocked': face('brenda', 'shocked'),
  'glorbulon-smug': face('glorbulon', 'smug'),
  'nonna-angry': face('nonna', 'angry'),
  'scorchard-angry': face('scorchard', 'angry'),
  'golden-taco': small('taco'),
  'burnt-patty': small('burnt', 'beef', 'grill'),
  potato: small('food', 'potato', 'raw'),
  'dragon-roll': small('dish', 'dragonroll'),
  burger: small('dish', 'skyscraper'),
  'angry-soup': small('dish', 'arrabbiata'),
  coin: small('icon', 'coin'),
  crown: small('icon', 'crown'),
  trophy: small('icon', 'trophy'),
  gravy: small('prop', 'gravyBoat'),
};

const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js');
const { chromium } = req('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto(pathToFileURL(await ensureBuilt()).href + '?bot=1');
await page.waitForTimeout(800);
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
for (const [name, spec] of Object.entries(STICKERS)) {
  if (only.length && !only.includes(name)) continue;
  const url = await page.evaluate((s) => {
    const MAX = window.MAX, EDGE = 9;
    const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const art = canvas(s.w || 560, s.h || 560), c = art.getContext('2d');
    c.translate(art.width / 2, s.y || art.height / 2);
    if (s.kind === 'portrait') { c.scale(s.scale, s.scale); MAX.art.portrait[s.who](c, { t: 1, mood: s.mood, talk: 0 }); }
    else if (s.kind === 'taco') { c.scale(3.2, 3.2); MAX.art.goldenTaco(c, { t: 1 }); }
    else if (s.kind === 'food') { c.scale(3, 3); MAX.art.food[s.id](c, s.state, { t: 1 }); }
    else if (s.kind === 'burnt') { c.translate(0, -60); c.scale(6, 6); MAX.art.icon.fire(c); c.scale(0.45, 0.45); c.translate(0, 40); MAX.art.food[s.id](c, s.state, { t: 1 }); }
    else if (s.kind === 'dish') { c.scale(2.8, 2.8); MAX.art.dish[s.id](c, { t: 1 }); }
    else if (s.kind === 'prop') { c.scale(2, 2); MAX.art.prop[s.id](c, { t: 1 }); }
    else { c.scale(4, 4); MAX.art.icon[s.id](c); }
    // trim to what was drawn
    const d = c.getImageData(0, 0, art.width, art.height).data;
    let x0 = art.width, y0 = art.height, x1 = 0, y1 = 0;
    for (let y = 0; y < art.height; y++) for (let x = 0; x < art.width; x++) if (d[(y * art.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, white = canvas(w, h), k = white.getContext('2d');
    k.drawImage(art, -x0, -y0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, w, h);
    const done = canvas(w + EDGE * 2, h + EDGE * 2), o = done.getContext('2d');
    for (let a = 0; a < 32; a++) o.drawImage(white, EDGE + Math.cos((a / 16) * Math.PI) * EDGE, EDGE + Math.sin((a / 16) * Math.PI) * EDGE);
    o.drawImage(art, EDGE - x0, EDGE - y0);
    return done.toDataURL('image/webp', 0.86);
  }, spec);
  fs.writeFileSync(path.join(out, name + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
