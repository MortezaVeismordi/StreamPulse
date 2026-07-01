import type { Server as HttpServer } from 'http'
import { Server } from 'socket.io'
import { createAdapter } from '@socket.io/redis-adapter'
import { pubClient, subClient, redis } from './redis.js'
import { config } from './config.js'
import { logger } from './utils/logger.js'
import { verifyJwtToken, extractTokenFromHandshake } from './middleware/auth.middleware.js'
import { registerChatHandlers } from './handlers/chat.handler.js'
import { registerPresenceHandlers } from './handlers/presence.handler.js'
import { registerStreamHandlers } from './handlers/stream.handler.js'
import { registerNotificationHandlers } from './handlers/notification.handler.js'

export async function createSocketServer(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    path: '/realtime/socket.io',
    cors: { origin: config.corsOrigin, credentials: true }
  })

  io.adapter(createAdapter(pubClient, subClient))

  // auth middleware
  io.use(async (socket, next) => {
    const rawToken = extractTokenFromHandshake(socket.handshake)
    if (rawToken) {
      const user = verifyJwtToken(rawToken)
      if (user) {
        ;(socket.data as any).userId = user.user_id
        ;(socket.data as any).username = user.username
        ;(socket.data as any).isAuthed = true
        return next()
      }
    }
    // allow guest
    ;(socket.data as any).userId = null
    ;(socket.data as any).username = `guest_${socket.id.slice(0,6)}`
    ;(socket.data as any).isAuthed = false
    next()
  })

  io.on('connection', (socket) => {
    const data = socket.data as any
    logger.info({ id: socket.id, userId: data.userId, username: data.username }, 'socket connected')

    // join personal notification room if authed
    if (data.userId) {
      socket.join(`user:${data.userId}`)
    }

    registerPresenceHandlers(io, socket as any)
    registerChatHandlers(io, socket as any)
    registerStreamHandlers(io, socket as any)
    registerNotificationHandlers(io, socket as any)

    socket.on('disconnect', (reason) => {
      logger.info({ id: socket.id, reason }, 'socket disconnected')
    })
  })

  // Redis pub/sub bridge – Django events
  await subClient.subscribe('django_events', (message) => {
    try {
      const evt = JSON.parse(message)
      // evt: { type, streamId?, userId?, payload }
      if (evt.streamId) {
        io.to(`stream:${evt.streamId}`).emit(evt.type, evt.payload)
      }
      if (evt.userId) {
        io.to(`user:${evt.userId}`).emit(evt.type, evt.payload)
      }
      if (!evt.streamId && !evt.userId) {
        io.emit(evt.type, evt.payload)
      }
    } catch (e) {
      logger.error({ e }, 'failed to process django_event')
    }
  })

  logger.info('Socket.IO ready with Redis adapter')
  return io
}
