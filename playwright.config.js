import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  use: { baseURL: process.env.PARTY_URL || 'http://127.0.0.1:4173', ...devices['iPhone 13'], browserName: 'chromium', launchOptions: { executablePath: 'C:/Users/不会调酒的X/AppData/Local/ms-playwright/chromium-1260/chrome-win64/chrome.exe' } },
  webServer: { command: 'npm run dev', url: 'http://127.0.0.1:4173', reuseExistingServer: true, timeout: 30_000 }
});
