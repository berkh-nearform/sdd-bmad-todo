import { useEffect, useRef } from 'react'
import type { Todo } from '../types/todo.js'

type TodoItemProps = {
  todo: Todo
  isPending?: boolean
  isFading?: boolean
  onComplete: (id: string) => Promise<void>
  onFadeComplete?: (id: string) => void
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function TodoItem({
  todo,
  isPending = false,
  isFading = false,
  onComplete,
  onFadeComplete,
}: TodoItemProps) {
  const fadeStarted = useRef(false)

  useEffect(() => {
    if (!isFading || fadeStarted.current) return
    fadeStarted.current = true

    if (prefersReducedMotion()) {
      onFadeComplete?.(todo.id)
      return
    }
  }, [isFading, onFadeComplete, todo.id])

  return (
    <li
      className={`flex min-h-11 items-center gap-3 py-2 transition-opacity duration-150 ${
        isPending ? 'opacity-60' : ''
      } ${isFading ? 'opacity-0' : ''}`}
      onTransitionEnd={(event) => {
        if (isFading && event.propertyName === 'opacity') {
          onFadeComplete?.(todo.id)
        }
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        disabled={isPending || isFading}
        onChange={() => {
          if (!todo.completed && !isPending && !isFading) {
            void onComplete(todo.id).catch(() => undefined)
          }
        }}
        aria-label={`Task: ${todo.description}`}
        className="h-5 w-5 rounded border-[#E5E5E5]"
      />
      <span className="text-base text-[#171717]">{todo.description}</span>
    </li>
  )
}
