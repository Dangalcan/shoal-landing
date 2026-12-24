import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests of the exported site: run `npm run export` first. WebKit is
 * the engine of Safari. On macOS it is as near to Safari as Playwright gets,
 * so that is where CI runs it.
 */
const port = 4180;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  // Without a graphics card the hero takes its time, above all in WebKit.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tests/server.mjs ${port}`,
    port,
    reuseExistingServer: false,
  },
  projects: [
    // The installed Chrome, because Playwright's own Chromium may lack H.264.
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'chrome-phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'webkit-phone', use: { ...devices['iPhone 15'] } },
  ],
});
