// Unit tests: plain Node, no DOM. Browser tests live in tests/e2e and run with Playwright.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    globalSetup: ['tools/build.mjs'], // builds the game once, before the test files start in parallel
  },
});
