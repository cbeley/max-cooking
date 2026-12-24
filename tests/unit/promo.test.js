// The promo page (MAX-112): the website copy has working links and preview tags, every file it shows exists,
// and the live part (the game's own Encora, cast and band) bundles and starts.
import fs from 'node:fs';
import vm from 'node:vm';
import { expect, test } from 'vitest';
import { bundle, sitePage, stillsOf } from '../../tools/promo.mjs';

const at = (p) => new URL('../../' + p, import.meta.url);
const page = fs.readFileSync(at('docs/promo/index.html'), 'utf8');

test('the website copy points at the published game, board, download and band, and has preview tags', () => {
  const site = sitePage(page, 'someone/some-repo');
  expect(site).not.toContain('../../');
  expect(site).not.toContain('"../media/');
  expect(site).toMatch(/class="maxbtn" id="play" href="\.\.\/"/);
  expect(site).toContain('href="../tracker/"');
  expect(site).toContain('src="../tracker/data.js"');
  expect(site).toContain('href="../max-cooking.html" download');
  expect(site).toContain('s.src = "samples.js"');
  expect(site).toContain('content="https://someone.github.io/some-repo/promo/media/social.jpg"');
  expect(site.match(/name="description"/g)).toHaveLength(1);
});

test('every picture and clip the page shows exists', () => {
  for (const f of stillsOf(page)) expect(fs.existsSync(at('docs/media/' + f)), f).toBe(true);
  for (const [, f] of page.matchAll(/(?:src|poster)="(media\/[\w.-]+)"/g)) expect(fs.existsSync(at('docs/promo/' + f)), f).toBe(true);
  expect(fs.existsSync(at('docs/promo/media/social.jpg'))).toBe(true);
  expect(fs.existsSync(at('docs/making-of/data.js'))).toBe(true);
});

test('text from data files is never parsed as HTML', () => {
  expect(page).not.toMatch(/innerHTML\s*=|insertAdjacentHTML|document\.write/);
});

test('the cast on the page and the songs on the page are the ones the game has', () => {
  const live = fs.readFileSync(at('tools/promo-live.js'), 'utf8'),
    bundled = new Set(['encora', ...[...live.matchAll(/^import \{ (\w+) \} from '\.\.\/src\/art\/cast\//gm)].map((m) => m[1])]),
    shown = [...page.matchAll(/^ {2}\['(\w+)', .*'#[0-9a-f]{6}'(?:, 'big')?\],$/gm)].map((m) => m[1]);
  expect(shown.length).toBeGreaterThan(10);
  expect(new Set(shown)).toEqual(bundled);
  const tracks = /tracks: \[([^\]]+)\]/.exec(fs.readFileSync(at('src/audio/music.js'), 'utf8'))[1].match(/\w+/g),
    songs = [...page.matchAll(/^ {2}\['(\w+)', (null|'\w+'), '(\w+)', /gm)];
  expect(songs.length).toBeGreaterThan(8);
  for (const [, track, , who] of songs) {
    expect(tracks, track).toContain(track);
    expect(bundled, who).toContain(who);
  }
});

test('the live part bundles from src/ and hands the page Encora, the cast and the band', async () => {
  const code = await bundle(), window = {};
  expect(code).not.toMatch(/raccoon/i);
  vm.runInNewContext(code, { window, console, setTimeout, clearTimeout });
  const L = window.PROMO_LIVE;
  expect(typeof L.encora.create).toBe('function');
  expect(Object.keys(L.cast)).toHaveLength(16);
  for (const kit of Object.values(L.cast)) expect(typeof kit.create).toBe('function');
  expect(L.music.tracks).toContain('title');
  expect(typeof L.music.setTaco).toBe('function');
}, 60000);
