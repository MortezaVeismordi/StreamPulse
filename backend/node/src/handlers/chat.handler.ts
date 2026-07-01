import type { Server, Socket } from 'socket.io'
import { checkRateLimit } from '../redis.js'
import { saveChatMessage, isUserBanned } from '../services/chat.service.js'
import { parseEmotes } from '../services/emote.service.js'
import { logger } from '../utils/logger.js'

interface AuthedSocket extends Socket {
  data: {
    userId?: string | null
    username: string
    isAuthed: boolean
  }
}

const typingThrottle = new Map<string, number>()

export function registerChatHandlers(io: Server, socket: AuthedSocket) {
  // chat:message
  socket.on('chat:message', async (payload: { streamId?: string, message?: string }, ack?: Function) => {
    try {
      const streamId = String(payload?.streamId || '')
      const rawMessage = String(payload?.message || '').trim()
      if (!streamId || !rawMessage) { ack?.({ ok: false, error: 'invalid' }); return }
      if (rawMessage.length > 500) { ack?.({ ok: false, error: 'too_long' }); return }

      const userId = socket.data.userId || null
      const username = socket.data.username || 'guest'
      const rateKey = userId || socket.id

      const allowed = await checkRateLimit(rateKey)
      if (!allowed) {
        socket.emit('chat:error', { code: 'rate_limited', message: 'Slow down' })
        ack?.({ ok: false, error: 'rate_limited' })
        return
      }

      // moderation check
      if (userId) {
        const ban = await isUserBanned(streamId, userId)
        if (ban.banned) {
          socket.emit('chat:error', { code: 'banned', reason: ban.reason })
          ack?.({ ok: false, error: 'banned' })
          return
        }
      }

      // command processing
      if (rawMessage.startsWith('!')) {
        // simple command echo – extend as needed
        const cmd = rawMessage.slice(1).split(' ')[0].toLowerCase()
        if (['sr','vote'].includes(cmd)) {
          // stub
        }
      }

      const emotes = parseEmotes(rawMessage)

      // persist
      let messageId: number
      try {
        messageId = await saveChatMessage({
          streamId,
          userId,
          username,
          message: rawMessage,
          message_type: 'text'
        })
      } catch (e) {
        logger.error({ e }, 'saveChatMessage failed')
        messageId = Date.now()
      }

      const out = {
        id: messageId,
        userId,
        username,
        message: rawMessage,
        badges: socket.data.isAuthed ? [] : [],
        emotes,
        timestamp: new Date().toISOString(),
        message_type: 'text'
      }

      io.to(`stream:${streamId}`).emit('chat:new', out)
      ack?.({ ok: true, id: messageId })
    } catch (e) {
      logger.error({ e }, 'chat:message handler error')
      ack?.({ ok: false, error: 'server_error' })
    }
  })

  // chat:typing
  socket.on('chat:typing', (payload: { streamId?: string }) => {
    const streamId = String(payload?.streamId || '')
    if (!streamId) return
    const key = `${socket.id}:${streamId}`
    const now = Date.now()
    const last = typingThrottle.get(key) || 0
    if (now - last < 2000) return
    typingThrottle.set(key, now)
    socket.to(`stream:${streamId}`).emit('chat:typing', {
      username: socket.data.username,
      streamId
    })
  })
}
