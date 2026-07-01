'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { VodPlayer } from '@/components/stream/VodPlayer'

export default function VodPage() {
  const { vodId } = useParams() as { vodId: string }
  const { data: vod } = useQuery({
    queryKey: ['vod', vodId],
    queryFn: async () => (await api.get(`/vods/${vodId}/`)).data
  })
  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto p-4">
        <VodPlayer src={vod?.video_url || ''} poster={vod?.thumbnail_url} />
        <h1 className="text-xl font-bold mt-3">{vod?.title}</h1>
        <p className="text-zinc-400 text-sm">{vod?.streamer_username} • {vod?.view_count} views</p>
        <p className="text-zinc-300 mt-2">{vod?.description}</p>
      </div>
    </>
  )
}
