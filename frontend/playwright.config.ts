import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:8088',
    trace: 'on-first-retry',
  },
  webServer: process.env.CI ? undefined : undefined, // run `docker compose up` separately
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
