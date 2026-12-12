// The client double-clicks a file, offline. Both the source page and the one-file build must start a shift that way,
// with no errors and with music, on a 48 kHz device (the rate that once made music silent on Macs).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(__dirname, '../..');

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

for (const [name, file] of [['source index.html', 'index.html'], ['built max-cooking.html', 'dist/max-cooking.html']]) {
  test(`${name} starts a shift from file://`, async ({ page, context }) => {
    let target = path.join(root, file);
    if (file.startsWith('dist/')) { // alone in an empty folder, so a forgotten dependency cannot be found by accident
      const copy = test.info().outputPath('game.html');
      fs.copyFileSync(target, copy);
      target = copy;
    }
    const errors = [], requests = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => requests.push(r.url()));
    await context.setOffline(true);
    await page.addInitScript(() => {
      const Native = window.AudioContext;
      window.AudioContext = class extends Native { constructor(o) { super({ ...o, sampleRate: 48000 }); } };
    });
    await page.goto(pathToFileURL(target).href);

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
    expect(requests.filter((u) => !u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([]);
    if (file.startsWith('dist/')) expect(requests.filter((u) => u.startsWith('file:'))).toHaveLength(1);
    await page.screenshot({ path: test.info().outputPath('playing.png') });
  });
}
