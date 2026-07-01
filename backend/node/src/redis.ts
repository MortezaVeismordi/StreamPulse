import { createClient } from 'redis'
import { config } from './config.js'
import { logger } from './utils/logger.js'

export const redis = createClient({ url: config.redisUrl })
export const pubClient = redis.duplicate()
export const subClient = redis.duplicate()

export async function connectRedis() {
  await redis.connect()
  await pubClient.connect()
  await subClient.connect()
  logger.info('Redis connected')
}

// Presence using Sorted Set: key presence:{streamId}, score = timestamp, member = userId
const PRESENCE_TTL_SEC = 60

export async function presenceJoin(streamId: string, userKey: string, username?: string) {
  const key = `presence:${streamId}`
  const now = Date.now()
  await redis.zAdd(key, { score: now, value: userKey })
  if (username) {
    await redis.hSet(`presence_names:${streamId}`, userKey, username)
  }
  await redis.expire(key, 120)
  await redis.expire(`presence_names:${streamId}`, 120)
  return await presenceCount(streamId)
}

export async function presenceLeave(streamId: string, userKey: string) {
  const key = `presence:${streamId}`
  await redis.zRem(key, userKey)
  await redis.hDel(`presence_names:${streamId}`, userKey)
  return await presenceCount(streamId)
}

export async function presenceHeartbeat(streamId: string, userKey: string) {
  const key = `presence:${streamId}`
  const now = Date.now()
  await redis.zAdd(key, { score: now, value: userKey })
  // prune old
  await redis.zRemRangeByScore(key, 0, now - PRESENCE_TTL_SEC * 1000)
  await redis.expire(key, 120)
  return await presenceCount(streamId)
}

export async function presenceCount(streamId: string) {
  const key = `presence:${streamId}`
  const now = Date.now()
  await redis.zRemRangeByScore(key, 0, now - PRESENCE_TTL_SEC * 1000)
  return await redis.zCard(key)
}

export async function presenceList(streamId: string) {
  const key = `presence:${streamId}`
  const now = Date.now()
  await redis.zRemRangeByScore(key, 0, now - PRESENCE_TTL_SEC * 1000)
  const members = await redis.zRange(key, 0, -1)
  const names = members.length ? await redis.hmGet(`presence_names:${streamId}`, members) : []
  return members.map((id, i) => ({ id, username: names[i] || null }))
}

// Rate limit: 10 messages per 2 seconds (5/sec avg, burst 10)
export async function checkRateLimit(userKey: string) {
  const key = `chatrl:${userKey}`
  const count = await redis.incr(key)
  if (count === 1) {
    await redis.expire(key, 2)
  }
  const max = config.chatBurst
  return count <= max
}

// Moderation cache
export async function isUserBannedCached(streamId: string, userId: string): Promise<{banned: boolean, until?: number, reason?: string} | null> {
  const key = `mod:${streamId}:${userId}`
  const val = await redis.get(key)
  if (!val) return null
  try { return JSON.parse(val) } catch { return null }
}

export async function setUserBannedCache(streamId: string, userId: string, data: any, ttlSec: number) {
  const key = `mod:${streamId}:${userId}`
  await redis.setEx(key, ttlSec, JSON.stringify(data))
}

export async function clearUserBanCache(streamId: string, userId: string) {
  await redis.del(`mod:${streamId}:${userId}`)
}
