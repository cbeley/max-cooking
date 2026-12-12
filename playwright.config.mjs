// End-to-end tests: the real game in a real browser, opened from file:// the way the client opens it.
import { defineConfig } from '@playwright/test';
import fs from 'node:fs';

// The dev container has Debian's Chromium; elsewhere use the one from `npx playwright install chromium`.
const system = process.env.CHROME || '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.js',
  outputDir: './test-results',
  forbidOnly: !!process.env.CI,
  workers: 1, // the game is timing-sensitive; parallel browsers starve each other
  timeout: 60_000,
  reporter: 'list',
  use: {
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    launchOptions: {
      ...(fs.existsSync(system) ? { executablePath: system } : {}),
      args: ['--no-sandbox'],
    },
  },
});
