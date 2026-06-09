import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Fastify, { type FastifyInstance } from 'fastify'
import todos from './todos.js'

function createMockPrisma() {
  return {
    todo: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  }
}

describe('GET /api/todos', () => {
  let app: FastifyInstance
  let prisma: ReturnType<typeof createMockPrisma>

  beforeEach(async () => {
    prisma = createMockPrisma()
    app = Fastify({ logger: false })
    app.decorate('prisma', prisma as never)
    await app.register(todos)
    await app.ready()
  })

  afterEach(async () => {
    await app.close()
  })

  it('returns 200 with empty array when no todos exist', async () => {
    prisma.todo.findMany.mockResolvedValue([])

    const res = await app.inject({ method: 'GET', url: '/api/todos' })

    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.payload)).toEqual([])
    expect(prisma.todo.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    })
  })

  it('returns 200 with camelCase todos sorted by createdAt desc', async () => {
    const newer = new Date('2026-06-08T14:00:00.000Z')
    const older = new Date('2026-06-08T12:00:00.000Z')
    prisma.todo.findMany.mockResolvedValue([
      {
        id: 'uuid-newer',
        description: 'Newer task',
        completed: false,
        createdAt: newer,
        userId: null,
      },
      {
        id: 'uuid-older',
        description: 'Older task',
        completed: true,
        createdAt: older,
        userId: null,
      },
    ])

    const res = await app.inject({ method: 'GET', url: '/api/todos' })

    expect(res.statusCode).toBe(200)
    const body = JSON.parse(res.payload) as Array<Record<string, unknown>>
    expect(body).toEqual([
      {
        id: 'uuid-newer',
        description: 'Newer task',
        completed: false,
        createdAt: '2026-06-08T14:00:00.000Z',
      },
      {
        id: 'uuid-older',
        description: 'Older task',
        completed: true,
        createdAt: '2026-06-08T12:00:00.000Z',
      },
    ])
    for (const item of body) {
      expect(Object.keys(item).sort()).toEqual(['completed', 'createdAt', 'description', 'id'])
      expect(item).not.toHaveProperty('userId')
    }
  })
})

describe('POST /api/todos', () => {
  let app: FastifyInstance
  let prisma: ReturnType<typeof createMockPrisma>

  beforeEach(async () => {
    prisma = createMockPrisma()
    app = Fastify({ logger: false })
    app.decorate('prisma', prisma as never)
    await app.register(todos)
    await app.ready()
  })

  afterEach(async () => {
    await app.close()
  })

  it('returns 201 with created todo', async () => {
    const createdAt = new Date('2026-06-08T12:00:00.000Z')
    prisma.todo.create.mockResolvedValue({
      id: 'uuid-2',
      description: 'Buy milk',
      completed: false,
      createdAt,
      userId: null,
    })

    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: 'Buy milk' },
    })

    expect(res.statusCode).toBe(201)
    expect(JSON.parse(res.payload)).toEqual({
      id: 'uuid-2',
      description: 'Buy milk',
      completed: false,
      createdAt: '2026-06-08T12:00:00.000Z',
    })
    expect(prisma.todo.create).toHaveBeenCalledWith({
      data: { description: 'Buy milk' },
    })
  })

  it('trims description before persist', async () => {
    const createdAt = new Date('2026-06-08T12:00:00.000Z')
    prisma.todo.create.mockResolvedValue({
      id: 'uuid-3',
      description: 'Buy milk',
      completed: false,
      createdAt,
      userId: null,
    })

    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: '  Buy milk  ' },
    })

    expect(res.statusCode).toBe(201)
    expect(JSON.parse(res.payload).description).toBe('Buy milk')
    expect(prisma.todo.create).toHaveBeenCalledWith({
      data: { description: 'Buy milk' },
    })
  })

  it('returns 400 for empty description', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: '' },
    })

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.payload)).toEqual({ error: 'Description is required' })
    expect(prisma.todo.create).not.toHaveBeenCalled()
  })

  it('returns 400 for whitespace-only description', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: '   ' },
    })

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.payload)).toEqual({ error: 'Description is required' })
    expect(prisma.todo.create).not.toHaveBeenCalled()
  })

  it('returns 400 for description over 500 characters', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: 'a'.repeat(501) },
    })

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.payload)).toEqual({
      error: 'Description must be 500 characters or fewer',
    })
    expect(prisma.todo.create).not.toHaveBeenCalled()
  })
})

