'use client'
import { useEffect, useState } from 'react'
import { getSocket, disconnectSocket } from '@/lib/socket'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from '@/stores/authStore'

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const access = useAuthStore(s => s.access)

  useEffect(() => {
    const s = getSocket()
    setSocket(s)
    return () => {
      // keep socket alive across component unmounts – disconnect on auth change only
    }
  }, [access])

  return socket
}
