'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import Link from 'next/link'
import { timeAgo } from '@/lib/utils'

export function NotificationsBell() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const r = await api.get('/notifications/')
      return r.data.results || r.data
    },
    refetchInterval: 30000,
  })
  const items = data || []
  const unread = items.filter((n:any) => !n.is_read).length

  const markAll = useMutation({
    mutationFn: async () => api.post('/notifications/mark-read/', {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] })
  })

  return (
    <details className="relative">
      <summary className="list-none cursor-pointer px-2 py-1 rounded hover:bg-zinc-800 text-sm relative">
        🔔
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] px-1 rounded-full min-w-[16px] text-center">{unread}</span>
        )}
      </summary>
      <div className="absolute right-0 mt-2 w-80 card p-0 shadow-xl z-50 max-h-96 overflow-auto">
        <div className="px-3 py-2 border-b border-zinc-800 flex justify-between items-center text-sm">
          <span className="font-semibold">Notifications</span>
          <button onClick={()=>markAll.mutate()} className="text-xs text-violet-400 hover:text-violet-300">Mark all read</button>
        </div>
        <div>
          {items.length === 0 && <div className="p-4 text-sm text-zinc-500">No notifications</div>}
          {items.map((n:any) => (
            <div key={n.id} className={`px-3 py-2 border-b border-zinc-800/60 text-sm ${n.is_read ? '' : 'bg-zinc-800/40'}`}>
              <div className="font-medium">{n.title}</div>
              {n.body && <div className="text-zinc-400">{n.body}</div>}
              <div className="text-xs text-zinc-500">{timeAgo(n.created_at)}</div>
            </div>
          ))}
        </div>
        <Link href="/settings/notifications" className="block px-3 py-2 text-xs text-violet-400 hover:bg-zinc-800">View all →</Link>
      </div>
    </details>
  )
}
