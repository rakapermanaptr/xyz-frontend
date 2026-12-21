import { defineConfig } from '@playwright/test';

/**
 * E2E against a running stack: frontend (npm run dev, :5173) + backend API (:3000) + dev DB.
 * The suite WRITES to the dev database (new master data and documents each run).
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '*.spec.ts',
  timeout: 15 * 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  // Login is rate-limited to 5/min per IP: never retry automatically.
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 15_000,
  },
});
