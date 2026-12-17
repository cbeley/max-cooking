// Unit tests: plain Node, no DOM. Browser tests live in tests/e2e and run with Playwright.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    testTimeout: 30000, // whole simulated shifts and duels take 1 to 3 s here, over 5 s (the default) on GitHub's smaller machines
    globalSetup: ['tools/build.mjs'], // builds the game once, before the test files start in parallel
  },
});
