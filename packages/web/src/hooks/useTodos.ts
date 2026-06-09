import { useCallback, useEffect, useState } from 'react'
import { createTodo, fetchTodos, updateTodo } from '../api/todos.js'
import type { Todo } from '../types/todo.js'

const LOAD_ERROR =
  'Could not reach the server. Check your connection and try again.'

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof TypeError) return LOAD_ERROR
  if (err instanceof Error && err.message) return err.message
  return fallback
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pendingCompleteIds, setPendingCompleteIds] = useState<Set<string>>(
    () => new Set()
  )
  const [fadingCompleteIds, setFadingCompleteIds] = useState<Set<string>>(
    () => new Set()
  )

  const loadTodos = useCallback(async (isInitial: boolean) => {
    setLoadError(null)
    if (isInitial) {
      setIsLoading(true)
    }
    try {
      const data = await fetchTodos()
      setTodos(data)
    } catch (err) {
      setLoadError(toErrorMessage(err, LOAD_ERROR))
    } finally {
      if (isInitial) {
        setIsLoading(false)
      }
    }
  }, [])

  const refetch = useCallback(async () => {
    await loadTodos(false)
  }, [loadTodos])

  const addTodo = useCallback(async (description: string) => {
    setError(null)
    try {
      const created = await createTodo({ description })
      setTodos((prev) => [created, ...prev])
      return created
    } catch (err) {
      const message = toErrorMessage(err, LOAD_ERROR)
      setError(message)
      throw new Error(message, { cause: err })
    }
  }, [])

  const completeTodo = useCallback(async (id: string) => {
    setError(null)

    const target = todos.find((todo) => todo.id === id)
    if (!target || target.completed) return

    setPendingCompleteIds((prev) => new Set(prev).add(id))

    try {
      const updated = await updateTodo(id, { completed: true })
      setPendingCompleteIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setFadingCompleteIds((prev) => new Set(prev).add(id))
      setTodos((current) =>
        current.map((todo) => (todo.id === id ? updated : todo))
      )
    } catch (err) {
      setPendingCompleteIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      const message = toErrorMessage(err, LOAD_ERROR)
      setError(message)
      throw new Error(message, { cause: err })
    }
  }, [todos])

  const clearFadeComplete = useCallback((id: string) => {
    setFadingCompleteIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-only initial fetch
    void loadTodos(true)
  }, [loadTodos])

  return {
    todos,
    isLoading,
    loadError,
    error,
    refetch,
    addTodo,
    completeTodo,
    pendingCompleteIds,
    fadingCompleteIds,
    clearFadeComplete,
  }
}
