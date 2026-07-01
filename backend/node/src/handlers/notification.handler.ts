import type { Server, Socket } from 'socket.io'

interface AuthedSocket extends Socket {
  data: { userId?: string | null; username: string; isAuthed: boolean }
}

// Clients auto-join their user room in socket.ts
// This handler is a placeholder for client-initiated notification actions
export function registerNotificationHandlers(io: Server, socket: AuthedSocket) {
  socket.on('notification:read', (_payload: { notificationId?: string }) => {
    // client-side ack only – persistence is via Django REST
  })
}
