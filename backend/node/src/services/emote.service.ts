import { pool } from '../db.js'
import { redis } from '../redis.js'
import { logger } from '../utils/logger.js'
import type { Emote, EmoteOccurrence } from '../types/index.js'

let emoteMap = new Map<string, Emote>()
let lastLoad = 0

export async function loadEmotes(force = false) {
  const now = Date.now()
  if (!force && now - lastLoad < 5 * 60 * 1000 && emoteMap.size > 0) return emoteMap
  try {
    const res = await pool.query('SELECT name, image_url, is_global FROM chat_emote WHERE is_active = true')
    const map = new Map<string, Emote>()
    for (const row of res.rows) {
      map.set(row.name.toLowerCase(), { name: row.name, image_url: row.image_url, is_global: row.is_global })
    }
    emoteMap = map
    lastLoad = now
    logger.info({ count: map.size }, 'emotes loaded')
  } catch (e) {
    logger.error({ e }, 'failed loading emotes')
  }
  return emoteMap
}

export function parseEmotes(message: string): EmoteOccurrence[] {
  const out: EmoteOccurrence[] = []
  // match word tokens
  const re = /\b([A-Za-z0-9_]{2,30})\b/g
  let m: RegExpExecArray | null
  while ((m = re.exec(message)) !== null) {
    const name = m[1]
    const em = emoteMap.get(name.toLowerCase())
    if (em) {
      out.push({
        name: em.name,
        start: m.index,
        end: m.index + name.length,
        url: em.image_url
      })
    }
  }
  return out
}

// warm on import
loadEmotes().catch(()=>{})
setInterval(() => loadEmotes(true).catch(()=>{}), 5*60*1000)
