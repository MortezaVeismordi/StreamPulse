import { config } from '../config.js'
import { logger } from '../utils/logger.js'

export async function fetchStreamMeta(streamId: string) {
  try {
    const res = await fetch(`${config.djangoApiUrl}/streams/${streamId}/`, { headers: { 'Accept': 'application/json' }})
    if (!res.ok) return null
    return await res.json()
  } catch (e) {
    logger.warn({ e, streamId }, 'fetchStreamMeta failed')
    return null
  }
}

export async function validateStreamKey(streamKey: string): Promise<boolean> {
  // Stream key validation is done by SRS via Django hook, not needed here
  return true
}
