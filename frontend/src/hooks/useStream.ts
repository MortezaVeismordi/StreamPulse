'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useStream(streamId: string) {
  return useQuery({
    queryKey: ['stream', streamId],
    queryFn: async () => (await api.get(`/streams/${streamId}/`)).data,
    enabled: !!streamId,
  })
}
