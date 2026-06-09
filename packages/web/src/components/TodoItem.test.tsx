import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoItem } from './TodoItem.js'

const activeTodo = {
  id: '1',
  description: 'Buy milk',
  completed: false,
  createdAt: '2026-06-08T12:00:00.000Z',
}

describe('TodoItem', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('calls onComplete when checkbox is checked', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoItem todo={activeTodo} onComplete={onComplete} />
    )

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    expect(onComplete).toHaveBeenCalledWith('1')
  })

  it('shows pending state while completion is in flight', () => {
    render(
      <TodoItem
        todo={activeTodo}
        isPending={true}
        onComplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Task: Buy milk' })
    expect(checkbox).toBeDisabled()
    expect(checkbox.closest('li')).toHaveClass('opacity-60')
  })

  it('rolls back to interactive state when onComplete fails', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn().mockRejectedValue(new Error('Server error'))

    render(
      <TodoItem todo={activeTodo} onComplete={onComplete} />
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Task: Buy milk' })
    await user.click(checkbox)

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith('1')
    })

    expect(checkbox).not.toBeDisabled()
    expect(checkbox.closest('li')).not.toHaveClass('opacity-60')
  })

  it('does not call onComplete when already completed', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        onComplete={onComplete}
      />
    )

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    expect(onComplete).not.toHaveBeenCalled()
  })

  it('calls onFadeComplete immediately when reduced motion is preferred', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })

    const onFadeComplete = vi.fn()

    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        isFading={true}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onFadeComplete={onFadeComplete}
      />
    )

    expect(onFadeComplete).toHaveBeenCalledWith('1')
  })
})
