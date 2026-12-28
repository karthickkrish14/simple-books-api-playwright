import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://simple-books-api.click',
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
    },
  },
});
