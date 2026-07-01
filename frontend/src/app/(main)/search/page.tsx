'use client'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Header } from '@/components/layout/Header'
import { StreamCard } from '@/components/stream/StreamCard'
import Link from 'next/link'

export default function SearchPage() {
  const sp = useSearchParams()
  const q = sp.get('q') || ''
  const { data } = useQuery({
    queryKey: ['search', q],
    queryFn: async () => q ? (await api.get(`/search/?q=${encodeURIComponent(q)}`)).data : {},
    enabled: !!q
  })
  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <h1 className="text-2xl font-bold">Search: {q}</h1>
        {!!data?.streams?.length && (
          <section><h2 className="font-semibold mb-2">Streams</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.streams.map((s:any) => <StreamCard key={s.id} stream={s} />)}
            </div>
          </section>
        )}
        {!!data?.users?.length && (
          <section><h2 className="font-semibold mb-2">Users</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              {data.users.map((u:any) => <Link key={u.id} href={`/user/${u.username}`} className="card px-3 py-2 hover:bg-zinc-800">@{u.username}</Link>)}
            </div>
          </section>
        )}
        {!!data?.categories?.length && (
          <section><h2 className="font-semibold mb-2">Categories</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              {data.categories.map((c:any) => <Link key={c.id} href={`/browse/category/${c.slug}`} className="card px-3 py-2 hover:bg-zinc-800">{c.name}</Link>)}
            </div>
          </section>
        )}
        {!q && <p className="text-zinc-500">Enter a query in the header search box.</p>}
      </div>
    </>
  )
}
