import type { Server, Socket } from 'socket.io'
import { presenceJoin, presenceLeave, presenceHeartbeat, presenceCount } from '../redis.js'
import { logger } from '../utils/logger.js'

interface AuthedSocket extends Socket {
  data: {
    userId?: string | null
    username: string
    isAuthed: boolean
    joinedStreams?: Set<string>
  }
}

export function registerPresenceHandlers(io: Server, socket: AuthedSocket) {
  if (!socket.data.joinedStreams) socket.data.joinedStreams = new Set()

  const userKey = socket.data.userId || socket.id
  const username = socket.data.username

  socket.on('stream:join', async ({ streamId }: { streamId: string }) => {
    if (!streamId) return
    socket.join(`stream:${streamId}`)
    socket.data.joinedStreams!.add(streamId)
    try {
      const count = await presenceJoin(streamId, userKey, username)
      io.to(`stream:${streamId}`).emit('stream:viewer_count', { count })
      socket.to(`stream:${streamId}`).emit('user:joined', { username, userId: socket.data.userId || null })
    } catch (e) {
      logger.error({ e }, 'presenceJoin failed')
    }
  })

  socket.on('stream:leave', async ({ streamId }: { streamId: string }) => {
    if (!streamId) return
    socket.leave(`stream:${streamId}`)
    socket.data.joinedStreams!.delete(streamId)
    try {
      const count = await presenceLeave(streamId, userKey)
      io.to(`stream:${streamId}`).emit('stream:viewer_count', { count })
      io.to(`stream:${streamId}`).emit('user:left', { username, userId: socket.data.userId || null })
    } catch (e) {
      logger.error({ e }, 'presenceLeave failed')
    }
  })

  socket.on('presence:heartbeat', async ({ streamId }: { streamId: string }) => {
    if (!streamId) return
    try {
      const count = await presenceHeartbeat(streamId, userKey)
      // optionally emit back
      socket.emit('stream:viewer_count', { count })
    } catch (e) {
      logger.error({ e }, 'heartbeat failed')
    }
  })

  socket.on('disconnecting', async () => {
    const streams = Array.from(socket.data.joinedStreams || [])
    for (const streamId of streams) {
      try {
        const count = await presenceLeave(streamId, userKey)
        io.to(`stream:${streamId}`).emit('stream:viewer_count', { count })
        io.to(`stream:${streamId}`).emit('user:left', { username, userId: socket.data.userId || null })
      } catch {}
    }
  })
}
