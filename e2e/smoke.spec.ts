import { test, expect } from '@playwright/test'
import { E2E_SKIP_MESSAGE } from './stackReady.js'

test.skip(process.env.E2E_STACK_READY !== '1', E2E_SKIP_MESSAGE)

test('app loads at base URL', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/.+/)
})
