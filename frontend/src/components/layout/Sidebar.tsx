'use client'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function Sidebar() {
  const { data: streams } = useQuery({
    queryKey: ['featured-streams'],
    queryFn: async () => (await api.get('/streams/featured/')).data,
    staleTime: 30000,
  })

  return (
    <aside className="w-60 hidden lg:block border-r border-zinc-800 p-4 space-y-6 min-h-[calc(100vh-56px)]">
      <div>
        <div className="text-xs uppercase text-zinc-500 font-semibold mb-2">Browse</div>
        <nav className="space-y-1 text-sm">
          <Link href="/browse" className="block py-1.5 hover:text-white text-zinc-300">All Live</Link>
          <Link href="/directory" className="block py-1.5 hover:text-white text-zinc-300">Categories</Link>
        </nav>
      </div>
      <div>
        <div className="text-xs uppercase text-zinc-500 font-semibold mb-2">Live now</div>
        <div className="space-y-2 text-sm">
          {(streams || []).slice(0,8).map((s:any) => (
            <Link key={s.id} href={`/stream/${s.id}`} className="block truncate hover:text-white text-zinc-400">
              <div className="truncate">{s.streamer_username}</div>
              <div className="text-xs text-zinc-500 truncate">{s.title}</div>
            </Link>
          ))}
          {!streams?.length && <div className="text-zinc-600 text-xs">No one live</div>}
        </div>
      </div>
    </aside>
  )
}
