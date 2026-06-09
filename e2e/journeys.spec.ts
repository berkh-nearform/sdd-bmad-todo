import { test, expect } from '@playwright/test'
import { E2E_SKIP_MESSAGE } from './stackReady.js'

test.skip(process.env.E2E_STACK_READY !== '1', E2E_SKIP_MESSAGE)

// Journeys share one database — run serially so beforeEach cleanup stays isolated.
test.describe.configure({ mode: 'serial' })

async function resetTodos(request: import('@playwright/test').APIRequestContext) {
  const res = await request.get('/api/todos')
  if (!res.ok()) {
    throw new Error(
      `API unavailable at /api/todos (${res.status()}). Run \`docker compose up -d --wait\`.`
    )
  }
  const todos = (await res.json()) as Array<{ id: string }>
  await Promise.all(todos.map((t) => request.delete(`/api/todos/${t.id}`)))
}

// Clean the database before each test so every journey starts from a known state.
test.beforeEach(async ({ request }) => {
  await resetTodos(request)
})

// ─── Journey 1: Empty state ──────────────────────────────────────────────────

test('empty state — shows no-tasks message when list is empty', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('No tasks yet. Add one above.')).toBeVisible()
})

// ─── Journey 2: Create todo ──────────────────────────────────────────────────

test('create todo — new task appears in active list', async ({ page }) => {
  await page.goto('/')
  const input = page.getByPlaceholder('Add a task…')
  await input.fill('Buy milk')
  await input.press('Enter')

  await expect(page.getByText('Buy milk')).toBeVisible()
  await expect(input).toHaveValue('')
})

// ─── Journey 3: Complete todo ────────────────────────────────────────────────

test('complete todo — item leaves active list immediately', async ({ page }) => {
  await page.goto('/')
  const input = page.getByPlaceholder('Add a task…')
  await input.fill('Walk the dog')
  await input.press('Enter')

  await expect(page.getByText('Walk the dog')).toBeVisible()

  const checkbox = page.getByRole('checkbox', { name: /Task: Walk the dog/ })
  await checkbox.click()

  // Item fades out (200ms animation) then is removed from active list
  await expect(page.getByText('Walk the dog')).not.toBeVisible()

  // All-clear or show-completed appears after last active todo is completed
  const allClearOrToggle = page
    .getByText('All clear.')
    .or(page.getByRole('button', { name: /Show completed/ }))
  await expect(allClearOrToggle.first()).toBeVisible()
})

// ─── Journey 4: Show/hide completed ─────────────────────────────────────────

test('show/hide completed — toggle reveals and hides completed items', async ({ page }) => {
  await page.goto('/')
  const input = page.getByPlaceholder('Add a task…')
  await input.fill('Read a book')
  await input.press('Enter')
  await expect(page.getByText('Read a book')).toBeVisible()

  // Complete the todo
  const checkbox = page.getByRole('checkbox', { name: /Task: Read a book/ })
  await checkbox.click()
  await expect(page.getByText('Read a book')).not.toBeVisible()

  // Reveal completed
  const showBtn = page.getByRole('button', { name: /Show completed/ })
  await expect(showBtn).toBeVisible()
  await showBtn.click()

  // Completed todo appears with strikethrough and muted styling
  const completedItem = page.getByText('Read a book')
  await expect(completedItem).toBeVisible()
  await expect(completedItem).toHaveClass(/line-through/)
  await expect(completedItem).toHaveClass(/text-\[#A3A3A3\]/)

  // Hide completed again
  const hideBtn = page.getByRole('button', { name: 'Hide completed' })
  await hideBtn.click()
  await expect(page.getByText('Read a book')).not.toBeVisible()
})

// ─── Journey 5: Delete todo ──────────────────────────────────────────────────

test('delete todo — completed item is permanently removed', async ({ page }) => {
  await page.goto('/')
  const input = page.getByPlaceholder('Add a task…')
  await input.fill('Clean the garage')
  await input.press('Enter')
  await expect(page.getByText('Clean the garage')).toBeVisible()

  // Complete it
  const checkbox = page.getByRole('checkbox', { name: /Task: Clean the garage/ })
  await checkbox.click()
  await expect(page.getByText('Clean the garage')).not.toBeVisible()

  // Reveal completed and delete
  const showBtn = page.getByRole('button', { name: /Show completed/ })
  await showBtn.click()
  await expect(page.getByText('Clean the garage')).toBeVisible()

  const deleteBtn = page.getByRole('button', { name: /Delete task: Clean the garage/ })
  await deleteBtn.click()

  await expect(page.getByText('Clean the garage')).not.toBeVisible()

  // Verify deletion persists after reload
  await page.reload()
  await expect(page.getByText('Clean the garage')).not.toBeVisible()
})

// ─── Journey 6: API error recovery ──────────────────────────────────────────

test('API error recovery — ErrorBanner appears with retry affordance', async ({ page }) => {
  // Abort the initial list fetch to simulate an unreachable server (TypeError → load-error copy)
  await page.route('/api/todos', (route) => route.abort('failed'))

  await page.goto('/')

  await expect(
    page.getByText('Could not reach the server. Check your connection and try again.')
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})
