import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/cloud',
  timeout: 45_000,
  use: { baseURL: 'http://127.0.0.1:4175' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4175 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4175',
    env: {
      VITE_FIREBASE_API_KEY: 'demo-key',
      VITE_FIREBASE_APP_ID: 'demo-web',
      VITE_FIREBASE_PROJECT_ID: 'demo-pvr',
      VITE_FIREBASE_AUTH_DOMAIN: 'localhost',
      VITE_FIREBASE_EMULATORS: 'true',
    },
  },
});
