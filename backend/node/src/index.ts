import Fastify from 'fastify'
import cors from '@fastify/cors'
import { config } from './config.js'
import { logger } from './utils/logger.js'
import { connectRedis, redis, pubClient, presenceCount, presenceList } from './redis.js'
import { pool, testDb } from './db.js'
import { createSocketServer } from './socket.js'
import './services/emote.service.js' // warm cache

const fastify = Fastify({ logger: false })

await fastify.register(cors, { origin: config.corsOrigin, credentials: true })

// --- REST ---
fastify.get('/realtime/health', async () => ({ status: 'ok', service: 'node-realtime', ts: new Date().toISOString() }))

fastify.get('/realtime/stream/:streamId/viewers', async (req, reply) => {
  const { streamId } = req.params as any
  const count = await presenceCount(streamId)
  return { count }
})

fastify.get('/realtime/stream/:streamId/presence', async (req, reply) => {
  const { streamId } = req.params as any
  const list = await presenceList(streamId)
  return { count: list.length, viewers: list }
})

// Internal publish endpoint – Django calls this to push events to clients
// Header X-Publish-Secret must match NODE_PUBLISH_SECRET
fastify.post('/realtime/publish', async (req, reply) => {
  const secret = req.headers['x-publish-secret']
  if (secret !== config.publishSecret) {
    return reply.code(403).send({ error: 'forbidden' })
  }
  const body = req.body as any
  // body: { type, streamId?, userId?, payload }
  if (!body?.type) return reply.code(400).send({ error: 'type required' })
  // publish to redis so all node instances receive it
  await pubClient.publish('django_events', JSON.stringify(body))
  return { ok: true }
})

// start HTTP server
await connectRedis()
try { await testDb(); logger.info('Postgres connected') } catch (e) { logger.warn({ e }, 'Postgres not available – chat persistence disabled') }

await fastify.listen({ port: config.port, host: '0.0.0.0' })
logger.info(`Node realtime listening on ${config.port}`)

// Socket.IO – must be after fastify.listen to get httpServer
const io = await createSocketServer(fastify.server)

// graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM, shutting down')
  await io.close()
  await fastify.close()
  await pool.end()
  await redis.quit()
  process.exit(0)
})
