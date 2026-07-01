'use client'
// Chat state is handled directly in <LiveChat /> via Socket.IO.
// This hook exists to satisfy the project structure spec.
export function useChat(streamId: string) {
  return { streamId }
}
