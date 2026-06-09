import { type Todo } from '@prisma/client'

export type TodoResponse = {
  id: string
  description: string
  completed: boolean
  createdAt: string
}

export function serializeTodo(todo: Todo): TodoResponse {
  return {
    id: todo.id,
    description: todo.description,
    completed: todo.completed,
    createdAt: todo.createdAt.toISOString(),
  }
}
