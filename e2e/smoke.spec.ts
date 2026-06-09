import { test, expect } from '@playwright/test'

test.skip(process.env.E2E_READY !== '1', 'Set E2E_READY=1 and run docker compose up first')

test('app loads at base URL', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/.+/)
})
