import fp from 'fastify-plugin'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { type FastifyPluginAsync } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient
  }
}

const prismaPlugin: FastifyPluginAsync = fp(async (fastify) => {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required')
  }

  const adapter = new PrismaPg({ connectionString })
  const prisma = new PrismaClient({ adapter })
  try {
    await prisma.$connect()
  } catch (err) {
    await prisma.$disconnect().catch(() => undefined)
    throw err
  }
  fastify.decorate('prisma', prisma)
  fastify.addHook('onClose', async () => {
    try {
      await prisma.$disconnect()
    } catch {
      // disconnect errors on shutdown are non-fatal
    }
  })
})

export default prismaPlugin
