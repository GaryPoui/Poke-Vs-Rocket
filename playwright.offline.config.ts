import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/offline',
  timeout: 60_000,
  use: { baseURL: 'http://127.0.0.1:4174', viewport: { width: 640, height: 320 }, hasTouch: true, isMobile: true },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
    url: 'http://127.0.0.1:4174',
  },
});
