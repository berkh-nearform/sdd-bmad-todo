export type Todo = {
  id: string
  description: string
  completed: boolean
  createdAt: string
}

export type CreateTodoInput = {
  description: string
}

export type UpdateTodoInput = {
  completed?: boolean
  description?: string
}
