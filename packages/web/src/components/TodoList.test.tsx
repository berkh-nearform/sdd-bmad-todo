import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoList } from './TodoList.js'

const activeTodo = {
  id: '1',
  description: 'Buy milk',
  completed: false,
  createdAt: '2026-06-08T12:00:00.000Z',
}

const completedTodo = {
  id: '2',
  description: 'Done task',
  completed: true,
  createdAt: '2026-06-08T13:00:00.000Z',
}

describe('TodoList', () => {
  it('shows loading indicator', () => {
    render(<TodoList activeTodos={[]} isLoading={true} />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('shows empty state when there are no todos', () => {
    render(<TodoList activeTodos={[]} isLoading={false} />)
    expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
  })

  it('renders nothing when load failed', () => {
    const { container } = render(
      <TodoList activeTodos={[]} isLoading={false} hasLoadError={true} />
    )

    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByText('No tasks yet. Add one above.')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument()
  })

  it('renders active todos', () => {
    render(
      <TodoList isLoading={false} activeTodos={[activeTodo]} />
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
        activeTodos={[activeTodo]}
      />
    )

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    expect(onComplete).toHaveBeenCalledWith('1')
  })

  it('hides completed todos by default and shows count toggle', () => {
    render(
      <TodoList
        isLoading={false}
        activeTodos={[activeTodo]}
        completedTodos={[completedTodo]}
        completedCount={1}
        showCompleted={false}
        onToggleShowCompleted={vi.fn()}
      />
    )

    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show completed (1)' })
    ).toBeInTheDocument()
  })

  it('reveals completed todos with muted styling and reveal actions when expanded', () => {
    render(
      <TodoList
        isLoading={false}
        activeTodos={[activeTodo]}
        completedTodos={[completedTodo]}
        completedCount={1}
        showCompleted={true}
        onToggleShowCompleted={vi.fn()}
        onUncomplete={vi.fn().mockResolvedValue(undefined)}
        onDelete={vi.fn().mockResolvedValue(undefined)}
      />
    )

    expect(screen.getByText('Done task')).toBeInTheDocument()
    expect(screen.getByText('Done task')).toHaveClass('line-through')
    expect(screen.getByText('Done task')).toHaveClass('text-[#A3A3A3]')
    expect(
      screen.getByRole('checkbox', { name: 'Task: Done task' })
    ).toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: 'Task: Done task' })
    ).not.toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Delete task: Done task' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Hide completed' })
    ).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('button', { name: 'Hide completed' })
    ).toHaveAttribute('aria-controls', 'completed-todos-list')
  })

  it('hides completed todos when showCompleted becomes false', () => {
    const { rerender } = render(
      <TodoList
        isLoading={false}
        activeTodos={[activeTodo]}
        completedTodos={[completedTodo]}
        completedCount={1}
        showCompleted={true}
        onToggleShowCompleted={vi.fn()}
      />
    )

    expect(screen.getByText('Done task')).toBeInTheDocument()

    rerender(
      <TodoList
        isLoading={false}
        activeTodos={[activeTodo]}
        completedTodos={[completedTodo]}
        completedCount={1}
        showCompleted={false}
        onToggleShowCompleted={vi.fn()}
      />
    )

    expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show completed (1)' })
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows All clear empty state when every todo is completed', () => {
    render(
      <TodoList
        isLoading={false}
        activeTodos={[]}
        completedTodos={[completedTodo]}
        completedCount={1}
        showCompleted={false}
        onToggleShowCompleted={vi.fn()}
      />
    )

    expect(screen.getByText('All clear.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show completed (1)' })
    ).toBeInTheDocument()
    expect(screen.queryByText('No tasks yet. Add one above.')).not.toBeInTheDocument()
  })

  it('does not show toggle when there are no completed todos', () => {
    render(
      <TodoList
        isLoading={false}
        activeTodos={[activeTodo]}
        completedCount={0}
        showCompleted={false}
        onToggleShowCompleted={vi.fn()}
      />
    )

    expect(
      screen.queryByRole('button', { name: /Show completed/ })
    ).not.toBeInTheDocument()
  })
})
