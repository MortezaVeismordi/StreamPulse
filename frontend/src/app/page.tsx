'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { StreamCard } from '@/components/stream/StreamCard'
import { CategoryCard } from '@/components/stream/CategoryCard'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import Link from 'next/link'
import type { Stream, Category } from '@/types'

export default function Home() {
  const { data: streams } = useQuery({
    queryKey: ['streams', 'home'],
    queryFn: async () => (await api.get('/streams/')).data,
  })
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const r = await api.get('/categories/')
      return r.data.results || r.data
    }
  })

  const liveStreams: Stream[] = streams?.results || streams || []
  const cats: Category[] = categories || []

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-10">
          <section>
            <h1 className="text-2xl font-bold mb-4">Live channels we think you'll like</h1>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {liveStreams.map((s: Stream) => <StreamCard key={s.id} stream={s} />)}
              {!liveStreams.length && <p className="text-zinc-400">No live streams right now.</p>}
            </div>
          </section>
          <section>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-bold">Categories</h2>
              <Link href="/directory" className="text-sm">View all →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {cats.map((c: Category) => <CategoryCard key={c.id} category={c} />)}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
