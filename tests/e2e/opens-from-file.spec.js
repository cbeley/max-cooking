// The client double-clicks a file, offline. The built game must start a shift that way, with no errors and with music, on a
// 48 kHz device (the rate that once made music silent on Macs). The development page must do the same through the dev server.
// index.html in the root is not opened here: on a branch it is an older build, and on main `build.mjs --check` proves it is this one.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(import.meta.dirname, '../..');

/** Loudness of the music bus over `sec` seconds. */
const musicLevel = (page, sec = 2.5) => page.evaluate(async (sec) => {
  const { context, musicBus } = MAX.audio;
  const meter = context.createAnalyser(), data = new Float32Array(meter.fftSize);
  musicBus.connect(meter);
  let sum = 0, n = 0;
  for (const end = performance.now() + sec * 1000; performance.now() < end;) {
    meter.getFloatTimeDomainData(data);
    for (const v of data) sum += v * v;
    n += data.length;
    await new Promise((r) => setTimeout(r, 40));
  }
  musicBus.disconnect(meter);
  return { rms: Math.sqrt(sum / n), rate: context.sampleRate, state: context.state };
}, sec);

for (const name of ['built game from file://', 'development page from npm run dev']) {
  const built = name.startsWith('built');
  test(`${name} starts a shift`, async ({ page, context }) => {
    let target, server;
    if (built) { // alone in an empty folder, so a forgotten dependency cannot be found by accident
      const copy = test.info().outputPath('game.html');
      fs.copyFileSync(path.join(root, 'dist/max-cooking.html'), copy);
      target = pathToFileURL(copy).href;
    } else {
      server = await createServer({ root, logLevel: 'warn', server: { host: '127.0.0.1', port: 5199, strictPort: false } });
      await server.listen();
      target = server.resolvedUrls.local[0];
    }
    const errors = [], requests = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.text()} ${m.location().url}`); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => requests.push(r.url()));
    if (built) await context.setOffline(true);
    await page.addInitScript(() => {
      const Native = window.AudioContext;
      window.AudioContext = class extends Native { constructor(o) { super({ ...o, sampleRate: 48000 }); } };
    });
    await page.goto(target);

    // The first screen is the splash: sound is off until one press, and that press starts the title music.
    expect(await page.evaluate(() => [MAX.splash.state, MAX.audio.context.state])).toEqual(['wait', 'suspended']);
    await page.screenshot({ path: test.info().outputPath('splash.png') });
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => MAX.audio.context.state)).toBe('running');
    await expect.poll(() => page.evaluate(() => MAX.music.track)).toBe('title');
    expect((await musicLevel(page, 1.5)).rms).toBeGreaterThan(0.005);

    // Real key presses through the menus until the countdown is over and the chef can move.
    const playing = () => page.evaluate(() => MAX.game.mode === 'play' && !MAX.game.frozen && !MAX.ui.screen);
    await expect(async () => {
      if (!(await playing())) await page.keyboard.press('Enter');
      expect(await playing()).toBe(true);
    }).toPass({ timeout: 30_000, intervals: [700] });
    expect(await page.evaluate(() => MAX.ui.demo)).toBe(false);

    const x = await page.evaluate(() => MAX.game.chefs[0].x);
    await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await page.keyboard.up('KeyD');
    const moved = await page.evaluate(() => MAX.game.chefs[0].x);
    expect(moved).not.toBe(x);

    const music = await musicLevel(page);
    console.log(`  ${name}: music rms ${music.rms.toFixed(4)} at ${music.rate} Hz`);
    expect(music).toMatchObject({ rate: 48000, state: 'running' });
    expect(music.rms).toBeGreaterThan(0.005);
    expect(errors).toEqual([]);
    if (built) expect(requests.filter((u) => !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([target]);
    await page.screenshot({ path: test.info().outputPath('playing.png') });
    await server?.close();
  });
}
