import { TodoItem } from './TodoItem.js'
import type { Todo } from '../types/todo.js'

type TodoListProps = {
  activeTodos: Todo[]
  completedTodos?: Todo[]
  completedCount?: number
  showCompleted?: boolean
  onToggleShowCompleted?: () => void
  isLoading: boolean
  hasLoadError?: boolean
  pendingCompleteIds?: Set<string>
  pendingUncompleteIds?: Set<string>
  fadingCompleteIds?: Set<string>
  onComplete?: (id: string) => Promise<void>
  onUncomplete?: (id: string) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  onFadeComplete?: (id: string) => void
}

function ShowCompletedToggle({
  showCompleted,
  completedCount,
  onToggle,
  controlsId,
}: {
  showCompleted: boolean
  completedCount: number
  onToggle: () => void
  controlsId: string
}) {
  const label = showCompleted
    ? 'Hide completed'
    : `Show completed (${completedCount})`

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={showCompleted}
      aria-controls={controlsId}
      className="mt-3 text-sm text-[#737373] underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#404040]"
    >
      {label}
    </button>
  )
}

export function TodoList({
  activeTodos,
  completedTodos = [],
  completedCount = 0,
  showCompleted = false,
  onToggleShowCompleted,
  isLoading,
  hasLoadError = false,
  pendingCompleteIds,
  pendingUncompleteIds,
  fadingCompleteIds,
  onComplete,
  onUncomplete,
  onDelete,
  onFadeComplete,
}: TodoListProps) {
  if (isLoading) {
    return <p className="text-sm text-[#737373]">Loading…</p>
  }

  if (hasLoadError) {
    return null
  }

  const hasActiveTodos = activeTodos.length > 0
  const hasCompletedTodos = completedCount > 0
  const completedListId = 'completed-todos-list'
  const toggle =
    hasCompletedTodos && onToggleShowCompleted ? (
      <ShowCompletedToggle
        showCompleted={showCompleted}
        completedCount={completedCount}
        onToggle={onToggleShowCompleted}
        controlsId={completedListId}
      />
    ) : null

  if (!hasActiveTodos && !hasCompletedTodos) {
    return (
      <p className="text-sm text-[#737373]">No tasks yet. Add one above.</p>
    )
  }

  if (!hasActiveTodos && hasCompletedTodos && !showCompleted) {
    return (
      <div>
        <p className="text-sm text-[#737373]">All clear.</p>
        {toggle}
      </div>
    )
  }

  return (
    <div>
      {hasActiveTodos ? (
        <ul className="divide-y divide-[#E5E5E5]">
          {activeTodos.map((todo) => (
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
      ) : null}
      {!showCompleted && hasActiveTodos && toggle}
      {showCompleted && hasCompletedTodos ? (
        <>
          <ul
            id={completedListId}
            className={`divide-y divide-[#E5E5E5] ${
              hasActiveTodos ? 'mt-4 border-t border-[#E5E5E5] pt-2' : ''
            }`}
          >
            {completedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                isPending={pendingUncompleteIds?.has(todo.id)}
                onComplete={onComplete ?? (async () => undefined)}
                onUncomplete={onUncomplete}
                onDelete={onDelete}
              />
            ))}
          </ul>
          {toggle}
        </>
      ) : null}
    </div>
  )
}
