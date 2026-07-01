import { pool } from '../db.js'
import { isUserBannedCached, setUserBannedCache } from '../redis.js'
import { logger } from '../utils/logger.js'

export interface SaveChatMessageInput {
  streamId: string
  userId: string | null
  username: string
  message: string
  message_type?: string
}

export async function saveChatMessage(input: SaveChatMessageInput): Promise<number> {
  const res = await pool.query(
    `INSERT INTO chat_chatmessage (stream_id, user_id, username, message, message_type, is_deleted, created_at)
     VALUES ($1, $2, $3, $4, $5, false, NOW())
     RETURNING id`,
    [input.streamId, input.userId, input.username, input.message.slice(0,500), input.message_type || 'text']
  )
  return res.rows[0].id
}

export async function isUserBanned(streamId: string, userId: string): Promise<{banned: boolean, until?: number, reason?: string}> {
  // check cache first
  const cached = await isUserBannedCached(streamId, userId)
  if (cached) return cached

  try {
    const res = await pool.query(
      `SELECT action_type, reason, expires_at
       FROM moderation_moderationaction
       WHERE target_user_id = $1 AND (stream_id = $2 OR stream_id IS NULL)
         AND action_type IN ('ban','timeout')
         AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY created_at DESC LIMIT 1`,
      [userId, streamId]
    )
    if (res.rowCount === 0) {
      const result = { banned: false }
      await setUserBannedCache(streamId, userId, result, 30)
      return result
    }
    const row = res.rows[0]
    const until = row.expires_at ? new Date(row.expires_at).getTime() : undefined
    const result = { banned: true, until, reason: row.reason || undefined }
    const ttl = until ? Math.max(5, Math.floor((until - Date.now())/1000)) : 60
    await setUserBannedCache(streamId, userId, result, Math.min(ttl, 300))
    return result
  } catch (e) {
    logger.error({ e }, 'ban check failed')
    return { banned: false }
  }
}

export async function markMessageDeleted(messageId: number) {
  await pool.query('UPDATE chat_chatmessage SET is_deleted = true WHERE id = $1', [messageId])
}
