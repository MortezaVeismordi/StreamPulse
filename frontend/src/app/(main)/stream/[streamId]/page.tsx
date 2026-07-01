'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useParams } from 'next/navigation'
import { VideoPlayer } from '@/components/stream/VideoPlayer'
import { LiveChat } from '@/components/chat/LiveChat'
import { StreamInfo } from '@/components/stream/StreamInfo'
import { ModerationPanel } from '@/components/stream/ModerationPanel'
import { Header } from '@/components/layout/Header'
import { useAuthStore } from '@/stores/authStore'
import type { Stream } from '@/types'

export default function StreamPage() {
  const { streamId } = useParams() as { streamId: string }
  const user = useAuthStore(s => s.user)
  const { data: stream, isLoading } = useQuery({
    queryKey: ['stream', streamId],
    queryFn: async () => (await api.get(`/streams/${streamId}/`)).data,
    refetchInterval: 30000,
  })
  const s: Stream | undefined = stream
  // Build HLS URL – API returns /live/{stream_key}.m3u8, serve via nginx
  const hlsBase = typeof window !== 'undefined' ? window.location.origin.replace(':3000', ':8088') : 'http://localhost:8088'
  const hlsUrl = s?.hls_playlist_url ? (s.hls_playlist_url.startsWith('http') ? s.hls_playlist_url : `${hlsBase}${s.hls_playlist_url}`) : ''
  
  const isOwner = user && s && user.username === s.streamer_username

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto p-4 grid lg:grid-cols-[1fr_360px] gap-4">
        <div className="min-w-0">
          <VideoPlayer src={hlsUrl} poster={s?.thumbnail_url || undefined} />
          {s ? <StreamInfo stream={s} /> : isLoading ? <div className="mt-3 h-20 bg-zinc-900 rounded animate-pulse" /> : null}
          {isOwner && (
            <div className="mt-4 max-w-sm">
              <ModerationPanel streamId={streamId} />
            </div>
          )}
        </div>
        <div>
          <LiveChat streamId={streamId} />
        </div>
      </div>
    </>
  )
}
