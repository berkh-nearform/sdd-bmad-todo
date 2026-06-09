import { type FastifyPluginAsync } from 'fastify'
import { sendError } from '../lib/errors.js'
import { serializeTodo } from '../lib/todo-serializer.js'
import {
  createTodoBodySchema,
  errorResponseSchema,
  todoResponseSchema,
  updateTodoBodySchema,
} from '../schemas/todo.js'

type CreateTodoBody = {
  description: string
}

type UpdateTodoBody = {
  completed?: boolean
  description?: string
}

const todos: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get(
    '/api/todos',
    {
      schema: {
        response: {
          200: {
            type: 'array',
            items: todoResponseSchema,
          },
        },
      },
    },
    async (_request, reply) => {
      const rows = await fastify.prisma.todo.findMany({
        orderBy: { createdAt: 'desc' },
      })
      return reply.status(200).send(rows.map(serializeTodo))
    }
  )

  fastify.post<{ Body: CreateTodoBody }>(
    '/api/todos',
    {
      schema: {
        body: createTodoBodySchema,
        response: {
          201: todoResponseSchema,
          400: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const description = request.body.description.trim()
      if (description.length === 0) {
        return sendError(reply, 400, 'Description is required')
      }
      if (description.length > 500) {
        return sendError(reply, 400, 'Description must be 500 characters or fewer')
      }

      const todo = await fastify.prisma.todo.create({
        data: { description },
      })
      return reply.status(201).send(serializeTodo(todo))
    }
  )

  fastify.patch<{ Params: { id: string }; Body: UpdateTodoBody }>(
    '/api/todos/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        body: updateTodoBodySchema,
        response: {
          200: todoResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const { completed, description } = request.body

      if (description !== undefined) {
        const trimmed = description.trim()
        if (trimmed.length === 0) {
          return sendError(reply, 400, 'Description is required')
        }
        if (trimmed.length > 500) {
          return sendError(reply, 400, 'Description must be 500 characters or fewer')
        }
      }

      const existing = await fastify.prisma.todo.findUnique({
        where: { id: request.params.id },
      })
      if (!existing) {
        return sendError(reply, 404, 'Todo not found')
      }

      const todo = await fastify.prisma.todo.update({
        where: { id: request.params.id },
        data: {
          ...(completed !== undefined ? { completed } : {}),
          ...(description !== undefined ? { description: description.trim() } : {}),
        },
      })
      return reply.status(200).send(serializeTodo(todo))
    }
  )

  fastify.delete<{ Params: { id: string } }>(
    '/api/todos/:id',
    {
      schema: {
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        response: {
          204: { type: 'null' },
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const existing = await fastify.prisma.todo.findUnique({
        where: { id: request.params.id },
      })
      if (!existing) {
        return sendError(reply, 404, 'Todo not found')
      }
      await fastify.prisma.todo.delete({ where: { id: request.params.id } })
      return reply.status(204).send()
    }
  )
}

export default todos
