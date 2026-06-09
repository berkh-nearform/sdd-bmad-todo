import { describe, it, expect, afterEach } from 'vitest'
import Fastify, { type FastifyInstance } from 'fastify'
import health from './health.js'

describe('GET /api/health', () => {
  let app: FastifyInstance

  afterEach(async () => {
    await app?.close()
  })

  it('returns 200 with { status: "ok" }', async () => {
    app = Fastify({ logger: false })
    await app.register(health)
    await app.ready()

    const res = await app.inject({ method: 'GET', url: '/api/health' })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.payload)).toEqual({ status: 'ok' })
  })
})
