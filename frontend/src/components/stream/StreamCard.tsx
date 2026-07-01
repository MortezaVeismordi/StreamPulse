import Link from 'next/link'
import type { Stream } from '@/types'
import { formatViewers } from '@/lib/utils'

export function StreamCard({ stream }: { stream: Stream }) {
  const href = `/stream/${stream.id}`
  return (
    <Link href={href} className="group block">
      <div className="aspect-video bg-zinc-800 rounded-lg overflow-hidden relative">
        {stream.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={stream.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-600">LIVE</div>
        )}
        <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded font-semibold">LIVE</div>
        <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
          {formatViewers(stream.viewer_count || stream.peak_viewers || 0)} viewers
        </div>
      </div>
      <div className="mt-2">
        <div className="font-semibold truncate group-hover:text-violet-400">{stream.title}</div>
        <div className="text-sm text-zinc-400">{stream.streamer_username}</div>
        <div className="text-xs text-zinc-500">{stream.category_name || '—'}</div>
        {stream.tags?.length ? (
          <div className="flex gap-1 mt-1 flex-wrap">
            {stream.tags.slice(0,3).map(t => (
              <span key={t} className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-zinc-300">{t}</span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  )
}
