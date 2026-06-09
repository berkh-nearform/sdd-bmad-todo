import { defineConfig } from '@playwright/test'
import { E2E_SKIP_MESSAGE, isStackReady } from './stackReady.js'

const stackReady = await isStackReady()

if (stackReady) {
  process.env.E2E_STACK_READY = '1'
} else if (process.env.E2E_READY === '1') {
  process.env.E2E_STACK_READY = '1'
  console.warn(`E2E: E2E_READY=1 set but health check failed — running tests anyway`)
} else {
  console.log(`E2E: ${E2E_SKIP_MESSAGE} — skipping tests`)
}

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 10000,
  expect: { timeout: 5000 },
  retries: 1,
  use: {
    baseURL: 'http://localhost',
  },
})
