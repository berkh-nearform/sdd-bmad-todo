export const todoResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    description: { type: 'string' },
    completed: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' },
  },
  required: ['id', 'description', 'completed', 'createdAt'],
  additionalProperties: false,
} as const

export const createTodoBodySchema = {
  type: 'object',
  properties: {
    description: { type: 'string' },
  },
  required: ['description'],
  additionalProperties: false,
} as const

export const updateTodoBodySchema = {
  type: 'object',
  properties: {
    completed: { type: 'boolean' },
    description: { type: 'string' },
  },
  minProperties: 1,
  additionalProperties: false,
} as const

export const errorResponseSchema = {
  type: 'object',
  properties: {
    error: { type: 'string' },
  },
  required: ['error'],
  additionalProperties: false,
} as const
