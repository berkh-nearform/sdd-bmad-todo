import { TodoItem } from './TodoItem.js'
import type { Todo } from '../types/todo.js'

type TodoListProps = {
  todos: Todo[]
  isLoading: boolean
  hasLoadError?: boolean
  pendingCompleteIds?: Set<string>
  fadingCompleteIds?: Set<string>
  onComplete?: (id: string) => Promise<void>
  onFadeComplete?: (id: string) => void
}

export function TodoList({
  todos,
  isLoading,
  hasLoadError = false,
  pendingCompleteIds,
  fadingCompleteIds,
  onComplete,
  onFadeComplete,
}: TodoListProps) {
  if (isLoading) {
    return <p className="text-sm text-[#737373]">Loading…</p>
  }

  if (hasLoadError) {
    return null
  }

  if (todos.length === 0) {
    return <p className="text-sm text-[#737373]">No tasks yet. Add one above.</p>
  }

  return (
    <ul className="divide-y divide-[#E5E5E5]">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isPending={pendingCompleteIds?.has(todo.id)}
          isFading={fadingCompleteIds?.has(todo.id)}
          onComplete={onComplete ?? (async () => undefined)}
          onFadeComplete={onFadeComplete}
        />
      ))}
    </ul>
  )
}
