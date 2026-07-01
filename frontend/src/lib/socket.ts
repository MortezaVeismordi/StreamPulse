'use client'
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (socket?.connected) return socket
  const baseUrl = process.env.NEXT_PUBLIC_REALTIME_URL || 'http://localhost:8088/realtime'
  const url = baseUrl.replace(/\/realtime$/, '')
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
  
  if (socket) {
    socket.disconnect()
  }
  
  socket = io(url, {
    path: '/realtime/socket.io',
    transports: ['websocket'],
    auth: token ? { token } : {},
    reconnection: true,
    reconnectionDelay: 1000,
  })
  
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
