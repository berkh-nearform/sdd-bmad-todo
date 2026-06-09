import { type FastifyPluginAsync } from 'fastify'

const health: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/api/health', async function (_request, reply) {
    return reply.status(200).send({ status: 'ok' })
  })
}

export default health
