import type { Server, Socket } from 'socket.io'
// Placeholder for future stream-specific events (go_live alerts, etc.)
// Currently stream lifecycle is handled via presence.handler and Redis pub/sub

export function registerStreamHandlers(io: Server, socket: Socket) {
  // no-op for now – stream:join/leave handled in presence.handler
}
