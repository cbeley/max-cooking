// Real saves in the real built game: made by the old game (tests/fixtures/saves, from tools/make-old-saves.mjs), damaged ones, and storage that is full or blocked.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '../..'), KEY = 'max-cooking-save', BAK = KEY + '.bak';
const URL_ = pathToFileURL(path.join(root, 'dist/max-cooking.html')).href + '?splash=0';
const fixture = (n) => fs.readFileSync(path.join(root, 'tests/fixtures/saves', n + '.json'), 'utf8').trim();
const NOTICE = 'New recipe! We reset your progress. Your settings are safe.';

/** Open the game with `text` already in storage (null: nothing). */
async function openWith(page, text, extra, url = URL_) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(([k, t, x]) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); if (t !== null) localStorage.setItem(k, t); }
    if (x === 'blocked') Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
    if (x === 'full') Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  }, [KEY, text, extra || null]);
  await page.goto(url);
  await page.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title');
  return errors;
}
const state = (page) => page.evaluate(([k, b]) => ({ now: localStorage.getItem(k), bak: localStorage.getItem(b), notice: MAX.save.notice, stars: MAX.progress.total(), settings: MAX.save.get('settings'), endless: MAX.save.get('endless').length }), [KEY, BAK]);

for (const name of ['opened-once', 'a-few-shifts', 'beaten-campaign']) {
  test(`a real save from the old game (${name}) is set aside and the game starts clean`, async ({ page }) => {
    const old = fixture(name), errors = await openWith(page, old), s = await state(page);
    expect(s.bak).toBe(old);
    expect(s.notice).toBe(NOTICE);
    expect(s.stars).toBe(0);
    expect(JSON.parse(s.now)).toMatchObject({ version: await page.evaluate(() => MAX.save.VERSION), epoch: 2 }); // the current shape, whatever its number
    const o = JSON.parse(old);
    expect(s.settings).toMatchObject({ music: o.settings.music, sfx: o.settings.sfx, mute: o.settings.mute });
    expect(s.endless).toBe(o.endless.length);
    expect(errors).toEqual([]);
  });
}
// Served as a website here: Chromium 159 sometimes forgets all storage of a file:// page on reload, even for a one-line page (MAX-107).
test('the title says so, once, and a second visit is quiet', async ({ page }) => {
  await page.route('http://game.test/**', (r) => r.fulfill({ contentType: 'text/html', path: fileURLToPath(URL_.split('?')[0]) }));
  await openWith(page, fixture('a-few-shifts'), null, 'http://game.test/?splash=0');
  await page.waitForTimeout(900);
  await page.screenshot({ path: test.info().outputPath('title-notice.png') });
  await page.reload(); await page.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title');
  expect((await state(page)).notice).toBe(null);
});
for (const [what, text] of [['garbage', '{{{not json'], ['empty object', '{}'], ['wrong types', '{"version":1,"epoch":2,"stars":"x","settings":{"music":"loud"},"run":7}'], ['from a newer build', '{"version":99,"epoch":2,"stars":{"0-0":3}}']]) {
  test(`a damaged save (${what}) never stops the game`, async ({ page }) => {
    const errors = await openWith(page, text), s = await state(page);
    expect(s.stars).toBe(0);
    expect(typeof s.settings.music).toBe('number');
    if (what === 'garbage' || what.startsWith('from')) expect(s.bak).toBe(text);
    await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
}
for (const mode of ['blocked', 'full']) {
  test(`${mode} storage: the game still starts and plays a shift`, async ({ page }) => {
    const errors = await openWith(page, fixture('a-few-shifts'), mode);
    await page.evaluate(() => { MAX.progress.record(0, 0, 2, 100, 'cook'); MAX.startShift({ world: 0, shift: 0, players: 1 }); });
    expect(await page.evaluate(() => MAX.progress.stars(0, 0))).toBe(2);
    expect(await page.evaluate(() => MAX.game.mode)).toBe('play');
    expect(errors).toEqual([]);
  });
}
test('RESET PROGRESS in Settings asks twice and keeps the settings', async ({ page }) => {
  await openWith(page, null);
  await page.evaluate(() => { MAX.progress.record(0, 0, 3, 5, 'cook'); MAX.save.get('settings').music = 0.2; MAX.save.commit(); MAX.ui.show('settings'); });
  await page.waitForTimeout(700);
  for (let i = 0; i < 14 && (await page.evaluate(() => MAX.ui.kit.focus())) !== 'reset'; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(60); }
  expect(await page.evaluate(() => MAX.ui.kit.focus())).toBe('reset');
  await page.waitForTimeout(300);
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  expect(await page.evaluate(() => MAX.progress.total())).toBe(3); // first press only asks
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  const s = await state(page);
  expect(s.stars).toBe(0);
  expect(s.settings.music).toBe(0.2);
});
