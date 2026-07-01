'use client'
import { Header } from '@/components/layout/Header'
import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { StreamSetupModal } from '@/components/stream/StreamSetupModal'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const user = useAuthStore(s => s.user)
  const [open, setOpen] = useState(false)
  const router = useRouter()

  return (
    <>
      <Header />
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Streamer Dashboard</h1>
          <Button onClick={()=>setOpen(true)}>Go Live</Button>
        </div>
        <div className="card p-4">
          <h2 className="font-semibold mb-2">Quick actions</h2>
          <div className="flex gap-3 text-sm flex-wrap">
            <Link href="/dashboard/stream-key" className="btn btn-secondary">Stream Key</Link>
            <Link href="/dashboard/settings" className="btn btn-secondary">Stream Settings</Link>
            <Button variant="primary" onClick={()=>setOpen(true)}>New Stream</Button>
          </div>
        </div>
        <div className="card p-4">
          <h2 className="font-semibold mb-2">Analytics</h2>
          <p className="text-zinc-400 text-sm">Viewer analytics coming soon. Live viewer count is available in chat.</p>
          <p className="text-zinc-500 text-sm mt-2">Logged in as: {user?.username}</p>
        </div>
      </div>
      <StreamSetupModal open={open} onClose={()=>setOpen(false)} onCreated={(id)=>router.push(`/stream/${id}`)} />
    </>
  )
}
