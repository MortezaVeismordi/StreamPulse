'use client'
import { Header } from '@/components/layout/Header'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export default function NotificationsSettingsPage() {
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: async () => (await api.get('/notifications/')).data })
  const notes = data?.results || data || []
  return (
    <>
      <Header />
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Notifications</h1>
        <div className="card p-4 space-y-2 max-h-[60vh] overflow-auto">
          {notes.map((n:any) => (
            <div key={n.id} className="border-b border-zinc-800 pb-2 text-sm">
              <div className="font-medium">{n.title}</div>
              <div className="text-zinc-400">{n.body}</div>
            </div>
          ))}
          {!notes.length && <p className="text-zinc-500 text-sm">No notifications yet.</p>}
        </div>
      </div>
    </>
  )
}
