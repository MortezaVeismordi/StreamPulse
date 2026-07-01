'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import Link from 'next/link'

export default function UserVideosPage() {
  const { username } = useParams() as { username: string }
  const { data } = useQuery({
    queryKey: ['vods', username],
    queryFn: async () => {
      const r = await api.get(`/vods/?user=${username}`)
      return r.data.results || r.data
    }
  })
  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">{username}'s Videos</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data || []).map((v:any) => (
            <Link key={v.id} href={`/vod/${v.id}`} className="card p-3 hover:bg-zinc-800 block">
              <div className="aspect-video bg-zinc-800 rounded mb-2" />
              <div className="font-semibold">{v.title}</div>
              <div className="text-sm text-zinc-400">{v.view_count} views • {new Date(v.created_at).toLocaleDateString()}</div>
            </Link>
          ))}
          {!data?.length && <p className="text-zinc-500">No VODs yet.</p>}
        </div>
      </div>
    </>
  )
}
