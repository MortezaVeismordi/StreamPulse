'use client'
import type { Stream } from '@/types'
import { FollowButton } from './FollowButton'
import Link from 'next/link'

export function StreamInfo({ stream }: { stream: any }) {
  const categoryName = stream.category_name || (typeof stream.category === 'object' && stream.category?.name) || '—'
  return (
    <div className="flex justify-between items-start gap-4 mt-3">
      <div className="min-w-0">
        <h1 className="text-xl font-bold truncate">{stream.title}</h1>
        <div className="text-zinc-400 text-sm flex items-center gap-2 flex-wrap">
          <Link href={`/user/${stream.streamer_username}`} className="hover:text-white">
            {stream.streamer_username}
          </Link>
          <span>•</span>
          <span>{categoryName}</span>
          {stream.tags?.length ? (
            <>
              <span>•</span>
              <div className="flex gap-1.5">
                {stream.tags.map((t:string) => <span key={t} className="text-zinc-400">#{t}</span>)}
              </div>
            </>
          ) : null}
        </div>
        {stream.description && (
          <p className="text-zinc-300 text-sm mt-2 max-w-2xl">{stream.description}</p>
        )}
      </div>
      <FollowButton username={stream.streamer_username} />
    </div>
  )
}
