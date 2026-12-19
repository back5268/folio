import { defineConfig } from '@playwright/test'

const dev = process.env.FOLIO_DEV === '1'
const external = process.env.FOLIO_BASE_URL
const port = dev ? 4189 : 4188
const baseURL = external || `http://127.0.0.1:${port}${dev ? '/' : '/folio/'}`

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.js',
  fullyParallel: true,
  workers: 3,
  timeout: 40000,
  use: {
    actionTimeout: 7000,
    baseURL,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: external
    ? undefined
    : {
        command: `npm run ${dev ? 'dev' : 'preview'} -- --host 127.0.0.1 --port ${port} --strictPort`,
        url: baseURL,
        reuseExistingServer: false,
      },
})
