import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import type { AuthUser } from '../types/index.js'

export function verifyJwtToken(token: string): AuthUser | null {
  try {
    const payload: any = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
    // djangorestframework-simplejwt default payload: {token_type, exp, iat, jti, user_id}
    const user_id = payload.user_id || payload.sub
    if (!user_id) return null
    return {
      user_id: String(user_id),
      username: payload.username || `user_${user_id}`,
      email: payload.email,
    }
  } catch {
    return null
  }
}

export function extractTokenFromHandshake(handshake: any): string | null {
  // socket.io auth: socket.handshake.auth.token
  // also support Authorization bearer header
  return handshake.auth?.token
    || handshake.auth?.access
    || (handshake.headers?.authorization?.startsWith('Bearer ') ? handshake.headers.authorization.slice(7) : null)
    || null
}
