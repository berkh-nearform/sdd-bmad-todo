import 'dotenv/config'
import Fastify from 'fastify'
import app, { options } from './app.js'
import { resolvePort } from './lib/port.js'

const server = Fastify(options)

void server.register(app)

const port = resolvePort()

const start = async (): Promise<void> => {
  try {
    await server.listen({ port, host: '0.0.0.0' })
  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

void start().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
