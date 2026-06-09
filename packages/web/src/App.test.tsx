import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.js'
import * as todosApi from './api/todos.js'

vi.mock('./api/todos.js', () => ({
  fetchTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
}))

function isBeforeInDocument(a: Node, b: Node): boolean {
  return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
}

describe('App', () => {
  beforeEach(() => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([])
    vi.mocked(todosApi.createTodo).mockReset()
    vi.mocked(todosApi.updateTodo).mockReset()
    vi.mocked(todosApi.deleteTodo).mockReset()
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
  })

  it('renders add input and empty state after load', async () => {
    render(<App />)
    expect(screen.getByLabelText('Add a task')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
    })
  })

  it('shows error banner when API is unreachable', async () => {
    vi.mocked(todosApi.fetchTodos).mockRejectedValue(new TypeError('Failed to fetch'))

    render(<App />)

    await waitFor(() => {
      expect(
        screen.getByText('Could not reach the server. Check your connection and try again.')
      ).toBeInTheDocument()
    })
  })

  it('clears error banner after Try again succeeds', async () => {
    vi.mocked(todosApi.fetchTodos)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce([])

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(
        screen.getByText('Could not reach the server. Check your connection and try again.')
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => {
      expect(
        screen.queryByText(
          'Could not reach the server. Check your connection and try again.'
        )
      ).not.toBeInTheDocument()
    })
    expect(vi.mocked(todosApi.fetchTodos).mock.calls.length).toBeGreaterThan(1)
    expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
  })

  it('shows show completed toggle when completed todos exist', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'older-active',
        description: 'Older active',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T14:00:00.000Z',
      },
      {
        id: 'newer-active',
        description: 'Newer active',
        completed: false,
        createdAt: '2026-06-08T13:00:00.000Z',
      },
    ])

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Newer active')).toBeInTheDocument()
    })

    expect(screen.getByText('Older active')).toBeInTheDocument()
    expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show completed (1)' })
    ).toBeInTheDocument()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Newer active')
    expect(items[1]).toHaveTextContent('Older active')
  })

  it('reveals and hides completed todos via toggle', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'active',
        description: 'Still going',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T13:00:00.000Z',
      },
    ])

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Still going')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Show completed (1)' }))

    await waitFor(() => {
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })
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

    await user.click(screen.getByRole('button', { name: 'Hide completed' }))

    await waitFor(() => {
      expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    })
  })

  it('adds a new todo to the list after Enter submit', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([])
    vi.mocked(todosApi.createTodo).mockResolvedValue({
      id: 'new-todo',
      description: 'Buy milk',
      completed: false,
      createdAt: '2026-06-08T15:00:00.000Z',
    })

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
    })

    await user.type(screen.getByLabelText('Add a task'), 'Buy milk{Enter}')

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })
    expect(screen.queryByText('No tasks yet. Add one above.')).not.toBeInTheDocument()
    expect(todosApi.createTodo).toHaveBeenCalledWith({ description: 'Buy milk' })
  })

  it('removes todo from active list after completion succeeds', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockResolvedValue({
      id: 'task-1',
      description: 'Buy milk',
      completed: true,
      createdAt: '2026-06-08T12:00:00.000Z',
    })

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    await waitFor(() => {
      expect(screen.queryByText('Buy milk')).not.toBeInTheDocument()
    })
    expect(todosApi.updateTodo).toHaveBeenCalledWith('task-1', { completed: true })
  })

  it('shows All clear state when all todos are completed', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('All clear.')).toBeInTheDocument()
    })
    expect(
      screen.getByRole('button', { name: 'Show completed (1)' })
    ).toBeInTheDocument()
  })

  it('moves completed todo to active list when uncompleted in reveal view', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'active',
        description: 'Still going',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T13:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockResolvedValue({
      id: 'completed',
      description: 'Done task',
      completed: false,
      createdAt: '2026-06-08T13:00:00.000Z',
    })

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Still going')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Show completed (1)' }))

    await waitFor(() => {
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('checkbox', { name: 'Task: Done task' }))

    await waitFor(() => {
      const items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('Done task')
      expect(items[1]).toHaveTextContent('Still going')
    })
    expect(todosApi.updateTodo).toHaveBeenCalledWith('completed', {
      completed: false,
    })
    expect(screen.getByText('Done task')).not.toHaveClass('line-through')
  })

  it('removes completed todo when delete succeeds in reveal view', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.deleteTodo).mockResolvedValue(undefined)

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('All clear.')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Show completed (1)' }))

    await waitFor(() => {
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })

    await user.click(
      screen.getByRole('button', { name: 'Delete task: Done task' })
    )

    await waitFor(() => {
      expect(screen.queryByText('Done task')).not.toBeInTheDocument()
    })
    expect(todosApi.deleteTodo).toHaveBeenCalledWith('completed')
    expect(
      screen.queryByRole('button', { name: 'Show completed (1)' })
    ).not.toBeInTheDocument()
  })

  it('restores deleted todo and shows error when delete fails', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'completed',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.deleteTodo).mockRejectedValue(new Error('Server error'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('All clear.')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Show completed (1)' }))

    await waitFor(() => {
      expect(screen.getByText('Done task')).toBeInTheDocument()
    })

    await user.click(
      screen.getByRole('button', { name: 'Delete task: Done task' })
    )

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument()
    })
    expect(screen.getByText('Done task')).toBeInTheDocument()
  })

  it('restores todo and shows error when completion fails', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockRejectedValue(new Error('Server error'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument()
    })
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Task: Buy milk' })).not.toBeDisabled()
  })

  it('does not render a page title heading', async () => {
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
    })

    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('renders add input before list content', async () => {
    render(<App />)

    const addInput = screen.getByLabelText('Add a task')

    await waitFor(() => {
      expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
    })

    const listContent = screen.getByText('No tasks yet. Add one above.')
    expect(isBeforeInDocument(addInput, listContent)).toBe(true)
  })

  it('renders add input before error banner when API is unreachable', async () => {
    vi.mocked(todosApi.fetchTodos).mockRejectedValue(new TypeError('Failed to fetch'))

    render(<App />)

    const addInput = screen.getByLabelText('Add a task')

    await waitFor(() => {
      expect(
        screen.getByText('Could not reach the server. Check your connection and try again.')
      ).toBeInTheDocument()
    })

    const banner = screen.getByRole('alert')
    expect(isBeforeInDocument(addInput, banner)).toBe(true)
  })

  it('tabs through add input, active checkbox, and show-completed toggle', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Active task',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
      {
        id: 'task-2',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T11:00:00.000Z',
      },
    ])

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Active task')).toBeInTheDocument()
    })

    await user.tab()
    expect(screen.getByLabelText('Add a task')).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('checkbox', { name: 'Task: Active task' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Show completed (1)' })).toHaveFocus()
  })

  it('tabs through reveal view controls when completed todos are shown', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Active task',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
      {
        id: 'task-2',
        description: 'Done task',
        completed: true,
        createdAt: '2026-06-08T11:00:00.000Z',
      },
    ])

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Active task')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Show completed (1)' }))

    await user.tab()
    expect(screen.getByLabelText('Add a task')).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('checkbox', { name: 'Task: Active task' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('checkbox', { name: 'Task: Done task' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Delete task: Done task' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Hide completed' })).toHaveFocus()
  })

  it('tabs to Try again when error banner is visible (load error)', async () => {
    vi.mocked(todosApi.fetchTodos).mockRejectedValue(new TypeError('Failed to fetch'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    })

    await user.tab()
    expect(screen.getByLabelText('Add a task')).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus()
  })

  it('tabs to Try again after active todo controls when mutation error banner is visible', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockRejectedValue(new Error('Server error'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    })

    // Explicitly focus the add input to start tab sequence from a known position
    screen.getByLabelText('Add a task').focus()

    await user.tab()
    expect(screen.getByRole('checkbox', { name: 'Task: Buy milk' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus()
  })

  it('renders list content before error banner when mutation fails', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: 'task-1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockRejectedValue(new Error('Server error'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('checkbox', { name: 'Task: Buy milk' }))

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument()
    })

    const listContent = screen.getByText('Buy milk')
    const banner = screen.getByRole('alert')
    expect(isBeforeInDocument(listContent, banner)).toBe(true)
  })
})
