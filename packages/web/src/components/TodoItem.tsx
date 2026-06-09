import { useCallback, useEffect, useRef } from 'react'
import type { Todo } from '../types/todo.js'

const ARIA_DESCRIPTION_MAX_LENGTH = 80

function truncateForAria(text: string, maxLength = ARIA_DESCRIPTION_MAX_LENGTH): string {
  const chars = [...text]
  if (chars.length <= maxLength) return text
  return `${chars.slice(0, maxLength).join('')}…`
}

type TodoItemProps = {
  todo: Todo
  isPending?: boolean
  isFading?: boolean
  onComplete: (id: string) => Promise<void>
  onUncomplete?: (id: string) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  onFadeComplete?: (id: string) => void
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function TodoItem({
  todo,
  isPending = false,
  isFading = false,
  onComplete,
  onUncomplete,
  onDelete,
  onFadeComplete,
}: TodoItemProps) {
  const fadeStarted = useRef(false)
  const fadeCompleteCalled = useRef(false)
  const reduceMotion = prefersReducedMotion()
  const descriptionLabel = truncateForAria(todo.description)

  const notifyFadeComplete = useCallback(() => {
    if (fadeCompleteCalled.current) return
    fadeCompleteCalled.current = true
    onFadeComplete?.(todo.id)
  }, [onFadeComplete, todo.id])

  useEffect(() => {
    if (!isFading) {
      fadeStarted.current = false
      fadeCompleteCalled.current = false
      return
    }
    if (fadeStarted.current) return
    fadeStarted.current = true

    if (reduceMotion) {
      notifyFadeComplete()
      return
    }

    const timeoutId = window.setTimeout(() => {
      notifyFadeComplete()
    }, 200)

    return () => window.clearTimeout(timeoutId)
  }, [isFading, notifyFadeComplete, reduceMotion])

  const motionClass = reduceMotion ? '' : 'transition-opacity duration-150'

  return (
    <li
      className={`flex min-h-11 items-center gap-3 py-2 ${motionClass} ${
        isPending ? 'opacity-60' : ''
      } ${isFading ? 'opacity-0' : ''}`}
      onTransitionEnd={(event) => {
        if (isFading && event.propertyName === 'opacity') {
          notifyFadeComplete()
        }
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        disabled={isPending || isFading}
        onChange={() => {
          if (todo.completed) {
            if (!isPending && onUncomplete) {
              void onUncomplete(todo.id).catch(() => undefined)
            }
          } else if (!isPending && !isFading) {
            void onComplete(todo.id).catch(() => undefined)
          }
        }}
        aria-label={`Task: ${descriptionLabel}`}
        className="h-5 w-5 rounded border-[#E5E5E5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#404040]"
      />
      <span
        className={`flex-1 text-base ${
          todo.completed ? 'text-[#A3A3A3] line-through' : 'text-[#171717]'
        }`}
      >
        {todo.description}
      </span>
      {onDelete ? (
        <button
          type="button"
          onClick={() => {
            void onDelete(todo.id).catch(() => undefined)
          }}
          disabled={isPending}
          aria-label={`Delete task: ${descriptionLabel}`}
          className="text-sm text-[#DC2626] underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#404040] disabled:opacity-60"
        >
          Delete
        </button>
      ) : null}
    </li>
  )
}
