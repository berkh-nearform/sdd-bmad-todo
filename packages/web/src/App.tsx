import { AddTodoForm } from './components/AddTodoForm.js'
import { ErrorBanner } from './components/ErrorBanner.js'
import { TodoList } from './components/TodoList.js'
import { useTodos } from './hooks/useTodos.js'

function App() {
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
    clearFadeComplete,
  } = useTodos()
  const activeTodos = todos
    .filter((todo) => !todo.completed || fadingCompleteIds.has(todo.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="min-h-screen bg-[#FAFAFA] px-4 py-12">
      <main className="mx-auto w-full max-w-[480px]">
        {loadError || error ? (
          <ErrorBanner
            message={loadError ?? error ?? ''}
            onRetry={() => void refetch()}
          />
        ) : null}
        <AddTodoForm
          onAdd={async (description) => {
            await addTodo(description)
          }}
        />
        <TodoList
          todos={activeTodos}
          isLoading={isLoading}
          hasLoadError={!!loadError && !isLoading}
          pendingCompleteIds={pendingCompleteIds}
          fadingCompleteIds={fadingCompleteIds}
          onComplete={completeTodo}
          onFadeComplete={clearFadeComplete}
        />
      </main>
    </div>
  )
}

export default App
