import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoList } from './TodoList.js'

describe('TodoList', () => {
  it('shows loading indicator', () => {
    render(<TodoList todos={[]} isLoading={true} />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('shows empty state', () => {
    render(<TodoList todos={[]} isLoading={false} />)
    expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
  })

  it('renders nothing when load failed', () => {
    const { container } = render(
      <TodoList todos={[]} isLoading={false} hasLoadError={true} />
    )

    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByText('No tasks yet. Add one above.')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument()
  })

  it('renders active todos', () => {
    render(
      <TodoList
        isLoading={false}
        todos={[
          {
            id: '1',
            description: 'Buy milk',
            completed: false,
            createdAt: '2026-06-08T12:00:00.000Z',
          },
        ]}
      />
    )
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
  })

  it('calls onComplete when checkbox is checked', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoList
        isLoading={false}
        onComplete={onComplete}
        todos={[
          {
            id: '1',
            description: 'Buy milk',
            completed: false,
            createdAt: '2026-06-08T12:00:00.000Z',
          },
        ]}
      />
    )

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    expect(onComplete).toHaveBeenCalledWith('1')
  })
})
