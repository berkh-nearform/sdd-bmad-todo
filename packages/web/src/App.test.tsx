import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.js'
import * as todosApi from './api/todos.js'

vi.mock('./api/todos.js', () => ({
  fetchTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
}))

describe('App', () => {
  beforeEach(() => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([])
    vi.mocked(todosApi.createTodo).mockReset()
    vi.mocked(todosApi.updateTodo).mockReset()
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

  it('shows only active todos sorted newest first', async () => {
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

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Newer active')
    expect(items[1]).toHaveTextContent('Older active')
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
})