describe('PATCH /api/todos/:id', () => {
  let app: FastifyInstance
  let prisma: ReturnType<typeof createMockPrisma>
  const todoId = '550e8400-e29b-41d4-a716-446655440001'

  beforeEach(async () => {
    prisma = createMockPrisma()
    app = Fastify({ logger: false })
    app.decorate('prisma', prisma as never)
    await app.register(todos)
    await app.ready()
  })

  afterEach(async () => {
    await app.close()
  })

  it('returns 200 with updated todo when toggling completed to true', async () => {
    const createdAt = new Date('2026-06-08T12:00:00.000Z')
    prisma.todo.findUnique.mockResolvedValue({
      id: todoId,
      description: 'Buy milk',
      completed: false,
      createdAt,
      userId: null,
    })
    prisma.todo.update.mockResolvedValue({
      id: todoId,
      description: 'Buy milk',
      completed: true,
      createdAt,
      userId: null,
    })

    const res = await app.inject({
      method: 'PATCH',
      url: `/api/todos/${todoId}`,
      payload: { completed: true },
    })

    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.payload)).toEqual({
      id: todoId,
      description: 'Buy milk',
      completed: true,
      createdAt: '2026-06-08T12:00:00.000Z',
    })
    expect(prisma.todo.update).toHaveBeenCalledWith({
      where: { id: todoId },
      data: { completed: true },
    })
  })

  it('returns 200 with updated todo when toggling completed to false', async () => {
    const createdAt = new Date('2026-06-08T12:00:00.000Z')
    prisma.todo.findUnique.mockResolvedValue({
      id: todoId,
      description: 'Buy milk',
      completed: true,
      createdAt,
      userId: null,
    })
    prisma.todo.update.mockResolvedValue({
      id: todoId,
      description: 'Buy milk',
      completed: false,
      createdAt,
      userId: null,
    })

    const res = await app.inject({
      method: 'PATCH',
      url: `/api/todos/${todoId}`,
      payload: { completed: false },
    })

    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.payload)).toEqual({
      id: todoId,
      description: 'Buy milk',
      completed: false,
      createdAt: '2026-06-08T12:00:00.000Z',
    })
    expect(prisma.todo.findUnique).toHaveBeenCalledWith({ where: { id: todoId } })
    expect(prisma.todo.update).toHaveBeenCalledWith({
      where: { id: todoId },
      data: { completed: false },
    })
  })

  it('returns 404 when todo does not exist', async () => {
    prisma.todo.findUnique.mockResolvedValue(null)

    const res = await app.inject({
      method: 'PATCH',
      url: `/api/todos/${todoId}`,
      payload: { completed: true },
    })

    expect(res.statusCode).toBe(404)
    expect(JSON.parse(res.payload)).toEqual({ error: 'Todo not found' })
    expect(prisma.todo.update).not.toHaveBeenCalled()
  })

  it('returns 400 for empty body', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/todos/${todoId}`,
      payload: {},
    })

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.payload)).toEqual({ error: 'Bad Request' })
    expect(prisma.todo.findUnique).not.toHaveBeenCalled()
  })
})

describe('DELETE /api/todos/:id', () => {
  let app: FastifyInstance
  let prisma: ReturnType<typeof createMockPrisma>
  const todoId = '550e8400-e29b-41d4-a716-446655440002'

  beforeEach(async () => {
    prisma = createMockPrisma()
    app = Fastify({ logger: false })
    app.decorate('prisma', prisma as never)
    await app.register(todos)
    await app.ready()
  })

  afterEach(async () => {
    await app.close()
  })

  it('returns 204 with empty body on success', async () => {
    const createdAt = new Date('2026-06-09T10:00:00.000Z')
    prisma.todo.findUnique.mockResolvedValue({
      id: todoId,
      description: 'Task to delete',
      completed: false,
      createdAt,
      userId: null,
    })
    prisma.todo.delete.mockResolvedValue({
      id: todoId,
      description: 'Task to delete',
      completed: false,
      createdAt,
      userId: null,
    })

    const res = await app.inject({
      method: 'DELETE',
      url: `/api/todos/${todoId}`,
    })

    expect(res.statusCode).toBe(204)
    expect(res.payload).toBe('')
    expect(prisma.todo.findUnique).toHaveBeenCalledWith({ where: { id: todoId } })
    expect(prisma.todo.delete).toHaveBeenCalledWith({ where: { id: todoId } })
  })

  it('returns 404 when todo does not exist', async () => {
    prisma.todo.findUnique.mockResolvedValue(null)

    const res = await app.inject({
      method: 'DELETE',
      url: `/api/todos/${todoId}`,
    })

    expect(res.statusCode).toBe(404)
    expect(JSON.parse(res.payload)).toEqual({ error: 'Todo not found' })
    expect(prisma.todo.findUnique).toHaveBeenCalledWith({ where: { id: todoId } })
    expect(prisma.todo.delete).not.toHaveBeenCalled()
  })
})
