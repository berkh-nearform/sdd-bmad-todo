import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createTodo,
  deleteTodo as deleteTodoApi,
  fetchTodos,
  updateTodo,
} from '../api/todos.js'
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
  const [pendingUncompleteIds, setPendingUncompleteIds] = useState<Set<string>>(
    () => new Set()
  )
  const pendingCompleteRef = useRef(new Set<string>())
  const pendingUncompleteRef = useRef(new Set<string>())
  const pendingDeleteRef = useRef(new Set<string>())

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
    setError(null)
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

    if (pendingCompleteRef.current.has(id)) return

    const target = todos.find((todo) => todo.id === id)
    if (!target || target.completed) return

    pendingCompleteRef.current.add(id)
    setPendingCompleteIds((prev) => new Set(prev).add(id))

    try {
      const updated = await updateTodo(id, { completed: true })
      pendingCompleteRef.current.delete(id)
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
      pendingCompleteRef.current.delete(id)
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

  const uncompleteTodo = useCallback(async (id: string) => {
    setError(null)

    if (pendingUncompleteRef.current.has(id)) return

    const target = todos.find((todo) => todo.id === id)
    if (!target || !target.completed) return

    pendingUncompleteRef.current.add(id)
    setPendingUncompleteIds((prev) => new Set(prev).add(id))

    try {
      const updated = await updateTodo(id, { completed: false })
      setTodos((current) =>
        current.map((todo) => (todo.id === id ? updated : todo))
      )
    } catch (err) {
      const message = toErrorMessage(err, LOAD_ERROR)
      setError(message)
      throw new Error(message, { cause: err })
    } finally {
      pendingUncompleteRef.current.delete(id)
      setPendingUncompleteIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [todos])

  const deleteTodo = useCallback(async (id: string) => {
    setError(null)

    if (pendingDeleteRef.current.has(id)) return

    const target = todos.find((todo) => todo.id === id)
    if (!target) return

    pendingDeleteRef.current.add(id)
    const snapshot = target

    setTodos((prev) => prev.filter((todo) => todo.id !== id))

    try {
      await deleteTodoApi(id)
    } catch (err) {
      setTodos((current) =>
        [...current, snapshot].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        )
      )
      const message = toErrorMessage(err, LOAD_ERROR)
      setError(message)
      throw new Error(message, { cause: err })
    } finally {
      pendingDeleteRef.current.delete(id)
    }
  }, [todos])

  const [showCompleted, setShowCompleted] = useState(false)

  const toggleShowCompleted = useCallback(() => {
    setShowCompleted((prev) => !prev)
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
    uncompleteTodo,
    deleteTodo,
    pendingUncompleteIds,
    showCompleted,
    toggleShowCompleted,
  }
}
