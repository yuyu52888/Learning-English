import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173/english-quest-pwa/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: 'npm run build -- --base=/english-quest-pwa/ && npm run preview -- --host 127.0.0.1 --port 4173 --base=/english-quest-pwa/',
    url: 'http://127.0.0.1:4173/english-quest-pwa/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
