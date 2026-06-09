import { useState } from 'react'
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

  it('truncates long descriptions in aria-label to 80 characters', () => {
    const longDescription = 'a'.repeat(81)

    render(
      <TodoItem
        todo={{ ...activeTodo, description: longDescription }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const expectedLabel = `Task: ${'a'.repeat(80)}…`
    expect(screen.getByRole('checkbox', { name: expectedLabel })).toBeInTheDocument()
  })

  it('does not truncate descriptions of exactly 80 characters', () => {
    const exactDescription = 'x'.repeat(80)

    render(
      <TodoItem
        todo={{ ...activeTodo, description: exactDescription }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    expect(screen.getByRole('checkbox', { name: `Task: ${'x'.repeat(80)}` })).toBeInTheDocument()
  })

  it('truncates long descriptions in delete button aria-label', () => {
    const longDescription = 'b'.repeat(81)

    render(
      <TodoItem
        todo={{ ...activeTodo, description: longDescription, completed: true }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onDelete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const expectedLabel = `Delete task: ${'b'.repeat(80)}…`
    expect(screen.getByRole('button', { name: expectedLabel })).toBeInTheDocument()
  })

  it('applies completed styling with line-through and ink-completed color', () => {
    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const description = screen.getByText('Buy milk')
    expect(description).toHaveClass('line-through')
    expect(description).toHaveClass('text-[#A3A3A3]')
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

  it('rolls back from pending to interactive state when onComplete fails', async () => {
    const user = userEvent.setup()
    let rejectComplete: (() => void) | undefined
    const onComplete = vi.fn().mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectComplete = () => reject(new Error('Server error'))
        })
    )

    function ControlledItem() {
      const [isPending, setIsPending] = useState(false)
      return (
        <TodoItem
          todo={activeTodo}
          isPending={isPending}
          onComplete={async (id) => {
            setIsPending(true)
            try {
              await onComplete(id)
            } catch {
              setIsPending(false)
            }
          }}
        />
      )
    }

    render(<ControlledItem />)

    const checkbox = screen.getByRole('checkbox', { name: 'Task: Buy milk' })
    await user.click(checkbox)

    await waitFor(() => {
      expect(checkbox).toBeDisabled()
      expect(checkbox.closest('li')).toHaveClass('opacity-60')
    })

    rejectComplete?.()

    await waitFor(() => {
      expect(checkbox).not.toBeDisabled()
      expect(checkbox.closest('li')).not.toHaveClass('opacity-60')
    })
  })

  it('does not call onComplete when already completed without onUncomplete', async () => {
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

  it('calls onUncomplete when unchecking a completed todo', async () => {
    const user = userEvent.setup()
    const onUncomplete = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onUncomplete={onUncomplete}
      />
    )

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    expect(onUncomplete).toHaveBeenCalledWith('1')
  })

  it('shows pending state while uncomplete is in flight', () => {
    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        isPending={true}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onUncomplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Task: Buy milk' })
    expect(checkbox).toBeDisabled()
    expect(checkbox.closest('li')).toHaveClass('opacity-60')
  })

  it('calls onDelete when delete button is clicked', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoItem
        todo={{ ...activeTodo, completed: true }}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onDelete={onDelete}
      />
    )

    await user.click(
      screen.getByRole('button', { name: 'Delete task: Buy milk' })
    )

    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('does not render delete button for active todos', () => {
    render(
      <TodoItem
        todo={activeTodo}
        onComplete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    expect(
      screen.queryByRole('button', { name: 'Delete task: Buy milk' })
    ).not.toBeInTheDocument()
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
