import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4198';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'npm run cf:preview -- --host 127.0.0.1 --port 4198 --strictPort',
    url: baseURL,
  },
});
