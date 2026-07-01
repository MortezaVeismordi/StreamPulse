'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { StreamCard } from '@/components/stream/StreamCard'
import { Header } from '@/components/layout/Header'
import { useParams } from 'next/navigation'

export default function CategoryPage() {
  const { slug } = useParams() as { slug: string }
  const { data: cat } = useQuery({
    queryKey: ['category', slug],
    queryFn: async () => (await api.get(`/categories/${slug}/`)).data
  })
  const { data: streams } = useQuery({
    queryKey: ['category-streams', slug],
    queryFn: async () => {
      const r = await api.get(`/categories/${slug}/streams/`)
      return r.data.results || r.data
    }
  })
  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-2xl font-bold">{cat?.name || slug}</h1>
        <p className="text-zinc-400 mb-4">{cat?.description}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(streams || []).map((s:any) => <StreamCard key={s.id} stream={s} />)}
          {!streams?.length && <p className="text-zinc-500">No live streams in this category.</p>}
        </div>
      </div>
    </>
  )
}
