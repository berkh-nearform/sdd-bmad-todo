import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useTodos } from './useTodos.js'
import * as todosApi from '../api/todos.js'

vi.mock('../api/todos.js', () => ({
  fetchTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
}))

function TestHarness() {
  const {
    todos,
    isLoading,
    loadError,
    error,
    refetch,
    addTodo,
    completeTodo,
    pendingCompleteIds,
    fadingCompleteIds,
  } = useTodos()
  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="error">{loadError ?? error ?? ''}</span>
      <span data-testid="count">{todos.length}</span>
      <span data-testid="active-count">
        {todos.filter((todo) => !todo.completed).length}
      </span>
      <span data-testid="pending">{String(pendingCompleteIds.has('1'))}</span>
      <span data-testid="fading">{String(fadingCompleteIds.has('1'))}</span>
      <button type="button" onClick={() => void refetch()}>
        Refetch
      </button>
      <button
        type="button"
        onClick={() => void addTodo('New task').catch(() => undefined)}
      >
        Add
      </button>
      <button
        type="button"
        onClick={() => void completeTodo('1').catch(() => undefined)}
      >
        Complete
      </button>
    </div>
  )
}

describe('useTodos', () => {
  beforeEach(() => {
    vi.mocked(todosApi.fetchTodos).mockReset()
    vi.mocked(todosApi.createTodo).mockReset()
    vi.mocked(todosApi.updateTodo).mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('loads todos on mount', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: '1',
        description: 'Test',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])

    render(<TestHarness />)

    expect(screen.getByTestId('loading')).toHaveTextContent('true')
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })
    expect(screen.getByTestId('count')).toHaveTextContent('1')
    expect(screen.getByTestId('error')).toHaveTextContent('')
  })

  it('sets error when initial fetch fails', async () => {
    vi.mocked(todosApi.fetchTodos).mockRejectedValue(new TypeError('Failed to fetch'))

    render(<TestHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })
    expect(screen.getByTestId('error')).toHaveTextContent(
      'Could not reach the server. Check your connection and try again.'
    )
    expect(screen.getByTestId('count')).toHaveTextContent('0')
  })

  it('refetch reloads todos without toggling isLoading', async () => {
    vi.mocked(todosApi.fetchTodos)
      .mockResolvedValueOnce([
        {
          id: '1',
          description: 'First',
          completed: false,
          createdAt: '2026-06-08T12:00:00.000Z',
        },
      ])
      .mockResolvedValueOnce([
        {
          id: '1',
          description: 'First',
          completed: false,
          createdAt: '2026-06-08T12:00:00.000Z',
        },
        {
          id: '2',
          description: 'Second',
          completed: false,
          createdAt: '2026-06-08T13:00:00.000Z',
        },
      ])

    const user = userEvent.setup()
    render(<TestHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })
    expect(screen.getByTestId('count')).toHaveTextContent('1')

    await user.click(screen.getByRole('button', { name: 'Refetch' }))

    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('2')
    })
    expect(screen.getByTestId('loading')).toHaveTextContent('false')
    expect(todosApi.fetchTodos).toHaveBeenCalledTimes(2)
  })

  it('addTodo appends created todo to state', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([])
    vi.mocked(todosApi.createTodo).mockResolvedValue({
      id: '2',
      description: 'New task',
      completed: false,
      createdAt: '2026-06-08T13:00:00.000Z',
    })

    render(<TestHarness />)
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('1')
    })
    expect(todosApi.createTodo).toHaveBeenCalledWith({ description: 'New task' })
  })

  it('completeTodo marks pending while API is in flight', async () => {
    let resolveUpdate: (value: {
      id: string
      description: string
      completed: boolean
      createdAt: string
    }) => void = () => undefined

    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: '1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveUpdate = resolve
        })
    )

    render(<TestHarness />)
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Complete' }))

    await waitFor(() => {
      expect(screen.getByTestId('pending')).toHaveTextContent('true')
    })
    expect(screen.getByTestId('active-count')).toHaveTextContent('1')
    expect(todosApi.updateTodo).toHaveBeenCalledWith('1', { completed: true })

    resolveUpdate({
      id: '1',
      description: 'Buy milk',
      completed: true,
      createdAt: '2026-06-08T12:00:00.000Z',
    })

    await waitFor(() => {
      expect(screen.getByTestId('pending')).toHaveTextContent('false')
    })
    expect(screen.getByTestId('fading')).toHaveTextContent('true')
    expect(screen.getByTestId('active-count')).toHaveTextContent('0')
  })

  it('completeTodo rolls back when update fails', async () => {
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([
      {
        id: '1',
        description: 'Buy milk',
        completed: false,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    vi.mocked(todosApi.updateTodo).mockRejectedValue(new Error('Server error'))

    render(<TestHarness />)
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Complete' }))

    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent('Server error')
    })
    expect(screen.getByTestId('active-count')).toHaveTextContent('1')
    expect(screen.getByTestId('pending')).toHaveTextContent('false')
    expect(screen.getByTestId('fading')).toHaveTextContent('false')
  })
})
